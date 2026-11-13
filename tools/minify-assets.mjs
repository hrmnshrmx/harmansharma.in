// Builds minified copies of the site's own (hand-written) scripts and styles, and points
// every page at them with a fresh ?v= so browsers pick up the new version.
//
//   js/app.js               -> js/app.min.js
//   js/main.js              -> js/main.min.js
//   js/meanmenu.js          -> js/meanmenu.min.js
//   js/imagesloaded-pkgd.js -> js/imagesloaded-pkgd.min.js
//   js/backToTop.js         -> js/backToTop.min.js
//   css/popup.css           -> css/popup.min.css
//
// Always edit the readable file on the left, never the .min one. Then run:
//   npm i --no-save esbuild@0.24.0 && node tools/minify-assets.mjs
//
// Only whitespace, comments and local variable names are shortened. Top-level names
// (anything another script or an onclick="" could use) and the syntax are left as they are.
import { transformSync } from 'esbuild';
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jobs = ['js/app.js', 'js/main.js', 'js/meanmenu.js', 'js/imagesloaded-pkgd.js', 'js/backToTop.js', 'css/popup.css'];

const versions = {};
for (const src of jobs) {
  const ext = path.extname(src);
  const out = src.slice(0, -ext.length) + '.min' + ext;
  const code = fs.readFileSync(path.join(root, src), 'utf8');
  // CSS: whitespace and comments only. Merging rules or dropping "duplicate"
  // declarations would remove fallbacks such as `overflow: hidden; overflow: clip`.
  const opts = ext === '.css'
    ? { loader: 'css', minifyWhitespace: true }
    : { loader: 'js', minify: true, legalComments: 'inline' };
  const min = transformSync(code, opts).code;
  fs.writeFileSync(path.join(root, out), min);
  const v = crypto.createHash('md5').update(min).digest('hex').slice(0, 8);
  versions[src] = { out, v };
  console.log(`${src} ${code.length} B -> ${out} ${min.length} B  (?v=${v})`);
}

// Point every page at the minified files: "/js/app.js?v=old" or "js/app.min.js" -> "/js/app.min.js?v=new".
const pages = [];
(function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name.endsWith('.html')) pages.push(p);
  }
})(root);

let changed = 0;
for (const page of pages) {
  const html = fs.readFileSync(page, 'utf8');
  let next = html;
  for (const [src, { out, v }] of Object.entries(versions)) {
    const ext = path.extname(src);
    const base = src.slice(0, -ext.length).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`(["'(/])(${base})(?:\\.min)?\\${ext}(?:\\?v=[0-9a-f]+)?(?=["')])`, 'g');
    next = next.replace(re, (m, pre) => `${pre}${out}?v=${v}`);
  }
  if (next !== html) { fs.writeFileSync(page, next); changed++; }
}
console.log(`${changed} page(s) updated`);
