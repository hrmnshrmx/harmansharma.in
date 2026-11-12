// /docs/ holds internal planning notes that live in this repo. Cloudflare Pages
// publishes the repo as-is, so answer "not found" for anything under /docs/.
export function onRequest() {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });
}
