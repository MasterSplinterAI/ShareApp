const fsp = require('fs/promises');
const os = require('os');
const path = require('path');

const tmpDbPath = path.join(os.tmpdir(), `lalia-ios-ready-test-${process.pid}-${Date.now()}.sqlite`);
process.env.DATABASE_URL = '';
process.env.V2_DB_PATH = tmpDbPath;
process.env.JWT_SECRET_V2 = 'test-secret-with-more-than-32-characters-ios-ready';
process.env.GOOGLE_CALENDAR_OAUTH_CLIENT_ID = 'google-client-id.apps.googleusercontent.com';
process.env.GOOGLE_CALENDAR_OAUTH_CLIENT_SECRET = 'google-client-secret-test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');

const db = require('../db/v2Database');
const { hashPassword, signSession } = require('../lib/authAdapter');
const { deleteUserAccount } = require('../lib/v2AccountDeletion');
const {
  buildCalendarConnectUrl,
  completeLaliaCalendarOAuth,
} = require('../lib/recallCalendarV2');
const authRouter = require('../routes/v2/auth');
const billingRouter = require('../routes/v2/billing');
const notetakerRouter = require('../routes/v2/notetaker');

async function invokeRouter(router, { method = 'GET', url = '/', headers = {}, body = undefined, query = {} }) {
  return new Promise((resolve, reject) => {
    const req = {
      method,
      url,
      originalUrl: url,
      headers: Object.fromEntries(Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v])),
      body,
      query,
      params: {},
      ip: '127.0.0.1',
      get(name) {
        return this.headers[name.toLowerCase()];
      },
    };
    const resHeaders = {};
    const res = {
      statusCode: 200,
      headersSent: false,
      status(code) {
        this.statusCode = code;
        return this;
      },
      setHeader(k, v) {
        resHeaders[k.toLowerCase()] = v;
      },
      getHeader(k) {
        return resHeaders[k.toLowerCase()];
      },
      json(payload) {
        this.headersSent = true;
        resolve({ status: this.statusCode, headers: resHeaders, body: payload });
      },
      send(payload) {
        this.headersSent = true;
        resolve({ status: this.statusCode, headers: resHeaders, body: payload });
      },
      end(payload) {
        this.headersSent = true;
        resolve({ status: this.statusCode, headers: resHeaders, body: payload });
      },
    };
    router.handle(req, res, (err) => {
      if (err) reject(err);
      else resolve({ status: 404, headers: resHeaders, body: { error: 'Unhandled route' } });
    });
  });
}

describe('iOS App Store Readiness: Account Deletion (5.1.1v), Safari Billing Return & ASWebAuthenticationSession OAuth', () => {
  before(async () => {
    await db.initDatabase();
  });

  after(async () => {
    await db.close?.();
    await fsp.rm(tmpDbPath, { force: true }).catch(() => {});
  });

  it('validates password + DELETE confirmation, cancels active Stripe sub, deletes personal org, and promotes successor in shared team org', async () => {
    const pwHash = await hashPassword('CorrectHorse99!');
    const userId = db.uuid();
    const personalOrgId = db.uuid();
    const sharedOrgId = db.uuid();
    const teammateId = db.uuid();
    const nowIso = new Date().toISOString();

    await db.run(
      `INSERT INTO v2_users (id, email, password_hash, display_name, created_at)
       VALUES (?, 'iosreviewer@lalia.test', ?, 'App Reviewer', ?)`,
      [userId, pwHash, nowIso]
    );
    await db.run(
      `INSERT INTO v2_users (id, email, password_hash, display_name, created_at)
       VALUES (?, 'teammate@lalia.test', ?, 'Teammate', ?)`,
      [teammateId, pwHash, nowIso]
    );

    // Personal workspace with active paid Stripe subscription + meeting
    await db.run(
      `INSERT INTO v2_organizations (id, name, account_type, billing_status, created_at)
       VALUES (?, 'Reviewer Personal', 'personal', 'active', ?)`,
      [personalOrgId, nowIso]
    );
    await db.run(
      `INSERT INTO v2_org_members (org_id, user_id, role, created_at) VALUES (?, ?, 'owner', ?)`,
      [personalOrgId, userId, nowIso]
    );
    await db.run(
      `INSERT INTO v2_org_subscriptions (org_id, plan_id, status, stripe_customer_id, stripe_subscription_id)
       VALUES (?, 'starter', 'active', 'cus_ios_1', 'sub_ios_active_1')`,
      [personalOrgId]
    );
    const mtgId = db.uuid();
    await db.run(
      `INSERT INTO v2_meetings (id, org_id, host_user_id, title, status, livekit_room_name, host_code, created_at)
       VALUES (?, ?, ?, 'Review Call', 'ended', 'room_ios_rev_1', 'HCODE1', ?)`,
      [mtgId, personalOrgId, userId, nowIso]
    );

    // Shared team workspace where userId is sole owner and teammateId is member
    await db.run(
      `INSERT INTO v2_organizations (id, name, account_type, billing_status, created_at)
       VALUES (?, 'Shared Team', 'team', 'active', ?)`,
      [sharedOrgId, nowIso]
    );
    await db.run(
      `INSERT INTO v2_org_members (org_id, user_id, role, created_at) VALUES (?, ?, 'owner', ?)`,
      [sharedOrgId, userId, nowIso]
    );
    await db.run(
      `INSERT INTO v2_org_members (org_id, user_id, role, created_at) VALUES (?, ?, 'member', ?)`,
      [sharedOrgId, teammateId, nowIso]
    );

    const token = signSession({
      sub: userId,
      email: 'iosreviewer@lalia.test',
      orgId: personalOrgId,
      role: 'owner',
    });

    // Reject missing DELETE confirmation via route
    const badConfirm = await invokeRouter(authRouter, {
      method: 'DELETE',
      url: '/me',
      headers: { authorization: `Bearer ${token}` },
      body: { currentPassword: 'CorrectHorse99!', confirmText: 'no' },
    });
    assert.equal(badConfirm.status, 400);

    // Reject wrong password via route
    const badPw = await invokeRouter(authRouter, {
      method: 'DELETE',
      url: '/me',
      headers: { authorization: `Bearer ${token}` },
      body: { currentPassword: 'WrongPassword!', confirmText: 'DELETE' },
    });
    assert.equal(badPw.status, 401);

    // Execute full deletion with mock Stripe client verifying subscription cancellation
    const canceledSubs = [];
    const delRes = await deleteUserAccount({
      userId,
      currentPassword: 'CorrectHorse99!',
      confirmText: 'DELETE',
      stripeClientOverride: {
        subscriptions: {
          async cancel(subId) {
            canceledSubs.push(subId);
            return { id: subId, status: 'canceled' };
          },
        },
      },
    });
    assert.equal(delRes.ok, true);
    assert.equal(delRes.deletedWorkspaces, 1);
    assert.equal(delRes.leftSharedWorkspaces, 1);
    assert.deepEqual(canceledSubs, ['sub_ios_active_1']);

    // Personal workspace & user row deleted completely
    assert.equal(await db.get(`SELECT id FROM v2_organizations WHERE id = ?`, [personalOrgId]), undefined);
    assert.equal(await db.get(`SELECT id FROM v2_users WHERE id = ?`, [userId]), undefined);

    // Shared workspace preserved and teammate promoted to owner!
    const promoted = await db.get(
      `SELECT role FROM v2_org_members WHERE org_id = ? AND user_id = ?`,
      [sharedOrgId, teammateId]
    );
    assert.equal(promoted.role, 'owner');
  });

  it('embeds returnTo=ios in Calendar OAuth state and redirects back to lalia:// scheme', async () => {
    const userId = db.uuid();
    const orgId = db.uuid();
    await db.run(
      `INSERT INTO v2_organizations (id, name, account_type, billing_status) VALUES (?, 'Cal Org', 'personal', 'trial')`,
      [orgId]
    );
    await db.run(
      `INSERT INTO v2_users (id, email, password_hash, display_name) VALUES (?, 'cal@lalia.test', 'h', 'Cal')`,
      [userId]
    );
    await db.run(`INSERT INTO v2_org_members (org_id, user_id, role) VALUES (?, ?, 'owner')`, [orgId, userId]);

    const token = signSession({ sub: userId, email: 'cal@lalia.test', orgId, role: 'owner' });
    const connectRes = await invokeRouter(notetakerRouter, {
      method: 'POST',
      url: '/calendars/connect-url',
      headers: { authorization: `Bearer ${token}` },
      body: { provider: 'google_calendar', returnTo: 'ios' },
    });
    assert.equal(connectRes.status, 200);
    const parsedAuth = new URL(connectRes.body.url);
    const state = parsedAuth.searchParams.get('state');
    assert.ok(state?.startsWith('lalia:'));

    // Cancellation / error redirects back to lalia://v2/app/notetaker?... so ASWebAuthenticationSession closes cleanly
    const cancelOut = await completeLaliaCalendarOAuth(
      { state, error: 'access_denied' },
      { publicBaseUrl: 'https://lalia.cloud' }
    );
    assert.equal(
      cancelOut.redirectUrl,
      'lalia://v2/app/notetaker?calendar_error=oauth_canceled_or_expired&provider=google_calendar'
    );

    // Web connect without returnTo=ios still redirects to https://lalia.cloud/...
    const webConnect = buildCalendarConnectUrl({
      provider: 'google_calendar',
      userId,
      orgId,
      publicBaseUrl: 'https://lalia.cloud',
    });
    const webState = new URL(webConnect.url).searchParams.get('state');
    const webCancel = await completeLaliaCalendarOAuth(
      { state: webState, error: 'access_denied' },
      { publicBaseUrl: 'https://lalia.cloud' }
    );
    assert.equal(
      webCancel.redirectUrl,
      'https://lalia.cloud/v2/app/notetaker?calendar_error=oauth_canceled_or_expired&provider=google_calendar'
    );
  });

  it('renders lalia:// deep-link bounce HTML on GET /api/v2/billing/ios-return', async () => {
    const res = await invokeRouter(billingRouter, {
      method: 'GET',
      url: '/ios-return',
      query: { billing: 'success' },
    });
    assert.equal(res.status, 200);
    assert.match(String(res.body), /lalia:\/\/v2\/app\/settings\?section=billing&billing=success/);
  });
});
