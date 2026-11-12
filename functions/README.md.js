// The repo's README is for developers, not visitors: answer "not found".
export function onRequest() {
  return new Response('Not found', { status: 404, headers: { 'content-type': 'text/plain; charset=utf-8', 'x-robots-tag': 'noindex' } });
}
