/* Shared by the page and the score reader: how matches are named, timed and counted. */
export const UNIT = { 'brawl-stars': 'Set', deadlock: 'Game', 'league-of-legends': 'Game' };      // the other games are played in maps
export const COUNT = { deadlock: 'thousand souls', 'league-of-legends': 'in kills' };              // here the number on screen doesn't decide who wins
export const KILLS = Object.keys(COUNT);
/* Game modes where the number on screen isn't a score you can win on by itself. need: this many ends the map. Without it, only the game's own final screen does, because both teams take turns and "1-2" can just mean checkpoints. draw: the map can end tied. */
export const MODES = {
  overwatch: { control: { name: 'Control', of: 'rounds', need: 2 }, flashpoint: { name: 'Flashpoint', of: 'points', need: 3 }, escort: { name: 'Escort', of: 'checkpoints', draw: true }, hybrid: { name: 'Hybrid', of: 'checkpoints', draw: true }, push: { name: 'Push', of: '' }, clash: { name: 'Clash', of: 'points' } },
  'marvel-rivals': { domination: { name: 'Domination', of: 'rounds', need: 2 }, convoy: { name: 'Convoy', of: 'checkpoints', draw: true }, convergence: { name: 'Convergence', of: 'checkpoints', draw: true } }
};
export const unit = t => UNIT[t.id] || 'Map';
export const matchId = (t, m) => [t.id, m.date, m.time || '', m.opponent || ''].join('|').toLowerCase();
/* Times in data.js are Eastern. */
export const when = m => { if (!m.time) return null; const utc = new Date(`${m.date}T${m.time}:00Z`), east = new Date(utc.toLocaleString('en-US', { timeZone: 'America/New_York' })), z = new Date(utc.toLocaleString('en-US', { timeZone: 'UTC' })); return new Date(utc.getTime() + (z - east)); };
const day = d => new Date(d).toLocaleDateString('en-CA', { timeZone: 'America/New_York' });
/* 'soon', 'today' (it can be on now) or 'over' */
export const phase = (m, now = Date.now()) => { const at = when(m); if (at) return now < at - 36e5 ? 'soon' : now < +at + 288e5 ? 'today' : 'over'; const d = day(now); return m.date > d ? 'soon' : m.date === d ? 'today' : 'over'; };

/* A player's name without the clan tag, spaces or capitals, so the scoreboard and the roster match. */
export const nameKey = n => String(n || '').toLowerCase().replace(/#.*$/, '').replace(/[^\p{L}\p{N}]/gu, '').replace(/^iii(?=.)/, '');
const ratio = (a, b) => (a / (b || 1)).toFixed(2);
/* Team record, from finished matches. */
export const record = ms => { const w = ms.filter(m => m.result === 'W').length, l = ms.filter(m => m.result === 'L').length; return { w, l, t: ms.filter(m => m.result === 'T').length, ratio: w + l ? ratio(w, l) : '' }; };
/* One player's numbers, from the finished matches they played in. played is { name: 'kills/deaths' }, or '' when only their place in the match is known. */
export function playerStats(ms, name) {
  const key = nameKey(name); if (!key) return {}; let k = 0, d = 0, any = false; const mine = [];
  for (const m of ms) { if (!m.result) continue; const hit = Object.entries(m.played || {}).find(([n]) => nameKey(n) === key); if (!hit) continue; mine.push(m); const x = /^(\d+)\s*\/\s*(\d+)$/.exec(hit[1]); if (x) { k += +x[1]; d += +x[2]; any = true; } }
  return { 'K/D ratio': any ? ratio(k, d) : '', 'W/L ratio': record(mine).ratio };
}
