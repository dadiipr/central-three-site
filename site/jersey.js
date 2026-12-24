// Interactive 3D jersey. Layout of the artwork is in drawSide(); content comes from data.js.
import * as THREE from './vendor/three.module.min.js';
import { LID, IRIS, DAVID } from './logos.js';

const lid = new Path2D(LID), iris = new Path2D(IRIS), david = new Path2D(DAVID);
const W = 1660, H = 2048, S = W / 1.5;            // pixels per jersey unit
const px = x => (x + .75) * S, py = y => (.7 - y) * S;
export const COLORS = {
  black: { base: '#0b0b0c', ink: '#ffffff', tone: 'rgba(255,255,255,.055)', trim: '#f4f4f4' },
  white: { base: '#f3f3f1', ink: '#0a0a0a', tone: 'rgba(0,0,0,.06)', trim: '#0c0c0d' }
};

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
  const c = cv.getContext('2d'), k = COLORS[o.color];
  c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = k.base; c.fillRect(0, 0, W, H);
  // Tonal eyelid sweep. Each team gets its own angle and scale.
  const t = o.teamIndex || 0; c.fillStyle = k.tone;
  c.save(); c.translate(W / 2, H * .56); if (side === 'back') c.scale(-1, 1);
  c.rotate((-62 + t * 17) * Math.PI / 180);
  for (let i = 0; i < 3; i++) { const s = (1.05 + (t % 3) * .16) * (1 + i * .42); c.save(); c.scale(s, s); c.translate(-1000, -513); c.fill(lid, 'evenodd'); c.restore(); }
  c.restore();
  c.fillStyle = k.ink;
  if (side === 'front') {
    drawLogo(c, .2, .27, .27);                                  // over the heart
    text(c, String(o.number), -.2, .265, .19, .27, 900);        // right chest
    o.front.forEach((p, i) => partner(c, p, (i % 3 - 1) * .285, i < 3 ? -.66 : -.86, .245, .15));
  } else {
    text(c, o.tag, 0, .37, .1, .66);
    text(c, 'CENTRAL', 0, .19, .17, .74, 900); text(c, 'THREE', 0, .035, .17, .74, 900);
    text(c, 'eSPORTS', 0, -.09, .085, .6, 600);
    text(c, o.team, 0, -.27, .058, .6, 600);
    o.back.forEach((p, i) => partner(c, p, (i % 3 - 1) * .235, i < 3 ? -.72 : -.87, .19, .11));
  }
}
function flagCanvas() {
  const cv = document.createElement('canvas'); cv.width = 988; cv.height = 520; const c = cv.getContext('2d');
  for (let i = 0; i < 13; i++) { c.fillStyle = i % 2 ? '#fff' : '#b31942'; c.fillRect(0, i * 40, 988, 40); }
  c.fillStyle = '#0a3161'; c.fillRect(0, 0, 395, 280); c.fillStyle = '#fff';
  for (let r = 0; r < 9; r++) for (let q = 0; q < (r % 2 ? 5 : 6); q++) {
    const x = 395 / 12 * (r % 2 ? 2 * q + 2 : 2 * q + 1), y = 28 * (r + 1); c.beginPath();
    for (let a = 0; a < 10; a++) { const R = a % 2 ? 6.1 : 16, th = -Math.PI / 2 + a * Math.PI / 5; c.lineTo(x + R * Math.cos(th), y + R * Math.sin(th)); }
    c.fill();
  }
  return cv;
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
  constructor(geo, aniso = 8) {
    const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = aniso; return t; };
    this.cv = ['front', 'back'].map(() => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; });
    this.tex = this.cv.map(tex); this.flag = tex(flagCanvas());
    this.u = { tF: { value: this.tex[0] }, tB: { value: this.tex[1] }, tFlag: { value: this.flag }, trim: { value: new THREE.Color() }, inner: { value: new THREE.Color() } };
    const m = this.mat = new THREE.MeshPhysicalMaterial({ roughness: .78, sheen: .35, sheenRoughness: .5, side: THREE.DoubleSide, alphaToCoverage: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vO; uniform sampler2D tF,tB,tFlag; uniform vec3 trim,inner;`).replace('#include <map_fragment>', `
        vec3 A=vec3(.38,-.405,0.); vec3 q=vec3(abs(vO.x)-.40,vO.y-.385,vO.z); float hs=dot(q,A)/dot(A,A);
        float neck=(length((vO-vec3(0.,.74,.08))/vec3(.20,.27,.22))-1.)*.2;
        float rad=length(q-A*hs); bool arm=hs>.12&&rad<.25&&abs(vO.x)>.47;
        float cuff=arm?(.92-hs)*.555:1.; float hem=vO.y+1.09;
        float e=min(neck,min(cuff,hem)); float aa=clamp(e/max(fwidth(e),1e-5)+.5,0.,1.); if(aa<=0.) discard;
        vec2 uv=vec2(vO.x/1.5+.5,(vO.y-.7)/1.85+1.); 
        vec3 cf=texture2D(tF,uv).rgb, cb=texture2D(tB,vec2(1.-uv.x,uv.y)).rgb;
        vec3 col=vO.z>0.?cf:cb;
        if(neck<.034||(arm&&cuff<.03)) col=trim*(.93+.07*step(.5,fract((neck<.034?atan(vO.x,vO.z)*28.:vO.z*70.))));
        if(!arm&&abs(vO.z)<.007) col=mix(col,trim,.85);
        if(arm&&vO.x>0.&&dot(vO-vec3(.4,.385,0.),vec3(.73,.685,0.))>0.&&gl_FrontFacing){ vec2 f=vec2(-vO.z/.235,((hs-.52)*-.555)/.1237)+.5;
          vec2 b=abs(f-.5); if(max(b.x,b.y)<.5) col=texture2D(tFlag,f).rgb; }
        vec2 w=vO.xy*230.; float fd=1.-smoothstep(.25,.9,fwidth(w.x)+fwidth(w.y));
        col*=1.-.13*fd*smoothstep(.2,.9,sin(w.x*2.)*sin(w.y*2.));
        if(!gl_FrontFacing) col=inner*.42;
        diffuseColor=vec4(col,aa);`);
    };
    this.mesh = new THREE.Mesh(geo, m);
  }
  paint(o) {
    drawSide(this.cv[0], 'front', o); drawSide(this.cv[1], 'back', o);
    this.tex.forEach(t => t.needsUpdate = true); this.u.trim.value.set(COLORS[o.color].trim); this.u.inner.value.set(COLORS[o.color].base);
  }
  dispose() { this.tex.forEach(t => t.dispose()); this.flag.dispose(); this.mat.dispose(); }
}
export function studio(renderer, k = 1) {
  const s = new THREE.Scene(), add = (x, y, z, w, h, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.background = new THREE.Color(.05 * k, .05 * k, .055 * k);
  add(-6, 3, 4, 3, 8, 6 * k); add(6, 2, 2, 2, 8, 5 * k); add(0, 7, 0, 6, 4, 4 * k); add(0, 1, -7, 8, 2, 2 * k);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, .04).texture; p.dispose(); return t;
}
export { THREE };

const VIEWS = { front: [.06, -.28], back: [.06, Math.PI - .28], flag: [.12, -1.05] };
export async function mountJersey(host, opts) {
  try { await Promise.all([800, 900, 600].map(w => document.fonts.load(`${w} expanded 40px Archivo`))); } catch {}
  const geo = await geometry(), cv = document.createElement('canvas');
  const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, 1, .1, 30); cam.position.z = 5.1;
  scene.environment = studio(r); scene.environmentIntensity = .75;
  const key = new THREE.DirectionalLight('#fff', 1.5); key.position.set(-2.5, 3, 4); scene.add(key);
  const rim = new THREE.DirectionalLight('#fff', 2.2); rim.position.set(3, 2, -3); scene.add(rim);
  const j = new JerseyMesh(geo, r.capabilities.getMaxAnisotropy()), pivot = new THREE.Group();
  j.mesh.position.y = .2; pivot.add(j.mesh); scene.add(pivot);
  cv.tabIndex = 0; cv.setAttribute('role', 'img');
  cv.setAttribute('aria-label', '3D jersey. Drag, or use the arrow keys, to turn it in any direction.');
  host.append(cv);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const q = new THREE.Quaternion(), E = new THREE.Euler(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0);
  const turn = (dx, dy) => pivot.quaternion.premultiply(q.setFromAxisAngle(Y, dx)).premultiply(q.setFromAxisAngle(X, dy));
  let target = null, vx = 0, vy = 0, drag = null, idle = !still, raf = 0, dead = false, seen = true, t0 = performance.now();
  const go = (v, now) => { target = new THREE.Quaternion().setFromEuler(E.set(VIEWS[v][0], VIEWS[v][1], 0)); if (now) { pivot.quaternion.copy(target); target = null; } wake(); };
  function frame(t) {
    raf = 0; if (dead) return; let more = false;
    if (target) { pivot.quaternion.slerp(target, still ? 1 : .13); if (pivot.quaternion.angleTo(target) < .004) target = null; else more = true; }
    else if (!drag && Math.abs(vx) + Math.abs(vy) > .0004) { turn(vx, vy); vx *= .94; vy *= .94; more = true; }
    else if (idle && !drag) { pivot.quaternion.setFromEuler(E.set(.06, -.28 + Math.sin((t - t0) / 1700) * .35, 0)); more = true; }
    r.render(scene, cam); if (more && seen) wake();
  }
  const wake = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };
  cv.onpointerdown = e => { idle = false; target = null; vx = vy = 0; drag = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); cv.classList.add('held'); };
  cv.onpointermove = e => { if (!drag) return; vx = (e.clientX - drag[0]) * .009; vy = (e.clientY - drag[1]) * .009; turn(vx, vy); drag = [e.clientX, e.clientY]; wake(); };
  cv.onpointerup = cv.onpointercancel = () => { drag = null; cv.classList.remove('held'); if (still) vx = vy = 0; wake(); };
  cv.onkeydown = e => { const d = { ArrowLeft: [-.18, 0], ArrowRight: [.18, 0], ArrowUp: [0, -.18], ArrowDown: [0, .18] }[e.key]; if (d) { e.preventDefault(); idle = false; target = null; turn(...d); wake(); } };
  const fit = () => { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; r.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(5.1, 4.4 / cam.aspect); cam.updateProjectionMatrix(); wake(); };
  const ro = new ResizeObserver(fit), io = new IntersectionObserver(e => { seen = e[0].isIntersecting; if (seen) wake(); }); ro.observe(host); io.observe(host);
  const set = o => { j.paint(o); wake(); };
  set(opts); go('front', true); fit();
  return { set, view: v => { idle = false; vx = vy = 0; go(v); }, dispose() { dead = true; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); j.dispose(); scene.environment.dispose(); r.dispose(); r.forceContextLoss(); cv.remove(); } };
}
