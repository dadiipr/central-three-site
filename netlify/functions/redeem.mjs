// Checks a store code. Address: /api/redeem. The real code (OFFER_CODE) lives only in Netlify's settings, and the page is only ever told yes or no.
// Tries are limited, so nobody can guess their way to it. Shopify still has the final say at checkout, including one use per customer.
import { createHash, timingSafeEqual } from 'node:crypto';
import { env } from '../lib/mail.mjs';
const say = (status, body = {}) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
const clean = v => createHash('sha256').update(String(v).trim().toUpperCase()).digest();
export default async req => {
  const from = req.headers.get('origin'); if (!from || new URL(from).host !== new URL(req.url).host) return say(403);
  if (!env('OFFER_CODE')) return say(503);
  let code; try { const t = await req.text(); if (t.length > 200) return say(413); code = JSON.parse(t).code; } catch { return say(400); }
  return typeof code === 'string' && code.trim() ? say(200, { ok: timingSafeEqual(clean(code), clean(env('OFFER_CODE'))) }) : say(400);
};
export const config = { path: '/api/redeem', method: 'POST', rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
