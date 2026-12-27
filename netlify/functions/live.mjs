// Is our Twitch channel live, and on which game? Address: /api/live
import { SITE_TWITCH } from '../../site/twitch.js';
import { getStore } from '@netlify/blobs';
import { twitch, ready, reply } from '../lib/twitch.mjs';
// The latest score from watch.mjs, if it's fresh
const score = async () => { try { const s = await getStore('scores').get('now', { type: 'json' }); return s && s.sure && Date.now() - s.at < 72e5 ? { id: s.id, us: s.us, them: s.them, rounds: s.rounds.map(({ us, them, won, mode }) => ({ us, them, won, mode })) } : undefined; } catch { return undefined; } };
export default async () => {
  if (!SITE_TWITCH || !ready()) return reply({ live: false, ready: false }, 60);
  try {
    const s = (await twitch('streams?user_login=' + encodeURIComponent(SITE_TWITCH))).find(x => x.type === 'live');
    return reply(s ? { live: true, ready: true, game: String(s.game_name), title: String(s.title).slice(0, 200), score: await score() } : { live: false, ready: true }, s ? 20 : 60);
  } catch (e) { console.error(e.message); return reply({ live: false, ready: false }, 60); }
};
export const config = { path: '/api/live', method: 'GET' };
