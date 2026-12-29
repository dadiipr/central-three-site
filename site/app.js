import { startEye } from './eye.js';
import { mark, movable } from './pop.js';
import { startFlag } from './flag.js';
import { router } from './pages.js';
import { LEGAL, legalPage } from './legal.js';
import { SITE_TWITCH } from './twitch.js';
import { watchLive, stopLive, listVods, cookiesOk, startLive, pretend, liveFor, liveScore, loadResults } from './live.js';
import { when, phase, unit, matchId, COUNT, KILLS, MODES, record, playerStats } from './match.js';
import { AGES, older, joinList } from './ages.js';
import { signup } from './signup.js';
import { chat } from './chat.js';
import { trial, readLogo, flatten, onJersey } from './tryout.js';
const S = window.SITE, $ = i => document.getElementById(i), all = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const out = 'target="_blank" rel="noopener"', MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* Every page has a real address, such as /valorant. The private preview can't have those, so there it goes by # instead. */
const REAL = /(^|\.)c3esports\.gg$|\.netlify\.app$|^localhost$|^127\./.test(location.hostname), { page, link, key } = router(S);

/* Twitch sits between Instagram and X, once its name is in twitch.js */
if (SITE_TWITCH) S.socials = Object.fromEntries(Object.entries(S.socials).flatMap(([n, u]) => n === 'X' ? [['Twitch', 'https://www.twitch.tv/' + SITE_TWITCH], [n, u]] : [[n, u]]));

/* shared links */
all('[data-discord]').forEach(a => a.href = S.discord);
$('owners').innerHTML = S.owners.map(o => `<li>${esc(o.name)}${o.tag ? ` <span>(${esc(o.tag)})</span>` : ''}</li>`).join('');
all('[data-mail]').forEach(a => { a.href = 'mailto:' + S.email; a.textContent = S.email; });
$('legal-links').innerHTML = Object.entries(LEGAL).map(([k, p]) => `<li><a href="/${k}">${esc(p.name)}</a></li>`).join('');
all('[data-mail-partner]').forEach(a => a.href = `mailto:${S.email}?subject=Partnership`);
const links = [['Discord', S.discord], ...Object.entries(S.socials)].map(([n, u]) => `<li><a href="${esc(u)}" ${out}>${esc(n)}</a></li>`).join('');
$('contact-links').innerHTML = links; $('foot-links').innerHTML = links + `<li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>`;

/* store: we never take a payment here. Checkout opens Shopify in the same tab, secure addresses only, and carries the code along. */
const SHOP = /^https:\/\//.test(S.storeUrl || '') ? S.storeUrl.replace(/\/+$/, '') : ''; let redeemed = '';
const checkout = () => { const b = $('checkout'); b.disabled = !SHOP; $('checkout-tag').hidden = !!SHOP; if (SHOP) b.onclick = () => location.assign(redeemed ? `${SHOP}/discount/${encodeURIComponent(redeemed)}?redirect=/` : SHOP); };
/* our server checks the code, so the real one is never in these files. The private preview has no server: there, TEST stands in for a working code. */
const codeSays = (t, kind = '') => { const n = $('code-note'); n.textContent = t; n.className = 'hint ' + kind; $('code').setAttribute('aria-invalid', kind === 'bad'); };
$('code').oninput = () => { if (!redeemed) codeSays('Have a code from our welcome email? Enter it here.'); };
$('redeem').onsubmit = async e => { e.preventDefault(); const b = e.target.querySelector('button'), c = $('code').value.trim().toUpperCase(); redeemed = ''; if (b.disabled) return; if (!c) return codeSays('Please enter a code.', 'bad');
  b.disabled = true; codeSays('Checking your code'); let ok = false, wrong = '';
  try { if (!REAL) ok = c === 'TEST'; else if (/^[A-Z0-9_-]{3,24}$/.test(c)) { const r = await fetch('/api/redeem', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: c }) }); if (r.ok) ok = (await r.json()).ok === true; else wrong = r.status === 429 ? 'That’s a lot of tries. Please wait a minute and try again.' : 'We can’t check codes right now. Please try again later.'; } }
  catch { wrong = 'We couldn’t reach the site. Please check your connection and try again.'; }
  b.disabled = false; if (wrong) return codeSays(wrong, 'bad'); if (!ok) return codeSays('This isn’t a redeemable code. Please check the spelling and try again.' + (REAL ? '' : ' (Private preview: type TEST to see a working code.)'), 'bad');
  redeemed = c; codeSays(`Code redeemed successfully! You get ${S.offer.text}${SHOP ? '. Shopify takes it off at checkout.' : ' once the store opens. Keep your code until then.'}`, 'good'); };
if (SHOP) { $('store-text').textContent = 'Shop official Central Three gear. Payment happens on Shopify.'; $('checkout-note').textContent = 'You’ll finish your order on Shopify. No payment is ever made on this site.';
  const b = $('store-btn'); b.href = SHOP; b.textContent = 'Shop now'; b.removeAttribute('target'); }
all('[data-signup]').forEach(b => signup(b, S.offer.text, REAL, S.offer.open, S.discord)); all('[data-open]').forEach(e => { e.hidden = (e.dataset.open === 'yes') !== !!S.offer.open; }); $('join-list').innerHTML = joinList(S);
all('[data-to]').forEach(b => b.onclick = () => $(b.dataset.to).scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }));
checkout();

/* home */
startEye($('eye')); startFlag($('flag'));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
$('team-links').innerHTML = S.teams.map(t => `<a href="${link('team-' + t.id)}">${esc(t.name)}</a>`).join('') + `<a class="cta" href="${link('join')}">Join our team</a>`;
$('lineup').innerHTML = S.teams.map(t => `<a class="game" href="${link('team-' + t.id)}" draggable="false"><span class="fig">${mark(t)}</span><strong>${esc(t.name)}</strong><small>${t.est && t.players.every(p => p.name) ? `EST. ${esc(t.est)}` : 'Roster TBD'}</small></a>`).join('');
all('.game').forEach(g => movable(g, calm));
const markHome = () => all('.game').forEach((g, i) => { const on = liveFor(S.teams[i]), had = g.querySelector('.live-tag'); if (on && !had) { const b = document.createElement('span'); b.className = 'live-tag'; b.textContent = 'Live'; g.append(b); } if (!on) had?.remove(); }); addEventListener('livechange', markHome);
const slot = (p, spot) => trial.shape && trial.spot === spot ? `<span class="partner on trying"><img src="${trial.url}" alt="Your logo"><small>Your preview</small></span>` : p ? `<a class="partner on" href="${esc(p.url)}" ${out} aria-label="${esc(p.name)}, opens their website"><img src="${esc(p.logo)}" alt="${esc(p.name)}"></a>` : `<a class="partner" href="${link('contact-partnership')}" aria-label="Open partner spot. Contact us about a partnership">?</a>`;
const spots = () => all('[data-spots]').forEach(e => e.innerHTML = S[e.dataset.spots].map((p, i) => slot(p, e.dataset.spots + '-' + i)).join('')); spots();
/* signed partners only, straight from data.js, so previews and open spots never show here */
$('current').innerHTML = [...S.partnersFront, ...S.partnersBack].filter(Boolean).map(p => `<li><a href="${esc(p.url)}" ${out}><span class="partner on"><img src="${esc(p.logo)}" alt=""></span><span><b>${esc(p.name)}</b>${p.about ? `<small>${esc(p.about)}</small>` : ''}<u>${esc(new URL(p.url).hostname.replace(/^www\./, ''))}</u></span></a></li>`).join('');

/* team pages */
const ghost = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="76" r="40" style="fill:var(--ghost)"/><path d="M18 200c4-52 36-76 82-76s78 24 82 76z" style="fill:var(--ghost)"/><text x="100" y="95" text-anchor="middle" font-size="54" font-weight="800"  font-family="Archivo,Arial" style="font-stretch:125%;fill:var(--ghost-ink)">?</text></svg>`;
const STATS = ['K/D ratio', 'W/L ratio'];                                // shown after Rank, for every game
const nick = p => p.name ? `${S.clanTag} ${p.name}` : 'TBD';
const ORDER = ['Instagram', 'Twitch', 'X', 'YouTube'];
const socials = p => { const soc = p.socials || {}, names = [...ORDER, ...Object.keys(soc).filter(n => !ORDER.includes(n))];
  return `<ul class="plain">${names.map(n => soc[n] ? `<li><a href="${esc(soc[n])}" ${out}>${esc(n)}</a></li>` : p.name ? '' : `<li class="off">${esc(n)} TBD</li>`).join('')}</ul>`; };
const coach = p => p.assignment === 'Coach', joined = p => `<p class="joined">Joined: <b>${esc(p.joined || 'TBD')}</b></p>`;
const bio = (t, p, ms) => `<div><h3>${esc(nick(p))}</h3><p>${p.bio ? esc(p.bio) : `This spot is open. The biography is added when the ${coach(p) ? 'coach' : 'player'} is announced.`}</p>${socials(p)}</div>
    ${coach(p) ? '' : `<div><dl><div><dt>Rank</dt><dd>${p.rank || !p.tracker ? esc(p.rank || 'TBD') : `<a href="${esc(p.tracker)}" ${out}>On tracker</a>`}</dd></div>${(n => STATS.map(s => `<div><dt>${esc(s)}</dt><dd>${esc(p.stats?.[s] || n[s] || 'TBD')}</dd></div>`).join(''))(playerStats(ms, p.name))}</dl>
    ${p.tracker ? `<a class="btn small" href="${esc(p.tracker)}" ${out}>Full stats on tracker</a>` : '<p class="off" style="margin:14px 0 0">Tracker link TBD</p>'}</div>`}${joined(p)}`;
const card = (p, i, name, rows) => `<button class="player" data-i="${i}" aria-expanded="false"><span class="shot">${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : ghost}</span><b>${esc(name)}</b>${rows.map(([k, v]) => `<span class="l">${k} <i>${esc(v || 'TBD')}</i></span>`).join('')}</button>`;
/* cards that open a panel under their row */
function drawer(grid, html, cls = '') {
  let openCard = null, panel = null, gw = 0;
  const place = () => { const cards = all('.player', grid), top = openCard.offsetTop; cards.filter(c => c.offsetTop === top).pop().after(panel); };
  grid.onclick = e => { const c = e.target.closest('.player'); if (!c) return; const same = c === openCard; panel?.remove(); openCard?.setAttribute('aria-expanded', 'false'); openCard = panel = null; if (same) return;
    openCard = c; c.setAttribute('aria-expanded', 'true'); panel = document.createElement('div'); panel.className = 'bio ' + (typeof cls === 'function' ? cls(+c.dataset.i) : cls); panel.innerHTML = html(+c.dataset.i); place(); panel.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
  const close = () => { panel?.remove(); openCard?.setAttribute('aria-expanded', 'false'); openCard = panel = null; };
  /* a click anywhere else, or Escape, closes it */
  const away = e => { if (!grid.isConnected) { removeEventListener('click', away); removeEventListener('keydown', esc2); return; } if (openCard && !e.target.closest('.player,.bio')) close(); }, esc2 = e => { if (e.key === 'Escape' && openCard) { const c = openCard; close(); c.focus(); } };
  addEventListener('click', away); addEventListener('keydown', esc2);
  new ResizeObserver(() => { if (openCard && grid.clientWidth && grid.clientWidth !== gw) { panel.remove(); place(); } gw = grid.clientWidth; }).observe(grid);
}
/* creators */
$('creators').innerHTML = S.creators.map((p, i) => card(p, i, p.name || 'TBD', [['Category', p.category]])).join('');
drawer($('creators'), i => { const p = S.creators[i]; return `<div><h3>${esc(p.name || 'TBD')}</h3><p>${p.bio ? esc(p.bio) : 'This spot is open. The biography is added when the creator is announced.'}</p>${socials(p)}</div>${joined(p)}`; }, 'solo');
/* matches: Eastern time in data.js, shown in the visitor's own time zone */
const crest = m => m.logo ? `<img src="${esc(m.logo)}" alt="">` : `<span class="initials" aria-hidden="true">${esc((m.opponent || '?').split(/\s+/).map(w => w[0]).join('').slice(0, 3).toUpperCase())}</span>`;
const won = (us, them) => us > them ? 'Won' : us < them ? 'Lost' : 'Tied';
const pair = s => (/^\s*(\d+)\s*[-–:]\s*(\d+)\s*$/.exec(s || '') || []).slice(1).map(Number);
/* on now: we're streaming this game, and this is today's match */
const isOn = (t, m) => !m.result && !!liveFor(t) && phase(m) === 'today';
/* what the number on the current map means, so checkpoints never look like wins */
const now = (t, s) => { const u = unit(t).toLowerCase(), k = MODES[t.id]?.[s.mode]; return ` Current ${u}: ${k ? k.name + (k.of ? `, ${s.round} in ${k.of}` : '') : s.round + (COUNT[t.id] ? ' ' + COUNT[t.id] : '')}`; };
const ticket = (t, m, on) => { const at = when(m), d = at || new Date(m.date + 'T12:00:00'), f = o => d.toLocaleString('en-US', o), sure = u => /^https:\/\//.test(u || ''), foe = m.opponent || 'TBD', s = on && liveScore(t, m), late = !m.result && !on && phase(m) === 'over', list = s?.auto ? s.rounds.map(x => KILLS.includes(t.id) ? (x.won === 'us' ? 'W' : 'L') : `${x.us}-${x.them}`) : m.result ? m.rounds : [], end = m.result && pair(m.score);
  const head = m.result === 'W' ? 'Central Three won' : m.result === 'L' ? `${foe} won` : m.result === 'T' ? 'It’s a tie' : '', mid = on ? (s ? `<strong class="score">${s.us}–${s.them}</strong>` : '<strong class="vs">VS</strong>') : m.result ? `<strong class="score">${esc((m.score || m.result).replace('-', '–'))}</strong>` : '<strong class="vs">VS</strong>';
  const rounds = list?.length ? `<ol class="rounds" aria-label="Score by ${unit(t).toLowerCase()}">${list.map((x, i) => { const [a, b] = pair(x), w = a === undefined ? { W: 'Won', L: 'Lost' }[x] || '' : won(a, b); return `<li class="${w.toLowerCase()}"><span>${unit(t)} ${i + 1}</span><b>${a === undefined ? '' : `${a}–${b}`}</b><em>${w}</em></li>`; }).join('')}</ol>` : '';
  const lead = !s ? 'The match is on now.' : (s.us === s.them ? 'It’s tied.' : `${s.us > s.them ? 'Central Three' : foe} leads.`) + (s.round ? now(t, s) : '');
  return `<article class="ticket${m.result ? ' done' : ''}${on ? ' on' : ''}"><div class="when"><span>${f({ weekday: 'long' })}</span><div class="day"><b>${f({ month: 'short', day: 'numeric' })}</b>${on ? '<button type="button" class="live-tag" data-jump="Livestream" aria-label="Live now. Go to the livestream">Live now</button>' : ''}</div><span>${at ? f({ hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }) : f({ year: 'numeric' })}</span></div>
    <div class="versus"><div class="side${m.result === 'W' ? ' winner' : ''}"><img class="ours" src="assets/central-three-logo-white.svg" alt=""><b>Central Three</b></div>${mid}<div class="side${m.result === 'L' ? ' winner' : ''}">${crest(m)}<b>${esc(foe)}</b></div></div>
    <div class="about"><b>${esc(m.event || 'Match')}</b>${m.format ? `<span>${esc(m.format)}</span>` : ''}${at || m.result || on ? '' : '<span>Time TBD</span>'}${sure(m.vod) ? `<a href="${esc(m.vod)}" ${out}>Watch VOD</a>` : ''}</div>
    ${on ? `<p class="call">${esc(lead)}${s?.auto ? '<small>Read automatically from the stream. It can run a few minutes behind.</small>' : ''}</p>` : late ? '<p class="call">The final score isn’t in yet.</p>' : head ? `<p class="call">${esc(head)}${end.length ? `${m.result === 'T' ? ',' : ''} ${Math.max(...end)}–${Math.min(...end)}` : ''}</p>` : ''}${rounds}</article>`; };
let undoTeam = null;
function team(t) {
  const sample = !REAL && t.id === 'valorant', today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/New_York' }), example = sample && !t.matches.length ? [{ date: today, event: 'Event name', format: 'Best of 3', opponent: 'Other team' }, { date: '2027-01-15', time: '19:00', event: 'Event name', format: 'Best of 3', opponent: 'Other team' }, { date: '2026-12-19', time: '20:00', event: 'Event name', format: 'Best of 3', opponent: 'Other team', result: 'W', score: '2-1', rounds: ['13-9', '8-13', '13-11'] }, { date: '2026-12-12', time: '20:00', event: 'Event name', format: 'Best of 3', opponent: 'Other team', result: 'L', score: '0-2', rounds: ['10-13', '7-13'] }] : null;
  pretend(sample ? { live: true, sample: true, game: t.name, title: 'Example: Valorant vs Other team', score: { id: matchId(t, { date: today, opponent: 'Other team' }), us: 1, them: 0, rounds: [{ us: 13, them: 9, won: 'us' }, { us: 8, them: 5, won: '' }] } } : null);
  /* everything that changes when a match ends: worked out again each time results come in, without touching the stream */
  let ms, soon, past, got = {}; const key = m => m.date + (m.time || ''), over = m => m.result || phase(m) === 'over';
  const sort = () => { ms = example || t.matches.map(m => m.result || !got[matchId(t, m)] ? m : { ...m, ...got[matchId(t, m)] }); soon = ms.filter(m => !over(m)).sort((a, b) => key(a).localeCompare(key(b))); past = ms.filter(over).sort((a, b) => key(b).localeCompare(key(a))); }; sort();
  const day = d => { const [, m, n] = d.split('-'); return `${MON[m - 1]} ${+n}`; }, tag = sample && !t.matches.length ? '<p class="muted">Examples, only in your private preview. Your live site shows real matches or “No matches scheduled yet.”</p>' : '';
  $('v-team').innerHTML = `<section class="team-top"><div><h1>${esc(t.name)}</h1><dl class="record"><div><dt>Wins and Losses</dt><dd id="r-wl"></dd></div><div><dt>W/L ratio</dt><dd id="r-ratio"></dd></div><div><dt>Next match</dt><dd id="r-next"></dd></div></dl><div class="jump" role="group" aria-label="On this page">${['Roster', 'Livestream', 'Schedule', 'Results', 'VODs'].map(n => `<button type="button" data-jump="${n}">${n}</button>`).join('')}<a class="cta" href="${link('contact-join')}" data-game="${t.id}">Join our team</a></div></div>${t.logo ? `<div class="fig" id="team-mark">${mark(t)}</div>` : ''}</section>
  <section class="wrap"><h2>Roster</h2><p class="lead">Select a coach or player to learn more about them.</p><div class="roster" id="roster">${t.players.map((p, i) => card(p, i, nick(p), [['Assignment', p.assignment], ...(coach(p) ? [] : [['Role', p.role]])])).join('')}</div></section>
  <section class="wrap tight"><h2>Livestream</h2><div class="live rest" id="live"></div></section>
  <section class="wrap tight"><h2>Schedule</h2>${tag}<div class="tickets" id="soon" aria-live="polite"></div></section>
  <section class="wrap tight" id="past"><h2>Results</h2><div class="tickets"></div></section>
  <section class="wrap tight"><h2>VODs</h2><p class="lead">Replays of our ${esc(t.name)} matches and streams.</p><div id="vods"><div class="empty"><p>No ${esc(t.name)} VODs yet. Replays are listed here once they’re available.</p></div></div><p class="acts channels">${SITE_TWITCH ? `<a class="btn small" href="https://www.twitch.tv/${SITE_TWITCH}" ${out}>Our Twitch channel</a>` : ''}<a class="btn small" href="${esc(S.socials.YouTube)}" ${out}>Our YouTube channel</a></p>
  <h3>Other teams</h3><div class="others">${S.teams.filter(o => o !== t).map(o => `<a class="btn small ghost" href="${link('team-' + o.id)}">${esc(o.name)}</a>`).join('')}</div></section>`;
  const jump = $('v-team').querySelector('.jump'), none = '<div class="empty"><p><b>No matches scheduled yet.</b></p><p>Dates, times and opponents are listed here once they’re confirmed.</p></div>', put = (el, html) => { if (el.was !== html) el.innerHTML = el.was = html; };
  const fresh = () => { sort(); const on = soon.find(m => isOn(t, m)), real = example ? [] : ms, w = record(real), next = example ? null : soon[0];
    $('r-wl').textContent = `${w.w}–${w.l}` + (w.t ? `–${w.t}` : ''); $('r-ratio').textContent = w.ratio || 'TBD'; $('r-next').textContent = next ? day(next.date) : 'TBD';
    put($('soon'), [...(on ? [on] : []), ...soon.filter(m => m !== on)].map(m => ticket(t, m, m === on)).join('') || none); put($('past').querySelector('.tickets'), past.map(m => ticket(t, m)).join('')); $('past').hidden = jump.querySelector('[data-jump=Results]').hidden = !past.length;
    jump.querySelector('[data-jump=Livestream]').classList.toggle('on', !!liveFor(t)); };
  /* a match that just ended: look for its result now, and once more after the short cache runs out */
  let later = 0; const pull = again => loadResults(REAL, again).then(g => { if (at === 'team-' + t.id && jump.isConnected) { got = g; fresh(); } }), news = () => { fresh(); if (example || !soon.some(m => phase(m) === 'today')) return; pull(true); clearTimeout(later); later = setTimeout(() => pull(true), 75000); };
  undoTeam?.(); fresh(); pull(); addEventListener('livechange', news); undoTeam = () => { removeEventListener('livechange', news); clearTimeout(later); };
  $('v-team').onclick = e => { const n = e.target.dataset.jump; if (n) all('#v-team h2').find(h => h.textContent === n).scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); };
  if (t.logo) movable($('team-mark'), calm);
  drawer($('roster'), i => bio(t, t.players[i], ms), i => coach(t.players[i]) ? 'solo' : '');
  watchLive($('live'), t, sample); listVods($('vods'), t, sample);
}

/* timeline */
const ys = S.timeline.map(e => +e.date.slice(0, 4)), y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
$('years').innerHTML = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).map(y => { const ev = S.timeline.filter(e => e.date.startsWith(y)).sort((a, b) => a.date.localeCompare(b.date));
  return `<section class="year"><h3>${y}</h3><div class="months">${MON.map(m => `<span>${m}</span>`).join('')}${ev.map(e => { const m = +e.date.slice(5, 7), r = m > 8; return `<article class="mark ${r ? 'r' : ''}" style="--c:${r ? m - 3 : m}/span 4"><small>${esc(e.when || MON[m - 1] + ' ' + y)}</small><b>${esc(e.title)}</b><p>${esc(e.text)}</p></article>`; }).join('') || '<p class="none">More to come.</p>'}</div></section>`; }).join('');

/* contact */
const copy = async (btn, text) => { const was = btn.textContent; try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Select and copy it'; } setTimeout(() => btn.textContent = was, 1800); };
$('copy-mail').onclick = e => copy(e.target, S.email);
/* "Something else" opens a short topic box */
const topicNow = () => $('f-topic').value, setTopic = v => { $('f-topic').value = v; };
const otherTopic = () => { const on = topicNow() === 'Something else'; $('f-other-box').hidden = !on; $('f-other').required = on;
  const v = topicNow(), join = v === 'Join a team', age = join || v === 'Content creator'; $('f-game-box').hidden = !join; $('f-age-box').hidden = !age; $('f-age').required = age; ages(); };
/* Ages come first, so nobody writes in for a game they can't play yet. */
let ageKey = ''; const need = () => topicNow() === 'Content creator' ? 'creator' : $('f-role').value === 'Coach' ? 'coach' : $('f-game').value, span = (a, b) => a === b ? `${a}` : `${a} to ${b}`;
function ages() { if ($('f-age-box').hidden) { $('f-send').disabled = false; return; } const k = need(), m = AGES[k].min, who = { creator: 'Content creators', coach: 'Coaches' }[k] || S.teams.find(t => t.id === k).name + ' players';
  if (ageKey !== k) { ageKey = k; $('f-age').innerHTML = ['<option value="">-- Choose one --</option>', '<option value="ok">18 or older</option>', m < 18 ? `<option value="teen">${span(m, 17)}</option>` : '', m > 13 ? `<option value="young">${span(13, m - 1)}</option>` : ''].join(''); }
  const v = $('f-age').value, no = v === 'young', a = AGES[k]; $('f-send').disabled = no; $('f-age-note').className = 'age-note' + (no ? ' no' : '');
  $('f-age-note').innerHTML = `<b>${no ? 'You can’t apply for this one yet.' : `Minimum age: ${older(m)}.`}</b> ${no ? `${esc(who)} must be ${older(m)}. ` : ''}${a.note ? esc(a.note) + ' ' : ''}${a.from ? `<a href="${a.from[1]}" ${out}>Read the official rule</a>.` : ''}${no ? ' <a href="/join">See the other games</a>.' : v === 'teen' ? ' Copy your parent or guardian on the email. See our <a href="/parents">parent and guardian guide</a>.' : ''}`; }
$('f-game').innerHTML = S.teams.map(t => `<option value="${t.id}">${esc(t.name)}</option>`).join('');
$('f-role').onchange = $('f-game').onchange = $('f-age').onchange = ages;
const countTopic = () => { const n = 60 - $('f-other').value.length; $('f-other-count').textContent = `${n} character${n === 1 ? '' : 's'} left`; };
$('f-topic').onchange = () => { otherTopic(); if (!$('f-other-box').hidden) $('f-other').focus(); };
$('f-other').oninput = countTopic; otherTopic(); countTopic();
$('contact-form').onsubmit = e => { e.preventDefault(); const a = document.createElement('a'), v = i => $(i).value.trim();
  if ($('f-send').disabled) return; const topic = topicNow() === 'Something else' ? v('f-other') || 'Something else' : topicNow();
  const body = v('f-message') + `\n\nFrom: ${v('f-name')}` + ($('f-game-box').hidden ? '' : `\nRole: ${{ Play: 'Player' }[v('f-role')] || v('f-role')}\nGame: ${S.teams.find(t => t.id === v('f-game')).name}`) + ($('f-age-box').hidden ? '' : `\nAge: ${$('f-age').selectedOptions[0].text}${v('f-age') === 'teen' ? ', with my parent or guardian copied' : ''}`) + (v('f-reach') ? `\nPhone or social media: ${v('f-reach')}` : '');
  a.href = `mailto:${S.email}?subject=${encodeURIComponent(topic + ' from ' + v('f-name'))}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`; a.click();
  $('form-note').textContent = `Your email app should be open. Press send there. If nothing opened, write to ${S.email}.`; };

/* jersey */
let viewer, starting;
$('kit-team').innerHTML = '<option value="">-- None --</option>' + S.teams.map((t, i) => `<option value="${i}">${esc(t.name)}</option>`).join('');
for (const i of ['kit-tag', 'kit-num']) $(i).onfocus = e => e.target.select();
$('kit-tag').value = S.jerseyName; $('kit-num').value = S.jerseyNumber;
const imgs = {};
const art = (list, color) => list.map(p => p && (p.mark ? p : { ...p, image: imgs[color === 'white' && p.logoDark || p.logo] }));
const tried = (list, side, color) => art(list, color).map((p, i) => trial.shape && trial.spot === side + '-' + i ? { image: onJersey(color) } : p);
const kit = () => { const team = S.teams[$('kit-team').value]?.name || '', color = $('c-white').checked ? 'white' : 'black', n = $('kit-tag').value.trim();
  return { color, team, tag: n ? `${S.clanTag} ${n}` : '', number: $('kit-num').value.replace(/\D/g, ''), front: tried(S.partnersFront, 'partnersFront', color), back: tried(S.partnersBack, 'partnersBack', color) }; };
const repaint = () => { $('stage').classList.toggle('white', $('c-white').checked); viewer?.set(kit()); };
$('jersey').addEventListener('input', repaint);
/* try your logo: see tryout.js. Nothing leaves the visitor's browser. */
const tryNote = t => { $('try-note').textContent = t; };
$('try-spot').innerHTML = [['partnersFront', 'Front of jersey'], ['partnersBack', 'Back of jersey']].map(([k, n]) => `<optgroup label="${n}">${S[k].map((p, i) => p ? '' : `<option value="${k}-${i}">${n}, spot ${i + 1}</option>`).join('')}</optgroup>`).join('');
$('try-spot').selectedIndex = 0;      // the first open spot
const tryShow = look => { if (trial.shape) { trial.spot = $('try-spot').value; trial.url = onJersey(THEME.light ? 'white' : 'black').toDataURL(); if (look) viewer?.view(trial.spot.startsWith('partnersFront') ? 'front' : 'back'); } $('try-clear').hidden = $('try-see').hidden = !trial.shape; spots(); repaint(); };
let waiting = null; const ask = logo => { waiting = logo; $('try-ask').hidden = !logo; if (logo) { $('try-ask').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); $('try-ask').focus({ preventScroll: true }); } };
const place = logo => { trial.shape = flatten(logo); tryShow(true); tryNote('Your logo is on. Only you can see it, and it’s gone when you refresh.' + (logo.small ? ' Your file is small, so a larger one will look sharper.' : '')); };
$('try-file').onchange = async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; ask(null); tryNote('Checking your logo'); try { const logo = await readLogo(f); if (logo.change) { ask(logo); tryNote(''); } else place(logo); } catch (err) { tryNote(err.message); $('try-note').scrollIntoView({ block: 'center', behavior: calm ? 'auto' : 'smooth' }); } };
$('ask-yes').onclick = () => { const l = waiting; ask(null); if (l) place(l); }; $('ask-no').onclick = () => { ask(null); tryNote('Nothing was changed. Choose a white or black logo with a transparent background.'); $('try-file').click(); };
$('try-spot').onchange = () => tryShow(true);
$('try-see').onclick = () => $('jersey').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' });
$('try-pick').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('try-file').click(); } };
$('try-clear').onclick = () => { trial.shape = null; trial.spot = trial.url = ''; tryShow(); tryNote('Removed. Nothing was saved.'); };
addEventListener('themechange', () => tryShow());
/* on the partner page, an open spot opens the picture picker for that spot */
$('v-partnership').addEventListener('click', e => { const a = e.target.closest('a.partner:not(.on)'); if (!a) return; e.preventDefault(); e.stopPropagation(); const box = a.parentNode; $('try-spot').value = box.dataset.spots + '-' + [...box.children].indexOf(a); $('try-file').click(); });
/* light and dark mode: the jersey starts in the color that matches */
const themed = () => { all('.theme button').forEach(b => b.setAttribute('aria-pressed', (b.dataset.mode === 'light') === THEME.light)); $(THEME.light ? 'c-white' : 'c-black').checked = true; };
all('.theme button').forEach(b => b.onclick = () => THEME.set(b.dataset.mode)); addEventListener('themechange', () => { themed(); repaint(); }); themed(); $('stage').classList.toggle('white', THEME.light); $('kit-view').onclick = e => e.target.dataset.v && viewer?.view(e.target.dataset.v);
const wait = $('stage-wait'), pause = ms => new Promise(r => setTimeout(r, ms));
async function build() {
  await Promise.all([...S.partnersFront, ...S.partnersBack].filter(p => p && !p.mark).flatMap(p => [p.logo, p.logoDark]).filter(u => u && !imgs[u]).map(u => new Promise(r => { const i = new Image(); i.onload = () => { imgs[u] = i; r(); }; i.onerror = r; i.src = u; })));
  const { mountJersey } = await import(builds ? `./jersey.js?try=${builds}` : './jersey.js');
  const v = await mountJersey($('stage'), kit(), n => all('button', $('kit-view')).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === n)), () => { viewer?.dispose(); viewer = starting = null; startJersey(); });
  viewer = v; wait.hidden = true; repaint();
}
let builds = 0;
/* Loads the jersey, tries again by itself if a phone drops the connection or its graphics, and offers a button if it still can't. */
async function startJersey() {
  if (starting) return; starting = true; wait.hidden = false; wait.textContent = 'Loading the jersey';
  for (let n = 0; n < 3; n++) { try { await build(); return; } catch (err) { console.error(err); all('canvas', $('stage')).forEach(c => c.remove()); builds++; await pause(700 * (n + 1)); } }
  starting = false; wait.innerHTML = '<span>The 3D jersey didn’t load.<br><button class="btn small" id="retry">Try again</button></span>'; $('retry').onclick = startJersey;
}
/* start when it's close to the screen. The scroll check covers browsers that miss the observer. */
const near = () => { const b = $('jersey').getBoundingClientRect(); if (!$('jersey').hidden && b.height && b.top < innerHeight + 700 && b.bottom > -700) startJersey(); };
if ('IntersectionObserver' in window) new IntersectionObserver(near, { rootMargin: '700px' }).observe($('jersey'));
for (const e of ['scroll', 'resize', 'pageshow', 'touchend']) addEventListener(e, () => { if (!starting && !$('retry')) near(); }, { passive: true });

/* pages */
const nav = $('nav'), burger = $('burger'), shut = () => { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); all('details', nav).forEach(d => d.open = false); };
/* any link in the top bar closes the menu, even one for the page already open */
document.querySelector('.bar').addEventListener('click', e => { if (e.target.closest('a')) shut(); });
burger.onclick = () => burger.setAttribute('aria-expanded', nav.classList.toggle('open'));
all('details', nav).forEach(d => d.addEventListener('toggle', () => d.open && all('details', nav).forEach(o => o !== d && (o.open = false))));
addEventListener('click', e => { if (!e.target.closest('.bar') || e.target.closest('nav a')) shut(); }); addEventListener('keydown', e => e.key === 'Escape' && shut());
$('skip').onclick = e => { e.preventDefault(); $('main-content').focus(); };
/* legal pages */
function legal(k) {
  $('v-legal').innerHTML = legalPage(k); if (k !== 'opt-out') return;
  const b = $('opt-cookies'), say = () => { b.textContent = cookiesOk.on ? 'Turn off optional cookies' : 'Allow optional cookies'; $('opt-note').textContent = cookiesOk.on ? 'On. The Twitch player loads by itself when we’re live.' : 'Off. The Twitch player waits until you press play.'; };
  b.onclick = () => { const ok = cookiesOk.set(!cookiesOk.on); say(); $('notice').hidden = true; if (!ok) $('opt-note').textContent += ' Your browser is blocking saved settings, so this lasts until you leave.'; }; say();
  $('opt-clear').onclick = () => { try { localStorage.removeItem('c3-theme'); } catch { /* nothing was saved */ } cookiesOk.clear(); THEME.show('dark'); say(); $('notice').hidden = false; $('clear-note').textContent = 'Done. Nothing from our site is saved on this device.'; };
}
/* cookie notice, until the visitor chooses */
$('notice').hidden = cookiesOk.asked; $('notice-yes').onclick = () => { cookiesOk.set(true); $('notice').hidden = true; if (at === 'opt-out') legal(at); }; $('notice-no').onclick = () => { cookiesOk.set(false); $('notice').hidden = true; if (at === 'opt-out') legal(at); };
$('cookie-open').onclick = () => { $('notice').hidden = false; $('notice-yes').focus(); };
let shown = '', at = '', pick = {};
function go(first) {
  const h = key(location), t = S.teams.find(x => 'team-' + x.id === h), part = { teams: 's-teams', partners: 's-partners' }[h], topic = { 'contact-partnership': 'Partnership', 'contact-creator': 'Content creator', 'contact-join': 'Join a team' }[h];
  at = h; const v = t ? 'team' : topic ? 'contact' : LEGAL[h] ? 'legal' : ['creators', 'store', 'about', 'contact', 'partnership', 'join', 'newsletter'].includes(h) ? h : 'home', here = shown === v; shown = v;
  if (t) team(t); else { stopLive(); undoTeam?.(); undoTeam = null; pretend(null); markHome(); } if (LEGAL[h]) legal(h); all('.view').forEach(e => e.hidden = e.id !== 'v-' + v);
  if (topic) { setTopic(topic); if (pick.game) $('f-game').value = pick.game; if (topic === 'Join a team') $('f-role').value = pick.role || 'Play'; pick = {}; otherTopic(); }                          // they can still change it
  $('jersey').hidden = !['home', 'store', 'partnership'].includes(v); if (!$('jersey').hidden) { const s = $('slot-' + v); if ($('jersey').parentNode !== s) s.append($('jersey')); }
  requestAnimationFrame(near);
  if (REAL && location.pathname + location.hash !== link(h)) history.replaceState(null, '', link(h).replace(/(?=#|$)/, location.search));      // tidy up old addresses
  document.title = page(h).title; document.querySelector('link[rel=canonical]').href = 'https://c3esports.gg/' + page(h).path; document.querySelector('meta[name=description]').content = page(h).text;
  all('nav a[href^="/"]').forEach(a => a.getAttribute('href') === link(topic === 'Join a team' ? 'join' : topic ? 'contact' : h === 'teams' ? 'home' : h === 'partners' ? 'partnership' : h) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (part) $(part).querySelector('h2').scrollIntoView({ block: 'start', behavior: here && !first && !calm ? 'smooth' : 'instant' }); else if (!first) scrollTo({ top: 0, behavior: 'instant' });
}
/* Links between our own pages switch in place, with nothing to reload. A link to the page you're already on takes you back to its spot. */
addEventListener('click', e => { const a = e.target.closest('a[href^="/"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); if (a.dataset.game || a.dataset.role) pick = { game: a.dataset.game, role: a.dataset.role }; const to = key(new URL(a.getAttribute('href'), 'https://c3esports.gg')); if (to === at) return go();
  if (REAL) { history.pushState(null, '', link(to)); go(); checkForUpdate(); } else location.hash = to; });
addEventListener(REAL ? 'popstate' : 'hashchange', () => { go(); checkForUpdate(); });

/* updates: visitors keep the version they opened. When they click to another page and a newer
   version is live, that page loads fresh. Never while a contact message is being written. */
const WATCH = ['./', 'data.js', 'app.js', 'pages.js', 'eye.js', 'styles.css', 'jersey.js', 'pop.js', 'blood.js', 'street.js', 'theme.js', 'match.js', 'games.js', 'ages.js', 'signup.js', 'chat.js', 'flag.js', 'sore.js', 'legal.js', 'live.js', 'twitch.js', 'tryout.js'];
const stamp = async () => (await Promise.all(WATCH.map(async u => { const r = await fetch(u, { method: 'HEAD', cache: 'no-store' }); if (!r.ok) throw 0; return (r.headers.get('etag') || '').replace(/^W\/|"|-(ssl|df|gzip|br).*$/g, ''); }))).join('|');
let opened = null, checked = Date.now();
stamp().then(v => opened = v).catch(() => {});
async function checkForUpdate() {
  if (!opened || Date.now() - checked < 30000 || ['f-message', 'f-name', 'f-other', 'f-reach'].some(i => $(i).value)) return;
  checked = Date.now();
  try { if (await stamp() !== opened) location.reload(); } catch { /* offline or mid-update: keep the current version */ }
}
go(true); startLive(REAL); chat(S, REAL);
