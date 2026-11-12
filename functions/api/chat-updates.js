/**
 * Cloudflare Pages Function: GET /api/chat-updates?id=<conversationId>&after=<messageId>
 *
 * Lets the chat widget pick up messages Harman writes from the admin dashboard
 * when he has taken over a conversation ("human" mode).
 *
 * Returns { mode, messages: [{ id, content, created_at }] }: only Harman's own
 * replies (model = 'human') newer than `after`. Only someone who holds the
 * conversation's random id (kept in the visitor's own browser) can read it.
 * SQL: fixed statements, values only through .bind().
 */

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

// Best-effort per-visitor limit (this server instance's memory only).
const hits = new Map();
function tooMany(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 60_000)) hits.delete(k);
  return recent.length > 40; // the widget asks at most every ~5 seconds
}

export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  const id = url.searchParams.get('id') || '';
  const after = Math.max(0, parseInt(url.searchParams.get('after'), 10) || 0);
  if (!UUID_RE.test(id)) return json({ error: 'Not found.' }, 404);
  if (tooMany(request.headers.get('cf-connecting-ip') || 'local')) return json({ error: 'Too many requests.' }, 429);
  const db = env.CHATS_DB;
  if (!db) return json({ mode: 'ai', messages: [] });
  try {
    const [conv, msgs] = await db.batch([
      db.prepare('SELECT mode FROM chat_conversations WHERE id = ?1').bind(id),
      db
        .prepare(
          `SELECT id, content, created_at FROM chat_messages
            WHERE conversation_id = ?1 AND model = 'human' AND id > ?2
            ORDER BY id ASC LIMIT 50`,
        )
        .bind(id, after),
    ]);
    const row = (conv.results || [])[0];
    return json({ mode: (row && row.mode) || 'ai', messages: msgs.results || [] });
  } catch (err) {
    // Table or column not created yet (no chats so far): nothing to report.
    console.error('[api/chat-updates]', err && err.message);
    return json({ mode: 'ai', messages: [] });
  }
}

export function onRequest() {
  return json({ error: 'Method not allowed.' }, 405);
}
