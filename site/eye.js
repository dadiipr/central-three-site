// The big eye on the front page. It looks around, follows a mouse or finger, and blinks.
// The upper lid slides down over the iris, the way a real one does. Shapes come from the logo itself.
import { LID, IRIS } from './logos.js';
import { dripper } from './blood.js';

const CX = 1094, CY = 487, CORNER = 487, INNER = 238, RIGHT = 2000, STEP = 10;
const NS = 'http://www.w3.org/2000/svg', clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a);

// Turn the logo's curves into points, so the lid can bend.
function outlines(d) {
  const tok = d.match(/[MLCZ]|-?\d*\.?\d+/gi), out = []; let i = 0, cmd = '', cur = null, x = 0, y = 0; const n = () => +tok[i++];
  while (i < tok.length) {
    if (/[a-z]/i.test(tok[i])) cmd = tok[i++].toUpperCase();
    if (cmd === 'Z') continue;
    if (cmd === 'M') { x = n(); y = n(); out.push(cur = [[x, y]]); cmd = 'L'; }
    else if (cmd === 'L') { const a = n(), b = n(), k = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) / 14)); for (let s = 1; s <= k; s++) cur.push([x + (a - x) * s / k, y + (b - y) * s / k]); x = a; y = b; }
    else if (cmd === 'C') {
      const a = n(), b = n(), c = n(), e = n(), f = n(), g = n(), k = clamp(Math.ceil((Math.hypot(a - x, b - y) + Math.hypot(c - a, e - b) + Math.hypot(f - c, g - e)) / 14), 1, 60);
      for (let s = 1; s <= k; s++) { const t = s / k, u = 1 - t; cur.push([u * u * u * x + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * f, u * u * u * y + 3 * u * u * t * b + 3 * u * t * t * e + t * t * t * g]); }
      x = f; y = g;
    } else i++;
  }
  return out;
}

// Red veins that creep in from the edges as the eye is clicked. Same pattern every visit, so it always looks right.
const CLICKS = 14, RESTED = 5000, RECOVER = 15000;                           // clicks to fully bloodshot; starts healing after 5 seconds, clear at 20 (ms)
const FIRST = 2, HELD = 14, EASE = 6;                                                  // once fully red: extra clicks before it bleeds, and the most blood it can hold back
function veins(r, open) {                                                    // open(x, y): is this spot visible between the lids
  let seed = 91; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647, out = [];
  const grow = (x, y, ang, len, w, from, span, depth) => {
    const pts = [[x, y]], kids = [], n = Math.max(4, Math.round(len / 25)); let a = ang, wob = 0, first = depth ? 0 : -1;
    for (let i = 0; i < n; i++) {
      wob = wob * .5 + (R() - .5) * 1.25; const home = Math.atan2(CY - y, CX - x); let d = home - a; d = Math.atan2(Math.sin(d), Math.cos(d));
      a += d * (depth ? .06 : .2); x += Math.cos(a + wob) * len / n; y += Math.sin(a + wob) * len / n; pts.push([x, y]); if (first < 0 && open(x, y)) first = i; if (Math.hypot(x - CX, y - CY) < r - 14) break;
      if (depth < 2 && i > 0 && R() < [.27, .16][depth]) kids.push([x, y, a + (R() < .5 ? -1 : 1) * (.4 + R() * .65), i]);
    }
    if (pts.length < 3 || !pts.some(([u, v]) => [-190, 0, 190].some(e => open(u + e, v)) || open(u, v + 75) || open(u, v - 75))) return; const last = pts.length - 1, start = first < 0 ? .85 : Math.max(0, (first - 1) / last);
    let d = `M${pts[0].map(v => v.toFixed(1)).join(' ')}`; for (let i = 1; i < last; i++) { const [p, q] = [pts[i], pts[i + 1]]; d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${((p[0] + q[0]) / 2).toFixed(1)} ${((p[1] + q[1]) / 2).toFixed(1)}`; }
    out.push({ d, w, from, span, start });
    for (const [kx, ky, ka, i] of kids) { const at = clamp((i / last - start) / (1 - start), 0, 1); grow(kx, ky, ka, len * (.2 + R() * .24), w * .6, from + span * at + .02, Math.max(.12, (1 - from - span * at) * (.45 + R() * .3)), depth + 1); }      // twigs sprout as the vein passes
  };
  const N = 17; for (let i = 0; i < N; i++) { const a = (i + R() * .8) / N * 6.283, side = Math.abs(Math.cos(a)), ex = 1130 + R() * 140, ey = 500 + R() * 70, x = CX + Math.cos(a) * ex, y = CY + Math.sin(a) * ey, far = Math.hypot(x - CX, y - CY) - r;
    const aim = Math.atan2(CY - y, CX - x), wait = (i * 7 % N) / N * .1, fan = R() < .4 ? 2 : 3;
    for (let k = 0; k < fan; k++) grow(x + (R() - .5) * 60, y + (R() - .5) * 60, aim + (k - (fan - 1) / 2) * (.3 + R() * .18), far * (k === 1 ? .95 + R() * .2 : .66 + R() * .4), (3 + side * 1.9 + R() * 1.4) * (k === 1 ? 1 : .74), wait + k * .015, .8, 0); }      // they all creep in together, from every side
  return out;
}

export function startEye(svg) {
  const parts = outlines(LID).sort((a, b) => Math.min(...a.map(p => p[0])) - Math.min(...b.map(p => p[0])));
  const N = Math.ceil((RIGHT - 0) / STEP) + 1, top = Array(N).fill(null), outer = Array(N).fill(null), low = Array(N).fill(null);
  const mark = (pts, keep, tab, pick) => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (!keep(p) || !keep(q)) return;
    const a = p[0] < q[0] ? p : q, b = a === p ? q : p; for (let c = Math.ceil(a[0] / STEP); c * STEP <= b[0]; c++) { const y = b[0] === a[0] ? a[1] : a[1] + (b[1] - a[1]) * (c * STEP - a[0]) / (b[0] - a[0]); if (c >= 0 && c < N) tab[c] = tab[c] === null ? y : pick(tab[c], y); } });
  mark(parts[0], p => p[1] <= CORNER, top, Math.max);                       // inner edge of the upper lid
  mark(parts[0], p => p[1] <= CORNER, outer, Math.min);                     // outer edge of the upper lid
  parts.forEach((pts, i) => mark(pts, p => i > 0 || p[1] >= CORNER, low, Math.min));  // upper edge of the lower lid
  const fill = tab => { for (let i = 0; i < N && tab[i] === null; i++) tab[i] = CORNER; let last = -1; for (let i = 0; i < N; i++) if (tab[i] !== null) { if (last >= 0 && i - last > 1) for (let j = last + 1; j < i; j++) tab[j] = tab[last] + (tab[i] - tab[last]) * (j - last) / (i - last); last = i; }
    const s = (tab[last] - tab[last - 12]) / 12; for (let j = last + 1; j < N; j++) tab[j] = tab[last] + s * (j - last); };
  fill(top); fill(outer); fill(low);
  // Where each edge of the upper lid ends up when closed: resting along the lower lid, with one smooth bend at the corner.
  const c0 = Math.ceil(INNER / STEP), ease = q => (q = clamp(q, 0, 1), q * q * (3 - 2 * q));
  const soft = (tab, w) => tab.map((_, i) => { let a = 0, n = 0; for (let k = -3 * w; k <= 3 * w; k++) { const g = Math.exp(-((k / w) ** 2)); a += g * tab[clamp(i + k, 0, N - 1)]; n += g; } return a / n; });
  const rest = low.map((y, i) => i <= c0 ? CORNER : y), restS = soft(rest, 10), line = rest.map((y, i) => { const q = ease((i - c0) / 14); return y * (1 - q) + restS[i] * q; });
  const thick = top.map((y, i) => i <= c0 ? 62 : clamp(y - outer[i], 0, 62)), shutTop = soft(line.map((y, i) => y - thick[i] * ease(i / 34)), 11);
  const dIn = top.map((y, i) => i <= c0 ? 0 : line[i] - y + 14 * ease((i - c0) / 2) * Math.min(1, thick[i] / 40)), dOut = outer.map((y, i) => { const q = ease((i - 2) / 34), tip = CORNER + (y - CORNER) * .3; return tip * (1 - q) + shutTop[i] * q - y; });
  const at = (tab, x) => { const f = clamp(x / STEP, 0, N - 1.001), i = f | 0; return tab[i] + (tab[i + 1] - tab[i]) * (f - i); };
  const str = pts => 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') + 'Z';

  svg.innerHTML = `<defs><radialGradient id="eye-flush"><stop class="t0" offset=".2"/><stop class="t1" offset=".62"/><stop class="t2" offset="1"/></radialGradient><linearGradient id="eye-seep" gradientUnits="userSpaceOnUse"><stop class="sa" offset=".2" stop-opacity="0"/><stop class="sm" offset=".3" stop-opacity=".4"/><stop class="s0" offset=".42" stop-opacity="1"/><stop class="s1" offset=".68"/><stop class="s2" offset=".95"/></linearGradient><linearGradient id="eye-end" gradientUnits="userSpaceOnUse"><stop offset="0" stop-opacity="0"/><stop offset=".4" stop-opacity=".14"/><stop offset=".72" stop-opacity=".66"/><stop offset="1"/></linearGradient><radialGradient id="eye-near"><stop offset=".22"/><stop offset=".42" stop-opacity=".84"/><stop offset=".62" stop-opacity=".5"/><stop offset=".82" stop-opacity=".16"/><stop offset="1" stop-opacity="0"/></radialGradient><mask id="eye-keep" maskUnits="userSpaceOnUse" x="-20" y="-20" width="2040" height="1067"><rect x="-20" y="-20" width="2040" height="1067" fill="#fff"/><ellipse rx="185" ry="88" fill="url(#eye-near)"/><path fill="#000"/></mask><linearGradient id="eye-fade"><stop offset=".1" stop-opacity="0"/><stop offset=".82"/></linearGradient><clipPath id="eye-open"><path/></clipPath><clipPath id="eye-wet"><path/></clipPath></defs><rect x="-20" y="-20" width="2040" height="1067" fill="transparent"/><g class="wet" clip-path="url(#eye-wet)" visibility="hidden"><g class="blood"><ellipse class="flush" cx="${CX}" cy="${CY}" rx="1400" ry="720" fill="url(#eye-flush)" opacity="0"/></g><g mask="url(#eye-keep)"><g class="veins" fill="none" stroke="#d9152b" stroke-linecap="round" stroke-linejoin="round"></g></g><rect x="1700" y="-20" width="340" height="1067" fill="url(#eye-fade)"/></g><path class="end" fill="url(#eye-end)"/><g class="flow" visibility="hidden"><path fill="url(#eye-seep)"/><path fill="#d9152b" fill-opacity=".75"/></g><path class="low" fill-rule="nonzero"/><path class="lid" fill-rule="nonzero"/><path class="lid seam" fill="none" stroke-width="0" stroke-linejoin="round"/><g class="runs"></g><g clip-path="url(#eye-open)"><circle class="back"/><path class="iris" fill-rule="evenodd" d="${IRIS}"/></g>`;
  const lidEl = svg.querySelector('.lid'), seamEl = svg.querySelector('.seam'), clipEl = svg.querySelector('#eye-open path'), wetEl = svg.querySelector('#eye-wet path'), wet = svg.querySelector('.wet'), irisEl = svg.querySelector('.iris'), upper = str(parts[0]);
  const box = irisEl.getBBox(), rad = Math.min(box.width, box.height) / 2 || 300, back = svg.querySelector('.back'), blood = svg.querySelector('.blood'), veinsEl = svg.querySelector('.veins'), flush = svg.querySelector('.flush');
  back.setAttribute('cx', box.x + box.width / 2); back.setAttribute('cy', box.y + box.height / 2); back.setAttribute('r', rad * .985);
  let net = null, strain = 0, sore = 0, clickedAt = -1e9, extra = 0, healFrom = 0, held = 0, painted = 0, jolt = 0, dartX = 0, dartY = 0, dartAt = 0; const home = svg.closest('.view') || svg.parentNode, drips = dripper(home, () => performance.now() - clickedAt, RESTED, RECOVER, () => held > 0);                  // strain is what's shown, sore is where it's heading
  function redden() {                                                       // 0 clear, 1 fully bloodshot
    if (!net) { const g = svg.querySelector('.veins'); net = veins(rad, (vx, vy) => { const i = Math.round(vx / STEP); return i > c0 && i < N - 6 && vy > top[i] && vy < low[i]; }).map(v => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', v.d); p.setAttribute('stroke-width', v.w.toFixed(1)); p.setAttribute('pathLength', 1); p.setAttribute('stroke-dasharray', '1 2'); g.append(p); return { ...v, p }; }); }
    wet.setAttribute('visibility', strain > .004 ? 'visible' : 'hidden'); drawn = null; flush.setAttribute('opacity', (strain * .47).toFixed(3));
    for (const v of net) { const g = clamp((strain - v.from) / v.span, 0, 1), q = g > 0 ? v.start + (1 - v.start) * (.09 + .91 * (1 - (1 - g) ** 1.35)) : 0; if (q === v.q) continue; v.q = q; v.p.setAttribute('visibility', q > 0 ? 'inherit' : 'hidden'); v.p.setAttribute('stroke-dashoffset', (1 - q).toFixed(3)); v.p.setAttribute('stroke-width', Math.max(1.3, v.w * (.42 + .75 * strain * g)).toFixed(1)); v.p.setAttribute('opacity', (.72 + .28 * g).toFixed(2)); }
    svg.dataset.strain = strain.toFixed(2);
  }
  const lowEl = svg.querySelector('.low'); lowEl.setAttribute('d', parts.slice(1).map(str).join(''));
  // how far the red may tuck under each lid without poking out the other side
  const inLid = (x, y) => { const q = svg.createSVGPoint(); q.x = x; q.y = y; return lowEl.isPointInFill(q) || lidEl.isPointInFill(q); };
  lidEl.setAttribute('d', upper); const under = low.map((y, i) => { let k = 0; try { while (k < 20 && inLid(i * STEP, y + k + 5)) k += 4; } catch { /* older browser: no tuck */ } return Math.max(0, k - 3); });
  let drawn = null, mouth = '';
  const upPts = parts[0].map(p => { if (p[1] >= CORNER) return [p[0], p[1], 0]; const inside = p[0] > INNER && Math.abs(p[1] - at(top, p[0])) < Math.abs(p[1] - at(outer, p[0])); return [p[0], p[1], at(inside ? dIn : dOut, p[0])]; });
  const from = upPts.findIndex((p, i) => p[1] < CORNER && upPts.at(i - 1)[1] >= CORNER), moving = []; for (let k = 0; k < upPts.length; k++) { const i = (from + k) % upPts.length; if (upPts[i][1] >= CORNER) break; moving.push(i); }
  function lids(t) {                                                        // 0 open, 1 closed
    if (drawn !== null && Math.abs(t - drawn) < .002) return; drawn = t;
    seamEl.setAttribute('stroke-width', (10 * clamp(t * 1.5 - .5, 0, 1)).toFixed(1));      // closes hairline gaps as the lids meet
    const now = upPts.map(p => [p[0], p[1] + p[2] * t]); lidEl.setAttribute('d', Math.abs(t) < .002 ? upper : str(now)); seamEl.setAttribute('d', t > .33 ? str(moving.map(i => now[i])).slice(0, -1) : '');
    const up = [], dn = []; for (let i = c0; i < N; i += 2) { const b = low[i] - 15, a = Math.min(b, top[i] + dIn[i] * t + 17); up.push([i * STEP, a]); dn.unshift([i * STEP, b]); }
    clipEl.setAttribute('d', str([...up, ...dn]));
    const cy = Math.max(CORNER, top[c0 + 2] + dIn[c0 + 2] * t), wu = [[INNER, cy]], wd = [], shut = clamp((t - .72) / .2, 0, 1);              // the red stays strictly between the lids, and is gone before they meet
    for (let i = c0 + 2; i < N; i += 2) { const inner = top[i] + dIn[i] * t, over = outer[i] + dOut[i] * t, b = low[i] + under[i] * (1 - shut); wu.push([i * STEP, Math.min(b, inner - clamp((inner - over) * .5, 0, 20) + shut * 22)]); wd.unshift([i * STEP, b]); }
    wetEl.setAttribute('d', str([...wu, ...wd]) + mouth); 
  }
  const place = (x, y) => { const z = calm.matches ? 1 : 1 - .09 * jolt, m = `translate(${(CX + x * 195).toFixed(1)} ${(CY + y * 78).toFixed(1)}) scale(${(z * (1 - .13 * x * x)).toFixed(4)} ${(z * (1 - .05 * y * y)).toFixed(4)}) translate(${-CX} ${-CY})`; irisEl.setAttribute('transform', m); back.setAttribute('transform', m); if (strain > .004) { blood.setAttribute('transform', m); veinsEl.setAttribute('transform', m); } };                  // the veins are attached to the iris

  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let x = 0, y = 0, tx = 0, ty = 0, seenAt = -1e9, hold = 0, nextBlink = 0, blinkAt = -1, again = 0, wakeAt = performance.now() + 200, lidT = 1, raf = 0, last = 0, inView = true;
  const CLOSE = 95, SHUT = 45, OPEN = 210;
  const blink = (now, twice) => { blinkAt = now; again = twice ? 1 : 0; };
  function frame(now) {
    raf = 0; const dt = Math.min(60, now - (last || now)); last = now; ooze(now, dt); const bleeding = drips.on || held > 0, upset = bleeding ? 1.25 : strain, watching = now - seenAt < 2600 * (1 - .6 * Math.min(1, upset));
    if (!watching && !calm.matches && now > hold) {                         // quick glances with pauses between, like a real eye
      const a = rnd(0, 6.283), far = Math.random() < .4 ? rnd(.55, 1) : rnd(0, .45), px = tx;
      tx = Math.cos(a) * far; ty = Math.sin(a) * far * .85; hold = now + (far > .5 ? rnd(450, 1300) : rnd(800, 2400)) * (1 - .62 * upset);
      if (Math.abs(tx - px) > 1 && Math.random() < .5 && blinkAt < 0) blink(now);
    } else if (!watching && calm.matches) { tx = ty = 0; }
    if (upset > .3 && !calm.matches) { if (now > dartAt) { const a = rnd(0, 6.283), far = (bleeding ? rnd(.25, .8) : rnd(.05, .42) * upset) * (Math.random() < .3 ? .2 : 1); dartX = Math.cos(a) * far; dartY = Math.sin(a) * far * .8; dartAt = now + rnd(260, 1000) * (bleeding ? .75 : 1.5 - upset * .5); } } else dartX = dartY = 0;   // sore eyes can't hold still
    let gx = tx + dartX, gy = ty + dartY; const gm = Math.hypot(gx, gy); if (gm > 1) { gx /= gm; gy /= gm; }
    const k = 1 - Math.exp(-dt / (watching && upset < .3 ? 60 : 34)); x += (gx - x) * k; y += (gy - y) * k;
    if (sore > 0 && now - clickedAt > RESTED) { sore = Math.max(0, healFrom * (1 - (now - clickedAt - RESTED) / RECOVER)); if (sore < .8) extra = held = 0; }   // left alone, it slowly clears up
    if (Math.abs(sore - strain) > .0005) { strain += (sore - strain) * (1 - Math.exp(-dt / 160)); if (Math.abs(sore - strain) <= .0005) strain = sore; if (Math.abs(strain - painted) > .005 || strain === sore) { painted = strain; redden(); } }
    if (jolt) { jolt *= Math.exp(-dt / 150); if (jolt < .01) jolt = 0; flush.setAttribute('opacity', (strain * .47 + jolt * (.12 + strain * .2)).toFixed(3)); }   // a quick red pulse with every click
    const live = calm.matches ? 0 : 1, tired = strain * strain, dx = live * (.007 * Math.sin(now / 410) + tired * .012 * Math.sin(now / 47)), dy = live * (.009 * Math.sin(now / 530 + 1) + tired * .012 * Math.sin(now / 39));
    if (!nextBlink) nextBlink = now + rnd(2200, 4200);
    if (!calm.matches && now > nextBlink && blinkAt < 0) blink(now, Math.random() < .16);
    let b = 0;
    if (wakeAt) { const p = clamp((now - wakeAt) / 700, 0, 1); b = calm.matches ? 0 : Math.pow(1 - p, 3); if (p >= 1 || calm.matches) wakeAt = 0; }
    if (blinkAt >= 0) {
      const p = now - blinkAt;
      if (p < CLOSE) { const q = p / CLOSE; b = Math.max(b, q * q * (3 - 2 * q)); } else if (p < CLOSE + SHUT) b = 1;
      else if (p < CLOSE + SHUT + OPEN) { const q = (p - CLOSE - SHUT) / OPEN; b = Math.max(b, Math.pow(1 - q, 2.2)); }
      else { blinkAt = -1; nextBlink = now + rnd(2400, 6400) * (1 - .62 * upset); if (!again && blinkAt < 0 && Math.random() < .3 * upset) nextBlink = now + rnd(160, 420); if (again) { again = 0; blinkAt = now + 40; } }
      if (p < 0) b = 0;
    }
    const follow = y > 0 ? y * .17 : y * .045;                              // the lid follows the eye down and up
    lidT = b + follow * (1 - b); lids(lidT); place(x + dx, y + dy + b * .16);
    svg.dataset.lid = lidT.toFixed(2);
    if (inView && (!calm.matches || watching || blinkAt >= 0 || wakeAt || sore !== strain || sore > 0 || jolt || drips.on || Math.hypot(x, y) > .004) || held > 0) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const look = (cx, cy) => { if (!inView) return; const r = svg.getBoundingClientRect(); if (!r.width) return;
    let a = (cx - r.left - r.width * .545) / Math.max(200, innerWidth * .42), c = (cy - r.top - r.height * .475) / Math.max(200, innerHeight * .42); const m = Math.hypot(a, c); if (m > 1) { a /= m; c /= m; }
    tx = a; ty = c; seenAt = performance.now(); hold = 0; wake(); };
  addEventListener('pointermove', e => look(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', e => look(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => e.touches[0] && look(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  // Blood leaves the red, runs along the black gap inside the logo, spills over the white of the big C and drips off its bottom.
  const spotAt = (x, y) => { const q = svg.createSVGPoint(); q.x = x; q.y = y; return q.matrixTransform(svg.getScreenCTM()); };
  const gap = []; for (let i = c0 + 10; i < N; i += 1) { let y = low[i] + 3; const x = i * STEP; while (y < 1040 && inLid(x, y)) y += 3; const a = y; while (y < 1040 && !inLid(x, y)) y += 3; const thin = a - low[i]; if (y >= 1040 || thin > 150) { if (gap.length > 8) break; continue; } if (y - a > 5) gap.push([x, (a + y) / 2, y - a]); }
  const brim = x => { let y = 1040; while (y > CY && !inLid(x, y)) y -= 2; return y; };      // the bottom edge of the big C
  /* The gap fills like a gutter. Where it's full enough it spills down the white in a wet run, and only at the very edge does a drop form and let go. */
  const flow = svg.querySelector('.flow'), runs = svg.querySelector('.runs'), LEN = gap.length;
  const spills = LEN > 12 ? [[.2, -5, 1], [.47, 6, .85], [.72, 3, .7]].map(([f, lean, fat], n) => { const at = Math.round(LEN * f), [gx, gm, gh] = gap[at], [lx, lm, lh] = gap[at - 4], [hx, hm, hh] = gap[at + 4], tilt = (hm + hh / 2 - lm - lh / 2) / (hx - lx), gy = gm + gh / 2, ex = gx + lean, p = document.createElementNS(NS, 'path'), q = document.createElementNS(NS, 'path'); p.setAttribute('class', 'run'); q.setAttribute('class', 'wetline'); q.setAttribute('fill-opacity', '.8'); runs.append(p, q); return { f, tilt, pace: [700, 1300], x: gx, y: gy, ex, ey: brim(ex) - 2, fat, p, q, len: 0, next: 0, n }; }) : [];
  const tip = parts[0].filter(p => p[1] > CORNER + 200).reduce((a, p) => p[0] > a[0] ? p : a, [0, 0]);      // the sharp point of the C: the lowest way out, so it drips the most
  if (spills.length && tip[0]) spills.push({ f: .93, tip: true, pace: [650, 1000], ex: tip[0] - 5, ey: tip[1] + 3, len: 0, next: 0 });
  for (const seep of svg.querySelectorAll('#eye-seep')) if (LEN) for (const [k, v] of [['x1', gap[0][0] - 170], ['y1', gap[0][1] - 130], ['x2', gap[LEN - 1][0]], ['y2', gap[LEN - 1][1]]]) seep.setAttribute(k, v.toFixed(0));
  // Blood gathers in a thin line along the bottom edge of the eye, thickening toward the gap: each point is [x, surface, bottom].
  const film = grow => { const [gx, gm, gh] = gap[0], n = 26, long = Math.min(215, gx - INNER - 30) * (.4 + .6 * grow), out = []; let k = Math.round(gx / STEP); while (k > c0 && low[k] < gm) k--;
    const end = k * STEP; for (let i = 0; i <= n; i++) { const u = i / n, px = end - long * (1 - u), edge = at(low, px); out.push([px, edge - (low[k] - gm + gh / 2 + 7) * Math.pow(u, 2.1) - 1.6 * Math.sin(u * 19) * u * (1 - u) * 2, edge + 7]); } return out; };
  // The redness carries on into the first part of the gap and die away there, so the blood grows out of them with no line between.
  if (LEN > 12) {
    const n = Math.round(LEN * .5), first = gap.slice(0, n), m = gap[Math.round(LEN * .42)], shape = (l, r) => str([...l.map(p => [p[0], p[1] - p[2] / 2 - r]), ...[...l].reverse().map(p => [p[0], p[1] + p[2] / 2 + r])]);
    mouth = str([...film(1).map(p => [p[0], p[1]]), ...first.map(p => [p[0], p[1] - p[2] / 2 - 8]), ...[...first].reverse().map(p => [p[0], p[1] + p[2] / 2 + 8]), ...film(1).reverse().map(p => [p[0], p[2]])]);
// veins thin out near the gap and never go in, wherever the eye is looking
    const keep = svg.querySelector('#eye-keep'), c = gap[0], lean = Math.atan2(m[1] - c[1], m[0] - c[0]) * 180 / Math.PI; keep.children[1].setAttribute('transform', `translate(${c[0].toFixed(0)} ${c[1].toFixed(0)}) rotate(${lean.toFixed(1)})`); keep.children[2].setAttribute('d', shape(gap, 9));
    svg.querySelector('.end').setAttribute('d', shape(gap.slice(0, n + 4), 10)); const e = svg.querySelector('#eye-end'); for (const [k, v] of [['x1', gap[0][0]], ['y1', gap[0][1]], ['x2', m[0]], ['y2', m[1]]]) e.setAttribute(k, v.toFixed(0));
  }
  // Each run starts in the shade of the blood it leaves and is full red by the time it drips.
  for (const r of spills) if (!r.tip) { const x1 = gap[0][0] - 170, y1 = gap[0][1] - 130, ax = gap[LEN - 1][0] - x1, ay = gap[LEN - 1][1] - y1, k = ((r.x - x1) * ax + (r.y - y1) * ay) / (ax * ax + ay * ay), marks = [[.2, 'sa'], [.42, 's0'], [.68, 's1'], [.95, 's2']], i = clamp(marks.findIndex(m => m[0] > k), 1, 3), [a, b] = [marks[i - 1], marks[i]], part = clamp((k - a[0]) / (b[0] - a[0]), 0, 1);
    const g = document.createElementNS(NS, 'linearGradient'); g.id = 'eye-run' + r.n; g.setAttribute('gradientUnits', 'userSpaceOnUse'); for (const [n, v] of [['x1', r.x], ['x2', r.x], ['y1', r.y], ['y2', r.y + (r.ey - r.y) * .85]]) g.setAttribute(n, v.toFixed(1));
    g.innerHTML = `<stop class="${b[1]}" offset="0"/><stop class="s2" offset="1"/>`; g.firstChild.style.stopColor = `color-mix(in srgb, var(--${b[1]}) ${(part * 100).toFixed(0)}%, var(--${a[1]}))`; svg.querySelector('defs').append(g); r.p.style.fill = `url(#eye-run${r.n})`; }
  const endEl = svg.querySelector('.end'); let full = 0, drawnFill = -1, wetness = -1;
  function ooze(now, dt) {
    if (held > 0 && spills.length) full = Math.min(1, full + dt / 3000 * (full < .22 ? .55 : 1)); else if (!full) return;
    const dry = held > 0 ? 0 : clamp((.96 - sore) / .5, 0, 1), show = (1 - dry) * clamp(full / .09, 0, 1); endEl.setAttribute('opacity', (1 - show * clamp((full - .5) / .25, 0, 1)).toFixed(2)); if (dry >= 1) { full = 0; for (const r of spills) r.len = 0; }
    if (Math.abs(show - wetness) > .01 || dry >= 1) { wetness = show; flow.setAttribute('opacity', show.toFixed(2)); runs.setAttribute('opacity', show.toFixed(2)); }
    if (Math.abs(full - drawnFill) > .002) { drawnFill = full; const n = Math.max(1, Math.floor(full * (LEN - 1))), cut = gap.slice(0, n + 1).filter((_, i, l) => i % 3 === 0 || i === l.length - 1).map(p => { const k = clamp((p[0] - gap[0][0]) / (gap[LEN - 1][0] - gap[0][0]) * 2.6 - 1.45, 0, 1) * .8; return [p[0], p[1] + p[2] * k / 2, p[2] * (1 - k)]; }), end = cut[cut.length - 1], f = v => v.toFixed(1); flow.setAttribute('visibility', full > 0 ? 'visible' : 'hidden');
      const brink = film(clamp(full * 3.2, 0, 1)), band = m => 'M' + [...brink.map(p => f(p[0]) + ' ' + f(p[1])), ...cut.map(p => f(p[0]) + ' ' + f(p[1] - p[2] / 2 * m - 9))].join('L') + `Q${f(end[0] + end[2] * 1.7)} ${f(end[1] + end[2] * .62)} ` + [...[...cut].reverse().map(p => f(p[0]) + ' ' + f(p[1] + p[2] / 2 * m + 9)), ...[...brink].reverse().map(p => f(p[0]) + ' ' + f(p[2]))].join('L') + 'Z'; flow.children[0].setAttribute('d', band(1)); const lit = cut.filter(p => p[0] > gap[Math.round(LEN * .34)][0]).slice(0, -3); flow.children[1].setAttribute('d', lit.length > 4 ? 'M' + lit.map((p, i) => f(p[0]) + ' ' + f(p[1] - p[2] * .24 - 2.4 * Math.sin(i / (lit.length - 1) * 3.14))).join('L') + 'L' + [...lit].reverse().map((p, i) => f(p[0]) + ' ' + f(p[1] - p[2] * .24 + 2.4 * Math.sin(i / (lit.length - 1) * 3.14))).join('L') + 'Z' : ''); }
    for (const r of spills) {
      if (r.tip) { r.len = full > .985 ? 1 : 0; } else if (full > r.f + .05 && held > 0 && r.len < 1) r.len = Math.min(1, r.len + dt / 1150 * (.35 + r.len)); if (!r.tip && r.was !== r.len) { r.was = r.len; r.p.setAttribute('visibility', r.len > 0 ? 'inherit' : 'hidden'); r.q.setAttribute('visibility', r.len > .3 ? 'inherit' : 'hidden');
        if (r.len > 0) { const w = 13 * r.fat, m = 7.2 * r.fat, top = r.y - 4, far = w * 1.6, yy = r.y + (r.ey - r.y) * r.len, xx = r.x + (r.ex - r.x) * r.len, h = yy - top, edge = m;      // wide where it spills over, narrow below, with a round front
          r.p.setAttribute('d', `M${(r.x - far).toFixed(1)} ${(top - far * r.tilt).toFixed(1)}C${(r.x - w * .7).toFixed(1)} ${(top + 9).toFixed(1)} ${(xx - m).toFixed(1)} ${(top + h * .4).toFixed(1)} ${(xx - m).toFixed(1)} ${(yy - edge).toFixed(1)}Q${(xx - m).toFixed(1)} ${(yy + edge * .8).toFixed(1)} ${xx.toFixed(1)} ${(yy + edge * .8).toFixed(1)}Q${(xx + m).toFixed(1)} ${(yy + edge * .8).toFixed(1)} ${(xx + m).toFixed(1)} ${(yy - edge).toFixed(1)}C${(xx + m).toFixed(1)} ${(top + h * .4).toFixed(1)} ${(r.x + w * .7).toFixed(1)} ${(top + 9).toFixed(1)} ${(r.x + far).toFixed(1)} ${(top + far * r.tilt).toFixed(1)}Z`);
          r.q.setAttribute('d', `M${(xx - m * .45).toFixed(1)} ${(top + h * .45).toFixed(1)}L${(xx - m * .1).toFixed(1)} ${(top + h * .45).toFixed(1)}L${(xx - m * .16).toFixed(1)} ${(yy - m).toFixed(1)}L${(xx - m * .4).toFixed(1)} ${(yy - m).toFixed(1)}Z`); } }
      if (r.tip) { if (r.len >= 1 && held > (r.pour?.on ? EASE : EASE + 1.5)) { if (!r.pour?.on) r.pour = drips.pour(() => spotAt(r.ex, r.ey - 5), 7 * svg.getScreenCTM().a); continue; } if (r.pour?.on) { r.pour.on = false; r.next = now + 520; for (const o of spills) if (o !== r) o.next = now + 900; } }      // the sharp point runs steadily, then slows to drips as the bleeding eases
      if (r.len >= 1 && held > 0 && now > r.next && drips.start(() => spotAt(r.ex, r.ey - (r.tip ? 5 : 8)), [[0, 0]], 620, 7.2 * (r.fat || 1) * svg.getScreenCTM().a, r.tip)) { held = Math.max(0, held - 1); r.next = now + rnd(...r.pace) * (held > EASE ? 1 : (1 + (EASE - held) * .16) * (r.tip ? 1 : 2.6)); if (r.tip) for (const o of spills) if (o !== r) o.next = Math.max(o.next, now + 420); }
    }
  }
  /* Same finger rules as the game logos: sideways, or after a short press, the eye follows and the page stays still. A quick swipe up or down scrolls. */
  let spot = null, lock = false, moved = false, press = 0;
  svg.addEventListener('touchstart', e => { clearTimeout(press); const t = e.touches[0]; spot = e.touches.length > 1 ? null : { x: t.clientX, y: t.clientY }; lock = moved = false; press = setTimeout(() => { if (spot && !moved) lock = true; }, 180); }, { passive: true });
  svg.addEventListener('touchmove', e => { if (!spot || e.touches.length > 1) return; const t = e.touches[0], ax = Math.abs(t.clientX - spot.x), ay = Math.abs(t.clientY - spot.y);
    if (!moved && Math.hypot(ax, ay) > 7) { moved = true; clearTimeout(press); if (ax > ay) lock = true; }
    if (lock && e.cancelable) e.preventDefault(); }, { passive: false });
  for (const n of ['touchend', 'touchcancel']) svg.addEventListener(n, () => { clearTimeout(press); spot = null; setTimeout(() => moved = false, 350); });
  svg.addEventListener('contextmenu', e => { if (spot) e.preventDefault(); });
  svg.addEventListener('click', () => {
    if (moved) return;                                                      // a drag isn't a click
 clickedAt = performance.now();
    if (sore >= .999 && !calm.matches && ++extra >= FIRST) held = Math.min(HELD, held + 1);
    sore = Math.min(1, sore + 1 / CLICKS); healFrom = sore; jolt = 1; blink(clickedAt); wake(); });
  new IntersectionObserver(e => { inView = e[e.length - 1].isIntersecting; last = 0; if (inView) wake(); }).observe(svg);
  lids(calm.matches ? 0 : 1); place(0, 0); wake();
}
