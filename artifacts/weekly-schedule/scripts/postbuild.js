/*
 * Runs after `expo export --platform web` (see "build" in package.json).
 *
 *  1. Patches dist/index.html: lang="fa" dir="rtl", viewport-fit=cover, manifest,
 *     iOS home-screen metadata, icons, Persian <noscript>, service-worker registration.
 *  2. Writes dist/sw.js from scripts/sw.template.js with a precache list of every
 *     file in dist (shell, JS bundle, fonts, icons). Nothing else is ever cached.
 *  3. Rewrites dist/manifest.json when the app is hosted under a sub-path.
 *
 * Hosting under a sub-path (for example GitHub Pages project sites):
 *   set BASE_PATH=/name/ here AND experiments.baseUrl in app.json to "/name".
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

let BASE = process.env.BASE_PATH || '/';
if (!BASE.startsWith('/')) BASE = '/' + BASE;
if (!BASE.endsWith('/')) BASE += '/';

const THEME = '#243B64';
const SURFACE = '#F7F8FC';

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found. Run "npm run build" (it runs the export first).');
  process.exit(1);
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

/* ---------- 1. index.html ---------- */
const indexPath = path.join(DIST, 'index.html');
let html = fs.readFileSync(indexPath, 'utf8');

html = html.replace(/<html[^>]*>/i, '<html lang="fa" dir="rtl">');

// remove anything we are about to add, so re-running is safe
const strip = [
  /<link[^>]+rel=["'](?:shortcut )?icon["'][^>]*>\s*/gi,
  /<link[^>]+rel=["']manifest["'][^>]*>\s*/gi,
  /<link[^>]+rel=["']apple-touch-icon["'][^>]*>\s*/gi,
  /<meta[^>]+name=["']viewport["'][^>]*>\s*/gi,
  /<meta[^>]+name=["']theme-color["'][^>]*>\s*/gi,
  /<meta[^>]+name=["'](?:apple-)?mobile-web-app-[^"']*["'][^>]*>\s*/gi,
  /<style id="app-shell">[\s\S]*?<\/style>\s*/gi,
  /<title>[\s\S]*?<\/title>\s*/gi,
  /<script id="sw-register">[\s\S]*?<\/script>\s*/gi,
];
for (const re of strip) html = html.replace(re, '');

const head = `
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <title>برنامه هفتگی</title>
    <meta name="theme-color" content="${THEME}" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <meta name="mobile-web-app-capable" content="yes" />
    <meta name="apple-mobile-web-app-status-bar-style" content="default" />
    <meta name="apple-mobile-web-app-title" content="هفته" />
    <link rel="manifest" href="${BASE}manifest.json" />
    <link rel="apple-touch-icon" sizes="180x180" href="${BASE}apple-touch-icon.png" />
    <link rel="icon" type="image/png" sizes="192x192" href="${BASE}icons/icon-192.png" />
    <style id="app-shell">html,body{background:${SURFACE};margin:0}</style>
  `;
html = html.replace(/<\/head>/i, head + '</head>');

html = html.replace(
  /<noscript>[\s\S]*?<\/noscript>/i,
  '<noscript>برای استفاده از برنامه باید جاوااسکریپت فعال باشد.</noscript>',
);

const register = `<script id="sw-register">if('serviceWorker' in navigator){window.addEventListener('load',function(){navigator.serviceWorker.register('${BASE}sw.js',{scope:'${BASE}'}).catch(function(){});});}</script>`;
html = html.replace(/<\/body>/i, register + '</body>');

fs.writeFileSync(indexPath, html);

/* ---------- 3. manifest for sub-path hosting ---------- */
const manifestPath = path.join(DIST, 'manifest.json');
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  manifest.start_url = BASE;
  manifest.scope = BASE;
  manifest.icons = manifest.icons.map((icon) => ({
    ...icon,
    src: BASE + icon.src.replace(/^\/+/, ''),
  }));
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
}

/* ---------- 2. service worker ---------- */
const SKIP = new Set(['sw.js', '_headers', '_redirects', '.DS_Store']);
const files = walk(DIST)
  .map((f) => path.relative(DIST, f).split(path.sep).join('/'))
  .filter((rel) => !SKIP.has(rel) && !rel.endsWith('.map'))
  .sort();

const hash = crypto.createHash('sha256');
for (const rel of files) {
  hash.update(rel);
  hash.update(fs.readFileSync(path.join(DIST, rel)));
}
const version = hash.digest('hex').slice(0, 12);

const urls = [BASE, ...files.map((rel) => BASE + encodeURI(rel))];
const template = fs.readFileSync(path.join(__dirname, 'sw.template.js'), 'utf8');
const sw = template
  .replace('__VERSION__', () => version)
  .replace('__BASE__', () => BASE)
  .replace('__PRECACHE__', () => JSON.stringify(urls, null, 2));
fs.writeFileSync(path.join(DIST, 'sw.js'), sw);

const missing = ['manifest.json', 'apple-touch-icon.png', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'].filter(
  (rel) => !files.includes(rel),
);
if (missing.length) {
  console.error('Missing from dist: ' + missing.join(', ') + ' (check the public/ folder).');
  process.exit(1);
}

console.log(`postbuild: ${urls.length} files precached, cache version ${version}, base "${BASE}"`);
