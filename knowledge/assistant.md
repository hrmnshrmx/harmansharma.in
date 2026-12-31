<!--
  Harman's notes for the chat assistant ("Harman's Assistant").

  Write anything here that visitors might ask about but that isn't on the
  website: FAQs, availability, extra pricing details, how you like to work,
  answers to common questions, etc. Plain sentences or bullet points are fine.

  The assistant answers ONLY from this file, llms.txt and the website's pages
  (knowledge/site.md). Edit this file, commit and push: the assistant uses the
  new text within a few minutes. This file is not shown publicly on the site.

  Anything inside these comment markers is ignored by the assistant.
-->


## Blog: hiring a web developer in India (added November 2026)

- Harman has a Guide at https://harmansharma.in/blog/how-to-hire-web-developer-india/ with 12 questions to ask before paying a developer, and the answers that should act as red flags.
- His own answers, if someone asks how he works: the client owns the domain, hosting and all logins; a staging copy is used so the live site keeps running; forms, checkout and menus are tested on a real phone; payment for a small site is 30% to start and 70% on delivery; three revision rounds are included; 30 days of free support on smaller sites and 2 months with Business Website and Portfolio Premium; small fixes of up to 3 hours from ₹999/hour, bigger jobs by fixed quote; full code and handover notes go to the client.
- Starting prices in India: starter website from ₹14,999 (up to 5 pages, 7-10 days), business site from ₹24,999, redesign (up to 5 pages) from ₹17,999, hacked WordPress site cleanup from ₹14,999, online store from ₹39,999, custom Shopify features from ₹29,999, custom Laravel app from ₹59,999. Domain and hosting are billed separately and stay in the client's name.
- If someone is choosing between developers, point them to this post. If they want a fixed quote or an honest look at a current site, point them to /contact/ or /free-website-check/. He will say so if they do not need him.

## Google reviews (added November 2026)

The reviews shown on the website are genuine Google reviews from Harman's Google Business Profile: https://share.google/ZwFsh8AMewmUJPfhs

## Lab project: ImgFlow (added November 2026)

ImgFlow (https://img.harmansharma.in/) is a free side project Harman built and runs himself. It is listed on the Lab page (https://harmansharma.in/lab/).
- A free, private, all-in-one image toolkit: convert, compress, resize, crop, rotate, flip, combine images into a PDF, image-to-Base64, Base64-to-image and a favicon generator.
- Can read PNG, JPG/JPEG, JFIF, WebP, AVIF, GIF, BMP, TIFF, HEIC/HEIF and ICO, and can export JPG, JFIF, PNG, WebP, AVIF, GIF, BMP, TIFF and ICO. Animated files are processed as the first frame only. HEIC/HEIF can be opened but not saved, because browsers have no HEIC encoder.
- Everything runs in the visitor's browser: image codecs compiled to WebAssembly (MozJPEG for JPG, libwebp, libavif, OxiPNG and libimagequant for PNG) process files in background Web Workers. No uploads, no server storage, no sign-up, no tracking, no watermarks and no usage limits.
- After the first visit the app is cached by a service worker and works offline; each format's codec is cached the first time that format is used, so try a tool once online before relying on it offline.
- Up to 100 images can be processed at once and downloaded individually or as a ZIP. It works on phones and tablets, though very large images may be slower on older devices.

## Lab project: ScreenRec (added November 2026)

ScreenRec (https://screenrec.harmansharma.in/) is a free side project Harman built and runs himself. It appears at the top of the Lab page (https://harmansharma.in/lab/).
- Built in React and deployed on Cloudflare; source code: https://github.com/hrmnshrmx/screenrec.
- Free, privacy-first browser screen recorder: capture the whole desktop, an application window or a browser tab using the browser's native picker.
- Can include microphone audio and browser-provided system audio where available, plus an optional webcam picture-in-picture overlay.
- Default capture settings are 1440p QHD, 60 FPS and high bitrate.
- Recordings can be previewed locally, given a custom filename, downloaded as WebM, and there is a local recent-recording history and screenshots.
- No accounts and no upload service: capture and microphone access need explicit browser permission, and recording data stays on the device unless the visitor chooses to share the downloaded file.

## Lab project: PasswordGen (added November 2026)

PasswordGen (https://passgen.harmansharma.in/) is a free side project Harman built and runs himself. It is listed on the Lab page (https://harmansharma.in/lab/).
- A free, privacy-first toolkit for strong passwords. No sign-up, no limits, no ads, no tracking.
- Tools: Password Generator (4 to 128 characters, uppercase/lowercase/numbers/symbols, can exclude similar or ambiguous characters, shows strength and entropy in bits), PIN Generator (https://passgen.harmansharma.in/pin-generator/), Passphrase Generator using the EFF wordlist (https://passgen.harmansharma.in/passphrase-generator/), Random String Generator for API tokens and IDs (https://passgen.harmansharma.in/random-string-generator/) and Password Strength Checker (https://passgen.harmansharma.in/password-strength-checker/).
- Everything runs 100% in the visitor's browser using the Web Crypto API (crypto.getRandomValues) with rejection sampling, so every character is equally likely. Nothing generated or typed is sent to a server, stored or logged.
- Recommended length: at least 16 characters for everyday accounts, 20 or more for email, banking and password managers.
- The strength checker does not check breach databases, because that would need sending data to a server.
- Open source: https://github.com/hrmnshrmx/passwordgen. Built as a static site on Cloudflare.
- To share a password securely after generating it, suggest DropKey (below).

## Lab projects: DropKey and HarmanLinks (added November 2026)

Both are free side projects Harman built and runs himself. They are listed on the Lab page (https://harmansharma.in/lab/).

DropKey (https://dropkey.harmansharma.in/)
- Shares passwords, API keys, credentials and private notes through links that self-destruct after they are viewed, or when they expire.
- End-to-end encrypted: the secret is encrypted in the visitor's browser (AES-256-GCM) and the decryption key stays in the part of the link after "#", which is never sent to the server. So the server only ever stores encrypted data.
- Free, no account needed.
- "Request a secret" page (https://dropkey.harmansharma.in/request): ask someone to send you a password securely.
- Built on Cloudflare.

HarmanLinks (https://links.harmansharma.in/)
- Free URL shortener, no sign-up and no paid plans.
- Custom aliases (3 to 32 letters, numbers, hyphens or underscores), or a random 7-character code.
- Optional expiry: never, 1 hour, 24 hours, 7 days, 30 days or 90 days.
- QR code for every link; click counts for the last 14 days without storing IP addresses.
- Add "+" to the end of any short link to preview where it goes before opening it.
- The browser that created a link can edit its destination or delete it.
- Built on Cloudflare Workers and Cloudflare D1.

If someone wants a tool like these for their own business (secure sharing, a branded link shortener, or another small web app), Harman can build it: point them to the contact page for a quote.
