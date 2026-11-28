'use strict';

const db = require('../db/v2Database');
const { verifyPassword } = require('./authAdapter');
const { getStripeSettings, isStripeBillingActive, getStripeClient } = require('./v2StripeSettings');
const { disconnectRecallCalendar } = require('./recallCalendarV2');
const { deleteOrgObject } = require('./objectStorage');

async function safeRun(tx, sql, params = []) {
  try {
    await tx.run(sql, params);
  } catch {
    /* ignore optional/legacy table absence */
  }
}

/**
 * Self-serve account deletion (Apple App Store Guideline 5.1.1(v) & GDPR/CCPA).
 * - Verifies user's current password + explicit confirmation ('DELETE').
 * - Cancels active Stripe subscriptions on sole-member workspaces so deleted users are never billed again.
 * - Disconnects synced Recall calendars and removes stored recording objects for sole-member workspaces.
 * - Transfers ownership if the user was sole owner of a shared multi-member workspace.
 * - Deletes the user record (or anonymizes PII if retained foreign-key history requires the row).
 */
async function deleteUserAccount({
  userId,
  currentPassword,
  confirmText,
  stripeClientOverride = null,
} = {}) {
  if (!userId) {
    return { ok: false, status: 400, error: 'Authenticated user required' };
  }
  if (String(confirmText || '').trim().toUpperCase() !== 'DELETE') {
    return { ok: false, status: 400, error: 'Please type DELETE to confirm permanent account deletion' };
  }
  if (!currentPassword || typeof currentPassword !== 'string') {
    return { ok: false, status: 400, error: 'Current password is required to delete your account' };
  }

  const user = await db.get(`SELECT * FROM v2_users WHERE id = ?`, [userId]);
  if (!user) {
    return { ok: false, status: 404, error: 'Account not found' };
  }

  const passwordValid = await verifyPassword(currentPassword, user.password_hash);
  if (!passwordValid) {
    return { ok: false, status: 401, error: 'Current password is incorrect' };
  }

  // 1. Disconnect user's external Notetaker calendars (best-effort before DB cleanup)
  const userCalendars = await db
    .all(`SELECT id, org_id FROM v2_calendar_connections WHERE user_id = ?`, [userId])
    .catch(() => []);
  for (const cal of userCalendars || []) {
    await disconnectRecallCalendar(cal.id, { orgId: cal.org_id, userId }).catch(() => {});
  }

  // 2. Inspect all workspace memberships for this user
  const memberships = await db.all(
    `SELECT m.org_id, m.role,
            (SELECT COUNT(*) FROM v2_org_members m2 WHERE m2.org_id = m.org_id) AS member_count
     FROM v2_org_members m
     WHERE m.user_id = ?`,
    [userId]
  );

  const soleOrgsToDelete = [];
  const sharedOrgs = [];
  for (const m of memberships || []) {
    if (Number(m.member_count || 0) <= 1) {
      soleOrgsToDelete.push(m.org_id);
    } else {
      sharedOrgs.push(m);
    }
  }

  // 3. Cancel active Stripe subscriptions & clean S3 audio for sole-member workspaces
  let canceledStripeSubscriptions = 0;
  for (const orgId of soleOrgsToDelete) {
    const sub = await db.get(`SELECT * FROM v2_org_subscriptions WHERE org_id = ?`, [orgId]);
    if (
      sub?.stripe_subscription_id &&
      !['canceled', 'cancelled', 'incomplete_expired'].includes(String(sub.status || '').toLowerCase())
    ) {
      let stripe = stripeClientOverride;
      if (!stripe) {
        const settings = await getStripeSettings();
        if (isStripeBillingActive(settings)) {
          stripe = getStripeClient(settings);
        }
      }
      if (stripe) {
        try {
          await stripe.subscriptions.cancel(sub.stripe_subscription_id);
          canceledStripeSubscriptions += 1;
        } catch (err) {
          if (err?.code !== 'resource_missing') {
            console.warn('[account-delete] Stripe cancel warning for org', orgId, err.message);
          }
        }
      }
    }

    const recordings = await db
      .all(`SELECT storage_key FROM v2_meeting_recordings WHERE org_id = ?`, [orgId])
      .catch(() => []);
    for (const rec of recordings || []) {
      if (rec?.storage_key) {
        await deleteOrgObject(orgId, rec.storage_key).catch(() => {});
      }
    }
  }

  // 4. Transactional DB cleanup
  await db.transaction(async (tx) => {
    // Handle shared workspaces: promote another member if this user was sole owner
    for (const shared of sharedOrgs) {
      if (shared.role === 'owner') {
        const otherOwner = await tx.get(
          `SELECT user_id FROM v2_org_members WHERE org_id = ? AND user_id != ? AND role = 'owner' LIMIT 1`,
          [shared.org_id, userId]
        );
        if (!otherOwner) {
          const successor = await tx.get(
            `SELECT user_id FROM v2_org_members
             WHERE org_id = ? AND user_id != ?
             ORDER BY CASE WHEN role = 'admin' THEN 0 ELSE 1 END, created_at ASC
             LIMIT 1`,
            [shared.org_id, userId]
          );
          if (successor?.user_id) {
            await tx.run(
              `UPDATE v2_org_members SET role = 'owner' WHERE org_id = ? AND user_id = ?`,
              [shared.org_id, successor.user_id]
            );
          }
        }
      }
      await tx.run(`DELETE FROM v2_org_members WHERE org_id = ? AND user_id = ?`, [
        shared.org_id,
        userId,
      ]);
    }

    // Delete sole-member workspaces and their dependent rows
    for (const orgId of soleOrgsToDelete) {
      const meetings = await tx.all(`SELECT id FROM v2_meetings WHERE org_id = ?`, [orgId]);
      for (const mtg of meetings || []) {
        await safeRun(tx, `DELETE FROM v2_meeting_transcript_reports WHERE meeting_id = ?`, [mtg.id]);
        await safeRun(tx, `DELETE FROM v2_meeting_transcript_lines WHERE meeting_id = ?`, [mtg.id]);
        await safeRun(tx, `DELETE FROM v2_meeting_recordings WHERE meeting_id = ?`, [mtg.id]);
        await safeRun(tx, `DELETE FROM v2_meeting_invite_links WHERE meeting_id = ?`, [mtg.id]);
        await safeRun(tx, `DELETE FROM v2_meeting_email_invites WHERE meeting_id = ?`, [mtg.id]);
        await safeRun(tx, `DELETE FROM v2_meeting_policies WHERE meeting_id = ?`, [mtg.id]);
      }
      await safeRun(tx, `DELETE FROM v2_calendar_events WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_calendar_connections WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_external_bot_sessions WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_meeting_recordings WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_files WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_admin_usage_alerts WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_admin_account_notes WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_org_credit_grants WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_overage_ledger WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_usage_rollups WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_usage_events WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_billing_cycles WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_calls WHERE caller_org_id = ? OR callee_org_id = ?`, [orgId, orgId]);
      await safeRun(tx, `DELETE FROM v2_meetings WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_org_subscriptions WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_org_members WHERE org_id = ?`, [orgId]);
      await safeRun(tx, `DELETE FROM v2_organizations WHERE id = ?`, [orgId]);
    }

    // Clean user-scoped tables
    await safeRun(tx, `DELETE FROM v2_calendar_events WHERE user_id = ?`, [userId]);
    await safeRun(tx, `DELETE FROM v2_calendar_connections WHERE user_id = ?`, [userId]);
    await safeRun(tx, `DELETE FROM v2_password_resets WHERE user_id = ?`, [userId]);
    await safeRun(tx, `DELETE FROM v2_communication_prefs WHERE user_id = ?`, [userId]);
    await safeRun(tx, `DELETE FROM v2_push_subscriptions WHERE user_id = ?`, [userId]);
    await safeRun(tx, `DELETE FROM v2_ios_push_tokens WHERE user_id = ?`, [userId]);
    await safeRun(tx, `DELETE FROM v2_calls WHERE caller_user_id = ? OR callee_user_id = ?`, [userId, userId]);
    await safeRun(tx, `DELETE FROM v2_contacts WHERE owner_user_id = ?`, [userId]);
    await safeRun(tx, `UPDATE v2_contacts SET contact_user_id = NULL WHERE contact_user_id = ?`, [userId]);
    await safeRun(tx, `UPDATE v2_admin_account_notes SET user_id = NULL WHERE user_id = ?`, [userId]);

    try {
      await tx.run(`DELETE FROM v2_users WHERE id = ?`, [userId]);
    } catch {
      // Fallback if user hosted meetings in a shared team org that remain on record: anonymize PII
      const anonEmail = `deleted+${userId}@deleted.lalia.invalid`;
      await tx.run(
        `UPDATE v2_users
         SET email = ?, display_name = 'Deleted User', password_hash = '!deleted', disabled_at = datetime('now')
         WHERE id = ?`,
        [anonEmail, userId]
      );
    }
  });

  return {
    ok: true,
    deletedWorkspaces: soleOrgsToDelete.length,
    leftSharedWorkspaces: sharedOrgs.length,
    canceledStripeSubscriptions,
  };
}

module.exports = {
  deleteUserAccount,
};
