// The red in the eye, drawn on a canvas behind the logo. The veins are painted once whenever they grow, then only moved, so the eye stays smooth on any screen.
const PAD = 1.25, SPAN = [-300, -90, 2690, 1210];                            // extra sharpness for the stored veins, and the area they cover
export function soreness(svg, CX, CY) {
  const cv = document.createElement('canvas'), c = cv.getContext('2d'), store = document.createElement('canvas'), s = store.getContext('2d'), css = getComputedStyle(document.documentElement);
  cv.className = 'sore'; cv.setAttribute('aria-hidden', 'true'); svg.before(cv);
  let K = 0, fresh = true, stale = true, tone = null, veins = [], clip = null, near = null, gap = null, end = null, shown = false;
  const measure = () => { fresh = false; const r = svg.getBoundingClientRect(), o = cv.parentNode.getBoundingClientRect(), w = r.width, h = r.height; if (!w || !h) { fresh = true; return; } const k = Math.min(w / 2040, h / 1067), d = Math.min(3, devicePixelRatio || 1);
    cv.style.width = 2040 * k + 'px'; cv.style.height = 1067 * k + 'px'; cv.style.left = r.left - o.left + (w - 2040 * k) / 2 + 'px'; cv.style.top = r.top - o.top + (h - 1067 * k) / 2 + 'px';
    const q = k * d; if (Math.abs(q - K) < 1e-4) return; K = q; cv.width = Math.round(2040 * K); cv.height = Math.round(1067 * K); store.width = Math.round(SPAN[2] * K * PAD); store.height = Math.round(SPAN[3] * K * PAD); stale = true; };
  new ResizeObserver(() => fresh = true).observe(svg); addEventListener('resize', () => fresh = true, { passive: true }); addEventListener('themechange', () => { tone = null; });
  const grow = () => { stale = false; s.setTransform(1, 0, 0, 1, 0, 0); s.clearRect(0, 0, store.width, store.height); s.setTransform(K * PAD, 0, 0, K * PAD, -SPAN[0] * K * PAD, -SPAN[1] * K * PAD); s.lineCap = s.lineJoin = 'round'; s.strokeStyle = '#d9152b';
    for (const v of veins) if (v.q > 0) { s.globalAlpha = v.o; s.lineWidth = v.wide; s.setLineDash([v.long * v.q, 1e5]); s.stroke(v.path); } s.globalAlpha = 1; };
  return {
    vein(d) { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); const v = { path: new Path2D(d), long: p.getTotalLength(), q: 0, o: 1, wide: 1 }; veins.push(v); return v; },
    regrow() { stale = true; },
    shape(d) { clip = new Path2D(d); },
    edges(o) { near = o.near; gap = new Path2D(o.gap); end = { path: new Path2D(o.end), line: o.line }; },
    draw(strain, flush, m, gone) {                                           // m: where the iris is. gone: how far blood has covered the fade in the gap
      if (strain <= .004) { if (shown) { shown = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); } return; }
      if (fresh) measure(); if (!K || !clip) return; shown = true; if (stale) grow();
      tone ||= ['--t0', '--t1', '--t2'].map(n => css.getPropertyValue(n).trim());
      const base = () => c.setTransform(K, 0, 0, K, 20 * K, 20 * K), eye = () => { base(); c.translate(m[0], m[1]); c.scale(m[2], m[3]); c.translate(-CX, -CY); };
      c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.save(); base(); c.clip(clip);
      eye(); c.drawImage(store, SPAN[0], SPAN[1], SPAN[2], SPAN[3]);
      if (near) {                                                           // veins thin out near the gap and never go in, wherever the eye is looking
        c.globalCompositeOperation = 'destination-out'; base(); c.fillStyle = '#000'; c.fill(gap); c.translate(near[0], near[1]); c.rotate(near[2]); c.scale(185, 88);
        const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); for (const [o, a] of [[0, 1], [.22, 1], [.42, .84], [.62, .5], [.82, .16], [1, 0]]) g.addColorStop(o, `rgba(0,0,0,${a})`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); }
      c.globalCompositeOperation = 'destination-over'; eye(); c.translate(CX, CY); c.scale(1400, 720); c.globalAlpha = flush; const f = c.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(.2, tone[0]); f.addColorStop(.62, tone[1]); f.addColorStop(1, tone[2]); c.fillStyle = f; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore();
      base(); c.globalCompositeOperation = 'destination-out'; const r = c.createLinearGradient(1690, 0, 1960, 0); for (const [o, a] of [[0, 0], [.2, .1], [.45, .45], [.7, .82], [.88, .97], [1, 1]]) r.addColorStop(o, `rgba(0,0,0,${a})`); c.fillStyle = r; c.fillRect(1690, -20, 340, 1067);      // fades away at the open right side
      if (end && gone < 1) { const e = c.createLinearGradient(...end.line); for (const [o, a] of [[0, 0], [.4, .14], [.72, .66], [1, 1]]) e.addColorStop(o, `rgba(0,0,0,${a})`); c.globalAlpha = 1 - gone; c.fillStyle = e; c.fill(end.path); }
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    } };
}
