// Builds slimmed-down copies of the big shared stylesheets: removes every rule
// that no page or script uses (PurgeCSS), then minifies the result (CSSO).
//
//   css/main.css        -> css/main.purged.min.css
//   css/responsive.css  -> css/responsive.purged.min.css
//   css/animate.min.css -> css/animate.purged.min.css
//
// Run after editing any of those three files, or after adding new HTML/classes:
//   npm i --no-save purgecss@6 csso@5 && node tools/purge-css.mjs
// then update the ?v= query in the pages (the script prints the new values).
import { PurgeCSS } from 'purgecss';
import { minify } from 'csso';
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const jobs = { 'main.css': 'main.purged.min.css', 'responsive.css': 'responsive.purged.min.css', 'animate.min.css': 'animate.purged.min.css' };

const results = await new PurgeCSS().purge({
  content: [root + '/**/*.html', root + '/js/**/*.js', root + '/functions/**/*.js'],
  css: Object.keys(jobs).map((f) => root + '/css/' + f),
  keyframes: true,
  // Classes added by scripts at runtime (states and jQuery plugins) are always kept.
  safelist: {
    standard: [/^(sticky|opened|active|show|animated|mleave|current|is-|has-|light|dark|hs-)/],
    greedy: [/owl-/, /mfp-/, /mean/, /nice-select/, /odometer/, /swiper/, /lightcase/, /isotope/],
  },
});

for (const r of results) {
  const src = path.basename(r.file);
  const out = minify(r.css, { restructure: false }).css;
  fs.writeFileSync(path.join(root, 'css', jobs[src]), out);
  const v = crypto.createHash('md5').update(out).digest('hex').slice(0, 8);
  console.log(`${src} ${fs.statSync(r.file).size} B -> ${jobs[src]} ${out.length} B  (?v=${v})`);
}
