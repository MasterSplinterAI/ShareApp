#!/usr/bin/env node
/**
 * Submits all lalia.cloud URLs from public/sitemap.xml to IndexNow
 * (feeds Bing, ChatGPT Search, Yandex, Naver, Seznam).
 *
 * Flags:
 *   --dry-run  Print payload summary without calling api.indexnow.org
 *   --soft     Log warnings and exit 0 on network/HTTP failures (safe for deploy hooks)
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const HOST = 'lalia.cloud';
export const INDEXNOW_KEY = '7f4c9a2e8b1d4065a3e7c2f9184d6b05';
export const KEY_LOCATION = `https://${HOST}/${INDEXNOW_KEY}.txt`;
export const ENDPOINT = 'https://api.indexnow.org/indexnow';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SITEMAP_PATH = path.resolve(__dirname, '../../public/sitemap.xml');

async function main() {
  const args = new Set(process.argv.slice(2));
  const dryRun = args.has('--dry-run');
  const soft = args.has('--soft');

  const xml = await readFile(SITEMAP_PATH, 'utf8');
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].trim())
    .filter((u) => u.startsWith(`https://${HOST}/`));

  if (urlList.length === 0) {
    console.warn('indexnow-ping: no URLs found in public/sitemap.xml');
    process.exit(soft ? 0 : 1);
  }

  const payload = {
    host: HOST,
    key: INDEXNOW_KEY,
    keyLocation: KEY_LOCATION,
    urlList,
  };

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          dryRun: true,
          endpoint: ENDPOINT,
          host: HOST,
          keyLocation: KEY_LOCATION,
          urlCount: urlList.length,
          sampleUrls: urlList.slice(0, 5),
        },
        null,
        2
      )
    );
    return;
  }

  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const text = await res.text().catch(() => '');
    if (res.status === 200 || res.status === 202) {
      console.log(`indexnow-ping: submitted ${urlList.length} URLs -> HTTP ${res.status}`);
      return;
    }
    const msg = `indexnow-ping: unexpected HTTP ${res.status}${text ? `: ${text.slice(0, 200)}` : ''}`;
    if (soft) {
      console.warn(msg);
      return;
    }
    console.error(msg);
    process.exit(1);
  } catch (err) {
    const msg = `indexnow-ping: request failed (${err.message})`;
    if (soft) {
      console.warn(msg);
      return;
    }
    console.error(msg);
    process.exit(1);
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(err);
    process.exit(process.argv.includes('--soft') ? 0 : 1);
  });
}
