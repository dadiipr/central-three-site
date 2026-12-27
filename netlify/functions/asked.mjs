// Counts which common topics people ask the chat about, so the most asked ones show first. Only the topic is counted, never the words or who asked. Address: /api/asked
import { getStore } from '@netlify/blobs';
import { reply } from '../lib/twitch.mjs';
const TOPICS = ['join', 'partner', 'offer', 'store', 'creator', 'watch', 'schedule', 'contact', 'about', 'privacy', 'report'];
const say = s => new Response(null, { status: s, headers: { 'Cache-Control': 'no-store' } });
export default async req => {
  try {
    const store = getStore({ name: 'asked', consistency: req.method === 'POST' ? 'strong' : 'eventual' });
    if (req.method === 'GET') return reply(await store.get('counts', { type: 'json' }) || {}, 600);
    const from = req.headers.get('origin'); if (!from || new URL(from).host !== new URL(req.url).host) return say(403);
    const id = (await req.text()).slice(0, 20); if (!TOPICS.includes(id)) return say(400);
    const c = await store.get('counts', { type: 'json' }) || {}; c[id] = (c[id] || 0) + 1; await store.setJSON('counts', c); return say(204);
  } catch (e) { console.error('Asked:', e.message); return req.method === 'GET' ? reply({}, 60) : say(502); }
};
export const config = { path: '/api/asked', method: ['GET', 'POST'], rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ['ip', 'domain'] } };
