import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PREFIXED_LOCALES, PILLAR_SLUGS, CORRIDOR_SLUGS, BLOG_SLUGS } from './config.mjs';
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

  const ldMatch = enHome.match(/<!-- mkt-jsonld-begin -->\s*<script type="application\/ld\+json">([\s\S]*?)<\/script>\s*<!-- mkt-jsonld-end -->/);
  assert.ok(ldMatch, 'en home includes JSON-LD structured data');
  const parsed = JSON.parse(ldMatch[1]);
  const types = (parsed['@graph'] || []).map((n) => n['@type']);
  assert.ok(types.includes('SoftwareApplication'), 'JSON-LD includes SoftwareApplication');
  assert.ok(types.includes('FAQPage'), 'JSON-LD includes FAQPage');
});

test('Phase 1 pillars, corridors, and comparison blog posts build cleanly and register in sitemap.xml', async () => {
  const sitemap = await readFile(new URL('../../public/sitemap.xml', import.meta.url), 'utf8');
  const blogIndex = await readFile(new URL('../../public/blog/index.html', import.meta.url), 'utf8');

  for (const slug of PILLAR_SLUGS) {
    const html = await readFile(new URL(`../../public/${slug}/index.html`, import.meta.url), 'utf8');
    assert.equal((html.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, `pillar ${slug} has 1 canonical`);
    assert.ok(html.includes('BreadcrumbList'), `pillar ${slug} has BreadcrumbList JSON-LD`);
    assert.ok(html.includes('FAQPage'), `pillar ${slug} has FAQPage JSON-LD`);
    assert.ok(sitemap.includes(`<loc>https://lalia.cloud/${slug}</loc>`), `sitemap includes /${slug}`);

    const esHtml = await readFile(new URL(`../../public/es/${slug}/index.html`, import.meta.url), 'utf8');
    assert.ok(esHtml.includes('noindex,follow'), `es/${slug} is noindex until translated`);
  }

  for (const slug of CORRIDOR_SLUGS) {
    const html = await readFile(new URL(`../../public/translate/${slug}/index.html`, import.meta.url), 'utf8');
    assert.equal((html.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, `corridor ${slug} has 1 canonical`);
    assert.ok(html.includes('data-audio-sample='), `corridor ${slug} has interactive neural audio sample`);
    assert.ok(html.includes('FAQPage'), `corridor ${slug} has FAQPage JSON-LD`);
    assert.ok(sitemap.includes(`<loc>https://lalia.cloud/translate/${slug}</loc>`), `sitemap includes /translate/${slug}`);
  }

  for (const slug of ['zoom-translated-captions-vs-live-voice-translation', 'best-multilingual-ai-meeting-notetakers']) {
    assert.ok(BLOG_SLUGS.includes(slug), `BLOG_SLUGS includes ${slug}`);
    const html = await readFile(new URL(`../../public/blog/${slug}/index.html`, import.meta.url), 'utf8');
    assert.equal((html.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, `blog ${slug} has 1 canonical`);
    assert.ok(html.includes('BlogPosting'), `blog ${slug} has BlogPosting JSON-LD`);
    assert.ok(blogIndex.includes(`/blog/${slug}`), `blog index links to /blog/${slug}`);
    assert.ok(sitemap.includes(`<loc>https://lalia.cloud/blog/${slug}</loc>`), `sitemap includes /blog/${slug}`);
  }
});
