#!/usr/bin/env node
/**
 * Generate locale-prefixed marketing HTML + hreflang + JSON-LD + sitemap entries.
 *
 * English stays unprefixed (`/`). Prefixed locales write under `public/{locale}/`.
 * Untranslated blog/pillar/corridor bodies keep English copy with canonical → English + noindex
 * so we do not publish thin duplicate URLs in the sitemap.
 */
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ALL_LOCALES,
  PREFIXED_LOCALES,
  ORIGIN,
  MARKETING_ROUTES,
  PILLAR_SLUGS,
  CORRIDOR_SLUGS,
  BLOG_SLUGS,
  absoluteUrl,
  hreflangTag,
  htmlLang,
} from './config.mjs';
import { stringsFor } from './strings.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.resolve(__dirname, '../../public');

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripTags(s) {
  return String(s || '')
    .replace(/<svg[\s\S]*?<\/svg>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractFaqEntities(html) {
  const items = [];
  const re = /<details>\s*<summary>([\s\S]*?)<\/summary>\s*<p>([\s\S]*?)<\/p>\s*<\/details>/gi;
  let m;
  while ((m = re.exec(html)) !== null) {
    const q = stripTags(m[1]);
    const a = stripTags(m[2]);
    if (q && a) {
      items.push({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      });
    }
  }
  return items;
}

function extractDocTitleAndDesc(html) {
  const t = html.match(/<title>([^<]*)<\/title>/i)?.[1] || '';
  const d = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)?.[1] || '';
  return { title: stripTags(t), description: stripTags(d) };
}

function buildJsonLdForRoute(route, html, { locale, canonical, title, description }) {
  const docMeta = extractDocTitleAndDesc(html);
  const resolvedTitle = title || docMeta.title || 'Lalia';
  const resolvedDesc = description || docMeta.description || stringsFor('en').descHome;

  if (route.id === 'home') {
    const faqEntities = extractFaqEntities(html);
    const graph = [
      {
        '@type': 'Organization',
        '@id': `${ORIGIN}/#organization`,
        name: 'Lalia',
        url: `${ORIGIN}/`,
        logo: `${ORIGIN}/icon-512.png`,
        email: 'support@lalia.cloud',
        sameAs: ['https://apps.apple.com/us/app/lalia-live/id6831799604'],
      },
      {
        '@type': 'WebSite',
        '@id': `${ORIGIN}/#website`,
        url: `${ORIGIN}/`,
        name: 'Lalia',
        inLanguage: htmlLang(locale),
        publisher: { '@id': `${ORIGIN}/#organization` },
      },
      {
        '@type': 'SoftwareApplication',
        '@id': `${ORIGIN}/#software`,
        name: 'Lalia',
        url: canonical,
        downloadUrl: 'https://apps.apple.com/us/app/lalia-live/id6831799604',
        applicationCategory: 'BusinessApplication',
        operatingSystem: 'Web, iOS, Android',
        description: resolvedDesc,
        inLanguage: htmlLang(locale),
        featureList: [
          'Real-time phrase-level spoken voice translation and live bilingual captions across 61 languages',
          '1-on-1 direct calling with native iOS CallKit incoming call alerts and zero-download browser guest links',
          'External AI Meeting Notetaker for Zoom, Google Meet, Microsoft Teams, and Webex',
          'Google Calendar and Microsoft Outlook automatic meeting sync',
          'Opt-in cloud recordings, speaker-diarized transcripts, and AI summaries, decisions, and action items',
        ],
        offers: [
          {
            '@type': 'Offer',
            name: 'Free',
            price: '0',
            priceCurrency: 'USD',
            url: `${ORIGIN}/v2/signup`,
            description: '60 participant-minutes and 60 translation minutes per month, no credit card required.',
          },
        ],
      },
    ];
    if (faqEntities.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: faqEntities,
      });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  if (route.pillarSlug || route.corridorSlug) {
    if (route.corridorSlug && locale !== 'en') return null;
    const faqEntities = extractFaqEntities(html);
    const isSoftwarePillar =
      route.pillarSlug === 'ai-meeting-notetaker' || route.pillarSlug === 'multilingual-video-calls';
    const breadcrumbs = route.corridorSlug
      ? [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${ORIGIN}/` },
          { '@type': 'ListItem', position: 2, name: 'Languages', item: `${ORIGIN}/languages` },
          { '@type': 'ListItem', position: 3, name: resolvedTitle, item: canonical },
        ]
      : [
          { '@type': 'ListItem', position: 1, name: 'Lalia', item: absoluteUrl(locale, '/') },
          { '@type': 'ListItem', position: 2, name: resolvedTitle, item: canonical },
        ];

    const graph = [
      {
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs,
      },
      isSoftwarePillar
        ? {
            '@type': 'SoftwareApplication',
            name: resolvedTitle,
            url: canonical,
            downloadUrl: 'https://apps.apple.com/us/app/lalia-live/id6831799604',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web, iOS, Android',
            description: resolvedDesc,
            inLanguage: htmlLang(locale),
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              url: `${ORIGIN}/v2/signup`,
            },
          }
        : {
            '@type': 'WebPage',
            name: resolvedTitle,
            description: resolvedDesc,
            url: canonical,
            inLanguage: htmlLang(locale),
            isPartOf: { '@type': 'WebSite', name: 'Lalia', url: absoluteUrl(locale, '/') },
          },
    ];
    if (faqEntities.length > 0) {
      graph.push({
        '@type': 'FAQPage',
        '@id': `${canonical}#faq`,
        mainEntity: faqEntities,
      });
    }
    return { '@context': 'https://schema.org', '@graph': graph };
  }

  if (route.id === 'languages') {
    return {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      name: resolvedTitle,
      description: resolvedDesc,
      url: canonical,
      inLanguage: htmlLang(locale),
      isPartOf: { '@type': 'WebSite', name: 'Lalia', url: `${ORIGIN}/` },
    };
  }

  return null;
}

function buildHreflangBlock(enPath, { indexable = true } = {}) {
  const links = ALL_LOCALES.map((locale) => {
    const href = absoluteUrl(locale, enPath);
    return `<link rel="alternate" hreflang="${hreflangTag(locale)}" href="${href}" />`;
  });
  links.push(`<link rel="alternate" hreflang="x-default" href="${absoluteUrl('en', enPath)}" />`);
  const canonical = absoluteUrl('en', enPath);
  return { links: links.join('\n'), defaultCanonical: canonical, indexable };
}

function injectHead(html, { route, locale, enPath, title, description, indexable, selfCanonical }) {
  const { links } = buildHreflangBlock(enPath);
  const canonical = selfCanonical || absoluteUrl(locale === 'en' || indexable ? locale : 'en', enPath);
  const robots = indexable ? '' : '<meta name="robots" content="noindex,follow" />\n';
  const smartBanner = '<meta name="apple-itunes-app" content="app-id=6831799604" />\n';
  const block = `${smartBanner}${robots}<link rel="canonical" href="${canonical}" />\n${links}\n`;

  let out = html;
  // Keep asset cache-buster aligned across all marketing shells
  out = out.replace(/\/studio-assets\/elementor\.css(?:\?v=[a-z0-9_-]+)?/g, '/studio-assets/elementor.css?v=launch05');
  out = out.replace(/\/studio-assets\/elementor\.js(?:\?v=[a-z0-9_-]+)?/g, '/studio-assets/elementor.js?v=launch05');

  out = out.replace(/<html\b([^>]*)>/i, (m, attrs) => {
    let next = attrs.replace(/\slang="[^"]*"/i, '');
    next = next.replace(/\sdata-mkt-locale="[^"]*"/i, '');
    return `<html${next} lang="${htmlLang(locale)}" data-mkt-locale="${locale}">`;
  });

  // Strip prior generated SEO blocks AND any duplicate standalone canonical / Smart App Banner tags before injecting fresh
  out = out.replace(/\n?<!-- mkt-hreflang-begin -->[\s\S]*?<!-- mkt-hreflang-end -->\n?/g, '\n');
  out = out.replace(/\n?<!-- mkt-jsonld-begin -->[\s\S]*?<!-- mkt-jsonld-end -->\n?/g, '\n');
  out = out.replace(/\s*<link\s+rel=["']canonical["'][^>]*>\s*/gi, '\n');
  out = out.replace(/\s*<meta\s+name=["']apple-itunes-app["'][^>]*>\s*/gi, '\n');

  // Refresh or insert title / description / OpenGraph tags
  const docMeta = extractDocTitleAndDesc(out);
  const ogTitle = title || docMeta.title;
  const ogDesc = description || docMeta.description;

  if (title) {
    if (/<title>[^<]*<\/title>/i.test(out)) {
      out = out.replace(/<title>[^<]*<\/title>/i, `<title>${escapeHtml(title)}</title>`);
    } else {
      out = out.replace(/<head[^>]*>/i, (h) => `${h}\n<title>${escapeHtml(title)}</title>`);
    }
  }
  if (ogTitle) {
    if (/<meta\s+property=["']og:title["'][^>]*>/i.test(out)) {
      out = out.replace(
        /<meta\s+property=["']og:title["']\s+content=["'][^"']*["']\s*\/?>/i,
        `<meta property="og:title" content="${escapeHtml(ogTitle)}" />`
      );
    } else {
      out = out.replace(/<\/head>/i, `<meta property="og:title" content="${escapeHtml(ogTitle)}" />\n</head>`);
    }
  }
  if (description) {
    if (/<meta\s+name="description"/i.test(out)) {
      out = out.replace(
        /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
        `<meta name="description" content="${escapeHtml(description)}" />`
      );
    } else {
      out = out.replace(/<head[^>]*>/i, (h) => `${h}\n<meta name="description" content="${escapeHtml(description)}" />`);
    }
  }
  if (ogDesc) {
    if (/<meta\s+property=["']og:description["'][^>]*>/i.test(out)) {
      out = out.replace(
        /<meta\s+property=["']og:description["']\s+content=["'][^"']*["']\s*\/?>/i,
        `<meta property="og:description" content="${escapeHtml(ogDesc)}" />`
      );
    } else {
      out = out.replace(/<\/head>/i, `<meta property="og:description" content="${escapeHtml(ogDesc)}" />\n</head>`);
    }
  }
  if (/<meta\s+property=["']og:url["'][^>]*>/i.test(out)) {
    out = out.replace(
      /<meta\s+property=["']og:url["']\s+content=["'][^"']*["']\s*\/?>/i,
      `<meta property="og:url" content="${canonical}" />`
    );
  } else {
    out = out.replace(/<\/head>/i, `<meta property="og:url" content="${canonical}" />\n</head>`);
  }
  if (!/<meta\s+name=["']twitter:card["'][^>]*>/i.test(out)) {
    out = out.replace(/<\/head>/i, `<meta name="twitter:card" content="summary_large_image" />\n</head>`);
  }

  out = out.replace(
    /<head[^>]*>/i,
    (h) => `${h}\n<!-- mkt-hreflang-begin -->\n${block}<!-- mkt-hreflang-end -->`
  );

  const jsonLd = buildJsonLdForRoute(route, out, { locale, canonical, title, description });
  if (jsonLd) {
    const safeJson = JSON.stringify(jsonLd).replace(/</g, '\\u003c');
    out = out.replace(
      /<\/head>/i,
      `<!-- mkt-jsonld-begin -->\n<script type="application/ld+json">${safeJson}</script>\n<!-- mkt-jsonld-end -->\n</head>`
    );
  }

  return out;
}

const LOCALIZED_SLUGS_RE = new RegExp(
  `^\\/(?:blog|languages|translate|${PILLAR_SLUGS.join('|')})(?=\\/|\\?|#|$)`
);

function rewriteInternalLinks(html, locale) {
  if (locale === 'en') return html;
  const prefix = `/${locale}`;
  const keepPrefix =
    /^(\/studio-assets|\/assets|\/api|\/v2|\/login|\/signup|\/demo|\/terms|\/privacy|\/join|\/room|\/marketing|https?:|mailto:|tel:)/i;

  let out = html.replace(/href=(["'])([^"']*)\1/gi, (full, q, href) => {
    if (!href || href.startsWith('#') || keepPrefix.test(href)) return full;
    if (href === '/') return `href=${q}${prefix}/${q}`;
    if (href.startsWith('/#')) return `href=${q}${prefix}/${href.slice(1)}${q}`;
    if (LOCALIZED_SLUGS_RE.test(href)) {
      return `href=${q}${prefix}${href}${q}`;
    }
    return full;
  });

  // Brand marks that used href="#" should land on the locale home
  out = out.replace(
    /(<a\b[^>]*\bclass="[^"]*\bbrand\b[^"]*"[^>]*\bhref=["'])#(["'])/gi,
    `$1${prefix}/$2`
  );
  out = out.replace(
    /(<a\b[^>]*\bhref=["'])#(["'][^>]*\bclass="[^"]*\bbrand\b)/gi,
    `$1${prefix}/$2`
  );
  return out;
}

function applyChromeStrings(html, locale, route) {
  const s = stringsFor(locale);
  let out = html;

  const replacements = [
    ['Experience Lalia', s.navExperience],
    ['>Products<', `>${s.navWhy}<`],
    ['>Why Lalia<', `>${s.navWhy}<`],
    ['>AI Notetaker<', `>${s.navNotetaker}<`],
    ['How it works', s.navHow],
    ['Pricing', s.navPricing],
    ['>Blog<', `>${s.navBlog}<`],
    ['>Languages<', `>${s.navLanguages}<`],
    ['Sign in', s.navSignIn],
    ['>Live demo<', `>${s.navDemo}<`],
    ['Try the live demo', s.navDemo],
    ['Get started', s.navGetStarted],
    ['Start free', s.navStartFree],
    ['>Available after beta<', `>${s.paidAfterBeta}<`],
    ['Start talking for free', s.ctaStart],
    ['Hear a live sample', s.ctaSee],
    ['See how it feels', s.ctaSee],
    ['A SMALLER WORLD. A BIGGER CONVERSATION.', s.heroEyebrow],
    ['A world of languages.<br>One human connection.', s.footerTag.replace('. ', '.<br>')],
    ['A world of languages.', s.footerTag.split('.')[0] + '.'],
    ['One human connection.', s.footerTag.split('.').slice(1).join('.').trim()],
    ['>EXPLORE<', `>${s.explore}<`],
    ['>LET’S CONNECT<', `>${s.connect}<`],
    ['>LET&apos;S CONNECT<', `>${s.connect}<`],
    ['<a href="/terms">Terms</a>', `<a href="/terms">${s.footerTerms}</a>`],
    ['<a href="/privacy">Privacy</a>', `<a href="/privacy">${s.footerPrivacy}</a>`],
    ['Supported languages — Lalia', s.titleLanguages],
    ['Every language<br><span>Lalia speaks.</span>', `${s.languagesH1Lead}<br><span>${s.languagesH1Mint}</span>`],
    [
      'Talk, read, and listen across 61 languages and regional dialects. Pick yours in the meeting. Everyone else can pick theirs.',
      s.languagesLead,
    ],
    ['Search languages', s.languagesSearch],
    ['← Home', s.backHome],
  ];

  for (const [from, to] of replacements) {
    if (!to || from === to) continue;
    out = out.split(from).join(to);
  }

  // Hero title pieces (studio-home specific)
  if (route.id === 'home') {
    out = out.replace(
      /The world is <br>one <span class="mint">conversation\.<\/span>/,
      `${s.heroTitleLead} <br>${s.heroOne} <span class="mint">${s.heroTitleMint}</span>`
    );
    out = out.replace(
      /(<p class="hero-description">)[\s\S]*?(<\/p>)/,
      (_match, open, close) => `${open}${escapeHtml(s.heroDesc)}${close}`
    );
  }

  const isTranslatedPillar = Boolean(route.pillarSlug && PREFIXED_LOCALES.includes(locale));
  if ((route.blogSlug || route.corridorSlug) && !isTranslatedPillar && locale !== 'en') {
    const note = `<p class="mkt-untranslated-note" style="margin:0.75rem 0 0;font-size:0.95rem;opacity:0.85">${escapeHtml(
      s.untranslatedNote
    )}</p>`;
    if (out.includes('article-deck')) {
      out = out.replace(
        /(<p class="article-deck"[^>]*>[\s\S]*?<\/p>)/,
        `$1\n${note}`
      );
    } else if (out.includes('seo-lead')) {
      out = out.replace(
        /(<p class="seo-lead"[^>]*>[\s\S]*?<\/p>)/,
        `$1\n${note}`
      );
    } else if (out.includes('journal-featured') || out.includes('article-heading')) {
      out = out.replace(/<\/header>/i, `${note}</header>`);
    } else {
      out = out.replace(/<main[^>]*>/i, (m) => `${m}\n${note}`);
    }
  }

  return out;
}

function isIndexableLocalizedPillar(route, locale) {
  return Boolean(route.pillarSlug && (locale === 'en' || PREFIXED_LOCALES.includes(locale)));
}

function metaForRoute(route, locale) {
  const s = stringsFor(locale);
  if (route.id === 'home') return { title: s.titleHome, description: s.descHome, indexable: true };
  if (route.id === 'languages') return { title: s.titleLanguages, description: s.descLanguages, indexable: true };
  if (route.id === 'blog-index') {
    return {
      title: locale === 'en' ? s.titleBlog : `${s.titleBlog} — Lalia`,
      description: s.descHome,
      indexable: true,
    };
  }
  if (isIndexableLocalizedPillar(route, locale)) {
    return { title: null, description: null, indexable: true };
  }
  // English-authored corridors and blog posts: indexable on English; noindex on prefixed locales until translated.
  return {
    title: null,
    description: null,
    indexable: locale === 'en',
  };
}

async function processRoute(route) {
  const srcPath = path.join(PUBLIC, route.source);
  if (!(await exists(srcPath))) {
    console.warn(`locale-marketing: skip missing ${route.source}`);
    return;
  }
  const raw = await readFile(srcPath, 'utf8');

  // Patch English source in place with hreflang + JSON-LD + single canonical
  {
    const meta = metaForRoute(route, 'en');
    const enHtml = injectHead(raw, {
      route,
      locale: 'en',
      enPath: route.enPath,
      title: meta.title,
      description: meta.description,
      indexable: true,
      selfCanonical: absoluteUrl('en', route.enPath),
    });
    await writeFile(srcPath, enHtml, 'utf8');
  }

  for (const locale of PREFIXED_LOCALES) {
    const meta = metaForRoute(route, locale);
    const outPath = path.join(PUBLIC, locale, route.outFile);
    let html = raw;
    if (isIndexableLocalizedPillar(route, locale) && (await exists(outPath))) {
      html = await readFile(outPath, 'utf8');
    }
    html = applyChromeStrings(html, locale, route);
    html = rewriteInternalLinks(html, locale);
    html = injectHead(html, {
      route,
      locale,
      enPath: route.enPath,
      title: meta.title,
      description: meta.description,
      indexable: meta.indexable,
      selfCanonical: meta.indexable
        ? absoluteUrl(locale, route.enPath)
        : absoluteUrl('en', route.enPath),
    });

    await mkdir(path.dirname(outPath), { recursive: true });
    await writeFile(outPath, html, 'utf8');
  }
}

/** xhtml hreflang-enriched sitemap for home/languages/blog/pillars/corridors */
function buildSitemapXmlWithXhtml() {
  const today = new Date().toISOString().slice(0, 10);
  const entries = [];

  const indexablePaths = ['/', '/languages', '/blog', ...PILLAR_SLUGS.map((s) => `/${s}`)];
  for (const enPath of indexablePaths) {
    for (const locale of ALL_LOCALES) {
      const loc = absoluteUrl(locale, enPath);
      const alts = ALL_LOCALES.map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflangTag(l)}" href="${absoluteUrl(l, enPath)}" />`
      ).join('\n');
      const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${absoluteUrl('en', enPath)}" />`;
      const priority =
        enPath === '/'
          ? locale === 'en'
            ? '1.0'
            : '0.9'
          : PILLAR_SLUGS.includes(enPath.slice(1))
            ? locale === 'en'
              ? '0.85'
              : '0.8'
            : '0.7';
      entries.push(
        `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n${alts}\n${xDefault}\n    <changefreq>weekly</changefreq>\n    <priority>${priority}</priority>\n  </url>`
      );
    }
  }

  for (const slug of CORRIDOR_SLUGS) {
    const enPath = `/translate/${slug}`;
    const loc = absoluteUrl('en', enPath);
    entries.push(
      `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    );
  }

  for (const slug of BLOG_SLUGS) {
    const enPath = `/blog/${slug}`;
    const loc = absoluteUrl('en', enPath);
    const alts = ALL_LOCALES.map(
      (l) =>
        `    <xhtml:link rel="alternate" hreflang="${hreflangTag(l)}" href="${absoluteUrl(l, enPath)}" />`
    ).join('\n');
    const xDefault = `    <xhtml:link rel="alternate" hreflang="x-default" href="${loc}" />`;
    entries.push(
      `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n    <lastmod>${today}</lastmod>\n${alts}\n${xDefault}\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>`
    );
  }

  for (const p of ['/demo', '/v2/signup', '/terms', '/privacy']) {
    entries.push(
      `  <url>\n    <loc>${ORIGIN}${p}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.5</priority>\n  </url>`
    );
  }

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join(
    '\n'
  )}\n</urlset>\n`;
}

async function main() {
  console.log('locale-marketing: generating prefixed locales', PREFIXED_LOCALES.join(', '));
  for (const route of MARKETING_ROUTES) {
    await processRoute(route);
    console.log(`  ✓ ${route.enPath}`);
  }

  const sitemap = buildSitemapXmlWithXhtml();
  await writeFile(path.join(PUBLIC, 'sitemap.xml'), sitemap, 'utf8');
  await mkdir(path.join(PUBLIC, 'marketing'), { recursive: true });
  await writeFile(path.join(PUBLIC, 'marketing/locale-sitemap-fragment.xml'), sitemap, 'utf8');
  console.log('locale-marketing: wrote public/sitemap.xml and marketing/locale-sitemap-fragment.xml');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
