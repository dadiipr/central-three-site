// Keeps score by itself. On match day, while we stream that game, it looks at Twitch's picture of the stream and asks our AI to read the scoreboard.
// Runs every 3 minutes, and stops right away when no match is on, so it uses almost none of the plan's credits. Twitch only refreshes the picture every few minutes, so scores run a little behind.
import { createHash } from 'node:crypto';
import { getStore } from '@netlify/blobs';
import { SITE } from '../lib/site.mjs';
import { SITE_TWITCH } from '../../site/twitch.js';
import { matchId, nameKey, phase, unit } from '../../site/match.js';
import { about } from '../lib/games.mjs';
import { twitch, ready } from '../lib/twitch.mjs';
import { aiReady, allowed, claude } from '../lib/ai.mjs';
import { question, sides } from '../lib/look.mjs';
import { advance, result, need, shown } from '../lib/score.mjs';
async function read(picture, t, m, s) {
  const text = await claude({ max_tokens: 1500, messages: [{ role: 'user', content: [{ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: picture.toString('base64') } }, { type: 'text', text: question(t, m, unit(t), s?.rounds.at(-1)) }] }] }, 18000); try { return sides(JSON.parse(/\{[^{}]*\}/.exec(text)[0]), t.id); } catch { return null; }
}
// A finished match stays open for 15 more minutes, only so the last scoreboard's player numbers can be added.
const open = d => !d || Date.now() - d.at < 9e5;
export default async () => {
  const today = SITE.teams.flatMap(t => t.matches.filter(m => !m.result && phase(m) === 'today').map(m => ({ t, m }))); if (!today.length || !SITE_TWITCH || !ready() || !aiReady()) return;
  try {
    const live = (await twitch('streams?user_login=' + encodeURIComponent(SITE_TWITCH))).find(x => x.type === 'live'), store = getStore({ name: 'scores', consistency: 'strong' }); if (!live) return;
    const done = await store.get('results', { type: 'json' }) || {}, one = today.filter(x => about(x.t, live.game_name) && open(done[matchId(x.t, x.m)])).sort((a, b) => (a.m.time || '').localeCompare(b.m.time || ''))[0]; if (!one) return;
    const { t, m } = one, id = matchId(t, m), old = await store.get('now', { type: 'json' }), mine = old?.id === id ? old : null;
    const p = await fetch(`https://static-cdn.jtvnw.net/previews-ttv/live_user_${SITE_TWITCH}-1920x1080.jpg?t=${Date.now()}`, { signal: AbortSignal.timeout(6000) }); if (!p.ok || !/^image\/jpeg/.test(p.headers.get('content-type') || '')) return;
    const picture = Buffer.from(await p.arrayBuffer()), print = createHash('sha256').update(picture).digest('hex'); if (picture.length > 4e6 || mine?.print === print || !await allowed('scores')) return;
    const target = need(m), state = advance(mine?.state, await read(picture, t, m, mine?.state), t.id, target, t.players.filter(p => p.name).map(p => nameKey(p.name))), end = result(state, t.id, target), n = shown(state);
    await store.setJSON('now', { id, print, state, ...n, at: Date.now() });
    if (end) { done[id] = { ...end, at: done[id]?.at || Date.now() }; await store.setJSON('results', done); }
  } catch (e) { console.error('Score:', e.message); }
};
export const config = { schedule: '*/3 * * * *' };
