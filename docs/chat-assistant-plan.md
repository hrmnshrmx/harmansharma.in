# Chat assistant: plan and status

Replace the Botpress chat widget with our own lightweight assistant, and show
every conversation in the admin dashboard (admin.harmansharma.in).

Status: **built** (website branch `ccr-16fb738a-jce74i`, admin branch `chats-page`); tested locally;
Cloudflare D1 + keys set up by Harman on 2026-11-12. Next: test the preview, then merge to `main`.
Last updated: 2026-11-12.

---

## Why

Measured on the live homepage (simulated mid-range phone, Nov 2026):

- Botpress downloads **11 files, ~609 KB** on every visit to a page that has it
  (the homepage itself is ~785 KB), and blocks the phone for **~0.9-1.1 s** in
  3-4 chunks (largest 360-510 ms) after it starts.
- Lighthouse homepage score: **84 avg with Botpress (76-91), 88 avg without (86-89)**,
  i.e. a steadier score and ~100 ms less blocking time.
- Botpress usage that month: 10 messages, $0.07 AI spend. Cost isn't the issue;
  every visitor paying 609 KB + ~1 s of phone CPU for it is.
- Botpress's knowledge of Harman was out of date (said "over two years of
  experience", "20+ projects"; the site says 4.7 years).

Our own widget: ~2 KB on page load (just the button); the chat window code
(~10-15 KB) loads only when someone taps the button.

---

## Decisions (from Harman)

| Topic | Decision |
|---|---|
| Look | Match the website's design (purple theme, site fonts, dark/light mode) |
| Name | **Harman's Assistant** (same as now) |
| Avatar | **Harman's photo** (from `images/`, e.g. `harman.webp` / `me.webp`, cropped round) |
| Pages | **Every page** of the site |
| Topics | **Only** Harman, his work, services, projects, skills, experience, contact and this website. Block everything else. **No coding help**, no general questions, no essays, etc. Stay polite. |
| Off-topic reply | Politely decline and steer back to Harman/his services. **Do NOT mention or link ai.harmansharma.in** (keep visitors on this site). |
| Thumbs up/down | **Dropped** |
| Saving chats | Save **all** chats to Cloudflare **D1**; show them in the admin dashboard |
| Auto-delete | **None**: keep chats forever |

---

## How it fits together

```
Visitor ──► harmansharma.in  /api/chat  (Cloudflare Pages Function) ──► Groq (AI)
                    │  saves every message
                    ▼
            Cloudflare D1 database (e.g. "harman-chats")
                    ▲  read / delete (only Harman)
                    │
Harman ──► Cloudflare Access login ──► admin.harmansharma.in ──► "Chats" page
```

### 1. Widget (this repo, harmansharma.in)

- Plain JS + CSS, no framework. Only the floating button is in the page;
  the panel's code is loaded on the first tap.
- Layout like the current widget: round button bottom-right; panel ~400 px wide
  on desktop, full screen on phones; header with avatar, name, restart and close;
  greeting: "Hello! I am Harman Sharma's personal assistant. How can I help you
  today?"; user bubbles on the right, assistant bubbles on the left with avatar;
  typing dots; streaming replies (word by word).
- Leave out: "by Botpress", mic button, attach "+", thumbs up/down.
- Conversation stays open while moving between pages (kept in the visitor's
  browser); restart button starts a new one.
- Replies in the visitor's language.
- Small note in the widget that chats are saved (e.g. "Chats are saved to help
  improve answers"), plus a line in the Privacy Policy page (chats are stored
  indefinitely, no IP addresses).
- Remove the Botpress loader script from the pages (currently on 6 pages:
  home, about, contact, blog, 2 blog posts).
- Keep the site fast: don't load anything heavy before the visitor taps;
  never do work while the visitor is scrolling.

### 2. Knowledge (what the assistant may answer from)

The assistant answers **only** from:

1. **The website's own text**, generated from all pages into one file by a small
   script (re-run when pages change), so it never goes out of date like Botpress.
2. **`llms.txt`** (already exists: summary of Harman and the site).
3. **`knowledge/assistant.md`**: a Markdown file Harman edits any time for
   things not on the site (FAQs, pricing details, availability…). Can start empty.

The function reads these from the site at request time (cached), so edits
apply after a normal push. If the answer isn't in the knowledge, the assistant
says it doesn't know and points to the contact form / WhatsApp; it must not guess.

### 3. Chat API (this repo: `functions/api/chat.js`)

- Adapted from `hrmnshrmx/harman-ai` → `api/chat.js` (Groq first, free
  OpenRouter models as fallback, streaming, model cool-down on rate limits,
  history trimming), but with the portfolio-only system prompt above.
- Keys only as Cloudflare secrets (`GROQ_API_KEY`, optional
  `OPENROUTER_API_KEY`), never in the browser or the repo.
- Abuse protection: per-visitor rate limit, only accept requests from
  harmansharma.in, message length limits, client can't send its own system prompt.
- If every model is busy: friendly "busy right now, please use the contact form".
- Saves to D1: conversation (id, started, last message, starting page,
  visitor country from Cloudflare, short device info) and each message
  (role, text, time). **No IP addresses.**

### 4. Admin "Chats" page (repo `hrmnshrmx/admin`)

- That repo: React + Vite on Cloudflare Pages, already behind Cloudflare Access
  ("Log in to Harman Admin"); dashboard is currently a themed blank screen.
- Add a **Chats** section:
  - list of conversations, newest first: date/time, starting page, country,
    first question, number of messages;
  - click one to read the whole chat;
  - search; delete one / delete all.
- Data comes from Pages Functions in the admin project (`functions/api/…`)
  reading the same D1 database.
- The admin repo is **public**: no chats or keys in the code. Also, the admin's
  `*.pages.dev` address may not be covered by Cloudflare Access, so the admin
  functions must **verify the Cloudflare Access login token themselves**
  (team domain + application AUD tag) before returning any chats.

---

## What Harman needs to do (step-by-step guide to be given when building)

1. **Groq API key** (free, console.groq.com) → add as a secret
   `GROQ_API_KEY` on the harmansharma.in Pages project.
   Optional: `OPENROUTER_API_KEY` for the fallback.
2. **Create the D1 database** and bind it to **both** Pages projects
   (harmansharma.in and admin) under the same binding name.
3. From Zero Trust → Access → Applications → "Harman Admin": the
   **Application Audience (AUD) tag** (not secret), and confirm the team domain
   is `harmansharma.cloudflareaccess.com`.
4. Approve attaching `hrmnshrmx/admin` with push access when the build starts.
5. Optional, any time: write `knowledge/assistant.md`.
6. Test on the working branch before it goes to `main`; then turn off / delete
   the Botpress bot (export old Botpress chats first if wanted).

---

## Notes

- A determined visitor can sometimes talk any chatbot into going off-topic;
  the topic rules hold for normal use, and nobody can reach keys or private data.
- `docs/` is blocked on the live site by `functions/docs/[[path]].js` (this repo is published
  as-is by Cloudflare Pages), so this plan isn't publicly readable.
