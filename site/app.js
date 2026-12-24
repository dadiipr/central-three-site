import { startEye } from './eye.js';
import { mark, movable } from './pop.js';
import { startFlag } from './flag.js';
import { router } from './pages.js';
const S = window.SITE, $ = i => document.getElementById(i), all = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const out = 'target="_blank" rel="noopener"', MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* Every page has a real address, such as /valorant. The private preview can't have those, so there it goes by # instead. */
const REAL = /(^|\.)c3esports\.gg$|\.netlify\.app$|^localhost$|^127\./.test(location.hostname), { page, link, key } = router(S);

/* shared links */
all('[data-discord]').forEach(a => a.href = S.discord);
$('owners').innerHTML = S.owners.map(o => `<li>${esc(o.name)}${o.tag ? ` <span>(${esc(o.tag)})</span>` : ''}</li>`).join('');
all('[data-mail]').forEach(a => { a.href = 'mailto:' + S.email; a.textContent = S.email; });
const links = [['Discord', S.discord], ...Object.entries(S.socials)].map(([n, u]) => `<li><a href="${esc(u)}" ${out}>${esc(n)}</a></li>`).join('');
$('contact-links').innerHTML = links; $('foot-links').innerHTML = links + `<li><a href="mailto:${esc(S.email)}">${esc(S.email)}</a></li>`;

/* store: opens Shopify in the same tab, secure addresses only */
if (/^https:\/\//.test(S.storeUrl || '')) {
  $('store-text').textContent = 'Shop official Central Three gear. Checkout is handled securely by Shopify.';
  const b = $('store-btn'); b.href = S.storeUrl; b.textContent = 'Shop now'; b.removeAttribute('target');
}

/* home */
startEye($('eye')); startFlag($('flag'));
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
$('team-links').innerHTML = S.teams.map(t => `<a href="${link('team-' + t.id)}">${esc(t.name)}</a>`).join('');
$('lineup').innerHTML = S.teams.map(t => `<a class="game" href="${link('team-' + t.id)}" draggable="false"><span class="fig">${mark(t)}</span><strong>${esc(t.name)}</strong><small>${t.est && t.players.every(p => p.name) ? `EST. ${esc(t.est)}` : 'Roster TBD'}</small></a>`).join('');
all('.game').forEach(g => movable(g, calm));
const slot = p => p ? `<a class="partner on" href="${esc(p.url)}" ${out} aria-label="${esc(p.name)}, opens their website"><img src="${esc(p.logo)}" alt="${esc(p.name)}"></a>` : `<a class="partner" href="${link('contact-partnership')}" aria-label="Open partner spot. Contact us about a partnership">?</a>`;
$('p-front').innerHTML = S.partnersFront.map(slot).join(''); $('p-back').innerHTML = S.partnersBack.map(slot).join('');

/* team pages */
const ghost = `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="76" r="40" style="fill:var(--ghost)"/><path d="M18 200c4-52 36-76 82-76s78 24 82 76z" style="fill:var(--ghost)"/><text x="100" y="95" text-anchor="middle" font-size="54" font-weight="800"  font-family="Archivo,Arial" style="font-stretch:125%;fill:var(--ghost-ink)">?</text></svg>`;
const STATS = ['K/D ratio', 'W/L ratio'];                                // shown after Rank, for every game
const nick = p => p.name ? `${S.clanTag} ${p.name}` : 'TBD';
const ORDER = ['Instagram', 'Twitch', 'X', 'YouTube'];
const socials = p => { const soc = p.socials || {}, names = [...ORDER, ...Object.keys(soc).filter(n => !ORDER.includes(n))];
  return `<ul class="plain">${names.map(n => soc[n] ? `<li><a href="${esc(soc[n])}" ${out}>${esc(n)}</a></li>` : p.name ? '' : `<li class="off">${esc(n)} TBD</li>`).join('')}</ul>`; };
const bio = (t, p) => `<div><h3>${esc(nick(p))}</h3><p>${p.bio ? esc(p.bio) : `This spot is open. The biography goes up when the ${esc((p.role || 'player').toLowerCase())} is announced.`}</p>${socials(p)}</div>
    <div><dl><div><dt>Rank</dt><dd>${esc(p.rank || 'TBD')}</dd></div>${STATS.map(s => `<div><dt>${esc(s)}</dt><dd>${esc(p.stats?.[s] || 'TBD')}</dd></div>`).join('')}</dl>
    ${p.tracker ? `<a class="btn small" href="${esc(p.tracker)}" ${out}>Full stats on tracker</a>` : '<p class="off" style="margin:14px 0 0">Tracker link TBD</p>'}</div>`;
const card = (p, i, name, rows) => `<button class="player" data-i="${i}" aria-expanded="false"><span class="shot">${p.photo ? `<img src="${esc(p.photo)}" alt="" loading="lazy">` : ghost}</span><b>${esc(name)}</b>${rows.map(([k, v]) => `<span class="l">${k} <i>${esc(v || 'TBD')}</i></span>`).join('')}</button>`;
/* cards that open a panel under their row */
function drawer(grid, html, cls = '') {
  let openCard = null, panel = null, gw = 0;
  const place = () => { const cards = all('.player', grid), top = openCard.offsetTop; cards.filter(c => c.offsetTop === top).pop().after(panel); };
  grid.onclick = e => { const c = e.target.closest('.player'); if (!c) return; const same = c === openCard; panel?.remove(); openCard?.setAttribute('aria-expanded', 'false'); openCard = panel = null; if (same) return;
    openCard = c; c.setAttribute('aria-expanded', 'true'); panel = document.createElement('div'); panel.className = 'bio ' + cls; panel.innerHTML = html(+c.dataset.i); place(); panel.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' }); };
  new ResizeObserver(() => { if (openCard && grid.clientWidth && grid.clientWidth !== gw) { panel.remove(); place(); } gw = grid.clientWidth; }).observe(grid);
}
/* creators */
$('creators').innerHTML = S.creators.map((p, i) => card(p, i, p.name || 'TBD', [['Category', p.category]])).join('');
drawer($('creators'), i => { const p = S.creators[i]; return `<div><h3>${esc(p.name || 'TBD')}</h3><p>${p.bio ? esc(p.bio) : 'This spot is open. The biography goes up when the creator is announced.'}</p>${socials(p)}</div>`; }, 'solo');
function team(t) {
  const w = t.matches.filter(m => m.result === 'W').length, l = t.matches.filter(m => m.result === 'L').length, next = t.matches.filter(m => !m.result).sort((a, b) => a.date.localeCompare(b.date))[0];
  const day = d => { const [y, m, n] = d.split('-'); return `${MON[m - 1]} ${+n}, ${y}`; };
  $('v-team').innerHTML = `<section class="team-top"><div><h1>${esc(t.name)}</h1><dl class="record"><div><dt>Wins and Losses</dt><dd>${w}–${l}</dd></div><div><dt>W/L ratio</dt><dd>${w + l ? (w / (l || 1)).toFixed(2) : 'TBD'}</dd></div><div><dt>Next match</dt><dd>${next ? day(next.date).split(',')[0] : 'TBD'}</dd></div></dl></div>${t.logo ? `<div class="fig" id="team-mark">${mark(t)}</div>` : ''}</section>
  <section class="wrap"><h2>Roster</h2><p class="lead">Select a coach or player for their biography and stats.</p><div class="roster" id="roster">${t.players.map((p, i) => card(p, i, nick(p), [['Role', p.role], ['Specialty', p.specialty]])).join('')}</div></section>
  <section class="wrap" style="padding-top:0"><h2>Schedule and results</h2>${t.matches.length ? `<div class="matches">${[...t.matches].sort((a, b) => b.date.localeCompare(a.date)).map(m => `<div class="match"><span>${day(m.date)}</span><b>${esc(m.opponent)}</b><span class="muted">${esc(m.event)}</span><b>${m.result ? esc(m.result + ' ' + m.score) : 'Upcoming'}</b>${m.vod ? `<a href="${esc(m.vod)}" ${out}>Watch VOD</a>` : '<span></span>'}</div>`).join('')}</div>` : `<div class="empty"><p>No matches scheduled yet. When games are played, the results and VODs go here.</p><a class="btn small" href="${esc(S.socials.YouTube)}" ${out}>Our YouTube channel</a></div>`}
  <h3>Other teams</h3><div class="others">${S.teams.filter(o => o !== t).map(o => `<a class="btn small ghost" href="${link('team-' + o.id)}">${esc(o.name)}</a>`).join('')}</div></section>`;
  if (t.logo) movable($('team-mark'), calm);
  drawer($('roster'), i => bio(t, t.players[i]));
}

/* timeline */
const ys = S.timeline.map(e => +e.date.slice(0, 4)), y0 = Math.min(...ys), y1 = Math.max(...ys) + 1;
$('years').innerHTML = Array.from({ length: y1 - y0 + 1 }, (_, i) => y0 + i).map(y => { const ev = S.timeline.filter(e => e.date.startsWith(y)).sort((a, b) => a.date.localeCompare(b.date));
  return `<section class="year"><h3>${y}</h3><div class="months">${MON.map(m => `<span>${m}</span>`).join('')}${ev.map(e => { const m = +e.date.slice(5, 7), r = m > 8; return `<article class="mark ${r ? 'r' : ''}" style="--c:${r ? m - 3 : m}/span 4"><small>${esc(e.when || MON[m - 1] + ' ' + y)}</small><b>${esc(e.title)}</b><p>${esc(e.text)}</p></article>`; }).join('') || '<p class="none">Nothing here yet. We’re just getting started.</p>'}</div></section>`; }).join('');

/* contact */
const copy = async (btn, text) => { const was = btn.textContent; try { await navigator.clipboard.writeText(text); btn.textContent = 'Copied'; } catch { btn.textContent = 'Select and copy it'; } setTimeout(() => btn.textContent = was, 1800); };
$('copy-mail').onclick = e => copy(e.target, S.email);
/* "Something else" opens a short topic box */
const otherTopic = () => { const on = $('f-topic').value === 'Something else'; $('f-other-box').hidden = !on; $('f-other').required = on; };
const countTopic = () => { const n = 60 - $('f-other').value.length; $('f-other-count').textContent = `${n} character${n === 1 ? '' : 's'} left`; };
$('f-topic').onchange = () => { otherTopic(); if (!$('f-other-box').hidden) $('f-other').focus(); };
$('f-other').oninput = countTopic; otherTopic(); countTopic();
$('contact-form').onsubmit = e => { e.preventDefault(); const a = document.createElement('a'), v = i => $(i).value.trim();
  const topic = v('f-topic') === 'Something else' ? v('f-other') || 'Something else' : v('f-topic');
  const body = v('f-message') + `\n\nFrom: ${v('f-name')}` + (v('f-reach') ? `\nPhone or social media: ${v('f-reach')}` : '');
  a.href = `mailto:${S.email}?subject=${encodeURIComponent(topic + ' from ' + v('f-name'))}&body=${encodeURIComponent(body.replace(/\r?\n/g, '\r\n'))}`; a.click();
  $('form-note').textContent = `Your email app should be open. Press send there. If nothing opened, write to ${S.email}.`; };

/* jersey */
let viewer, starting;
$('kit-team').innerHTML = '<option value="">None</option>' + S.teams.map((t, i) => `<option value="${i}"${i ? '' : ' selected'}>${esc(t.name)}</option>`).join('');
$('kit-tag').value = S.jerseyName; $('kit-num').value = S.jerseyNumber;
const imgs = {};
const art = (list, color) => list.map(p => p && (p.mark ? p : { ...p, image: imgs[color === 'white' && p.logoDark || p.logo] }));
const kit = () => { const team = S.teams[$('kit-team').value]?.name || '', color = $('c-white').checked ? 'white' : 'black', n = $('kit-tag').value.trim();
  return { color, team, tag: n ? `${S.clanTag} ${n}` : '', number: $('kit-num').value.replace(/\D/g, ''), front: art(S.partnersFront, color), back: art(S.partnersBack, color) }; };
const repaint = () => { $('stage').classList.toggle('white', $('c-white').checked); viewer?.set(kit()); };
$('jersey').addEventListener('input', repaint);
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
let shown = '', at = '';
function go(first) {
  const h = at = key(location), t = S.teams.find(x => 'team-' + x.id === h), part = { teams: 's-teams', partners: 's-partners' }[h], topic = { 'contact-partnership': 'Partnership', 'contact-creator': 'Content creator' }[h];
  const v = t ? 'team' : topic ? 'contact' : ['creators', 'store', 'about', 'contact'].includes(h) ? h : 'home', here = shown === v; shown = v;
  if (t) team(t); all('.view').forEach(e => e.hidden = e.id !== 'v-' + v);
  if (topic) { $('f-topic').value = topic; otherTopic(); }                          // they can still change it
  $('jersey').hidden = !['home', 'store'].includes(v); if (!$('jersey').hidden) { const s = $('slot-' + v); if ($('jersey').parentNode !== s) s.append($('jersey')); }
  requestAnimationFrame(near);
  if (REAL && location.pathname + location.hash !== link(h)) history.replaceState(null, '', link(h).replace(/(?=#|$)/, location.search));      // tidy up old addresses
  document.title = page(h).title; document.querySelector('link[rel=canonical]').href = 'https://c3esports.gg/' + page(h).path; document.querySelector('meta[name=description]').content = page(h).text;
  all('nav a[href^="/"]').forEach(a => a.getAttribute('href') === link(topic ? 'contact' : h === 'teams' ? 'home' : h) ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (part) $(part).querySelector('h2').scrollIntoView({ block: 'start', behavior: here && !first && !calm ? 'smooth' : 'instant' }); else if (!first) scrollTo({ top: 0, behavior: 'instant' });
}
/* Links between our own pages switch in place, with nothing to reload. A link to the page you're already on takes you back to its spot. */
addEventListener('click', e => { const a = e.target.closest('a[href^="/"]'); if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault(); const to = key(new URL(a.getAttribute('href'), 'https://c3esports.gg')); if (to === at) return go();
  if (REAL) { history.pushState(null, '', link(to)); go(); checkForUpdate(); } else location.hash = to; });
addEventListener(REAL ? 'popstate' : 'hashchange', () => { go(); checkForUpdate(); });

/* updates: visitors keep the version they opened. When they click to another page and a newer
   version is live, that page loads fresh. Never while a contact message is being written. */
const WATCH = ['./', 'data.js', 'app.js', 'pages.js', 'eye.js', 'styles.css', 'jersey.js', 'pop.js', 'blood.js', 'street.js', 'theme.js', 'flag.js', 'sore.js'];
const stamp = async () => (await Promise.all(WATCH.map(async u => { const r = await fetch(u, { method: 'HEAD', cache: 'no-store' }); if (!r.ok) throw 0; return (r.headers.get('etag') || '').replace(/^W\/|"|-(ssl|df|gzip|br).*$/g, ''); }))).join('|');
let opened = null, checked = Date.now();
stamp().then(v => opened = v).catch(() => {});
async function checkForUpdate() {
  if (!opened || Date.now() - checked < 30000 || ['f-message', 'f-name', 'f-other', 'f-reach'].some(i => $(i).value)) return;
  checked = Date.now();
  try { if (await stamp() !== opened) location.reload(); } catch { /* offline or mid-update: keep the current version */ }
}
go(true);
