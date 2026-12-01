/**
 * Tier 1 Product & Integration Pillar Pages (Master Content Creator brief-aligned).
 * Every capability, limit, and workflow matches verified Lalia v2 production behavior.
 */

export const PILLAR_PAGES = [
  {
    slug: 'ai-meeting-notetaker',
    eyebrow: 'EXTERNAL AI NOTETAKER · CALENDAR SYNC',
    title: 'AI Meeting Notetaker for Zoom, Google Meet, Teams & Webex — Lalia',
    description:
      'Connect Google Calendar or Microsoft Outlook to send Lalia’s AI Notetaker into Zoom, Google Meet, Microsoft Teams, and Webex calls for speaker-labeled transcripts and summaries.',
    h1Lead: 'One AI Notetaker across',
    h1Mint: 'Zoom, Meet, Teams & Webex.',
    lead: 'Keep every external invite on your calendar while capturing speaker-labeled transcripts, decisions, and action items in one searchable workspace—with post-call translation across 61 languages.',
    primaryCta: { label: 'Connect your calendar free', href: '/signup' },
    secondaryCta: { label: 'Try live voice demo', href: '/demo' },
    panelKicker: '3 WAYS TO DISPATCH LALIA NOTETAKER',
    panelTurns: [
      {
        meta: '01 · GOOGLE CALENDAR & MICROSOFT OUTLOOK',
        main: 'Automatic sync for scheduled meetings',
        sub: 'Auto-detects Zoom, Meet, Teams & Webex links with per-event join toggles.',
      },
      {
        meta: '02 · AD-HOC MEETING LINK',
        main: 'Paste any live meeting URL on demand',
        sub: 'Dispatch Lalia into an unscheduled call in seconds from your workspace.',
      },
      {
        meta: '03 · DEDICATED CALENDAR EMAIL',
        main: 'Invite your workspace notetaker address',
        sub: 'Add Lalia directly to any calendar invite—even from a phone or external host.',
      },
    ],
    sections: [
      {
        kicker: 'HOW IT WORKS IN YOUR EXISTING STACK',
        heading: 'Stay present in the call. Skip the manual recap.',
        intro:
          'Whether you host on Google Meet, join a client’s Microsoft Teams tenant, or hop onto a partner’s Zoom link, Lalia captures a clean record without forcing anyone to switch tools.',
        cards: [
          {
            title: 'Calendar OAuth with per-meeting control',
            body: 'Connect Google Calendar or Microsoft Outlook once. Lalia lists upcoming video meetings so you can leave auto-join on by default or toggle individual calls on and off.',
          },
          {
            title: 'Speaker-diarized transcripts & audio',
            body: 'Review who said what with timestamps and optional audio playback, then translate captured transcripts after the call when stakeholders work in different languages.',
          },
          {
            title: 'Structured summaries, decisions & action items',
            body: 'Generate an executive summary, decisions log, or owner-assigned action items in one click—then email the PDF and transcript to participants or export Markdown.',
          },
        ],
      },
      {
        kicker: 'CHOOSE THE RIGHT WORKFLOW',
        heading: 'External AI Notetaker vs. Lalia Translated Rooms',
        intro:
          'Lalia gives your workspace both tools under one account so you can match each meeting to what participants actually need.',
        table: {
          headers: ['Capability', 'Lalia AI Notetaker (Zoom / Meet / Teams / Webex)', 'Lalia Live Room (Browser & iOS)'],
          rows: [
            ['Where the call happens', 'Inside your existing Zoom, Meet, Teams, or Webex link', 'In a Lalia WebRTC room or 1-on-1 direct call'],
            ['Live spoken voice translation during call', 'Not injected into external meeting audio', 'Yes — real-time phrase-level voice + bilingual captions in 61 languages'],
            ['Speaker-labeled transcript & recording', 'Yes — captured automatically when Lalia joins', 'Yes — opt-in cloud recording & bilingual transcript'],
            ['Post-call AI summaries & action items', 'Yes — PDF, Markdown, text & 1-click email delivery', 'Yes — PDF, Markdown, text & 1-click email delivery'],
            ['External guest experience', 'Normal Zoom / Meet / Teams invite', 'Zero-download browser guest link or QR code'],
          ],
        },
      },
    ],
    faqs: [
      {
        q: 'Which meeting platforms does Lalia’s AI Notetaker support?',
        a: 'Lalia joins Zoom, Google Meet, Microsoft Teams, and Webex meetings via automatic Google Calendar or Microsoft Outlook sync, instant URL paste, or calendar email invite.',
      },
      {
        q: 'Can I control which calendar events Lalia joins?',
        a: 'Yes. Inside the Notetaker tab you can inspect upcoming synced calendar events, toggle Lalia on or off per meeting, or disconnect your calendar at any time.',
      },
      {
        q: 'Does the AI Notetaker translate speech out loud inside a Zoom or Teams call?',
        a: 'No—external bots record, transcribe with speaker labels, translate transcripts after the session, and generate AI recaps. When participants need live bidirectional spoken voice translation during the call itself, open a Lalia room and share an instant browser guest link.',
      },
      {
        q: 'Is the AI Notetaker included on the Free plan?',
        a: 'Yes. Every Free workspace includes 60 participant-minutes and 60 translation minutes per month with no credit card required so you can test both Lalia rooms and external meeting capture.',
      },
    ],
    relatedLinks: [
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'Zoom Translation & Notes', href: '/zoom-live-translation' },
      { label: 'Google Meet Translation', href: '/google-meet-translation' },
      { label: 'Microsoft Teams Notes', href: '/microsoft-teams-translation' },
      { label: 'Compare AI Notetakers (Blog)', href: '/blog/best-multilingual-ai-meeting-notetakers' },
    ],
  },
  {
    slug: 'multilingual-video-calls',
    eyebrow: 'LIVE SPOKEN TRANSLATION · 61 LANGUAGES',
    title: 'Multilingual Video Calls with Live Voice Translation — Lalia',
    description:
      'Host real-time translated video calls and 1-on-1 conversations across 61 languages. Share a zero-download browser link so everyone speaks and hears their own language.',
    h1Lead: 'Video calls where everyone hears',
    h1Mint: 'their own language.',
    lead: 'Stop pausing every two sentences for a relay translation. In Lalia, each participant chooses their language—reading streaming captions immediately while hearing natural phrase-level translated speech.',
    primaryCta: { label: 'Start a free translated call', href: '/signup' },
    secondaryCta: { label: 'Test your mic in Translation Lab', href: '/demo' },
    audioSample: { src: '/assets/demo-voices/es.mp3', label: 'Hear neural Spanish voice sample' },
    panelKicker: 'LIVE MULTI-LANE AUDIO ARCHITECTURE',
    panelTurns: [
      {
        meta: 'SPEAKER (ENGLISH · NEW YORK)',
        main: '“Let’s finalize the Q2 launch schedule before Friday.”',
        sub: 'Interim captions stream in real time while the clause completes.',
      },
      {
        meta: 'LISTENER A (SPANISH · MADRID)',
        main: '“Definamos el calendario de lanzamiento del segundo trimestre antes del viernes.”',
        sub: 'Spoken on Spanish audio lane · Original voice gently ducked.',
      },
      {
        meta: 'LISTENER B (JAPANESE · TOKYO)',
        main: '「金曜日までに第2四半期のローンチ日程を確定しましょう。」',
        sub: 'Spoken on Japanese audio lane simultaneously—nobody waits in line.',
      },
    ],
    sections: [
      {
        kicker: 'BUILT FOR REAL CONVERSATIONS',
        heading: 'Zero downloads for clients. Native CallKit for your team.',
        intro:
          'Cross-language calls break down when external guests get stuck installing desktop apps or creating accounts before saying hello.',
        cards: [
          {
            title: 'Instant browser guest links & QR codes',
            body: 'Send a single URL or scannable QR code. Clients open Safari or Chrome on desktop or mobile, pick their language among 61 options, and join—no install or login required.',
          },
          {
            title: '1-on-1 direct calling with iPhone CallKit',
            body: 'Save frequent contacts in your workspace and ring them directly like a phone call, complete with native incoming call alerts on iOS and background audio support.',
          },
          {
            title: 'Group rooms, screen share & interpreter floor',
            body: 'Run collaborative multi-person meetings with screen sharing, or switch to Broadcast / Interpreter floor mode for structured town halls and briefings.',
          },
        ],
      },
      {
        kicker: 'WHY PHRASE-LEVEL VOICE MATTERS',
        heading: 'Two clocks: streaming captions for the eye, complete thoughts for the ear',
        intro:
          'Word-by-word voice streaming speaks false starts out loud and scrambles grammar in verb-final languages like Japanese or German. Lalia separates visual and spoken timing.',
        cards: [
          {
            title: 'Immediate visual feedback',
            body: 'Streaming speech recognition and interim translations appear on screen as someone talks so listeners follow the thought immediately.',
          },
          {
            title: 'Clause-level neural speech',
            body: 'As soon as a speaker completes a phrase or natural pause, Lalia commits an idiomatic translation and speaks it clearly on each listener’s dedicated language track.',
          },
        ],
        gridCols: 2,
      },
    ],
    faqs: [
      {
        q: 'Can three or more people use different languages in the same meeting?',
        a: 'Yes. Each participant selects their own language on join. Lalia routes translated speech into separate per-language audio tracks so English, Spanish, and Japanese participants all listen simultaneously without turn-taking delays.',
      },
      {
        q: 'Do external guests consume their own Lalia minutes?',
        a: 'No—guests do not even need a Lalia account. Participant-minutes and translation minutes are metered to the host’s workspace, with 60 free minutes on each meter every month on the Free plan.',
      },
      {
        q: 'What if someone switches languages mid-call?',
        a: 'Participants can change their spoken or listening language right inside the meeting controls, and Lalia skips voice translation whenever two participants already share the same language.',
      },
      {
        q: 'When should we still use a human interpreter?',
        a: 'Everyday sales, engineering, sourcing, and partner calls work well with live AI translation. For courtroom, medical, or regulated proceedings requiring certified interpretation, book a qualified human interpreter.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Supported Languages', href: '/languages' },
      { label: 'English ↔ Spanish Calls', href: '/translate/english-spanish' },
      { label: 'English ↔ Japanese Calls', href: '/translate/english-japanese' },
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
      { label: 'Why Phrase-Level Commits Win (Blog)', href: '/blog/why-phrase-level-commits-beat-word-by-word-streaming' },
    ],
  },
  {
    slug: 'zoom-live-translation',
    eyebrow: 'ZOOM WORKFLOWS · LIVE VOICE & AI NOTES',
    title: 'Zoom Live Translation & Multilingual AI Meeting Notes — Lalia',
    description:
      'Need live spoken translation or multilingual meeting notes alongside Zoom? Compare Zoom translated captions vs. Lalia voice-translated rooms and Zoom AI Notetaker sync.',
    h1Lead: 'Multilingual meetings & AI notes',
    h1Mint: 'built for Zoom teams.',
    lead: 'Keep Lalia’s AI Notetaker on your everyday Zoom calendar invites for speaker-labeled transcripts and recaps—and open a zero-download Lalia room whenever a call needs real-time spoken voice translation.',
    primaryCta: { label: 'Start free with Zoom & Lalia', href: '/signup' },
    secondaryCta: { label: 'Read Zoom captions comparison', href: '/blog/zoom-translated-captions-vs-live-voice-translation' },
    panelKicker: 'TWO WAYS ZOOM TEAMS USE LALIA',
    panelTurns: [
      {
        meta: 'MODE 1 · KEEP MEETING ON ZOOM',
        main: 'Auto-join Zoom links with Lalia AI Notetaker',
        sub: 'Captures audio, speaker-diarized transcript, post-call translation & PDF/email summary.',
      },
      {
        meta: 'MODE 2 · LIVE SPOKEN VOICE TRANSLATION',
        main: 'Share a browser-based Lalia room link',
        sub: 'Clients join in Chrome or Safari with zero downloads and hear translated speech in 61 languages.',
      },
    ],
    sections: [
      {
        kicker: 'SOLVING THE SUBTITLE BOTTLENECK',
        heading: 'Why global teams pair Lalia with Zoom',
        intro:
          'Reading translated subtitles at the bottom of a screen works for passive webinars, but fast back-and-forth sales discovery, design reviews, and supplier negotiations need natural voice and shared post-call clarity.',
        table: {
          headers: ['Scenario', 'Standard Subtitle-Only Add-Ons', 'With Lalia Workspace'],
          rows: [
            ['External client speaks Spanish, you speak English', 'Both sides read small moving subtitles while trying to inspect shared slides', 'Each person hears natural phrase-level translated speech + bilingual captions in a browser Lalia room'],
            ['Guest software requirements', 'Often prompts desktop client install or account sign-in', 'Instant browser guest link on desktop or mobile—zero install'],
            ['Everyday internal or English Zoom calls', 'Separate recording/notes tool needed', 'Lalia AI Notetaker auto-joins from Google Calendar or Outlook and emails action items'],
            ['Getting started cost', 'Paid per-host workplace + translation add-on licenses', 'Free plan includes 60 participant-minutes & 60 translation minutes/month (no card)'],
          ],
        },
      },
      {
        kicker: 'SETUP IN UNDER TWO MINUTES',
        heading: 'No Zoom marketplace admin headaches required',
        intro:
          'You do not need IT admin approval just to capture notes on an external Zoom invite or host a translated client call.',
        cards: [
          {
            title: '1. Sync Google Calendar or Outlook',
            body: 'Lalia detects Zoom URLs on your calendar automatically—or paste any `zoom.us` join link on demand right before a call starts.',
          },
          {
            title: '2. Spin up translated rooms when voice matters',
            body: 'Drop a Lalia guest link into your calendar invite whenever participants speak different primary languages and need live spoken audio.',
          },
          {
            title: '3. Centralize every transcript & recap',
            body: 'Both your Zoom recordings and Lalia translated rooms land in the same Meetings library with executive summaries, decisions, and action items.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Can Lalia’s AI Notetaker join Zoom meetings hosted by external clients?',
        a: 'Yes. Paste the external Zoom link in your Lalia workspace or invite your workspace notetaker email—once the host admits Lalia from the waiting room, it records, labels speakers, and builds your AI summary.',
      },
      {
        q: 'How do I get live spoken voice translation instead of just post-call notes?',
        a: 'Host that session in a Lalia room and send the browser guest link. Participants join with zero downloads and hear phrase-level translated speech across 61 languages.',
      },
      {
        q: 'Can I export transcripts and summaries for teammates who missed the Zoom call?',
        a: 'Yes. Export PDF, Markdown, or plain-text transcripts, or email the executive summary and action items directly from Lalia in one click.',
      },
    ],
    relatedLinks: [
      { label: 'Zoom Captions vs. Live Voice (Blog)', href: '/blog/zoom-translated-captions-vs-live-voice-translation' },
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'English ↔ Spanish Translator', href: '/translate/english-spanish' },
    ],
  },
  {
    slug: 'google-meet-translation',
    eyebrow: 'GOOGLE WORKSPACE & MEET · VOICE + CALENDAR SYNC',
    title: 'Google Meet Translation & Calendar AI Notetaker — Lalia',
    description:
      'Connect Google Calendar to auto-capture Google Meet transcripts and summaries—or host zero-download translated video calls in 61 languages with Lalia.',
    h1Lead: 'Spoken translation & AI notes for',
    h1Mint: 'Google Calendar teams.',
    lead: 'Connect Google Calendar in two clicks to send Lalia’s AI Notetaker into scheduled Google Meet sessions—and switch to a Lalia live room whenever cross-language conversations need spoken voice translation.',
    primaryCta: { label: 'Connect Google Calendar free', href: '/signup' },
    secondaryCta: { label: 'Try live voice demo', href: '/demo' },
    panelKicker: 'BUILT FOR GOOGLE WORKSPACE HABITS',
    panelTurns: [
      {
        meta: 'GOOGLE CALENDAR OAUTH',
        main: 'Auto-detects `meet.google.com` links on your schedule',
        sub: 'Toggle Lalia Notetaker on or off per event without leaving your workspace.',
      },
      {
        meta: 'BROWSER-FIRST EXPERIENCE',
        main: 'Same zero-install browser simplicity as Meet',
        sub: 'Lalia guest links open directly in Chrome or Safari with spoken translation in 61 languages.',
      },
    ],
    sections: [
      {
        kicker: 'BEYOND SUBTITLES',
        heading: 'When translated captions aren’t enough for a working session',
        intro:
          'Google Workspace teams love browser-based links because nobody has to install software. Lalia keeps that exact browser-native speed while adding spoken neural voice translation and cross-platform meeting notes.',
        cards: [
          {
            title: 'Hear the translation out loud',
            body: 'Instead of reading captions while screen-sharing code, spreadsheets, or designs, participants hear natural phrase-level speech in their own language.',
          },
          {
            title: '61 languages with no enterprise tier lock-in',
            body: 'Start free with 60 participant-minutes and 60 translation minutes each month—ideal for startups, agencies, and international project teams.',
          },
          {
            title: 'Works across Meet, Zoom, Teams & Webex',
            body: 'Even if your internal team lives on Google Meet, external customers send Zoom and Teams links. Lalia’s Notetaker covers all four from one Google Calendar connection.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'How does Google Calendar sync work with Lalia?',
        a: 'Sign in to Lalia, open the Notetaker page, and connect Google Calendar via secure OAuth. Lalia reads upcoming events with meeting URLs so it can join and transcribe your calls automatically.',
      },
      {
        q: 'Do guests need a Google account to join a Lalia translated call?',
        a: 'No. Anyone with your Lalia guest link can join from Chrome, Safari, Edge, or Firefox on desktop or mobile, enter their display name, pick their language, and start speaking.',
      },
      {
        q: 'Can I disconnect Google Calendar or delete transcripts later?',
        a: 'Yes. You can disconnect Google Calendar at any time in Settings or Notetaker, delete individual meeting recordings/transcripts, or permanently delete your account under Settings.',
      },
    ],
    relatedLinks: [
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'Zoom Translation & Notes', href: '/zoom-live-translation' },
      { label: 'All 61 Languages', href: '/languages' },
    ],
  },
  {
    slug: 'microsoft-teams-translation',
    eyebrow: 'MICROSOFT OUTLOOK & TEAMS · MULTILINGUAL WORKFLOWS',
    title: 'Microsoft Teams Multilingual Notes & Live Voice Translation — Lalia',
    description:
      'Sync Microsoft Outlook to capture speaker-labeled AI notes on Microsoft Teams calls, and host frictionless browser-translated client calls in 61 languages.',
    h1Lead: 'Multilingual clarity for',
    h1Mint: 'Outlook & Teams workflows.',
    lead: 'Auto-capture internal and enterprise Microsoft Teams meetings through Outlook calendar sync—and bypass external Teams guest-tenant friction with instant browser-translated Lalia links.',
    primaryCta: { label: 'Connect Outlook or start free', href: '/signup' },
    secondaryCta: { label: 'Test live voice demo', href: '/demo' },
    panelKicker: 'OUTLOOK + EXTERNAL CLIENT CALLS',
    panelTurns: [
      {
        meta: 'MICROSOFT OUTLOOK SYNC',
        main: 'Automatic Teams & Webex meeting capture',
        sub: 'Syncs scheduled Outlook events and generates speaker-diarized transcripts + AI recaps.',
      },
      {
        meta: 'FRICTIONLESS EXTERNAL CALLS',
        main: 'Skip external guest-tenant sign-in loops',
        sub: 'International prospects join Lalia in their browser and speak their native language immediately.',
      },
    ],
    sections: [
      {
        kicker: 'DESIGNED FOR CROSS-BORDER TEAMS',
        heading: 'Capture Teams calls internally. Meet external partners in any language.',
        intro:
          'Enterprise organizations standardize on Outlook and Teams internally, yet external suppliers, international customers, and field partners often struggle with cross-tenant Teams links and language barriers.',
        cards: [
          {
            title: 'Native Microsoft Outlook OAuth',
            body: 'Connect your Microsoft 365 / Outlook calendar so Lalia’s AI Notetaker joins scheduled Microsoft Teams calls and delivers structured summaries and action items.',
          },
          {
            title: 'Instant browser rooms for external guests',
            body: 'When calling an overseas supplier or non-English client, share a Lalia link. They join in one tap from mobile or desktop browser with live spoken translation.',
          },
          {
            title: 'Shareable PDF & email reports',
            body: 'Distribute executive summaries, key decisions, and bilingual transcripts to stakeholders by email right after the meeting wraps.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Lalia integrate with Microsoft Outlook calendars?',
        a: 'Yes. Connect Microsoft Outlook via OAuth in your Lalia workspace to automatically sync upcoming Microsoft Teams, Zoom, Google Meet, and Webex meetings.',
      },
      {
        q: 'Can I dispatch Lalia to a single Microsoft Teams call without connecting my calendar?',
        a: 'Yes. Paste any Microsoft Teams meeting link directly into the Send Notetaker dialog in your Lalia workspace, or invite your workspace’s notetaker email address.',
      },
      {
        q: 'How many languages are supported when we host external calls in Lalia?',
        a: 'Lalia supports real-time speech recognition, bilingual captions, and translated voice playback across 61 languages and regional dialects.',
      },
    ],
    relatedLinks: [
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'English ↔ German & Global Pairs', href: '/languages' },
      { label: 'English ↔ Mandarin Calls', href: '/translate/english-mandarin' },
    ],
  },
];
