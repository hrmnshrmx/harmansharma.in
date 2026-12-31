// Inlines the "critical" CSS (the rules needed to draw the first screen) into
// every page, so the browser can paint without waiting for the stylesheets.
//
// What it does to each page:
//  1. (first run only) moves the stylesheet links (and inline <style> blocks
//     that came after them) from <head> to just before the first <script> in
//     <body>.
//  2. combines those stylesheets into one file, css/bundles/<hash>.css (pages
//     using the same set share the same file). One file means the full styles
//     arrive and apply in one go, so the page never shows a half-styled state.
//     Content above that point is painted straight away with the inlined CSS;
//     content and scripts after it still wait for the full styles, like before.
//     The original file list is kept in the link's data-sources attribute.
//  3. opens the page in Chromium at several phone/tablet/desktop sizes, finds
//     every CSS rule that applies to something on the first screen, and writes
//     them (minified) into <style id="critical-css"> in <head>.
//
// Run it again after changing CSS or the top of any page:
//   npm i --no-save purgecss@6 csso@5 && node tools/critical-css.mjs
// (Playwright + Chromium must be available, as they are in Claude Code sessions.)
import http from 'http';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';
import { minify } from 'csso';
import { PurgeCSS } from 'purgecss';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PAGES = [
  'index.html', 'about/index.html', 'apps/index.html', 'blog/index.html',
  'blog/shopify-wishlist-without-paid-app/index.html',
  'blog/replace-excel-with-a-web-app/index.html',
  'blog/laravel-app-takeover/index.html',
  'blog/woocommerce-checkout-failing/index.html',
  'blog/custom-web-app-cost-india/index.html',
  'blog/shopify-subscription-store-changing-products/index.html',
  'blog/harnavcrafts-crochet-store/index.html',
  'blog/website-traffic-but-no-enquiries/index.html',
  'blog/ai-search-website-ready-india/index.html',
  'blog/ai-features-that-bring-enquiries/index.html',
  'blog/how-to-hire-web-developer-india/index.html',
  'blog/local-seo-for-small-business-india/index.html',
  'blog/how-to-get-google-reviews-india/index.html',
  'blog/how-to-hire-senior-web-developer-india/index.html',
  'blog/freelance-web-developer-vs-agency-india/index.html',
  'blog/pre-launch-website-checklist/index.html',
  'blog/what-you-get-in-12000-website/index.html',
  'blog/website-redesign-vs-fix/index.html',
  'blog/slow-woocommerce-store-fix-cost/index.html',
  'blog/how-i-built-my-contact-form-without-a-backend/index.html',
  'blog/why-i-built-harmansharma-in/index.html',
  'blog/live-photo-frame-preview-woocommerce-html2canvas/index.html', 'blog/website-cost-in-india/index.html',
  'blog/woocommerce-shiprocket-integration/index.html',
  'blog/woocommerce-whatsapp-notifications/index.html',
  'blog/replaced-botpress-with-own-ai-chatbot/index.html', 'blog/wordpress-vs-shopify-vs-custom-code/index.html', 'blog/start-online-store-india/index.html', 'blog/instagram-vs-website/index.html', 'blog/website-mistakes-losing-customers/index.html', 'blog/website-maintenance-cost-india/index.html', 'blog/why-wordpress-website-slow/index.html', 'blog/ai-website-builder-vs-web-developer/index.html', 'blog/hire-shopify-developer-custom-features/index.html', 'blog/wordpress-website-redesign-signs/index.html', 'blog/common-wordpress-problems-fixed/index.html', 'blog/woocommerce-customization-features/index.html', 'blog/custom-api-integrations-guide/index.html', 'blog/developer-vs-wordpress-plugin/index.html',
  'blog/wordpress-site-hacked-fix/index.html',
  'blog/move-store-to-shopify/index.html',
  'blog/developer-disappeared-website-access/index.html',
  'blog/wordpress-php-upgrade-broke-site/index.html',
  'blog/traffic-dropped-after-new-website/index.html',
  'blog/wordpress-contact-form-not-sending-emails/index.html',
  'blog/booking-website-cost-india/index.html',
  'blog/business-email-going-to-spam/index.html',
  'blog/cloudflare-error-521-522-fix/index.html',
  'blog/community-website-cost/index.html',
  'blog/connect-website-to-hubspot/index.html',
  'blog/domain-expired-website-down/index.html',
  'blog/finish-half-built-website/index.html',
  'blog/fix-ai-built-app/index.html',
  'blog/locked-out-of-wordpress-admin/index.html',
  'blog/move-wordpress-site-new-host/index.html',
  'blog/online-course-website-cost-india/index.html',
  'blog/product-customiser-cost/index.html',
  'blog/property-listing-website-cost-india/index.html',
  'blog/reduce-cod-returns-woocommerce/index.html',
  'blog/shopify-store-slow-fix/index.html',
  'blog/shopify-wholesale-prices-b2b/index.html',
  'contact/index.html',
  'creations/index.html', 'faq/index.html', 'lab/index.html', 'lab/2/index.html', 'lab/3/index.html',
  'privacy-policy/index.html', 'free-website-check/index.html', 'services/index.html', 'terms-conditions/index.html',
  'web-developer-mohali/index.html',
  'web-developer-punjab/index.html', 'web-developer-india/index.html',
];
const VIEWPORTS = [[360, 740], [390, 844], [412, 915], [768, 1024], [1024, 768], [1366, 768], [1536, 864], [1920, 1080]];
// Icon font CSS keeps loading in the background as before (icons fill in when it arrives).
const SKIP_SHEETS = /font-awesome/;
// Classes that scripts add later but that first-screen rules depend on (e.g. in :not()).
const ALWAYS_KEEP = ['hs-intro'];

const START = '<!-- STYLESHEETS:START (generated by tools/critical-css.mjs) -->';
const END = '<!-- STYLESHEETS:END -->';
const CRIT_RE = /<style id="critical-css">[\s\S]*?<\/style>\n?/;

// ---------- 1. move stylesheets out of <head> (first run only) ----------
function moveStylesheets(html) {
  if (html.includes('<!-- STYLESHEETS:START')) return html;
  const headEnd = html.indexOf('</head>');
  const head = html.slice(0, headEnd);
  const itemRe = /[ \t]*(?:<noscript><link rel="stylesheet"[^>]*><\/noscript>|<link\b[^>]*(?:rel="stylesheet"|as="style")[^>]*>|<style\b(?![^>]*id="site-fonts")[^>]*>[\s\S]*?<\/style>)[ \t]*\n?/g;
  const items = [];
  let first = -1;
  const newHead = head.replace(itemRe, (m, off) => {
    const isLink = /<link/.test(m) && !/^\s*<style/.test(m);
    if (first < 0 && !isLink) return m; // inline styles before the first stylesheet stay put
    if (first < 0) first = off;
    items.push(m.trim().replace(/^<style(?![^>]*data-moved)/, '<style data-moved'));
    return '';
  });
  if (!items.length) return html;
  const marker = '<!--CRITICAL-CSS-->';
  const headOut = newHead.slice(0, first) + marker + newHead.slice(first);
  let body = html.slice(headEnd);
  // first executable <script> in the body (JSON-LD data blocks don't count)
  const m = /[ \t]*<script(?![^>]*application\/ld\+json)[^>]*>/.exec(body.slice(body.indexOf('<body')));
  const at = body.indexOf('<body') + m.index;
  body = body.slice(0, at) + START + '\n' + items.join('\n') + '\n' + END + '\n' + body.slice(at);
  return (headOut + body).replace(marker, '<style id="critical-css"></style>\n');
}

// ---------- 2. combine the moved stylesheets into one file ----------
const BUNDLE_DIR = path.join(root, 'css', 'bundles');
const usedBundles = new Set();
function bundleStylesheets(html) {
  const a = html.indexOf('<!-- STYLESHEETS:START'), b = html.indexOf(END);
  if (a < 0) return html;
  const block = html.slice(a, b);
  const sources = [], keepFirst = [], inline = [];
  const add = (href) => { if (!sources.includes(href)) sources.push(href); };
  const tagRe = /<noscript>[\s\S]*?<\/noscript>|<link\b[^>]*>|<style\b[^>]*>[\s\S]*?<\/style>/g;
  for (const [t] of block.matchAll(tagRe)) {
    if (t.startsWith('<style')) { inline.push(t); continue; }
    const href = (/href="([^"]+)"/.exec(t) || [])[1];
    if (t.startsWith('<noscript>')) { if (href && SKIP_SHEETS.test(href)) keepFirst.push(t); continue; }
    if (!href) continue;
    if (SKIP_SHEETS.test(href)) { keepFirst.push(t); continue; }
    const src = (/data-sources="([^"]+)"/.exec(t) || [])[1];
    if (src) src.split(' ').forEach(add);
    else if (/rel="stylesheet"|as="style"/.test(t)) add(href);
  }
  if (!sources.length) return html;
  // concatenate, with url(...) made absolute (the bundle lives in another folder)
  const css = '@charset "UTF-8";\n' + sources.map((href) => {
    const p = href.split('?')[0].replace(/^\/?/, '/');
    const text = fs.readFileSync(path.join(root, p), 'utf8').replace(/@charset "[^"]*";/gi, '')
      .replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) =>
        /^(data:|https?:|\/|#)/.test(u) ? m : 'url("' + new URL(u, 'http://x' + p).pathname + '")');
    return '/* ' + p + ' */\n' + minify(text, { restructure: false }).css;
  }).join('\n');
  const hash = crypto.createHash('md5').update(css).digest('hex').slice(0, 10);
  fs.mkdirSync(BUNDLE_DIR, { recursive: true });
  fs.writeFileSync(path.join(BUNDLE_DIR, hash + '.css'), css);
  usedBundles.add(hash + '.css');
  const bundleHref = '/css/bundles/' + hash + '.css';
  const newBlock = START + '\n' + keepFirst.join('\n') + (keepFirst.length ? '\n' : '') +
    `<link rel="stylesheet" href="${bundleHref}" data-sources="${sources.join(' ')}">\n` +
    inline.join('\n') + (inline.length ? '\n' : '');
  html = html.slice(0, a) + newBlock + html.slice(b);
  // (no <link rel="preload"> for it in <head>: it would compete with the hero image
  // and fonts at top priority; the browser finds this link early enough by itself)
  return html.replace(/<link rel="preload" href="\/css\/bundles\/[^"]+" as="style" data-bundle>\n?/, '');
}

// ---------- tiny static server ----------
function serve() {
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.woff': 'font/woff', '.ico': 'image/x-icon' };
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(req.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise((r) => srv.listen(0, () => r(srv)));
}

// ---------- 3. find what is on the first screen (runs inside the page) ----------
// Returns the tag names, classes, ids and attributes of every element that starts
// on the first screen. Children of hidden (display:none) elements are skipped; the
// hidden element itself still counts, so the rule that hides it is kept.
function collect({ vh }) {
  const tokens = new Set(['html', 'body', '*', ':root']);
  const shown = (el) => el.getClientRects().length > 0;
  for (const el of document.querySelectorAll('*')) {
    const p = el.parentElement;
    if (p && p !== document.documentElement && !shown(p)) continue;
    if (el.getBoundingClientRect().top >= vh) continue;
    tokens.add(el.localName);
    if (el.id) tokens.add(el.id);
    for (const c of el.classList) tokens.add(c);
    for (const a of el.attributes) { tokens.add(a.name); a.value.split(/\s+/).forEach((v) => v && tokens.add(v)); }
  }
  return [...tokens];
}

// The page's own stylesheets, in cascade order (each file once).
function sheetList() {
  const seen = new Set(), out = [];
  const moved = [...document.querySelectorAll('style[data-moved]')];
  for (const sh of document.styleSheets) {
    const n = sh.ownerNode;
    if (!n || n.id === 'critical-css' || n.id === 'site-fonts') continue;
    if (n.tagName === 'STYLE') { if (moved.includes(n)) out.push({ inline: n.textContent }); continue; }
    const href = sh.href.split('#')[0];
    if (seen.has(href)) continue; // the <noscript> copy of the same file
    seen.add(href);
    out.push({ href });
  }
  return out;
}

// Keep only the rules whose selectors use what is on the first screen (taken
// verbatim from the source files, so nothing is rewritten by the browser).
async function criticalFor(sheets, tokens) {
  const parts = [];
  for (const sh of sheets) {
    if (sh.href && SKIP_SHEETS.test(sh.href)) continue;
    let css, urlBase;
    if (sh.href) {
      const u = new URL(sh.href);
      css = fs.readFileSync(path.join(root, decodeURIComponent(u.pathname)), 'utf8');
      urlBase = u.pathname;
    } else { css = sh.inline; urlBase = '/'; }
    // url(...) paths become absolute, because the CSS now lives inside each page
    css = css.replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (m, q, u) =>
      /^(data:|https?:|\/|#)/.test(u) ? m : 'url("' + new URL(u, 'http://x' + urlBase).pathname + '")');
    const [res] = await new PurgeCSS().purge({
      content: [{ raw: tokens.join(' '), extension: 'txt' }],
      css: [{ raw: css }],
      defaultExtractor: (c) => c.split(/\s+/),
      keyframes: true,
      fontFace: true,
      variables: false,
    });
    parts.push(res.css);
  }
  return minify(parts.join('\n'), { restructure: false }).css;
}

// ---------- main ----------
const srv = await serve();
const base = `http://localhost:${srv.address().port}/`;
const browser = await chromium.launch();
for (const page of PAGES) {
  const file = path.join(root, page);
  let html = bundleStylesheets(moveStylesheets(fs.readFileSync(file, 'utf8')));
  if (!CRIT_RE.test(html)) { console.log('skip (no stylesheets):', page); continue; }
  const measureHtml = html.replace(CRIT_RE, '');
  const url = base + page.replace(/index\.html$/, '');
  const tokens = new Set();
  let sheets = [];
  for (const [w, h] of VIEWPORTS) {
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, javaScriptEnabled: false });
    const tab = await ctx.newPage();
    await tab.route('**/*', (r) => {
      const u = r.request().url();
      if (!u.startsWith(base)) return r.abort();
      if (u.split('?')[0] === url) return r.fulfill({ body: measureHtml, contentType: 'text/html' });
      return r.continue();
    });
    await tab.goto(url, { waitUntil: 'load' });
    (await tab.evaluate(collect, { vh: h })).forEach((t) => tokens.add(t));
    sheets = await tab.evaluate(sheetList);
    await ctx.close();
  }
  ALWAYS_KEEP.forEach((t) => tokens.add(t));
  const css = await criticalFor(sheets, [...tokens]);
  html = html.replace(CRIT_RE, `<style id="critical-css">${css}</style>\n`);
  fs.writeFileSync(file, html);
  console.log(page, (css.length / 1024).toFixed(1) + ' KB critical CSS');
}
await browser.close();
srv.close();
// remove combined files no page uses any more
for (const f of fs.existsSync(BUNDLE_DIR) ? fs.readdirSync(BUNDLE_DIR) : []) {
  if (!usedBundles.has(f)) fs.unlinkSync(path.join(BUNDLE_DIR, f));
}
