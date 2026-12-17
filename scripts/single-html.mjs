/**
 * Packs the production build into ONE self-contained HTML file for demos.
 *
 *   npm run build:single            → ../Sentinel-AI-Demo/Sentinel-AI.html
 *   node scripts/single-html.mjs <out.html>
 *
 * How it works (the file is meant to be double-clicked, so it runs from file://):
 *  - Every JS chunk becomes a data: URL in an import map; relative chunk imports are
 *    rewritten to bare names so lazy routes still load on demand.
 *  - Styles are inlined. Data, images, logos and the knowledge base are embedded and
 *    served by small shims (fetch, img/iframe src, href, background-image).
 *  - window.__SN_SINGLE__ switches the router to hash URLs (see app.config.ts).
 * Fonts and icons still come from Google Fonts, so the demo machine needs internet for them.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist/sentinel-ai/browser');
const out = path.resolve(process.argv[2] ?? path.join(root, '..', 'Sentinel-AI-Demo', 'Sentinel-AI.html'));

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('No build found. Run `npx ng build` first.');
  process.exit(1);
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]));
const rel = (f) => path.relative(dist, f).split(path.sep).join('/');
const b64 = (buf) => Buffer.from(buf).toString('base64');
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp' };

const files = walk(dist);
let html = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');

// 1. JavaScript → import map of data: URLs with bare chunk names.
const CHUNK_REF = /(["'])\.\/((?:chunk|main|polyfills)-[A-Za-z0-9]+)\.js\1/g;
const imports = {};
let jsBytes = 0;
for (const f of files.filter((f) => f.endsWith('.js'))) {
  const name = path.basename(f, '.js');
  const src = fs.readFileSync(f, 'utf8').replace(CHUNK_REF, '$1$2$1').replace(/\n\/\/# sourceMappingURL=.*$/m, '');
  jsBytes += src.length;
  imports[name] = 'data:text/javascript;base64,' + b64(src);
}
const main = Object.keys(imports).find((k) => k.startsWith('main-'));
const polyfills = Object.keys(imports).find((k) => k.startsWith('polyfills-'));

// 2. Assets: binary as data: URLs, text (json/html) served from memory.
const bin = {};
const text = {};
for (const f of files) {
  const r = rel(f);
  const ext = path.extname(f).toLowerCase();
  if (r === 'index.html' || ext === '.js' || ext === '.css' || ext === '.map') continue;
  if (ext === '.json' || ext === '.html') text[r] = fs.readFileSync(f, 'utf8');
  else if (MIME[ext]) bin[r] = `data:${MIME[ext]};base64,` + b64(fs.readFileSync(f));
}

// 3. Runtime shims, run before the app.
const assetKeys = [...Object.keys(bin), ...Object.keys(text)].sort((a, b) => b.length - a.length);
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
// Matches an asset path at the end of any URL (relative, rooted or file://), e.g. "file:///x/warranty/img/a.jpg".
const reSource = `(?:[^\\s'"()]*?/)?(${assetKeys.map(escRe).join('|')})(?=[?#'")\\s]|$)`;
const safeJson = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
const shim = `
window.__SN_SINGLE__ = true;
(function () {
  var BIN = ${safeJson(bin)};
  var TEXT = ${safeJson(text)};
  var RE = new RegExp(${JSON.stringify(reSource)}, 'g');
  var blobs = {};
  var urlFor = function (k) {
    if (BIN[k]) return BIN[k];
    if (!blobs[k]) blobs[k] = URL.createObjectURL(new Blob([TEXT[k]], { type: /\\.html$/.test(k) ? 'text/html' : 'application/json' }));
    return blobs[k];
  };
  var map = function (v) { return typeof v === 'string' && v.indexOf('data:') !== 0 && v.indexOf('blob:') !== 0 ? v.replace(RE, function (m, k) { return urlFor(k); }) : v; };
  var keyOf = function (v) { RE.lastIndex = 0; var m = RE.exec(String(v)); RE.lastIndex = 0; return m ? m[1] : null; };

  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var u = typeof input === 'string' ? input : input instanceof URL ? input.href : input && input.url;
    var k = u && keyOf(u);
    var local = u && (!/^https?:/.test(u) || u.indexOf(location.origin + '/') === 0);
    if (k && local && TEXT[k] != null) return Promise.resolve(new Response(TEXT[k], { status: 200, headers: { 'Content-Type': /\\.html$/.test(k) ? 'text/html' : 'application/json' } }));
    if (k && local && BIN[k]) return realFetch(BIN[k], init);
    return realFetch(input, init);
  };

  var hook = function (proto, prop) {
    var d = Object.getOwnPropertyDescriptor(proto, prop);
    if (!d || !d.set) return;
    Object.defineProperty(proto, prop, { configurable: true, enumerable: d.enumerable, get: d.get, set: function (v) { d.set.call(this, map(v)); } });
  };
  hook(HTMLImageElement.prototype, 'src');
  hook(HTMLIFrameElement.prototype, 'src');
  hook(HTMLAnchorElement.prototype, 'href');
  hook(HTMLLinkElement.prototype, 'href');

  var setAttr = Element.prototype.setAttribute;
  Element.prototype.setAttribute = function (n, v) {
    var ln = String(n).toLowerCase();
    return setAttr.call(this, n, ln === 'src' || ln === 'href' || ln === 'xlink:href' || ln === 'style' ? map(v) : v);
  };
  var setProp = CSSStyleDeclaration.prototype.setProperty;
  CSSStyleDeclaration.prototype.setProperty = function (p, v, pr) { return setProp.call(this, p, map(v), pr); };
})();`;

// 4. Assemble the page.
const css = files.filter((f) => f.endsWith('.css')).map((f) => fs.readFileSync(f, 'utf8')).join('\n');
html = html
  .replace(/<base href="[^"]*">\s*/, '')
  .replace(/<link rel="modulepreload"[^>]*>\s*/g, '')
  .replace(/<link rel="stylesheet" href="styles-[^"]+\.css"[^>]*>(\s*<noscript>.*?<\/noscript>)?/s, () => `<style>${css}</style>`)
  .replace(/href="(ey-logo(?:-light)?\.svg|favicon\.ico)"/g, (m, k) => (bin[k] ? `href="${bin[k]}"` : m))
  .replace(/<script src="(?:polyfills|main)-[^"]+\.js" type="module"><\/script>\s*/g, '');

const boot = `<script>${shim}</script>
<script type="importmap">${JSON.stringify({ imports })}</script>
<script type="module">${polyfills ? `import "${polyfills}";` : ''}import "${main}";</script>`;
html = html.replace('</body>', () => boot + '\n</body>');

if (/<script src=|href="styles-/.test(html)) {
  console.error('Packing left an external script or stylesheet behind; the build layout may have changed.');
  process.exit(1);
}

fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, html);
const mb = (n) => (n / 1048576).toFixed(1) + ' MB';
console.log(`Wrote ${out}\n  ${mb(fs.statSync(out).size)} · ${Object.keys(imports).length} JS chunks (${mb(jsBytes)}) · ${Object.keys(bin).length} images · ${Object.keys(text).length} data files`);
