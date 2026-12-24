// The big eye on the front page. It looks around, follows a mouse or finger, and blinks.
// The upper lid slides down over the iris, the way a real one does. Shapes come from the logo itself.
import { LID, IRIS } from './logos.js';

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

  svg.innerHTML = `<defs><clipPath id="eye-open"><path/></clipPath></defs><rect x="-20" y="-20" width="2040" height="1067" fill="transparent"/><path class="low" fill-rule="nonzero"/><path class="lid" fill-rule="nonzero" stroke="#fff" stroke-width="0" stroke-linejoin="round"/><g clip-path="url(#eye-open)"><path class="iris" fill-rule="evenodd" d="${IRIS}"/></g>`;
  const lidEl = svg.querySelector('.lid'), clipEl = svg.querySelector('clipPath path'), irisEl = svg.querySelector('.iris'), upper = str(parts[0]);
  svg.querySelector('.low').setAttribute('d', parts.slice(1).map(str).join(''));
  let drawn = null;
  const upPts = parts[0].map(p => { if (p[1] >= CORNER) return [p[0], p[1], 0]; const inside = p[0] > INNER && Math.abs(p[1] - at(top, p[0])) < Math.abs(p[1] - at(outer, p[0])); return [p[0], p[1], at(inside ? dIn : dOut, p[0])]; });
  function lids(t) {                                                        // 0 open, 1 closed
    if (drawn !== null && Math.abs(t - drawn) < .002) return; drawn = t;
    lidEl.setAttribute('stroke-width', (10 * clamp(t * 1.5 - .5, 0, 1)).toFixed(1));      // closes hairline gaps as the lids meet
    lidEl.setAttribute('d', Math.abs(t) < .002 ? upper : str(upPts.map(p => [p[0], p[1] + p[2] * t])));
    const up = [], dn = []; for (let i = c0; i < N; i += 2) { const b = low[i] - 15, a = Math.min(b, top[i] + dIn[i] * t + 17); up.push([i * STEP, a]); dn.unshift([i * STEP, b]); }
    clipEl.setAttribute('d', str([...up, ...dn]));
  }
  const place = (x, y) => irisEl.setAttribute('transform', `translate(${(CX + x * 195).toFixed(1)} ${(CY + y * 78).toFixed(1)}) scale(${(1 - .13 * x * x).toFixed(4)} ${(1 - .05 * y * y).toFixed(4)}) translate(${-CX} ${-CY})`);

  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  let x = 0, y = 0, tx = 0, ty = 0, seenAt = -1e9, hold = 0, nextBlink = 0, blinkAt = -1, again = 0, wakeAt = performance.now() + 200, lidT = 1, raf = 0, last = 0, inView = true;
  const CLOSE = 95, SHUT = 45, OPEN = 210;
  const blink = (now, twice) => { blinkAt = now; again = twice ? 1 : 0; };
  function frame(now) {
    raf = 0; const dt = Math.min(60, now - (last || now)); last = now; const watching = now - seenAt < 2600;
    if (!watching && !calm.matches && now > hold) {                         // quick glances with pauses between, like a real eye
      const a = rnd(0, 6.283), far = Math.random() < .4 ? rnd(.55, 1) : rnd(0, .45), px = tx;
      tx = Math.cos(a) * far; ty = Math.sin(a) * far * .85; hold = now + (far > .5 ? rnd(450, 1300) : rnd(800, 2400));
      if (Math.abs(tx - px) > 1 && Math.random() < .5 && blinkAt < 0) blink(now);
    } else if (!watching && calm.matches) { tx = ty = 0; }
    const k = 1 - Math.exp(-dt / (watching ? 60 : 30)); x += (tx - x) * k; y += (ty - y) * k;
    const live = calm.matches ? 0 : 1, dx = live * .007 * Math.sin(now / 410), dy = live * .009 * Math.sin(now / 530 + 1);
    if (!nextBlink) nextBlink = now + rnd(2200, 4200);
    if (!calm.matches && now > nextBlink && blinkAt < 0) blink(now, Math.random() < .16);
    let b = 0;
    if (wakeAt) { const p = clamp((now - wakeAt) / 700, 0, 1); b = calm.matches ? 0 : Math.pow(1 - p, 3); if (p >= 1 || calm.matches) wakeAt = 0; }
    if (blinkAt >= 0) {
      const p = now - blinkAt;
      if (p < CLOSE) { const q = p / CLOSE; b = Math.max(b, q * q * (3 - 2 * q)); } else if (p < CLOSE + SHUT) b = 1;
      else if (p < CLOSE + SHUT + OPEN) { const q = (p - CLOSE - SHUT) / OPEN; b = Math.max(b, Math.pow(1 - q, 2.2)); }
      else { blinkAt = -1; nextBlink = now + rnd(2400, 6400); if (again) { again = 0; blinkAt = now + 40; } }
      if (p < 0) b = 0;
    }
    const follow = y > 0 ? y * .17 : y * .045;                              // the lid follows the eye down and up
    lidT = b + follow * (1 - b); lids(lidT); place(x + dx, y + dy + b * .16);
    svg.dataset.lid = lidT.toFixed(2);
    if (inView && (!calm.matches || watching || blinkAt >= 0 || wakeAt || Math.hypot(x, y) > .004)) wake();
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const look = (cx, cy) => { if (!inView) return; const r = svg.getBoundingClientRect(); if (!r.width) return;
    let a = (cx - r.left - r.width * .545) / Math.max(200, innerWidth * .42), c = (cy - r.top - r.height * .475) / Math.max(200, innerHeight * .42); const m = Math.hypot(a, c); if (m > 1) { a /= m; c /= m; }
    tx = a; ty = c; seenAt = performance.now(); hold = 0; wake(); };
  addEventListener('pointermove', e => look(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', e => look(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', e => e.touches[0] && look(e.touches[0].clientX, e.touches[0].clientY), { passive: true });
  svg.addEventListener('click', () => { blink(performance.now()); wake(); });
  new IntersectionObserver(e => { inView = e[e.length - 1].isIntersecting; last = 0; if (inView) wake(); }).observe(svg);
  lids(calm.matches ? 0 : 1); place(0, 0); wake();
}
