/**
 * Marketing locale path-prefix config.
 *
 * Pattern (documented for Kenneth):
 * - English canonical URLs have NO prefix: `/`, `/blog`, `/languages`, `/ai-meeting-notetaker`, `/translate/...`
 * - `/en` and `/en/...` 301 → unprefixed English equivalents
 * - Other UI locales live under `/{locale}/...` e.g. `/es/blog/...`
 * - Meeting join/create keep `?lang=` (app behavior, not marketing SEO)
 */

export const ORIGIN = 'https://lalia.cloud';

/** Prefixed marketing locales (English is unprefixed). */
export const PREFIXED_LOCALES = ['es', 'fr', 'de', 'pt', 'ja', 'zh-CN'];

export const ALL_LOCALES = ['en', ...PREFIXED_LOCALES];

/** BCP47 / hreflang values (zh-CN stays zh-CN). */
export function hreflangTag(locale) {
  return locale === 'zh-CN' ? 'zh-CN' : locale;
}

export function htmlLang(locale) {
  return locale === 'zh-CN' ? 'zh-Hans' : locale;
}

/** Path for a marketing page in a locale. English is unprefixed. */
export function localePath(locale, path = '/') {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (!locale || locale === 'en') return clean === '' ? '/' : clean;
  if (clean === '/') return `/${locale}/`;
  return `/${locale}${clean}`.replace(/\/+$/, '') || `/${locale}`;
}

export function absoluteUrl(locale, path = '/') {
  const p = localePath(locale, path);
  if (p === '/') return `${ORIGIN}/`;
  return `${ORIGIN}${p}`;
}

export const PILLAR_SLUGS = [
  'ai-meeting-notetaker',
  'multilingual-video-calls',
  'zoom-live-translation',
  'google-meet-translation',
  'microsoft-teams-translation',
];

export const CORRIDOR_SLUGS = [
  'english-spanish',
  'english-japanese',
  'english-portuguese',
  'english-mandarin',
  'english-german',
  'english-french',
  'english-korean',
  'english-arabic',
  'english-hindi',
  'english-italian',
  'english-vietnamese',
  'english-ukrainian',
];

export const BLOG_SLUGS = [
  'interpreter-cost-vs-live-ai-voice-translation-guide',
  'google-meet-translated-captions-alternatives',
  'how-bilingual-meeting-summaries-and-action-items-prevent-drift',
  'multilingual-client-intake-for-service-firms',
  'international-b2b-sales-discovery-in-prospect-native-language',
  'translate-client-calls-without-app-downloads',
  'connect-google-calendar-and-outlook-to-ai-meeting-notetaker',
  'direct-translated-phone-style-calls-on-iphone-and-web',
  'us-latam-nearshore-engineering-standups-english-spanish-portuguese',
  'cross-border-manufacturing-supplier-calls-mandarin-vietnamese',
  'zoom-translated-captions-vs-live-voice-translation',
  'best-multilingual-ai-meeting-notetakers',
  'why-phrase-level-commits-beat-word-by-word-streaming',
  'designing-bilingual-rooms-where-nobody-waits',
  'interpreter-or-live-ai-translation',
  'meetings-without-translators',
  'multilingual-meetings-made-easy-with-lalia',
];

/** Marketing routes that get localized static shells. */
export const MARKETING_ROUTES = [
  { id: 'home', enPath: '/', source: 'studio-home.html', outFile: 'index.html' },
  { id: 'languages', enPath: '/languages', source: 'languages/index.html', outFile: 'languages/index.html' },
  { id: 'blog-index', enPath: '/blog', source: 'blog/index.html', outFile: 'blog/index.html' },
  ...PILLAR_SLUGS.map((slug) => ({
    id: `pillar:${slug}`,
    enPath: `/${slug}`,
    source: `${slug}/index.html`,
    outFile: `${slug}/index.html`,
    pillarSlug: slug,
  })),
  ...CORRIDOR_SLUGS.map((slug) => ({
    id: `corridor:${slug}`,
    enPath: `/translate/${slug}`,
    source: `translate/${slug}/index.html`,
    outFile: `translate/${slug}/index.html`,
    corridorSlug: slug,
  })),
  ...BLOG_SLUGS.map((slug) => ({
    id: `blog:${slug}`,
    enPath: `/blog/${slug}`,
    source: `blog/${slug}/index.html`,
    outFile: `blog/${slug}/index.html`,
    blogSlug: slug,
  })),
];
