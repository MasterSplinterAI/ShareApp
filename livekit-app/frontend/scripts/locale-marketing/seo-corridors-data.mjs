/**
 * Tier 2 Priority Language-Corridor Pages.
 * Each corridor has distinct dialect coverage, linguistic/timing details, real voice audio, and workflows.
 */

export const CORRIDOR_PAGES = [
  {
    slug: 'english-spanish',
    eyebrow: 'ENGLISH ↔ SPANISH · LIVE VOICE & CAPTIONS',
    title: 'Live English to Spanish Voice Translation for Calls & Meetings — Lalia',
    description:
      'Host real-time English ↔ Spanish video calls and 1-on-1 conversations where each side speaks naturally and hears translated speech out loud—plus regional Spanish dialects.',
    h1Lead: 'Live English ↔ Spanish',
    h1Mint: 'voice translation.',
    lead: 'Run client consultations, nearshore engineering standups, and partner calls where English speakers hear English and Spanish speakers hear natural Spanish—with zero app downloads for guests.',
    primaryCta: { label: 'Start a free EN ↔ ES call', href: '/signup' },
    secondaryCta: { label: 'Test English ↔ Spanish live', href: '/demo?lang=es' },
    audioSample: { src: '/assets/demo-voices/es.mp3', label: 'Play neural Spanish voice sample' },
    panelKicker: 'SAMPLE LIVE BILINGUAL EXCHANGE',
    panelTurns: [
      {
        meta: 'YOU SPEAK · ENGLISH',
        main: '“Thanks for joining—let’s walk through the updated timeline and budget.”',
        sub: 'Spoken to listener in Spanish: «Gracias por unirte; repasemos el cronograma y el presupuesto actualizados.»',
      },
      {
        meta: 'CLIENT SPEAKS · ESPAÑOL',
        main: '«Perfecto, tenemos dos preguntas sobre la entrega de la primera fase.»',
        sub: 'Spoken to you in English: “Sounds good—we have two questions about the phase-one delivery.”',
      },
    ],
    dialects: [
      '🇺🇸 / 🇬🇧 English',
      '🇲🇽 Español (México)',
      '🇨🇴 Español (Colombia)',
      '🇩🇴 Español (República Dominicana)',
      '🇪🇸 Español (España)',
    ],
    sections: [
      {
        kicker: 'REGIONAL NUANCE & SPEED',
        heading: 'Built for everyday US, LATAM, and Spain conversations',
        intro:
          'Spanish across Mexico City, Bogotá, Santo Domingo, and Madrid carries distinct phrasing and cadence. Lalia supports regional Spanish locale selection alongside phrase-level spoken delivery.',
        cards: [
          {
            title: 'Nearshore & distributed product teams',
            body: 'Let product managers, designers, and engineers across the US and Latin America debate edge cases in their strongest language without slowing down daily standups.',
          },
          {
            title: 'Client intake & service consultations',
            body: 'Send an SMS or email guest link. Clients open Safari or Chrome on their phone, select Español, and speak naturally—no app store friction before the meeting starts.',
          },
          {
            title: 'Bilingual transcripts & action-item emails',
            body: 'When transcript storage is enabled, Lalia preserves both the original and translated text so you can email clear takeaways right after hanging up.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Lalia support Mexican, Colombian, Dominican, and Spain Spanish?',
        a: 'Yes. Lalia’s 61 supported languages and regional dialects include Español (México), Español (Colombia), Español (República Dominicana), and Español (España) alongside English.',
      },
      {
        q: 'Can Spanish-speaking guests join from a smartphone browser without an account?',
        a: 'Yes. Share a Lalia guest link or QR code—guests join directly in mobile Safari or Chrome, choose Español, and hear translated speech immediately.',
      },
      {
        q: 'What if someone mixes English and Spanish in the same call?',
        a: 'Participants can switch their language in-call, and Lalia automatically avoids echoing translation when speaker and listener are set to the same language.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'English ↔ Portuguese', href: '/translate/english-portuguese' },
      { label: 'Designing Bilingual Rooms (Blog)', href: '/blog/designing-bilingual-rooms-where-nobody-waits' },
    ],
  },
  {
    slug: 'english-japanese',
    eyebrow: 'ENGLISH ↔ JAPANESE · CLAUSE-LEVEL VOICE',
    title: 'Real-Time English to Japanese Meeting & Call Translator — Lalia',
    description:
      'Bridge English and Japanese business calls with phrase-level spoken voice translation, streaming bilingual captions, and structured post-call AI summaries.',
    h1Lead: 'Natural English ↔ Japanese',
    h1Mint: 'business conversations.',
    lead: 'English puts verbs early; Japanese places the verb and politeness register at the very end of the clause. Lalia’s two-clock architecture keeps captions streaming live while waiting for complete clauses before speaking.',
    primaryCta: { label: 'Start a free EN ↔ JA call', href: '/signup' },
    secondaryCta: { label: 'Test English ↔ Japanese live', href: '/demo?lang=ja' },
    audioSample: { src: '/assets/demo-voices/ja.mp3', label: 'Play neural Japanese voice sample' },
    panelKicker: 'WHY CLAUSE BUFFERING MATTERS FOR EN ↔ JA',
    panelTurns: [
      {
        meta: 'SPEAKER · ENGLISH (SVO ORDER)',
        main: '“We can ship the revised firmware build next Thursday.”',
        sub: 'Spoken in Japanese: 「来週の木曜日に修正版のファームウェアを出荷できます。」',
      },
      {
        meta: 'PARTNER · 日本語 (SOV ORDER)',
        main: '「ありがとうございます。テスト結果を確認してから承認します。」',
        sub: 'Spoken in English: “Thank you. We will review the test results and then approve it.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇯🇵 日本語 (Japanese)'],
    sections: [
      {
        kicker: 'DESIGNED FOR HIGH-CONTEXT MEETINGS',
        heading: 'Clear pacing for cross-Pacific partnerships and engineering reviews',
        intro:
          'Word-by-word translators fail badly between English and Japanese because guessing before the clause-final verb produces backwards or misleading sentences.',
        cards: [
          {
            title: 'Streaming captions + committed voice',
            body: 'Listeners see interim recognition forming on screen right away, while spoken voice waits for a coherent clause so the translated sentence makes sense the first time.',
          },
          {
            title: 'Screen sharing for specs & roadmaps',
            body: 'Walk through slides, CAD views, or timelines in a browser room while keeping translated speech in your ear instead of staring only at subtitle bars.',
          },
          {
            title: 'Written decisions & action items after every call',
            body: 'Confirm dates, quantities, and owners with a post-call AI summary and downloadable bilingual transcript.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Why does Lalia sound cleaner than word-by-word English-Japanese translators?',
        a: 'Because Japanese places negation, tense, and intent at the end of a clause, Lalia streams visual captions immediately for responsiveness while committing spoken voice at natural phrase boundaries.',
      },
      {
        q: 'Do colleagues or partners in Japan need to install desktop software?',
        a: 'No. Share a browser guest link and participants in Japan can join directly from Chrome, Edge, or Safari with Japanese UI and audio selected.',
      },
      {
        q: 'Can we also capture notes on external Zoom or Microsoft Teams calls?',
        a: 'Yes. Connect Google Calendar or Outlook—or paste a meeting link—to send Lalia’s AI Notetaker into Zoom, Meet, Teams, or Webex sessions.',
      },
    ],
    relatedLinks: [
      { label: 'Why Phrase-Level Commits Beat Word Streaming', href: '/blog/why-phrase-level-commits-beat-word-by-word-streaming' },
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'English ↔ Mandarin', href: '/translate/english-mandarin' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
    ],
  },
  {
    slug: 'english-portuguese',
    eyebrow: 'ENGLISH ↔ PORTUGUESE · BRAZIL & PORTUGAL',
    title: 'Live English to Portuguese Voice Translation (Brazil & Portugal) — Lalia',
    description:
      'Run live English ↔ Portuguese video calls and direct 1-on-1 conversations with support for Brazilian and European Portuguese, browser guest links, and AI summaries.',
    h1Lead: 'Live English ↔ Portuguese',
    h1Mint: 'calls without friction.',
    lead: 'Connect product, finance, legal, and sales teams across North America, Brazil, and Portugal—with spoken neural translation, live bilingual captions, and zero-download guest links.',
    primaryCta: { label: 'Start a free EN ↔ PT call', href: '/signup' },
    secondaryCta: { label: 'Test English ↔ Portuguese live', href: '/demo?lang=pt' },
    audioSample: { src: '/assets/demo-voices/pt.mp3', label: 'Play neural Portuguese voice sample' },
    panelKicker: 'SAMPLE ENGLISH ↔ PORTUGUESE CALL',
    panelTurns: [
      {
        meta: 'YOU SPEAK · ENGLISH',
        main: '“Welcome aboard—let’s align on the onboarding milestones for São Paulo.”',
        sub: 'Spoken in Portuguese: «Bem-vindos! Vamos alinhar as etapas de integração para São Paulo.»',
      },
      {
        meta: 'PARTNER SPEAKS · PORTUGUÊS (BRASIL)',
        main: '«Ótimo, nossa equipe técnica já revisou a documentação da API.»',
        sub: 'Spoken in English: “Great—our technical team has already reviewed the API documentation.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇧🇷 Português (Brasil)', '🇵🇹 Português (Portugal)'],
    sections: [
      {
        kicker: 'BRAZIL & EUROPE READY',
        heading: 'Support for both Português (Brasil) and European Português',
        intro:
          'Vocabulary and pronunciation differ noticeably between São Paulo and Lisbon. Lalia lets participants select Brazilian Portuguese (`pt-BR`) or Portuguese (`pt-PT`) right on the pre-join screen.',
        cards: [
          {
            title: 'LATAM & European sales discovery',
            body: 'Let prospects describe their requirements in natural Portuguese while your AE or solutions engineer hears clear English in real time.',
          },
          {
            title: 'Distributed engineering & fintech teams',
            body: 'Run sprint retros, architecture reviews, and quick 1-on-1 check-ins without forcing everyone into second-language fatigue.',
          },
          {
            title: 'Calendar-synced recaps across tools',
            body: 'Use Lalia rooms for live voice translation, and connect Google Calendar or Outlook to auto-summarize external Zoom, Meet, and Teams calls.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Lalia distinguish between Brazilian Portuguese and European Portuguese?',
        a: 'Yes. Both Português (Brasil) and Português are available in Lalia’s 61-language selector so listeners and speakers get the variant they expect.',
      },
      {
        q: 'How much does it cost to test English to Portuguese calls?',
        a: 'Every Free workspace includes 60 participant-minutes and 60 translation minutes per month at $0 with no credit card required.',
      },
      {
        q: 'Can we invite Spanish and Portuguese speakers into the same meeting?',
        a: 'Yes. Each participant subscribes to their own chosen language lane—so English, Portuguese, and Spanish speakers can all share one live room.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'English ↔ Spanish', href: '/translate/english-spanish' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
    ],
  },
  {
    slug: 'english-mandarin',
    eyebrow: 'ENGLISH ↔ MANDARIN CHINESE · LIVE VOICE & NOTES',
    title: 'Live English to Mandarin Chinese Call & Meeting Translator — Lalia',
    description:
      'Hold real-time English ↔ Mandarin Chinese video calls for sourcing, manufacturing, engineering, and client partnerships—with browser guest links and bilingual recaps.',
    h1Lead: 'Clear English ↔ Mandarin',
    h1Mint: 'calls & written recaps.',
    lead: 'Replace slow back-and-forth chat threads with live spoken conversations. Speak English while your counterpart hears natural Mandarin—and lock in specs with bilingual captions and post-call summaries.',
    primaryCta: { label: 'Start a free EN ↔ ZH call', href: '/signup' },
    secondaryCta: { label: 'Test live voice demo', href: '/demo?lang=zh' },
    audioSample: { src: '/assets/demo-voices/zh.mp3', label: 'Play neural Mandarin voice sample' },
    panelKicker: 'SAMPLE SOURCING & ENGINEERING CALL',
    panelTurns: [
      {
        meta: 'BUYER · ENGLISH',
        main: '“Can we confirm tolerance checks on the aluminum housing before mass production?”',
        sub: 'Spoken in Mandarin: 「在量产之前，我们可以确认铝合金外壳的公差检测吗？」',
      },
      {
        meta: 'SUPPLIER · 中文（简体）',
        main: '「可以，我们明天会把更新后的检验报告发给你们。」',
        sub: 'Spoken in English: “Yes—we will send you the updated inspection report tomorrow.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇨🇳 中文（简体） Mandarin Chinese'],
    sections: [
      {
        kicker: 'FROM LIVE CALL TO WRITTEN RECORD',
        heading: 'Fast spoken alignment plus written confirmation on specs and dates',
        intro:
          'In manufacturing, logistics, hardware, and global commerce, misunderstandings over tolerances or delivery dates cost weeks. Combining live voice translation with live captions and AI summaries keeps both sides aligned.',
        cards: [
          {
            title: 'Zero-install browser join for partners',
            body: 'Share a single URL—counterparts open their browser, pick 中文（简体）, and join with audio, video, and screen sharing.',
          },
          {
            title: 'Screen share drawings, BOMs & schedules',
            body: 'Inspect visual documents together while hearing phrase-level translated speech instead of typing long paragraphs into chat.',
          },
          {
            title: 'Post-call decisions & action items',
            body: 'Generate a structured summary of agreed dates, quantities, and owners right after the call and export PDF or Markdown.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Lalia display both English and Simplified Chinese captions during the call?',
        a: 'Yes. Participants read live streaming captions alongside spoken neural voice translation so numbers, part names, and dates can be verified visually in real time.',
      },
      {
        q: 'Can external suppliers join without creating a Lalia account?',
        a: 'Yes. Browser guest links require zero account creation or desktop app downloads.',
      },
      {
        q: 'What happens after our 60 free monthly minutes?',
        a: 'The Free plan stops cleanly at 60 participant-minutes or 60 translation minutes with zero surprise charges, and resets each month.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'English ↔ Japanese', href: '/translate/english-japanese' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'Interpreter vs. Live AI Guide (Blog)', href: '/blog/interpreter-or-live-ai-translation' },
    ],
  },
];
