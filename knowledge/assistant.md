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


## Lab projects: DropKey and HarmanLinks (added November 2026)

Both are free side projects Harman built and runs himself. They are listed first on the Lab page (https://harmansharma.in/lab/).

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
