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
  {
    slug: 'english-german',
    eyebrow: 'ENGLISH ↔ GERMAN · CLAUSE-ORDER VOICE',
    title: 'Real-Time English to German Meeting & Call Translation — Lalia',
    description:
      'Hold natural English ↔ German calls across DACH teams, engineering reviews, and enterprise partner meetings with phrase-level voice translation and bilingual AI notes.',
    h1Lead: 'Clear English ↔ German',
    h1Mint: 'partner & engineering calls.',
    lead: 'German subordinate clauses send verbs to the end of the sentence, which breaks word-by-word translators. Lalia streams captions immediately while waiting for the complete German or English clause before speaking.',
    primaryCta: { label: 'Start a free EN ↔ DE call', href: '/signup' },
    secondaryCta: { label: 'Test English ↔ German live', href: '/demo?lang=de' },
    audioSample: { src: '/assets/demo-voices/de.mp3', label: 'Play neural German voice sample' },
    panelKicker: 'DACH PARTNER CALL SAMPLE',
    panelTurns: [
      {
        meta: 'PRODUCT LEAD · ENGLISH',
        main: '“We can deploy the staging build once Germany signs off on the data-retention schedule.”',
        sub: 'Spoken in German: „Wir können den Staging-Build ausrollen, sobald Deutschland den Aufbewahrungsplan freigibt.“',
      },
      {
        meta: 'PARTNER · DEUTSCH',
        main: '„Verstanden. Unser Compliance-Team prüft die Vorlage bis Donnerstagmittag.“',
        sub: 'Spoken in English: “Understood. Our compliance team will review the template by Thursday noon.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇩🇪 Deutsch (German)', '🇨🇭 Deutsch (Schweiz)'],
    sections: [
      {
        kicker: 'ENGINEERED FOR DACH WORKFLOWS',
        heading: 'Natural pacing for Germany, Austria, and Switzerland',
        intro:
          'Technical specifications, formal vs. informal register (Sie/du), and multi-clause sentences need full-clause context before audio synthesis.',
        cards: [
          {
            title: 'Waiting for clause-final German verbs',
            body: 'Subordinate clauses with weil, dass, or obwohl place the finite verb last. Phrase-level commits prevent premature guesses before the core action is spoken.',
          },
          {
            title: 'Includes Swiss German locale selection',
            body: 'Participants across Munich, Berlin, Vienna, and Zurich can choose standard Deutsch or Deutsch (Schweiz) right inside the join card.',
          },
          {
            title: 'Clean recaps after external Teams & Zoom calls',
            body: 'Connect Microsoft Outlook or Google Calendar so Lalia’s AI Notetaker captures action items from DACH vendor calls even when a call stays on Teams or Zoom.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Lalia support Swiss German alongside standard German?',
        a: 'Yes. Lalia includes both Deutsch (German) and Deutsch (Schweiz) in its 61 supported languages and regional dialects.',
      },
      {
        q: 'Why does phrase-level translation matter for German business calls?',
        a: 'In German subordinate clauses, negation and conjugated verbs frequently appear at the very end of a clause. Waiting for a natural phrase commit avoids speaking the wrong meaning mid-sentence.',
      },
      {
        q: 'Do DACH clients need to install desktop software to join a Lalia room?',
        a: 'No. Guests join from a browser link in Chrome, Safari, or Edge with audio, video, captions, and screen sharing ready immediately.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'Microsoft Teams Notes', href: '/microsoft-teams-translation' },
      { label: 'English ↔ French', href: '/translate/english-french' },
      { label: 'Why Phrase Commits Beat Word Streaming', href: '/blog/why-phrase-level-commits-beat-word-by-word-streaming' },
    ],
  },
  {
    slug: 'english-french',
    eyebrow: 'ENGLISH ↔ FRENCH · GLOBAL COMMERCIAL CALLS',
    title: 'Live English to French Voice Translation for Video Calls — Lalia',
    description:
      'Run bilingual English ↔ French client calls, Canadian & European team syncs, and NGO coordination with live spoken voice translation and regional French dialects.',
    h1Lead: 'Seamless English ↔ French',
    h1Mint: 'live voice rooms.',
    lead: 'Bridge teams across North America, France, Belgium, and Francophone Africa with dedicated spoken audio lanes, Français (France) and Français (Canada) selection, and bilingual transcripts.',
    primaryCta: { label: 'Start a free EN ↔ FR call', href: '/signup' },
    secondaryCta: { label: 'Test English ↔ French live', href: '/demo?lang=fr' },
    audioSample: { src: '/assets/demo-voices/fr.mp3', label: 'Play neural French voice sample' },
    panelKicker: 'PARIS ↔ MONTRÉAL CLIENT SYNC',
    panelTurns: [
      {
        meta: 'ACCOUNT LEAD · ENGLISH',
        main: '“Let’s walk through the onboarding milestones and confirm who owns weekly reporting.”',
        sub: 'Spoken in French: « Passons en revue les étapes d’intégration et confirmons qui gère le suivi hebdomadaire. »',
      },
      {
        meta: 'CLIENT · FRANÇAIS',
        main: '« Parfait. Camille prendra le reporting mensuel et nous gardons les appels le mardi. »',
        sub: 'Spoken in English: “Great. Camille will take monthly reporting and we will keep calls on Tuesdays.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇫🇷 Français (French)', '🇨🇦 Français (Canada)'],
    sections: [
      {
        kicker: 'REGIONAL CLARITY',
        heading: 'From Paris discovery calls to bilingual Canadian operations',
        intro:
          'Even bilingual teams often have one side who thinks faster and speaks more persuasively in their first language.',
        cards: [
          {
            title: 'France & Canadian French variants',
            body: 'Choose Français or Français (Canada) on join so vocabulary, idioms, and pronunciation feel natural for European and Québec counterparts alike.',
          },
          {
            title: '1-on-1 direct calling + group rooms',
            body: 'Ring a French-speaking colleague directly like a phone call, or send a browser link for multi-stakeholder workshops with screen sharing.',
          },
          {
            title: 'Broadcast & interpreter-friendly floor mode',
            body: 'Switch larger webinars or town halls to Broadcast Mode or plug in a human interpreter when a formal event requires certified moderation.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Lalia support Canadian French as well as European French?',
        a: 'Yes. Lalia lists both Français and Français (Canada) across its 61 supported languages and regional dialects.',
      },
      {
        q: 'Can each participant hear a different language on the same call?',
        a: 'Yes. If an account team joins in English, a partner joins in French, and an executive joins in Spanish, each listener receives their own private translated audio lane.',
      },
      {
        q: 'Are billing and transcripts locked behind a credit card to try?',
        a: 'No. Every Free workspace includes 60 participant-minutes and 60 translation minutes every month with no card required.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'Client Calls Without Downloads', href: '/blog/translate-client-calls-without-app-downloads' },
      { label: 'English ↔ Italian', href: '/translate/english-italian' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
    ],
  },
  {
    slug: 'english-korean',
    eyebrow: 'ENGLISH ↔ KOREAN · VERB-FINAL PHRASE ENGINE',
    title: 'Real-Time English to Korean Voice Translation for Meetings — Lalia',
    description:
      'Host real-time English ↔ Korean video calls for semiconductor, hardware, gaming, and commercial teams with phrase-level voice translation and captions.',
    h1Lead: 'Built for English ↔ Korean',
    h1Mint: 'cross-Pacific calls.',
    lead: 'Korean sentences place politeness endings and key verbs at the very end of the clause. Lalia buffers full phrases cleanly while streaming instant captions so Seoul and US teams move without hesitation.',
    primaryCta: { label: 'Start a free EN ↔ KO call', href: '/signup' },
    secondaryCta: { label: 'Try the live Translation Lab', href: '/demo' },
    audioSample: { src: '/assets/demo-voices/ko.mp3', label: 'Play neural Korean voice sample' },
    panelKicker: 'HARDWARE & PRODUCT SYNC SAMPLE',
    panelTurns: [
      {
        meta: 'PRODUCT MANAGER · ENGLISH',
        main: '“Did the thermal test results change your shipping window for next month?”',
        sub: 'Spoken in Korean: “발열 테스트 결과 때문에 다음 달 출하 일정이 바뀌었나요?”',
      },
      {
        meta: 'PARTNER · 한국어',
        main: '“아니요, 수율은 목표 범위 안에 있어서 원래 일정대로 진행합니다.”',
        sub: 'Spoken in English: “No—yield stayed inside our target range, so we are proceeding on the original schedule.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇰🇷 한국어 (Korean)'],
    sections: [
      {
        kicker: 'CROSS-PACIFIC COLLABORATION',
        heading: 'Designed for specs, QA reviews, and creative direction',
        intro:
          'When hardware specs, game builds, or partnership terms are under discussion, reading cramped subtitles slows down visual reviews.',
        cards: [
          {
            title: 'Clause-final accuracy without awkward stops',
            body: 'Streaming interim captions show Korean and English text forming immediately, while spoken neural audio waits for complete clauses so listeners hear coherent answers.',
          },
          {
            title: 'Share Figma, CAD, or spreadsheets live',
            body: 'Keep everyone’s eyes on shared prototypes and schedules instead of asking team members to type follow-ups in a separate chat window.',
          },
          {
            title: 'Exportable AI action items in one click',
            body: 'Turn recorded sessions into structured Summary, Decisions, and Action Items—and keep Zoom/Meet external calls organized in the same Lalia Notetaker feed.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'How does Lalia handle Korean sentence structure in real time?',
        a: 'Because Korean uses Subject-Object-Verb order with sentence-final endings that carry tense and negation, Lalia separates instant streaming captions from phrase-level spoken synthesis.',
      },
      {
        q: 'Can Korean suppliers or studios join from mobile without installing an app?',
        a: 'Yes. Guests open a Lalia link in Safari or Chrome on web or mobile, select 한국어, and participate immediately.',
      },
      {
        q: 'Does Lalia work alongside Google Calendar and Outlook?',
        a: 'Yes. Connect either calendar so Lalia’s AI Notetaker can auto-join and transcribe standard Zoom, Google Meet, Microsoft Teams, or Webex meetings.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'English ↔ Japanese', href: '/translate/english-japanese' },
      { label: 'English ↔ Mandarin', href: '/translate/english-mandarin' },
      { label: 'Zoom vs. Live Voice Translation', href: '/blog/zoom-translated-captions-vs-live-voice-translation' },
    ],
  },
  {
    slug: 'english-arabic',
    eyebrow: 'ENGLISH ↔ ARABIC · REAL-TIME VOICE & CAPTIONS',
    title: 'Live English to Arabic Voice Translation for Video Calls — Lalia',
    description:
      'Bridge English and Arabic across MENA consulting, commercial partnerships, education, and client consultations with spoken voice translation and RTL caption support.',
    h1Lead: 'Clear English ↔ Arabic',
    h1Mint: 'live video meetings.',
    lead: 'Communicate naturally across Riyadh, Dubai, Cairo, London, and New York with dedicated English and Arabic spoken audio channels, readable bilingual transcripts, and zero guest downloads.',
    primaryCta: { label: 'Start a free EN ↔ AR call', href: '/signup' },
    secondaryCta: { label: 'Try the live Translation Lab', href: '/demo' },
    audioSample: { src: '/assets/demo-voices/ar.mp3', label: 'Play neural Arabic voice sample' },
    panelKicker: 'ADVISORY & PARTNER CALL SAMPLE',
    panelTurns: [
      {
        meta: 'ADVISOR · ENGLISH',
        main: '“Before Friday, we will share the updated rollout phases for your regional offices.”',
        sub: 'Spoken in Arabic: «سنشارك قبل يوم الجمعة مراحل الإطلاق المحدّثة لمكاتبكم الإقليمية.»',
      },
      {
        meta: 'CLIENT · العربية',
        main: '«ممتاز، أرسلوا النسخة الإنجليزية والعربية وسنراجعها مع الفريق التنفيذي.»',
        sub: 'Spoken in English: “Excellent—send both the English and Arabic versions and we will review them with the executive team.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇸🇦 العربية (Arabic)'],
    sections: [
      {
        kicker: 'CLIENT & ENTERPRISE CONVERSATIONS',
        heading: 'Fast relationship building without awkward delays',
        intro:
          'Business and advisory conversations across MENA rely heavily on rapport and direct clarity between decision-makers.',
        cards: [
          {
            title: 'Listen in natural speech, verify in text',
            body: 'Hear phrase-level neural Arabic or English speech while tracking parallel live captions in the room drawer.',
          },
          {
            title: 'No account needed for external stakeholders',
            body: 'Send an invite link over WhatsApp, SMS, or email; executives click once in Chrome or Safari and choose العربية.',
          },
          {
            title: 'Direct 1:1 calling for quick follow-ups',
            body: 'Schedule recurring group rooms or ring workspace contacts directly in 1:1 mode whenever a quick decision cannot wait for the next calendar invite.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Are Arabic transcripts and captions readable in the Lalia room?',
        a: 'Yes. Lalia displays both the original utterance and its translation in the live caption drawer and saves them clearly when transcript storage is enabled.',
      },
      {
        q: 'Can Arabic-speaking guests join from an iPhone or Android browser?',
        a: 'Yes. Guests do not need to download an app or create an account—any modern mobile or desktop browser works.',
      },
      {
        q: 'Can Lalia also join Zoom or Teams calls scheduled by clients?',
        a: 'Yes. Connect Google Calendar or Outlook—or paste any meeting URL—to send Lalia’s AI Notetaker into external Zoom, Google Meet, Microsoft Teams, or Webex calls for transcription and summaries.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
      { label: '1:1 Direct Calling Guide', href: '/blog/direct-translated-phone-style-calls-on-iphone-and-web' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
    ],
  },
  {
    slug: 'english-hindi',
    eyebrow: 'ENGLISH ↔ HINDI · VOICE & MULTILINGUAL TEAMS',
    title: 'Live English to Hindi Voice Translation for Calls & Teams — Lalia',
    description:
      'Support English ↔ Hindi team syncs, client onboarding, training, and family or community conversations with live spoken voice translation and bilingual captions.',
    h1Lead: 'Natural English ↔ Hindi',
    h1Mint: 'conversations in real time.',
    lead: 'Bridge distributed engineering teams, field operations, customer onboarding, and multilingual families with spoken English ↔ Hindi voice translation and zero guest app downloads.',
    primaryCta: { label: 'Start a free EN ↔ HI call', href: '/signup' },
    secondaryCta: { label: 'Try the live Translation Lab', href: '/demo' },
    audioSample: { src: '/assets/demo-voices/hi.mp3', label: 'Play neural Hindi voice sample' },
    panelKicker: 'OPERATIONS & ONBOARDING SAMPLE',
    panelTurns: [
      {
        meta: 'OPERATIONS LEAD · ENGLISH',
        main: '“Please confirm the dispatch checklist with the warehouse supervisor this afternoon.”',
        sub: 'Spoken in Hindi: “कृपया आज दोपहर वेयरहाउस सुपरवाइज़र के साथ डिस्पैच चेकलिस्ट की पुष्टि कर लें।”',
      },
      {
        meta: 'COORDINATOR · हिन्दी',
        main: '“जी हाँ, हम तीन बजे तक अपडेट की गई रिपोर्ट अपलोड कर देंगे।”',
        sub: 'Spoken in English: “Yes—we will upload the updated report by three o’clock.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇮🇳 हिन्दी (Hindi)', '🇮🇳 বাংলা / தமிழ் / తెలుగు / ਪੰਜਾਬੀ (Also supported)'],
    sections: [
      {
        kicker: 'VOICE FIRST, TEXT BACKUP',
        heading: 'Clear communication across field ops, training, and global offices',
        intro:
          'When field leads, regional specialists, or extended family members prefer speaking Hindi while headquarters works in English, live voice removes friction immediately.',
        cards: [
          {
            title: 'Comfortable mobile browser experience',
            body: 'Participants can join from Android Chrome or iOS Safari in one tap without creating accounts or typing long setup steps.',
          },
          {
            title: 'Clause-aware handling of Hindi SOV order',
            body: 'Like Japanese and German, Hindi places verbs at the end of a clause. Waiting for natural phrase boundaries keeps spoken English clear and direct.',
          },
          {
            title: 'Also supports 10+ regional Indian languages',
            body: 'Teammates who prefer Tamil, Telugu, Bengali, Marathi, Gujarati, Kannada, Malayalam, Punjabi, or Urdu can join the exact same room in their preferred language.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Can other Indian languages join the same English ↔ Hindi room?',
        a: 'Yes. Every participant in a Lalia room selects their own language independently, including Hindi, Bengali, Tamil, Telugu, Marathi, Gujarati, Kannada, Malayalam, Punjabi, and Urdu.',
      },
      {
        q: 'Can guests try it on a slow or mobile connection?',
        a: 'Lalia runs over WebRTC and includes a Voice-Only bandwidth option alongside full video and screen sharing.',
      },
      {
        q: 'How much does it cost to get started?',
        a: 'Every Free account gets 60 participant-minutes and 60 translation minutes per month with no credit card required.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'Client Calls Without Downloads', href: '/blog/translate-client-calls-without-app-downloads' },
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
      { label: 'Meetings Without Translators', href: '/blog/meetings-without-translators' },
    ],
  },
  {
    slug: 'english-italian',
    eyebrow: 'ENGLISH ↔ ITALIAN · DESIGN, SUPPLY & CLIENT CALLS',
    title: 'Live English to Italian Voice Translation for Meetings — Lalia',
    description:
      'Run live English ↔ Italian design reviews, artisan supplier calls, luxury retail syncs, and partner meetings with spoken neural voice translation and AI notes.',
    h1Lead: 'Expressive English ↔ Italian',
    h1Mint: 'partner & design calls.',
    lead: 'Collaborate directly with mills, workshops, architects, and partners across Italy without pausing every minute for chat translation—while capturing bilingual recaps automatically.',
    primaryCta: { label: 'Start a free EN ↔ IT call', href: '/signup' },
    secondaryCta: { label: 'Try the live Translation Lab', href: '/demo' },
    audioSample: { src: '/assets/demo-voices/it.mp3', label: 'Play neural Italian voice sample' },
    panelKicker: 'DESIGN & PRODUCTION REVIEW SAMPLE',
    panelTurns: [
      {
        meta: 'BUYER · ENGLISH',
        main: '“Can we keep the matte finish on the clasp and shorten lead time by ten days?”',
        sub: 'Spoken in Italian: «Possiamo mantenere la finitura opaca sulla chiusura e ridurre i tempi di consegna di dieci giorni?»',
      },
      {
        meta: 'WORKSHOP · ITALIANO',
        main: '«Sì, con la pelle già in magazzino possiamo spedire i campioni lunedì prossimo.»',
        sub: 'Spoken in English: “Yes—with the leather already in stock we can ship samples next Monday.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇮🇹 Italiano (Italian)'],
    sections: [
      {
        kicker: 'BUILT FOR MAKERS & PARTNERS',
        heading: 'Walk through samples, CAD specs, and deadlines live',
        intro:
          'Design, fashion, industrial equipment, and food/hospitality teams rely on nuanced back-and-forth over materials and timelines.',
        cards: [
          {
            title: 'Video + screen share while voices translate',
            body: 'Hold swatches up to the camera or share production PDFs while hearing natural Italian or English speech in real time.',
          },
          {
            title: 'Browser links guests actually click',
            body: 'Small workshops and external consultants do not have time to troubleshoot new apps—one click in Safari or Chrome connects them immediately.',
          },
          {
            title: 'Structured post-call summary & action list',
            body: 'Review agreed quantities, materials, and ship dates right in Lalia and email the recap to everyone on the thread.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Can I turn on AI meeting summaries for an English ↔ Italian call?',
        a: 'Yes. With transcript storage enabled on your workspace, Lalia produces speaker-labeled bilingual transcripts plus Summary, Decisions, and Action Items after the call.',
      },
      {
        q: 'Does Lalia duck the speaker’s original audio while speaking Italian or English?',
        a: 'Yes. Lalia lowers the original speaker’s volume slightly while the translated phrase plays so both voices remain clear without colliding.',
      },
      {
        q: 'Can I invite Italian partners to a Zoom call instead if they prefer Zoom?',
        a: 'Yes—if an external partner insists on Zoom, Teams, or Meet, send Lalia’s external AI Notetaker to record, diarize, and summarize that call.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'Cross-Border Supplier Calls', href: '/blog/cross-border-manufacturing-supplier-calls-mandarin-vietnamese' },
      { label: 'English ↔ French', href: '/translate/english-french' },
      { label: 'Zoom Translation & Notes', href: '/zoom-live-translation' },
    ],
  },
  {
    slug: 'english-vietnamese',
    eyebrow: 'ENGLISH ↔ VIETNAMESE · SOURCING & DEV TEAMS',
    title: 'Live English to Vietnamese Voice Translation for Calls — Lalia',
    description:
      'Communicate live in English ↔ Vietnamese across apparel and electronics manufacturing, offshore engineering standups, and client services with captions and voice translation.',
    h1Lead: 'Direct English ↔ Vietnamese',
    h1Mint: 'factory & engineering syncs.',
    lead: 'Eliminate overnight email loops between US buyers or engineering leads and teams in Ho Chi Minh City, Hanoi, and Da Nang—with live spoken voice translation and bilingual captions.',
    primaryCta: { label: 'Start a free EN ↔ VI call', href: '/signup' },
    secondaryCta: { label: 'Try the live Translation Lab', href: '/demo' },
    panelKicker: 'SUPPLIER & ENGINEERING SYNC SAMPLE',
    panelTurns: [
      {
        meta: 'SOURCING LEAD · ENGLISH',
        main: '“Before the container leaves Friday, can we verify the carton barcode labels?”',
        sub: 'Spoken in Vietnamese: “Trước khi container rời cảng vào thứ Sáu, chúng ta có thể kiểm tra lại nhãn mã vạch trên thùng carton không?”',
      },
      {
        meta: 'FACTORY TEAM · TIẾNG VIỆT',
        main: '“Được ạ, chúng tôi đang chụp ảnh mẫu thùng và gửi lên ngay trong cuộc gọi này.”',
        sub: 'Spoken in English: “Yes—we are taking photos of the carton label right now and uploading them during this call.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇻🇳 Tiếng Việt (Vietnamese)'],
    sections: [
      {
        kicker: 'MANUFACTURING & SOFTWARE TEAMS',
        heading: 'Resolve floor-level questions in one live conversation',
        intro:
          'When time zones overlap by just two or three hours in the morning or evening, fixing spec questions live saves days of back-and-forth messaging.',
        cards: [
          {
            title: 'One-click browser guest access on factory floors',
            body: 'QA engineers and line supervisors join straight from a mobile browser—no corporate VPN or desktop client needed.',
          },
          {
            title: 'Bilingual text verification for part numbers & SKU codes',
            body: 'Because numbers and SKU codes are unforgiving, Lalia pairs spoken Vietnamese/English translation with live streaming captions you can verify visually.',
          },
          {
            title: 'Action items shared immediately after wrap-up',
            body: 'Export PDF or Markdown notes with clear owners so overnight follow-ups start accurately the next morning.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Does Lalia support Vietnamese in both live voice translation and captions?',
        a: 'Yes. Tiếng Việt is included across Lalia’s 61 supported languages for live speech recognition, bilingual captions, and neural spoken translation.',
      },
      {
        q: 'Can factory supervisors join from an Android phone or tablet?',
        a: 'Yes. Lalia guest links work directly in mobile browsers with zero install, alongside our web and mobile apps.',
      },
      {
        q: 'Can we try an English ↔ Vietnamese call before paying?',
        a: 'Yes. Start free with 60 participant-minutes and 60 translation minutes every month—no credit card required.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'Cross-Border Supplier Playbook', href: '/blog/cross-border-manufacturing-supplier-calls-mandarin-vietnamese' },
      { label: 'English ↔ Mandarin', href: '/translate/english-mandarin' },
      { label: 'AI Meeting Notetaker', href: '/ai-meeting-notetaker' },
    ],
  },
  {
    slug: 'english-ukrainian',
    eyebrow: 'ENGLISH ↔ UKRAINIAN · ENGINEERING & SUPPORT CALLS',
    title: 'Live English to Ukrainian Voice Translation for Video Calls — Lalia',
    description:
      'Host real-time English ↔ Ukrainian engineering reviews, client support, NGO coordination, and 1:1 calls with live voice translation and bilingual captions.',
    h1Lead: 'Clear English ↔ Ukrainian',
    h1Mint: 'team & community calls.',
    lead: 'Connect product teams, distributed developers, humanitarian coordinators, and clients speaking English and Ukrainian—with instant browser guest links, spoken voice translation, and structured recaps.',
    primaryCta: { label: 'Start a free EN ↔ UK call', href: '/signup' },
    secondaryCta: { label: 'Try the live Translation Lab', href: '/demo' },
    panelKicker: 'ENGINEERING & COORDINATION SAMPLE',
    panelTurns: [
      {
        meta: 'TEAM LEAD · ENGLISH',
        main: '“Let’s prioritize the payment webhook fix before cutting the release branch.”',
        sub: 'Spoken in Ukrainian: «Давайте поставимо виправлення платіжного вебхука в пріоритет перед створенням релізної гілки.»',
      },
      {
        meta: 'ENGINEER · УКРАЇНСЬКА',
        main: '«Зрозуміло. Я оновлю тести й відкрию пул-реквест за годину.»',
        sub: 'Spoken in English: “Got it. I will update the tests and open the pull request within an hour.”',
      },
    ],
    dialects: ['🇺🇸 / 🇬🇧 English', '🇺🇦 Українська (Ukrainian)'],
    sections: [
      {
        kicker: 'LOW-FRICTION ACCESS',
        heading: 'Built for distributed teams, NGOs, and everyday intake calls',
        intro:
          'When colleagues or community members are joining from laptops or mobile connections on the move, lightweight browser access makes every call easier to start.',
        cards: [
          {
            title: 'Voice-Only mode for variable connections',
            body: 'Toggle Voice-Only mode when bandwidth is tight while keeping phrase-level spoken translation and live captions active.',
          },
          {
            title: 'Independent language lanes in group rooms',
            body: 'Even if Ukrainian, Polish, German, and English speakers join the same session, each participant hears speech in their chosen language.',
          },
          {
            title: 'Private workspace transcripts & Markdown export',
            body: 'Save bilingual transcripts and export concise Decisions and Action Items for engineering trackers or partner updates.',
          },
        ],
      },
    ],
    faqs: [
      {
        q: 'Is Ukrainian supported alongside Polish and other Eastern European languages?',
        a: 'Yes. Lalia’s 61 supported languages include Українська (Ukrainian), Polski (Polish), Čeština (Czech), Română (Romanian), and many more—all selectable per participant in the same room.',
      },
      {
        q: 'Can participants switch to voice-only if video bandwidth is limited?',
        a: 'Yes. Any participant can mute video or join audio-only without interrupting live voice translation or captions.',
      },
      {
        q: 'Do external guests need an account to join an English ↔ Ukrainian call?',
        a: 'No. External guests join from a single shareable link with zero download or signup required.',
      },
    ],
    relatedLinks: [
      { label: 'All 61 Languages', href: '/languages' },
      { label: 'Multilingual Video Calls', href: '/multilingual-video-calls' },
      { label: 'English ↔ German', href: '/translate/english-german' },
      { label: 'Calendar Auto-Join Notetaker', href: '/blog/connect-google-calendar-and-outlook-to-ai-meeting-notetaker' },
    ],
  },
];
