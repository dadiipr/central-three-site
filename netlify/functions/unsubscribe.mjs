// The unsubscribe link in our emails. Opening it shows one button, so a mail scanner that opens links can't unsubscribe anyone by accident.
import { leave, ready, signed } from '../lib/mail.mjs';
const page = (title, body, status = 200) => new Response(`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#000;color:#fff;font:18px/1.55 "Helvetica Neue",Arial,sans-serif}main{padding:24px;max-width:520px}h1{font-size:36px;line-height:1.1}button{font:inherit;font-weight:700;min-height:50px;padding:0 24px;background:#fff;color:#000;border:0;border-radius:4px;cursor:pointer}a{color:#fff}</style></head><body><main><h1>${title}</h1>${body}</main></body></html>`, { status, headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'" } });
const help = '<p>Write to <a href="mailto:contact@c3esports.gg?subject=Unsubscribe">contact@c3esports.gg</a> and we’ll take you off the list.</p>';
export default async req => {
  const q = new URL(req.url).searchParams, email = (q.get('e') || '').toLowerCase();
  try { if (!ready() || !email || !await signed(email, q.get('t') || '')) return page('This link doesn’t work', help, 400); } catch (e) { console.error('Unsubscribe:', e.message); return page('That didn’t work', help, 502); }
  if (req.method === 'GET') return page('Unsubscribe?', '<p>You’ll stop getting news and offers from Central Three.</p><form method="post"><button>Unsubscribe</button></form>');
  try { const r = await leave(email); if (!r.ok && r.status !== 404) throw Error(r.status); return page('You’re unsubscribed', '<p>You won’t get any more news or offers from us.</p><p><a href="https://c3esports.gg">Back to our site</a></p>'); }
  catch (e) { console.error('Unsubscribe:', e.message); return page('That didn’t work', help, 502); }
};
export const config = { path: '/api/unsubscribe', method: ['GET', 'POST'], rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
