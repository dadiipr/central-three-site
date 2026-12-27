/* Lets a possible partner see their own logo on the site and the jersey. The picture stays in this browser tab: it is never sent anywhere, and a refresh clears it.
   Rules: transparent PNG, WebP or SVG, in white or black. A logo with color is only changed after the visitor says yes. */
export const trial = { spot: '', shape: null, url: '' };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const draw = (src, w, h, x = canvas(w, h).getContext('2d')) => { x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, w, h); return x.canvas; };
/* Shrinks in halves, which keeps edges smooth. */
const shrink = (src, max) => { let c = src; while (Math.max(c.width, c.height) > max) { const k = Math.max(.5, max / Math.max(c.width, c.height)); c = draw(c, Math.round(c.width * k), Math.round(c.height * k)); if (k > .5) break; } return c; };
/* White on the black jersey, black on the white one. */
export const onJersey = shirt => { const s = shrink(trial.shape, 1400), c = draw(s, s.width, s.height), x = c.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = shirt === 'white' ? '#000' : '#fff'; x.fillRect(0, 0, c.width, c.height); return c; };
const NEED = 'Please export your logo as a PNG, WebP or SVG with a transparent background, then try again.';
export async function readLogo(file) {
  if (!file || !/^image\/(png|webp|svg\+xml)$/.test(file.type)) throw Error('That file type can’t have a transparent background or isn’t supported. ' + NEED);
  if (file.size > 8e6) throw Error('That file is over 8 MB. Please choose a smaller one.');
  const url = URL.createObjectURL(file), svg = file.type === 'image/svg+xml';
  try {
    const i = new Image(); await new Promise((ok, no) => { i.onload = ok; i.onerror = () => no(Error('That file couldn’t be opened. Please try another one.')); i.src = url; });
    const w = i.naturalWidth || 1000, h = i.naturalHeight || 1000, big = Math.max(w, h);
    // Up to 4K on the longest side. Smaller pictures are enlarged and their edges are sharpened below.
    const k = Math.min(3840 / big, Math.sqrt(6e6 / (w * h))), c = draw(i, Math.max(1, Math.round(w * k)), Math.max(1, Math.round(h * k))), x = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height;
    let d; try { d = x.getImageData(0, 0, W, H); } catch { throw Error('That file couldn’t be read. Please try a PNG.'); }
    const p = d.data; let l = W, t = H, r = -1, b = -1, clear = 0;
    for (let y = 0, q = 3; y < H; y++) for (let a = 0; a < W; a++, q += 4) if (p[q] > 12) { if (a < l) l = a; if (a > r) r = a; if (y < t) t = y; if (y > b) b = y; } else clear++;
    if (r < l) throw Error('That file looks empty. Please try another one.');
    let solid = 0, color = 0, dark = 0, light = 0; for (let y = t; y <= b; y++) for (let a = l; a <= r; a++) { const q = (y * W + a) * 4; if (p[q + 3] < 200) continue; solid++; const hi = Math.max(p[q], p[q + 1], p[q + 2]), lo = Math.min(p[q], p[q + 1], p[q + 2]); if (hi - lo > 36 || (hi > 60 && lo < 200)) color++; else if (hi <= 60) dark++; else light++; }
    if (clear < W * H * .01 || solid > (r - l + 1) * (b - t + 1) * .985) throw Error('That logo doesn’t have a transparent background. ' + NEED);
    const cut = canvas(r - l + 1, b - t + 1); x.putImageData(d, 0, 0); cut.getContext('2d').drawImage(c, -l, -t);
    // Soft edges of a one-color logo are fine. Real color, or black and white together, needs the visitor's yes.
    return { art: cut, change: color > solid * .04 || Math.min(dark, light) > solid * .04, small: !svg && big < 500, sharpen: !svg && k > 1.3 };
  } finally { URL.revokeObjectURL(url); }
}
/* One flat shape. In each separate part of the logo, the shade on its outside edge is kept and details that stand out from it are cut away, so lettering inside a badge stays readable. */
export function flatten({ art, change, sharpen }) {
  const W = art.width, H = art.height, x = art.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, W, H), p = d.data, n = W * H;
  if (change) {
    const lum = q => .3 * p[q * 4] + .59 * p[q * 4 + 1] + .11 * p[q * 4 + 2], seen = new Uint8Array(n), stack = new Int32Array(n);
    for (let s = 0; s < n; s++) { if (seen[s] || p[s * 4 + 3] < 128) continue;
      let top = 0, end = 0; const part = [], edge = new Uint32Array(26); seen[s] = 1; stack[top++] = s;
      while (top) { const q = stack[--top], a = q % W; part.push(q); end = 0;
        for (const [m, ok] of [[q - 1, a > 0], [q + 1, a < W - 1], [q - W, q >= W], [q + W, q < n - W]]) { if (!ok || p[m * 4 + 3] < 128) { end = 1; continue; } if (!seen[m]) { seen[m] = 1; stack[top++] = m; } }
        if (end) edge[Math.min(25, lum(q) / 10 | 0)]++; }
      const base = edge.indexOf(Math.max(...edge)) * 10 + 5;
      for (const q of part) { const far = Math.abs(lum(q) - base); if (far > 55) p[q * 4 + 3] *= Math.max(0, 1 - (far - 55) / 45); }
    }
  }
  if (sharpen) for (let q = 3; q < p.length; q += 4) { const v = Math.max(0, Math.min(1, (p[q] / 255 - .3) / .4)); p[q] = 255 * v * v * (3 - 2 * v); }
  const out = canvas(W, H); out.getContext('2d').putImageData(d, 0, 0); return out;
}
