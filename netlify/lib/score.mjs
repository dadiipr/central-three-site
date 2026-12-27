// Turns single looks at the stream into a match score. It only calls a map or a match finished when that's certain. If it isn't, it says nothing.
import { KILLS, MODES, nameKey } from '../../site/match.js';
const int = n => Number.isInteger(n) && n >= 0 && n < 1000;
const DONE = {                                                               // scores that end a map or a set
  'brawl-stars': (a, b) => a === 2 && b <= 1,
  valorant: (a, b) => a === 13 && b <= 11 || a > 13 && a - b === 2,
  'counter-strike-2': (a, b) => a === 13 && b <= 11 || a >= 16 && (a - 16) % 3 === 0 && a - b >= 2 && a - b <= 4,
  'rainbow-6-siege': (a, b) => a === 7 && b <= 5 || a === 8 && b >= 6
};
// How a match is won. Best of 3: first to 2. An even number, such as Best of 2, means every map is played and it can end in a tie; that's written as a negative number.
export const need = m => { const n = +(/best of (\d+)/i.exec(m.format || '')?.[1] || 0); return n % 2 ? (n + 1) / 2 : -n; };
const decided = (s, target) => { const t = tally(s); return target > 0 ? Math.max(t.us, t.them) >= target : target < 0 && s.rounds.length >= -target && s.rounds.every(r => r.won); };
export const tally = s => ({ us: s.rounds.filter(r => r.won === 'us').length, them: s.rounds.filter(r => r.won === 'them').length });
// When what we counted and what the stream shows disagree twice, we show the stream's own count and never publish a result by ourselves.
export const shown = s => { const c = s.rounds.at(-1), t = tally(s); return s.doubt > 1 ? { us: s.seen?.us ?? t.us, them: s.seen?.them ?? t.them, rounds: c && !c.won ? [c] : [], sure: !!s.seen } : { ...t, rounds: s.rounds, sure: true }; };
// Kills and deaths are followed through the whole map from any player table on screen. The final scoreboard wins. If it never shows, the last numbers seen in the second half count.
// Impossible ones are dropped: nobody dies more than once a round, and totals never go down.
function people(s, c, r, game, roster) {
  const rounds = DONE[game] && game !== 'brawl-stars' ? c.us + c.them : 0;
  for (const p of r.players || []) { const key = nameKey(p.name); if (!roster.includes(key)) continue; (s.seenPlayers ||= {})[key] = 1;
    const was = c.last?.[key]; if (rounds && (p.d > rounds || p.k > rounds * 5) || was && (p.k < was[0] || p.d < was[1])) continue;
    (c.last ||= {})[key] = [p.k, p.d, r.us + r.them]; if (c.won && r.us === c.us && r.them === c.them) (c.kd ||= {})[key] = [p.k, p.d]; }
}
const numbers = (r, key) => r.kd?.[key] || (r.last?.[key]?.[2] >= (r.us + r.them) / 2 ? r.last[key] : null);
const same2 = (a, b) => a.us === b.us && a.them === b.them;
function check(s, before, won) { if (!won || !int(won.us) || !int(won.them) || won.us > 9 || won.them > 9) return s; if (!same2(won, before) && !same2(won, tally(s))) s.doubt++; s.seen = won; return s; }
export function advance(old, r, game, target, roster = []) {
  const s = old ? structuredClone(old) : { rounds: [], low: 0, doubt: 0 }, t = tally(s);
  if (!r || r.sure !== true || r.scoreboard !== true || !int(r.us) || !int(r.them) || game !== 'deadlock' && Math.max(r.us, r.them) > 199) return s;
  let c = s.rounds.at(-1);
  // Decided: only the last map's player numbers can still come in.
  if (decided(s, target)) { if (c?.won) people(s, c, r, game, roster); return s; }
  const lower = c && (game === 'deadlock' ? r.us + r.them < (c.us + c.them) / 2 : r.us < c.us || r.them < c.them), other = c && r.mode && c.mode && r.mode !== c.mode, same = c && r.us === c.us && r.them === c.them;
  if (c?.won && !lower && !other) { people(s, c, r, game, roster); return check(s, t, r.won); }                                            // still showing the finished one
  if (lower || other) { if (!other && r.us + r.them >= c.us + c.them) { s.doubt++; return s; } if (++s.low < 2) return s; c = null; }      // a new map, once two looks agree
  s.low = 0; if (!c) s.rounds.push(c = { us: 0, them: 0, won: '', ...(r.mode ? { mode: r.mode } : {}) }); if (!same) { c.us = r.us; c.them = r.them; }
  const [hi, lo] = r.us >= r.them ? [r.us, r.them] : [r.them, r.us], lead = r.us > r.them ? 'us' : r.them > r.us ? 'them' : '', said = ['us', 'them'].includes(r.winner) && r.over === true ? r.winner : '';
  const rule = MODES[game]?.[c.mode];
  if (DONE[game]) { if (DONE[game](hi, lo)) c.won = lead; }
  else if (rule?.need) { if (hi === rule.need && lo < hi) c.won = lead; }                             // enough rounds or points: won, whatever else the screen says
  else if (rule?.draw && r.over === true && r.winner === 'draw') { if (!lead) c.won = 'draw'; } else if (said && (KILLS.includes(game) || !lead || said === lead)) c.won = said;
  people(s, c, r, game, roster); return check(s, t, r.won);
}
// A result is only published when every map has a known winner and one side has won enough of them.
export function result(s, game, target) {
  if (!s || !target || s.doubt > 1 || s.rounds.some(r => !r.won)) return null; const t = tally(s); if (target > 0 ? Math.max(t.us, t.them) !== target : s.rounds.length !== -target) return null;
  return { result: t.us > t.them ? 'W' : t.us < t.them ? 'L' : 'T', score: `${t.us}-${t.them}`, rounds: s.rounds.map(r => KILLS.includes(game) ? (r.won === 'us' ? 'W' : 'L') : `${r.us}-${r.them}`), played: Object.fromEntries(Object.keys(s.seenPlayers || {}).map(key => { const kd = s.rounds.map(r => numbers(r, key)).filter(Boolean); return [key, kd.length ? `${kd.reduce((n, x) => n + x[0], 0)}/${kd.reduce((n, x) => n + x[1], 0)}` : '']; })) };
}
