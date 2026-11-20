# Google reviews section — design

Date: 2026-11-20

## Intent
Show six Google reviews as a modern, attractive section on the site, without anyone
having to edit HTML to add or change a review. Reviews come from one JSON file.

## Why
The user wants to add reviews the easy way (edit a JSON file), and cares most about
SEO/GEO: real static HTML that crawlers and AI answer engines can read, no JavaScript
hydration, no third-party widget, no API key or billing.

## Goals
- One source of truth: `reviews/reviews.json` (rating, count, Google profile URL, 6 reviews).
- A build script `tools/build-reviews.py` writes static HTML into every page, like
  `tools/build-includes.py` does for the header/footer. Re-run safe.
- Section header "Google 5-star reviews", 6 cards, up to 3 per row (3 desktop / 2 tablet / 1 mobile).
- Red "All reviews" button below the grid → the user's Google profile URL
  `https://share.google/ZwFsh8AMewmUJPfhs` (opens in a new tab).
- An attractive compact "5 stars on Google" badge in the hero/breadcrumb and in the
  section itself, linking to the same profile.
- Same full section on every page (home, about, contact, services, and all others).
- Works in dark (default) and light (`body.light-mode`) themes.
- Scoped CSS (all classes prefixed `.hsrv-`), injected inline so the CSS bundle and
  critical-CSS pipeline do not need to be rebuilt.

## Non-goals
- No live/realtime fetch (no Google Places API, no billing, no third-party widget).
- No JS, no extra network requests.
- No editing of page HTML when adding reviews.

## Approaches
1. **Build-time static HTML from JSON (chosen).** Best fit: fully crawlable, no JS,
   no per-page edits, consistent with the site's existing generator scripts.
2. Client-side JS fetch of JSON — rejected: not crawlable by all engines, adds JS/requests.
3. Third-party embed widget — rejected: not free+realtime, adds branding and a request.

## Structured data (SEO/GEO)
- Homepage only: `AggregateRating` + the six individual `Review` items as JSON-LD
  (merged into the existing `ProfessionalService` entity, `@id .../ #service`).
- All other pages: the same visible cards, but NO individual `Review` JSON-LD, to avoid
  duplicate/conflicting review markup across the site.

## Files
- `reviews/reviews.json` — data (currently 6 SAMPLE reviews to be replaced with real ones).
- `tools/build-reviews.py` — generator; markers `<!-- GREVIEWS:START/END -->` and
  `<!-- GREVIEWS-BADGE:START/END -->`; first run inserts before `</main>` (section) and
  into the hero/breadcrumb (badge).
- Generated HTML inside all `index.html` files (tracked, committed when user approves).

## Verification
- JSON parses; generator is re-run safe (no duplicate blocks).
- Every target page has exactly one section and one badge.
- Check dark + light CSS, responsive grid, button href/target/rel, JSON-LD validity.
- Local preview for the user before any push.
