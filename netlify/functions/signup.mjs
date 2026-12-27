// Email sign-up. Address: /api/signup. One welcome email per address, ever, so nobody can use it to flood someone's inbox.
import { add, drop, env, find, ready, room, send, sign, welcome } from '../lib/mail.mjs';
const say = (status, body = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
export default async req => {
  const from = req.headers.get('origin'); if (!from || new URL(from).host !== new URL(req.url).host) return say(403);
  if (!ready()) return say(503);
  let d; try { const t = await req.text(); if (t.length > 2000) return say(413); d = JSON.parse(t); } catch { return say(400); }
  const email = String(d?.email || '').trim().toLowerCase();
  if (d?.website) return say(200, { ok: true });                              // a hidden box that only bots fill in
  if (d?.agree !== true || email.length > 254 || !/^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;.]{2,}$/.test(email)) return say(400);
  try {
    const known = await find(email); if (known.ok) return say(200, { ok: true }); if (known.status !== 404) throw Error('look up: ' + known.status);
    if (!await room()) return say(429);
    const stop = `https://c3esports.gg/api/unsubscribe?e=${encodeURIComponent(email)}&t=${await sign(email)}`, m = welcome({ code: env('OFFER_CODE'), address: env('MAIL_ADDRESS'), stop });
    const added = await add(email); if (!added.ok) throw Error('add: ' + added.status);
    const sent = await send(email, m, stop); if (!sent.ok) { await drop(email).catch(() => {}); throw Error('send: ' + sent.status); }      // so they can try again
    return say(200, { ok: true });
  } catch (e) { console.error('Sign-up:', e.message); return say(502); }
};
export const config = { path: '/api/signup', method: 'POST', rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
