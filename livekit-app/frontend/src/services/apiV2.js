import axios from 'axios';
import { resolveApiBaseUrl } from '../lib/nativePlatform';

const base = resolveApiBaseUrl();

const apiV2 = axios.create({
  baseURL: `${base.replace(/\/$/, '')}/v2`,
  headers: { 'Content-Type': 'application/json' },
});

async function withMeetingTransientRetry(fn, { retries = 2, baseDelayMs = 450 } = {}) {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      const status = err?.response?.status;
      const isTransient = !err?.response || status === 502 || status === 503 || status === 504;
      if (!isTransient || attempt >= retries) {
        throw err;
      }
      const delay = baseDelayMs * Math.pow(2, attempt);
      attempt += 1;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
}

apiV2.interceptors.request.use((config) => {
  const token = localStorage.getItem('v2_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const SQL_UTC_DATETIME_RE = /^(\d{4}-\d{2}-\d{2})[ T](\d{2}:\d{2}:\d{2}(?:\.\d+)?)$/;

export function normalizeUtcTimestamps(value) {
  if (typeof value === 'string') {
    const m = SQL_UTC_DATETIME_RE.exec(value);
    return m ? `${m[1]}T${m[2]}Z` : value;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      value[i] = normalizeUtcTimestamps(value[i]);
    }
    return value;
  }
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    for (const key of Object.keys(value)) {
      value[key] = normalizeUtcTimestamps(value[key]);
    }
    return value;
  }
  return value;
}

let handling401 = false;

apiV2.interceptors.response.use(
  (response) => {
    if (response && response.data) {
      response.data = normalizeUtcTimestamps(response.data);
    }
    return response;
  },
  (error) => {
    const status = error.response?.status;
    const requestUrl = String(error.config?.url || '');
    const isAuthAttempt = /\/auth\/(login|signup|reset-password)/.test(requestUrl);
    const isPasswordValidation = /\/auth\/change-password$/.test(requestUrl) &&
      error.response?.data?.error === 'Current password is incorrect' && !error.response?.data?.code;

    if (status === 401 && !error.config?.skipSessionRedirect && !isAuthAttempt && !isPasswordValidation && !handling401) {
      handling401 = true;
      localStorage.removeItem('v2_token');
      const path = window.location.pathname;
      if (!path.startsWith('/v2/login') && !path.startsWith('/v2/signup')) {
        window.location.replace('/v2/login?session=expired');
      } else {
        handling401 = false;
      }
    }

    return Promise.reject(error);
  }
);

export const v2Auth = {
  signup: (body) => apiV2.post('/auth/signup', body).then((r) => r.data),
  login: (body) => apiV2.post('/auth/login', body).then((r) => r.data),
  me: (config) => apiV2.get('/auth/me', config).then((r) => r.data),
  switchWorkspace: (orgId) => apiV2.post('/auth/switch-workspace', { orgId }).then((r) => r.data),
  patchMe: (body) => apiV2.patch('/auth/me', body).then((r) => r.data),
  changePassword: (body) => apiV2.post('/auth/change-password', body).then((r) => r.data),
  deleteAccount: (body) => apiV2.delete('/auth/me', { data: body }).then((r) => r.data),
  communicationPrefs: () => apiV2.get('/auth/communication-prefs').then((r) => r.data),
  updateCommunicationPrefs: (body) => apiV2.patch('/auth/communication-prefs', body).then((r) => r.data),
};

export const v2Support = {
  createTicket: (body) => apiV2.post('/support/tickets', body).then((r) => r.data),
  listTickets: () => apiV2.get('/support/tickets').then((r) => r.data),
  getTicket: (id) => apiV2.get(`/support/tickets/${encodeURIComponent(id)}`).then((r) => r.data),
  addMessage: (id, body) =>
    apiV2.post(`/support/tickets/${encodeURIComponent(id)}/messages`, body).then((r) => r.data),
  adminListTickets: (params = {}) => apiV2.get('/support/admin/tickets', { params }).then((r) => r.data),
  adminTicketDetail: (id) => apiV2.get(`/support/admin/tickets/${encodeURIComponent(id)}`).then((r) => r.data),
  adminReply: (id, body) =>
    apiV2.post(`/support/admin/tickets/${encodeURIComponent(id)}/reply`, body).then((r) => r.data),
  adminPatchStatus: (id, body) =>
    apiV2.patch(`/support/admin/tickets/${encodeURIComponent(id)}/status`, body).then((r) => r.data),
  adminListProposals: (params = {}) =>
    apiV2.get('/support/admin/proposals', { params }).then((r) => r.data),
  adminProposalAction: (id, body) =>
    apiV2.post(`/support/admin/proposals/${encodeURIComponent(id)}/action`, body).then((r) => r.data),
  coachFeature: (body) => apiV2.post('/support/coach', body).then((r) => r.data),
  adminListKnowledgeGaps: (params = {}) =>
    apiV2.get('/support/admin/knowledge-gaps', { params }).then((r) => r.data),
  adminPatchKnowledgeGap: (id, body) =>
    apiV2.patch(`/support/admin/knowledge-gaps/${encodeURIComponent(id)}`, body).then((r) => r.data),
  adminSuggestKnowledgeGap: (id) =>
    apiV2.post(`/support/admin/knowledge-gaps/${encodeURIComponent(id)}/suggest`).then((r) => r.data),
};

export const v2Orgs = {
  me: (config) => apiV2.get('/orgs/me', config).then((r) => r.data),
  patchMe: (body) => apiV2.patch('/orgs/me', body).then((r) => r.data),
  patchBranding: (body) => apiV2.patch('/orgs/me/branding', body).then((r) => r.data),
  uploadBrandingLogo: (file) => {
    const fd = new FormData();
    fd.append('logo', file);
    return apiV2.post('/orgs/me/branding/logo', fd, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },
  deleteBrandingLogo: () => apiV2.delete('/orgs/me/branding/logo').then((r) => r.data),
  listMembers: () => apiV2.get('/orgs/members').then((r) => r.data),
  addMember: (body) => apiV2.post('/orgs/members', body).then((r) => r.data),
  patchMember: (userId, body) => apiV2.patch(`/orgs/members/${encodeURIComponent(userId)}`, body).then((r) => r.data),
  removeMember: (userId) => apiV2.delete(`/orgs/members/${encodeURIComponent(userId)}`).then((r) => r.data),
  adminPing: () => apiV2.get('/orgs/admin/ping').then((r) => r.data),
  adminOrgs: () => apiV2.get('/orgs/admin/orgs').then((r) => r.data),
  adminKpis: () => apiV2.get('/orgs/admin/kpis').then((r) => r.data),
  adminPatchOrg: (orgId, body) => apiV2.patch(`/orgs/admin/orgs/${encodeURIComponent(orgId)}`, body).then((r) => r.data),
};

export const v2Meetings = {
  list: (opts = {}) => {
    const params = opts.archived ? { archived: '1' } : {};
    return apiV2.get('/meetings', { params }).then((r) => r.data);
  },
  create: (body) => apiV2.post('/meetings', body).then((r) => r.data),
  get: (id) => apiV2.get(`/meetings/${id}`).then((r) => r.data),
  usageStatus: (id) => apiV2.get(`/meetings/${encodeURIComponent(id)}/usage-status`).then((r) => r.data),
  patch: (id, body) => apiV2.patch(`/meetings/${id}`, body).then((r) => r.data),
  delete: (id) => apiV2.delete(`/meetings/${encodeURIComponent(id)}`).then((r) => r.data),
  token: (id, body) =>
    withMeetingTransientRetry(() => apiV2.post(`/meetings/${id}/token`, body).then((r) => r.data)),
  hostSessionOpen: (id) =>
    withMeetingTransientRetry(() => apiV2.post(`/meetings/${id}/host-session-open`, {}).then((r) => r.data)),
  listInvites: (id) => apiV2.get(`/meetings/${id}/invites`).then((r) => r.data),
  createInvite: (id, body) => apiV2.post(`/meetings/${id}/invites`, body).then((r) => r.data),
  updateDefaultInvite: (id, body) => apiV2.patch(`/meetings/${id}/invites/default`, body).then((r) => r.data),
  revokeInvite: (id, linkId) => apiV2.delete(`/meetings/${id}/invites/${encodeURIComponent(linkId)}`).then((r) => r.data),
  appendTranscriptLines: (id, lines) =>
    withMeetingTransientRetry(() =>
      apiV2.post(`/meetings/${encodeURIComponent(id)}/transcript-lines`, { lines }).then((r) => r.data)
    ),
  getTranscript: (id) => apiV2.get(`/meetings/${encodeURIComponent(id)}/transcript`).then((r) => r.data),
  getTranscriptTxtBlob: (id) =>
    apiV2
      .get(`/meetings/${encodeURIComponent(id)}/transcript.txt`, { responseType: 'blob' })
      .then((r) => r.data),
  getTranscriptTemplates: () => apiV2.get('/meetings/transcript-templates').then((r) => r.data),
  listTranscriptReports: (id) =>
    apiV2.get(`/meetings/${encodeURIComponent(id)}/transcript/reports`).then((r) => r.data),
  synthesizeTranscript: (id, body) =>
    apiV2.post(`/meetings/${encodeURIComponent(id)}/transcript/synthesize`, body).then((r) => r.data),
  listEmailInvites: (id) =>
    apiV2.get(`/meetings/${encodeURIComponent(id)}/invites/email`).then((r) => r.data),
  sendEmailInvites: (id, emails, opts = {}) =>
    apiV2.post(`/meetings/${encodeURIComponent(id)}/invites/email`, { emails, ...opts }).then((r) => r.data),
  resendQueuedEmailInvites: (id) =>
    apiV2.post(`/meetings/${encodeURIComponent(id)}/invites/email/resend-queued`).then((r) => r.data),
  updateEmailInviteReminderSettings: (id, body) =>
    apiV2.patch(`/meetings/${encodeURIComponent(id)}/invites/reminder-settings`, body).then((r) => r.data),
  exportTranscriptReport: (id, reportId, format) =>
    apiV2
      .get(`/meetings/${encodeURIComponent(id)}/transcript/reports/${encodeURIComponent(reportId)}/export`, {
        params: { format },
        responseType: 'blob',
      })
      .then((r) => r),
  emailTranscriptReport: (id, reportId, to, opts = {}) =>
    apiV2
      .post(`/meetings/${encodeURIComponent(id)}/transcript/reports/${encodeURIComponent(reportId)}/email`, {
        to: Array.isArray(to) ? to : [to],
        includeTranscript: Boolean(opts.includeTranscript),
        note: opts.note || undefined,
      })
      .then((r) => r.data),
  uploadRecording: (id, blob, { durationSeconds, autoRefine = true } = {}) =>
    withMeetingTransientRetry(() => {
      const form = new FormData();
      const mime = String(blob?.type || '').toLowerCase();
      const ext = mime.includes('mp4')
        ? 'm4a'
        : mime.includes('ogg')
          ? 'ogg'
          : mime.includes('mpeg') || mime.includes('mp3')
            ? 'mp3'
            : 'webm';
      form.append('audio', blob, `recording.${ext}`);
      if (durationSeconds != null && Number.isFinite(Number(durationSeconds))) {
        form.append('durationSeconds', String(Math.max(1, Math.round(Number(durationSeconds)))));
      }
      form.append('autoRefine', autoRefine ? 'true' : 'false');
      return apiV2
        .post(`/meetings/${encodeURIComponent(id)}/recordings`, form, {
          headers: { 'Content-Type': undefined },
          timeout: 180_000,
        })
        .then((r) => r.data);
    }),
  refineTranscriptFromRecording: (id) =>
    apiV2
      .post(`/meetings/${encodeURIComponent(id)}/recording/refine-transcript`, {}, { timeout: 180_000 })
      .then((r) => r.data),
};

export const v2Host = {
  participants: (meetingId) => apiV2.get(`/host/meetings/${meetingId}/participants`).then((r) => r.data),
  removeParticipant: (meetingId, identity) =>
    apiV2.post(`/host/meetings/${meetingId}/participants/${encodeURIComponent(identity)}/remove`).then((r) => r.data),
  muteParticipant: (meetingId, identity, muted = true) =>
    apiV2
      .post(`/host/meetings/${meetingId}/participants/${encodeURIComponent(identity)}/mute`, { muted })
      .then((r) => r.data),
  muteAll: (meetingId, exceptIdentity) =>
    apiV2
      .post(`/host/meetings/${meetingId}/participants/mute-all`, exceptIdentity ? { exceptIdentity } : {})
      .then((r) => r.data),
  endMeeting: (meetingId) => apiV2.post(`/host/meetings/${meetingId}/end`).then((r) => r.data),
  getSttPipeline: (meetingId) => apiV2.get(`/host/meetings/${meetingId}/stt-pipeline`).then((r) => r.data),
  switchSttPipeline: (meetingId, pipeline) =>
    apiV2.post(`/host/meetings/${meetingId}/switch-stt-pipeline`, { pipeline }).then((r) => r.data),
};

export const v2Billing = {
  plans: () => apiV2.get('/billing/plans').then((r) => r.data),
  subscription: (opts = {}) =>
    apiV2
      .get('/billing/subscription', {
        params: opts.reconcile ? { reconcile: '1' } : undefined,
      })
      .then((r) => r.data),
  checkout: (planId, billingInterval, opts = {}) =>
    apiV2
      .post('/billing/checkout', {
        planId,
        ...(billingInterval ? { billingInterval } : {}),
        ...(opts.returnTo ? { returnTo: opts.returnTo } : {}),
      })
      .then((r) => r.data),
  changePlan: async (planId, subscription, billingInterval, opts = {}) => {
    const terminal = ['canceled', 'cancelled', 'incomplete_expired'].includes(String(subscription?.status || '').toLowerCase());
    const portalBody = opts.returnTo ? { returnTo: opts.returnTo } : {};
    if (subscription?.stripe_subscription_id && !terminal) return v2Billing.portal(portalBody);
    try {
      return await v2Billing.checkout(planId, billingInterval, opts);
    } catch (error) {
      // Another checkout may have completed since this page loaded.
      if (error.response?.status === 409 && error.response?.data?.code === 'subscription_exists') {
        return v2Billing.portal(portalBody);
      }
      throw error;
    }
  },
  portal: (body) => apiV2.post('/billing/portal', body || {}).then((r) => r.data),
  resume: () => apiV2.post('/billing/resume', {}).then((r) => r.data),
  settleDryRun: (body) => apiV2.post('/billing/settle-dry-run', body || {}).then((r) => r.data),
  updateOverageAutoCharge: (body) => apiV2.patch('/billing/overage-auto-charge', body).then((r) => r.data),
};

export const v2Admin = {
  dashboard: (days = 14) => apiV2.get('/admin/dashboard', { params: { days } }).then((r) => r.data),
  acknowledgeUsageAlerts: (body = {}) =>
    apiV2.post('/admin/usage-alerts/acknowledge', body).then((r) => r.data),
  grantBonusMinutes: (orgId, body) =>
    apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/credits/minutes`, body).then((r) => r.data),
  revokeCreditGrant: (orgId, grantId, body) =>
    apiV2
      .post(`/admin/orgs/${encodeURIComponent(orgId)}/credits/${encodeURIComponent(grantId)}/revoke`, body)
      .then((r) => r.data),
  applyStripeBalanceCredit: (orgId, body) =>
    apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/credits/stripe-balance`, body).then((r) => r.data),
  waivePendingOverages: (orgId, body) =>
    apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/credits/waive-overage`, body).then((r) => r.data),
  patchOrgTags: (orgId, body) =>
    apiV2.patch(`/admin/orgs/${encodeURIComponent(orgId)}/tags`, body).then((r) => r.data),
  addOrgNote: (orgId, body) =>
    apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/notes`, body).then((r) => r.data),
  patchOrgNote: (orgId, noteId, body) =>
    apiV2
      .patch(`/admin/orgs/${encodeURIComponent(orgId)}/notes/${encodeURIComponent(noteId)}`, body)
      .then((r) => r.data),
  deleteOrgNote: (orgId, noteId) =>
    apiV2
      .delete(`/admin/orgs/${encodeURIComponent(orgId)}/notes/${encodeURIComponent(noteId)}`)
      .then((r) => r.data),
  users: () => apiV2.get('/admin/users').then((r) => r.data),
  userDetail: (userId) => apiV2.get(`/admin/users/${encodeURIComponent(userId)}`).then((r) => r.data),
  disableUser: (userId, body) => apiV2.post(`/admin/users/${encodeURIComponent(userId)}/disable`, body).then((r) => r.data),
  enableUser: (userId, body) => apiV2.post(`/admin/users/${encodeURIComponent(userId)}/enable`, body).then((r) => r.data),
  sendPasswordReset: (userId, body) =>
    apiV2.post(`/admin/users/${encodeURIComponent(userId)}/send-password-reset`, body).then((r) => r.data),
  orgs: () => apiV2.get('/admin/orgs').then((r) => r.data),
  orgDetail: (orgId) => apiV2.get(`/admin/orgs/${encodeURIComponent(orgId)}`).then((r) => r.data),
  suspendOrg: (orgId, body) => apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/suspend`, body).then((r) => r.data),
  reactivateOrg: (orgId, body) => apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/reactivate`, body).then((r) => r.data),
  patchBillingStatus: (orgId, body) =>
    apiV2.patch(`/admin/orgs/${encodeURIComponent(orgId)}/billing-status`, body).then((r) => r.data),
  patchOrgLimits: (orgId, body) => apiV2.patch(`/admin/orgs/${encodeURIComponent(orgId)}/limits`, body).then((r) => r.data),
  emailOrg: (orgId, body) => apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/email`, body).then((r) => r.data),
  setPlan: (orgId, body) => apiV2.patch(`/admin/orgs/${encodeURIComponent(orgId)}/plan`, body).then((r) => r.data),
  setComp: (orgId, body) => apiV2.patch(`/admin/orgs/${encodeURIComponent(orgId)}/comp`, body).then((r) => r.data),
  plans: () => apiV2.get('/admin/plans').then((r) => r.data),
  patchPlan: (planId, body) => apiV2.patch(`/admin/plans/${encodeURIComponent(planId)}`, body).then((r) => r.data),
  revenue: () => apiV2.get('/admin/revenue').then((r) => r.data),
  disputes: (params = {}) => apiV2.get('/admin/disputes', { params }).then((r) => r.data),
  liveKitCosts: month => apiV2.get('/admin/costs/livekit', { params: { month } }).then(r => r.data),
  importLiveKitInvoice: form => apiV2.post('/admin/costs/livekit', form, { headers: { 'Content-Type': 'multipart/form-data' } }).then(r => r.data),
  liveKitInvoicePdf: month => apiV2.get('/admin/costs/livekit/' + encodeURIComponent(month) + '/pdf', { responseType: 'blob' }).then(r => r.data),
  retryLiveKitInvoice: month => apiV2.post('/admin/costs/livekit/' + encodeURIComponent(month) + '/retry'),
  costsSummary: () => apiV2.get('/admin/costs/summary').then((r) => r.data),
  audit: () => apiV2.get('/admin/audit').then((r) => r.data),
  trends: (days = 30) => apiV2.get('/admin/trends', { params: { days } }).then((r) => r.data),
  meetings: (params = {}) => apiV2.get('/admin/meetings', { params }).then((r) => r.data),
  meetingCosts: (meetingId) =>
    apiV2.get(`/admin/meetings/${encodeURIComponent(meetingId)}/costs`).then((r) => r.data),
  guests: (days = 30) => apiV2.get('/admin/guests', { params: { days } }).then((r) => r.data),
  webhooks: (limit = 50) => apiV2.get('/admin/webhooks', { params: { limit } }).then((r) => r.data),
  announcements: () => apiV2.get('/admin/announcements').then((r) => r.data),
  createAnnouncement: (body) => apiV2.post('/admin/announcements', body).then((r) => r.data),
  patchAnnouncement: (id, body) => apiV2.patch(`/admin/announcements/${encodeURIComponent(id)}`, body).then((r) => r.data),
  marketingWorkflow: () => apiV2.get('/admin/email/workflow').then((r) => r.data),
  broadcastEmail: (body) => apiV2.post('/admin/email/broadcast', body).then((r) => r.data),
  billingConfig: () => apiV2.get('/admin/billing/config').then((r) => r.data),
  patchBillingConfig: (body) => apiV2.patch('/admin/billing/config', body).then((r) => r.data),
  emailConfig: () => apiV2.get('/admin/email/config').then((r) => r.data),
  patchEmailConfig: (body) => apiV2.patch('/admin/email/config', body).then((r) => r.data),
  marketingEmailConfig: () => apiV2.get('/admin/marketing/email').then((r) => r.data),
  patchMarketingEmailConfig: (body) =>
    apiV2.patch('/admin/marketing/email', body).then((r) => r.data),
  storageConfig: () => apiV2.get('/admin/storage/config').then((r) => r.data),
  patchStorageConfig: (body) => apiV2.patch('/admin/storage/config', body).then((r) => r.data),
  testStorage: (body) => apiV2.post('/admin/storage/test', body || {}).then((r) => r.data),
  agentAlertsConfig: () => apiV2.get('/admin/agent-alerts/config').then((r) => r.data),
  patchAgentAlertsConfig: (body) => apiV2.patch('/admin/agent-alerts/config', body).then((r) => r.data),
  acknowledgeAgentAlerts: (body = {}) => apiV2.post('/admin/agent-alerts/acknowledge', body).then((r) => r.data),
  resetAgentCircuit: (body = {}) => apiV2.post('/admin/agent-alerts/reset-circuit', body).then((r) => r.data),
  testAgentAlerts: () => apiV2.post('/admin/agent-alerts/test', {}).then((r) => r.data),
  notetakerConfig: () => apiV2.get('/admin/notetaker/config').then((r) => r.data),
  patchNotetakerConfig: (body) => apiV2.patch('/admin/notetaker/config', body).then((r) => r.data),
  verifyNotetakerConfig: (body = {}) => apiV2.post('/admin/notetaker/verify', body).then((r) => r.data),
  cancelOrgSubscription: (orgId, body) =>
    apiV2.post(`/admin/orgs/${encodeURIComponent(orgId)}/cancel-subscription`, body).then((r) => r.data),
  marketingConsent: (params = {}) => apiV2.get('/admin/consent/marketing', { params }).then((r) => r.data),
};

export const v2Announcements = {
  active: () => apiV2.get('/announcements/active').then((r) => r.data),
};

export const v2Usage = {
  recordEvent: (body) => apiV2.post('/usage/events', body).then((r) => r.data),
  summary: () => apiV2.get('/usage/summary').then((r) => r.data),
  rollup: (body) => apiV2.post('/usage/rollup', body || {}).then((r) => r.data),
};

export const v2Contacts = {
  list: () => apiV2.get('/contacts').then((r) => r.data),
  save: (body) => apiV2.post('/contacts', body).then((r) => r.data),
  remove: (id) => apiV2.delete(`/contacts/${encodeURIComponent(id)}`).then((r) => r.data),
  acceptRequest: (id, body = {}) =>
    apiV2.post(`/contacts/requests/${encodeURIComponent(id)}/accept`, body).then((r) => r.data),
  dismissRequest: (id, body = {}) =>
    apiV2.post(`/contacts/requests/${encodeURIComponent(id)}/dismiss`, body).then((r) => r.data),
};

// A log acknowledgement can outlive its page. Wait for it before loading history
// on Home so a fast navigation cannot leave an already-read call in the banner.
const pendingCallHistoryReads = new Set();

export const v2Calls = {
  start: (body) => apiV2.post('/calls/start', body).then((r) => r.data),
  incoming: () => apiV2.get('/calls/incoming').then((r) => r.data),
  history: async () => {
    await Promise.all([...pendingCallHistoryReads]);
    return apiV2.get('/calls/history').then((r) => r.data);
  },
  markHistoryRead: (callIds) => {
    const request = apiV2.post('/calls/history/read', { callIds }, { timeout: 10000 }).then((r) => r.data);
    const settled = request.catch(() => {});
    pendingCallHistoryReads.add(settled);
    settled.then(() => pendingCallHistoryReads.delete(settled));
    return request;
  },
  status: (id) => apiV2.get(`/calls/${encodeURIComponent(id)}/status`).then((r) => r.data),
  respond: (id, action) =>
    apiV2.post(`/calls/${encodeURIComponent(id)}/respond`, { action }).then((r) => r.data),
};

export const v2Push = {
  vapidPublicKey: () => apiV2.get('/push/vapid-public-key').then((r) => r.data),
  subscribe: (subscription) => apiV2.post('/push/subscribe', { subscription }).then((r) => r.data),
  registerIosToken: (payload) => apiV2.post('/push/ios-token', payload).then((r) => r.data),
  status: () => apiV2.get('/push/status').then((r) => r.data),
  iosDebug: (payload) => apiV2.post('/push/ios-debug', payload).then((r) => r.data).catch(() => {}),
};

export const v2Notetaker = {
  parseUrl: (url) => apiV2.post('/notetaker/parse-url', { url }).then((r) => r.data),
  listSessions: () => apiV2.get('/notetaker/sessions').then((r) => r.data),
  createSession: (body) => apiV2.post('/notetaker/sessions', body).then((r) => r.data),
  getSession: (id) => apiV2.get(`/notetaker/sessions/${encodeURIComponent(id)}`).then((r) => r.data),
  stopSession: (id) => apiV2.post(`/notetaker/sessions/${encodeURIComponent(id)}/stop`, {}).then((r) => r.data),
  calendars: () => apiV2.get('/notetaker/calendars').then((r) => r.data),
  listCalendars: () => apiV2.get('/notetaker/calendars').then((r) => r.data),
  connectCalendarUrl: (provider = 'google_calendar', opts = {}) =>
    apiV2
      .post('/notetaker/calendars/connect-url', {
        provider,
        ...(opts.returnTo ? { returnTo: opts.returnTo } : {}),
      })
      .then((r) => r.data),
  patchCalendar: (id, body) =>
    apiV2.patch(`/notetaker/calendars/${encodeURIComponent(id)}`, body).then((r) => r.data),
  syncCalendar: (id) => apiV2.post(`/notetaker/calendars/${encodeURIComponent(id)}/sync`, {}).then((r) => r.data),
  deleteCalendar: (id) => apiV2.delete(`/notetaker/calendars/${encodeURIComponent(id)}`).then((r) => r.data),
  calendarEvents: () => apiV2.get('/notetaker/calendar-events').then((r) => r.data),
  toggleCalendarEvent: (id, enabled) =>
    apiV2.post(`/notetaker/calendar-events/${encodeURIComponent(id)}/toggle`, { enabled }).then((r) => r.data),
};

export default apiV2;
