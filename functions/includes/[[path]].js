// includes/ holds build files for the site, not pages. Cloudflare Pages publishes the
// repo as-is, so answer "not found" here instead of showing them to the public.
export function onRequest() {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });
}
