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

---

## 💬 Chat assistant ("Harman's Assistant")

The chat button on every page is our own lightweight assistant (it replaced Botpress).
It answers **only** about Harman, his work and this website.

| Part | Where |
|---|---|
| Chat button + loader (~2 KB on every page) | `includes/footer.html` → run `python3 tools/build-includes.py` after editing |
| Chat window (loads on first tap) | `css/chat-widget.css`, `js/chat-widget.js` (bump their `?v=` in `includes/footer.html` after editing) |
| AI backend: `POST /api/chat` | `functions/api/chat.js` (Groq, free OpenRouter models as fallback) |
| What it knows | **the live pages** (every page in `sitemap.xml`, re-read every few minutes), `llms.txt`, `knowledge/assistant.md` (**your notes: edit any time**). Years of experience are calculated from the homepage counter's start date (`data-since`), so they update by themselves. `knowledge/site.md` is only a fallback copy. |
| Saved chats | Cloudflare D1, read them at **admin.harmansharma.in → Chats** (repo `hrmnshrmx/admin`) |
| Replying as Harman | In the admin, *Take over* a chat: the AI pauses there and your replies reach the visitor's window via `GET /api/chat-updates` (`functions/api/chat-updates.js`) |

**Teach it something new:** write it in `knowledge/assistant.md` (plain sentences or bullets), commit and push.
**After changing page text:** nothing to do (new pages: add them to `sitemap.xml`). Optionally refresh the fallback copy with `python3 tools/build-knowledge.py`.
`/knowledge/` and `/docs/` are not public (they answer 404).

Cloudflare settings (Pages project → Settings): secret `GROQ_API_KEY` (optional `OPENROUTER_API_KEY`),
D1 binding `CHATS_DB`, optional variable `CHAT_DAILY_LIMIT` (default 1500 visitor messages a day),
optional `CHAT_MODELS` (override the AI model list, see `functions/api/chat.js`).

**Notifications** (optional): one for each new conversation, and one for each visitor message in a chat you have taken over; with the message and a link to the chat in the admin.
- Email: secret `RESEND_API_KEY` + variable `NOTIFY_EMAIL` (your Resend account's email address)
- WhatsApp (CallMeBot, free, to your own number): variable `CALLMEBOT_PHONE` (e.g. +91…) + secret `CALLMEBOT_API_KEY`
- Telegram: secret `TELEGRAM_BOT_TOKEN` + variable `TELEGRAM_CHAT_ID`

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