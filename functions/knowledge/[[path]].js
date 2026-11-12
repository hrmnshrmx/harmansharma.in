// knowledge/ holds the chat assistant's source notes (see tools/build-knowledge.py).
// Cloudflare Pages publishes the repo as-is, so answer "not found" for /knowledge/;
// the chat function reads these files internally instead.
export function onRequest() {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });
}
