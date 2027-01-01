/* Licht auf dem Wasser von Miami. Zwei Lagen einer selbst berechneten, nahtlosen Normal-Map wandern gegeneinander, eine Roughness-Map
   macht Windstreifen und glatte Stellen. Ein kleiner WebGL-Shader rechnet daraus Glitzer und Himmelsschein, halb so fein wie das Bild.
   Gezeichnet wird nur über den Bodenkacheln, also unter Booten, Brücken und Figuren. Eine Maske je Kachel sagt, wo Wasser ist.
   Ohne WebGL, bei weniger Bewegung oder wenn es ruckelt, bleibt alles wie gemalt. */
window.WasserKarten = (() => { const TAU = Math.PI * 2;
  /* ---------- Die beiden Karten: 256 mal 256 Punkte, an allen Rändern nahtlos, weil jede Welle ganzzahlig oft hineinpasst ---------- */
  const zufall = s => () => (s = s * 16807 % 2147483647) / 2147483647;
  function welle(n, L) { // L: [kx, ky, Höhe, Versatz]. Summe aus Sinuswellen samt Steigung, mit Tabelle statt Math.sin
    const T = new Float32Array(n), h = new Float32Array(n * n), u = new Float32Array(n * n), v = new Float32Array(n * n); for (let i = 0; i < n; i++) T[i] = Math.sin(i / n * TAU); const q = n - 1;
    for (const [kx, ky, a, f] of L) for (let y = 0, i = 0; y < n; y++) { let w = ky * y + f; for (let x = 0; x < n; x++, i++, w += kx) { const s = T[w & q], c = T[w + n / 4 & q] * a; h[i] += s * a; u[i] += c * kx; v[i] += c * ky; } }
    return { h, u, v };
  }
  let N_ = null, R_ = null; const normalMap = () => N_ || (N_ = normalBau()), roughMap = () => R_ || (R_ = roughBau());
  function normalBau() {
    const n = 256, r = zufall(77), L = []; for (let i = 0; i < 46; i++) { const k = 2 + 15 * r() ** 1.3, w = 1.5708 + (r() - .5) * 1.5 + (i % 6 ? 0 : 1.3), kx = Math.round(Math.cos(w) * k), ky = Math.round(Math.sin(w) * k); if (kx || ky) L.push([kx, ky, 1 / Math.hypot(kx, ky) ** 1.3, r() * n | 0]); }
    const { h, u, v } = welle(n, L), b = new Uint8Array(n * n * 4); let hm = 0, um = 0; for (let i = 0; i < h.length; i++) { hm += h[i] * h[i]; um += u[i] * u[i] + v[i] * v[i]; } hm = Math.sqrt(hm / h.length) * 2.6; um = Math.sqrt(um / h.length) * 2.4;
    for (let i = 0; i < h.length; i++) { b[i * 4] = 127.5 + 127.5 * Math.max(-1, Math.min(1, u[i] / um)); b[i * 4 + 1] = 127.5 + 127.5 * Math.max(-1, Math.min(1, v[i] / um)); b[i * 4 + 2] = 127.5 + 127.5 * Math.max(-1, Math.min(1, h[i] / hm)); b[i * 4 + 3] = 255; } return [n, b];
  }
  function roughBau() { // lange Windstreifen in einer Richtung, dazwischen glatte Flecken
    const n = 128, r = zufall(4711), L = []; for (let i = 0; i < 26; i++) { const kx = Math.round((r() - .5) * 5), ky = Math.round((r() - .5) * 15); if (kx || ky) L.push([kx, ky, 1 / Math.hypot(kx * 2, ky) ** .9, r() * n | 0]); } const { h } = welle(n, L); let m = 0; for (const x of h) m += x * x; m = Math.sqrt(m / h.length) * 2; const b = new Uint8Array(n * n); for (let i = 0; i < b.length; i++) b[i] = 127.5 + 127.5 * Math.max(-1, Math.min(1, h[i] / m)); return [n, b];
  }
  // Sand von oben: 512 mal 512 Punkte, nahtlos. Flache Mulden, Windrippeln dazwischen und Körner, beleuchtet aus derselben Richtung wie das Wasser
  let S_ = null; const sand = () => { if (S_) return S_; const n = 512, [m, N] = normalMap(), h = new Float32Array(n * n), r = zufall(1231), k = document.createElement('canvas'); k.width = k.height = n; const g = k.getContext('2d'), I = g.createImageData(n, n), d = I.data, H = (x, y) => N[((y & 255) * m + (x & 255)) * 4 + 2] / 127.5 - 1, W = (x, y) => { const a = x / 2, i = Math.floor(a), b = y / 2, j = Math.floor(b), u = a - i, v = b - j; return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; }; for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const gr = W(x, y), kl = H(y + 40, x), rip = Math.max(0, Math.min(1, .25 - gr * 1.3)); h[i] = gr * 5 + kl * 1.1 * (1 - rip) + Math.sin((y * 17 + x * 5) / n * TAU + gr * 4.5) * .85 * rip; }
    const q = n - 1; for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i++) { const u = h[y * n + (x + 1 & q)] - h[y * n + (x - 1 & q)], v = h[(y + 1 & q) * n + x] - h[(y - 1 & q) * n + x], l = Math.max(-1, Math.min(1, (u * .34 + v * .62) * 1.15)), z = r(), e = l * (l > 0 ? 1 : 1) + (z - .5) * .22 + (z > .988 ? -.7 : 0), o = i * 4; for (let j = 0; j < 3; j++) { const a = [251, 230, 180][j], b = e > 0 ? [255, 247, 218][j] : [214, 172, 112][j]; d[o + j] = a + (b - a) * Math.min(1, Math.abs(e) * (e > 0 ? .8 : .62)); } d[o + 3] = 255; } g.putImageData(I, 0, 0); return S_ = k; };
  return { normalMap, roughMap, sand };
})();
window.MiamiWasser = function (U) {
  const FACH = 84, RAND = 3, REIHE = 8, KA = U.KA, TAU = Math.PI * 2, eng = t => Math.max(0, Math.min(1, t)), weich = (a, b, t) => { t = eng((t - a) / (b - a)); return t * t * (3 - 2 * t); };
  let gl = null, cv = null, kaputt = U.klar, P = null, O = {}, puffer = null, D = new Float32Array(REIHE * REIHE * 6 * 6);
  const { normalMap, roughMap } = window.WasserKarten;
  /* ---------- Shader ---------- */
  const VS = `attribute vec4 a;attribute vec2 b;uniform vec2 g;uniform vec4 m1,m2,m3,mr,ms;uniform vec2 o1,o2,o3,oR,oS;varying vec2 u1,u2,u3,uR,uS,mk;varying vec2 f;
vec2 M(vec4 m,vec2 p){return vec2(m.x*p.x+m.y*p.y,m.z*p.x+m.w*p.y);}
void main(){vec2 p=a.xy;mk=a.zw;f=b;u1=M(m1,p)+o1;u2=M(m2,p)+o2;u3=M(m3,p)+o3;uR=M(mr,p)+oR;uS=M(ms,p)+oS;gl_Position=vec4(p*g,0.,1.);}`;
  const FS = `precision highp float;uniform sampler2D N,R,K;uniform vec4 m1,m2,m3;uniform vec3 sonne,licht,tief;uniform vec3 kraft;varying vec2 u1,u2,u3,uR,uS,mk;varying vec2 f;
vec3 T(vec2 u,vec4 m){vec3 n=texture2D(N,u).xyz*2.-1.;vec2 d=normalize(m.xy);return vec3(d.x*n.x-d.y*n.y,d.y*n.x+d.x*n.y,n.z);}
void main(){vec2 k=texture2D(K,mk).ra;float w=k.x*f.x;if(w<.01){gl_FragColor=vec4(0.);return;}
float ufer=smoothstep(.52,.98,k.y);float r=texture2D(R,uR).r*.6+texture2D(R,uS).r*.4;r=smoothstep(.25,.75,r);
float rau=mix(.16,.34+.5*r,ufer)+.16*f.y;
vec2 bieg=(texture2D(N,uS*1.7).xy-.5)*.27;vec3 a=T(u1+bieg,m1),b=T(u2-bieg.yx*1.2,m2),c=T(u3,m3);float gross=texture2D(N,uR*1.3+bieg*.1).z-.5;r=clamp(r+gross*.55*ufer,0.,1.);
vec2 s=(a.xy*.62+b.xy*.62+c.xy*.3)*(.1+.62*rau);
vec3 n=normalize(vec3(-s,1.));vec3 h=normalize(sonne+vec3(0.,0.,1.));
float al=mix(.13,.27,rau);al*=al;float q=dot(n,h);float d=q*q*(al-1.)+1.;float gl=al/(d*d)*al;
float glanz=smoothstep(.4,.92,gl)*mix(.25,1.,r);
float hang=dot(-s,sonne.xy);float hell=smoothstep(.04,.34,hang),dunk=smoothstep(.03,.32,-hang);
float netz=1.-smoothstep(.0,.16,abs(a.z-b.z+c.z*.35));netz*=netz*(1.-.9*ufer)*smoothstep(.3,.5,k.y);
float A=glanz*kraft.x+hell*kraft.y+netz*kraft.y*1.3;A=min(A,.9);float B=clamp(dunk*.8+r*.35*ufer+gross*.5*ufer,0.,1.)*kraft.z;
gl_FragColor=vec4(licht*A+tief*B*(1.-A),A+B*(1.-A))*w;}`;
  /* ---------- Wogen und Brandung: jede Welle ist ein kleiner Wasserberg. Vorne steil und durchscheinend, hinten flach, oben reißt Schaum auf und bleibt als Schleier zurück ---------- */
  const VW = `attribute vec4 a,b;uniform vec2 g;uniform vec4 m1,m2;uniform vec2 o1,o2;varying vec2 u1,u2,k;varying vec4 e;
vec2 M(vec4 m,vec2 p){return vec2(m.x*p.x+m.y*p.y,m.z*p.x+m.w*p.y);}
void main(){k=a.zw;e=b;u1=M(m1,a.xy)+o1;u2=M(m2,a.xy)+o2;gl_Position=vec4(a.xy*g,0.,1.);}`;
  const FW = `precision highp float;uniform sampler2D N;uniform vec4 m1,m2;uniform vec3 sonne,licht,tief,klarw,weiss;uniform float an;varying vec2 u1,u2,k;varying vec4 e;
vec3 T(vec2 u,vec4 m){vec3 n=texture2D(N,u).xyz*2.-1.;vec2 d=normalize(m.xy);return vec3(d.x*n.x-d.y*n.y,d.y*n.x+d.x*n.y,n.z);}
void ueber(inout vec4 c,vec3 f,float a){a=clamp(a,0.,1.);c=vec4(f*a,a)+c*(1.-a);}
void main(){float q=k.y/e.x,rand=1.-q*q;if(rand<=0.||e.y<.01){gl_FragColor=vec4(0.);return;}
float fern=e.x>90.?e.x-99.:0.,nass=1.-smoothstep(.45,.9,fern);
vec3 a=T(u1,m1),b=T(u2,m2);float z=a.z*.6+b.z*.4;
float s=k.x-(.35-.2*min(e.x,9.)*q*q)+z*.16;float H=e.y*smoothstep(0.,.7,rand);
float w=s<0.?1.15:.16,berg=exp(-s*s/w);float dH=-2.*s/w*berg*H;
vec2 st=e.zw*clamp(dH,-1.6,1.)*.55+(a.xy+b.xy)*.26;vec3 n=normalize(vec3(-st,1.)),h=normalize(sonne+vec3(0.,0.,1.));
float hang=dot(-st,sonne.xy);float d=dot(n,h);d=d*d*(.0036-1.)+1.;float gl=.0036/(d*d)*.06;
vec4 c=vec4(0.);
ueber(c,tief,(exp(-(s-.9)*(s-.9)/.16)*.3+(s<0.?berg*(1.-berg)*1.5:0.)*.42)*H*nass);
ueber(c,klarw,(s>0.?berg:exp(-s*s/.16))*H*.85*nass);
ueber(c,licht,smoothstep(.05,.6,hang)*berg*H*.42*nass);ueber(c,tief,smoothstep(.05,.7,-hang)*berg*H*.35*nass);
ueber(c,licht,smoothstep(.4,.95,gl)*min(1.,berg*H*2.)*.9);
float f1=texture2D(N,u1*2.3).z,f2=texture2D(N,u2*2.9+.37).z,f3=texture2D(N,u2*6.1-u1*.7).z;
float perl=1.-smoothstep(.0,.13,abs(f1-f2)),korn=f1*.5+f3*.5;
float riss=smoothstep(.28,.62,f2*.55+f3*.45);float kamm=exp(-(s-.06)*(s-.06)/(.008+.02*H+.04*fern))*H*mix(.45,1.,riss);float schl=s<.1?H*smoothstep(-.4-1.7*H,.0,s):0.;
float m=smoothstep(.3,.72,kamm*(.5+.9*korn));m=max(m,perl*schl*.62);m=max(m,smoothstep(.55,.8,schl*(.35+korn*.95))*.75);
ueber(c,weiss*(.9+.1*clamp(hang*3.,-1.,1.)),m*.94);
gl_FragColor=c*an;}`;
  const WOG = new Float32Array(900 * 48); let wn = 0, PW = null, OW = {}, pufW = null, gezeigt = -1, kraftW = 0;
  const ecke = (x, y, u, v, l, h, tx, ty) => { const o = wn * 8; WOG[o] = x - U.cam.x; WOG[o + 1] = y - U.cam.y; WOG[o + 2] = u; WOG[o + 3] = v; WOG[o + 4] = l; WOG[o + 5] = h; WOG[o + 6] = tx; WOG[o + 7] = ty; wn++; };
  const woge = (x, y, tx, ty, l, h) => { if (wn > 5380) return; for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) { const u = -2.9 + a * 5.1, v = (b * 2 - 1) * l; ecke(x + tx * u - ty * v, y + ty * u + tx * v, u, v, l, h, tx, ty); } };
  // ein Stück Brandung zwischen zwei Küstenpunkten. nx, ny zeigt aufs Meer, w ist der Abstand zur Küste, h die Kraft, br die Breite, p: 0 draußen, 1 am Strand
  const brandung = (A, B, p) => { if (wn > 5380) return; for (const [a, P] of [[0, A], [1, A], [0, B], [0, B], [1, A], [1, B]]) { const u = -1.7 + a * 2.9, [x, y, nx, ny, w, h, br = .62] = P, o = w - (u - .35) * br; ecke(x + nx * o, y + ny * o, u, 0, 99 + p, h, -nx, -ny); } };
  function wogen(g, stark) {
    wn = 0; U.wogen(woge, brandung); if (!wn) return; g.useProgram(PW); g.bindBuffer(g.ARRAY_BUFFER, pufW); g.bufferSubData(g.ARRAY_BUFFER, 0, WOG.subarray(0, wn * 8)); g.vertexAttribPointer(0, 4, g.FLOAT, false, 32, 0); g.vertexAttribPointer(1, 4, g.FLOAT, false, 32, 16); g.uniform2f(OW.g, 2 * U.S / U.W, -2 * U.S / U.H); g.uniform1f(OW.an, stark); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.drawArrays(g.TRIANGLES, 0, wn); g.disable(g.BLEND);
  }
  const LAGE = (weite, w) => { const c = Math.cos(w) / weite, s = Math.sin(w) / weite; return [c, s, -s, c]; }, M = { m1: LAGE(8.3, .27), m2: LAGE(5.3, -.41), m3: LAGE(29.7, .12), mr: LAGE(83, .42), ms: LAGE(37.3, -.23) }, ZUG = { m1: [.021, .008], m2: [.026, -.014], m3: [.0045, .003], mr: [.0012, .0004], ms: [-.0016, .0011] };
  function start() {
    if (gl || kaputt) return !kaputt; try {
      if (!cv) { cv = document.createElement('canvas'); cv.width = cv.height = 16; const k = cv; k.addEventListener('webglcontextlost', e => { e.preventDefault(); if (cv !== k) return; gl = null; FAECHER.clear(); kaputt = true; }); k.addEventListener('webglcontextrestored', () => { if (cv === k) kaputt = false; }); }
      const g = cv.getContext('webgl', { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, powerPreference: 'low-power' }); if (!g || g.isContextLost()) { kaputt = true; return false; } const S = (t, q) => { const s = g.createShader(t); g.shaderSource(s, q); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s) || 'Shader'); return s; };
      const bau = (v, f) => { const q = g.createProgram(); g.attachShader(q, S(g.VERTEX_SHADER, v)); g.attachShader(q, S(g.FRAGMENT_SHADER, f)); g.bindAttribLocation(q, 0, 'a'); g.bindAttribLocation(q, 1, 'b'); g.linkProgram(q); if (!g.getProgramParameter(q, g.LINK_STATUS)) throw Error('Shader'); return q; }; PW = bau(VW, FW); g.useProgram(PW); OW = {}; for (const k of 'g m1 m2 o1 o2 N sonne licht tief klarw weiss an'.split(' ')) OW[k] = g.getUniformLocation(PW, k); g.uniform1i(OW.N, 0); g.uniform4fv(OW.m1, M.m1); g.uniform4fv(OW.m2, M.m2); pufW = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, pufW); g.bufferData(g.ARRAY_BUFFER, WOG.byteLength, g.DYNAMIC_DRAW); P = bau(VS, FS); g.useProgram(P); O = {}; for (const k of 'g m1 m2 m3 mr ms o1 o2 o3 oR oS N R K sonne licht tief kraft'.split(' ')) O[k] = g.getUniformLocation(P, k);
      const bild = (e, n, f, d, mip, rep) => { g.activeTexture(g.TEXTURE0 + e); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, f, n, n, 0, f, g.UNSIGNED_BYTE, d); if (mip) g.generateMipmap(g.TEXTURE_2D); for (const [a, b] of [[g.TEXTURE_MIN_FILTER, mip ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, rep], [g.TEXTURE_WRAP_T, rep]]) g.texParameteri(g.TEXTURE_2D, a, b); };
      g.pixelStorei(g.UNPACK_ALIGNMENT, 1); bild(0, ...(([n, b]) => [n, g.RGBA, b])(KARTEN.n || (KARTEN.n = normalMap())), true, g.REPEAT); bild(1, ...(([n, b]) => [n, g.LUMINANCE, b])(KARTEN.r || (KARTEN.r = roughMap())), true, g.REPEAT); bild(2, FACH * REIHE, g.LUMINANCE_ALPHA, null, false, g.CLAMP_TO_EDGE);
      g.uniform1i(O.N, 0); g.uniform1i(O.R, 1); g.uniform1i(O.K, 2); for (const k in M) g.uniform4fv(O[k], M[k]); puffer = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, puffer); g.bufferData(g.ARRAY_BUFFER, D.byteLength, g.DYNAMIC_DRAW); g.enableVertexAttribArray(0); g.enableVertexAttribArray(1); g.disable(g.BLEND); gl = g; FAECHER.clear(); frei = Array.from({ length: REIHE * REIHE - 1 }, (_, i) => i + 1); g.activeTexture(g.TEXTURE2); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, FACH, FACH, g.LUMINANCE_ALPHA, g.UNSIGNED_BYTE, new Uint8Array(FACH * FACH * 2).fill(255));
    } catch (e) { window.MERK && MERK('Wasserlicht', e); kaputt = true; gl = null; } return !kaputt;
  }
  /* ---------- Maske: Das Gelände wird noch einmal klein gemalt. Wasserfarben lassen stehen, alles andere radiert ---------- */
  const KARTEN = {}, FAECHER = new Map(); let frei = [], mc = null, ART = new Map(); const NASS = new Set(['#26add4', '#8fe3f2', '#46aeea', '#58b0a4', '#4fb0b0']), FLUSS = new WeakSet();
  const art = f => { if (typeof f !== 'string') return FLUSS.has(f) ? 1 : 2; let a = ART.get(f); if (a) return a; if (NASS.has(f)) a = 1; else { const m = /^rgba\((\d+), (\d+), (\d+), ([\d.]+)\)/.exec(f); a = m && +m[4] < .75 && +m[2] > 110 && +m[3] > +m[1] + 25 && +m[2] > +m[1] + 25 ? 3 : 2; } ART.set(f, a); return a; }; // 1 Wasser, 2 Land, 3 durchsichtiges Blau
  function stift() {
    if (mc) return mc; const k = document.createElement('canvas'); k.width = k.height = MASS; mc = k.getContext('2d', { willReadFrequently: true }); const Q = CanvasRenderingContext2D.prototype; // liegt im Hauptspeicher, das Lesen hält die Grafik nicht auf
    for (const [n, w] of [['fill', 'fillStyle'], ['fillRect', 'fillStyle'], ['stroke', 'strokeStyle'], ['strokeRect', 'strokeStyle'], ['drawImage', null], ['fillText', 'x'], ['strokeText', 'x']]) mc[n] = function (...a) { if (w === 'x') return; const b = w ? art(this[w]) : 2; if (b === 3) return; this.globalCompositeOperation = b === 1 ? 'source-over' : 'destination-out'; Q[n].apply(this, a); };
    mc.createLinearGradient = function (...a) { const g = Q.createLinearGradient.apply(this, a), s = g.addColorStop; g.addColorStop = function (o, f) { if (NASS.has(f)) FLUSS.add(g); return s.call(g, o, f); }; return g; }; return mc;
  }
  const JE = (FACH - 2) / KA, SAUM = Math.round(RAND * JE), MASS = FACH + 2 * SAUM; let fern1 = null, fern2 = null; // Punkte je Feld, Überstand für das weiche Ufer
  function maske(i, j) {
    const m = stift(), n = MASS; m.setTransform(1, 0, 0, 1, 0, 0); m.globalAlpha = 1; m.globalCompositeOperation = 'source-over'; U.male(m, (i + .5) * KA, (j + .5) * KA, n, JE); const d = m.getImageData(0, 0, n, n).data; fern1 = fern1 || new Float32Array(n * n >> 2); fern2 = fern2 || new Float32Array(n * n >> 2);
    const N = n >> 1, R = 2, b = new Uint8Array(FACH * FACH * 2); let da = false; fern1.fill(0); for (let y = 0, k = 3; y < n; y++) for (let x = 0; x < n; x++, k += 4) { const v = d[k]; if (v) { if (v > 20) da = true; fern1[(y >> 1) * N + (x >> 1)] += v / 4; } } if (!da) return null;
    for (let t = 0; t < 2; t++) for (const [A, B, sx, sy] of [[fern1, fern2, 1, N], [fern2, fern1, N, 1]]) for (let y = 0; y < N; y++) { let s = 0; const o = y * sy; for (let x = -R; x <= R; x++) s += A[o + Math.max(0, x) * sx]; for (let x = 0; x < N; x++) { B[o + x * sx] = s / (2 * R + 1); s += A[o + Math.min(N - 1, x + R + 1) * sx] - A[o + Math.max(0, x - R) * sx]; } } // zweimal weichgezeichnet, halb so fein: wie weit ist das Ufer weg?
    for (let y = 0, k = 0; y < FACH; y++) for (let x = 0; x < FACH; x++, k += 2) { const X = x + SAUM, Y = y + SAUM, o = (Y >> 1) * N + (X >> 1), a = X & 1 ? 1 : -1, e = Y & 1 ? N : -N; b[k] = d[(Y * n + X) * 4 + 3]; b[k + 1] = (fern1[o] * 9 + fern1[o + a] * 3 + fern1[o + e] * 3 + fern1[o + a + e]) / 16; } return b;
  }
  let gebaut = -1; function fach(i, j, baue) { // höchstens eine Maske je Bild
    if (U.offen(i, j)) return MEER; const k = i + ',' + j; let f = FAECHER.get(k); if (f) { f.zuletzt = U.zeit; return f; } if (!baue || gebaut === U.zeit) return null; gebaut = U.zeit; const b = maske(i, j); let p = -1;
    if (b) { if (!frei.length) { let alt = null; for (const [q, g] of FAECHER) if (g.p >= 0 && (!alt || g.zuletzt < alt[1].zuletzt)) alt = [q, g]; if (alt[1].zuletzt === U.zeit) return null; FAECHER.delete(alt[0]); frei.push(alt[1].p); } p = frei.pop(); gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, p % REIHE * FACH, (p / REIHE | 0) * FACH, FACH, FACH, gl.LUMINANCE_ALPHA, gl.UNSIGNED_BYTE, b); }
    if (FAECHER.size > 400) for (const [q, g] of FAECHER) if (g.p < 0) FAECHER.delete(q); FAECHER.set(k, f = { p, ab: U.zeit, zuletzt: U.zeit }); return f;
  }
  const MEER = { p: 0, ab: -1e9, zuletzt: 0 }, MESS = [0, 0]; /* offenes Meer teilt sich Fach 0 */ const ALT = [[0, 0], [0, 0]]; let bild_ = 0; function voraus(x0, x1, y0, y1, mx, my) { // in Fahrtrichtung schon die nächste Maske bauen, damit am Rand nichts aufblendet
    const a = ALT[Math.min(1, bild_)], vx = mx - a[0], vy = my - a[1]; a[0] = mx; a[1] = my; if (gebaut === U.zeit || Math.abs(vx) + Math.abs(vy) > 5) return; const i = vx > .01 ? x1 + 1 : vx < -.01 ? x0 - 1 : null, j = vy > .01 ? y1 + 1 : vy < -.01 ? y0 - 1 : null;
    if (i !== null) for (let b = y0; b <= y1; b++) if (!FAECHER.has(i + ',' + b) && !U.offen(i, b)) return void fach(i, b, true); if (j !== null) for (let b = x0; b <= x1; b++) if (!FAECHER.has(b + ',' + j) && !U.offen(b, j)) return void fach(b, j, true);
  }
  function vor() { if (kaputt) return; if (!KARTEN.n) KARTEN.n = normalMap(); else if (!KARTEN.r) KARTEN.r = roughMap(); else start(); } // schon im Anflug vorbereiten, jedes Mal ein Stück
  /* ---------- Ruckelt es? Dann wird das Licht gröber gerechnet, es bleibt aber an. Ganz aus geht es nur zur Probe, wenn auch die gröbste Stufe nicht reicht:
     Läuft es ohne Licht klar besser, bleibt es für heute aus, sonst kommt es wieder und bleibt. So geht es nie während der Fahrt ständig an und aus ---------- */
  const STUFEN = [.5, .34, .25], T = { an: false, uhr: 0, zeit: -1, n: 0, lahm: 0, mit: 0, da: 0, fest: null, fein: .5, probe: false, bleibt: false, malte: true };
  function takt() {
    if (T.zeit === U.zeit) return void bild_++; bild_ = 0; const t = performance.now(), d = t - T.uhr, malte = T.malte; T.uhr = t; T.zeit = U.zeit; T.malte = U.neu || gebaut === U.zeit; T.da = eng(T.da + (T.an ? 1 : -1) * Math.min(50, d) / 600); if (T.fest !== null) { T.an = T.fest; return; }
    if (d > 300 || malte) return; if (!T.an && !T.probe) { T.an = true; T.n = T.lahm = 0; return; } T.n++; if (d > 24) T.lahm++; if (T.n < 120) return; const q = T.lahm / T.n; T.n = T.lahm = 0; // Bilder, in denen Boden gemalt wurde, zählen nicht: daran ist das Licht nicht schuld
    if (T.probe) { T.probe = false; if (q < T.mit - .25) ende(); else { T.an = T.bleibt = true; } return; } if (q < .4) return; const s = STUFEN.indexOf(T.fein); if (s < STUFEN.length - 1) { T.fein = STUFEN[s + 1]; return; } if (!T.bleibt && q > .6) { T.mit = q; T.probe = true; T.an = false; }
  }
  function ende() { kaputt = true; T.an = false; T.da = 0; const g = gl; gl = null; FAECHER.clear(); const e = g && g.getExtension('WEBGL_lose_context'); if (e) { cv = null; e.loseContext(); } } // für heute genug, den Kontext zurückgeben
  const farbe = (a, b, c, n, ab) => a.map((x, i) => { const q = x + (c[i] - x) * n; return q + (b[i] - q) * ab; });
  function male(x0, x1, y0, y1, fertig) { // nach den Bodenkacheln, vor Brandung und Booten
    kraftW = 0; if (kaputt) return; const S = U.S, stark = eng((S - 12) / 5) * T.da; if (!(T.an || T.da > 0)) return takt(); if (!start()) return; let n = 0; MESS[0] = MESS[1] = 0; const mx = U.cam.x, my = U.cam.y, q = D, H = KA / 2;
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const f = fach(i, j, fertig); MESS[0]++; if (!f || f.p >= 0 && U.zeit - f.ab < 500) MESS[1]++; if (!f || f.p < 0 || n >= REIHE * REIHE) continue; const fx = i * KA - mx, fy = j * KA - my, u0 = (f.p % REIHE * FACH + 1) / (FACH * REIHE), v0 = ((f.p / REIHE | 0) * FACH + 1) / (FACH * REIHE), du = (FACH - 2) / (FACH * REIHE), a = stark * eng((U.zeit - f.ab) / 500); let o = n * 36; for (const [a_, b_] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]]) { const X = i * KA + a_ * KA, Y = j * KA + b_ * KA; q[o++] = fx + a_ * KA; q[o++] = fy + b_ * KA; q[o++] = u0 + a_ * du; q[o++] = v0 + b_ * du; q[o++] = a; q[o++] = Math.max(weich(50, 95, X), weich(430, 480, Y)); } n++; }
    if (fertig) voraus(x0, x1, y0, y1, mx, my); takt(); if (!n || stark <= 0) return; const W = U.W, Hh = U.H, d = T.fein * U.dicht, w = Math.max(8, Math.round(W * d)), h = Math.max(8, Math.round(Hh * d)), g = gl;
    if (cv.width < w || cv.height < h || cv.width > w * 2.2 || cv.height > h * 2.2) { cv.width = w; cv.height = h; } g.viewport(0, cv.height - h, w, h); const na = eng(U.nacht), ab = Math.sin(na * Math.PI), L_ = farbe([1, 1, .97], [1, .84, .7], [.66, .97, 1], na, ab * .8), T_ = farbe([.03, .42, .68], [.38, .25, .6], [.05, .16, .5], na, ab * .6), t = U.zeit / 1000, vers = k => { const m = M[k], z = ZUG[k], a = m[0] * mx + m[1] * my - z[0] * t, b = m[2] * mx + m[3] * my - z[1] * t; return [a - Math.floor(a), b - Math.floor(b)]; };
    g.useProgram(PW); g.uniform2fv(OW.o1, vers('m1')); g.uniform2fv(OW.o2, vers('m2')); g.uniform3f(OW.sonne, -.34, -.62, .71); g.uniform3fv(OW.licht, L_); g.uniform3fv(OW.tief, T_); g.uniform3fv(OW.klarw, farbe([.42, .87, .93], [.72, .66, .84], [.2, .48, .78], na, ab * .6)); g.uniform3fv(OW.weiss, farbe([1, 1, 1], [1, .9, .86], [.74, .85, .97], na, ab * .7));
    g.useProgram(P); g.bindBuffer(g.ARRAY_BUFFER, puffer); g.vertexAttribPointer(0, 4, g.FLOAT, false, 24, 0); g.vertexAttribPointer(1, 2, g.FLOAT, false, 24, 16); g.bufferSubData(g.ARRAY_BUFFER, 0, q.subarray(0, n * 36)); g.uniform2f(O.g, 2 * S / W, -2 * S / Hh);
    for (const [o, k] of [['o1', 'm1'], ['o2', 'm2'], ['o3', 'm3'], ['oR', 'mr'], ['oS', 'ms']]) g.uniform2fv(O[o], vers(k)); g.uniform3f(O.sonne, -.34, -.62, .71); g.uniform3fv(O.licht, L_); g.uniform3fv(O.tief, T_); g.uniform3f(O.kraft, .85 + .1 * na, .3 - .06 * na, .34 - .12 * na);
    g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, n * 6); wogen(g, stark); if (!gl) return; gezeigt = U.zeit; kraftW = stark; U.c.drawImage(cv, 0, 0, w, h, 0, 0, W, Hh);
  }
  return { offen: U.offen, mass: () => [...MESS], male, vor, T, FACH, KA, get stark() { return gezeigt === U.zeit ? kraftW : 0; }, // so viel vom Licht ist gerade zu sehen; die gemalten Wellen nehmen den Rest
     get geht() { return !kaputt; }, get faecher() { return FAECHER; }, maske, karten: () => ({ n: normalMap(), r: roughMap() }), get cv() { return cv; }, get gl() { return gl; } };
};
