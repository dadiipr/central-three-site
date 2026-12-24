// Interactive 3D jersey. Layout of the artwork is in drawSide(); content comes from data.js.
import * as THREE from './vendor/three.module.min.js';
import { LID, IRIS, DAVID } from './logos.js';

const lid = new Path2D(LID), iris = new Path2D(IRIS), david = new Path2D(DAVID);
const W = 1660, H = 2048, S = W / 1.5;            // pixels per jersey unit
const px = x => (x + .75) * S, py = y => (.7 - y) * S;
export const COLORS = {
  black: { base: '#0b0b0c', ink: '#ffffff', tone: 'rgba(255,255,255,.12)', trim: '#f4f4f4' },
  white: { base: '#f3f3f1', ink: '#0a0a0a', tone: 'rgba(0,0,0,.10)', trim: '#0c0c0d' }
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
    ['Central', 'Three', 'eSports'].forEach((w, i) => text(c, w, 0, .2 - i * .15, .155, .74, 900));
    if (o.team) text(c, o.team, 0, -.29, .058, .6, 600);
    o.back.forEach((p, i) => partner(c, p, (i % 3 - 1) * .235, i < 3 ? -.72 : -.87, .19, .11));
  }
}
function drawFlag(cv, k) {                       // black and white flag, outlined in the jersey's lettering color
  const c = cv.getContext('2d'), dark = '#0b0b0c'; c.fillStyle = k.ink; c.fillRect(0, 0, 1008, 540); c.save(); c.translate(10, 10);
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : dark; c.fillRect(0, i * 40, 988, 40); }
  c.fillStyle = dark; c.fillRect(0, 0, 395, 280); c.fillStyle = '#fff';
  for (let r = 0; r < 9; r++) for (let q = 0; q < (r % 2 ? 5 : 6); q++) {
    const x = 395 / 12 * (r % 2 ? 2 * q + 2 : 2 * q + 1), y = 28 * (r + 1); c.beginPath();
    for (let a = 0; a < 10; a++) { const R = a % 2 ? 6.1 : 16, th = -Math.PI / 2 + a * Math.PI / 5; c.lineTo(x + R * Math.cos(th), y + R * Math.sin(th)); }
    c.fill();
  }
  c.restore();
}
function drawNumber(cv, n) {                     // white on black, used as a stencil on the right shoulder
  const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, 512, 512); if (!n) return; c.fillStyle = '#fff';
  c.font = '900 expanded 400px Archivo, "Arial Black", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'alphabetic';
  const m = c.measureText(n), k = Math.min(1, 440 / m.width); c.save(); c.translate(256, 256); c.scale(k, 1); c.fillText(n, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2); c.restore();
}

let geoP;
export function geometry() {
  return geoP ||= import('./jersey-model.js').then(m => {
    const b = Uint8Array.from(atob(m.default), c => c.charCodeAt(0)).buffer;
    const [nv, ni] = new Uint32Array(b, 0, 2); const g = new THREE.BufferGeometry(); let o = 8;
    const q = new Int16Array(b, o, nv * 3), p = new Float32Array(nv * 3); for (let i = 0; i < p.length; i++) p[i] = q[i] / 32767 * 1.5;
    o += Math.ceil(nv * 6 / 4) * 4; g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b, o, nv * 3), 3, true)); o += Math.ceil(nv * 3 / 4) * 4;
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b, o, ni), 1)); return g;
  });
}
export class JerseyMesh {
  constructor(geo, aniso = 8, detail = 1) {
    const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
    this.cv = ['front', 'back'].map(() => { const c = document.createElement('canvas'); c.width = Math.round(W * detail); c.height = Math.round(H * detail); return c; });
    this.tex = this.cv.map(tex);
    const small = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    this.fc = small(1008, 540); this.nc = small(512, 512); this.flag = tex(this.fc); this.num = tex(this.nc);
    this.u = { tF: { value: this.tex[0] }, tB: { value: this.tex[1] }, tFlag: { value: this.flag }, tNum: { value: this.num }, ink: { value: new THREE.Color() }, trim: { value: new THREE.Color() }, inner: { value: new THREE.Color() } };
    const m = this.mat = new THREE.MeshPhysicalMaterial({ roughness: .78, sheen: .35, sheenRoughness: .5, side: THREE.DoubleSide, alphaToCoverage: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vO; uniform sampler2D tF,tB,tFlag,tNum; uniform vec3 trim,inner,ink;`).replace('#include <map_fragment>', `
        vec3 A=vec3(.38,-.405,0.); vec3 q=vec3(abs(vO.x)-.40,vO.y-.385,vO.z); float hs=dot(q,A)/dot(A,A);
        float neck=(length((vO-vec3(0.,.74,.08))/vec3(.20,.27,.22))-1.)*.2;
        float rad=length(q-A*hs); bool arm=hs>.12&&rad<.25&&abs(vO.x)>.47;
        float cuff=arm?(.92-hs)*.555:1.; float hem=vO.y+1.09;
        float e=min(neck,min(cuff,hem)); float aa=clamp(e/max(fwidth(e),1e-5)+.5,0.,1.); if(aa<=0.) discard;
        vec2 uv=vec2(vO.x/1.5+.5,(vO.y-.7)/1.85+1.); 
        vec3 cf=texture2D(tF,uv).rgb, cb=texture2D(tB,vec2(1.-uv.x,uv.y)).rgb;
        vec3 col=vO.z>0.?cf:cb;
        if(neck<.034||(arm&&cuff<.03)) col=trim*(.93+.07*step(.5,fract((neck<.034?atan(vO.x,vO.z)*28.:vO.z*70.))));
        // Thin side line. Never drawn narrower than a pixel, and soft at its edges, so it stays solid while the jersey moves.
        float lw=fwidth(vO.z), lh=max(.007,lw*.8); if(!arm) col=mix(col,trim,.85*(1.-smoothstep(lh-lw*.5,lh+lw*.5,abs(vO.z))));
        // Sleeve prints. Sampled everywhere, then faded in, so no edge shows around them.
        float up=((hs-.5)*-.555); vec2 fF=vec2(-vO.z/.24,(up+.011)/.1286)+.5, fN=vec2(vO.z/.225,up/.225)+.5;
        vec3 fl=texture2D(tFlag,clamp(fF,0.,1.)).rgb; float nu=texture2D(tNum,clamp(fN,0.,1.)).r;
        if(arm&&gl_FrontFacing&&dot(vec2(abs(vO.x)-.4,vO.y-.385),vec2(.73,.685))>0.){
          vec2 bF=abs(fF-.5), bN=abs(fN-.5);
          if(vO.x>0.) col=mix(col,fl,step(max(bF.x,bF.y),.5)); else col=mix(col,ink,nu*step(max(bN.x,bN.y),.47)); }
        vec2 w=vO.xy*230.; float fd=1.-smoothstep(.25,.9,fwidth(w.x)+fwidth(w.y));
        col*=1.-.13*fd*smoothstep(.2,.9,sin(w.x*2.)*sin(w.y*2.));
        if(!gl_FrontFacing) col=inner*.42;
        diffuseColor=vec4(col,aa);`);
    };
    this.mesh = new THREE.Mesh(geo, m);
  }
  paint(o) {
    drawSide(this.cv[0], 'front', o); drawSide(this.cv[1], 'back', o); drawFlag(this.fc, COLORS[o.color]); drawNumber(this.nc, String(o.number));
    [...this.tex, this.flag, this.num].forEach(t => t.needsUpdate = true); this.u.ink.value.set(COLORS[o.color].ink); this.u.trim.value.set(COLORS[o.color].trim); this.u.inner.value.set(COLORS[o.color].base);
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

const VIEWS = { front: [0, 0], back: [0, Math.PI], flag: [.12, -1.05], number: [.12, 1.05] };
const within = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
export async function mountJersey(host, opts, onView = () => {}, onLost = () => {}) {
  const fonts = Promise.all([800, 900, 600].map(w => document.fonts.load(`${w} expanded 40px Archivo`))).catch(() => {});
  const [geo] = await Promise.all([geometry(), within(fonts, 2500)]), cv = document.createElement('canvas');
  // Phones get lighter artwork and a lighter canvas, so they don't run out of graphics memory.
  const phone = matchMedia('(pointer:coarse)').matches || Math.min(screen.width, screen.height) < 820;
  let r; for (const antialias of [true, false]) { try { r = new THREE.WebGLRenderer({ canvas: cv, antialias, alpha: true }); break; } catch (e) { if (!antialias) throw e; } }
  r.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.75 : 2)); r.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 30); cam.position.z = 5.1;
  scene.environment = studio(r); scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight('#fff', 1.5); key.position.set(-2.5, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight('#fff', 2.2); rim.position.set(3, 2, -3); scene.add(rim);
  const j = new JerseyMesh(geo, Math.min(phone ? 4 : 16, r.capabilities.getMaxAnisotropy()), phone ? .625 : 1), pivot = new THREE.Group();
  j.mesh.position.y = .2; pivot.add(j.mesh); scene.add(pivot);
  cv.tabIndex = 0; cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', '3D jersey. Drag, or use the arrow keys, to turn it in any direction.');
  host.append(cv);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  const turn = (dx, dy) => pivot.quaternion.premultiply(q.setFromAxisAngle(Y, dx)).premultiply(q.setFromAxisAngle(X, dy));
  let prev = 0, target = null, drag = null, idle = !still, raf = 0, dead = false, seen = true, t0 = performance.now();
  const pose = v => new THREE.Quaternion().setFromEuler(new THREE.Euler(VIEWS[v][0], VIEWS[v][1], 0));
  const go = (v, now) => { onView(v); target = pose(v); if (now) { pivot.quaternion.copy(target); target = null; } wake(); };
  function frame(t) {
    raf = 0; if (dead) return; let more = false; const dt = Math.min(100, t - (prev || t - 16)); prev = t;
    if (target) { pivot.quaternion.slerp(target, still ? 1 : 1 - Math.exp(-dt / 115)); if (pivot.quaternion.angleTo(target) < .004) target = null; else more = true; }
    else if (idle && !drag) { pivot.quaternion.setFromEuler(E.set(0, Math.sin((t - t0) / 1700) * .3, 0)); more = true; }
    r.render(scene, cam); if (more && seen) wake(); else prev = 0;
  }
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  // Letting go settles the jersey on whichever side is closest.
  const settle = () => go(Object.keys(VIEWS).reduce((a, b) => pivot.quaternion.angleTo(pose(b)) < pivot.quaternion.angleTo(pose(a)) ? b : a));
  let keyT = 0;
  cv.onpointerdown = e => { if (drag) return; idle = false; target = null; clearTimeout(keyT); drag = [e.clientX, e.clientY, e.pointerId]; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); };
  cv.onpointermove = e => { if (!drag || e.pointerId !== drag[2]) return; turn((e.clientX - drag[0]) * .009, (e.clientY - drag[1]) * .009); drag[0] = e.clientX; drag[1] = e.clientY; wake(); };
  cv.onpointerup = cv.onpointercancel = cv.onlostpointercapture = e => { if (!drag || e.pointerId !== drag[2]) return; drag = null; cv.classList.remove('held'); settle(); };
  cv.onkeydown = e => { const d = { ArrowLeft: [-.18, 0], ArrowRight: [.18, 0], ArrowUp: [0, -.18], ArrowDown: [0, .18] }[e.key]; if (d) { e.preventDefault(); idle = false; target = null; turn(...d); wake(); clearTimeout(keyT); keyT = setTimeout(settle, 700); } };
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(4.75, 4.3 / cam.aspect); cam.updateProjectionMatrix(); wake(); };
  const ro = new ResizeObserver(fit), io = new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }); ro.observe(host); io.observe(host);
  let last = opts;
  const set = o => { last = o; j.paint(o); wake(); };
  set(opts); go('front', true); fit(); r.render(scene, cam);
  fonts.then(() => { if (!dead) set(last); });                             // a slow font fills in when it arrives
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); if (!dead) onLost(); });
  return { set, view: v => { idle = false; clearTimeout(keyT); go(v); }, dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); j.dispose(); scene.environment.dispose(); r.dispose(); r.forceContextLoss(); cv.remove(); } };
}
