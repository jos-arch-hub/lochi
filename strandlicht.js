/* Meer und Sand mit Licht, für Spiele mit Blick über den Strand. Für jeden Bildpunkt wird ausgerechnet, wo der Blick den Boden trifft:
   Draußen liegt Wasser mit Wellen, Himmelsspiegelung und Sonnenglitzer, dann kommt der auslaufende Saum mit Schaum, der nasse Sand und der trockene mit Rippeln,
   Kuhlen und Körnern. Maße in Metern, die Wasserkante liegt bei z = 0. Ohne WebGL oder wenn es ruckelt, sagt male() falsch und das Spiel malt wie früher. */
window.StrandLicht = function (klar) {
  const VS = 'attribute vec2 a;uniform vec2 g;varying vec2 p;void main(){p=vec2((a.x*.5+.5)*g.x,(.5-a.y*.5)*g.y);gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;varying vec2 p;uniform sampler2D N,R;uniform vec4 cam;uniform vec4 blick;uniform float t,hoch,dicht,flut,nassbis;uniform vec3 sonne,sof,h0,h1,h2,w0,w1,w2,s0,s1,s2;
float zuf(vec2 q){q=fract(q*vec2(.1031,.1030));q+=dot(q,q.yx+33.33);return fract((q.x+q.y)*q.x*17.);}
vec3 T(vec2 u){return texture2D(N,u).xyz*2.-1.;}
vec3 himmel(float y){y=clamp(y,0.,1.);return y<.3?mix(h2,h1,y/.3):mix(h1,h0,(y-.3)/.7);}
void main(){
float tx=(p.x-blick.x)/blick.z,ty=max(p.y-blick.y,.15)/blick.z,w=cam.y/ty;vec3 D=vec3(blick.w*tx+cam.w,-ty,blick.w-cam.w*tx);
vec2 q=cam.xz+w*D.xz;vec3 V=-normalize(D);float fern=clamp(w/70.,0.,1.),fein=1./(1.+w*.07),pix=w*dicht/blick.z;
vec3 gr=T(q/vec2(31.,23.)+t*vec2(.004,.002)),kl=T(q/7.3-t*vec2(.012,.02));
float lauf=.18+.62*sin(t*.8+gr.z*1.3)+gr.z*.5+kl.z*.16-flut;
float tief_=q.y-lauf;vec3 f;
if(tief_>0.){
 // Wasser: zwei Lagen kleine Wellen, dazu lange Dünung, die zum Strand läuft
 vec3 a=T(q/5.1+vec2(.021,-.045)*t),b=T(vec2(q.y,-q.x)/3.4+vec2(-.04,.018)*t),c=T(q/17.+vec2(-.006,-.018)*t);
 vec3 e=T(q/1.37+vec2(.05,-.09)*t);a.xy+=e.xy*.55*clamp(1.4-w*.12,0.,1.);float ruh=smoothstep(0.,3.5,tief_);vec2 st=(a.xy*.34+vec2(-b.y,b.x)*.26+c.xy*.3)*hoch*mix(.25,1.,ruh)*mix(.55,1.,fein);
 float ph=q.y*1.05+t*1.05+gr.z*2.2+kl.z*.5,dun=sin(ph)*.5+.5;st.y+=cos(ph)*.16*ruh*fein*hoch;
 vec3 n=normalize(vec3(-st.x,1.,-st.y));float F=.03+.62*pow(1.-max(dot(n,V),0.),4.);vec3 r=reflect(-V,n);r.y=abs(r.y);
 float d=clamp(tief_/26.,0.,1.);vec3 grund=mix(w2,w1,smoothstep(0.,.3,d));grund=mix(grund,w0,smoothstep(.25,1.,d));
 grund=mix(mix(s1,w2,.25)*.97,grund,smoothstep(0.,2.6,tief_));
 grund=mix(grund,w0*.82,clamp(-st.y*1.1+.02,0.,.5)*smoothstep(1.5,7.,tief_));grund=mix(grund,w2,clamp(st.y*1.5*dun,0.,.55)*(1.-fern));
 float netz=1.-smoothstep(0.,.16,abs(a.z-b.z+c.z*.3));grund+=netz*.16*smoothstep(.1,1.,tief_)*(1.-smoothstep(3.,9.,tief_))*fein*sof;
 f=mix(grund,himmel(r.y*.9),F);
 float g=max(dot(r,sonne),0.);f+=sof*(pow(g,mix(420.,110.,fern))*1.5+pow(g,26.)*.13);
 // Schaum: der Saum am Ufer und flache Linien, die hereinrollen, mit Löchern wie Spitze
 float f1=T(q/1.9+vec2(.01,.05)*t).z,f2=T(vec2(q.y,q.x)/2.6-vec2(.06,.0)*t).z,f3=T(q/.83+vec2(0.,.07)*t).z;float spitze=1.-smoothstep(.0,.3,abs(f1-f2)+f3*.08);
 float nah=mix(1.,.5,fern),saum=(1.-smoothstep(.02,.16+.1*f1,tief_))*.95+spitze*(1.-smoothstep(.1,1.9+gr.z,tief_))*.75;
 float u=fract((q.y+gr.z*2.4+kl.z*.7+T(q/2.9).z*.35)/7.3+t*.115),li=smoothstep(.0,.05,u)*(1.-smoothstep(.05,.34,u))*smoothstep(-.25,.35,gr.z+f1*.4)*(1.-smoothstep(9.,19.,tief_))*smoothstep(.6,2.4,tief_);
 saum+=li*mix(spitze,1.,smoothstep(.16,.02,u))*.85;float kopf=smoothstep(.62,.95,c.z*.6+a.z*.5)*smoothstep(12.,30.,tief_)*(hoch-.72)*.8;saum+=kopf;
 f=mix(f,mix(vec3(1.),h2,.22),clamp(saum,0.,1.)*nah);
 f=mix(f,mix(w0,h2,.3),smoothstep(.55,1.,fern)*.55);
}else{
 // Sand: je weiter oben, desto heller. Rippeln vom Wind, zertretene Kuhlen, einzelne Körner
 float o=-q.y;vec3 k1=T(mat2(.83,.56,-.56,.83)*q/9.3),k2=T(mat2(.31,.95,-.95,.31)*q/4.1+.3),k3=T(mat2(.71,-.7,.7,.71)*q/1.7);
 float nass_=1.-smoothstep(.0,1.,(o-.35-kl.z*.14)/.75);nass_=max(nass_,(1.-smoothstep(-.35,.25,o-nassbis-gr.z*.5-kl.z*.25))*step(.05,nassbis)*.85);nass_=max(nass_,(1.-smoothstep(.0,.5,-tief_))*.9);
 f=mix(s0,s1,smoothstep(.2,2.1,o+gr.z*.5));f=mix(f,s2,smoothstep(2.,11.,o+gr.z*1.5+k1.z*.8));
 float trock=1.-nass_,rz=q.y*13.+q.x*3.2+k1.z*3.6+gr.z*6.,rip=smoothstep(.1,.75,gr.x*.6+k1.z*.5+.35)*trock*clamp(1.5-w*.07,0.,1.);
 float mulde=smoothstep(.05,.6,k1.z+k2.z*.5);vec2 st=(gr.xy*.1+k1.xy*.1+k2.xy*(.03+.11*mulde)*clamp(1.5-w*.04,.15,1.)+k3.xy*.07*mulde*clamp(1.2-w*.07,0.,1.))*mix(.15,1.,trock);st+=vec2(.24,.97)*(cos(rz)+.35*cos(rz*2.+1.))*.085*rip*(1.-mulde);
 vec3 n=normalize(vec3(-st.x,1.,-st.y));vec3 L=normalize(vec3(sonne.x,max(sonne.y,.42),sonne.z));
 float li=dot(n,L)/L.y-1.;f=mix(f,f*mix(vec3(.8,.66,.62),s0,.25),clamp(-li*1.5,0.,.75)*mix(.5,1.,trock));f=mix(f,min(s2*1.06,vec3(1.)),clamp(li*1.3,0.,.7));
 f*=1.+(k2.z*.035+gr.z*.03)*trock;
 float kr=clamp(.028/pix,0.,1.)*trock;vec2 ko=floor(q/.022);float z=zuf(ko);f*=1.+(z-.5)*.11*kr;f=mix(f,s0*.72,step(.975,z)*kr*.6);f+=step(.9965,zuf(ko+7.))*kr*.5*pow(max(0.,sin(t*1.4+z*60.+cam.x*9.)),3.)*sof;
 // nass: dunkler, und der Himmel spiegelt sich darin
 vec3 m=normalize(vec3(-st.x*.5-kl.x*.03,1.,-st.y*.5-kl.y*.03)),r=reflect(-V,m);r.y=abs(r.y);float F=.05+.75*pow(1.-max(dot(m,V),0.),3.);vec3 nf=mix(f*vec3(.77,.74,.73),himmel(r.y*.9),F*.75);nf+=sof*pow(max(dot(r,sonne),0.),60.)*.5;f=mix(f,nf,nass_);
 float alt=.95+gr.z*.5+kl.z*.16,l=abs(q.y+alt*.62-.1);f=mix(f,vec3(1.),(1.-smoothstep(.0,.05+pix,l))*.4*smoothstep(-.3,.3,kl.x+k2.z*.6));
}
gl_FragColor=vec4(clamp(f,0.,1.),1.);}`;
  let letzte = null, cv = null, gl = null, O = {}, kaputt = false, fein = .62, uhr = 0, zaeh = 0, pause = 0, zuletzt = '', C_ = {};
  const rgb = f => C_[f] || (C_[f] = [1, 3, 5].map(i => parseInt(f.slice(i, i + 2), 16) / 255));
  function start() {
    if (gl) return true; if (kaputt) return false; try {
      cv = document.createElement('canvas'); const k = cv; k.addEventListener('webglcontextlost', e => { e.preventDefault(); if (cv === k) { gl = null; kaputt = true; } }); const g = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power' }); if (!g || g.isContextLost()) { kaputt = true; return false; }
      const S = (t, q) => { const s = g.createShader(t); g.shaderSource(s, q); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s) || 'Shader'); return s; }, P = g.createProgram(); g.attachShader(P, S(g.VERTEX_SHADER, VS)); g.attachShader(P, S(g.FRAGMENT_SHADER, FS)); g.bindAttribLocation(P, 0, 'a'); g.linkProgram(P); if (!g.getProgramParameter(P, g.LINK_STATUS)) throw Error('Shader'); g.useProgram(P);
      O = {}; for (const n of 'g N cam blick t flut nassbis hoch dicht sonne sof h0 h1 h2 w0 w1 w2 s0 s1 s2'.split(' ')) O[n] = g.getUniformLocation(P, n); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
      const [n, b] = window.WasserKarten.normalMap(); g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, b); g.generateMipmap(g.TEXTURE_2D); for (const [x, y] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.REPEAT], [g.TEXTURE_WRAP_T, g.REPEAT]]) g.texParameteri(g.TEXTURE_2D, x, y); const A = g.getExtension('EXT_texture_filter_anisotropic'); if (A) g.texParameterf(g.TEXTURE_2D, A.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, g.getParameter(A.MAX_TEXTURE_MAX_ANISOTROPY_EXT))); g.uniform1i(O.N, 0); gl = g;
    } catch (e) { window.MERK && MERK('Strandlicht', e); kaputt = true; gl = null; } return !kaputt;
  }
  const L = { fest: null, get an() { return !!gl && !kaputt; }, get fein() { return fein; },
    male(c, W, H, k, Fo, T, zeit, hoch, flut = 0, nassbis = 0) { // k: Kamera, T: Farben der Tageszeit
      const j = performance.now(), d = j - uhr; uhr = j; if (L.fest === false || kaputt) return false; if (L.fest === null && d < 300) { zaeh = zaeh * .96 + (d > 27 ? .04 : 0); if (zaeh > .6 && j > pause) { zaeh = 0; pause = j + 2500; if (fein > .45) fein = .42; else if (fein > .35) fein = .3; else { kaputt = true; return false; } } } // ruckelt es, wird es erst gröber, dann bleibt es gemalt
      if (!start()) return false; const g = gl, hy = Math.max(0, Math.floor(k.hy * H)), h = H - hy; if (h < 2) return true; const q = Math.min(devicePixelRatio || 1, 2.5) * fein, w_ = Math.max(8, Math.round(W * q)), h_ = Math.max(8, Math.round(h * q)); if (cv.width !== w_ || cv.height < h_ || cv.height > h_ * 1.5) { cv.width = w_; cv.height = h_; } g.viewport(0, cv.height - h_, w_, h_);
      g.uniform2f(O.g, W, h); g.uniform4f(O.cam, k.x, k.y, k.z, Math.sin(k.a)); g.uniform4f(O.blick, W / 2, k.hy * H - hy, Fo, Math.cos(k.a)); g.uniform1f(O.t, klar ? 2 : zeit % 6000); g.uniform1f(O.hoch, hoch); g.uniform1f(O.flut, flut); g.uniform1f(O.nassbis, nassbis); g.uniform1f(O.dicht, 1 / q); const [a, e] = T.so, l = Math.hypot(1, e); g.uniform3f(O.sonne, Math.sin(a) / l, e / l, Math.cos(a) / l); g.uniform3fv(O.sof, rgb(T.so[2])); for (const i of [0, 1, 2]) { g.uniform3fv(O['h' + i], rgb(T.him[i])); g.uniform3fv(O['w' + i], rgb(T.see[i])); g.uniform3fv(O['s' + i], rgb(T.sand[i])); }
      g.drawArrays(g.TRIANGLES, 0, 3); if (!gl) return false; letzte = [0, 0, w_, h_, 0, hy, W, h]; c.drawImage(cv, ...letzte); return true;
    },
    drueber(c, a) { if (!letzte || !gl) return; c.save(); c.globalAlpha *= a; c.drawImage(cv, ...letzte); c.restore(); } }; // dasselbe Bild noch einmal, durchscheinend über Dinge, die im Wasser stehen
  return L;
};
/* Sonne: heller Kern, weicher Hof und Strahlen, die langsam wandern. r ist der Radius der Scheibe, tief: 0 hoch am Himmel, 1 am Horizont */
StrandLicht.sonne = function (c, x, y, r, tief, t, farbe = '#fffbe0') {
  const R = r * (7 + tief * 2.5), rot = tief > .5, F = rot ? ['255,214,120', '255,150,80'] : ['255,248,205', '255,226,140'], hof = (q, L) => { const g = c.createRadialGradient(x, y, 0, x, y, q); for (const [a, f] of L) g.addColorStop(a, f); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); };
  c.save(); c.globalCompositeOperation = 'screen'; hof(R, [[0, `rgba(${F[0]},.85)`], [.13, `rgba(${F[0]},.6)`], [.3, `rgba(${F[1]},.28)`], [.6, `rgba(${F[1]},.09)`], [1, `rgba(${F[1]},0)`]]);
  c.translate(x, y); for (let i = 0; i < 18; i++) { const w = i * .349 + Math.sin(i * 7.3) * .1 + t * .012 * (i % 2 ? 1 : -.7), l = r * (3.1 + 1.7 * Math.abs(Math.sin(i * 2.7)) + .35 * Math.sin(t * .6 + i * 1.9)), b = .035 + .03 * Math.abs(Math.sin(i * 4.1)), g = c.createRadialGradient(0, 0, r * .8, 0, 0, l); g.addColorStop(0, `rgba(${F[0]},${.34 + .1 * Math.sin(t * .8 + i * 2.3)})`); g.addColorStop(1, `rgba(${F[0]},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(Math.cos(w - b * .4) * r * .8, Math.sin(w - b * .4) * r * .8); c.lineTo(Math.cos(w - b) * l, Math.sin(w - b) * l); c.lineTo(Math.cos(w + b) * l, Math.sin(w + b) * l); c.lineTo(Math.cos(w + b * .4) * r * .8, Math.sin(w + b * .4) * r * .8); c.fill(); } c.restore();
  c.save(); hof(r * 1.18, rot ? [[0, '#fffbe2'], [.5, '#fff0ab'], [.78, '#ffd468'], [.86, 'rgba(255,190,90,.75)'], [1, 'rgba(255,170,80,0)']] : [[0, '#ffffff'], [.55, farbe], [.8, '#fff0a8'], [.87, 'rgba(255,238,160,.7)'], [1, 'rgba(255,236,160,0)']]); c.restore();
};
/* Regenbogen: Farben gehen weich ineinander über, innen ist der Himmel heller, außen steht blass der zweite Bogen mit umgekehrten Farben. r außen, b Breite, auf: wie weit er schon da ist, einer: ohne den zweiten Bogen */
StrandLicht.bogen = function (c, x, y, r, b, a, auf = 1, einer) {
  if (a <= .01 || r < 4) return; const ring = (R, B, L, al) => { const i = Math.max(0, R - B), g = c.createRadialGradient(x, y, i, x, y, R); L.forEach(([p, f, q]) => g.addColorStop(p, `rgba(${f},${q * al})`)); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, Math.PI, w); c.arc(x, y, i, w, Math.PI, true); c.fill(); if (auf < .995) { const a_ = c.globalAlpha; for (let k = 0; k < 12; k++) { c.globalAlpha = a_ * (1 - (k + .5) / 12); c.beginPath(); c.arc(x, y, R, w + k * .035, w + k * .035 + .036); c.arc(x, y, i, w + k * .035 + .036, w + k * .035, true); c.fill(); } c.globalAlpha = a_; } }, w = Math.PI + Math.max(0, Math.PI * auf - (auf < .995 ? .42 : 0)), V = [[0, '150,90,220', 0], [.1, '140,90,225', .6], [.24, '80,110,240', .85], [.38, '50,175,235', .88], [.52, '70,205,120', .9], [.67, '255,225,70', .95], [.81, '255,150,50', .95], [.93, '245,70,70', .8], [1, '245,70,70', 0]];
  c.save(); { const g = c.createRadialGradient(x, y, r * .45, x, y, r - b * .9); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, `rgba(255,255,255,${.2 * a})`); c.fillStyle = g; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - b * .9, Math.PI, w); c.fill(); } ring(r, b * 1.12, V, a); if (!einer) ring(r * 1.24, b * .95, V.map(([p, f, q]) => [1 - p, f, q]).reverse(), a * .27); c.restore();
};
/* Volleyball als richtige Kugel: sechs Felder mit je drei Streifen und Nähten, von links oben beleuchtet. Für jeden Bildpunkt wird gerechnet, welche Stelle der Kugel dort zu sehen ist.
   M dreht den Ball (neun Zahlen, Zeile für Zeile), x nach rechts, y nach unten, z zu uns */
StrandLicht.ball = (() => {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'), F = [[255, 207, 58], [255, 251, 242], [46, 124, 210]]; let bild = null, N = 0;
  return (c, x, y, r, M) => {
    const T = c.getTransform(), n = Math.max(8, Math.min(240, Math.ceil(r * 2 * Math.hypot(T.a, T.b)))); if (n > N || n < N * .6) { N = n; cv.width = cv.height = n; bild = g.createImageData(n, n); } const D = bild.data, R = N / 2;
    for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o += 4) { const X = (i + .5 - R) / R, Y = (j + .5 - R) / R, q = X * X + Y * Y; if (q >= 1) { D[o + 3] = 0; continue; } const Z = Math.sqrt(1 - q);
      const P = [M[0] * X + M[3] * Y + M[6] * Z, M[1] * X + M[4] * Y + M[7] * Z, M[2] * X + M[5] * Y + M[8] * Z], a = Math.abs(P[0]), b = Math.abs(P[1]), d = Math.abs(P[2]), k = a > b && a > d ? 0 : b > d ? 1 : 2, m = Math.max(a, b, d), u = P[(k + 1) % 3] / m, v = P[(k + 2) % 3] / m, f = F[u < -.34 ? 0 : u > .34 ? 2 : 1];
      const naht = Math.min(Math.abs(Math.abs(u) - .34), 1 - Math.abs(u), 1 - Math.abs(v)), e = Math.min(1, naht / Math.max(.05, 2.2 / N) * .6 + .4), L = X * -.5 - Y * .68 + Z * .54, hell = (.5 + .62 * Math.max(0, L * .8 + .2) + .1 * Math.max(0, Y) * (1 - Z)) * (.72 + .28 * Math.min(1, Z * 2.2)) * e, gl = Math.max(0, 2 * L * Z - .54) ** 14 * .75;
      D[o] = Math.min(255, f[0] * hell * 1.02 + 255 * gl); D[o + 1] = Math.min(255, f[1] * hell + 250 * gl); D[o + 2] = Math.min(255, f[2] * (hell * .9 + .08) + 235 * gl); D[o + 3] = 255 * Math.min(1, (1 - Math.sqrt(q)) * R); }
    g.putImageData(bild, 0, 0); c.drawImage(cv, x - r, y - r, r * 2, r * 2);
  };
})();
/* Palme von der Seite: gebogener Stamm mit Ringen und Rinde, gefiederte Wedel, die im Wind wippen, Kokosnüsse mit Glanz. (x, y) Fuß, (tx, ty) Krone, g Größe, t Zeit in Sekunden, nuesse: Orte der Nüsse */
StrandLicht.palme = (() => {
  let fuer = 0, W = null; const z = n => { const x = Math.sin(n * 91.7 + 1.3) * 43758.5; return x - Math.floor(x); }, GRUEN = [['#14562f', '#1f7a3c', '#39a04a'], ['#1b6b35', '#2f9a46', '#6cc24f'], ['#24793a', '#45b04a', '#a5dc5c']];
  const wedel = g => Array.from({ length: 15 }, (_, i) => { const hinten = i < 6, u = hinten ? (i + .5) / 6 : (i - 6) / 8, a = -Math.PI * (1.17 - u * 1.34) + (z(i) - .5) * .16, L = g * (hinten ? .44 : .5) * (.88 + z(i + 20) * .24), F = [new Path2D(), new Path2D(), new Path2D()], p = q => [Math.cos(a) * L * q, Math.sin(a) * L * q * .74 + L * (.34 + .24 * Math.abs(Math.cos(a))) * q ** 2.3];
    for (let k = 0; k < 30; k++) for (const s of [-1, 1]) { const q = .08 + .92 * k / 29, [x, y] = p(q), [x2, y2] = p(q + .02), w = Math.atan2(y2 - y, x2 - x) + s * (1.15 - .75 * q) + (z(i * 60 + k) - .5) * .14, l = L * .36 * Math.sin(Math.PI * (.14 + .8 * q)) ** .7 * (.88 + .24 * z(i * 31 + k * s)); let dx = Math.cos(w), dy = Math.sin(w) + .5; const n = Math.hypot(dx, dy), b = L * .021; dx /= n; dy /= n; const P = F[(dy > .55 ? 0 : 1) + (z(i * 17 + k * 3 + s) > .62 ? 1 : 0)], ex = x + dx * l, ey = y + dy * l + l * .1, mx = x + dx * l * .5, my = y + dy * l * .42; P.moveTo(x, y); P.quadraticCurveTo(mx - dy * b, my + dx * b, ex, ey); P.quadraticCurveTo(mx + dy * b, my - dx * b, x, y); }
    const R = new Path2D(); R.moveTo(0, 0); for (let k = 1; k <= 12; k++) R.lineTo(...p(k / 12)); return { F, R, hinten, i, hell: hinten ? 0 : 1 + (i % 2) }; });
  return (c, x, y, tx, ty, g, t, nuesse) => {
    if (fuer !== g) { fuer = g; W = wedel(g); } const f = q => [x + (tx - x) * q ** 1.6, y + (ty - y) * q], male = b => { c.save(); c.translate(tx, ty); c.rotate(Math.sin(t * .9 + b.i * 1.3) * .028 + Math.sin(t * .37) * .012); b.F.forEach((P, k) => { c.fillStyle = GRUEN[b.hell][k]; c.fill(P); }); c.strokeStyle = b.hinten ? '#2c6b35' : '#b9cf62'; c.lineWidth = g * .008; c.stroke(b.R); c.restore(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; for (const b of W) if (b.hinten) male(b);
    const n = 30, br = q => g * (.041 - .018 * q + .03 * Math.max(0, 1 - q * 7) ** 2), rand = s => Array.from({ length: n + 1 }, (_, i) => { const q = i / n, [a, b] = f(q), [a2, b2] = f(Math.min(1, q + .01)), [a1, b1] = f(Math.max(0, q - .01)), l = Math.hypot(a2 - a1, b2 - b1) || 1, k = br(q) * (1 + .07 * (i % 2)); return [a - (b2 - b1) / l * k * s, b + (a2 - a1) / l * k * s]; }), A = rand(1), Z = rand(-1);
    for (let i = 0; i < n; i++) { const G = c.createLinearGradient(...Z[i], ...A[i]), d = i % 2; G.addColorStop(0, '#4d2f1c'); G.addColorStop(.3, d ? '#86592f' : '#946437'); G.addColorStop(.68, d ? '#bd8a52' : '#cf9c62'); G.addColorStop(.88, '#eec48a'); G.addColorStop(1, '#a87443'); c.fillStyle = G; c.strokeStyle = G; c.lineWidth = .7; c.beginPath(); c.moveTo(...Z[i]); c.lineTo(...A[i]); c.lineTo(...A[i + 1]); c.lineTo(...Z[i + 1]); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = '#46291a90'; c.lineWidth = g * .0045; c.beginPath(); c.moveTo(...Z[i]); c.quadraticCurveTo((Z[i][0] + A[i][0]) / 2, (Z[i][1] + A[i][1]) / 2 + g * .012, ...A[i]); c.stroke(); for (let k = 0; k < 4; k++) { const e = .1 + .8 * z(i * 4 + k), X = Z[i][0] + (A[i][0] - Z[i][0]) * e, Y = Z[i][1] + (A[i][1] - Z[i][1]) * e; c.strokeStyle = k % 2 ? '#3f241740' : '#ffe3b038'; c.beginPath(); c.moveTo(X, Y - g * .004); c.lineTo(X + 1, Y - g * (.012 + .012 * z(i + k * 9))); c.stroke(); } }
    for (const b of W) if (!b.hinten && b.i % 2) male(b); for (const [a, b] of nuesse || []) { const r = g * .031, G = c.createRadialGradient(tx + a + r * .35, ty + b - r * .4, r * .1, tx + a, ty + b, r); G.addColorStop(0, '#d79a62'); G.addColorStop(.4, '#8a5430'); G.addColorStop(1, '#3d2214'); c.fillStyle = G; c.beginPath(); c.arc(tx + a, ty + b, r, 0, 7); c.fill(); } for (const b of W) if (!b.hinten && !(b.i % 2)) male(b); c.restore();
  };
})();
// Der Zeppelin von der Seite, wie man ihn vom Strand aus sieht. k = Größe, r = 1 fliegt nach rechts, -1 nach links, dazwischen dreht er um. Der Spruch steht nie in Spiegelschrift
StrandLicht.zeppelin = (c, x, y, k, r, t, [text, f]) => {
  const b = Math.max(.24, Math.abs(r)), d = r < 0 ? -1 : 1, F = '#ff5fa8'; c.save(); c.translate(x, y); c.scale(k, k); c.rotate(-.03 * d); c.save(); c.scale(b * d, 1);
  c.fillStyle = '#d8417f'; c.beginPath(); c.roundRect(4, 23, 34, 10, [2, 7, 7, 5]); c.fill(); c.fillStyle = '#bfe8ff'; for (let i = 0; i < 5; i++) c.fillRect(9 + i * 5.4, 25.5, 3.4, 3.2);
  c.fillStyle = F; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(-62, 13 * s); c.lineTo(-92, 34 * s); c.lineTo(-106, 33 * s); c.lineTo(-96, 4 * s); c.fill(); }
  const g = c.createLinearGradient(0, -25, 0, 25); g.addColorStop(0, '#ffffff'); g.addColorStop(.5, '#eef1fa'); g.addColorStop(1, '#a9b0cf'); const rumpf = () => { c.beginPath(); c.moveTo(-100, 0); c.bezierCurveTo(-72, -21, -36, -25, 8, -25); c.bezierCurveTo(56, -25, 92, -17, 100, 0); c.bezierCurveTo(92, 17, 56, 25, 8, 25); c.bezierCurveTo(-36, 25, -72, 21, -100, 0); }; c.fillStyle = g; rumpf(); c.fill();
  c.save(); rumpf(); c.clip(); c.fillStyle = F; c.fillRect(76, -30, 30, 60); c.fillRect(-104, -30, 26, 60); c.fillStyle = '#ffffff50'; c.fillRect(-104, -17, 208, 5); c.fillStyle = '#2b1a4f22'; c.fillRect(-104, 15, 208, 12); c.restore(); c.fillStyle = '#ff8fc0'; c.beginPath(); c.moveTo(-70, -2); c.lineTo(-108, -3); c.lineTo(-108, 3); c.lineTo(-70, 2); c.fill();
  c.fillStyle = '#8a3a68'; c.beginPath(); c.roundRect(-34, 19, 17, 7, 3.5); c.fill(); c.fillStyle = '#ffffffb0'; c.beginPath(); c.ellipse(-36, 22.5, 1.4, 8 * (.7 + .3 * Math.abs(Math.sin(t * 9))), 0, 0, 7); c.fill(); c.restore();
  c.scale(b, 1); c.fillStyle = f; c.beginPath(); c.roundRect(-52, -14, 112, 27, 4); c.fill(); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '700 20px Fredoka,"Trebuchet MS",sans-serif'; const w = c.measureText(text).width; c.translate(4, 1); c.scale(Math.min(1.1, 102 / w), 1); c.fillText(text, 0, 0); c.restore();
};
// wo er gerade ist: -1 bis 1 hin und her, mit einer ruhigen Kehre an den Enden
StrandLicht.zeppelinWeg = t => { const T = 46, u = ((t % (2 * T)) + 2 * T) % (2 * T), hin = u < T, v = hin ? u : u - T, K = 5, w = Math.min(1, Math.max(0, (v - (T - K)) / K)), d = hin ? 1 : -1; return [d * (Math.min(1, v / (T - K)) * 2 - 1), d * Math.cos(w * Math.PI)]; };
StrandLicht.spruch = t => StrandLicht.SPRUCH[Math.abs(Math.floor((t || 0) / 92)) % StrandLicht.SPRUCH.length]; // alle anderthalb Minuten ein anderer
StrandLicht.SPRUCH = [['HELLO MIAMI!', '#e5387f'], ['ICE CREAM!', '#0f9fb0'], ['PAUL + LEVI', '#8d5bd6'], ['MANGO TIME!', '#e5662f'], ['SUN + FUN', '#3a6be0'], ['FLAMINGO DAY', '#d8417f']];
