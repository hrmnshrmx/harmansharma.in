# Harman Sharma – Personal Portfolio

A modern, fast, and SEO-friendly personal portfolio website showcasing my work, skills, projects, and blog.

🌐 **Live Website:** https://harmansharma.in

---

## ✨ Features

- Responsive design
- Clean and modern UI
- SEO optimized
- Fast loading static website
- Reusable header & footer (built into every page by `tools/build-includes.py`)
- Blog section
- Project showcase
- Contact page
- Semantic HTML5
- Optimized images
- Social meta tags
- Sitemap & Robots.txt
- Local service page for Mohali, Chandigarh and the Tricity (`/web-developer-mohali/`)
- Service pages for Punjab (`/web-developer-punjab/`) and the whole of India (`/web-developer-india/`),
  targeting searches like "web developer in India", "website designer in Punjab"
- One connected JSON-LD entity graph: `https://harmansharma.in/#person` (Person),
  `#website` (WebSite) and `#service` (ProfessionalService) are defined on the homepage
  and referenced by `@id` everywhere else
- Blog articles use H2 for sections and H3 for sub-questions (sized like the old h4/h5
  in `css/blog-sidebar.css`); keep that pattern in new posts
- `llms.txt` with key facts and a page guide for AI search tools

New public page? Add it to `sitemap.xml` (keep the main pages above the blog posts:
the chat assistant reads only the first 40 URLs), to `PAGES` in `tools/critical-css.mjs`,
and to `llms.txt`.

---

## 🛠️ Tech Stack

- HTML5
- CSS3
- JavaScript (Vanilla)
- Cloudflare Pages
- GitHub
- Cloudflare CDN

---

## 📁 Project Structure

```text
/
├── about/
├── blog/
├── contact/
├── creations/
├── css/
├── js/
├── images/
├── functions/          (Cloudflare Pages Functions: /api/…)
├── includes/
│   ├── header.html
│   └── footer.html
├── knowledge/          (what the chat assistant knows; not public)
├── reviews/
│   └── reviews.json    (edit this to change the Google reviews section)
├── index.html
├── sitemap.xml
├── robots.txt
└── README.md
```

---

## 🚀 Local Development

Clone the repository:

```bash
git clone https://github.com/hrmnshrmx/harmansharma.in.git
```

Open the project in your preferred editor and serve it using a local web server.

Example using Python:

```bash
python -m http.server
```

Then visit:

```
http://localhost:8000
```

### Editing the header or footer

The header and footer are written directly into every page (so they show up
instantly instead of being downloaded by JavaScript). To change them, edit
`includes/header.html` or `includes/footer.html`, then run:

```bash
python3 tools/build-includes.py
```

This refreshes the header/footer in every page. Commit the updated pages.
It also marks each page's own menu link as current (underlined, `aria-current="page"`;
blog posts mark Blog, `/lab/2/` marks Lab), so no script is needed for it. On Windows
run it as `PYTHONUTF8=1 python tools/build-includes.py`.

### Editing CSS (or the top part of any page)

Pages don't load the files in `css/` directly. Two build steps produce what they use:

1. `tools/purge-css.mjs` makes slimmed-down copies of `css/main.css`,
   `css/responsive.css` and `css/animate.min.css` (unused rules removed, minified).
2. `tools/critical-css.mjs` combines each page's stylesheets into one file in
   `css/bundles/` (so they apply in one go), and puts the CSS needed for the first
   screen straight into each page (`<style id="critical-css">`), so pages can show
   up before the full stylesheet has downloaded. The original file list of each
   page is kept in the bundle link's `data-sources` attribute.

After editing any CSS file, or the top part of a page, run both (needs Node and
Playwright with Chromium):

```bash
npm i --no-save purgecss@6 csso@5
node tools/purge-css.mjs        # only if main/responsive/animate changed; update the ?v= it prints
node tools/critical-css.mjs
```

Commit the updated pages and `css/bundles/`.

### Editing the Google reviews

The reviews section is generated as plain HTML from `reviews/reviews.json` — no
JavaScript runs on the live site, so it stays fast and readable by search engines
and AI tools. To change a review, edit `reviews/reviews.json`, then run:

```bash
python3 tools/build-reviews.py
```

On Windows use `python` instead of `python3`. This rewrites the review cards, the
summary/stars/button and the small Google rating badge; commit the updated pages
along with your JSON change. All reviews in the JSON are displayed in the section
(3 cards per row). The rating, review count and "view all" link come from `meta`
in the same file.

The full reviews section appears only on the **home, About, Services, FAQ,
Contact and Web Developer in Mohali / Punjab / India** pages. All other pages (blog listing, Apps, Creations, Lab, free website
check, privacy policy, terms) show just the small Google rating badge, not the
review cards. **Single blog post pages show no reviews and no rating badge.**
Search engines and AI tools read the reviews from the homepage's JSON-LD, so the
other pages do not duplicate that markup.

### Editing the CV (Download CV button)

The CV PDF (`assets/files/resume.pdf`) is generated from `docs/resume/resume.html`.
Edit the HTML, then rebuild the PDF (needs Node and Playwright with Chromium):

```bash
node tools/build-resume.js
```

Check it is still 2 pages, then commit both files.

---

## 💬 Chat assistant ("Harman's Assistant")

The chat button on every page is our own lightweight assistant (it replaced Botpress).
It answers **only** about Harman, his work and this website.

| Part | Where |
|---|---|
| Chat button + loader (~2 KB on every page) | `includes/footer.html` → run `python3 tools/build-includes.py` after editing |
| Chat window (loads on first tap) | `css/chat-widget.css`, `js/chat-widget.js` (bump their `?v=` in `includes/footer.html` after editing) |
| AI backend: `POST /api/chat` | `functions/api/chat.js` (Gemini first, then Workers AI, Groq and free OpenRouter models as fallbacks) |
| What it knows | **the live pages** (every page in `sitemap.xml`, re-read every few minutes), `llms.txt`, `knowledge/assistant.md` (**your notes: edit any time**). Years of experience are calculated from the homepage counter's start date (`data-since`), so they update by themselves. `knowledge/site.md` is only a fallback copy. |
| Saved chats | Cloudflare D1, read them at **admin.harmansharma.in → Chats** (repo `hrmnshrmx/admin`) |
| Replying as Harman | In the admin, *Take over* a chat: the AI pauses there and your replies reach the visitor's window via `GET /api/chat-updates` (`functions/api/chat-updates.js`) |

**Teach it something new:** write it in `knowledge/assistant.md` (plain sentences or bullets), commit and push.
**After changing page text:** nothing to do (new pages: add them to `sitemap.xml`; the assistant reads the first 40 pages listed there, see `liveSite()` in `functions/api/chat.js`). Optionally refresh the fallback copy with `python3 tools/build-knowledge.py`.
`/knowledge/` and `/docs/` are not public (they answer 404).

Cloudflare settings (Pages project → Settings): secret `GEMINI_API_KEY` (primary), secret `GROQ_API_KEY`
(fallback), optional secret `OPENROUTER_API_KEY`, D1 binding `CHATS_DB`, optional variable
`CHAT_DAILY_LIMIT` (default 1500 visitor messages a day), optional `CHAT_MODELS` (override the AI model
list, see `functions/api/chat.js`).

**Email notifications** (optional): one for each new conversation and one for each new lead (a visitor leaving an email or phone number), with the message and a link to the chat in the admin. Set secret `RESEND_API_KEY` + variable `NOTIFY_EMAIL` (your Resend account's email address).

---

## 🔎 Free Website Check (`/free-website-check/`)

A free tool linked from the footer: visitors enter a website address and get a mobile report, then can ask for "the 3 things I'd fix first".

| Part | Where |
|---|---|
| Page | `free-website-check/index.html`, `css/site-check.css`, `js/site-check.js` (bump their `?v=` in the page after editing) |
| Backend: `POST /api/site-check` | `functions/api/site-check.js`. `scan`: a quick direct check (HTTPS, title, description, mobile viewport, response time) plus Google PageSpeed Insights on mobile. `lead`: saves the request |
| Requests | Saved in the table `site_checks` (database `CHATS_DB`) and shown on **admin.harmansharma.in → Website checks** (repo `hrmnshrmx/admin`). Emailed through the same Resend settings as chat leads |

Cloudflare settings: secret `PAGESPEED_API_KEY` (Google Cloud → enable "PageSpeed Insights API" → Credentials → API key, restricted to that API, no application restriction). Without it the check still runs, but Google's shared anonymous quota is often used up and visitors only see the quick checks. Redeploy after adding or changing it.
The request form is protected by Google reCAPTCHA (same site key as the contact form): the server reads the secret from `RECAPTCHA_SECRET` (or `RECAPTCHA_SECRET_KEY`, `RECAPTCHA_KEY`, `GOOGLE_RECAPTCHA_SECRET`, `CAPTCHA_SECRET`, `SECRET_KEY`) in the Pages project. The contact form itself is handled by a separate Worker (`/api/contact` is not in this repo), which has its own copy of the secret. It is required: without it the request form refuses every request.

---

## 📈 SEO

The website includes:

- Semantic HTML
- Accessible navigation
- Meta Title & Description
- Open Graph Tags
- Twitter Cards
- Canonical URLs
- XML Sitemap
- Robots.txt
- Optimized Image Alt Attributes
- Internal Linking

---

## 📱 Pages

- Home
- About
- Creations
- Blog
- Contact

---

## 📬 Contact

Website: https://harmansharma.in

GitHub: https://github.com/hrmnshrmx

---

## 📄 License

This project is the personal portfolio of Harman Sharma.

The source code is provided for reference only. Please do not copy or redistribute the design, content, or assets without permission.

© 2026 Harman Sharma. All rights reserved.