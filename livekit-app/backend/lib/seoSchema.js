const { readFile } = require('node:fs/promises');
const path = require('node:path');
const { createSeoSchemaHost, injectSeoSchema, seoPagePath } = require('@rhule/ops-sdk');

const schemaHost = createSeoSchemaHost('lalia', path.join(__dirname, '../uploads/.seo-schema.json'));
const staticRoot = () => path.resolve(process.env.MARKETING_STATIC_ROOT || path.join(__dirname, '../../frontend'));

async function serveSeoHtml(req, res, next, file, fallbackPaths = []) {
  let schema = schemaHost.get(req.path);
  for (const candidate of fallbackPaths) {
    if (schema) break;
    schema = schemaHost.get(candidate);
  }
  if (!schema) {
    return res.sendFile(file, { cacheControl: false }, error => {
      if (error?.status === 404) res.sendStatus(404);
      else if (error) next(error);
    });
  }
  try {
    const html = await readFile(file, 'utf8');
    return res.type('html').send(injectSeoSchema(html, schema));
  } catch (error) {
    if (error.code === 'ENOENT') return res.sendStatus(404);
    return next(error);
  }
}

const BARE_LOCALE_ROOT_RE = /^\/(?:de|es|fr|ja|pt|zh-CN)$/;

function serveStaticMarketingPage(req, res, next) {
  let target;
  try { target = seoPagePath('lalia', req.path); }
  catch { return next(); }
  // Bare locale roots (/es -> /es/) use trailing slash in canonicals & sitemap;
  // subpages (/languages, /es/languages, /es/blog) canonicalize without trailing slash.
  if (BARE_LOCALE_ROOT_RE.test(req.path)) {
    const queryIndex = req.originalUrl.indexOf('?');
    return res.redirect(301, target + '/' + (queryIndex === -1 ? '' : req.originalUrl.slice(queryIndex)));
  }
  res.set('Cache-Control', 'no-store');
  const norm = target === '/' ? '/' : target.replace(/\/+$/, '');
  const fallbacks = norm === '/' ? ['/'] : [norm, `${norm}/`];
  return serveSeoHtml(req, res, next, path.join(staticRoot(), target, 'index.html'), fallbacks);
}

module.exports = { schemaHost, serveSeoHtml, serveStaticMarketingPage };
