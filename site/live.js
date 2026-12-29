/* Live stream and VODs on every team's page. */
import { SITE_TWITCH } from './twitch.js';
import { about } from './games.js';
import { matchId } from './match.js';
const KEY = 'c3-cookies', make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };
/* Optional cookies, which today means the Twitch player: it only loads by itself after the visitor accepts, in the cookie notice or on the opt-out page. Until then it waits for a click. */
let said = ''; try { said = localStorage.getItem(KEY) || ''; } catch { /* storage is off: remembered until they leave */ }
export const cookiesOk = { get asked() { return !!said; }, get on() { return said === 'on'; }, set(v) { said = v ? 'on' : 'off'; let kept = true; try { localStorage.setItem(KEY, said); } catch { kept = false; } dispatchEvent(new Event('cookiechoice')); return kept; }, clear() { said = ''; try { localStorage.removeItem(KEY); } catch { /* fine */ } dispatchEvent(new Event('cookiechoice')); } };
/* One check for the whole site: every 30 seconds while we're live, every 90 while we're not. Pages listen for 'livechange', so nothing needs a refresh. */
export let now = { live: false }; let clock = 0, turn = 0, sampling = false;
const tell = s => { const same = JSON.stringify(s) === JSON.stringify(now); now = s; if (!same) dispatchEvent(new Event('livechange')); };
async function check() { clearTimeout(clock); if (!document.hidden && !sampling) try { const r = await fetch('/api/live'); if (r.ok) tell(await r.json()); } catch { /* offline: try again next time */ } clock = setTimeout(check, now.live ? 30000 : 90000); }
export const startLive = real => { if (!SITE_TWITCH || !real) return; check(); document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); };
export const pretend = s => { sampling = !!s; if (s) now = s; else if (now.sample) now = { live: false }; };
export const liveFor = t => now.live && about(t, now.game);
/* The score our site read from the stream. A score in square brackets in the stream's title, such as [1-0 | 8-5], ours first, corrects it. */
export const liveScore = (t, m) => { const x = /\[\s*(\d{1,2})\s*[-–:]\s*(\d{1,2})\s*(?:[|,/]\s*(\d{1,3})\s*[-–:]\s*(\d{1,3})\s*)?\]/.exec(now.title || ''); if (x) return { us: +x[1], them: +x[2], round: x[3] ? `${+x[3]}–${+x[4]}` : '', rounds: [] };
  const s = now.score; if (!s || s.id !== matchId(t, m) || !s.rounds?.length) return null; const c = s.rounds.at(-1); return { us: s.us, them: s.them, round: c.won ? '' : `${c.us}–${c.them}`, mode: c.won ? '' : c.mode || '', rounds: s.rounds.filter(r => r.won), auto: true }; };
let results = null;
export const loadResults = (real, again) => (again ? results = null : 0, results ||= real ? fetch('/api/results').then(r => r.ok ? r.json() : {}).catch(() => ({})) : Promise.resolve({}));
let undo = null;
export function watchLive(box, team, sample) {
  undo?.(); turn++; let on = ''; if (!box) return;
  const link = (text, ghost) => { const a = make('a', 'btn small' + (ghost ? ' ghost' : ''), text); a.href = 'https://www.twitch.tv/' + SITE_TWITCH; a.target = '_blank'; a.rel = 'noopener'; return a; };
  const off = other => { const k = 'off' + (other || ''); if (on === k) return; on = k; box.className = 'live rest'; const row = [make('p', '', other ? `We’re live now, playing ${other}.` : `We’re not live with ${team.name} right now. When we are, the stream plays here.`), link(other ? 'Watch on Twitch' : 'Follow us on Twitch', !other)];
    if (other) return box.replaceChildren(...row);
    const a = link(''), i = make('img'); a.className = 'live-screen offline'; i.src = 'assets/twitch-offline.webp'; i.width = 3840; i.height = 2160; i.loading = 'lazy'; i.alt = 'Central Three eSports is offline. Open our Twitch channel'; a.append(i); box.replaceChildren(a, ...row); };
  const show = s => {
    if (on === 'live') { box.querySelector('.live-title').textContent = s.title || ''; return; } on = 'live'; box.className = 'live';
    const top = make('div', 'live-top'), screen = make('div', 'live-screen'); top.append(make('b', 'live-tag', 'Live'), make('span', 'live-title', s.title)); box.replaceChildren(top, screen, link('Watch on Twitch'));
    if (sample) return screen.append(make('p', '', 'Your Twitch stream plays here'));
    const play = () => { const f = make('iframe'); f.title = 'Central Three eSports live on Twitch'; f.allowFullscreen = true; f.allow = 'autoplay; fullscreen'; f.src = 'https://player.twitch.tv/?' + new URLSearchParams({ channel: SITE_TWITCH, parent: location.hostname, muted: 'true' }); screen.replaceChildren(f); }; box.append(make('p', 'muted quiet', 'The stream starts muted. Turn on the sound in the player.'));
    if (cookiesOk.on) return play();
    const wrap = make('div'), b = make('button', 'btn', 'Play the stream'); b.type = 'button'; b.onclick = play; wrap.append(b, make('p', '', 'Playing it lets Twitch use its own cookies.')); screen.append(wrap); addEventListener('cookiechoice', () => { if (cookiesOk.on && wrap.isConnected) play(); }, { once: true });
  };
  const draw = () => { liveFor(team) ? show(now) : off(now.live ? now.game || 'something new' : ''); };
  draw(); addEventListener('livechange', draw); undo = () => { removeEventListener('livechange', draw); undo = null; };
}
export const stopLive = () => { undo?.(); turn++; };
/* A video lands here when its title says VOD and names the game. Older ones can be added by hand in data.js. */
let asked = null;
const load = () => asked ||= fetch('/api/vods').then(r => r.ok ? r.json() : { vods: [] }).then(d => d.vods || []).catch(() => { asked = null; return []; });
export async function listVods(box, team, sample) {
  const mine = turn, day = d => { const t = new Date(d); return isNaN(t) ? '' : t.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  const draw = list => { if (!list.length) return; const ul = make('ul', 'plain vods');
    for (const v of list) { const li = make('li'), a = make('a'); a.href = v.url; a.target = '_blank'; a.rel = 'noopener'; a.append(make('span', 'vod-from', v.from), make('b', '', v.title), make('span', 'muted', day(v.date))); li.append(a); ul.append(li); } box.replaceChildren(ul); };
  const hand = (team.vods || []).map(v => ({ ...v, from: /twitch\.tv/.test(v.url) ? 'Twitch' : 'YouTube' }));
  if (sample) return draw([{ title: `Example: ${team.name} VOD vs. Team name`, url: 'https://www.twitch.tv/' + SITE_TWITCH, date: '2027-01-16T12:00:00Z', from: 'Twitch' }, { title: `Example: Central Three ${team.name} scrim VOD`, url: 'https://www.youtube.com/@c3esportsgg', date: '2027-01-12T12:00:00Z', from: 'YouTube' }]);
  draw(hand); const all = (await load()).filter(v => about(team, v.title)), seen = new Set(all.map(v => v.url)); if (mine !== turn) return;
  draw([...all, ...hand.filter(v => !seen.has(v.url))].sort((a, b) => String(b.date).localeCompare(String(a.date))));
}
