import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { PREFIXED_LOCALES, PILLAR_SLUGS, CORRIDOR_SLUGS, BLOG_SLUGS } from './config.mjs';
import { CORRIDOR_PAGES } from './seo-corridors-data.mjs';
import { BLOG_POSTS } from './seo-blog-data.mjs';
import { INDEXNOW_KEY } from './indexnow-ping.mjs';
import { stringsFor } from './strings.mjs';

test('generated homepages retain their translated visible hero description', async () => {
  for (const locale of PREFIXED_LOCALES) {
    const html = await readFile(new URL(`../../public/${locale}/index.html`, import.meta.url), 'utf8');
    const paragraph = html.match(/<p class="hero-description">([\s\S]*?)<\/p>/)?.[1];
    assert.ok(paragraph, `${locale}: visible hero paragraph exists`);
    assert.equal(
      paragraph
        .replace(/&#39;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&gt;/g, '>')
        .replace(/&lt;/g, '<')
        .replace(/&amp;/g, '&'),
      stringsFor(locale).heroDesc,
      `${locale}: visible copy is translated`
    );
  }
});

test('marketing pages have a single canonical link, 61 languages, Notetaker showcase, and homepage JSON-LD', async () => {
  const enHome = await readFile(new URL('../../public/studio-home.html', import.meta.url), 'utf8');
  assert.equal((enHome.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, 'en home has exactly 1 canonical');
  assert.ok(!enHome.includes('30+'), 'en home has no outdated 30+ language count');
  assert.ok(enHome.includes('61 languages'), 'en home highlights 61 languages');
  assert.ok(enHome.includes('id="notetaker"'), 'en home includes External AI Notetaker spotlight');
  assert.ok(enHome.includes('name="apple-itunes-app" content="app-id=6831799604"'), 'en home includes iOS Smart App Banner');
  assert.ok(enHome.includes('https://apps.apple.com/us/app/lalia-live/id6831799604'), 'en home includes live App Store link');

  const ldMatch = enHome.match(/<!-- mkt-jsonld-begin -->\s*<script type="application\/ld\+json">([\s\S]*?)<\/script>\s*<!-- mkt-jsonld-end -->/);
  assert.ok(ldMatch, 'en home includes JSON-LD structured data');
  const parsed = JSON.parse(ldMatch[1]);
  const types = (parsed['@graph'] || []).map((n) => n['@type']);
  assert.ok(types.includes('SoftwareApplication'), 'JSON-LD includes SoftwareApplication');
  assert.ok(types.includes('FAQPage'), 'JSON-LD includes FAQPage');
});

test('Phase 1 & Phase 2 pillars, 12 corridors, 7 generated blog posts, /languages links, and IndexNow key build cleanly', async () => {
  const sitemap = await readFile(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
  const blogIndex = await readFile(new URL('../../public/blog/index.html', import.meta.url), 'utf8');
  const languagesHtml = await readFile(new URL('../../public/languages/index.html', import.meta.url), 'utf8');
  const indexNowTxt = (await readFile(new URL(`../../public/${INDEXNOW_KEY}.txt`, import.meta.url), 'utf8')).trim();

  assert.equal(indexNowTxt, INDEXNOW_KEY, 'IndexNow key verification file matches ping script constant');
  assert.equal(CORRIDOR_SLUGS.length, 12, '12 corridor slugs configured');
  assert.equal(CORRIDOR_PAGES.length, 12, '12 corridor pages defined');
  assert.equal(BLOG_POSTS.length, 7, '7 Phase 1+2 search-intent blog guides defined');

  for (const slug of PILLAR_SLUGS) {
    const html = await readFile(new URL(`../../public/${slug}/index.html`, import.meta.url), 'utf8');
    assert.equal((html.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, `pillar ${slug} has 1 canonical`);
    assert.ok(html.includes('BreadcrumbList'), `pillar ${slug} has BreadcrumbList JSON-LD`);
    assert.ok(html.includes('FAQPage'), `pillar ${slug} has FAQPage JSON-LD`);
    assert.ok(sitemap.includes(`<loc>https://lalia.cloud/${slug}</loc>`), `sitemap includes /${slug}`);

    const esHtml = await readFile(new URL(`../../public/es/${slug}/index.html`, import.meta.url), 'utf8');
    assert.ok(esHtml.includes('noindex,follow'), `es/${slug} is noindex until translated`);
  }

  for (const corridor of CORRIDOR_PAGES) {
    assert.ok(CORRIDOR_SLUGS.includes(corridor.slug), `CORRIDOR_SLUGS includes ${corridor.slug}`);
    const html = await readFile(new URL(`../../public/translate/${corridor.slug}/index.html`, import.meta.url), 'utf8');
    assert.equal((html.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, `corridor ${corridor.slug} has 1 canonical`);
    if (corridor.audioSample) {
      assert.ok(html.includes(`data-audio-sample="${corridor.audioSample.src}"`), `corridor ${corridor.slug} embeds audio sample`);
      await access(new URL(`../../public${corridor.audioSample.src}`, import.meta.url));
    } else {
      assert.ok(!html.includes('data-audio-sample='), `corridor ${corridor.slug} omits non-existent audio sample`);
    }
    assert.ok(html.includes('FAQPage'), `corridor ${corridor.slug} has FAQPage JSON-LD`);
    assert.ok(sitemap.includes(`<loc>https://lalia.cloud/translate/${corridor.slug}</loc>`), `sitemap includes /translate/${corridor.slug}`);
    assert.ok(languagesHtml.includes(`href="/translate/${corridor.slug}"`), `/languages links to /translate/${corridor.slug}`);
  }

  for (const post of BLOG_POSTS) {
    assert.ok(BLOG_SLUGS.includes(post.slug), `BLOG_SLUGS includes ${post.slug}`);
    const html = await readFile(new URL(`../../public/blog/${post.slug}/index.html`, import.meta.url), 'utf8');
    assert.equal((html.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, `blog ${post.slug} has 1 canonical`);
    assert.ok(html.includes('BlogPosting'), `blog ${post.slug} has BlogPosting JSON-LD`);
    assert.ok(html.includes('FAQPage'), `blog ${post.slug} has FAQPage JSON-LD`);
    assert.ok(!html.includes('**'), `blog ${post.slug} has no raw markdown bold markers`);
    assert.ok(blogIndex.includes(`/blog/${post.slug}`), `blog index links to /blog/${post.slug}`);
    assert.ok(sitemap.includes(`<loc>https://lalia.cloud/blog/${post.slug}</loc>`), `sitemap includes /blog/${post.slug}`);
  }
});
