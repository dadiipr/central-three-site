// The Florida flag under the owners, as real cloth: held at the left, rippling toward the loose end. Tap or click it and a puff of air hits the cloth: a soft wave rolls out from there, drifts downwind and pushes the folds aside, then the wind takes over again. Black and white, following light and dark mode.
const HEIGHT = `
float hash(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
float cloth(vec2 p){
  float free=smoothstep(0.,.5,p.x),s=T;
  vec2 q=p+vec2(.10*(noise(p*vec2(2.6,2.)-vec2(s*.8,s*.15))-.5),.08*(noise(p*vec2(2.,3.)-vec2(s*.6,3.))-.5))*(.4+free);
  float d=q.x*1.0+q.y*.23,e=q.x-q.y*.30;
  float a=sin(d*13.-s*4.1+1.6*noise(q*2.-vec2(s*.7,0.)));a=a*.72+.28*a*abs(a);
  float b=sin(e*22.-s*5.9+2.4*noise(q*3.-vec2(s,1.))),c=sin(d*39.+q.y*7.-s*8.5+3.*noise(q*5.-vec2(s*1.6,2.)));
  float tug=(noise(vec2(p.x*7.-s*.5,p.y*8.))-.5)*(1.-free)*.5;
  return (.10+.90*free)*(a*.60+b*.27*(.35+.9*noise(q*3.+vec2(-s*.9,5.)))+c*.085*(.2+1.2*noise(q*4.+vec2(-s,9.))))+(noise(q*vec2(11.,8.)-vec2(s*2.2,0.))-.5)*.13*(.3+free)+tug;
}`;
// The folds are worked out at each point of the cloth, not each pixel, so it stays light on phones.
const VERT = `precision highp float;attribute vec2 at;attribute vec4 wave;uniform float T,ratio;uniform vec2 pad;varying vec2 uv;varying vec3 bend;varying float fold;${HEIGHT}
/* wave: how far a puff has pushed the cloth, its slope across and down, and how stirred up this spot is. It pushes the wind's folds aside and eases them while it passes. */
void main(){vec2 slope=wave.yz,q=at+slope*vec2(.045,.080);float calm=1.-.45*wave.w,z=cloth(q)*calm,free=smoothstep(0.,.6,at.x);vec2 h=vec2(.004,.007);
  float dx=(cloth(q+vec2(h.x,0.))-cloth(q-vec2(h.x,0.)))/(2.*h.x)*calm,dy=(cloth(q+vec2(0.,h.y))-cloth(q-vec2(0.,h.y)))/(2.*h.y)*calm;
  bend=vec3(-dx*.080,dy*.080*ratio,1.)+vec3(-slope.x,slope.y,0.)*2.3;fold=z+wave.x*.8;uv=at;
  float x=at.x*(1.-pad.x)+z*.010*free+.011*sin(at.y*5.-T*3.1)*free*free,y=at.y+z*.052+wave.x*.10+.012*free*sin(T*1.1+at.x*3.);
  gl_Position=vec4(x*2.-1.,1.-(pad.y+y*(1.-2.*pad.y))*2.,0.,1.);}`;
const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;varying vec3 bend;varying float fold;uniform sampler2D tex;uniform float deep;
void main(){vec3 n=normalize(bend),l=vec3(-.532,.484,.695);float lit=dot(n,l),soft=smoothstep(-.25,1.05,lit),sheen=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),20.);
  vec3 c=texture2D(tex,uv).rgb;float shade=mix(deep,1.02,soft)*(.92+.10*smoothstep(-.7,.6,fold));
  gl_FragColor=vec4(clamp(c*shade+sheen*.05,0.,1.),1.);}`;

export function startFlag(canvas) {
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), flat = document.createElement('canvas'), seal = new Image(), DOWN = 96, ACROSS = 202, PAD = [.03, .085];
  /* Puffs of air. Every point of the cloth has a height and a speed and is pulled toward its neighbors, as stretched cloth is, so a push rolls outward by itself while the wind carries it along. One unit is the flag's height. */
  const NX = ACROSS + 1, NY = DOWN + 1, high = new Float32Array(NX * NY), fast = new Float32Array(NX * NY), stir = new Float32Array(NX * NY), out = new Float32Array(NX * NY * 4), STEP = 1 / 240, PUFF = .16, MOST = 12, SPEED = 1.0, WIND = .32, PULL = (SPEED * DOWN) ** 2 / 6;
  let drops = [], moving = false, spare = 0, waveBuf = null, lastDrop = 0;
  function step() {
    for (const d of drops) { d.t += STEP; const push = Math.sin(Math.min(1, d.t / PUFF) * Math.PI) * 42 * d.hard * STEP, R = 24; for (let y = Math.max(0, d.y - R); y <= Math.min(DOWN, d.y + R); y++) for (let x = Math.max(1, d.x - R); x <= Math.min(ACROSS, d.x + R); x++) fast[y * NX + x] += push * Math.exp(-((x - d.x) ** 2 + (y - d.y) ** 2) / 95); } drops = drops.filter(d => d.t < PUFF);
    for (let y = 0; y < NY; y++) { const o = y * NX, up = y ? o - NX : o + NX, dn = y < DOWN ? o + NX : o - NX;
      for (let x = 1; x < NX; x++) { const l = x - 1, g = x < ACROSS ? x + 1 : x - 1, c = o + x; fast[c] += ((4 * (high[o + l] + high[o + g] + high[up + x] + high[dn + x]) + high[up + l] + high[up + g] + high[dn + l] + high[dn + g] - 20 * high[c]) * PULL - fast[c] * 1.9) * STEP; } }
    const carry = WIND * DOWN * STEP; for (let y = 0; y < NY; y++) for (let x = ACROSS; x > 0; x--) { const c = y * NX + x; high[c] += fast[c] * STEP - carry * (high[c] - high[c - 1]); fast[c] -= carry * (fast[c] - fast[c - 1]); }
  }
  function air(dt) {
    spare = Math.min(.05, spare + dt); while (spare >= STEP) { step(); spare -= STEP; } let most = 0; const ease = Math.exp(-dt * 2.4), half = DOWN / 2;
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) { const c = y * NX + x, h = high[c], a = (high[c + (x < ACROSS ? 1 : 0)] - high[c - (x ? 1 : 0)]) * half, b = (high[c + (y < DOWN ? NX : 0)] - high[c - (y ? NX : 0)]) * half, steep = Math.hypot(a, b), soft = 1 / (1 + steep * 1.05), e = Math.min(1, steep * 1.1); if (e > most) most = e;
      stir[c] = Math.max(stir[c] * ease, stir[c] + (e - stir[c]) * .5); if (stir[c] > most) most = stir[c]; const k = c * 4; out[k] = h * soft; out[k + 1] = a * soft; out[k + 2] = b * soft; out[k + 3] = stir[c]; }
    if (most < .004 && !drops.length) { moving = false; high.fill(0); fast.fill(0); stir.fill(0); out.fill(0); }
  }
  let gl = null, prog, at, u = {}, count = 0, W = 0, H = 0, D = 1, raf = 0, seen = false, last = 0, clock = 7, fresh = true;
  const ink = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  function paint() {                                                        // the flat flag: a white field, the cross, and the state seal, never stretched
    const w = Math.round(W * D * (1 - PAD[0])), h = Math.round(H * D * (1 - 2 * PAD[1])), t = flat.getContext('2d'); flat.width = w; flat.height = h;
    t.fillStyle = ink('--flag'); t.fillRect(0, 0, w, h); t.strokeStyle = ink('--cross'); t.lineWidth = h * .2; const k = .05;
    t.beginPath(); t.moveTo(-w * k, -h * k); t.lineTo(w * (1 + k), h * (1 + k)); t.moveTo(w * (1 + k), -h * k); t.lineTo(-w * k, h * (1 + k)); t.stroke();
    const s = h * .54; if (seal.naturalWidth) t.drawImage(seal, (w - s) / 2, (h - s) / 2, s, s);
  }
  function setup() {
    gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true }); if (!gl) return false;
    const make = (kind, src) => { const s = gl.createShader(kind); gl.shaderSource(s, src); gl.compileShader(s); return s; }; prog = gl.createProgram(); gl.attachShader(prog, make(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(prog)); return false; }
    gl.useProgram(prog); const pts = [], tri = []; for (let j = 0; j <= DOWN; j++) for (let i = 0; i <= ACROSS; i++) pts.push(i / ACROSS, j / DOWN); for (let j = 0; j < DOWN; j++) for (let i = 0; i < ACROSS; i++) { const a = j * (ACROSS + 1) + i, b = a + ACROSS + 1; tri.push(a, b, a + 1, a + 1, b, b + 1); } count = tri.length;
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW);
    at = gl.getAttribLocation(prog, 'at'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); waveBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, waveBuf); gl.bufferData(gl.ARRAY_BUFFER, out, gl.DYNAMIC_DRAW); const wave = gl.getAttribLocation(prog, 'wave'); gl.enableVertexAttribArray(wave); gl.vertexAttribPointer(wave, 4, gl.FLOAT, false, 0, 0); for (const n of ['T', 'pad', 'ratio', 'deep']) u[n] = gl.getUniformLocation(prog, n);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    fresh = true; return true;
  }
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w) return;
    if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); fresh = true; }
    if (!gl && !setup()) { gl = null; if (fresh) { paint(); const c = canvas.getContext('2d'); if (c) c.drawImage(flat, 0, canvas.height * PAD[1]); fresh = false; } return; }      // no 3D on this device: a still flag
    if (gl.isContextLost()) return;
    if (fresh) { fresh = false; paint(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat); }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(u.T, clock); gl.uniform2f(u.pad, PAD[0], PAD[1]); gl.uniform1f(u.ratio, W / H); gl.uniform1f(u.deep, .16); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  const frame = now => { raf = 0; if (!seen) return; const gust = .82 + .22 * Math.sin(now / 2900) + .1 * Math.sin(now / 1130); clock += Math.min(50, now - (last || now)) / 1000 * gust; const dt = Math.min(50, now - (last || now)) / 1000; last = now; if (moving) { air(dt); if (gl) gl.bufferSubData(gl.ARRAY_BUFFER, 0, out); } draw(); if (!calm.matches && gl) raf = requestAnimationFrame(frame); };
  const wake = () => { last = 0; if (!raf) raf = requestAnimationFrame(frame); }, renew = () => { fresh = true; wake(); };
  /* Every tap sends a puff, however fast they come. Sliding with the button or finger down sends small ones along the way. Page scrolling still works. */
  const drop = (e, hard) => { if (calm.matches || !gl) return; const b = canvas.getBoundingClientRect(), x = (e.clientX - b.left) / b.width / (1 - PAD[0]), y = ((e.clientY - b.top) / b.height - PAD[1]) / (1 - 2 * PAD[1]); if (drops.length >= MOST) drops.shift();
    drops.push({ x: Math.round(Math.min(1, Math.max(0, x)) * ACROSS), y: Math.round(Math.min(1, Math.max(0, y)) * DOWN), t: 0, hard }); lastDrop = performance.now(); if (!moving) { moving = true; spare = 0; } if (!raf) wake(); };
  canvas.addEventListener('pointerdown', e => { if (e.button === 0) drop(e, 1); }); canvas.addEventListener('pointermove', e => { if (e.buttons & 1 && performance.now() - lastDrop > 110) drop(e, .45); });
  seal.onload = renew; seal.src = 'assets/florida-seal.webp'; addEventListener('themechange', renew); addEventListener('resize', wake, { passive: true });
  canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { gl = null; wake(); });
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }, { rootMargin: '80px' }).observe(canvas);
}
