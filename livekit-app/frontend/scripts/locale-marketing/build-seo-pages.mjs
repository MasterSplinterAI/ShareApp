#!/usr/bin/env node
/**
 * Builds static HTML shells for Phase 1 SEO Pillar Pages, Language-Corridor Pages,
 * and Search-Intent Blog Articles, and syncs /blog/index.html + backend seed posts.
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ORIGIN } from './config.mjs';
import { PILLAR_PAGES } from './seo-pillars-data.mjs';
import { LOCALIZED_PILLAR_LOCALES, PILLAR_UI_CHROME, getLocalizedPillarPage } from './seo-pillars-i18n.mjs';
import { CORRIDOR_PAGES } from './seo-corridors-data.mjs';
import { BLOG_POSTS } from './seo-blog-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC = path.resolve(__dirname, '../../public');
const SEED_POSTS_PATH = path.resolve(__dirname, '../../../backend/lib/marketingSeedPosts.json');

function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripHtml(s) {
  return String(s ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const ARROW_UP_RIGHT = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 7h10v10"></path><path d="M7 17 17 7"></path></svg>`;
const PLUS_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>`;
const CHECK_MINI = `<svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg>`;
const VOLUME_ICON = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path><path d="M16 9a5 5 0 0 1 0 6"></path><path d="M19.364 18.364a9 9 0 0 0 0-12.728"></path></svg>`;

function sharedHeadBoot() {
  return `<script>(function(){var d=document.documentElement;d.setAttribute("data-lp-theme","lalia");d.dataset.palette="blue";try{d.dataset.theme=localStorage.getItem("lalia-theme")==="dark"?"dark":"light"}catch(e){}})();</script>`;
}

function sharedHeaderHtml() {
  return `<div class="lalia-elementor-root"><header class="site-header"><div class="nav-shell"><a href="/" aria-label="Lalia home" class="brand"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 8v10a7 7 0 0 0 7 7h10M13 4v11a4 4 0 0 0 4 4h11M20 5v7h7" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="7" cy="6" r="2" fill="currentColor"></circle></svg><span>lalia<span class="brand-dot">.</span></span></a><nav class="desktop-nav" aria-label="Main navigation"><a href="/#experience">Experience Lalia</a><a href="/#possibilities">Products</a><a href="/ai-meeting-notetaker">AI Notetaker</a><a href="/#pricing">Pricing</a><a href="/blog">Blog</a><a href="/languages">Languages</a></nav><div class="nav-actions"><button type="button" class="theme-toggle" role="switch" aria-label="Dark mode" aria-checked="false" title="Switch to dark mode"><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-moon theme-moon" aria-hidden="true"><path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-sun theme-sun" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg></button><a class="nav-demo" href="/demo">Live demo</a><a class="nav-signin" href="/login">Sign in</a><a class="button button-small button-primary" href="/signup">Get started ${ARROW_UP_RIGHT}</a><button class="menu-toggle" aria-label="Open navigation" aria-expanded="false" aria-controls="mobile-nav"><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-menu" aria-hidden="true"><path d="M4 5h16"></path><path d="M4 12h16"></path><path d="M4 19h16"></path></svg></button></div></div></header></div>`;
}

function sharedFooterHtml() {
  return `<div class="lalia-elementor-root"><footer class="footer section-shell"><div class="footer-main"><div><a class="brand" href="/" aria-label="Lalia home"><svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 8v10a7 7 0 0 0 7 7h10M13 4v11a4 4 0 0 0 4 4h11M20 5v7h7" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"></path><circle cx="7" cy="6" r="2" fill="currentColor"></circle></svg><span>lalia<span class="brand-dot">.</span></span></a><p>A world of languages.<br>One human connection.</p></div><div class="footer-links"><div><span>EXPLORE</span><a href="/#experience">Experience Lalia</a><a href="/#possibilities">Products</a><a href="/#pricing">Pricing</a><a href="/demo">Live demo</a><a href="/blog">Blog</a></div><div><span>SOLUTIONS</span><a href="/ai-meeting-notetaker">AI Meeting Notetaker</a><a href="/multilingual-video-calls">Multilingual Video Calls</a><a href="/zoom-live-translation">Zoom Translation &amp; Notes</a><a href="/google-meet-translation">Google Meet Translation</a><a href="/microsoft-teams-translation">Microsoft Teams Notes</a></div><div><span>LANGUAGES</span><a href="/translate/english-spanish">English ↔ Spanish</a><a href="/translate/english-japanese">English ↔ Japanese</a><a href="/translate/english-portuguese">English ↔ Portuguese</a><a href="/translate/english-mandarin">English ↔ Mandarin</a><a href="/languages">All 61 languages</a></div><div><span>LET’S CONNECT</span><a href="/login">Sign in</a><a href="/signup">Start free ${ARROW_UP_RIGHT}</a><a href="https://apps.apple.com/us/app/lalia-live/id6831799604" target="_blank" rel="noopener noreferrer">Download on App Store</a><a href="mailto:support@lalia.cloud">support@lalia.cloud</a><a href="/terms">Terms</a><a href="/privacy">Privacy</a></div></div></div><div class="footer-bottom"><span>© 2026 Lalia. All rights reserved.</span><span> Made for a more connected world.</span><a href="/">Back to home</a></div></footer></div><script>window.LALIA_ASSETS="/studio-assets";</script><script defer src="/studio-assets/elementor.js?v=launch05"></script>`;
}

function renderLandingPage(page, { isCorridor = false, locale = 'en' } = {}) {
  const chrome = locale !== 'en' && PILLAR_UI_CHROME[locale] ? PILLAR_UI_CHROME[locale] : null;
  const htmlLangAttr = locale === 'zh-CN' ? 'zh-Hans' : locale;
  const homeLabel = chrome?.home || 'Home';
  const solutionsLabel = chrome?.solutions || 'Solutions';
  const microText = chrome?.micro || '60 free participant & translation minutes / month · No credit card needed';
  const faqKicker = chrome?.faqKicker || 'FREQUENTLY ASKED QUESTIONS';
  const faqHeading = chrome?.faqHeading || 'Good questions. Clear answers.';
  const ctaEyebrow = chrome?.ctaEyebrow || 'START IN SECONDS';
  const ctaHeading = chrome?.ctaHeading || 'Try Lalia free across 61 languages.';
  const ctaBody =
    chrome?.ctaBody ||
    'Open a live translated video room, ring contacts 1-on-1, or connect Google Calendar and Microsoft Outlook for automatic AI meeting recaps.';
  const ctaPrimary = chrome?.ctaPrimary || 'Create free workspace';
  const ctaDemo = chrome?.ctaDemo || 'Open live voice demo ↗';
  const ctaIos = chrome?.ctaIos || 'Get iOS app ↗';

  const breadcrumbMiddle = isCorridor
    ? `<span>/</span><a href="/languages">Languages</a>`
    : `<span>/</span><a href="/#possibilities">${esc(solutionsLabel)}</a>`;

  const audioBtnHtml = page.audioSample
    ? `<button type="button" class="button button-audio seo-audio-btn" data-audio-sample="${esc(page.audioSample.src)}" aria-pressed="false">${VOLUME_ICON} ${esc(page.audioSample.label)}</button>`
    : '';

  const dialectsHtml = page.dialects?.length
    ? `<div class="seo-chip-row" aria-label="Supported regional dialects">${page.dialects
        .map((d) => `<span class="seo-chip">${esc(d)}</span>`)
        .join('')}</div>`
    : '';

  const sectionsHtml = (page.sections || [])
    .map((sec) => {
      let content = '';
      if (sec.cards?.length) {
        const cls = sec.gridCols === 2 ? 'seo-grid-2' : 'seo-grid-3';
        content += `<div class="${cls}">${sec.cards
          .map((c) => `<article class="seo-card"><h3>${esc(c.title)}</h3><p>${esc(c.body)}</p></article>`)
          .join('')}</div>`;
      }
      if (sec.table) {
        const ths = sec.table.headers.map((h) => `<th>${esc(h)}</th>`).join('');
        const trs = sec.table.rows
          .map((row) => `<tr>${row.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`)
          .join('');
        content += `<div class="seo-table-wrap"><table class="seo-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table></div>`;
      }
      return `<section class="seo-section"><p class="eyebrow"><span class="status-dot"></span> ${esc(sec.kicker)}</p><h2>${esc(sec.heading)}</h2><p class="seo-section-intro">${esc(sec.intro)}</p>${content}</section>`;
    })
    .join('\n');

  const faqHtml = page.faqs?.length
    ? `<section id="faq" class="seo-section"><p class="eyebrow"><span class="status-dot"></span> ${esc(faqKicker)}</p><h2>${esc(faqHeading)}</h2><div class="faq-list">${page.faqs
        .map(
          (f) =>
            `<details><summary>${esc(f.q)}${PLUS_ICON}</summary><p>${esc(f.a)}</p></details>`
        )
        .join('')}</div></section>`
    : '';

  const relatedHtml = page.relatedLinks?.length
    ? `<div class="seo-related" aria-label="Related guides and tools">${page.relatedLinks
        .map((l) => `<a href="${esc(l.href)}">${esc(l.label)} ↗</a>`)
        .join('')}</div>`
    : '';

  return `<!doctype html>
<html data-theme="light" data-lp-theme="lalia" data-palette="blue" lang="${htmlLangAttr}" data-mkt-locale="${esc(locale)}">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}" />
  <meta property="og:title" content="${esc(page.title)}" />
  <meta property="og:description" content="${esc(page.description)}" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${ORIGIN}/studio-assets/social-card.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/studio-assets/favicon.svg" type="image/svg+xml" />
  ${sharedHeadBoot()}
  <link rel="stylesheet" href="/studio-assets/palette.css?v=03b250e4b7" />
  <link rel="stylesheet" href="/studio-assets/app.css?v=2bd27937af" />
  <link rel="stylesheet" href="/studio-assets/elementor.css?v=launch05" />
</head>
<body class="antialiased lalia-elementor-page">
  <a class="skip-link" href="#seo-main">Skip to content</a>
  ${sharedHeaderHtml()}
  <main id="seo-main" class="seo-main">
    <nav class="seo-breadcrumbs" aria-label="Breadcrumb">
      <a href="/">${esc(homeLabel)}</a>${breadcrumbMiddle}<span>/</span><span aria-current="page">${esc(page.h1Lead)} ${esc(page.h1Mint)}</span>
    </nav>
    <section class="seo-hero">
      <div>
        <p class="eyebrow"><span class="status-dot"></span> ${esc(page.eyebrow)}</p>
        <h1>${esc(page.h1Lead)}<br><span>${esc(page.h1Mint)}</span></h1>
        <p class="seo-lead">${esc(page.lead)}</p>
        <div class="seo-actions">
          <a class="button button-primary" href="${esc(page.primaryCta.href)}">${esc(page.primaryCta.label)} ${ARROW_UP_RIGHT}</a>
          <a class="seo-button-outline" href="${esc(page.secondaryCta.href)}">${esc(page.secondaryCta.label)} ↗</a>
        </div>
        <p class="seo-micro">${CHECK_MINI} ${esc(microText)}</p>
        ${dialectsHtml}
      </div>
      <aside class="seo-panel" aria-label="Workflow preview">
        <span class="seo-panel-kicker">${esc(page.panelKicker)}</span>
        <div class="seo-exchange">
          ${(page.panelTurns || [])
            .map(
              (t) =>
                `<div class="seo-turn"><small>${esc(t.meta)}</small><strong>${esc(t.main)}</strong><em>${esc(t.sub)}</em></div>`
            )
            .join('')}
        </div>
        ${audioBtnHtml}
      </aside>
    </section>
    ${sectionsHtml}
    ${faqHtml}
    <section class="seo-cta-box">
      <p class="eyebrow" style="justify-content:center"><span class="status-dot"></span> ${esc(ctaEyebrow)}</p>
      <h2>${esc(ctaHeading)}</h2>
      <p>${esc(ctaBody)}</p>
      <div class="seo-actions" style="justify-content:center">
        <a class="button button-primary" href="/signup">${esc(ctaPrimary)} ${ARROW_UP_RIGHT}</a>
        <a class="seo-button-outline" href="/demo">${esc(ctaDemo)}</a>
        <a class="seo-button-outline" href="https://apps.apple.com/us/app/lalia-live/id6831799604" target="_blank" rel="noopener noreferrer">${esc(ctaIos)}</a>
      </div>
      ${relatedHtml}
    </section>
  </main>
  ${sharedFooterHtml()}
</body>
</html>
`;
}

function renderJournalArtHtml(post, compact = false) {
  const sizeCls = compact ? 'journal-art journal-art-small' : 'journal-art';
  return `<div class="${sizeCls}" role="img" aria-label="${esc(post.title)}">
    <span class="art-caption">${esc(post.artCaption)}</span>
    <svg class="art-world" viewBox="0 0 600 440" fill="none" aria-hidden="true"><defs><radialGradient id="journal-globe-${esc(post.slug)}"><stop style="stop-color:var(--lp-244d3b,#314465)"/><stop style="stop-color:var(--lp-091b15,#0d1726)" offset="1"/></radialGradient><linearGradient id="journal-route-${esc(post.slug)}"><stop style="stop-color:var(--lp-c2fda7,#b5d3ff)" stop-opacity=".15"/><stop style="stop-color:var(--lp-c2fda7,#b5d3ff)" offset=".5"/><stop style="stop-color:var(--lp-b8f2db,#b4cfff)" offset="1" stop-opacity=".2"/></linearGradient></defs><circle cx="300" cy="235" r="164" fill="url(#journal-globe-${esc(post.slug)})"/><g style="stroke:var(--lp-b4ddbc,#acc8f4)" stroke-opacity=".2"><ellipse cx="300" cy="235" rx="164" ry="58"/><ellipse cx="300" cy="235" rx="164" ry="112"/><ellipse cx="300" cy="235" rx="65" ry="164"/><ellipse cx="300" cy="235" rx="118" ry="164"/><path d="M136 235h328M300 71v328"/></g><ellipse style="stroke:var(--lp-739d79,#7592c0)" cx="300" cy="235" rx="218" ry="103" transform="rotate(-25 300 235)" stroke-opacity=".22"/><path d="M157 268Q284 36 435 187M157 268Q323 407 435 187" stroke="url(#journal-route-${esc(post.slug)})" stroke-width="2"/><g style="fill:var(--lp-c2fda7,#b5d3ff)"><circle cx="157" cy="268" r="5"/><circle cx="435" cy="187" r="5"/><circle cx="288" cy="159" r="3"/></g></svg>
    <div class="art-message art-message-one"><span class="art-avatar">01</span><div><small>${esc(post.artMsgOne.tag)}</small><strong>${esc(post.artMsgOne.text)}</strong></div><span class="art-wave">▂ ▅ ▇ ▃ ▆</span></div>
    <div class="art-message art-message-two"><span class="art-avatar">02</span><div><small>${esc(post.artMsgTwo.tag)}</small><strong>${esc(post.artMsgTwo.text)}</strong></div><span class="art-spark">✳</span></div>
    <span class="art-footnote"><i></i> ${esc(post.artFootnote)}</span>
  </div>`;
}

function renderBlogArticleHtml(post) {
  const canonicalUrl = `${ORIGIN}/blog/${post.slug}`;
  const ldGraph = [
    {
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.deck,
      datePublished: post.dateIso,
      dateModified: post.dateIso,
      mainEntityOfPage: canonicalUrl,
      author: { '@type': 'Organization', name: 'Lalia', url: `${ORIGIN}/` },
      publisher: { '@type': 'Organization', name: 'Lalia', url: `${ORIGIN}/` },
    },
  ];
  if (post.faqs?.length) {
    ldGraph.push({
      '@type': 'FAQPage',
      mainEntity: post.faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    });
  }
  const safeLd = JSON.stringify({ '@context': 'https://schema.org', '@graph': ldGraph }).replace(/</g, '\\u003c');
  const tocLinks = post.toc.map((t) => `<a href="#${esc(t.id)}">${esc(t.label)}</a>`).join('');

  return `<!doctype html>
<html data-theme="light" data-lp-theme="lalia" data-palette="blue" lang="en" data-mkt-locale="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(post.title)} | Lalia Journal</title>
  <meta name="description" content="${esc(post.deck)}" />
  <meta property="og:title" content="${esc(post.title)} | Lalia Journal" />
  <meta property="og:description" content="${esc(post.deck)}" />
  <meta property="og:type" content="article" />
  <meta property="og:image" content="${ORIGIN}/studio-assets/social-card.png" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/studio-assets/favicon.svg" type="image/svg+xml" />
  ${sharedHeadBoot()}
  <script type="application/ld+json">${safeLd}</script>
  <link rel="stylesheet" href="/studio-assets/vendor/wp-block-library.min.css?v=87c552ec5d" media="all" />
  <link rel="stylesheet" href="/studio-assets/palette.css?v=03b250e4b7" />
  <link rel="stylesheet" href="/studio-assets/app.css?v=2bd27937af" />
  <link rel="stylesheet" href="/studio-assets/elementor.css?v=launch05" />
  <link rel="stylesheet" href="/studio-assets/blog.css?v=da0aaa0c8f" />
  <link rel="stylesheet" href="/studio-assets/reference.css?v=695294c8a9" />
  <link rel="stylesheet" href="/studio-assets/reference-layout.css?v=ae664e011e" />
</head>
<body class="wp-singular post-template-default single single-post antialiased lalia-journal lalia-elementor-page">
  <a class="skip-link" href="#journal-main">Skip to content</a>
  ${sharedHeaderHtml()}
  <main id="journal-main">
    <article class="journal-single lalia-reference">
      <header class="article-heading section-shell">
        <a class="journal-back" href="/blog">← Back to the blog</a>
        <p class="eyebrow">${esc(post.eyebrow)}</p>
        <h1>${esc(post.h1Lead)}<br><span>${esc(post.h1Mint)}</span></h1>
        <p class="article-deck">${esc(post.deck)}</p>
        <div class="article-meta"><span class="byline-symbol">l.</span><strong>Lalia Team</strong><span class="meta-divider"></span><span>${esc(post.dateDisplay)}</span><span aria-hidden="true">·</span><span>${post.readMinutes} min read</span></div>
      </header>
      <div class="article-cover section-shell">
        ${renderJournalArtHtml(post, false)}
      </div>
      <div class="article-layout section-shell">
        <aside class="article-aside">
          <p class="eyebrow">IN THIS ARTICLE</p>
          <nav aria-label="Article contents">${tocLinks}<a href="/demo">Try the live demo ↗</a></nav>
        </aside>
        <div class="article-body">
          <div class="article-content">
            ${post.bodyHtml.trim()}
            <div class="article-end">
              <span class="blog-category">KEEP THE CONVERSATION GOING</span>
              <h2>${post.endHeadline}</h2>
              <p>${esc(post.endSub)}</p>
              <a class="button button-primary" href="/signup">Start talking for free ${ARROW_UP_RIGHT}</a>
            </div>
            <div class="article-source">${CHECK_MINI}<p>Explore <a href="/multilingual-video-calls">live translated video calls</a>, <a href="/ai-meeting-notetaker">Lalia’s external AI Meeting Notetaker</a>, and <a href="/languages">all 61 supported languages</a>.</p></div>
          </div>
          <a class="journal-back" href="/blog">← Explore the blog</a>
        </div>
      </div>
    </article>
  </main>
  ${sharedFooterHtml()}
</body>
</html>
`;
}

async function syncBlogIndex() {
  const blogIndexPath = path.join(PUBLIC, 'blog/index.html');
  let html = await readFile(blogIndexPath, 'utf8');

  const cardsHtml = BLOG_POSTS.map(
    (post, idx) =>
      `<article class="journal-story ${idx === 0 ? 'journal-featured' : ''}"><a class="story-art-link" href="/blog/${esc(post.slug)}" aria-label="Read ${esc(post.title)}">${renderJournalArtHtml(post, true)}</a><div class="story-copy"><p class="eyebrow">${idx === 0 ? 'FEATURED GUIDE' : esc(post.eyebrow)}</p><div class="story-meta"><span>${esc(post.dateDisplay)}</span><span aria-hidden="true">·</span><span>${post.readMinutes} min read</span></div><h2><a href="/blog/${esc(post.slug)}">${esc(post.title)}</a></h2><p class="story-excerpt">${esc(post.deck)}</p><a class="story-read" href="/blog/${esc(post.slug)}">Read the guide <span>↗</span></a></div></article>`
  ).join('\n');

  const block = `<!-- mkt-phase1-posts-begin -->\n${cardsHtml}\n<!-- mkt-phase1-posts-end -->`;
  html = html.replace(/\n?<!-- mkt-phase1-posts-begin -->[\s\S]*?<!-- mkt-phase1-posts-end -->\n?/g, '\n');
  // Demote prior hardcoded journal-featured class on older story so only the top story is featured
  html = html.replace(/<article class="journal-story journal-featured">/g, '<article class="journal-story ">');
  html = html.replace(
    /(<div class="journal-section-label">[\s\S]*?<\/div>)/i,
    `$1\n${block}`
  );
  await writeFile(blogIndexPath, html, 'utf8');
}

async function syncLanguagesCorridorLinks() {
  const languagesPath = path.join(PUBLIC, 'languages/index.html');
  let html = await readFile(languagesPath, 'utf8');
  html = html.replace(/[ \t]*\n?[ \t]*<!-- mkt-corridors-begin -->[\s\S]*?<!-- mkt-corridors-end -->[ \t]*\n?/g, '\n');

  const linksHtml = CORRIDOR_PAGES.map(
    (c) => `<a class="lang-corridor-pill" href="/translate/${esc(c.slug)}"><strong>${esc(c.h1Lead)}</strong><span>Explore corridor ↗</span></a>`
  ).join('');

  const section = `<!-- mkt-corridors-begin -->
    <section class="lang-corridors" aria-labelledby="corridors-heading">
      <style>
        .lang-corridors { margin-top: 3rem; padding-top: 2.25rem; border-top: 1px solid rgba(40, 70, 120, 0.14); }
        html[data-theme="dark"] .lang-corridors { border-top-color: rgba(180, 200, 240, 0.16); }
        .lang-corridors h2 { font-size: clamp(1.4rem, 2.6vw, 2rem); letter-spacing: -0.03em; margin: 0.45rem 0 0.65rem; }
        .lang-corridors p { max-width: 42rem; color: #5c6d88; margin: 0 0 1.25rem; line-height: 1.5; }
        html[data-theme="dark"] .lang-corridors p { color: #a7b8d8; }
        .lang-corridor-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 0.75rem; }
        .lang-corridor-pill { display: flex; flex-direction: column; gap: 0.25rem; padding: 0.9rem 1.05rem; border-radius: 1rem; text-decoration: none; color: inherit; background: rgba(255,255,255,0.78); border: 1px solid rgba(40, 70, 120, 0.1); transition: border-color .15s ease, transform .15s ease; }
        .lang-corridor-pill:hover { border-color: #3d62b0; transform: translateY(-1px); }
        html[data-theme="dark"] .lang-corridor-pill { background: rgba(20, 30, 48, 0.85); border-color: rgba(180, 200, 240, 0.14); }
        .lang-corridor-pill strong { font-size: 0.98rem; }
        .lang-corridor-pill span { font-size: 0.85rem; color: #3d62b0; font-weight: 600; }
        html[data-theme="dark"] .lang-corridor-pill span { color: #8ab4f8; }
      </style>
      <p class="lang-kicker">POPULAR BILINGUAL CORRIDORS</p>
      <h2 id="corridors-heading">Explore live voice translation workflows by language pair</h2>
      <p>Listen to neural voice samples, review grammar timing details, and jump directly into a bilingual room or interactive demo.</p>
      <div class="lang-corridor-grid">${linksHtml}</div>
    </section>
<!-- mkt-corridors-end -->`;

  html = html.replace(/<\/main>/i, `${section}\n  </main>`);
  await writeFile(languagesPath, html, 'utf8');
}

async function syncSeedPostsJson() {
  try {
    const raw = JSON.parse(await readFile(SEED_POSTS_PATH, 'utf8'));
    if (!Array.isArray(raw)) return;
    const bySlug = new Map(raw.map((item) => [item.slug, item]));
    for (const post of BLOG_POSTS) {
      bySlug.set(post.slug, {
        slug: post.slug,
        title: post.title,
        excerpt: post.deck,
        seoTitle: post.title,
        seoDescription: post.deck,
        bodyMarkdown: `${post.title}\n\n${post.deck}\n\n${stripHtml(post.bodyHtml)}`,
        status: 'published',
        publishedAt: post.dateIso,
        authorName: 'Lalia Journal',
        kicker: 'Comparison',
        readingTimeMinutes: post.readMinutes,
        artworkMode: 'studio_card',
        artworkStatus: 'approved',
        ctaLabel: 'Try Lalia free',
        ctaUrl: '/v2/signup',
        sourceTopic: post.title,
      });
    }
    await writeFile(SEED_POSTS_PATH, JSON.stringify([...bySlug.values()], null, 2) + '\n', 'utf8');
  } catch (err) {
    console.warn('build-seo-pages: could not sync marketingSeedPosts.json:', err.message);
  }
}

async function patchLegacy30PlusInExistingArticles() {
  const slugs = [
    'why-phrase-level-commits-beat-word-by-word-streaming',
    'designing-bilingual-rooms-where-nobody-waits',
    'interpreter-or-live-ai-translation',
    'meetings-without-translators',
    'multilingual-meetings-made-easy-with-lalia',
  ];
  for (const slug of slugs) {
    const p = path.join(PUBLIC, 'blog', slug, 'index.html');
    try {
      const html = await readFile(p, 'utf8');
      const next = html
        .replace(/30\+\s+languages/gi, '61 languages')
        .replace(/Thirty-plus languages/g, 'Sixty-one languages');
      if (next !== html) await writeFile(p, next, 'utf8');
    } catch {}
  }
}

async function main() {
  for (const page of PILLAR_PAGES) {
    const out = path.join(PUBLIC, page.slug, 'index.html');
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, renderLandingPage(page, { isCorridor: false, locale: 'en' }), 'utf8');
    console.log(`seo-pages: built pillar /${page.slug}`);

    for (const locale of LOCALIZED_PILLAR_LOCALES) {
      const locOut = path.join(PUBLIC, locale, page.slug, 'index.html');
      await mkdir(path.dirname(locOut), { recursive: true });
      await writeFile(
        locOut,
        renderLandingPage(getLocalizedPillarPage(page, locale), { isCorridor: false, locale }),
        'utf8'
      );
    }
    console.log(`seo-pages: built ${LOCALIZED_PILLAR_LOCALES.length} localized pillars for /${page.slug}`);
  }

  for (const page of CORRIDOR_PAGES) {
    const out = path.join(PUBLIC, 'translate', page.slug, 'index.html');
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, renderLandingPage(page, { isCorridor: true }), 'utf8');
    console.log(`seo-pages: built corridor /translate/${page.slug}`);
  }

  for (const post of BLOG_POSTS) {
    const out = path.join(PUBLIC, 'blog', post.slug, 'index.html');
    await mkdir(path.dirname(out), { recursive: true });
    await writeFile(out, renderBlogArticleHtml(post), 'utf8');
    console.log(`seo-pages: built blog /blog/${post.slug}`);
  }

  await syncBlogIndex();
  await syncLanguagesCorridorLinks();
  await patchLegacy30PlusInExistingArticles();
  await syncSeedPostsJson();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
