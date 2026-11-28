import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { MarketingNav } from '../marketing/MarketingNav';
import { MarketingFooter } from '../marketing/MarketingFooter';
import LaliaSupportLauncher from '../../v2/components/LaliaSupportLauncher';

const COMPANY_LEGAL_NAME = 'Oracle Orchestration LLC';
const LAST_UPDATED = 'November 28, 2026';
const CONTACT_EMAIL = 'hello@lalia.cloud';

function Section({ title, children }) {
  return (
    <section className="mt-10">
      <h2 className="text-xl font-semibold tracking-tight text-foreground">{title}</h2>
      <div className="mt-3 space-y-3 text-base leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <MarketingNav />
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-sm text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>

        <p className="mt-8 text-base leading-relaxed text-muted-foreground">
          This Privacy Policy explains how {COMPANY_LEGAL_NAME}, a Wyoming limited liability company (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or
          &ldquo;our&rdquo;) collects, uses, and shares information when you use Lalia, our video-conferencing
          service with real-time translation and live captions (the &ldquo;Service&rdquo;).
        </p>

        <Section title="1. Information We Collect">
          <ul className="list-disc space-y-2 pl-6">
            <li>
              <span className="font-medium text-foreground">Account information.</span> When you create an account, we
              collect your name, email address, and password (stored in hashed form), along with organization details
              you provide.
            </li>
            <li>
              <span className="font-medium text-foreground">Meeting metadata.</span> We collect information about
              meetings, such as meeting titles, participant display names, join and leave times, durations, and
              language settings.
            </li>
            <li>
              <span className="font-medium text-foreground">Meeting transcripts.</span> Transcript saving is on by
              default for new calls and meetings. Finalized captions and translations are saved for later review and
              optional AI reports. Participants see a notice before joining. The host can turn saving off in meeting
              settings; live captions and translations continue, but new transcript lines are not saved. Turning saving
              off does not delete text already saved. Existing meetings keep their selected setting, and hosts can
              delete saved transcripts through the Service.
            </li>
            <li>
              <span className="font-medium text-foreground">Optional audio recordings and calendar sync.</span> Live
              meeting audio and video are not recorded unless a host explicitly starts room recording or dispatches /
              enables the Lalia AI Notetaker for an external Zoom, Google Meet, Microsoft Teams, or Webex call (with an
              in-call recording notice). If you connect Google Calendar or Microsoft Outlook for Notetaker scheduling,
              we access read-only upcoming calendar event titles, times, attendee emails, and meeting links solely to
              display and schedule your opted-in Notetaker sessions.
            </li>
            <li>
              <span className="font-medium text-foreground">Usage, device push tokens, and cost telemetry.</span> We
              collect usage data such as feature usage, participant-minutes, service-cost metrics, and optional mobile
              push/VoIP notification tokens (when you grant permission on iOS or web) to deliver incoming call alerts,
              operate billing, enforce plan limits, and improve the Service.
            </li>
            <li>
              <span className="font-medium text-foreground">Payment information.</span> Payments are handled by our
              payment processor. We do not store full payment card numbers.
            </li>
            <li>
              <span className="font-medium text-foreground">Support submissions.</span> When you contact us or use
              in-app help, we collect your message, category (support, bug, or feature request), optional attachments,
              and technical context such as browser type, page URL, and meeting settings to investigate and respond.
            </li>
            <li>
              <span className="font-medium text-foreground">Communication preferences.</span> If you opt in, we may
              store your preferences for product updates by email and, when available, text or phone. You can change
              these preferences in account settings.
            </li>
          </ul>
        </Section>

        <Section title="2. How We Use Information">
          <ul className="list-disc space-y-1 pl-6">
            <li>Provide, operate, and maintain the Service, including real-time captions and translation;</li>
            <li>Manage accounts, subscriptions, billing, and plan limits;</li>
            <li>Communicate with you about the Service, including support and important notices;</li>
            <li>Send optional product updates when you have opted in;</li>
            <li>Monitor performance, prevent abuse, and keep the Service secure;</li>
            <li>Improve and develop the Service, including triaging support with automated tools;</li>
            <li>Comply with legal obligations.</li>
          </ul>
          <p>We do not sell your personal information.</p>
        </Section>

        <Section title="3. Marketing Communications">
          <p>
            Transactional messages (such as password resets, billing receipts, security alerts, and replies to your
            support tickets) are sent as part of the Service and do not require separate marketing consent.
          </p>
          <p>
            Product updates and promotional emails are sent only if you opt in. You can withdraw consent at any time in
            account settings or by contacting us. SMS and phone marketing are not offered until we enable those channels
            and obtain any additional consent required by law.
          </p>
        </Section>

        <Section title="4. Data Retention">
          <p>
            By default, live meeting audio and video streams are processed transiently in real time and are not stored.
            When a host explicitly starts room audio recording or schedules an AI Notetaker bot, the resulting audio
            recording (MP3) is stored in encrypted cloud object storage so participants with access can replay the
            meeting and refine transcripts. Transcript saving is on by default for new calls and meetings and can be
            turned off by the host. Saved transcripts and optional recordings remain until deleted; hosts and
            organization admins can delete stored transcripts and meetings through the Service. Account information is
            retained while your account is active; when you delete your account (via <strong>Settings → Delete account</strong>{' '}
            in the web or iOS app, or by contacting us), we delete or anonymize your personal information and personal
            workspace data immediately, except where limited retention is required for legal, billing, or security
            purposes.
          </p>
          <p>
            Encrypted recovery backups may retain copies of deleted information until those backups expire.
            Daily backups are scheduled to expire after 30 days; permanent deletion may take additional time
            while automated retention processing completes.
          </p>
        </Section>

        <Section title="5. How We Share Information & Third-Party AI Processing">
          <p>
            We share information only with vetted service providers and AI processors necessary to deliver the features
            you initiate in the Service, including:
          </p>
          <ul className="list-disc space-y-1.5 pl-6">
            <li>
              <span className="font-medium text-foreground">Real-time media &amp; cloud hosting (LiveKit &amp; AWS):</span>{' '}
              transports encrypted live audio/video streams and stores encrypted workspace files and optional recordings;
            </li>
            <li>
              <span className="font-medium text-foreground">
                Speech-to-text, live translation, and AI summaries (xAI &amp; Deepgram):
              </span>{' '}
              processes meeting audio and transcript text to generate live captions, real-time voice translations, and
              host-requested AI meeting summaries or transcript cleanup;
            </li>
            <li>
              <span className="font-medium text-foreground">External meeting bot infrastructure (Recall.ai):</span>{' '}
              used only when you explicitly dispatch a Notetaker bot to an external meeting link or opt in via Calendar
              Sync;
            </li>
            <li>
              <span className="font-medium text-foreground">Payment &amp; email delivery (Stripe &amp; Resend):</span>{' '}
              processes subscription billing and transactional notifications.
            </li>
          </ul>
          <p>
            These third-party providers process data solely on our instructions under contractual confidentiality and
            data-protection obligations and do not sell your personal information. We may also disclose information if
            required by law, to protect our rights or the safety of users, or in connection with a merger, acquisition,
            or sale of assets (with notice where required).
          </p>
        </Section>

        <Section title="6. Security">
          <p>
            We use industry-standard safeguards to protect your information. Data is encrypted in transit, account
            passwords are stored in hashed form, and access to production systems is restricted. No method of
            transmission or storage is completely secure, so we cannot guarantee absolute security; please use a
            strong, unique password for your account.
          </p>
        </Section>

        <Section title="7. Your Rights & Account Deletion">
          <p>
            Depending on where you live, you may have rights to access, correct, export, or delete your personal
            information, and to object to or restrict certain processing. You can permanently delete your account and
            personal workspace data at any time directly inside the app under <strong>Settings → Delete account</strong>,
            delete individual meetings or transcripts from your workspace, or contact us at{' '}
            <a className="rounded-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>{' '}
            to exercise your rights. We will respond within the timeframes required by applicable law.
          </p>
        </Section>

        <Section title="8. Children's Privacy">
          <p>
            The Service is not directed to children under 13 (or the applicable minimum age in your jurisdiction), and
            we do not knowingly collect personal information from them. If you believe a child has provided us with
            personal information, please contact us so we can delete it.
          </p>
        </Section>

        <Section title="9. Changes to This Policy">
          <p>
            We may update this Privacy Policy from time to time. If we make material changes, we will provide notice
            through the Service or by email. The &ldquo;Last updated&rdquo; date at the top reflects the most recent
            revision.
          </p>
        </Section>

        <Section title="10. Contact">
          <p>
            Questions about this Privacy Policy or our data practices? Contact us at{' '}
            <a className="rounded-sm text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
            .
          </p>
        </Section>
      </main>
      <MarketingFooter />
      <LaliaSupportLauncher audience="public" />
    </div>
  );
}
