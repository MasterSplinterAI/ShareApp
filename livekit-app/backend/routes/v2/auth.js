const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const db = require('../../db/v2Database');
const { requireV2Auth } = require('../../middleware/v2Auth');
const { hashPassword, verifyPassword, signSession } = require('../../lib/authAdapter');
const { sendPasswordResetEmail } = require('../../lib/passwordReset');
const { PERSONAL, TEAM, normalizeAccountTypeHint, resolveNewWorkspace } = require('../../lib/v2Workspace');
const { getPrefs, setSignupPrefs, updatePrefs } = require('../../lib/communicationPrefs');
const { queueContact, customerMutation } = require('../../lib/opsOutbox');
const { deleteUserAccount } = require('../../lib/v2AccountDeletion');

function emailValid(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

/** Org + owner membership + free subscription + billing cycle for a user. */
async function provisionOrgForUser(userId, email, { orgName, displayName, accountType: accountTypeHint } = {}) {
  const { accountType, name } = resolveNewWorkspace({
    orgName,
    displayName,
    email,
    accountType: accountTypeHint,
  });
  const orgId = db.uuid();
  await db.run(
    `INSERT INTO v2_organizations (id, name, billing_status, account_type) VALUES (?,?,?,?)`,
    [orgId, name, 'trial', accountType]
  );
  await db.run(`INSERT INTO v2_org_members (org_id, user_id, role) VALUES (?,?,?)`, [orgId, userId, 'owner']);
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59).toISOString();
  await db.run(
    `INSERT INTO v2_org_subscriptions (org_id, plan_id, status, current_period_start, current_period_end) VALUES (?,?,?,?,?)`,
    [orgId, 'free', 'active', start, end]
  );
  await db.run(
    `INSERT INTO v2_billing_cycles (id, org_id, period_start, period_end) VALUES (?,?,?,?)`,
    [db.uuid(), orgId, start, end]
  );
  return { orgId, orgName: name, accountType };
}

router.post('/signup', async (req, res) => {
  try {
    const { email, password, displayName, orgName, accountType: accountTypeRaw, marketingEmail } = req.body || {};
    if (!emailValid(email) || !password || String(password).length < 8) {
      return res.status(400).json({ error: 'Invalid email or password (min 8 chars)' });
    }
    const accountTypeHint = normalizeAccountTypeHint(accountTypeRaw);
    const trimmedOrgName = typeof orgName === 'string' ? orgName.trim() : '';
    if (accountTypeHint === TEAM && !trimmedOrgName) {
      return res.status(400).json({ error: 'Company name is required for company accounts' });
    }
    const existing = await db.get(`SELECT id FROM v2_users WHERE email = ?`, [email.trim().toLowerCase()]);
    if (existing) {
      return res.status(409).json({ error: 'Email already registered' });
    }
    const userId = db.uuid();
    const hash = await hashPassword(password);
    const { orgId, orgName: org, accountType } = await customerMutation(async tx => {
    await db.run(
      `INSERT INTO v2_users (id, email, password_hash, display_name) VALUES (?,?,?,?)`,
      [userId, email.trim().toLowerCase(), hash, displayName || email.split('@')[0]]
    );
    await db
      .run(
        `UPDATE v2_contacts SET contact_user_id = ? WHERE contact_user_id IS NULL AND LOWER(contact_email) = LOWER(?)`,
        [userId, email.trim().toLowerCase()]
      );
    const provisioned = await provisionOrgForUser(userId, email, {
      orgName: trimmedOrgName || undefined,
      displayName: displayName || email.split('@')[0],
      accountType: accountTypeHint,
    });
    await setSignupPrefs(userId, { marketingEmail: Boolean(marketingEmail) }, req);
    await queueContact(tx, userId);
    return provisioned;
    });
    const token = signSession({ sub: userId, email: email.trim().toLowerCase(), orgId, role: 'owner' });
    res.status(201).json({
      token,
      user: { id: userId, email: email.trim().toLowerCase(), displayName: displayName || null },
      org: { id: orgId, name: org, account_type: accountType },
    });
  } catch (e) {
    console.error('[v2/auth/signup]', e);
    // Source identity, memberships, preferences and delivery intent roll back together.
    res.status(500).json({ error: 'Signup failed' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!emailValid(email) || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    const user = await db.get(`SELECT * FROM v2_users WHERE email = ?`, [email.trim().toLowerCase()]);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    if (user.disabled_at) {
      return res.status(403).json({ error: 'Account disabled', code: 'account_disabled' });
    }
    const ok = await verifyPassword(password, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    let membership = await db.get(
      `SELECT m.org_id, m.role
       FROM v2_org_members m
       JOIN v2_organizations o ON o.id = m.org_id
       WHERE m.user_id = ? AND o.suspended_at IS NULL
       ORDER BY CASE WHEN o.account_type = 'team' THEN 0 ELSE 1 END, datetime(m.created_at) DESC
       LIMIT 1`,
      [user.id]
    );
    if (!membership) {
      membership = await db.get(
        `SELECT org_id, role FROM v2_org_members WHERE user_id = ? ORDER BY datetime(created_at) ASC LIMIT 1`,
        [user.id]
      );
    }
    if (!membership) {
      // Self-heal orphans from historical non-transactional signups: provision the
      // missing org instead of locking the account out forever.
      console.warn(`[v2/auth/login] repairing org-less user ${user.email}`);
      const { orgId } = await provisionOrgForUser(user.id, user.email, {
        displayName: user.display_name,
      });
      membership = { org_id: orgId, role: 'owner' };
    }
    const org = await db.get(`SELECT suspended_at, billing_status FROM v2_organizations WHERE id = ?`, [
      membership.org_id,
    ]);
    if (org?.suspended_at) {
      return res.status(403).json({ error: 'Workspace suspended', code: 'org_suspended' });
    }
    await customerMutation(async tx=>{await tx.run(`UPDATE v2_users SET last_login_at = datetime('now') WHERE id = ?`, [user.id]);await queueContact(tx,user.id);});
    try {
      const { ensureCurrentBillingCycle } = require('../../lib/v2BillingCycles');
      await ensureCurrentBillingCycle(membership.org_id);
    } catch (cycleErr) {
      console.warn('[v2/auth/login] billing cycle ensure:', cycleErr.message);
    }
    const token = signSession({
      sub: user.id,
      email: user.email,
      orgId: membership.org_id,
      role: membership.role,
    });
    res.json({ token, user: { id: user.id, email: user.email, displayName: user.display_name }, orgId: membership.org_id });
  } catch (e) {
    console.error('[v2/auth/login]', e);
    res.status(500).json({ error: 'Login failed' });
  }
});

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

function sha256Hex(value) {
  return crypto.createHash('sha256').update(value).digest('hex');
}

// Light in-memory rate limit for reset attempts (per IP, 5 per 15 min).
const RESET_RATE_WINDOW_MS = 15 * 60 * 1000;
const RESET_RATE_MAX = 5;
const resetAttempts = new Map();

function resetRateLimited(ip) {
  const now = Date.now();
  const entry = resetAttempts.get(ip);
  if (!entry || now - entry.windowStart > RESET_RATE_WINDOW_MS) {
    resetAttempts.set(ip, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > RESET_RATE_MAX;
}

// Prevent unbounded growth of the rate-limit map.
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of resetAttempts) {
    if (now - entry.windowStart > RESET_RATE_WINDOW_MS) resetAttempts.delete(ip);
  }
}, RESET_RATE_WINDOW_MS).unref();

router.post('/forgot-password', async (req, res) => {
  // Always 200 to avoid account enumeration.
  try {
    const { email } = req.body || {};
    if (!emailValid(email)) {
      return res.json({ ok: true });
    }
    const user = await db.get(`SELECT id FROM v2_users WHERE email = ?`, [email.trim().toLowerCase()]);
    if (user) {
      await sendPasswordResetEmail(req, user.id);
    }
    res.json({ ok: true });
  } catch (e) {
    console.error('[v2/auth/forgot-password]', e);
    res.json({ ok: true });
  }
});

router.post('/reset-password', async (req, res) => {
  try {
    const ip = req.ip || req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'unknown';
    if (resetRateLimited(String(ip))) {
      return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    }
    const { token, password } = req.body || {};
    if (!token || typeof token !== 'string') {
      return res.status(400).json({ error: 'Reset token required' });
    }
    if (!password || String(password).length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    const row = await db.get(
      `SELECT * FROM v2_password_resets WHERE token_hash = ?`,
      [sha256Hex(token)]
    );
    if (!row || row.used_at || new Date(row.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'Invalid or expired reset link. Please request a new one.' });
    }
    const hash = await hashPassword(String(password));
    await db.run(`UPDATE v2_users SET password_hash = ? WHERE id = ?`, [hash, row.user_id]);
    await db.run(`UPDATE v2_password_resets SET used_at = ? WHERE id = ?`, [new Date().toISOString(), row.id]);
    res.json({ ok: true });
  } catch (e) {
    console.error('[v2/auth/reset-password]', e);
    res.status(500).json({ error: 'Password reset failed' });
  }
});

const { isSuperadminEmail } = require('../../lib/v2Superadmin');

const CHANGE_PW_WINDOW_MS = 15 * 60 * 1000;
const CHANGE_PW_MAX = 5;
const changePasswordAttempts = new Map();

function changePasswordRateLimited(userId) {
  const now = Date.now();
  const entry = changePasswordAttempts.get(userId);
  if (!entry || now - entry.windowStart > CHANGE_PW_WINDOW_MS) {
    changePasswordAttempts.set(userId, { windowStart: now, count: 1 });
    return false;
  }
  entry.count += 1;
  return entry.count > CHANGE_PW_MAX;
}

setInterval(() => {
  const now = Date.now();
  for (const [userId, entry] of changePasswordAttempts) {
    if (now - entry.windowStart > CHANGE_PW_WINDOW_MS) changePasswordAttempts.delete(userId);
  }
}, CHANGE_PW_WINDOW_MS).unref();

router.post('/change-password', requireV2Auth, async (req, res) => {
  try {
    if (changePasswordRateLimited(req.v2Auth.userId)) {
      return res.status(429).json({ error: 'Too many attempts. Try again later.' });
    }
    const { currentPassword, newPassword } = req.body || {};
    if (!currentPassword || typeof currentPassword !== 'string') {
      return res.status(400).json({ error: 'Current password required' });
    }
    if (!newPassword || String(newPassword).length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters' });
    }
    const user = await db.get(`SELECT password_hash FROM v2_users WHERE id = ?`, [req.v2Auth.userId]);
    if (!user) return res.status(404).json({ error: 'User not found' });
    const ok = await verifyPassword(currentPassword, user.password_hash);
    if (!ok) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }
    const hash = await hashPassword(String(newPassword));
    await db.run(`UPDATE v2_users SET password_hash = ? WHERE id = ?`, [hash, req.v2Auth.userId]);
    res.json({ ok: true });
  } catch (e) {
    console.error('[v2/auth/change-password]', e);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

router.get('/communication-prefs', requireV2Auth, async (req, res) => {
  try {
    const prefs = await getPrefs(req.v2Auth.userId);
    res.json({ prefs });
  } catch (e) {
    console.error('[v2/auth/communication-prefs GET]', e);
    res.status(500).json({ error: 'Failed' });
  }
});

router.patch('/communication-prefs', requireV2Auth, async (req, res) => {
  try {
    const result = await updatePrefs(req.v2Auth.userId, req.body || {}, req);
    if (!result.ok) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    res.json({ prefs: result.prefs });
  } catch (e) {
    console.error('[v2/auth/communication-prefs PATCH]', e);
    res.status(500).json({ error: 'Failed' });
  }
});

function sanitizePreferredLanguage(raw) {
  if (raw === null) return null;
  if (raw === undefined) return undefined;
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().replace(/_/g, '-');
  if (!trimmed) return null;
  if (trimmed.toLowerCase() === 'auto') return null;
  if (!/^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})?$/.test(trimmed)) return undefined;
  return trimmed.slice(0, 16);
}

function serializeUser(row) {
  if (!row) return row;
  return {
    id: row.id,
    email: row.email,
    display_name: row.display_name,
    preferred_language: row.preferred_language || null,
    preferredLanguage: row.preferred_language || null,
  };
}

router.get('/me', requireV2Auth, async (req, res) => {
  try {
    const user = await db.get(
      `SELECT id, email, display_name, preferred_language FROM v2_users WHERE id = ?`,
      [req.v2Auth.userId]
    );
    const org = await db.get(
      `SELECT id, name, billing_status, account_type FROM v2_organizations WHERE id = ?`,
      [req.v2Auth.orgId]
    );
    const workspaces = await db.all(
      `SELECT o.id, o.name, o.account_type, o.billing_status, m.role
       FROM v2_org_members m
       JOIN v2_organizations o ON o.id = m.org_id
       WHERE m.user_id = ? AND o.suspended_at IS NULL
       ORDER BY CASE WHEN o.account_type = 'team' THEN 0 ELSE 1 END, o.name ASC`,
      [req.v2Auth.userId]
    );
    res.json({
      user: serializeUser(user),
      org,
      role: req.v2Auth.role,
      workspaces,
      isSuperadmin: isSuperadminEmail(req.v2Auth.email),
    });
  } catch (e) {
    res.status(500).json({ error: 'Failed' });
  }
});

router.post('/switch-workspace', requireV2Auth, async (req, res) => {
  try {
    const { orgId } = req.body || {};
    if (!orgId || typeof orgId !== 'string') {
      return res.status(400).json({ error: 'orgId required' });
    }
    const membership = await db.get(
      `SELECT m.org_id, m.role, o.name, o.account_type, o.suspended_at
       FROM v2_org_members m
       JOIN v2_organizations o ON o.id = m.org_id
       WHERE m.user_id = ? AND m.org_id = ?`,
      [req.v2Auth.userId, orgId]
    );
    if (!membership) {
      return res.status(403).json({ error: 'You are not a member of that workspace' });
    }
    if (membership.suspended_at) {
      return res.status(403).json({ error: 'Workspace suspended', code: 'org_suspended' });
    }
    const token = signSession({
      sub: req.v2Auth.userId,
      email: req.v2Auth.email,
      orgId: membership.org_id,
      role: membership.role,
    });
    res.json({
      token,
      orgId: membership.org_id,
      role: membership.role,
      org: {
        id: membership.org_id,
        name: membership.name,
        account_type: membership.account_type,
      },
    });
  } catch (e) {
    console.error('[v2/auth/switch-workspace]', e);
    res.status(500).json({ error: 'Failed to switch workspace' });
  }
});

const DISPLAY_NAME_MIN = 1;
const DISPLAY_NAME_MAX = 128;

router.patch('/me', requireV2Auth, async (req, res) => {
  try {
    const { displayName, preferredLanguage, preferred_language: preferredLanguageSnake } = req.body || {};
    const hasDisplayName = displayName !== undefined;
    const preferredRaw =
      preferredLanguage !== undefined ? preferredLanguage : preferredLanguageSnake;
    const hasPreferredLanguage = preferredRaw !== undefined;

    if (!hasDisplayName && !hasPreferredLanguage) {
      return res.status(400).json({ error: 'displayName or preferredLanguage is required' });
    }

    if (hasDisplayName) {
      const trimmed = String(displayName).trim();
      if (trimmed.length < DISPLAY_NAME_MIN || trimmed.length > DISPLAY_NAME_MAX) {
        return res.status(400).json({
          error: `Name must be between ${DISPLAY_NAME_MIN} and ${DISPLAY_NAME_MAX} characters`,
        });
      }
      await customerMutation(async tx=>{
        await tx.run(`UPDATE v2_users SET display_name = ? WHERE id = ?`, [trimmed, req.v2Auth.userId]);
        const org=await tx.get(`SELECT account_type FROM v2_organizations WHERE id = ?`,[req.v2Auth.orgId]);
        if(org?.account_type===PERSONAL)await tx.run(`UPDATE v2_organizations SET name = ? WHERE id = ?`,[trimmed,req.v2Auth.orgId]);
        await queueContact(tx,req.v2Auth.userId);
      });
    }

    if (hasPreferredLanguage) {
      const cleaned = sanitizePreferredLanguage(preferredRaw);
      if (cleaned === undefined) {
        return res.status(400).json({ error: 'Invalid preferredLanguage' });
      }
      await customerMutation(async tx=>{await tx.run(`UPDATE v2_users SET preferred_language = ? WHERE id = ?`, [cleaned,req.v2Auth.userId]);await queueContact(tx,req.v2Auth.userId);});
    }

    const user = await db.get(
      `SELECT id, email, display_name, preferred_language FROM v2_users WHERE id = ?`,
      [req.v2Auth.userId]
    );
    const orgRow = await db.get(
      `SELECT id, name, billing_status, account_type FROM v2_organizations WHERE id = ?`,
      [req.v2Auth.orgId]
    );
    res.json({
      user: serializeUser(user),
      org: orgRow,
      role: req.v2Auth.role,
      isSuperadmin: isSuperadminEmail(req.v2Auth.email),
    });
  } catch (e) {
    console.error('[v2/auth/me PATCH]', e);
    res.status(500).json({ error: 'Failed' });
  }
});

router.delete('/me', requireV2Auth, async (req, res) => {
  try {
    const result = await deleteUserAccount({
      userId: req.v2Auth.userId,
      currentPassword: req.body?.currentPassword,
      confirmText: req.body?.confirmText,
    });
    if (!result.ok) {
      return res.status(result.status || 400).json({ error: result.error });
    }
    res.json(result);
  } catch (e) {
    console.error('[v2/auth/me DELETE]', e);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

module.exports = router;
