// The Florida flag under the owners, as real cloth: held at the left, rippling toward the loose end. Black and white, following light and dark mode.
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
const VERT = `precision highp float;attribute vec2 at;uniform float T,ratio;uniform vec2 pad;varying vec2 uv;varying vec3 bend;varying float fold;${HEIGHT}
void main(){uv=at;float z=cloth(at),free=smoothstep(0.,.6,at.x);vec2 h=vec2(.004,.007);
  float dx=(cloth(at+vec2(h.x,0.))-cloth(at-vec2(h.x,0.)))/(2.*h.x),dy=(cloth(at+vec2(0.,h.y))-cloth(at-vec2(0.,h.y)))/(2.*h.y);bend=vec3(-dx*.080,dy*.080*ratio,1.);fold=z;
  float x=at.x*(1.-pad.x)+z*.010*free+.011*sin(at.y*5.-T*3.1)*free*free,y=at.y+z*.052+.012*free*sin(T*1.1+at.x*3.);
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
  const calm = matchMedia('(prefers-reduced-motion:reduce)'), flat = document.createElement('canvas'), seal = new Image(), ACROSS = 180, DOWN = 80, PAD = [.03, .085];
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
    at = gl.getAttribLocation(prog, 'at'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); for (const n of ['T', 'pad', 'ratio', 'deep']) u[n] = gl.getUniformLocation(prog, n);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    fresh = true; return true;
  }
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight, d = Math.min(w < 500 ? 3 : 2, devicePixelRatio || 1); if (!w) return;
    if (w !== W || h !== H || d !== D) { W = w; H = h; D = d; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); fresh = true; }
    if (!gl && !setup()) { gl = null; if (fresh) { paint(); const c = canvas.getContext('2d'); if (c) c.drawImage(flat, 0, canvas.height * PAD[1]); fresh = false; } return; }      // no 3D on this device: a still flag
    if (gl.isContextLost()) return;
    if (fresh) { fresh = false; paint(); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, flat); }
    gl.viewport(0, 0, canvas.width, canvas.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(u.T, clock); gl.uniform2f(u.pad, PAD[0], PAD[1]); gl.uniform1f(u.ratio, W / H); gl.uniform1f(u.deep, .16); gl.drawElements(gl.TRIANGLES, count, gl.UNSIGNED_SHORT, 0);
  }
  const frame = now => { raf = 0; if (!seen) return; const gust = .82 + .22 * Math.sin(now / 2900) + .1 * Math.sin(now / 1130); clock += Math.min(50, now - (last || now)) / 1000 * gust; last = now; draw(); if (!calm.matches && gl) raf = requestAnimationFrame(frame); };
  const wake = () => { last = 0; if (!raf) raf = requestAnimationFrame(frame); }, renew = () => { fresh = true; wake(); };
  seal.onload = renew; seal.src = 'assets/florida-seal.webp'; addEventListener('themechange', renew); addEventListener('resize', wake, { passive: true });
  canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { gl = null; wake(); });
  new IntersectionObserver(e => { seen = e[e.length - 1].isIntersecting; if (seen) wake(); }, { rootMargin: '80px' }).observe(canvas);
}
