// Our AI. On Netlify's plan it runs through Netlify's own AI Gateway: Netlify fills in the key and address by itself and uses the plan's monthly credits, so there's no other account or bill.
// Only the score reader uses it, on match days. Nothing a visitor does can start it. The monthly cap below keeps it to a small part of those credits, so it can't use up what the website needs. Over the cap, or if we can't count, the AI rests and the site carries on without it.
import { getStore } from '@netlify/blobs';
const env = k => globalThis.Netlify?.env.get(k) || process.env[k] || '';
const CAP = { scores: 600 };                                                // looks at the stream, each month
export const aiReady = () => Boolean(env('ANTHROPIC_API_KEY'));
export async function allowed(kind) {
  try { const store = getStore({ name: 'ai-use', consistency: 'strong' }), key = `${kind}-${new Date().toISOString().slice(0, 7)}`, n = (await store.get(key, { type: 'json' }))?.n || 0; if (n >= CAP[kind]) return false; await store.setJSON(key, { n: n + 1 }); return true; }
  catch (e) { console.error('AI count:', e.message); return false; }
}
export async function claude(body, wait) {
  const r = await fetch((env('ANTHROPIC_BASE_URL') || 'https://api.anthropic.com').replace(/\/+$/, '') + '/v1/messages', { method: 'POST', signal: AbortSignal.timeout(wait), headers: { 'x-api-key': env('ANTHROPIC_API_KEY'), 'anthropic-version': '2023-06-01', 'content-type': 'application/json' }, body: JSON.stringify({ model: 'claude-haiku-5-5', ...body }) });
  if (!r.ok) throw Error('AI: ' + r.status); return ((await r.json()).content || []).filter(c => c.type === 'text').map(c => c.text).join('').trim();
}
