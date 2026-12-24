// The blood drips. The street scene at the bottom of the page lives in street.js.
import { street } from './street.js';
const NS = 'http://www.w3.org/2000/svg', MOST = 16, SPILL = 9;              // the most drips at once, and how many it takes before blood gathers in the street
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), smooth = q => q * q * (3 - 2 * q);

// Thin drips that run from the eye to the bottom of the page. Each one is a small shape that slides along, so they stay light on phones.
const DRAIN = 12500;                                                        // how long the street takes to drain (ms)
export function dripper(home, since, rested, recover, more) {              // since: ms since the last click. more: is the eye still going to drip
  const pool = street(home), layer = document.createElement('div'); layer.className = 'drips'; layer.setAttribute('aria-hidden', 'true'); home.append(layer);
  const live = new Set(); let raf = 0, lately = -1e9, shed = 0, drainAt = 0, deep = 0, mine = 0;
  const reach = () => { mine = home.getBoundingClientRect().top + scrollY; const h = Math.max(200, document.documentElement.scrollHeight - mine); if (h !== deep || !layer.style.height) { deep = h; layer.style.height = h + 'px'; } };
  // The steady stream off the sharp tip: it reaches down, keeps running, and when the bleeding stops its end lets go and falls after the rest.
  const flowing = (d, now, lo, hi, drops) => {
    const dt = Math.min(110, now - (d.last || now)), len = pool.on ? deep - pool.height + d.floor : deep + 20; d.last = now;
    if (!d.x) { const q = d.from(), r = home.getBoundingClientRect(); d.x = q.x - r.left; d.y = q.y - r.top; }
    const run = (s, v) => v * (1 + 1.5 * smooth(clamp((s - 300) / 900, 0, 1))) * dt / 1000, end = len - d.y;
    d.v += (430 - d.v) * (1 - Math.exp(-dt / 520)); if (d.head < end) d.head = Math.min(end, d.head + run(d.head, d.v)); else if (d.head > end) d.head = end;
    if (d.pour.on && now > d.more) { d.more = now + 700; if (++shed >= SPILL && !pool.on) { pool.open(); reach(); } }      // a long pour fills the street, a short one runs off the page
    if (!d.pour.on) { d.fell += (520 - d.fell) * (1 - Math.exp(-dt / 420)); d.tail += run(d.tail, d.fell); }
    if (d.tail >= end) { d.mark.done = true; d.svg.remove(); live.delete(d); return; }
    if (d.head >= end && now > d.splash) { pool.land(d.x + d.at(end)[0], d.floor); d.splash = now + rnd(300, 460); }
    if (pool.on && (d.head < end || !d.pour.on)) { const s = d.head < end ? d.head : d.tail; d.mark.x = d.x + d.at(s)[0]; d.mark.y = d.y + s - (deep - pool.height); drops.push(d.mark); } else if (d.pour.on && pool.on) {                                       // a heavier bead of blood slides down the stream now and then
      if (!d.bead0) { d.mark.done = true; d.bead0 = now + 250; d.slide = 0; } if (now > d.bead0) { if (!d.slide) { d.slide = Math.max(1, end - 640); d.mark = { x: 0, y: -9999, done: false }; } d.slide += 560 * dt / 1000; if (d.slide >= end) { d.mark.done = true; d.slide = 0; d.bead0 = now + rnd(350, 900); } else { d.mark.x = d.x + d.at(d.slide)[0]; d.mark.y = d.y + d.slide - (deep - pool.height); drops.push(d.mark); } }
    } else d.mark.done = true;
    if (!d.pour.on && d.mark.done && d.head >= end) d.mark = { x: 0, y: -9999, done: false };
    const a = Math.max(d.tail, lo + 330 - d.y), b = Math.min(d.head, hi - 330 - d.y); if (b - a < 1) { d.svg.style.visibility = 'hidden'; return; } d.svg.style.visibility = 'visible';      // only the part on screen is drawn
    const left = [], right = [], M = Math.ceil((b - a) / 16), f = v => v.toFixed(1); for (let i = 0; i <= M; i++) { const s = a + (b - a) * i / M, x = d.at(s)[0], ripple = 1 + .13 * Math.sin(s / 31 - now / 62) + .09 * Math.sin(s / 83 - now / 105 + 1), w = Math.max(d.w * ripple * (d.tail > 0 ? clamp((s - d.tail) / 90 + .12, 0, 1) : 1), d.tail > 0 ? 0 : d.neck * clamp(1 - s / (d.neck * 7), 0, 1) ** 1.4) * (d.slide ? 1 + .55 * Math.exp(-(((s - d.slide) / (s > d.slide ? 9 : 26)) ** 2)) : 1); left.push(f(x - w) + ' ' + f(s - a)); right.unshift(f(x + w) + ' ' + f(s - a)); }
    d.svg.style.transform = `translate3d(${f(d.x)}px,${f(d.y + a)}px,0)`; d.run.setAttribute('d', `M${left.join('L')}L${right.join('L')}Z`);
    const tip = d.head < end && b === d.head; d.bead.setAttribute('transform', tip ? `translate(${f(d.at(b)[0])} ${f(b - a)}) scale(${f(d.w * 1.15)})` : 'scale(0)');
  };
  const step = now => {
    raf = 0; const quiet = since(); if (quiet > rested + recover) shed = 0; const lo = scrollY - mine - 420, hi = scrollY - mine + innerHeight + 420, drops = [];
    for (const d of live) {
      if (d.pour) { flowing(d, now, lo, hi, drops); continue; }
      const t = now - d.t0, dt = Math.min(110, now - (d.last || now)), swell = clamp(t / d.hang, 0, 1); d.last = now;
      if (swell < 1 || !d.t1) { const q = d.from(), r = home.getBoundingClientRect(); d.x = q.x - r.left; d.y = q.y - r.top; d.t1 = now; d.head = 1 + (5 + d.neck * 1.6) * swell; }      // a drop fills up where it hangs, then lets go
      else { if (now > d.turn) { d.goal = Math.random() < .28 ? rnd(14, 45) : d.head < d.along ? rnd(110, 210) : rnd(180, 340); d.turn = now + rnd(300, 1300); }      // clings, slides, and picks up speed on the way down
        d.v += (d.goal * clamp((now - d.t1) / 1200, .14, 1) - d.v) * (1 - Math.exp(-dt / 240)); d.head += d.v * (1 + 2.6 * smooth(clamp((d.head - d.along - 380) / 900, 0, 1)) * clamp(d.len / 3000, .4, 1.4)) * dt / 1000; }
      if (!d.landed) d.len = Math.max(d.head, (pool.on ? deep - pool.height + d.floor : deep + 20) - d.y - d.fall + d.along);      // a light bleed just runs off the bottom of the page
      if (d.head >= d.len && !d.landed) { d.landed = d.mark.done = true; pool.land(d.x + d.at(d.len)[0], d.floor); }
      const head = Math.min(d.len, d.head), tail = Math.max(0, d.head - d.trail), L = head - tail;
      if (d.head - d.trail >= d.len) { d.svg.remove(); live.delete(d); continue; }
      const tip = d.at(head); if (!d.landed && pool.on) { d.mark.x = d.x + tip[0]; d.mark.y = d.y + tip[1] - (deep - pool.height); drops.push(d.mark); }
      if (d.y + tip[1] < lo || d.y + tip[1] > hi) { if (!d.off) { d.off = 1; d.svg.style.visibility = 'hidden'; } continue; } d.off = 0;      // off screen: keep falling, but don't draw it
      d.svg.style.transform = `translate3d(${(d.x + tip[0]).toFixed(1)}px,${(d.y + tip[1]).toFixed(1)}px,0)`;
      if (L < 1) { d.svg.style.visibility = 'hidden'; continue; } d.svg.style.visibility = 'visible';
      const a = [], b = [], grow = .3 + .7 * swell, M = 10; let was = d.at(Math.max(0, tail - 2)); for (let i = 0; i <= M; i++) { const s = tail + L * i / M, q = clamp((s - (d.head - d.trail)) / d.trail, 0, 1), w = Math.max(d.w * grow * (.16 + .84 * q ** 2.2), d.neck * clamp(1 - s / (d.neck * 5 + 1), 0, 1) ** 1.5),      // joined to the stream, as wide as it is
        v = d.at(s), dx = v[0] - was[0], dy = v[1] - was[1], h = Math.hypot(dx, dy) || 1, nx = dy / h * w, ny = -dx / h * w; was = v; a.push(`${(v[0] - tip[0] - nx).toFixed(1)} ${(v[1] - tip[1] - ny).toFixed(1)}`); b.unshift(`${(v[0] - tip[0] + nx).toFixed(1)} ${(v[1] - tip[1] + ny).toFixed(1)}`); }
      d.run.setAttribute('d', `M${a.join('L')}L${b.join('L')}Z`);
      d.bead.setAttribute('transform', `scale(${(d.w * 1.05 * grow * (d.landed ? 0 : 1)).toFixed(2)})`);
    }
    let falling = false; for (const d of live) if (d.pour || !d.landed) falling = true;
    const busy = falling || more(); if (busy || quiet < rested) drainAt = 0; else if (!drainAt) drainAt = now;      // nothing drains until the last drop has landed
    pool.step(now, drainAt ? clamp((now - drainAt) / DRAIN, .0001, 1) : 0, home.hidden, drops, busy);
    if (live.size || pool.on) raf = requestAnimationFrame(step); else { layer.style.height = ''; deep = 0; }
  };
  const clear = () => { for (const d of live) { d.svg.remove(); if (d.pour) d.pour.on = false; } live.clear(); };
  let wide = innerWidth; addEventListener('resize', () => { if (innerWidth !== wide) { wide = innerWidth; clear(); } });
  return {
    get on() { return live.size > 0; },
    pour(from, neck) {                                                       // one steady stream. Set .on to false on what it returns to stop it
      const now = performance.now(), pour = { on: true }, svg = document.createElementNS(NS, 'svg'), k = [rnd(0, 6), rnd(0, 6)], b0 = Math.sin(k[0]) * 1.6 + Math.sin(k[1]) * .7; if (since() > rested + recover) shed = 0; reach();
      svg.setAttribute('width', 40); svg.setAttribute('height', 40); svg.innerHTML = '<path class="run"/><g><path class="run" d="M0-6C.9-3 2.1-1.4 2.1.4A2.1 2.1 0 0 1-2.1.4C-2.1-1.4-.9-3 0-6Z"/><circle cx="-.7" cy=".3" r=".5" fill="#e8465b" fill-opacity=".9"/></g>'; layer.append(svg);
      live.add({ pour, svg, run: svg.firstChild, bead: svg.lastChild, from, neck, at: s => [(Math.sin(s / 170 + k[0]) * 1.6 + Math.sin(s / 61 + k[1]) * .7 - b0) * clamp(s / 90, 0, 1), s], w: innerWidth < 700 ? 1.9 : 2.5, floor: pool.floor, head: 1, tail: 0, v: 40, fell: 60, splash: 0, more: now + 700, mark: { x: 0, y: -9999, done: false } }); if (!raf) raf = requestAnimationFrame(step); return pour;
    },
    start(from, way, hang, neck = 0, first = false) {                                                 // from: where it starts on screen. way: points it follows before it falls straight down. neck: half the width of the stream it hangs from. first: goes ahead of the others
      const now = performance.now(); if (!first && now - lately < 330 || live.size >= MOST + (first ? 5 : 0)) return false; lately = now;
      if (since() > rested + recover) shed = 0; if (++shed >= SPILL) pool.open(); reach();
      const small = innerWidth < 700, trail = rnd(200, 340) * (small ? .75 : 1), svg = document.createElementNS(NS, 'svg'), k = [rnd(0, 6), rnd(0, 6), rnd(2, 4.5), rnd(1, 2.5)];
      svg.setAttribute('width', 40); svg.setAttribute('height', Math.ceil(trail + 14)); svg.innerHTML = '<path class="run"/><g><path class="run" d="M0-6C.9-3 2.1-1.4 2.1.4A2.1 2.1 0 0 1-2.1.4C-2.1-1.4-.9-3 0-6Z"/><circle cx="-.7" cy=".3" r=".5" fill="#e8465b" fill-opacity=".9"/></g>'; layer.append(svg);
      const at0 = Math.sin(k[0]) * k[2] + Math.sin(k[1]) * k[3], bend = y => (Math.sin(y / 118 + k[0]) * k[2] + Math.sin(y / 47 + k[1]) * k[3] - at0) * clamp(y / 90, 0, 1), steps = [0]; for (let i = 1; i < way.length; i++) steps.push(steps[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
      const along = steps[steps.length - 1], last = way[way.length - 1], at = s => { if (s >= along) return [last[0] + bend(s - along), last[1] + s - along]; let i = 1; while (steps[i] < s) i++; const q = (s - steps[i - 1]) / (steps[i] - steps[i - 1] || 1); return [way[i - 1][0] + (way[i][0] - way[i - 1][0]) * q, way[i - 1][1] + (way[i][1] - way[i - 1][1]) * q]; };
      live.add({ svg, run: svg.firstChild, bead: svg.lastChild, at, along, fall: last[1], w: rnd(1.9, 2.7) * (small ? .8 : 1), trail, floor: pool.floor + rnd(-10, 14), t0: now, head: 0, v: 0, goal: 60, turn: 0, from, hang, neck, mark: { x: 0, y: -9999, done: false } }); if (!raf) raf = requestAnimationFrame(step); return true;
    } };
}
