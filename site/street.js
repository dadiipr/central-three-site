// The street scene at the bottom of the page: a curb, a sewer drain, the blood that gathers there, and a very curious rat.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), smooth = q => q * q * (3 - 2 * q), TAU = 6.2832;

/* One side-on rat, facing right, feet at 0,0. gait: run cycle, go: 0 still to 1 running, look: head angle, crouch and rear: 0 to 1 */
function drawRat(c, o) {
  const { gait = 0, go = 0, look = 0, crouch = 0, rear = 0, t = 0, air = 0 } = o, bob = go * Math.abs(Math.sin(gait)) * 3, sniff = (1 - go) * Math.sin(t * 17) * .7;
  c.save(); c.translate(0, -bob + crouch * 4); c.rotate(-rear * .62 + go * .07 * Math.sin(gait * 2)); if (rear) c.translate(rear * 4, -rear * 3); c.scale(1 + go * .06 * Math.sin(gait * 2) + air * .12, 1 - crouch * .16);
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = '#8c7a7c'; const wag = Math.sin(t * (go ? 9 : 2.6)); for (const [w, end] of [[3.2, .35], [2.4, .68], [1.5, 1]]) { c.lineWidth = w; c.beginPath(); for (let i = 0; i <= 18; i++) { const q = i / 18 * end, x = -26 - q * 46, y = -9 + q * 7 + Math.sin(q * 5 + wag * 1.6) * 5 * q - air * 14 * q; c[i ? 'lineTo' : 'moveTo'](x, y); } c.stroke(); }      // tail
  const leg = (x, y, ph, far, hind) => { const a = go * Math.sin(gait * 2 + ph) * .95 + air * (hind ? .9 : -.9), l1 = hind ? 7.5 : 6, l2 = 6.5, kx = x + Math.sin(a) * l1 + (hind ? -1.5 : 1), ky = y + Math.cos(a) * l1 * .8, fx = kx + Math.sin(a * .7 + (hind ? .35 : -.15)) * l2, lift = go * Math.max(0, Math.cos(gait * 2 + ph)) * 4 + air * 3, fy = Math.min(bob - crouch * 4, ky + 6) - lift; c.strokeStyle = far ? '#3b3b40' : '#5f5f66'; c.lineWidth = hind ? 4.4 : 3.4; c.beginPath(); c.moveTo(x, y); c.lineTo(kx, ky); c.lineTo(fx, fy); c.stroke(); c.strokeStyle = far ? '#6d5f61' : '#a89496'; c.lineWidth = 2; c.beginPath(); c.moveTo(fx - .5, fy); c.lineTo(fx + 4.5, fy); c.stroke(); };
  leg(-13, -9, 2.6, true, true); leg(13, -8, 5.4, true, false);
  let g = c.createLinearGradient(0, -28, 0, 0); g.addColorStop(0, '#b4b4bb'); g.addColorStop(.42, '#7d7d84'); g.addColorStop(1, '#3f3f45'); c.fillStyle = g;
  c.beginPath(); c.moveTo(-28, -8); c.bezierCurveTo(-32, -25, -14, -30, 1, -25); c.bezierCurveTo(10, -22, 17, -21, 23, -18); c.bezierCurveTo(25, -10, 17, -5, 5, -4.5); c.bezierCurveTo(-8, -2, -25, -1, -28, -8); c.fill();
  c.strokeStyle = 'rgba(235,235,240,.28)'; c.lineWidth = .7; for (let i = 0; i < 15; i++) { const x = -23 + i * 2.9, y = -21 - 3.4 * Math.sin((x + 26) / 48 * 3.1); c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x - 4, y + 5.4 + (i % 3)); c.stroke(); }      // fur
  g = c.createRadialGradient(-15, -13, 1, -15, -12, 12); g.addColorStop(0, 'rgba(190,190,198,.55)'); g.addColorStop(1, 'rgba(120,120,126,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(-15, -12, 11, 10, 0, 0, TAU); c.fill();      // haunch
  leg(-16, -8, 2, false, true); leg(11, -7, 4.8, false, false);
  c.save(); c.translate(20, -15); c.rotate(look + rear * .3);                // head
  c.fillStyle = '#5c5155'; c.beginPath(); c.ellipse(1.5, -9.5, 4.2, 5, .3, 0, TAU); c.fill();
  g = c.createLinearGradient(0, -10, 2, 7); g.addColorStop(0, '#b9b9c0'); g.addColorStop(1, '#55555b'); c.fillStyle = g; c.beginPath(); c.moveTo(-7, -4); c.bezierCurveTo(-3, -11, 6, -9.5, 12, -4.5); c.bezierCurveTo(17, -1.6, 21.5, .2, 20.6 + sniff * .4, 3); c.bezierCurveTo(18, 5.4, 9, 6.6, 0, 6.4); c.bezierCurveTo(-7, 5, -9, 1, -7, -4); c.fill();
  c.fillStyle = '#8b8b92'; c.beginPath(); c.ellipse(-2.5, -9, 5, 5.8, -.25, 0, TAU); c.fill(); c.fillStyle = '#b89699'; c.beginPath(); c.ellipse(-2, -8.6, 3.2, 4, -.25, 0, TAU); c.fill();
  c.fillStyle = '#060607'; c.beginPath(); c.ellipse(8.6, -3, 1.9, o.blink ? .3 : 1.9, 0, 0, TAU); c.fill(); if (!o.blink) { c.fillStyle = '#fff'; c.beginPath(); c.arc(9.2, -3.7, .7, 0, TAU); c.fill(); }
  c.fillStyle = '#d99aa0'; c.beginPath(); c.arc(20.6 + sniff * .4, 2 + sniff * .3, 1.7, 0, TAU); c.fill();
  c.strokeStyle = 'rgba(240,240,245,.65)'; c.lineWidth = .5; for (const a of [-.32, -.08, .18]) for (const k of [0, 1]) { c.beginPath(); c.moveTo(17, 3); c.quadraticCurveTo(19 + k * 2, 3 + a * 10, 25 + k * 3, 3 + a * (24 + k * 9) + sniff); c.stroke(); }
  c.restore(); c.restore();
}

export function street(home) {
  const el = document.createElement('div'), cv = document.createElement('canvas'), c = cv.getContext('2d'), back = document.createElement('canvas'); el.className = 'street'; el.setAttribute('aria-hidden', 'true'); back.className = 'back'; el.append(back, cv); el.hidden = true; (document.querySelector('footer') || home).after(el);
  const height = 214, TOP = 66, GUT = 108, floor = 134, lobes = [2, 3, 5, 7].map(n => ({ n, a: rnd(.02, .05), p: rnd(0, TAU) }));
  let on = false, faded = -1, W = 0, small = false, vol = 0, shown = 0, from = 0, wide = 0, spin = 0, alpha = 0, last = 0, seen = false, tex = null, whirl = null, eyeing = null, glance = 0, spots = [], rings = [], bits = [], rat = null;
  new IntersectionObserver(e => seen = e[e.length - 1].isIntersecting).observe(el);
  const oval = (x, y, rx, ry, g = c) => { g.beginPath(); g.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), 0, 0, TAU); };
  const gw = () => small ? 58 : 84;                                          // half the width of the drain

  let day = false; const L = (dark, light) => day ? light : dark;              // the same corner at night, or by day in light mode
  addEventListener('themechange', () => { W = 0; fresh = true; });
  function paintStreet(k) { day = document.documentElement.classList.contains('light');                                                  // drawn once, then reused every frame
    back.width = W * k; back.height = height * k; const b = back.getContext('2d'); b.setTransform(k, 0, 0, k, 0, 0); let seed = 11; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, x = W / 2, d = gw();
    let g = b.createLinearGradient(0, 14, 0, TOP); g.addColorStop(0, L('#0b0b0c', '#f1f1f2')); g.addColorStop(.35, L('#2c2c30', '#dcdcdf')); g.addColorStop(1, L('#5b5b61', '#c6c6ca')); b.fillStyle = g; b.fillRect(0, 14, W, TOP - 14);      // sidewalk
    g = b.createLinearGradient(0, TOP, 0, GUT); g.addColorStop(0, L('#47474c', '#b2b2b7')); g.addColorStop(1, L('#1d1d20', '#8c8c92')); b.fillStyle = g; b.fillRect(0, TOP, W, GUT - TOP);      // curb
    g = b.createLinearGradient(0, GUT, 0, height); g.addColorStop(0, L('#0d0d0f', '#6f6f75')); g.addColorStop(.3, L('#1b1b1e', '#85858b')); g.addColorStop(1, L('#070708', '#a9a9ae')); b.fillStyle = g; b.fillRect(0, GUT, W, height - GUT);      // road
    const n = Math.min(5200, W * 4.2); for (let i = 0; i < n; i++) { const y = 16 + R() * (height - 16), l = R(); b.fillStyle = l > .5 ? `rgba(255,255,255,${(.03 + R() * .08).toFixed(3)})` : `rgba(0,0,0,${(.1 + R() * .25).toFixed(3)})`; const z = R() < .06 ? 2 : 1; b.fillRect(R() * W, y, z, z); }
    b.fillStyle = 'rgba(255,255,255,.34)'; b.fillRect(0, TOP - 2, W, 2); b.fillStyle = 'rgba(255,255,255,.1)'; b.fillRect(0, TOP, W, 3); b.fillStyle = L('rgba(0,0,0,.55)', 'rgba(0,0,0,.3)'); b.fillRect(0, GUT - 2, W, 4);
    const gap = small ? 150 : 230; for (let i = -Math.ceil(W / gap / 2); i <= W / gap / 2 + 1; i++) { const j = x + (i - .5) * gap; b.strokeStyle = L('rgba(0,0,0,.6)', 'rgba(0,0,0,.34)'); b.lineWidth = 2; b.beginPath(); b.moveTo(x + (j - x) * .8, 16); b.lineTo(j, TOP); b.lineTo(j, GUT); b.stroke(); b.strokeStyle = 'rgba(255,255,255,.12)'; b.lineWidth = 1; b.beginPath(); b.moveTo(x + (j - x) * .8 + 2, 16); b.lineTo(j + 2, TOP); b.lineTo(j + 2, GUT); b.stroke(); }
    b.strokeStyle = 'rgba(0,0,0,.55)'; b.lineWidth = 1.1; for (let i = 0; i < W / 170; i++) { let a = R() * W, y = TOP + R() * 8; b.beginPath(); b.moveTo(a, y - 16); for (let q = 0; q < 6; q++) { a += (R() - .5) * 16; y += 5 + R() * 4; b.lineTo(a, Math.min(y, GUT)); } b.stroke(); }      // cracks
    b.fillStyle = '#8b8b91'; b.beginPath(); b.roundRect(x - d - 7, TOP + 5, d * 2 + 14, GUT - TOP - 3, 5); b.fill(); g = b.createLinearGradient(0, TOP + 10, 0, GUT); g.addColorStop(0, '#000'); g.addColorStop(1, '#0c0c0e'); b.fillStyle = g; b.beginPath(); b.roundRect(x - d, TOP + 11, d * 2, GUT - TOP - 9, 4); b.fill();      // sewer mouth
    b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(x - d - 5, TOP + 5, d * 2 + 10, 1.4);
    const y1 = GUT + 6, y2 = GUT + 46, s1 = d * .92, s2 = d * 1.12, trap = (p, q) => { b.beginPath(); b.moveTo(x - s1 - p, y1 - q); b.lineTo(x + s1 + p, y1 - q); b.lineTo(x + s2 + p, y2 + q); b.lineTo(x - s2 - p, y2 + q); b.closePath(); };      // grate in the gutter
    g = b.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, '#55555a'); g.addColorStop(1, '#a5a5ab'); b.fillStyle = g; trap(5, 4); b.fill(); b.fillStyle = '#020203'; trap(0, 0); b.fill(); const bars = small ? 8 : 11; for (let i = 1; i < bars; i++) { const q = i / bars * 2 - 1; g = b.createLinearGradient(0, y1, 0, y2); g.addColorStop(0, '#5f5f65'); g.addColorStop(1, '#b9b9bf'); b.strokeStyle = g; b.lineWidth = small ? 4 : 5; b.beginPath(); b.moveTo(x + q * s1, y1); b.lineTo(x + q * s2, y2); b.stroke(); }
    b.strokeStyle = '#8d8d93'; b.lineWidth = 4; b.beginPath(); b.moveTo(x - (s1 + s2) / 2, (y1 + y2) / 2); b.lineTo(x + (s1 + s2) / 2, (y1 + y2) / 2); b.stroke();
    b.globalCompositeOperation = 'destination-out'; g = b.createLinearGradient(0, 0, W, 0); const e = small ? .05 : .13; g.addColorStop(0, '#000'); g.addColorStop(e, 'transparent'); g.addColorStop(1 - e, 'transparent'); g.addColorStop(1, '#000'); b.fillStyle = g; b.fillRect(0, 0, W, height); g = b.createLinearGradient(0, 10, 0, 44); g.addColorStop(0, '#000'); g.addColorStop(1, 'transparent'); b.fillStyle = g; b.fillRect(0, 0, W, 44); g = b.createLinearGradient(0, height - 40, 0, height); g.addColorStop(0, 'transparent'); g.addColorStop(1, '#000'); b.fillStyle = g; b.fillRect(0, height - 40, W, 40);
  }
  function paintBlood() {                                                   // the pool's colour and its whirl are painted once, then only moved and stretched
    const mk = f => { const q = document.createElement('canvas'); q.width = q.height = 320; const b = q.getContext('2d'); b.translate(160, 160); f(b); return q; };
    tex = mk(b => { const g = b.createRadialGradient(0, 0, 2, 0, 0, 150); g.addColorStop(0, '#470711'); g.addColorStop(.5, '#630a17'); g.addColorStop(.88, '#780c1c'); g.addColorStop(1, '#520914'); b.fillStyle = g; b.fillRect(-160, -160, 320, 320); });
    whirl = mk(b => { for (let i = 0; i < 9; i++) { b.beginPath(); for (let k = 0; k <= 34; k++) { const q = k / 34, a = i * .698 + q * 4.6, r = 7 + (1 - q) * 146; b[k ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } b.strokeStyle = i % 2 ? 'rgba(217,21,43,.75)' : 'rgba(35,1,6,.32)'; b.lineWidth = i % 2 ? 1.8 : 4; b.stroke(); }
      const g = b.createRadialGradient(0, 0, 1, 0, 0, 40); g.addColorStop(0, '#000'); g.addColorStop(.45, 'rgba(10,0,2,.92)'); g.addColorStop(1, 'rgba(30,1,6,0)'); b.fillStyle = g; b.fillRect(-42, -42, 84, 84); });
  }
  let fresh = true; new ResizeObserver(() => fresh = true).observe(el);
  const size = () => { if (!fresh) return; const w = el.clientWidth; if (!w) return; fresh = false; if (w === W) return; W = w; small = W < 700; const k = Math.min(devicePixelRatio, small ? 2.5 : 2); cv.width = Math.round(w * k); cv.height = Math.round(height * k); c.setTransform(k, 0, 0, k, 0, 0); paintStreet(Math.min(devicePixelRatio, 2)); if (!tex) paintBlood(); };

  /* --- the rat --- */
  const scale = () => small ? 1 : 1.3;
  function plan(now, p) {                                                    // what it does next
    const r = rat, x = W / 2, reach = Math.min(W * .4, 430), near = gw() + 24;
    if (p > .74) { r.do = 'to'; r.goal = x - r.side * (gw() * .5); r.then = 'ready'; r.v = 230; return; }
    if (r.do === 'to') { r.do = 'watch'; eyeing = null; const nervous = p > 0; r.mood = nervous ? (Math.random() < .5 ? 'lean' : 'down') : ['down', 'up', 'down', 'rear'][Math.random() * 4 | 0]; r.until = now + (nervous ? rnd(420, 1000) : rnd(700, 1700)); r.dir = Math.sign(x - r.x) || 1; return; }
    r.do = 'to'; const other = p > 0 ? near * rnd(.5, 1.7) : rnd(near, reach); r.goal = x + (Math.random() < (p > 0 ? .85 : .62) ? -Math.sign(r.x - x || 1) : Math.sign(r.x - x || 1)) * Math.min(other, W / 2 - 34); r.v = p > 0 ? rnd(170, 260) : rnd(120, 200);
  }
  function ratStep(now, dt, p, drops, busy) {
    const x = W / 2; if (!rat) { if (p > .55 || alpha < .75) return; const side = Math.random() < .5 ? -1 : 1; rat = { x: x + side * (W / 2 + 60), side: 1, dir: -side, do: 'to', goal: x + side * (gw() + rnd(30, 70)), v: 210, gait: 0, go: 0, look: 0, crouch: 0, rear: 0, y: 0, k: 1, sink: .42, turn: 0, air: 0, blinkAt: now + 2000 }; }
    const r = rat, s = scale(), ease = (key, to, ms) => { r[key] += (to - r[key]) * (1 - Math.exp(-dt / ms)); }; let look = .05, crouch = 0, rear = 0, go = 0; if (busy) glance = now;
    if (r.do === 'to') { const d = r.goal - r.x; if (Math.abs(d) < 5) { if (r.then) { r.do = r.then; r.then = 0; r.until = now + 620; r.dir = Math.sign(x - r.x) || 1; } else plan(now, p); } else { r.dir = Math.sign(d); r.x += r.dir * Math.min(Math.abs(d), r.v * scale() * .8 * dt / 1000); go = 1; r.gait += dt * r.v / 15500; } }
    else if (r.do === 'watch' && busy) {                                    // while blood is still coming: eyes on one drop, all the way down, then back up for the next
      if (eyeing && (eyeing.done || !drops.includes(eyeing))) { eyeing = null; r.rest = now + 200; r.seen = (r.seen || 0) + 1; }
      if (!eyeing && now > (r.rest || 0) && (r.seen || 0) >= (r.enough || 2)) { r.seen = 0; r.enough = 1 + Math.ceil(Math.random() * 3); r.do = 'to'; const n = drops.find(d => !d.done), at = n ? n.x : x, far = Math.random() < .3; r.goal = clamp(at + (far ? -Math.sign(r.x - at || 1) : Math.random() < .5 ? -1 : 1) * rnd(45, far ? 190 : 110) * s, 40, W - 40); if (Math.abs(r.goal - r.x) < 40) r.goal = clamp(r.x + (r.x > x ? -1 : 1) * 90 * s, 40, W - 40); r.v = rnd(190, 270); }      // a few drops watched, then he scurries to a new spot
      else if (!eyeing && now > (r.rest || 0)) { let best = null; for (const d of drops) if (!d.done && d.y > -560 && d.y < 20 && (!best || d.y > best.y)) best = d; eyeing = best; if (best) r.bored = 0; else if (!r.bored) r.bored = now + rnd(700, 1200); else if (now > r.bored) { r.bored = 0; r.seen = 99; } }      // nothing falling: he gets restless
      if (eyeing) { const hx = r.x + r.dir * 20 * s, hy = TOP - 17 * s, dx = eyeing.x - hx; if (Math.abs(eyeing.x - r.x) > 16) r.dir = Math.sign(eyeing.x - r.x); look = clamp(Math.atan2(eyeing.y - hy, Math.abs(dx) + 14), -1.3, .72); rear = clamp((-look - .75) / .55, 0, 1) * .7; r.quick = 1; }
      else if (now < (r.rest || 0)) look = .5; else { look = -.95 + .08 * Math.sin(now / 420); rear = .3; }
    }
    else if (r.do === 'watch') { if (r.mood === 'up') look = -.62; else if (r.mood === 'rear') { rear = 1; look = -.25; } else if (r.mood === 'lean') { look = .52; crouch = .55 + .35 * Math.sin(now / 90); } else look = .4 + .14 * Math.sin(now / 380); if (now > r.until || p > .74) plan(now, p); }
    else if (r.do === 'ready') { crouch = 1; look = .35; if (now > r.until) { r.do = 'jump'; r.t = now; r.x0 = r.x; } }
    else if (r.do === 'jump') { const q = clamp((now - r.t) / 620, 0, 1); r.x = r.x0 + (x - r.x0) * q; r.y = -86 * q * (1 - q) * 1.7 + (floor + 2 - TOP) * q * q; r.air = Math.sin(q * 3.1416); r.turn = -.5 + 1.35 * q; if (q >= 1) { r.do = 'swim'; r.t = now; r.air = 0; r.turn = -.25; r.x = x + gw() * .62; splash(x, floor, 16); vol = Math.min(1, vol + .05); } }
    else if (r.do === 'swim') { const q = clamp((now - r.t) / 1500, 0, 1), a = q * q * 13, w = (1 - q) * gw() * .62; r.x = x + Math.cos(a) * w; r.y = floor - TOP + Math.sin(a) * w * .26; r.dir = Math.sin(a) > 0 ? -1 : 1; r.sink = .42 + .58 * smooth(q); r.k = 1 - .42 * q; r.turn = -.25; r.gait += dt / 45; if (q >= 1) { r.do = 'gone'; splash(x, floor, 6); } }
    ease('look', look, r.quick ? 55 : 110); r.quick = 0; ease('crouch', crouch, 70); ease('rear', rear, 130); ease('go', go, 60); r.blink = now > r.blinkAt; if (now > r.blinkAt + 110) r.blinkAt = now + rnd(1200, 3600);
    if (r.do === 'gone' && p === 0) rat = null;
  }
  const splash = (x, y, n) => { const t = performance.now(); rings.push({ x, y, t }, { x, y, t: t + 130 }); for (let i = 0; i < n; i++) bits.push({ x, y, t, vx: rnd(-130, 130), vy: rnd(90, 230), r: rnd(1.2, 2.8) }); };
  function ratDraw(now) {
    const r = rat; if (!r || r.do === 'gone') return; const s = scale() * r.k, swim = r.do === 'swim', gy = TOP - 1; c.save();
    if (r.do !== 'jump' && !swim) { c.fillStyle = 'rgba(0,0,0,.45)'; oval(r.x - r.dir * 3, gy + 1, 30 * s, 3); c.fill(); }
    if (swim) { c.beginPath(); c.rect(0, 0, W, gy + r.y); c.clip(); }
    c.translate(r.x, gy + (r.y || 0) + (swim ? r.sink * 30 * s : 0)); c.scale(r.dir * s, s); if (r.turn && (swim || r.do === 'jump')) c.rotate(r.turn);
    drawRat(c, { ...r, go: swim ? 0 : r.go, air: r.air || 0, t: now / 1000 }); c.restore();
  }

  /* --- blood --- */
  const blob = (x, y, rx, ry, t) => { c.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * TAU; let r = 1; for (const l of lobes) r += l.a * Math.sin(a * l.n + l.p + t * .12 * (l.n % 2 ? 1 : -1)); c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * rx * (1 + (r - 1) * Math.min(1, ry * 1.6 / rx)), y + Math.sin(a) * ry * r); } c.closePath(); };
  function draw(now, p) {
    const x = W / 2, y = floor, t = now / 1000, d = gw(), pull = p > 0 ? smooth(clamp(p * 7, 0, 1)) * clamp((1 - p) * 9, 0, 1) : 0, most = Math.min(W * .52, 640), rise = 10 * shown;
    const rx = shown > .003 ? 18 + Math.sqrt(shown) * (most - 18) : 0, ry = Math.min(56, 5 + Math.sqrt(shown) * 50); wide = Math.max(wide, rx);
    c.clearRect(0, 0, W, height); c.save(); c.beginPath(); c.rect(0, GUT - rise, W, height); c.clip();      // the curb holds it back
    if (p > 0 && wide > 20) { c.globalAlpha = .38 * (1 - p * .7); c.fillStyle = L('#4d0610', '#5f0c18'); blob(x, y, wide, 54, 0); c.fill(); c.globalAlpha = 1; }
    if (p < .5) for (const s of spots) { const q = clamp((now - s.t) / 700, 0, 1), k = (1 - p * 2) * s.w; if (now < s.t || Math.abs(s.x - x) < rx * .75) continue; const ex = s.x + (x - s.x) * smooth(q), ey = s.y + (y - s.y) * smooth(q); c.strokeStyle = c.fillStyle = '#6d0b19'; c.lineCap = 'round'; c.lineWidth = 5 * k + .4; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(ex, ey); c.stroke(); oval(s.x, s.y, 14 * k, 5 * k); c.fill(); }
    if (rx > 1) {
      c.fillStyle = '#3a0610'; blob(x, y + 1.5, rx + 3, ry + 2, t); c.fill(); blob(x, y, rx, ry, t); c.clip(); c.drawImage(tex, x - rx * 1.15, y - ry * 1.15, rx * 2.3, ry * 2.3);
      c.globalAlpha = .42; c.fillStyle = '#d9152b'; oval(x - rx * .34, y - ry * .42, rx * .3, ry * .1); c.fill(); oval(x + rx * .42, y - ry * .26, rx * .16, ry * .07); c.fill();
      if (pull) { const R = Math.min(rx * 1.1, d * 3.6); c.save(); c.globalAlpha = pull; c.translate(x, y); c.scale(1, .32); c.rotate(spin); c.drawImage(whirl, -R, -R, R * 2, R * 2); c.restore(); }
    }
    c.restore(); c.globalAlpha = 1;
    if (pull) { c.save(); c.beginPath(); c.rect(x - d, TOP + 11, d * 2, GUT - TOP - 9); c.clip(); c.globalAlpha = clamp(shown * 2, 0, 1); for (let i = 0; i < 7; i++) { const q = i / 6 * 2 - 1; c.fillStyle = i % 2 ? '#5a0915' : '#780c1c'; oval(x + q * d * .9, GUT + 3, d * .24, 9 + 5 * Math.sin(t * 5 + i * 1.9)); c.fill(); } c.restore(); }      // pouring into the mouth of the drain
    rings = rings.filter(r => now - r.t < 1200); for (const r of rings) { const q = (now - r.t) / 1200; if (q < 0) continue; c.globalAlpha = (1 - q) * .6; c.strokeStyle = '#d9152b'; c.lineWidth = 1.3; oval(r.x, r.y, 4 + q * 54, 1 + q * 11); c.stroke(); } c.globalAlpha = 1;
    ratDraw(now);
    bits = bits.filter(b => now - b.t < 700); c.fillStyle = '#850d1f'; for (const b of bits) { const q = (now - b.t) / 1000, by = b.y - b.vy * q + 520 * q * q; if (by > b.y + 3) continue; c.fillRect(b.x + b.vx * q - b.r, by - b.r, b.r * 2, b.r * 2); }
  }
  const close = () => { on = false; vol = shown = alpha = wide = 0; spots = []; rings = []; bits = []; rat = null; eyeing = null; faded = -1; el.classList.add('shut'); setTimeout(() => { if (!on) el.hidden = true; }, 900); };
  return {
    height, floor, get on() { return on; },
    open() { if (on) return; on = true; last = 0; from = 0; el.classList.remove('shut'); el.hidden = false; size(); },
    land(x, y) { if (!on) return; const t = performance.now(); vol = Math.min(1, vol + .15); rings.push({ x, y, t }); if (rings.length > 6) rings.shift(); for (let i = 0; i < 4; i++) bits.push({ x, y, t, vx: rnd(-60, 60), vy: rnd(50, 130), r: 1.5 }); if (spots.length < 14) spots.push({ x, y, t: t + 40, w: rnd(.7, 1.15) }); },
    step(now, p, away, drops, busy) {                                                    // p: 0 while it bleeds, up to 1 as the eye heals
      if (!on) return; el.hidden = away; const dt = Math.min(80, now - (last || now)); last = now; if (p >= 1) { close(); return; }
      alpha = clamp(alpha + (p < .93 ? dt : -dt) / 900, 0, 1);
      if (p > 0) { from = Math.max(from, vol, .12); const inside = rat && (rat.do === 'swim' || rat.do === 'gone'), left = inside || p > .9 ? .26 * (1 - smooth(clamp((p - .84) / .09, 0, 1))) : 1 - .74 * smooth(clamp(p / .76, 0, 1)); vol = Math.min(vol, from * left); spin += dt * (.003 + .005 * p); } else from = 0;
      shown += (vol - shown) * (1 - Math.exp(-dt / 300)); if (!away) { size(); ratStep(now, dt, p, drops, busy); if (alpha !== faded) { faded = alpha; el.style.opacity = alpha.toFixed(3); } if (seen) draw(now, p); }
    } };
}
