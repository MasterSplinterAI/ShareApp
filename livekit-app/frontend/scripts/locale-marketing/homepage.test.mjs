import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PREFIXED_LOCALES } from './config.mjs';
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

  for (const rel of ['../../public/blog/index.html', '../../public/languages/index.html', '../../public/es/index.html', '../../public/es/languages/index.html']) {
    const pageHtml = await readFile(new URL(rel, import.meta.url), 'utf8');
    assert.equal((pageHtml.match(/<link\s+rel=["']canonical["']/gi) || []).length, 1, `${rel} has exactly 1 canonical`);
  }
});
