// Builds assets/files/resume.pdf from docs/resume/resume.html (A4, 2 pages).
// Run from the repo root: node tools/build-resume.js   (needs Playwright with Chromium)
const path = require('path');
const { chromium } = require('playwright');
(async () => {
  const root = path.resolve(__dirname, '..');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(root, 'docs/resume/resume.html'));
  await page.waitForTimeout(300);
  await page.pdf({ path: path.join(root, 'assets/files/resume.pdf'), format: 'A4', printBackground: true, preferCSSPageSize: true, tagged: true });
  await browser.close();
  console.log('Wrote assets/files/resume.pdf');
})();
