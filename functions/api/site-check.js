/**
 * Cloudflare Pages Function: POST /api/site-check
 *
 * The backend for the "Free Website Check" page (/free-website-check/).
 *
 *  action "scan"  { url }
 *    Runs two checks on the visitor's website at the same time and returns a
 *    small report:
 *      - a quick direct check (status, HTTPS, response time, page weight,
 *        title, meta description, mobile viewport), done here;
 *      - Google PageSpeed Insights on mobile and on desktop, at the same time
 *        (scores, Core Web Vitals and the biggest things slowing the page down).
 *    If PageSpeed is busy or fails, the quick check is still returned.
 *
 *  action "lead"  { url, name, contact, note, summary, company }
 *    The visitor asks for "the 3 things I'd fix first". Saved into the same D1
 *    tables as the chat assistant (binding CHATS_DB), as a conversation that
 *    starts on /free-website-check/, with the contact details as the lead, so
 *    it shows up in the admin dashboard's Chats page. Harman also gets the
 *    same Resend email as for chat leads (same flood guard).
 *    "company" is a hidden honeypot field: bots fill it, people don't.
 *
 * Settings (Cloudflare Pages project -> Settings), all optional:
 *   PAGESPEED_API_KEY   secret  Google PageSpeed Insights API key. Without it the
 *                               scan still works, but Google's shared anonymous
 *                               quota is small and often busy.
 *   CHATS_DB            D1 binding (already used by the chat assistant)
 *   RESEND_API_KEY + NOTIFY_EMAIL (+ NOTIFY_FROM, NOTIFY_DAILY_MAX)  as for the chat
 *
 * SQL: fixed statements, values only through .bind().
 */

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

// ---------------------------------------------------------------------------
// Best-effort per-visitor limits (this server instance's memory only)
// ---------------------------------------------------------------------------
const hits = new Map();
function tooMany(key, max, windowMs) {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((t) => now - t < windowMs);
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < 3600000)) hits.delete(k);
  return recent.length > max;
}

// ---------------------------------------------------------------------------
// URL checks: only public http(s) websites
// ---------------------------------------------------------------------------
function normaliseUrl(input) {
  let s = String(input || '').trim();
  if (!s || s.length > 300) return null;
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  let u;
  try { u = new URL(s); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  if (u.username || u.password) return null;
  if (u.port && u.port !== '80' && u.port !== '443') return null;
  const host = u.hostname.toLowerCase();
  // a real public name with a dot and a letters-only ending, never an IP address or an internal name
  if (!/^[a-z0-9.-]+\.[a-z]{2,24}$/.test(host)) return null;
  if (/(^|\.)(localhost|local|internal|intranet|lan|home|corp|test|example|invalid)$/.test(host)) return null;
  u.hash = '';
  return u.toString();
}

async function withTimeout(promise, ms, label) {
  let t;
  const timeout = new Promise((_, rej) => { t = setTimeout(() => rej(new Error(label + ' timed out')), ms); });
  try { return await Promise.race([promise, timeout]); } finally { clearTimeout(t); }
}

// ---------------------------------------------------------------------------
// 1. Quick direct check
// ---------------------------------------------------------------------------
const MAX_HTML = 1_500_000;

async function readCapped(res) {
  const reader = res.body && res.body.getReader ? res.body.getReader() : null;
  if (!reader) return { text: await res.text(), bytes: 0, capped: false };
  const chunks = [];
  let bytes = 0;
  let capped = false;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > MAX_HTML) { capped = true; try { await reader.cancel(); } catch { /* ignore */ } break; }
    chunks.push(value);
  }
  const all = new Uint8Array(chunks.reduce((n, c) => n + c.byteLength, 0));
  let o = 0;
  for (const c of chunks) { all.set(c, o); o += c.byteLength; }
  return { text: new TextDecoder().decode(all), bytes, capped };
}

function decodeEntities(s) {
  return String(s || '')
    .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function metaContent(html, name) {
  const re = new RegExp('<meta\\b[^>]*\\bname\\s*=\\s*["\']' + name + '["\'][^>]*>', 'i');
  const tag = (html.match(re) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent\s*=\s*"([^"]*)"|\bcontent\s*=\s*'([^']*)'/i);
  return m ? decodeEntities(m[1] != null ? m[1] : m[2]) : '';
}

async function quickCheck(url) {
  const started = Date.now();
  const res = await fetch(url, {
    redirect: 'follow',
    headers: {
      'user-agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36 harmansharma.in-website-check',
      accept: 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.8',
    },
  });
  const responseMs = Date.now() - started;
  const type = res.headers.get('content-type') || '';
  const isHtml = /html/i.test(type);
  const body = isHtml ? await readCapped(res) : { text: '', bytes: 0, capped: false };
  const html = body.text;
  const finalUrl = res.url || url;
  const title = decodeEntities((html.match(/<title[^>]*>([\s\S]*?)<\/title>/i) || [])[1] || '');
  const description = metaContent(html, 'description');
  const viewport = metaContent(html, 'viewport');
  return {
    status: res.status,
    finalUrl,
    https: finalUrl.startsWith('https://'),
    responseMs,
    htmlKb: Math.round((body.bytes || html.length) / 1024),
    htmlCapped: body.capped,
    isHtml,
    title: title.slice(0, 160),
    description: description == null ? null : description.slice(0, 300),
    viewport: !!(viewport && /width\s*=\s*device-width/i.test(viewport)),
    wordpress: /wp-content\/|wp-includes\//i.test(html),
    shopify: /cdn\.shopify\.com|Shopify\.theme/i.test(html),
  };
}

// ---------------------------------------------------------------------------
// 2. Google PageSpeed Insights (mobile or desktop)
// ---------------------------------------------------------------------------
const METRICS = [
  ['largest-contentful-paint', 'lcp'],
  ['first-contentful-paint', 'fcp'],
  ['total-blocking-time', 'tbt'],
  ['cumulative-layout-shift', 'cls'],
  ['speed-index', 'si'],
];

async function pageSpeed(url, env, strategy = 'mobile') {
  const api = new URL(env.PAGESPEED_API_BASE || 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  api.searchParams.set('url', url);
  api.searchParams.set('strategy', strategy);
  for (const c of ['performance', 'seo', 'accessibility', 'best-practices']) api.searchParams.append('category', c);
  if (env.PAGESPEED_API_KEY) api.searchParams.set('key', env.PAGESPEED_API_KEY);
  const res = await fetch(api.toString(), { headers: { accept: 'application/json' } });
  const data = await res.json().catch(() => null);
  if (!res.ok || !data || !data.lighthouseResult) {
    const msg = (data && data.error && data.error.message) || 'PageSpeed returned ' + res.status;
    const busy = res.status === 429 || /quota|rate/i.test(msg);
    const err = new Error(busy ? 'busy' : msg);
    err.busy = busy;
    throw err;
  }
  const lh = data.lighthouseResult;
  const cats = lh.categories || {};
  const score = (k) => (cats[k] && typeof cats[k].score === 'number' ? Math.round(cats[k].score * 100) : null);
  const audits = lh.audits || {};
  const metrics = {};
  for (const [id, key] of METRICS) {
    const a = audits[id];
    if (a) metrics[key] = { value: a.numericValue ?? null, display: a.displayValue || '', score: a.score ?? null };
  }
  const weight = audits['total-byte-weight'];
  // The biggest wins: failed audits with estimated time savings, plus failed "insights".
  const issues = Object.entries(audits)
    .filter(([id, a]) => a && typeof a.score === 'number' && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'notApplicable')
    .map(([id, a]) => ({
      id,
      title: String(a.title || '').slice(0, 120),
      savingsMs: Math.round((a.details && (a.details.overallSavingsMs || 0)) || (a.metricSavings && (a.metricSavings.LCP || a.metricSavings.FCP || 0)) || 0),
      savingsKb: Math.round(((a.details && a.details.overallSavingsBytes) || 0) / 1024),
    }))
    .filter((x) => x.title && (x.savingsMs > 50 || x.savingsKb > 20 || /-insight$/.test(x.id)))
    .sort((a, b) => b.savingsMs - a.savingsMs || b.savingsKb - a.savingsKb)
    .slice(0, 5);
  return {
    scores: {
      performance: score('performance'),
      seo: score('seo'),
      accessibility: score('accessibility'),
      bestPractices: score('best-practices'),
    },
    metrics,
    pageWeightKb: weight && weight.numericValue ? Math.round(weight.numericValue / 1024) : null,
    issues,
    testedUrl: lh.finalDisplayedUrl || lh.finalUrl || url,
  };
}

// ---------------------------------------------------------------------------
// Saving a lead (same D1 tables as the chat assistant)
// ---------------------------------------------------------------------------
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS chat_conversations (
     id TEXT PRIMARY KEY,
     started_at INTEGER NOT NULL,
     updated_at INTEGER NOT NULL,
     start_page TEXT,
     country TEXT,
     device TEXT,
     message_count INTEGER NOT NULL DEFAULT 0,
     first_message TEXT,
     mode TEXT NOT NULL DEFAULT 'ai',
     lead_email TEXT,
     lead_phone TEXT
   )`,
  `CREATE TABLE IF NOT EXISTS chat_messages (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     conversation_id TEXT NOT NULL REFERENCES chat_conversations(id) ON DELETE CASCADE,
     role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
     content TEXT NOT NULL,
     page TEXT,
     model TEXT,
     created_at INTEGER NOT NULL
   )`,
  'CREATE TABLE IF NOT EXISTS chat_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at INTEGER NOT NULL)',
];

const PAGE = '/free-website-check/';

function parseContact(raw) {
  const s = String(raw || '').trim().slice(0, 120);
  const email = (s.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,24}/i) || [])[0] || '';
  const digits = s.replace(/[^\d+]/g, '');
  const phone = !email && /^\+?\d{10,15}$/.test(digits) ? digits : '';
  return { email: email.slice(0, 120), phone: phone.slice(0, 20) };
}

function clean(s, max) {
  return String(s || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
}

async function notifyHarman(env, id, subject, text) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return;
  const db = env.CHATS_DB;
  if (db) {
    // shared flood guard with the chat assistant
    const max = Number(env.NOTIFY_DAILY_MAX) || 60;
    const now = Date.now();
    const row = await db.prepare("SELECT value FROM chat_meta WHERE key = 'notify_sent'").first().catch(() => null);
    let sent = { since: now, n: 0 };
    try { if (row) sent = JSON.parse(row.value); } catch { /* reset */ }
    if (!(now - sent.since < 86400000)) sent = { since: now, n: 0 };
    if (sent.n >= max) return;
    sent.n += 1;
    await db
      .prepare(
        `INSERT INTO chat_meta (key, value, updated_at) VALUES ('notify_sent', ?1, ?2)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
      )
      .bind(JSON.stringify(sent), now)
      .run()
      .catch(() => {});
  }
  const res = await fetch((env.RESEND_API_BASE || 'https://api.resend.com') + '/emails', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + env.RESEND_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.NOTIFY_FROM || "Harman's Assistant <onboarding@resend.dev>",
      to: [env.NOTIFY_EMAIL],
      subject,
      text: text + '\n\nhttps://admin.harmansharma.in/#/chats/' + id,
    }),
  }).catch(() => null);
  if (!res || !res.ok) console.error('[api/site-check] notification email failed', res && res.status);
}

async function saveLead(env, request, lead) {
  const db = env.CHATS_DB;
  const id = crypto.randomUUID();
  const now = Date.now();
  const ua = request.headers.get('user-agent') || '';
  const device = /mobile|android|iphone|ipad/i.test(ua) ? 'mobile' : 'desktop';
  const country = (request.cf && request.cf.country) || null;
  const c = parseContact(lead.contact);
  const request_text =
    'Free website check request\n' +
    'Website: ' + lead.url + '\n' +
    'Name: ' + lead.name + '\n' +
    'Contact: ' + lead.contact +
    (lead.note ? '\nWhat they said: ' + lead.note : '');
  const report = lead.summary ? 'Report they saw:\n' + lead.summary : 'Report: not available (the scan did not finish).';
  if (db) {
    await db.batch(SCHEMA.map((sql) => db.prepare(sql)));
    await db.batch([
      db
        .prepare(
          `INSERT INTO chat_conversations (id, started_at, updated_at, start_page, country, device, message_count, first_message, lead_email, lead_phone)
           VALUES (?1, ?2, ?2, ?3, ?4, ?5, 2, ?6, NULLIF(?7, ''), NULLIF(?8, ''))`,
        )
        .bind(id, now, PAGE, country, device, ('Free website check: ' + lead.url).slice(0, 200), c.email, c.phone),
      db
        .prepare(
          `INSERT INTO chat_messages (conversation_id, role, content, page, model, created_at)
           VALUES (?1, 'user', ?2, ?3, NULL, ?4)`,
        )
        .bind(id, request_text, PAGE, now),
      db
        .prepare(
          `INSERT INTO chat_messages (conversation_id, role, content, page, model, created_at)
           VALUES (?1, 'assistant', ?2, ?3, 'site-check', ?4)`,
        )
        .bind(id, report, PAGE, now + 1),
    ]);
  }
  await notifyHarman(
    env,
    id,
    'Free website check: ' + lead.url.replace(/^https?:\/\//, '').replace(/\/$/, '') + ' (' + lead.name + ')',
    'New free website check request.\n\n' + request_text + '\n\n' + report,
  );
  return id;
}

// ---------------------------------------------------------------------------
// Handler
// ---------------------------------------------------------------------------
export async function onRequestPost({ request, env }) {
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  let body;
  try { body = await request.json(); } catch { return json({ error: 'Bad request.' }, 400); }
  const action = body && body.action;

  if (action === 'scan') {
    const url = normaliseUrl(body.url);
    if (!url) return json({ error: 'Please enter a full website address, like yourbusiness.com' }, 400);
    if (tooMany('scan:' + ip, 8, 10 * 60_000)) return json({ error: 'Too many checks in a short time. Please try again in a few minutes.' }, 429);

    const [quick, psi, desk] = await Promise.allSettled([
      withTimeout(quickCheck(url), 15_000, 'quick check'),
      withTimeout(pageSpeed(url, env, 'mobile'), 75_000, 'PageSpeed'),
      withTimeout(pageSpeed(url, env, 'desktop'), 75_000, 'PageSpeed desktop'),
    ]);
    if (quick.status === 'rejected' && psi.status === 'rejected' && desk.status === 'rejected') {
      return json({ error: "I couldn't open that website. Check the address and try again." }, 422);
    }
    return json({
      ok: true,
      url,
      quick: quick.status === 'fulfilled' ? quick.value : null,
      psi: psi.status === 'fulfilled' ? psi.value : null,
      psiDesktop: desk.status === 'fulfilled' ? desk.value : null,
      psiError: psi.status === 'rejected' ? (psi.reason && psi.reason.busy ? 'busy' : 'failed') : null,
    });
  }

  if (action === 'lead') {
    if (clean(body.company, 100)) return json({ ok: true }); // honeypot: pretend it worked
    const url = normaliseUrl(body.url);
    const name = clean(body.name, 80);
    const contact = clean(body.contact, 120);
    const note = clean(body.note, 600);
    const summary = clean(body.summary, 3000);
    if (!url) return json({ error: 'Please enter your website address.' }, 400);
    if (!name) return json({ error: 'Please enter your name.' }, 400);
    const c = parseContact(contact);
    if (!c.email && !c.phone) return json({ error: 'Please enter a valid email or WhatsApp number.' }, 400);
    if (tooMany('lead:' + ip, 3, 10 * 60_000)) return json({ error: 'Too many requests. Please try again in a few minutes.' }, 429);
    try {
      const id = await saveLead(env, request, { url, name, contact, note, summary });
      return json({ ok: true, id });
    } catch (err) {
      console.error('[api/site-check] saving lead failed', err && err.message);
      return json({ error: 'Something went wrong saving your request. Please use the contact page instead.' }, 500);
    }
  }

  return json({ error: 'Unknown action.' }, 400);
}

export function onRequestGet() {
  return json({ error: 'Use POST.' }, 405);
}
