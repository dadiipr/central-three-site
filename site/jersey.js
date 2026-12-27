// Interactive 3D jersey. Layout of the artwork is in drawSide(); content comes from data.js.
import * as THREE from './vendor/three.module.min.js';
import { LID, IRIS, DAVID, NAME } from './logos.js';

const lid = new Path2D(LID), iris = new Path2D(IRIS), david = new Path2D(DAVID), name = NAME.map(([mid, d]) => [mid, new Path2D(d)]);
const W = 1660, H = 2048, S = W / 1.5;            // pixels per jersey unit
const px = x => (x + .75) * S, py = y => (.7 - y) * S;
export const COLORS = {
  black: { base: '#000000', ink: '#ffffff', tone: 'rgba(255,255,255,.2)', trim: '#ffffff' },
  white: { base: '#ffffff', ink: '#000000', tone: 'rgba(0,0,0,.10)', trim: '#000000' }
};

const SWEEP = [.5, .47, -32, 1.12];               // center x, center y, tilt, size
function drawLogo(c, x, y, w) {
  c.save(); c.translate(px(x) - w * S / 2, py(y) - w * S * .2567); c.scale(w * S / 2000, w * S / 2000);
  c.fill(lid, 'evenodd'); c.fill(iris, 'evenodd'); c.restore();
}
function text(c, s, x, y, size, max, weight = 800) {
  c.font = `${weight} expanded ${size * S}px Archivo, "Arial Black", sans-serif`;
  c.textAlign = 'center'; c.textBaseline = 'middle';
  const w = c.measureText(s).width; const k = Math.min(1, max * S / w);
  c.save(); c.translate(px(x), py(y)); c.scale(k, k); c.fillText(s, 0, 0); c.restore();
}
function partner(c, p, x, y, w, h) {
  if (p && p.mark === 'david') {
    const k = h * .98 * S / 586; c.save(); c.translate(px(x) - 500 * k, py(y) - 293 * k); c.scale(k, k); c.fill(david, 'evenodd'); c.restore(); return;
  }
  if (p && p.image) {                           // a logo file you added in data.js
    const i = p.image, k = Math.min(w * S / i.width, h * S / i.height);
    c.drawImage(i, px(x) - i.width * k / 2, py(y) - i.height * k / 2, i.width * k, i.height * k); return;
  }
  c.save(); c.globalAlpha = .8; c.lineWidth = 3.5; c.setLineDash([15, 11]); c.strokeStyle = c.fillStyle;
  c.beginPath(); c.roundRect(px(x - w / 2), py(y + h / 2), w * S, h * S, 14); c.stroke(); c.restore();
  text(c, '?', x, y - .004, h * .66, w);
}
function drawSide(cv, side, o) {
  const c = cv.getContext('2d'), k = COLORS[o.color], q = cv.width / W;
  c.setTransform(q, 0, 0, q, 0, 0); c.fillStyle = k.base; c.fillRect(0, 0, W, H);
  // One huge logo in a quiet tone. The back shows it whole. The front carries on the same lines from the back,
  // so they meet at the side seams, and shows only the eye outline.
  c.fillStyle = k.tone; c.save(); if (side === 'front') { c.translate(W, 0); c.scale(-1, 1); }
  c.translate(W * SWEEP[0], H * SWEEP[1]); c.rotate(SWEEP[2] * Math.PI / 180); c.scale(SWEEP[3], SWEEP[3]); c.translate(-1000, -513);
  c.fill(lid, 'evenodd'); if (side === 'back') c.fill(iris, 'evenodd'); c.restore();
  c.fillStyle = k.ink;
  if (side === 'front') {
    drawLogo(c, .2, .27, .27);                                  // over the heart
    o.front.forEach((p, i) => partner(c, p, (i % 3 - 1) * .285, i < 3 ? -.66 : -.86, .245, .15));
  } else {
    if (o.tag) text(c, o.tag, 0, .37, .1, .66);
    name.forEach(([mid, word], i) => { const z = .126 * S / 1000; c.save(); c.translate(px(0) - mid * z, py(.207 - i * .16) + 500 * z); c.scale(z, z); c.fill(word, 'evenodd'); c.restore(); });      // our own lettering, drawn from the logo's 3
    if (o.team) text(c, o.team, 0, -.29, .058, .6, 600);
    o.back.forEach((p, i) => partner(c, p, (i % 3 - 1) * .235, i < 3 ? -.72 : -.87, .19, .11));
  }
}
function drawFlag(cv, k) {                       // black and white flag, no frame
  const c = cv.getContext('2d'), dark = '#000'; c.save(); c.scale(1008 / 988, 540 / 520);
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : dark; c.fillRect(0, i * 40, 988, 40); }
  c.fillStyle = dark; c.fillRect(0, 0, 395, 280); c.fillStyle = '#fff';
  for (let r = 0; r < 9; r++) for (let q = 0; q < (r % 2 ? 5 : 6); q++) {
    const x = 395 / 12 * (r % 2 ? 2 * q + 2 : 2 * q + 1), y = 28 * (r + 1); c.beginPath();
    for (let a = 0; a < 10; a++) { const R = a % 2 ? 6.1 : 16, th = -Math.PI / 2 + a * Math.PI / 5; c.lineTo(x + R * Math.cos(th), y + R * Math.sin(th)); }
    c.fill();
  }
  c.restore();
}
function drawNumber(cv, n) {                     // white on black, used as a stencil on the left shoulder
  const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); if (!n) return; c.fillStyle = '#fff';
  c.font = '900 expanded 400px Archivo, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = c.measureText(n), k = Math.min(1, 440 / m.width); c.save(); c.translate(256, 256); c.scale(k, 1); c.fillText(n, (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); c.restore();
}

// Shading worked out again from scratch, much smoother than what is stored with the model.
function refine(p, ix) {
  const out = ix; let pos = p; const N = pos.length / 3, near = new Float32Array(N);
  const blend = (src, keep) => { const sum = new Float32Array(src.length); near.fill(0); for (let i = 0; i < out.length; i += 3) for (let k = 0; k < 3; k++) { const a = out[i + k], b = out[i + (k + 1) % 3]; near[a]++; near[b]++; for (let q = 0; q < 3; q++) { sum[a * 3 + q] += src[b * 3 + q]; sum[b * 3 + q] += src[a * 3 + q]; } } const r = new Float32Array(src.length); for (let i = 0; i < N; i++) for (let q = 0; q < 3; q++) r[i * 3 + q] = near[i] ? src[i * 3 + q] * keep + sum[i * 3 + q] / near[i] * (1 - keep) : src[i * 3 + q]; return r; };
  for (let i = 0; i < 2; i++) { pos = blend(pos, .55); pos = blend(pos, 1.45); }      // smooths bumps without shrinking the shirt
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setIndex(new THREE.BufferAttribute(out, 1)); g.computeVertexNormals();
  let nm = g.attributes.normal.array; for (let i = 0; i < 4; i++) nm = blend(nm, .4);
  const pit = new Float32Array(N); for (let i = 0; i < N; i++) pit[i] = 1 - step(.45, .8, Math.hypot(Math.abs(pos[i * 3]) - .47, pos[i * 3 + 1] - .02));      // the armpits crease hardest, so their shading is softened further
  const joint = pit.map((_, i) => 1 - step(.28, .52, Math.hypot(Math.abs(pos[i * 3]) - .45, pos[i * 3 + 1] - .08)));      // and most of all where the sleeve joins
  const soften = (v, times, pit) => { for (let n = 0; n < times; n++) { const b = blend(v, .3); for (let i = 0; i < N; i++) for (let k = 0; k < 3; k++) v[i * 3 + k] = mixed(v[i * 3 + k], b[i * 3 + k], pit[i]); } return v; };
  nm = soften(soften(nm, 6, pit), 60, joint);
  // the two moments: how high each point of cloth sits, and which way it faces
  const AM = .028; let FOLD = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2]; for (const m of [0, 1]) { const T = m ? 9.5 : 3; FOLD[i * 3 + m] = (drape(x, y, z, T) + drape(-x, y, z, T)) * .55; } FOLD[i * 3 + 2] = nz(x * 2.4 + 9, y * 2.4, z * 2.4 + 4); }
  for (let i = 0; i < 5; i++) FOLD = blend(FOLD, .3);      // the same on both sides, so it hangs even at rest, and folds no finer than the cloth can carry, so none show steps
  const faces = [0, 1].map(m => { const q = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const h = FOLD[i * 3 + m]; for (let k = 0; k < 3; k++) q[i * 3 + k] = pos[i * 3 + k] + nm[i * 3 + k] * h * AM * 1.12; }
    const t = new THREE.BufferGeometry(); t.setAttribute('position', new THREE.BufferAttribute(q, 3)); t.setIndex(new THREE.BufferAttribute(out, 1)); t.computeVertexNormals(); const raw = t.attributes.normal.array, flat = new THREE.BufferGeometry(); flat.setAttribute('position', new THREE.BufferAttribute(pos, 3)); flat.setIndex(new THREE.BufferAttribute(out, 1)); flat.computeVertexNormals(); const b0 = flat.attributes.normal.array;
    let r = new Float32Array(N * 3); for (let i = 0; i < r.length; i++) r[i] = nm[i] + (raw[i] - b0[i]); return soften(soften(blend(r, .6), 12, pit), 30, joint); });      // fold shading laid over the smooth shape
  g.setAttribute('normal', new THREE.BufferAttribute(faces[0], 3)); g.setAttribute('bendB', new THREE.BufferAttribute(faces[1], 3)); g.setAttribute('fold', new THREE.BufferAttribute(FOLD, 3));
  // Everything past the collar, cuffs and hem is cut away here, so nothing hidden is drawn.
  const edge = i => { const x = pos[i * 3], y = pos[i * 3 + 1], z = pos[i * 3 + 2], qx = Math.abs(x) - .4, qy = y - .385, hs = (qx * .38 - qy * .405) / .308425, neck = (Math.hypot(x / .2, (y - .74) / .27, (z - .08) / .22) - 1) * .2, rad = Math.hypot(qx - .38 * hs, qy + .405 * hs, z); return Math.min(neck, hs > .12 && rad < .27 && Math.abs(x) > .46 ? (.92 - hs) * .555 : 1, y + 1.09); };
  const keep = []; for (let i = 0; i < out.length; i += 3) if (Math.max(edge(out[i]), edge(out[i + 1]), edge(out[i + 2])) > -.012) keep.push(out[i], out[i + 1], out[i + 2]); g.setIndex(new THREE.BufferAttribute(new (N > 65535 ? Uint32Array : Uint16Array)(keep), 1)); return g;
}
/* How the cloth hangs: long drapes that deepen toward the hem, creases pulling out of the armpits, and bunching on the sleeves.
   Worked out once for two slightly different moments; the page then drifts between them, so moving it costs almost nothing. */
const step = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, mixed = (a, b, t) => a + (b - a) * t;
const grain = new Float32Array(4096); { let s = 77; for (let i = 0; i < 4096; i++) { s = s * 16807 % 2147483647; grain[i] = s / 2147483647; } }
const at3 = (x, y, z) => grain[(x * 73 + y * 179 + z * 283) & 4095];
function nz(x, y, z) { const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z), q = t => t * t * t * (t * (t * 6 - 15) + 10), u = q(x - a), v = q(y - b), w = q(z - c);
  return mixed(mixed(mixed(at3(a, b, c), at3(a + 1, b, c), u), mixed(at3(a, b + 1, c), at3(a + 1, b + 1, c), u), v), mixed(mixed(at3(a, b, c + 1), at3(a + 1, b, c + 1), u), mixed(at3(a, b + 1, c + 1), at3(a + 1, b + 1, c + 1), u), v), w); }
const ridge = n => { const r = Math.max(0, Math.min(1, 1.1 - Math.sqrt((n * 2 - 1) ** 2 + .022))); return r * r * (3 - 2 * r); };
function drape(x, y, z, T) {
  const ax = Math.abs(x), side = Math.sign(x), down = 1 - step(-1.1, .35, y), arm = step(.44, .6, ax), neck = step(.10, .34, Math.hypot(x, y - .66, z - .06)), far = Math.hypot(ax - .47, y + .03), pit = .15 + .85 * step(.05, .24, far); let body = 0, sleeve = 0;
  if (arm < 1) { const wx = x + .34 * (nz(x * 1.9 + .37, y * 2.6 + T * .16, z * 1.9 + 3) - .5), wz = z + .34 * (nz(x * 1.9 + 7.2, y * 2.6 + T * .13, z * 1.9 + .4) - .5);
    body = (ridge(nz(wx * 4.6 + wz * 1.3 + T * .13 + .43, y * .95 + wx * .7 - T * .1, wz * 4.6 + 2)) * .92 + ridge(nz(wx * 9.5 - T * .17 + 5, y * 2.1 - T * .16, wz * 9.5)) * .17) * (.18 + .7 * down);
    const d = Math.max(far, .001); body += .8 * ridge(nz((ax - .47) / d * 1.7 + side * 3.3, (y + .03) / d * 1.7 + side * 3.3, far * 1.5 + step(-.06, .06, z) * 2.3 + T * .07)) * Math.exp(-far * 3.1) * step(.07, .27, far) * step(.02, .2, ax) * 1.35; }
  if (arm > 0) { const along = (ax - .4) * .684 - (y - .385) * .729, round = (ax - .4) * .729 + (y - .385) * .684; sleeve = ridge(nz(along * 7.2 + round * 3.2 + side * 4, round * 2.8 + T * .12, z * 3.6)) * .07; }
  return neck * pit * (mixed(body, sleeve, arm) - .32);
}
// Light ripples on top. stir rises when the jersey is moved and dies away slowly after it is let go; lag is the hem trailing behind a turn.
const WAVES = `
  attribute vec3 bendB, fold; uniform float T, stir, lag, sway; varying float vFold;
  const vec3 K1=vec3(3.1,7.6,2.2), K2=vec3(-5.4,4.3,6.1), K3=vec3(7.8,-3.2,-5.0);`;
let geoP;
export function geometry() {
  return geoP ||= import('./jersey-model.js').then(m => {
    const b = Uint8Array.from(atob(m.default), c => c.charCodeAt(0)).buffer;
    const [nv, ni] = new Uint32Array(b, 0, 2); let o = 8;
    const q = new Int16Array(b, o, nv * 3), p = new Float32Array(nv * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 32767 * 1.5;
    o += Math.ceil(nv * 6 / 4) * 4;
    o += Math.ceil(nv * 3 / 4) * 4;
    return refine(p, new Uint16Array(b, o, ni));
  });
}
export class JerseyMesh {
  constructor(geo, aniso = 8, detail = 1) {
    const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
    this.cv = ['front', 'back'].map(() => { const c = document.createElement('canvas'); c.width = Math.round(W * detail); c.height = Math.round(H * detail); return c; });
    this.tex = this.cv.map(tex);
    const small = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    this.fc = small(1008, 540); this.nc = small(1024, 1024); this.flag = tex(this.fc); this.num = tex(this.nc);
    this.u = { T: { value: 3 }, stir: { value: 0 }, lag: { value: 0 }, sway: { value: 0 }, tF: { value: this.tex[0] }, tB: { value: this.tex[1] }, tFlag: { value: this.flag }, tNum: { value: this.num }, ink: { value: new THREE.Color() }, trim: { value: new THREE.Color() }, inner: { value: new THREE.Color() } };
    const m = this.mat = new THREE.MeshPhysicalMaterial({ roughness: .82, specularIntensity: .42, sheen: .30, sheenRoughness: .38, sheenColor: '#ffffff', side: THREE.DoubleSide, alphaToCoverage: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;' + WAVES)
        .replace('#include <beginnormal_vertex>', `float hem=1.-smoothstep(-1.1,.45,position.y), slv=smoothstep(.46,.62,abs(position.x)), off=smoothstep(.12,.36,length(position-vec3(0.,.66,.06))), w=fold.z*3.2;
          vec3 ph=vec3(dot(position,K1)-T*4.6+w,dot(position,K2)-T*3.4+w*1.4,dot(position,K3)-T*5.7-w), sn=sin(ph), cs=cos(ph), am=off*(hem*hem*vec3(.05,.035,.015)+stir*mix(.16+.84*hem,.62,slv)*vec3(.44,.30,.17));
          float h0=mix(fold.x,fold.y,sway); vec3 no=normalize(mix(normal,bendB,sway)); vec3 gr=am.x*cs.x*K1+am.y*cs.y*K2+am.z*cs.z*K3; float wave=dot(am,sn); vec3 objectNormal=normalize(no-(gr-no*dot(gr,no))*.031); vFold=h0+wave*.8;`)
        .replace('#include <begin_vertex>', 'vec3 transformed=position+no*(h0*.35+wave)*.028;\nvO=position; float hang=lag*(hem+.35*slv), hc=cos(hang), hn=sin(hang); transformed.xz=mat2(hc,-hn,hn,hc)*transformed.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vO; varying float vFold; uniform sampler2D tF,tB,tFlag,tNum; uniform vec3 trim,inner,ink;`).replace('#include <map_fragment>', `
        vec3 A=vec3(.38,-.405,0.); vec3 q=vec3(abs(vO.x)-.40,vO.y-.385,vO.z); float hs=dot(q,A)/dot(A,A);
        float neck=(length((vO-vec3(0.,.74,.08))/vec3(.20,.27,.22))-1.)*.2;
        float rad=length(q-A*hs); bool arm=hs>.12&&rad<.25&&abs(vO.x)>.47;
        float cr0=(.92-hs)*.555, cuff=arm?cr0:1.; float hem=vO.y+1.09;
        float e=min(neck,min(cuff,hem)); vec3 cut=clamp(vec3(neck,cr0,hem)/max(vec3(fwidth(neck),fwidth(cr0),fwidth(hem)),1e-5)+.5,0.,1.); float aa=min(cut.x,min(arm?cut.y:1.,cut.z));      // each edge softened on its own, so the border between sleeve and body never shows
        if(aa<=0.||e<-.012) discard;
        vec2 uv=vec2(vO.x/1.5+.5,(vO.y-.7)/1.85+1.); 
        vec3 cf=texture2D(tF,uv).rgb, cb=texture2D(tB,vec2(1.-uv.x,uv.y)).rgb;
        vec3 col=mix(vO.z>0.?cf:cb,inner,max(smoothstep(.40,.485,abs(uv.x-.5)),smoothstep(.40,.54,abs(vO.x))*smoothstep(-.20,-.02,vO.y)));      // the big logo fades before the sleeve, so its front and back halves never meet in a hard edge under the arm
       
        float tn=1.-smoothstep(-.6,.6,(neck-.034)/max(fwidth(neck),1e-5)), tc=arm?1.-smoothstep(-.6,.6,(cr0-.03)/max(fwidth(cr0),1e-5)):0.;
        float rib=neck<.045?atan(vO.x,vO.z)*176.:vO.z*440.; col=mix(col,trim*(.965+.035*sin(rib)*(1.-smoothstep(.8,2.2,fwidth(rib)))),max(tn,tc));      // collar and cuffs, soft-edged so they never look jagged
        // Thin side line. Never drawn narrower than a pixel, and soft at its edges, so it stays solid while the jersey moves.
        float lw=fwidth(vO.z), lh=max(.007,lw*.8); if(!arm) col=mix(col,trim,.85*(vO.y<.15?smoothstep(.25,.30,rad):1.)*(1.-smoothstep(lh-lw*.5,lh+lw*.5,abs(vO.z))));
        // Sleeve prints. Sampled everywhere, then faded in, so no edge shows around them.
        float up=((hs-.5)*-.555); vec2 fF=vec2(-vO.z/.24,(up+.011)/.1286)+.5, fN=vec2(-vO.z/.225,up/.225)+.5;
        vec3 fl=texture2D(tFlag,clamp(fF,0.,1.)).rgb; float nu=texture2D(tNum,clamp(fN,0.,1.)).r;
        vec2 bF=abs(fF-.5), bN=abs(fN-.5); float mF=max(bF.x,bF.y), kF=1.-smoothstep(-1.2,0.,(mF-.5)/max(fwidth(mF),1e-5)), kN=1.-smoothstep(.45,.48,max(bN.x,bN.y));
        if(arm&&gl_FrontFacing&&dot(vec2(abs(vO.x)-.4,vO.y-.385),vec2(.73,.685))>0.){
          if(vO.x<0.) col=mix(col,fl,kF); else col=mix(col,ink,nu*kN); }      // flag on the wearer's right shoulder with its stars toward the front, as the Army wears it; number on the left
        // One faint hairline beside the collar, each cuff and the hem, all alike.
        float hc0=abs(cr0-.041)+(arm?0.:1.), hn0=abs(neck-.045), hh0=abs(hem-.030)+(arm?1.:0.); vec3 ln=vec3(hc0,hn0,hh0), lw3=max(vec3(.0014),vec3(fwidth(cr0),fwidth(neck),fwidth(hem))*.7), on3=1.-smoothstep(lw3*.5,lw3,ln);
        col=mix(col,mix(col*.45,vec3(dot(trim,vec3(.333))),.34),max(on3.x,max(on3.y,on3.z))*.5);
        // Sports knit: a fine grid of tiny holes, seen only up close.
        vec2 w=vec2(vO.x+vO.z*.8,vO.y)*165.; w.x+=.5*step(.5,fract(w.y*.5)); vec2 cell=fract(w)-.5; float fd=1.-smoothstep(.10,.24,max(fwidth(vO.x)*165.+fwidth(vO.z)*132.,fwidth(vO.y)*165.));
        col*=1.-.30*fd*(1.-smoothstep(.10,.30,length(cell*vec2(1.,1.25))));
        col*=mix(.80,1.06,smoothstep(-.42,.50,vFold));
        if(!gl_FrontFacing) col=inner*.42;
        diffuseColor=vec4(col,aa);`);
    };
    this.mesh = new THREE.Mesh(geo, m);
  }
  paint(o) {
    drawSide(this.cv[0], 'front', o); drawSide(this.cv[1], 'back', o); drawFlag(this.fc, COLORS[o.color]); drawNumber(this.nc, String(o.number));
    [...this.tex, this.flag, this.num].forEach(t => t.needsUpdate = true); this.u.ink.value.set(COLORS[o.color].ink); this.u.trim.value.set(COLORS[o.color].trim); this.u.inner.value.set(COLORS[o.color].base); this.dark = o.color === 'black';
  }
  dispose() { this.tex.forEach(t => t.dispose()); this.flag.dispose(); this.num.dispose(); this.mat.dispose(); }
}
export function studio(renderer, k = 1) {
  const s = new THREE.Scene(), add = (x, y, z, w, h, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(.05 * k, .05 * k, .055 * k);
  add(-6, 3, 4, 3, 8, 6 * k); add(6, 2, 2, 2, 8, 5 * k); add(0, 7, 0, 6, 4, 4 * k); add(0, 1, -7, 8, 2, 2 * k);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .04).texture; p.dispose(); return t;
}
export { THREE };

const VIEWS = { front: [0, 0], back: [0, Math.PI], flag: [.34, 1.38], number: [.34, -1.38] };
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
export async function mountJersey(host, opts, onView = () => {}, onLost = () => {}) {
  const fonts = Promise.all([800, 900, 600].map(w => document.fonts.load(`${w} expanded 40px Archivo`))).catch(() => {});
  const [geo] = await Promise.all([geometry(), within(fonts, 2500)]), cv = document.createElement('canvas');
  // Phones get lighter artwork and a lighter canvas, so they don't run out of graphics memory.
  const phone = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 820;
  let r; for (const antialias of [true, false]) { try { r = new THREE.WebGLRenderer({ canvas: cv, antialias, alpha: true }); break; } catch (e) { if (!antialias) throw e; } }
  r.setPixelRatio(Math.min(Math.max(devicePixelRatio, 1.5), phone ? 2.5 : 3));      // as sharp as the screen can show, up to 4K; eased down by itself on a device that can't keep up
  r.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 30); cam.position.z = 5.1;
  scene.environment = studio(r); scene.environmentIntensity = .9;
  const key = new THREE.DirectionalLight('#fff', 2.3); key.position.set(-3.6, 2.6, 2.6); scene.add(key);
  const rim = new THREE.DirectionalLight('#fff', 2.2); rim.position.set(3, 2, -3); scene.add(rim);
  const j = new JerseyMesh(geo, Math.min(8, r.capabilities.getMaxAnisotropy()), Math.min(phone ? 1.25 : 2, r.capabilities.maxTextureSize / H)), pivot = new THREE.Group();
  j.mesh.position.y = .2; pivot.add(j.mesh); scene.add(pivot);
  cv.tabIndex = 0; cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', '3D jersey. Drag, or use the arrow keys, to turn it in any direction.');
  host.append(cv);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  const turn = (dx, dy) => pivot.quaternion.premultiply(q.setFromAxisAngle(Y, dx)).premultiply(q.setFromAxisAngle(X, dy));
  const D = new THREE.Quaternion(), V = new THREE.Vector3(), omega = new THREE.Vector3(); let slow = 12, eased = 0, ratio = r.getPixelRatio(), was = null, swing = 0, pace = 0, moved = 0, prev = 0, target = null, drag = null, idle = !still, raf = 0, dead = false, seen = true, t0 = performance.now();
  const pose = v => new THREE.Quaternion().setFromEuler(new THREE.Euler(VIEWS[v][0], VIEWS[v][1], 0));
  const go = (v, now) => { onView(v); target = pose(v); if (now) { pivot.quaternion.copy(target); target = null; was = null; } wake(); };
  function frame(t) {
    raf = 0; if (dead) return; let more = false; const dt = Math.min(100, t - (prev || t - 16)); prev = t;
    const h = Math.min(.05, dt / 1000);
    if (target && still) { pivot.quaternion.copy(target); target = null; }
    else if (target) {                                                      // glides on with the speed it was let go at, and eases onto the closest side
      for (let left = h; left > 1e-5; left -= .006) { const g = Math.min(.006, left); D.copy(pivot.quaternion).invert().premultiply(target); if (D.w < 0) D.set(-D.x, -D.y, -D.z, -D.w); const a = 2 * Math.acos(Math.min(1, D.w)), m = Math.sqrt(Math.max(1e-12, 1 - D.w * D.w)); V.set(D.x / m, D.y / m, D.z / m).multiplyScalar(a > 1e-5 ? a : 0); omega.addScaledVector(V, 34 * g).multiplyScalar(Math.exp(-10.2 * g)); const v = omega.length(); if (v > 1e-6) pivot.quaternion.premultiply(q.setFromAxisAngle(V.copy(omega).divideScalar(v), v * g)); }
      pivot.quaternion.normalize(); if (pivot.quaternion.angleTo(target) < .002 && omega.length() < .01) { pivot.quaternion.copy(target); target = null; omega.set(0, 0, 0); } more = true;
    } else if (idle && !drag) { pivot.quaternion.setFromEuler(E.set(0, Math.sin((t - t0) / 1700) * .3, 0)); more = true; }
    if (!still) {                                                           // the hem trails behind a turn, overshoots a little, and settles; ripples outlast the movement
      const yaw = Math.atan2(2 * (pivot.quaternion.w * pivot.quaternion.y + pivot.quaternion.x * pivot.quaternion.z), 1 - 2 * (pivot.quaternion.y ** 2 + pivot.quaternion.x ** 2)); let by = was === null ? 0 : yaw - was; was = yaw; if (by > Math.PI) by -= 2 * Math.PI; if (by < -Math.PI) by += 2 * Math.PI;
      pace += (Math.max(-8, Math.min(8, by / Math.max(h, .004))) - pace) * (1 - Math.exp(-h / .05)); const lag = j.u.lag, stir = j.u.stir;
      for (let left = h; left > 1e-5; left -= .006) { const g = Math.min(.006, left); swing += ((-pace * .042 - lag.value) * 70 - swing * 5.2) * g; lag.value += swing * g; }
      const want = Math.min(1, Math.abs(pace) * .2 + Math.abs(swing) * .22); stir.value += (want - stir.value) * (1 - Math.exp(-h / (want > stir.value ? .12 : 1.5)));
      j.u.T.value += h; j.u.sway.value = .5 - .5 * Math.cos(j.u.T.value * .42); more = true;
    }
    light(); r.render(scene, cam); if (more && seen) wake(); else prev = 0;
    slow += ((more && dt < 90 ? dt : 12) - slow) * .03; if (slow > 28 && ratio > 1.5 && !drag && t - eased > 4000) { eased = t; slow = 12; ratio = Math.max(1.5, ratio - .5); r.setPixelRatio(ratio); fit(); }      // only on a device that can't keep up
  }
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  // Letting go settles the jersey on whichever side is closest.
  const settle = () => { const v = omega.length(), p = pivot.quaternion.clone(); if (v > .01) p.premultiply(q.setFromAxisAngle(V.copy(omega).divideScalar(v), Math.min(1.1, v * .16))); go(Object.keys(VIEWS).reduce((a, b) => p.angleTo(pose(b)) < p.angleTo(pose(a)) ? b : a)); };      // where it was heading, not just where it was let go
  let keyT = 0;
  cv.onpointerdown = e => { if (drag) return; idle = false; target = null; clearTimeout(keyT); drag = [e.clientX, e.clientY, e.pointerId]; omega.set(0, 0, 0); moved = e.timeStamp; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); };
  cv.onpointermove = e => { if (!drag || e.pointerId !== drag[2]) return; const dx = (e.clientX - drag[0]) * .009, dy = (e.clientY - drag[1]) * .009, gone = Math.max(4, e.timeStamp - moved) / 1000, k = Math.min(1, gone / .045); moved = e.timeStamp; omega.x += (dy / gone - omega.x) * k; omega.y += (dx / gone - omega.y) * k; omega.z = 0; turn(dx, dy); drag[0] = e.clientX; drag[1] = e.clientY; wake(); };
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => { if (!drag || e.pointerId !== drag[2]) return; drag = null; cv.classList.remove('held'); if (e.timeStamp - moved > 90) omega.set(0, 0, 0); omega.clampLength(0, 9); settle(); };
  cv.onkeydown = e => { const d = { ArrowLeft: [-.18, 0], ArrowRight: [.18, 0], ArrowUp: [0, -.18], ArrowDown: [0, .18] }[e.key]; if (d) { e.preventDefault(); idle = false; target = null; turn(...d); wake(); clearTimeout(keyT); keyT = setTimeout(settle, 700); } };
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(4.75, 4.3 / cam.aspect); cam.updateProjectionMatrix(); wake(); };
  const ro = new ResizeObserver(fit), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }); ro.observe(host); io.observe(host);
  let last = opts;
  // Tipped back or forward, black cloth would mirror the lights overhead and turn grey, so they ease down as it tilts.
  const light = () => { const d = j.dark, w = pivot.quaternion, f = step(.45, .97, 1 - 2 * (w.x * w.x + w.z * w.z)); key.intensity = d ? mixed(1.6, 2.6, f) : 2; scene.environmentIntensity = d ? mixed(.3, .9, f) : 1.12; j.mat.roughness = d ? mixed(.86, .56, f) : .82; j.mat.specularIntensity = d ? mixed(.35, .78, f) : .42; };
  const set = o => { last = o; j.paint(o); const d = o.color === 'black'; rim.intensity = d ? 3 : 1.2; light(); j.mat.sheen = d ? .5 : 0; wake(); };      // black cloth shows its folds by sheen, white cloth by shadow
  set(opts); go('front', true); fit(); r.render(scene, cam);
  fonts.then(() => { if (!dead) set(last); });                             // a slow font fills in when it arrives
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) onLost(); });
  return { set, view: v => { idle = false; clearTimeout(keyT); go(v); }, dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); j.dispose(); scene.environment.dispose(); r.dispose(); r.forceContextLoss(); cv.remove(); } };
}
