{
const $ = i => document.getElementById(i), T = THREE;
const canvas = $('c'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const lin = h => new T.Color(h).convertSRGBToLinear();

/* ---------- Szene ---------- */
const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
gl.outputEncoding = T.sRGBEncoding; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene(), cam = new T.PerspectiveCamera(42, 1, .5, 220);
scene.background = lin('#c98f52'); scene.fog = new T.Fog(lin('#c98f52'), 60, 130);
const hemi = new T.HemisphereLight(lin('#fff6e4'), lin('#b98a66'), .72); scene.add(hemi);
const sun = new T.DirectionalLight(lin('#ffedcb'), 1.05);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03;
scene.add(sun, sun.target);

/* ---------- Geometrie-Baukasten: jedes Spielzeug wird ein Netz mit Eckfarben ---------- */
function merge(parts) {
  let n = 0; for (const p of parts) { if (p.g.index) p.g = p.g.toNonIndexed(); n += p.g.attributes.position.count; }
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const { g, c } of parts) {
    P.set(g.attributes.position.array, o); N.set(g.attributes.normal.array, o);
    const m = g.attributes.position.count;
    for (let i = 0; i < m; i++) { const k = typeof c === 'function' ? c(g, i) : c; C[o + i * 3] = k.r; C[o + i * 3 + 1] = k.g; C[o + i * 3 + 2] = k.b; }
    o += m * 3;
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(C, 3));
  return g;
}
function rbox(w, h, d, r) {
  r = Math.min(r || .02, w / 2.2, h / 2.2, d / 2.2);
  const s = new T.Shape(), a = w / 2 - r, b = h / 2 - r, k = r * .8;
  s.moveTo(-a, -b - r + r); s.lineTo(-a + k, -b); s.lineTo(a - k, -b); s.quadraticCurveTo(a, -b, a, -b + k); s.lineTo(a, b - k); s.quadraticCurveTo(a, b, a - k, b); s.lineTo(-a + k, b); s.quadraticCurveTo(-a, b, -a, b - k); s.lineTo(-a, -b + k); s.quadraticCurveTo(-a, -b, -a + k, -b);
  const g = new T.ExtrudeGeometry(s, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 3, curveSegments: 3 });
  g.translate(0, 0, -(d / 2 - r)); return g;
}
function part([t, color, ...a]) {
  if (t === 'kipp') { const q = part(a[3]); q.g.translate(-a[1], -a[2], 0); q.g.rotateZ(a[0]); q.g.translate(a[1], a[2], 0); return q; } // Teil um einen Punkt gekippt
  if (t === 'dreh' || t === 'hebe') { const q = part(a[1]); t === 'dreh' ? q.g.rotateY(a[0]) : q.g.translate(0, a[0], 0); return q; }
  const c = lin(color); let g;
  if (t === 'box') { g = rbox(a[0], a[1], a[2], a[6]); g.translate(a[3], a[4], a[5]); }
  else if (t === 'sph') { g = new T.SphereGeometry(a[0], a[0] > .3 ? 24 : 12, a[0] > .3 ? 18 : 9); if (a[4]) g.scale(...a[4]); g.translate(a[1], a[2], a[3]); }
  else if (t === 'cyl') {
    const ax = a[6] === undefined ? 1 : a[6]; g = new T.CylinderGeometry(a[0], a[1], a[2], a[7] || 24);
    if (ax === 0) g.rotateZ(-Math.PI / 2); if (ax === 2) g.rotateX(Math.PI / 2); g.translate(a[3], a[4], a[5]);
  }
  else if (t === 'form') { // flache Platte mit klaren Kanten, Umriss als Kurve durch Punkte (x, z); liegt auf Höhe y
    const s = new T.Shape(new T.SplineCurve([...a[0], a[0][0]].map(p => new T.Vector2(...p))).getPoints(56)); g = new T.ExtrudeGeometry(s, { depth: a[1], bevelEnabled: false }); g.rotateX(-Math.PI / 2); g.translate(0, a[2], 0);
  }
  else if (t === 'lathe') { g = new T.LatheGeometry(a[0].map(p => new T.Vector2(...p)), a[1] ? 36 : 24); if (a[1]) g.scale(...a[1]); }
  else if (t === 'ring') { g = new T.TorusGeometry(a[0], a[1], 14, 32); g.rotateX(Math.PI / 2); g.translate(a[2], a[3], a[4]); }
  else if (t === 'tube') { // Schlauch mit wechselnder Dicke: Hals, Schwanz, Arme
    const q = a[0], n = 20, R = 14, cv = new T.CatmullRomCurve3(q.map(p => new T.Vector3(p[0], p[1], p[2]))), p = (g = new T.TubeGeometry(cv, n, 1, R)).attributes.position, o = new T.Vector3();
    for (let i = 0; i <= n; i++) { cv.getPointAt(i / n, o); const u = cv.getUtoTmapping(i / n) * (q.length - 1), j = Math.min(q.length - 2, Math.floor(u)), r = q[j][3] + (q[j + 1][3] - q[j][3]) * (u - j);
      for (let k = 0; k <= R; k++) { const v = i * (R + 1) + k; p.setXYZ(v, o.x + (p.getX(v) - o.x) * r, o.y + (p.getY(v) - o.y) * r, o.z + (p.getZ(v) - o.z) * r); } }
  }
  else if (t === 'gem') { g = new T.IcosahedronGeometry(a[0], 0); g.translate(a[1], a[2], a[3]); if (g.index) g = g.toNonIndexed(); }
  else if (t === 'sail') { const h = new T.Shape(); h.moveTo(0, 0); h.lineTo(a[0], 0); h.lineTo(0, a[1]); h.closePath(); g = new T.ExtrudeGeometry(h, { depth: .06, bevelEnabled: false }); g.translate(a[2], a[3], -.03); }
  else if (t === 'hull') { // Bootsrumpf: vorn spitz, unten schmaler
    const [l, h, w] = a, q = new T.Shape(); q.moveTo(-l * .43, -w / 2); q.lineTo(l * .15, -w / 2); q.quadraticCurveTo(l * .42, -w * .42, l * .57, 0); q.quadraticCurveTo(l * .42, w * .42, l * .15, w / 2); q.lineTo(-l * .43, w / 2); q.closePath();
    g = new T.ExtrudeGeometry(q, { depth: h, bevelEnabled: false, curveSegments: 10 }); g.rotateX(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .68 + .32 * p.getY(i) / h; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals();
  }
  else if (t === 'rope') { const w = a[0] / 12 * 6.283, s = a[0] % 2 ? 1 : -1; g = new T.CylinderGeometry(.045, .045, 1.42, 6); g.rotateX(s * .5); g.translate(1.55, .84, 0); g.rotateY(w); }
  else if (t === 'roof') {
    const s = new T.Shape(); s.moveTo(-a[0] / 2, 0); s.lineTo(a[0] / 2, 0); s.lineTo(0, a[1]); s.closePath();
    g = new T.ExtrudeGeometry(s, { depth: a[2], bevelEnabled: false }); g.translate(0, a[3], -a[2] / 2);
  }
  else if (t === 'beach') { // Wasserball mit Streifen
    g = new T.SphereGeometry(a[0], 24, 18).toNonIndexed(); g.translate(a[1], a[2], a[3]);
    const w = lin('#fff8ea'), y = lin('#ffc41f'), p = g.attributes.position.array;
    return { g, c: (_, i) => { const f = Math.floor(i / 3) * 9; const X = (p[f] + p[f + 3] + p[f + 6]) / 3, Z = (p[f + 2] + p[f + 5] + p[f + 8]) / 3; const k = Math.floor((Math.atan2(Z, X) + Math.PI) / Math.PI * 3 + 1e-4) % 6; return k % 2 ? w : k === 0 ? y : c; } };
  }
  return { g, c };
}
const mat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .42, metalness: 0, side: T.DoubleSide });
const geos = {};
function geo(def, color) {
  const k = def.key + color; if (geos[k]) return geos[k];
  const g = merge(def.look(color).map(part)); g.translate(-def.com[0], -def.com[1], -def.com[2]); return geos[k] = g;
}

/* ---------- Boden mit Loch ---------- */
const hole = { value: [new T.Vector3(0, 0, 1), new T.Vector3(0, 0, 0)] };
const pierce = m => { m.onBeforeCompile = s => {
  s.uniforms.uHole = hole;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vW;uniform vec3 uHole[2];').replace('void main() {', 'void main() {\nif(distance(vW,uHole[0].xy)<uHole[0].z||distance(vW,uHole[1].xy)<uHole[1].z)discard;');
}; return m; };
function paint(size, draw) { const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'), size); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; }
const woodTex = () => paint(1024, (x, s) => {
  const tones = ['#d9a066', '#d2975c', '#dea872', '#cf9254'];
  for (let i = 0; i < 8; i++) for (let j = -1; j < 2; j++) {
    const y = j * 640 + (i * 277) % 640; x.fillStyle = tones[(i * 3 + j + 5) % 4]; x.fillRect(i * 128, y, 128, 640);
    x.strokeStyle = '#b87c4350'; x.lineWidth = 2;
    for (let k = 0; k < 5; k++) { x.beginPath(); const u = i * 128 + 16 + k * 24; x.moveTo(u, y); x.bezierCurveTo(u + 12, y + 200, u - 12, y + 420, u + 4, y + 640); x.stroke(); }
    x.fillStyle = '#9a6231'; x.fillRect(i * 128, y, 128, 3); x.fillRect(i * 128, y, 3, 640);
  }
});
const rugTex = () => paint(2048, (x, s) => {
  const m = s / 2, disc = (r, c) => { x.fillStyle = c; x.beginPath(); x.arc(m, m, r * m, 0, 7); x.fill(); };
  const petals = (r, n, q, c) => { x.fillStyle = c; for (let i = 0; i < n; i++) { const a = i / n * 6.2832; x.beginPath(); x.arc(m + Math.cos(a) * r * m, m + Math.sin(a) * r * m, q * m, 0, 7); x.fill(); } };
  disc(1, '#0f6e7c'); petals(.9, 40, .062, '#128495'); disc(.86, '#0c5f6c'); petals(.8, 44, .012, '#2a95a3');
  disc(.74, '#128495'); petals(.655, 22, .075, '#0f6e7c'); petals(.655, 22, .03, '#0a5662'); disc(.57, '#0c5f6c'); disc(.55, '#0f6e7c');
  petals(.47, 28, .014, '#2a95a3'); petals(.3, 10, .11, '#128495'); petals(.3, 10, .045, '#0a5662'); disc(.2, '#0c5f6c'); petals(.13, 8, .03, '#2a95a3');
  x.globalAlpha = .07; for (let i = 0; i < 26000; i++) { x.fillStyle = i % 2 ? '#fff' : '#002'; x.fillRect(Math.random() * s, Math.random() * s, 3, 3); }
});
const grain = (x, s, n, a, b) => { x.globalAlpha = .1; for (let i = 0; i < n; i++) { x.fillStyle = i % 2 ? a : b; x.fillRect(Math.random() * s, Math.random() * s, 4, 4); } x.globalAlpha = 1; };
const dotAt = (x, u, v, q, c) => { x.fillStyle = c; x.beginPath(); x.arc(u, v, q, 0, 7); x.fill(); };
// Jede Welt: Umgebung (kachelt), Spielfläche (rund), Randfarben, Licht
const themes = {
  zimmer: { bg: '#c98f52', edge: ['#e5382f', '#fff8ea', '#ffc41f', '#fff8ea'], sun: ['#ffedcb', 1.05], sky: ['#fff6e4', '#b98a66', .72], outer: woodTex, inner: rugTex },
  strand: { bg: '#2fb3cf', edge: ['#fff8ea', '#2367d1', '#fff8ea', '#e5382f'], sun: ['#fff0c8', 1.1], sky: ['#e8f8ff', '#d9b27a', .74],
    outer: () => paint(1024, (x, s) => { x.fillStyle = '#2fb3cf'; x.fillRect(0, 0, s, s); x.lineWidth = 9; x.lineCap = 'round'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.strokeStyle = (i + j) % 3 ? '#58c9de' : '#a6e6ee'; const u = j * 256 + (i % 2) * 128, v = i * 128 + 60; x.beginPath(); x.moveTo(u + 20, v); x.quadraticCurveTo(u + 60, v - 34, u + 100, v); x.quadraticCurveTo(u + 140, v + 30, u + 180, v); x.stroke(); } }),
    inner: () => paint(2048, (x, s) => { const m = s / 2; dotAt(x, m, m, m, '#c4985a'); dotAt(x, m, m, m * .93, '#d6ae72'); dotAt(x, m, m, m * .8, '#dfbb80');
      x.lineCap = 'round'; x.lineWidth = 9; x.strokeStyle = '#cda262'; for (let i = 0; i < 90; i++) { const a = i * 2.4, d = Math.sqrt(i / 90) * m * .84, u = m + Math.cos(a) * d, v = m + Math.sin(a) * d; x.beginPath(); x.moveTo(u - 60, v); x.bezierCurveTo(u - 25, v - 24, u + 25, v + 24, u + 60, v); x.stroke(); }
      for (let i = 0; i < 13; i++) for (const q of [-1, 1]) { x.save(); x.translate(m - 560 + i * 92, m + 330 - Math.sin(i / 3) * 130 + q * 22); x.rotate(1.45 - Math.cos(i / 3) * .4); x.fillStyle = '#c99f60'; if ((i + q) % 2) { x.beginPath(); x.ellipse(0, 0, 13, 25, 0, 0, 7); x.fill(); } x.restore(); }
      grain(x, s, 30000, '#fff', '#a9702c'); }) },
  bau: { bg: '#a9a49c', edge: ['#ffc41f', '#2a2130'], sun: ['#fff0d6', 1.05], sky: ['#f4f4ff', '#a07c58', .74],
    outer: () => paint(1024, (x, s) => { x.fillStyle = '#b5b0a7'; x.fillRect(0, 0, s, s); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = ['#b9b4ab', '#afaaa1', '#bdb8b0'][(i * 2 + j) % 3]; x.fillRect(i * 256 + 5, j * 256 + 5, 246, 246); } grain(x, s, 9000, '#fff', '#333'); }),
    inner: () => paint(2048, (x, s) => { const m = s / 2; dotAt(x, m, m, m, '#8a5f3a'); dotAt(x, m, m, m * .95, '#a8764a');
      for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * m * .85; x.fillStyle = i % 2 ? '#9d6c42' : '#b38253'; x.beginPath(); x.ellipse(m + Math.cos(a) * d, m + Math.sin(a) * d, 150, 95, a, 0, 7); x.fill(); }
      for (const [R, w] of [[.78, 34], [.3, 34]]) for (const o of [-1, 1]) for (let i = 0, n = Math.round(R * 230); i < n; i++) { const a = i / n * 6.2832; x.save(); x.translate(m + Math.cos(a) * (R * m + o * 46), m + Math.sin(a) * (R * m + o * 46)); x.rotate(a); x.fillStyle = '#8a5f3a'; x.fillRect(-w / 2, -7, w, 13); x.restore(); }
      grain(x, s, 30000, '#ffe2b8', '#3a2412'); }) },
  all: { bg: '#170d33', edge: ['#58bff0', '#e9e6f5', '#8a55cc', '#e9e6f5'], sun: ['#ffffff', 1.15], sky: ['#dcd6ff', '#6a5a9a', .78],
    outer: () => paint(1024, (x, s) => { x.fillStyle = '#170d33'; x.fillRect(0, 0, s, s); for (let i = 0; i < 230; i++) dotAt(x, Math.random() * s, Math.random() * s, i % 17 ? 1 + Math.random() * 2.5 : 6, ['#fff', '#ffe9a8', '#a8d8ff'][i % 3]); }),
    inner: () => paint(2048, (x, s) => { const m = s / 2; dotAt(x, m, m, m, '#5f597c'); dotAt(x, m, m, m * .95, '#7b7599');
      for (let i = 0; i < 46; i++) { const a = i * 2.4 + 1, d = Math.sqrt((i + 1) / 46) * m * .88, q = 24 + (i * 37 % 80), u = m + Math.cos(a) * d, v = m + Math.sin(a) * d; dotAt(x, u, v, q, '#918bb0'); dotAt(x, u + q * .07, v + q * .09, q * .84, '#625c80'); dotAt(x, u + q * .14, v + q * .18, q * .68, '#6c668a'); }
      grain(x, s, 26000, '#fff', '#1c1440'); }) }
};
const flat = (g, m, y) => { g.rotateX(-Math.PI / 2); const o = new T.Mesh(g, pierce(m)); o.position.y = y; o.receiveShadow = true; scene.add(o); return o; };
const around = flat(new T.PlaneGeometry(420, 420), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .7 }), -.06);
const carpet = flat(new T.CircleGeometry(1, 96), new T.MeshStandardMaterial({ color: 0xffffff, roughness: .95 }), 0);
let theme = null;
function setTheme(k) {
  if (theme === themes[k]) return; theme = themes[k];
  if (!theme.o) { theme.o = theme.outer(); theme.o.wrapS = theme.o.wrapT = T.RepeatWrapping; theme.o.repeat.set(22, 22); theme.i = theme.inner(); }
  around.material.map = theme.o; carpet.material.map = theme.i; around.material.needsUpdate = carpet.material.needsUpdate = true;
  scene.background = lin(theme.bg); scene.fog.color = lin(theme.bg); document.body.style.background = theme.bg; leiste();
  sun.color = lin(theme.sun[0]); sun.intensity = theme.sun[1]; hemi.color = lin(theme.sky[0]); hemi.groundColor = lin(theme.sky[1]); hemi.intensity = theme.sky[2];
}
let bumper = null;
function makeBumper(a) { // gepolsterter Rand
  if (bumper) { scene.remove(bumper); bumper.geometry.dispose(); }
  const n = 20, cs = theme.edge.map(lin);
  bumper = new T.Mesh(merge(Array.from({ length: n }, (_, i) => { const g = new T.TorusGeometry(a + .75, .78, 14, 10, 6.2832 / n - .012); g.rotateX(Math.PI / 2); g.scale(1, 1.05, 1); g.rotateY(i / n * 6.2832); g.translate(0, .55, 0); return { g, c: cs[i % cs.length] }; })), mat);
  bumper.castShadow = bumper.receiveShadow = true; scene.add(bumper); carpet.scale.set(a + .8, 1, a + .8);
}
// Straße (Baustelle) am Stück, Schienen aus einzelnen Stücken: die fallen ins Loch, zählen aber nicht mit
let rails = null, tracks = [], tok = 0;
function makeRails(R, road) {
  if (rails) { scene.remove(rails); rails.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); rails = null; } tracks = []; if (!R) return;
  const p = [], look = { vertexColors: true, roughness: .7 };
  if (road) {
    const n = Math.floor(Math.round(R * 7) / 3), ring = (a, b, y, c) => { const g = new T.RingGeometry(a, b, 128).rotateX(-Math.PI / 2); g.translate(0, y, 0); p.push({ g, c: lin(c) }); };
    ring(R - 1.25, R + 1.25, .008, '#4a4650'); ring(R - 1.25, R - 1.12, .014, '#fff8ea'); ring(R + 1.12, R + 1.25, .014, '#fff8ea'); for (let i = 0; i < n; i++) { const g = new T.PlaneGeometry(.14, 1).rotateX(-Math.PI / 2); g.translate(R, .014, 0); g.rotateY(i / n * 6.2832); p.push({ g, c: lin('#ffc41f') }); }
    rails = new T.Mesh(merge(p), pierce(new T.MeshStandardMaterial(look))); rails.receiveShadow = true; scene.add(rails); return;
  }
  const n = Math.round(R * 3.5), w = 6.2832 / n, bar = (x, y, z, r, top, a, c) => { const g = new T.BoxGeometry(x, y, z); g.translate(r, top - y / 2, 0); g.rotateY(a); g.translate(-R, 0, 0); p.push({ g, c: lin(c) }); };
  for (const q of [-.25, .25]) { bar(1.9, .12, .32, R, .03, q * w, '#b5773d'); for (const x of [-.54, .54]) bar(.16, .12, (R + x) * w / 2 * 1.02, R + x, .055, q * w, '#e8e2ea'); }
  const g = merge(p), flat = pierce(new T.MeshStandardMaterial(look)), free = new T.MeshStandardMaterial(look); rails = new T.Group(); scene.add(rails);
  for (let i = 0; i < n; i++) { const m = new T.Mesh(g, flat), a = i * w; m.rotation.y = m.userData.a = a; m.position.set(Math.cos(a) * R, 0, -Math.sin(a) * R); m.receiveShadow = true; rails.add(m); tracks.push({ m, free, i }); }
}
function dropRails(dt) {
  world.gaps = tracks.filter(t => t.h || t.gone).map(t => -t.m.userData.a); // Lücken: davor hält der Zug
  for (const t of tracks) {
    const p = t.m.position; if (t.gone) continue;
    if (!t.h) {
      for (const h of world.holes) if (h.r > 1.1 && Math.hypot(p.x - h.x, p.z - h.z) < h.r - .5) { t.h = h; t.m.material = t.free; t.v = 0; t.m.rotation.order = 'YXZ'; t.x = (Math.random() - .5) * 5; t.z = (Math.random() < .5 ? -1 : 1) * (1.5 + Math.random() * 2.5); const now = performance.now(); if (now - tok > 70) { tok = now; tone(480 + Math.random() * 220, 260, .07, .16, 'triangle'); noise(1500, 900, .04, .18, 'bandpass', 0, 4); } break; }
      if (!t.h) continue;
    }
    t.v += (world.g || 26) * dt; p.y -= t.v * dt; const k = 1 - Math.exp(-5 * dt); p.x += (t.h.x - p.x) * k; p.z += (t.h.z - p.z) * k; t.m.rotation.x += t.x * dt; t.m.rotation.z += t.z * dt;
    if (p.y < -9) { t.gone = true; t.m.visible = false; }
  }
}
// Schacht: oben hell, unten dunkel
// Eine Lochfigur: Schacht, Rand, Augen am hinteren Rand, Pfeil zum nächsten Ziel
const ahead = new T.Vector3(0, 0, 1), gaze = new T.Vector3();
// Comic-Z: Farbe des Spielers mit hellem Rand
function zPic(hue, bang) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 128; x.lineJoin = 'round'; x.lineCap = 'round';
  x.beginPath(); if (bang) { x.moveTo(64, 24); x.lineTo(64, 68); x.moveTo(64, 101); x.lineTo(64, 102); } else { x.moveTo(34, 30); x.lineTo(94, 30); x.lineTo(34, 98); x.lineTo(94, 98); }
  for (const [w, f] of [[44, '#2a2130'], [34, '#fff8ea'], [19, hue]]) { x.lineWidth = w; x.strokeStyle = f; x.stroke(); }
  const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
}
const YAWN = [6, 12], SLEEP = 17, YLEN = 2.1; // Sekunden ohne Bewegung
class Figure {
  constructor(name, hue, rimColor) {
    this.name = name; this.shown = 1; this.gx = 0; this.gz = 1; this.lid = 0; this.blink = 2 + Math.random(); this.squint = 0; this.gulp = 0; this.vx = this.vz = 0; this.joy = null; this.count = 0; this.idle = 0; this.yawn = 0; this.next = 1e9; this.snd = null; this.scare = 0;
    const pit = this.pit = new T.Group(), g = new T.CylinderGeometry(1, 1, 1, 72, 24, true), p = g.attributes.position, c = [], hi = lin(hue), lo = lin('#0d0616');
    for (let i = 0; i < p.count; i++) { const k = lo.clone().lerp(hi, Math.pow(p.getY(i) + .5, 9)); c.push(k.r, k.g, k.b); }
    g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.translate(0, -.5, 0);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide, fog: false })); m.scale.set(1.004, 12, 1.004);
    const f = new T.Mesh(new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: lo, fog: false })); f.position.y = -11.9;
    const rim = new T.Mesh(new T.RingGeometry(.985, 1.07, 72).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: lin(rimColor) })); rim.position.y = .024; pit.add(m, f, rim);
    this.arrow = new T.Mesh((() => { const s = new T.Shape(); s.moveTo(0, .55); s.lineTo(-.42, -.25); s.lineTo(0, -.05); s.lineTo(.42, -.25); s.closePath(); return new T.ShapeGeometry(s).rotateX(-Math.PI / 2); })(), new T.MeshBasicMaterial({ color: lin('#ffc41f') }));
    const white = new T.MeshStandardMaterial({ color: lin('#ffffff'), roughness: .25 }), ink = new T.MeshStandardMaterial({ color: lin('#2a2130'), roughness: .2 }), lid = new T.MeshStandardMaterial({ color: lin(hue), roughness: .5, side: T.DoubleSide });
    this.face = new T.Group(); this.eyes = [];
    for (const x of [-1, 1]) {
      const g = new T.Group(), ball = new T.Mesh(new T.SphereGeometry(1, 28, 20), white), look = new T.Group(), pu = new T.Mesh(new T.SphereGeometry(.56, 20, 14), ink), hl = new T.Mesh(new T.SphereGeometry(.17, 10, 8), new T.MeshBasicMaterial({ color: 0xffffff }));
      pu.scale.z = .35; pu.position.z = .86; hl.position.set(.2, .24, 1.04); look.add(pu, hl);
      const cap = new T.Mesh(new T.SphereGeometry(1.08, 28, 12, 0, 6.2832, 0, Math.PI / 2), lid);
      ball.castShadow = cap.castShadow = true; g.add(ball, look, cap); g.position.x = x * 1.06; this.face.add(g); this.eyes.push({ look, cap });
    }
    this.tongue = new T.Mesh(new T.SphereGeometry(1, 28, 14), new T.MeshBasicMaterial({ color: lin('#f0637c'), fog: false })); this.tongue.visible = false;
    this.zs = [0, 1, 2].map(() => { const z = new T.Sprite(new T.SpriteMaterial({ map: zPic(hue), transparent: true, depthTest: false, depthWrite: false, fog: false })); z.visible = false; z.renderOrder = 9; return z; });
    this.bang = new T.Sprite(new T.SpriteMaterial({ map: zPic(hue, true), transparent: true, depthTest: false, depthWrite: false, fog: false })); this.bang.visible = false; this.bang.renderOrder = 9;
    scene.add(pit, this.arrow, this.face, this.tongue, this.bang, ...this.zs);
  }
  show(on) { this.pit.visible = this.face.visible = on; if (!on) { this.arrow.visible = this.tongue.visible = this.bang.visible = false; for (const z of this.zs) z.visible = false; } }
  wake() { if (this.snd) { try { this.snd.stop(); } catch (e) { /* Ton schon aus */ } this.snd = null; } if (this.idle > SLEEP) { this.gulp = 1; this.blink = 2; } this.idle = this.yawn = 0; }
  // Im Schlaf angerempelt: Schreck mit großen Augen, Hüpfer und „Huch!“; x, z = Richtung weg vom anderen
  startle(x, z) {
    if (this.idle <= SLEEP) return; this.wake(); this.gulp = 0; this.scare = 1; this.vx = x * 9; this.vz = z * 9; this.gx = -x; this.gz = -z; this.lid = 0;
    roar('huch', .5, this === P[0] ? .92 : 1.08);
  }
  // Lange nichts getan: zweimal gähnen, dann einschlafen
  rest(h, dt) {
    if (state !== 'play') return; if (this.joy && Math.hypot(this.joy.dx, this.joy.dy) > .05 || Math.hypot(h.vx, h.vz) > .4) return this.wake();
    const was = this.idle, pitch = this === P[0] ? .94 : 1.08; this.idle += dt; this.yawn = 0;
    for (const y of YAWN) { if (was < y && this.idle >= y) this.snd = roar('gaehn', .5, pitch); const u = (this.idle - y) / YLEN; if (u > 0 && u < 1) this.yawn = Math.pow(Math.sin(Math.PI * Math.pow(u, .85)), .8); }
    if (this.idle > SLEEP) { if (was <= SLEEP) this.next = this.idle + .9; if (this.idle >= this.next) { this.snd = roar('schnarch', .22, pitch); this.next = this.idle + 3.6; } }
  }
  draw(h, slot, dt, now) {
    this.rest(h, dt); const sleeps = this.idle > SLEEP, y = this.yawn; this.shown += (h.r - this.shown) * (1 - Math.exp(-10 * dt)); const r = this.shown * (1 + y * .14); // beim Gähnen geht der Mund weit auf
    slot.set(h.x, h.z, r); this.pit.position.set(h.x, 0, h.z); this.pit.scale.set(r, 1, r);
    // t: nächstes passendes Ziel, near: sonst irgendein Happen
    let t = null, td = 1e9, near = null, nd = 1e9;
    for (const b of world.bodies) { if (b.gone || b.d.need > h.r) continue; const d = Math.hypot(b.p[0] - h.x, b.p[2] - h.z); if (d < nd) { nd = d; near = b; } if (d < td && got[b.d.key] < L.goal[b.d.key]) { td = d; t = b; } }
    this.arrow.visible = !!t && td > 3 + r * 2 && state === 'play';
    if (this.arrow.visible) { const a = Math.atan2(t.p[0] - h.x, t.p[2] - h.z), q = r * 1.25 + .6 + (calm ? 0 : Math.sin(now / 160) * .1); this.arrow.position.set(h.x + Math.sin(a) * q, .04, h.z + Math.cos(a) * q); this.arrow.rotation.y = a + Math.PI; this.arrow.scale.setScalar(.8 + r * .2); }
    const o = t || near, e = .17 + r * .2, asleep = state === 'nap' || sleeps; let x = 0, z = 1; if (o) { x = o.p[0] - h.x; z = o.p[2] - h.z + r; const l = Math.hypot(x, z) || 1; x /= l; z /= l; }
    const sp = Math.hypot(h.vx, h.vz); if (sp > 1 && state === 'play') { x = h.vx / sp; z = h.vz / sp; } // beim Fahren: Blick in Fahrtrichtung
    this.scare = Math.max(0, this.scare - dt / 1.1); const sc = this.scare, mate = P[0] === this ? world.holes[1] : world.holes[0];
    if (sc > 0 && mate) { x = mate.x - h.x; z = mate.z - h.z; const l = Math.hypot(x, z) || 1; x /= l; z /= l; }
    const k = 1 - Math.exp(-13 * dt); this.gx += (x - this.gx) * k; this.gz += (z - this.gz) * k;
    if ((this.blink -= dt) < -.13) this.blink = 1.8 + Math.random() * 3; this.squint = Math.max(0, this.squint - dt); this.gulp = Math.max(0, this.gulp - dt * 4);
    if (sc > 0) this.blink = 1; const want = sc > 0 ? -.1 : asleep || this.blink < 0 ? 1 : y > .15 ? .1 + y * .85 : this.idle > SLEEP - 3 ? .6 : this.squint > 0 ? .45 : .08; this.lid += (want - this.lid) * (1 - Math.exp(-(asleep ? 5 : y ? 9 : 30) * dt));
    this.face.position.set(h.x, e * .72 + (asleep && !calm ? Math.sin(now / 700) * .06 : 0), h.z - r * 1.04 - e * .55); this.face.scale.set(e, e * (1 + this.gulp * .3 + y * .18), e); this.face.rotation.x = -y * .3;
    const hop = sc > .55 ? Math.sin((1 - sc) / .45 * Math.PI) : 0; if (sc > 0) { const w = 1 + .22 * Math.min(1, sc * 3); this.face.scale.multiplyScalar(w); if (!calm) { this.face.position.y += hop * e * 1.5; this.face.position.x += Math.sin(sc * 60) * e * .1 * sc; } }
    this.bang.visible = sc > 0; if (sc > 0) { this.bang.position.set(h.x, this.face.position.y + e * 2.2, this.face.position.z - e * 1.6); this.bang.scale.setScalar(e * 3.4 * Math.min(1, (1 - sc) * 12 + .3)); this.bang.material.opacity = Math.min(1, sc * 4); }
    this.tongue.visible = y > .02; if (this.tongue.visible) { this.tongue.position.set(h.x, -r * .5, h.z + r * .5); this.tongue.scale.set(r * .5, r * .16, r * .42 * y); }
    // Z steigen über den Augen auf, werden größer und verblassen
    this.zs.forEach((z, i) => {
      z.visible = sleeps && (state === 'play' || state === 'pause'); if (!z.visible) return; const a = this.idle - SLEEP - i * 1.1, u = calm ? .2 + i * .27 : (a % 3.3) / 3.3; if (a < 0 && !calm) { z.visible = false; return; }
      const up = e * (1.5 + u * 5.2); z.position.set(h.x + e * (1.2 + u * 2 + (calm ? 0 : Math.sin(u * 9 + i) * .35)), this.face.position.y + up * .75, this.face.position.z - up * .5);
      z.scale.setScalar(e * (1.5 + u * 2.2)); z.material.opacity = Math.min(1, u * 7, (1 - u) * 3.5); z.material.rotation = calm ? 0 : Math.sin(u * 7 + i) * .22;
    });
    // Blick vom Bild aus gerechnet: Mitte = zur Kamera, dann kräftig nach links/rechts/oben/unten ausgelenkt
    const c = Math.cos(.68), q = Math.sin(.68); gaze.set(this.gx * q, .83 * c - this.gz * q * .56, .56 * c + this.gz * q * .83).normalize();
    for (const { look, cap } of this.eyes) { look.visible = this.lid < .8; look.children[0].scale.set(sc > 0 ? .62 : 1, sc > 0 ? .62 : 1, .35); look.quaternion.setFromUnitVectors(ahead, gaze); cap.rotation.x = -1.7 + Math.min(0, this.gz) * .35 * (1 - this.lid) + this.lid * 2; }
  }
}
const P = [new Figure('Paul', '#8a55cc', '#fff8ea'), new Figure('Levi', '#ff7f27', '#ffe2a8')];

/* ---------- Bildchen für die Ziele ---------- */
const icons = {}, spot = {}; // spot: Bildpunkte auf der Karte für Stellen am Kipper und Bagger
{ const s = new T.Scene(), c = new T.PerspectiveCamera(28, 1, .1, 60); s.add(new T.HemisphereLight(0xffffff, 0xc9a98a, .85)); const l = new T.DirectionalLight(0xffffff, .8); l.position.set(-2, 4, 3); s.add(l);
  gl.setPixelRatio(1); gl.setSize(160, 160, false); gl.setClearColor(0, 0);
  for (const k in Toys) { const d = Toys[k], m = new T.Mesh(geo(d, d.colors[0]), mat); s.add(m); const steh = g => g.rotateX(Math.PI / 2 - .12).rotateZ(1.05).rotateY(.3); /* schräg, Saiten nach vorn */ if (k === 'ukulele') m.geometry = steh(m.geometry.clone()); m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere, q = b.radius * (k === 'trompete' ? 4.8 : k === 'floete' ? 4.4 : k === 'ukulele' ? 3.75 : 4.1);
    c.position.set(b.center.x + q * .42, b.center.y + q * .45, b.center.z + q * .8); c.lookAt(b.center); gl.render(s, c); icons[k] = canvas.toDataURL();
    const extra = (key, arg) => { const g = merge(d.look(d.colors[0], arg).map(part)); g.translate(-d.com[0], -d.com[1], -d.com[2]); m.geometry = g; gl.render(s, c); icons[key] = canvas.toDataURL(); };
    if (k === 'vogel') { extra('unterhose', { geste: 'jubel' }); // beim Jazz-Solo: 8 Bilder rennen, 4 Bilder ratlos stehen, Einfall, Schneidersitz, wieder Vogel
      const N = 200, e = document.createElement('canvas'), x = e.getContext('2d'); e.width = 15 * N; e.height = N; gl.setSize(N, N, false); c.position.sub(b.center).multiplyScalar(1.1).add(b.center);
      for (let i = 0; i < 15; i++) { m.rotation.y = i < 8 ? 1.25 : .5; extra('unterhose_', i < 8 ? { lauf: i / 8 * Math.PI * 2, kopf: -.25 } : [{ kopf: .8 }, { kopf: -.8 }, { geste: 'kratz', kopf: -.3 }, { geste: 'ratlos', kopf: .15 }, { geste: 'aha' }, { geste: 'lotus' }, undefined][i - 8]); x.drawImage(canvas, i * N, 0, N, N); }
      icons.rennt = e.toDataURL(); delete icons.unterhose_; m.rotation.y = 0; gl.setSize(160, 160, false); }
    if (k === 'astronaut') { // 16 Bilder: er schwebt
      const strip = document.createElement('canvas'), x = strip.getContext('2d'); strip.width = 16 * 160; strip.height = 160; c.position.sub(b.center).multiplyScalar(1.22).add(b.center);
      for (let i = 0; i < 16; i++) { extra('float', i / 16 * Math.PI * 2); x.drawImage(canvas, i * 160, 0, 160, 160); } icons.float = strip.toDataURL();
    }
    if (k === 'ukulele') { m.geometry = steh(merge(d.look('#e3a652', 'gitarre').map(part))); m.geometry.computeBoundingSphere(); const u = m.geometry.boundingSphere, r = u.radius * 3.75; c.position.set(u.center.x + r * .42, u.center.y + r * .45, u.center.z + r * .8); c.lookAt(u.center); gl.render(s, c); icons.gitarre = canvas.toDataURL(); } // Gitarre fürs Buch
    if (k === 'trex') { const o = [c.position.clone(), c.quaternion.clone()]; [0, .5, 1].forEach((n, i) => { const g = merge(d.look(d.colors[0], n).map(part)); m.geometry = g; c.position.set(5.2, 2.5, 3.9); c.lookAt(.42, 2.28, 0); gl.render(s, c); icons['trexmaul' + i] = canvas.toDataURL(); }); c.position.copy(o[0]); c.quaternion.copy(o[1]); } // Kopf des T-Rex zum Sprechen: Maul zu, halb und weit offen
    const strip = (key, n, f) => { const e = document.createElement('canvas'), x = e.getContext('2d'); e.width = n * 160; e.height = 160; for (let i = 0; i < n; i++) { f(i); x.drawImage(canvas, i * 160, 0, 160, 160); } icons[key] = e.toDataURL(); };
    if (k === 'trommel') { const g = merge(d.look('#2367d1').map(part)); g.translate(-d.com[0], -d.com[1], -d.com[2]); m.geometry = g; gl.render(s, c); icons.tom = canvas.toDataURL(); // das Tom in der Band: blau
      const bongo = (x, r, h) => [['cyl', '#b5652b', r, r * .72, h, x, h / 2, 0], ['cyl', '#ffc41f', r * 1.06, r * 1.06, h * .14, x, h * .9, 0], ['cyl', '#f3dcae', r * .96, r * .96, h * .08, x, h * .98, 0]], alle = { bongos: [...bongo(-.85, .8, 1.5), ...bongo(1, 1.05, 1.5), ['box', '#7a4218', .7, .35, .4, 0, .8, 0]], bongo_hoch: bongo(0, .85, 1.5), bongo_tief: bongo(0, 1.2, 1.55) };
      for (const n in alle) { const z = merge(alle[n].map(part)); z.computeBoundingSphere(); const u = z.boundingSphere, r = u.radius * (n === 'bongo_hoch' ? 4.5 : 3.75); m.geometry = z; c.position.set(u.center.x, u.center.y + r * .62, u.center.z + r * .78); c.lookAt(u.center); gl.render(s, c); icons[n] = canvas.toDataURL(); } }
    if (k === 'globus') { // 36 Bilder: nur die Kugel dreht sich um ihre schräge Achse, der Ständer steht still
      const t = d.look(), n = window.Globus.fest, bau = (ps, y) => { const g = merge(ps.map(part)); g.translate(0, -y, 0); return g; }, kugel = new T.Mesh(bau(t.slice(n), 1.4), mat), achse = new T.Vector3(Math.sin(.41), Math.cos(.41), 0); m.geometry = bau(t.slice(0, n), 0).translate(-d.com[0], -d.com[1], -d.com[2]); kugel.position.set(-d.com[0], 1.4 - d.com[1], -d.com[2]); s.add(kugel);
      strip('globus_film', 36, i => { kugel.quaternion.setFromAxisAngle(achse, i / 36 * Math.PI * 2); gl.render(s, c); }); s.remove(kugel); spot.globus = (() => { const o = new T.Vector3(-d.com[0], 1.4 - d.com[1], -d.com[2]), v = o.clone().project(c); return { x: v.x * 33, y: -v.y * 33, r: .8 * 33 / (Math.tan(c.fov * Math.PI / 360) * c.position.distanceTo(o)) }; })(); }
    if (k === 'mondauto') extra('voll', true); // mit Astronaut, fürs Album
    if (k === 'piano') for (let v = 0; v < 6; v++) extra('taste' + v, v);
    if (k === 'floete') for (let v = 0; v < 6; v++) extra('griff' + v, v);
    if (k === 'trompete') for (const v of ['1', '12', '13']) extra('ventil' + v, v);
    const px = (x, y, z) => { const v = new T.Vector3(x - d.com[0], y - d.com[1], z - d.com[2]).project(c); return [v.x * 33, -v.y * 33]; };
    if (k === 'kipper') spot[k] = { haufen: px(-2.55, .3, 0), klappe: px(-1.7, .95, 0), vor: px(1, 0, 0).map((v, i) => v - px(0, 0, 0)[i]) };
    if (k === 'bagger') spot[k] = { haufen: px(3.05, .25, -.25), klappe: px(2.75, 1.2, -.3), vor: px(1, 0, 0).map((v, i) => v - px(0, 0, 0)[i]) };
    if (k === 'bagger') strip('bagger_film', 32, i => { // 24 Bilder rundherum, dann Schaufel auskippen
      if (i > 23) { m.rotation.y = 0; m.position.set(0, 0, 0); const f = (i - 23) / 8; const g = merge(d.look(d.colors[0], f * 1.75, Math.max(0, f * 1.6 - .6)).map(part)); g.translate(-d.com[0], -d.com[1], -d.com[2]); m.geometry = g; return gl.render(s, c); }
      m.rotation.y = i / 24 * Math.PI * 2; m.position.copy(b.center).sub(b.center.clone().applyAxisAngle(new T.Vector3(0, 1, 0), m.rotation.y)); gl.render(s, c);
    });
    if (k === 'kipper') { // 8 Bilder Mulde hoch, 7 ausschütten, 5 wieder runter
      strip('kipper_film', 20, i => { const tip = i < 8 ? i / 8 * .8 : i < 15 ? .85 : (19 - i) / 5 * .85, out = i < 8 ? i * .015 : i < 14 ? .1 + (i - 8) * .15 : 1; const g = merge(d.look(d.colors[0], tip, out).map(part)); g.translate(-d.com[0], -d.com[1], -d.com[2]); m.geometry = g; gl.render(s, c); });
      m.geometry = merge([['sph', '#6b4226', 1.5, 0, 0, 0, [1.25, .75, 1]], ['sph', '#7d5232', .9, -.7, .5, .5, [1, .7, 1]], ['sph', '#8a5c39', .7, .6, .55, .6, [1, .7, 1]], ['sph', '#7d5232', .6, .1, 1, .2, [1, .7, 1]]].map(part)); gl.render(s, c); icons.haufen = canvas.toDataURL();
    }
    s.remove(m); }
  $('i-kid').src = icons.teddy; $('i-big').src = icons.rakete; }

// Seitenansicht für das Minispiel: Teile, Ausschnitt [x0, y0, x1, y1], Punkte je Meter, Blickrichtung
function shot(parts, [x0, y0, x1, y1], px, dir) {
  const s = new T.Scene(), w = x1 - x0, h = y1 - y0, c = new T.OrthographicCamera(-w / 2, w / 2, h / 2, -h / 2, .1, 60), m = new T.Mesh(merge(parts.map(part)), mat), l = new T.DirectionalLight(0xffffff, .55), at = new T.Vector3((x0 + x1) / 2, (y0 + y1) / 2, 0); l.position.set(-2, 4, 3); s.add(new T.HemisphereLight(0xffffff, 0xa892b8, .8), l, m);
  c.position.copy(at).add(new T.Vector3(...dir).normalize().multiplyScalar(20)); c.lookAt(at); gl.setPixelRatio(1); gl.setSize(Math.round(w * px), Math.round(h * px), false); gl.setClearColor(0, 0); gl.render(s, c);
  const e = document.createElement('canvas'); e.width = canvas.width; e.height = canvas.height; e.getContext('2d').drawImage(canvas, 0, 0); m.geometry.dispose(); return { c: e, x0, y0, x1, y1 };
}

/* ---------- Ton ---------- */
const V = (/\?v=\d+/.exec((document.currentScript || {}).src) || [''])[0]; // Versionsnummer an jeder Tondatei, damit alte und neue Dateien nie gemischt werden
let ac = null, mute = false, lastKnock = 0;
const audio = () => { if (!ac) try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { MERK('Ton einschalten', e); } if (ac && ac.state !== 'running' && ac.state !== 'closed') ac.resume().catch(() => {}); if (ac) loadRoars(); };
function tone(f, f2, len, vol, type, at) {
  if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + (at || 0), o = ac.createOscillator(), g = ac.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len); o.connect(g).connect(bus()); o.start(t); o.stop(t + len);
}

// Rauschen durch ein Filter: Knuspern, Brüllen, Zischen
let hiss = null;
// Zischen der Sprühdose: mit len von allein zu Ende, sonst bis off()
function hissOn(at, len) {
  noise(4000, 4000, .01, .001); if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + (at || 0), o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); o.buffer = hiss; o.loop = true; b.type = 'highpass'; b.frequency.value = 3200;
  g.gain.setValueAtTime(0, ac.currentTime); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .02); const off = e => { g.gain.setTargetAtTime(0, e, .03); o.stop(e + .25); }; o.connect(b).connect(g).connect(bus()); o.start(); if (len) off(t + len); return { off: () => off(ac.currentTime) };
}
function noise(f, f2, len, vol, type, at, q) {
  if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + (at || 0);
  if (!hiss) { hiss = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const o = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); o.buffer = hiss; o.loop = true; b.type = type || 'bandpass'; b.Q.value = q || 1;
  b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
  o.connect(b).connect(g).connect(bus()); o.start(t); o.stop(t + len);
}
// Warme Töne fürs Radio: Bass, E-Piano, Gitarre, Bläser und Vibrafon mit etwas Raumklang statt blanker Pieptöne
const HALLE = new WeakMap(); function halle() {
  const b = bus(); let h = HALLE.get(b); if (h) return h; h = ac.createGain(); h.gain.value = .3; const k = ac.createConvolver(), n = Math.floor(ac.sampleRate * .9), I = ac.createBuffer(2, n, ac.sampleRate); for (const r of [0, 1]) { const d = I.getChannelData(r); let alt = 0; for (let i = 0; i < n; i++) { alt += ((Math.random() * 2 - 1) - alt) * .35; d[i] = alt * (1 - i / n) ** 3; } } k.buffer = I; h.connect(k).connect(b); HALLE.set(b, h); return h;
}
function warm(f, len, vol, art, at) {
  if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + (at || 0), g = ac.createGain(), b = ac.createBiquadFilter(), O = [], osz = (typ, fr, v = 1, ziel = b) => { const o = ac.createOscillator(), h = ac.createGain(); o.type = typ; o.frequency.value = fr; h.gain.value = v; o.connect(h).connect(ziel); O.push(o); return h.gain; }, huelle = (an, laut_, ende) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(laut_, t + an); g.gain.exponentialRampToValueAtTime(.0008, t + ende); return ende; }; let e, raum = 1; b.type = 'lowpass'; b.Q.value = .5;
  if (f < 140) { osz('triangle', f); osz('sine', f * 2, .25); b.frequency.setValueAtTime(900, t); b.frequency.exponentialRampToValueAtTime(260, t + .16); e = huelle(.008, vol * 1.7, len + .16); raum = .15; } // gezupfter Bass
  else if (art === 'sawtooth') { osz('sawtooth', f * .997, .5); osz('sawtooth', f * 1.003, .5); b.frequency.setValueAtTime(f * 1.4, t); b.frequency.linearRampToValueAtTime(Math.min(5200, f * 4.2), t + .05); b.frequency.exponentialRampToValueAtTime(f * 2, t + len + .1); e = huelle(.03, vol * 1.5, len + .14); } // Bläser
  else if (art === 'square') { osz('sine', f); const m = ac.createGain(), o = ac.createOscillator(), h = ac.createGain(); o.frequency.value = f * 2; m.gain.value = 1; h.gain.setValueAtTime(f * 1.3, t); h.gain.exponentialRampToValueAtTime(f * .08, t + .22); o.connect(h).connect(O[0].frequency); O.push(o); b.frequency.value = 3200; e = huelle(.006, vol * 1.9, len + .34); } // E-Piano
  else if (art === 'triangle') { osz('triangle', f); osz('sawtooth', f, .16); b.frequency.setValueAtTime(Math.min(5000, f * 6), t); b.frequency.exponentialRampToValueAtTime(f * 1.5, t + len + .1); e = huelle(.005, vol * 1.6, len + .28); } // Gitarre
  else { osz('sine', f); const s = osz('sine', f * 4, .16); s.setValueAtTime(.16, t); s.exponentialRampToValueAtTime(.002, t + .12); const v = ac.createOscillator(), d = ac.createGain(); v.frequency.value = 4.6; d.gain.value = f * .004; v.connect(d).connect(O[0].frequency); O.push(v); b.frequency.value = 4000; e = huelle(.008, vol * 1.2, len + .3); } // Vibrafon
  b.connect(g); g.connect(bus()); const w = ac.createGain(); w.gain.value = raum; g.connect(w).connect(halle()); for (const o of O) { o.start(t); o.stop(t + e + .02); }
}
// Motor: läuft durch, bis aus() kommt. Zwei Wellen, ein Filter und ein Tuckern
// Zwölf Zylinder: tief und kräftig. Es zählen vor allem der 3., 6., 9. und 12. Oberton der Kurbelwelle, zwei leicht verstimmte Bänke geben das satte Grollen
let v12Form = null, v12Warm = null; const v12Ton = () => {
  if (!v12Form) { const H = [0, .05, .1, .75, .16, .18, 1, .14, .16, .62, .1, .1, .5, .07, .07, .26, .05, .05, .2, 0, 0, .1, 0, 0, .08], s = new Float32Array(H.length), k = new Float32Array(H.length); H.forEach((v, i) => { const a = i * i * .37; s[i] = v * Math.cos(a); k[i] = v * Math.sin(a); }); v12Form = [k, s]; v12Warm = new Float32Array(1025); for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; v12Warm[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); } }
  const w = ac.createPeriodicWave(...v12Form), o = ac.createOscillator(), o2 = ac.createOscillator(), m = ac.createGain(), f_ = ac.createWaveShaper(), b = ac.createBiquadFilter(), h = ac.createBiquadFilter(), g = ac.createGain(); for (const x of [o, o2]) { x.setPeriodicWave(w); x.connect(m); } m.gain.value = .5; f_.curve = v12Warm; b.type = 'lowpass'; b.Q.value = .6; h.type = 'peaking'; h.frequency.value = 190; h.Q.value = .7; h.gain.value = 5; g.gain.value = 0; m.connect(f_).connect(b).connect(h).connect(g).connect(bus()); o.start(); o2.start();
  return { v12: true, setz(w_, f, t, p, v) { const n = ac.currentTime, z = (q, x, k = .1) => q.setTargetAtTime(x, n, k); z(o.frequency, f); z(o2.frequency, f * 1.004); z(b.frequency, t); z(g.gain, mute ? 0 : v, .1); }, aus() { const n = ac.currentTime; g.gain.setTargetAtTime(0, n, .06); for (const x of [o, o2]) x.stop(n + .4); } };
};
const motorTon = v12 => {
  if (!ac || mute || ac.state !== 'running') return null; if (v12) return v12Ton(); const o = ac.createOscillator(), o2 = ac.createOscillator(), lf = ac.createOscillator(), tg = ac.createGain(), am = ac.createGain(), b = ac.createBiquadFilter(), g = ac.createGain(); b.type = 'lowpass'; b.Q.value = 1.2; g.gain.value = 0; tg.gain.value = 0; lf.type = 'triangle'; o.connect(b); o2.connect(b); b.connect(am).connect(g).connect(bus()); lf.connect(tg).connect(am.gain); for (const x of [o, o2, lf]) x.start();
  return { v12: false, setz(w, f, t, p, v) { const n = ac.currentTime, z = (q, x, k = .07) => q.setTargetAtTime(x, n, k); if (o.type !== w) o.type = o2.type = w; z(o.frequency, f); z(o2.frequency, f * 2.02); z(lf.frequency, f / 4); z(b.frequency, t); z(tg.gain, p * .5, .1); z(am.gain, 1 - p * .5, .1); z(g.gain, mute ? 0 : v, .09); }, aus() { const n = ac.currentTime; g.gain.setTargetAtTime(0, n, .06); for (const x of [o, o2, lf]) x.stop(n + .4); } };
};
// Amerikanische Feuerwehr: ein langes Auf- und Abheulen, danach vier schnelle Heuler
const sireneTon = (v = 1) => {
  if (!ac || mute || ac.state !== 'running') return null; const n = ac.currentTime + .03, o = ac.createOscillator(), o2 = ac.createOscillator(), m = ac.createGain(), b = ac.createBiquadFilter(), h = ac.createBiquadFilter(), g = ac.createGain(); o.type = 'sawtooth'; o2.type = 'square'; m.gain.value = .35; b.type = 'lowpass'; b.frequency.value = 2300; b.Q.value = .5; h.type = 'peaking'; h.frequency.value = 1050; h.Q.value = .9; h.gain.value = 6; o.connect(b); o2.connect(m).connect(b); b.connect(h).connect(g).connect(bus());
  let t = 0; const P = [[430, 0], [1180, 1.25], [1180, 1.45], [470, 2.9]]; for (let i = 0; i < 4; i++) P.push([1250, 2.98 + i * .36 + .16], [560, 2.98 + i * .36 + .36]); P.push([380, 5]); for (const x of [o, o2]) { const f = x === o ? 1 : 1.006; x.frequency.setValueAtTime(P[0][0] * f, n); for (const [q, z] of P.slice(1)) x.frequency.exponentialRampToValueAtTime(q * f, n + z); x.start(n); x.stop(n + 5.1); }
  g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(.05 * v, n + .25); g.gain.setValueAtTime(.05 * v, n + 4.4); g.gain.linearRampToValueAtTime(0, n + 5); return { aus() { const j = ac.currentTime; if (j > n + 4.9) return; g.gain.cancelScheduledValues(j); g.gain.setTargetAtTime(0, j, .07); try { o.stop(j + .5); o2.stop(j + .5); } catch (e) { /* Ton schon aus */ } } };
};
// Düse oder Fahrtwind: ein einziges durchgehendes Rauschen ohne Takt und ohne Stöße. Der Puffer ist lang und an der Naht überblendet
let hauch = null; const windTon = () => {
  if (!ac || mute || ac.state !== 'running') return null; if (!hauch) { const R = ac.sampleRate, n = R * 6, x = R, d = new Float32Array(n + x); let a = 0; for (let i = 0; i < n + x; i++) { a += ((Math.random() * 2 - 1) - a) * .3; d[i] = a * 1.6; } hauch = ac.createBuffer(1, n, R); const o = hauch.getChannelData(0); for (let i = 0; i < n; i++) o[i] = i < x ? d[i] * Math.sqrt(i / x) + d[n + i] * Math.sqrt(1 - i / x) : d[i]; }
  const q = ac.createBufferSource(), b = ac.createBiquadFilter(), t = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = hauch; q.loop = true; b.type = 'bandpass'; b.Q.value = .45; t.type = 'lowpass'; t.frequency.value = 1500; g.gain.value = 0; const h = ac.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 240; q.connect(h).connect(b).connect(t).connect(g).connect(bus()); q.start(0, Math.random() * 5);
  return { setz(f, v, k = .35) { const n = ac.currentTime; b.frequency.setTargetAtTime(f, n, k * 1.15); g.gain.setTargetAtTime(mute ? 0 : v, n, k); }, aus() { const n = ac.currentTime; g.gain.setTargetAtTime(0, n, .12); q.stop(n + .8); } };
};
// Reifen: Rauschen durch zwei enge Filter klingt wie Gummi auf Asphalt, dazu ein leiser, zitternder Ton
const reifenTon = () => { // vier Reifen: raues Rauschen durch enge Resonanzen, die nah beieinander liegen und in der Höhe fast fest bleiben. Kein reiner Ton, sonst klingt es wie eine Stimme
  noise(4000, 4000, .01, .001); if (!ac || mute || ac.state !== 'running') return null; const r = ac.createBufferSource(), t = ac.createBiquadFilter(), g = ac.createGain(); r.buffer = hiss; r.loop = true; t.type = 'lowpass'; t.frequency.value = 3200; g.gain.value = 0; t.connect(g).connect(bus());
  const F = [[1, 30, 3.6], [1.09, 34, 3], [1.23, 30, 2.4], [2.06, 26, 1.1], [2.31, 26, .7], [.42, 1.2, .2]].map(([k, q, v]) => { const b = ac.createBiquadFilter(), a = ac.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.value = 760 * k; a.gain.value = v; r.connect(b).connect(a).connect(t); return [b, k]; }); r.start(0, Math.random());
  return { setz(f, v) { const n = ac.currentTime, h = 760 + (f - 760) * .22; for (const [b, k] of F) b.frequency.setTargetAtTime(h * k, n, .12); g.gain.setTargetAtTime(mute ? 0 : v * .25, n, .03); }, aus() { const n = ac.currentTime; g.gain.setTargetAtTime(0, n, .045); r.stop(n + .4); } };
};
// Stimme: Sägezahn durch ein Formantfilter; fs = Tonhöhenverlauf
function voice(fs, len, vol, form, at, wob) {
  if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + (at || 0), o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain();
  o.type = 'sawtooth'; fs.forEach((f, i) => i ? o.frequency.linearRampToValueAtTime(f, t + len * i / (fs.length - 1)) : o.frequency.setValueAtTime(f, t));
  b.type = 'bandpass'; b.Q.value = 2.2; b.frequency.setValueAtTime(form, t); g.gain.setValueAtTime(.001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.04, len / 4)); g.gain.setValueAtTime(vol, t + len * .6); g.gain.linearRampToValueAtTime(.001, t + len);
  if (wob) { const l = ac.createOscillator(), a = ac.createGain(); l.frequency.value = wob; a.gain.value = fs[0] * .3; l.connect(a).connect(o.frequency); l.start(t); l.stop(t + len); }
  o.connect(b).connect(g).connect(bus()); o.start(t); o.stop(t + len);
}
// Dinos aus echten Tierstimmen (gemeinfrei, CC0, von freesound.org), wie beim Film verlangsamt und gemischt:
// trex.mp3 = Schwein (TheAcidRomance, 260640) + Bulle (felix.blume, 202111), dino.mp3 = Kuh (felix.blume, 163727)
// Hupe (krissyeliot 125520), Laster (genel 178402 + 128160), Bagger (fastson 243773), Mondauto (141240), Haustür (TeamKill3r 180147): freesound.org, CC0
// ufo, alien, planet, kegel, fass, rohr, kokos, krebs, seestern: Sirenenpfeife, Flexaton, Gong, Holzblöcke, Bremstrommel, Amboss, Schlitztrommel, Claves, Klangspiel aus der VCSL (CC0)
// stein: Tasten- und Mausklicks (bsumusictech 62594, j1987 95563): freesound.org, CC0
// rim, rim2: Stock flach auf der Schnurtrommel (Cross-Stick), zwei Schläge, VCSL (CC0)
// vogel: Krähe (nigelcoop 75162, freesound.org, CC0), tiefer gestimmt; piano: Klavier (VCSL, CC0); ukulele: Mateusz Dąbrowski (FreePats, CC0), je Ton eine Aufnahme; apfel und ebass (E-Bass) sind berechnet; wuerfel: Kenney Casino Audio (CC0); floete (Sopranblockflöte), kuhglocke: VCSL; trompete: VSCO 2 Community Edition (CC0)
// ente: Mundharmonika-Stimmzunge (VCSL), verbogen; rakete: berechnet + Vorbeiflug (laribum 215447); boot: Welle (vhlam 133863) + Handglocke (VCSL); trommel, hihat, bass, becken, triangel, lok (.mp3): Schnurtrommel, Hi-Hat, Basstrommel, Becken, Triangel und Holz-Lokpfeife aus der Versilian Community Sample Library (CC0)
// gaehn.mp3 ist selbst berechnet, schnarch.mp3 = Erik Pritzens, 151557 (CC0)
const beasts = { trex: 'trex.mp3', dino: 'dino.mp3' }, clips = { ...beasts, gaehn: 'gaehn.mp3', schnarch: 'schnarch.mp3', trommel: 'trommel.mp3', rim: 'rim.mp3', rim2: 'rim2.mp3', hihat: 'hihat.mp3', bass: 'bass.mp3', becken: 'becken.mp3', triangel: 'triangel.mp3', bongo_hoch: 'bongo_hoch.mp3', bongo_tief: 'bongo_tief.mp3', ente: 'ente.mp3', huch: 'huch.mp3', lok: 'lok.mp3', stein: 'stein.mp3', wuerfel: 'wuerfel.mp3', apfel: 'apfel.mp3', triangel_lang: 'triangel_lang.mp3', becken_lang: 'becken_lang.mp3', hihat_lang: 'hihat_lang.mp3', trommel_lang: 'trommel_lang.mp3', vogel: 'vogel.mp3', hihat_zu: 'hihat_zu.mp3', kuhglocke: 'kuhglocke.mp3', floete_c: 'floete_c.mp3', floete_g: 'floete_g.mp3', trompete_c: 'trompete_c.mp3', trompete_g: 'trompete_g.mp3', ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['ukulele_' + i, `ukulele_${i}.mp3`])), ...Object.fromEntries([0, 1, 2, 3, 4, 5].map(i => ['ebass_' + i, `ebass_${i}.mp3`])), piano_c: 'piano_c.mp3', piano_g: 'piano_g.mp3', ...Object.fromEntries('auto kipper bagger mondauto rakete ufo alien planet kegel fass rohr kokos krebs seestern boot haus'.split(' ').map(k => [k, k + '.mp3'])) }, roars = {}, raw = {};
for (const k in clips) raw[k] = fetch(clips[k] + V).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(e => { MERK('Klang ' + k, e); return null; });
function loadRoars() { if (!roars.stimme) loadVoice(); for (const k in clips) if (!(k in roars)) { roars[k] = null; raw[k].then(d => d && ac.decodeAudioData(d, b => { roars[k] = b; }, () => {})); } }
// Alles läuft über einen Regler: im Lochspiel leise, im Album normal
let sum = null, laut = 1; function bus() { if (!sum || sum.context !== ac) { sum = ac.createGain(); sum.gain.value = laut; sum.connect(ac.destination); } return sum; }
function pegel() { const l = $('veil').hidden && !(hop && hop.on) ? .42 : 1; if (l !== laut) { laut = l; if (ac) bus().gain.setTargetAtTime(l, ac.currentTime, .05); } }
// Regler am Mischpult in Miami: Tonhöhe, Lautstärke und Echo für das, was der andere gerade spielt
let umweg = null, mischSumme = null; function mischBus() { // viele Instrumente auf einmal: sanft begrenzen, damit nichts verzerrt
  if (!mischSumme || mischSumme.context !== ac) { const g = mischSumme = ac.createGain(), k = ac.createDynamicsCompressor(), aus = ac.createGain(); g.gain.value = .9; k.threshold.value = -9; k.knee.value = 6; k.ratio.value = 14; k.attack.value = .002; k.release.value = .14; aus.gain.value = 1; g.connect(k).connect(aus).connect(bus()); } return mischSumme;
}
let regieFest, echoWeg = null; function echoBus() { if (!echoWeg || echoWeg.context !== ac) { const d = ac.createDelay(1), z = ac.createGain(); echoWeg = ac.createGain(); d.delayTime.value = .27; z.gain.value = .42; echoWeg.connect(d); d.connect(z).connect(d); d.connect(bus()); } return echoWeg; }
let regie = null, regieJetzt = false; const regieLaeuft = new Set();
function regler(w) { // w: { ton: Halbtöne, laut: 0 bis 1.5, echo: 0 bis 1 } oder null
  if (!ac) return; const t = ac.currentTime; if (!w) { if (regie) for (const o of regieLaeuft) o.playbackRate.setTargetAtTime(o.f0, t, .04); if (regie) { const R = regie; R.an.gain.setTargetAtTime(1, t, .04); R.nass.gain.setTargetAtTime(0, t, .1); } if (regie) regie.w = null; return; }
  if (!regie || regie.an.context !== ac) { const an = ac.createGain(), nass = ac.createGain(), d = ac.createDelay(1), z = ac.createGain(); d.delayTime.value = .27; z.gain.value = .42; nass.gain.value = 0; an.connect(bus()); an.connect(nass).connect(d); d.connect(z).connect(d); d.connect(bus()); regie = { an, nass, w }; }
  regie.w = w; regie.an.gain.setTargetAtTime(w.laut, t, .02); regie.nass.gain.setTargetAtTime(w.echo * .7, t, .03); for (const o of regieLaeuft) o.playbackRate.setTargetAtTime(o.f0 * 2 ** (w.ton / 12), t, .025);
}
function anRegler(o, g, f) {
  if (regieFest !== undefined) { // aus einer Aufnahme: so, wie die Regler beim Spielen standen, egal wie sie jetzt stehen
    const [ton, laut_, echo] = regieFest.r || [0, 1, 0], t = ac.currentTime, l = ac.createGain(); o.playbackRate.setValueAtTime(f * 2 ** (ton / 12), t); for (const [dt, z] of regieFest.g || []) o.playbackRate.setTargetAtTime(f * 2 ** (z / 12), t + dt / 1000, .025); l.gain.value = laut_; g.connect(l).connect(bus()); if (echo > 0) { const e = ac.createGain(); e.gain.value = echo * .7; l.connect(e).connect(echoBus()); } return;
  }
  if (!regie || !regie.w || regie.an.context !== ac) return g.connect(bus()); o.f0 = f; o.playbackRate.setValueAtTime(f * 2 ** (regie.w.ton / 12), ac.currentTime); regieLaeuft.add(o); o.addEventListener('ended', () => regieLaeuft.delete(o)); g.connect(regie.an); }
let rimNr = 0; function roar(k, vol, rate, when, exact) {
  if (k === 'rim' && roars.rim2 && rimNr++ % 2) k = 'rim2'; // zwei Aufnahmen im Wechsel, damit nicht jeder Klack gleich klingt
  if (!ac || mute || ac.state !== 'running') return; if (!roars[k]) { if (k in beasts) voice([110, 150, 80], .8, .7, 420, 0, 24); return null; } // noch nicht geladen
  const o = ac.createBufferSource(), g = ac.createGain(); o.buffer = roars[k]; const f = (rate || 1) * (exact ? 1 : .96 + Math.random() * .08), t = when || ac.currentTime; o.playbackRate.setValueAtTime(f, t); if (!rate) { o.playbackRate.linearRampToValueAtTime(f * 1.12, t + .3); o.playbackRate.linearRampToValueAtTime(f * .82, t + 1.1); } g.gain.value = vol; o.connect(g); if (regieJetzt) anRegler(o, g, f); else g.connect(umweg || bus()); o.start(when || 0); o.vol = g.gain; return o;
}
// Flöte und Trompete: sechs Töne C D E F G A aus je zwei Aufnahmen (c, g = deren echte Tonhöhe in Hz)
const winds = { floete: { c: 660.88, g: 830.69, base: 523.25, vol: .32 }, trompete: { c: 311.06, g: 392.69, base: 261.63, vol: .34 }, piano: { c: 261.63, g: 392, base: 261.63, vol: .66 }, ukulele: { vol: .75 }, ebass: { vol: .9 } }, NOTE = [0, 2, 4, 5, 7, 9], isWind = k => /^(floete|trompete|piano|ukulele|ebass)\d$/.test(k), tileOf = k => k.replace(/\d$/, '');
function blow(k, when) { const w = winds[tileOf(k)], n = +k.slice(-1), s = n > 3 ? 'g' : 'c'; if (!w.c) return roar(tileOf(k) + '_' + n, w.vol, 1, when, true); return roar(tileOf(k) + '_' + s, w.vol, w.base * 2 ** (NOTE[n] / 12) / w[s], when, true); }
// Trompete: gedrückte Ventile je Ton, wie beim echten Griff (C und G gehen ohne Ventil)
const GRIP = ['', '13', '12', '1', '', '12']; const gripEnd = {};
function valves(k, sec) { const t = tileOf(k), im = $('stickers').querySelector(`[data-k=${t}] img`); if (!im) return; clearTimeout(gripEnd[t]); const n = k.slice(t.length), v = !n ? '' : t === 'piano' ? 'taste' + n : t === 'floete' ? 'griff' + n : GRIP[+n] && 'ventil' + GRIP[+n]; im.src = icons[v || t]; if (sec) gripEnd[t] = setTimeout(valves, Math.max(sec, t === 'floete' ? 1.6 : 0) * 1000, t); } // Trompete drückt Ventile, Piano Tasten
const cut = (o, v, at, c) => { o.vol.setValueAtTime(v, at); o.vol.setTargetAtTime(0, at, c); o.stop(at + c * 7); };
function tune(w) { if (!ac) return; [0, 2, 4].forEach((n, i) => { const t = ac.currentTime + .02 + i * .13, o = blow(w + n, t); if (o) cut(o, winds[w].vol, t + (i < 2 ? .11 : .3), .03); }); } // beim Schlucken: kleiner Tusch
// Triangel, Becken und Hi-Hat klingen im Album, solange man drückt, und klingen von allein aus. Loslassen dämpft wie eine Hand;
// der Hi-Hat ist gedrückt offen und klappt beim Loslassen hörbar zu
const rings = new Map();
// Stock flach auf der Trommel: Ein Finger bleibt liegen, jeder weitere Tipp klackt hell am Rand (Rimclick). Zwei Kinder in der Band stören sich dabei nicht
const stock = new Set(), seite = id => typeof id === 'string' ? id.split('-')[0] : '', stockBild = id => { const a = [...stock].some(x => seite(x) === seite(id)), g = seite(id), b = g ? document.querySelector(g === 'misch' ? '#misch .schlag' : g.startsWith('kl') ? `#miami .satz.s${g.slice(-1)} .klang [data-t=trommel]` : `#band .h${g.slice(-1)} [data-t=trommel]`) : $('stickers').querySelector('[data-k=trommel]'); if (b) b.classList.toggle('stock', a); };
function rimclick(id, st) {
  if (!ac || typeof id === 'string' && !/^(band|misch|kl\d)/.test(id)) return false; // nicht beim Abspielen einer Aufnahme
  for (const [i, x] of rings) if (i !== id && x.k === 'trommel' && seite(i) === seite(id) && typeof i === typeof id && ac.currentTime - x.t > .3) { ringOff(i); stock.add(i); stockBild(i); }
  if (![...stock].some(i => i !== id && typeof i === typeof id && seite(i) === seite(id))) return false; sounds.rim(st); return true;
}
// Über das Bongo wischen: ein Rauschen, das so lange klingt, wie der Finger sich bewegt. Schneller = lauter und heller
const reiben = new Map();
function reib(id, k, v, st = 1) { // st: Mitte laut, Rand leise, wie beim Schlagen
  if (!ac || mute || ac.state !== 'running') return; noise(4000, 4000, .01, .001); const t = ac.currentTime, tief = k === 'bongo_tief'; let R = reiben.get(id);
  if (!R) { const o = ac.createBufferSource(), g = ac.createGain(), a = ac.createBiquadFilter(), h = ac.createBiquadFilter(), hg = ac.createGain(), ag = ac.createGain(); o.buffer = hiss; o.loop = true; a.type = h.type = 'bandpass'; a.Q.value = 7; h.Q.value = .8; ag.gain.value = 2.6; hg.gain.value = .5; g.gain.value = 0; o.connect(a).connect(ag).connect(g); o.connect(h).connect(hg).connect(g); g.connect(bus()); o.start(); reiben.set(id, R = { o, g, a, h }); }
  v = Math.min(1, v); R.a.frequency.setTargetAtTime((tief ? 210 : 330) * (1 + .5 * v), t, .03); R.h.frequency.setTargetAtTime((tief ? 1100 : 1700) * (1 + .8 * v), t, .03); R.g.gain.cancelScheduledValues(t); R.g.gain.setTargetAtTime((.12 + .5 * v) * st, t, .02); R.g.gain.setTargetAtTime(0, t + .07, .05);
}
function reibAus(id) { const R = reiben.get(id); if (!R) return; reiben.delete(id); const t = ac.currentTime; R.g.gain.cancelScheduledValues(t); R.g.gain.setTargetAtTime(0, t, .03); R.o.stop(t + .3); }
let klack = false; function ringOn(id, k, st = 1) { ringOff(id); klack = k === 'trommel' && rimclick(id, st); if (klack) return true; const w = isWind(k), d = k === 'trommel', o = w ? blow(k) : d ? wirbel(ac && ac.currentTime, st) : roar(k + '_lang', .4 * st, 1); if (!o) return false; if (w && /^[tpf]/.test(k)) valves(k); rings.set(id, { o, k, t: ac.currentTime, v: w ? winds[tileOf(k)].vol : (d ? .7 : .4) * st, st, dance: d && !calm ? setTimeout(dance, WIRBEL * 1000, 1) : 0 }); return true; }
function wirbel(t, st = 1) { const o = roar('trommel', .7 * st, 1, t); return o && roar('trommel_lang', .7 * st, 1, t + WIRBEL, true); } // erst der Schlag, dann der Wirbel
const WIRBEL = .45, dance = on => { const b = $('stickers').querySelector('[data-k=trommel]'); if (b) b.classList.toggle('dance', !!on); };
function ringOff(id) {
  if (stock.delete(id)) stockBild(id); reibAus(id);
  const x = rings.get(id); if (!x) return; rings.delete(id); if (isWind(x.k) && /^[tpf]/.test(x.k)) valves(x.k, .2); if (x.k === 'trommel') { clearTimeout(x.dance); dance(0); } const n = ac.currentTime, drum = x.k === 'trommel', tap = n - x.t < (drum ? WIRBEL + .05 : .3), hat = x.k === 'hihat', w = isWind(x.k), at = tap && drum ? n : tap ? Math.max(hat || w ? n : 0, x.t + (hat ? .05 : w ? x.k[0] === 'u' ? 1.5 : /^[pe]/.test(x.k) ? .55 : .24 : .55)) : n, c = hat ? .035 : w ? x.k[0] === 'u' ? tap ? .35 : .12 : /^[pe]/.test(x.k) ? .11 : .045 : drum ? .03 : tap ? .16 : .06; if (hat && !tap) roar('hihat_zu', .35 * x.st, 1);
  if (x.h && loop === x.loop) { loop.fresh[x.h] = Math.max(x.next, n); if (!tap && hits().some(h => baseOf(h) === x.h)) putHit(x.h, Math.max(drum ? 2 : 1, Math.min(14, steps(), Math.round((n - x.t) / HALF)))); }
  cut(x.o, x.v, at, c); if (!loop && !(band && band.on) && !(misch && misch.on) && !$('v-album').hidden && (!w || x.name)) nameLater(tileOf(x.k));
}
const stomp = big => { tone(big ? 95 : 120, 38, .16, .3); noise(big ? 260 : 340, 90, .12, .5, 'lowpass'); };
const crunch = (n, f) => { for (let i = 0; i < n; i++) noise(f, f * .6, .07, .5, 'bandpass', i * .11, 1.5); };
const munch = () => { for (let i = 0; i < 3; i++) { voice([170, 120], .11, .4, 600, i * .16); noise(900, 500, .06, .2, 'bandpass', i * .16); } };
const sounds = {
  murmel: () => { tone(2100, 2000, .16, .13); tone(3150, 3050, .1, .06); },
  wuerfel: () => roar('wuerfel', .5, 1),
  stein: () => roar('stein', .6, 1),
  radierer: () => [0, .13, .26].forEach((t, i) => noise(i % 2 ? 1500 : 1100, i % 2 ? 1000 : 1700, .12, .3, 'bandpass', t, 1.2)),
  spray: () => { [0, .09, .17, .27].forEach((t, i) => noise(3600 + i % 2 * 700, 3300, .03, .5, 'bandpass', t, 7)); hissOn(.38, .4); },
  vogel: () => roar('vogel', .55, 1),
  stift: () => [0, .08, .16].forEach(t => noise(3800, 5200, .06, .25, 'bandpass', t, 2)),
  kegel: () => roar('kegel', .45, 1),
  ente: () => roar('ente', .5, .95 + Math.random() * .1),
  ball: () => { tone(160, 420, .13, .25); tone(190, 380, .1, .14, 'sine', .16); },
  buch: () => { noise(700, 2200, .12, .35); noise(260, 120, .12, .6, 'lowpass', .13); },
  auto: () => roar('auto', .45, 1),
  teddy: () => voice([150, 210, 130], .5, .5, 480, 0, 9),
  trommel: (st = 1) => roar('trommel', .7 * st, 1),
  hihat: (st = 1) => roar('hihat', .5 * st, 1),
  bass: (st = 1) => roar('bass', .85 * st, 1),
  tom: (st = 1) => roar('bass', .8 * st, 1.85), // Tom in der Band: rund und tiefer als die Trommel, heller als die Basstrommel
  becken: (st = 1) => roar('becken', .4 * st, 1),
  fernseher: () => { noise(1500, 700, .04, .4, 'bandpass'); tone(70, 110, .45, .14, 'sine', .05); noise(3200, 2600, .3, .08, 'bandpass', .12); }, // Schalter, Brummen, Rauschen
  globus: () => { noise(700, 1500, .42, .1, 'bandpass'); for (const t of [0, .05, .11, .18, .27, .38]) noise(2600, 1800, .02, .16, 'bandpass', t); }, // dreht sich und klickert aus
  rim: (st = 1) => roar('rim', .8 * st, 1), bongo_hoch: (st = 1) => roar('bongo_hoch', .9 * st, 1), bongo_tief: (st = 1) => roar('bongo_tief', .9 * st, 1),
  triangel: () => roar('triangel', .4, 1), kuhglocke: () => roar('kuhglocke', .45, 1),
  floete: () => tune('floete'), trompete: () => tune('trompete'), piano: () => tune('piano'), ukulele: () => { if (ac) [4, 0, 2].forEach((n, i) => blow('ukulele' + n, ac.currentTime + .02 + i * .04)); }, // einmal schrammeln: G C E
 
  mikro: () => { [0, .14].forEach(t => noise(500, 200, .06, .5, 'lowpass', t)); tone(1500, 1700, .3, .05, 'sine', .3); },
  rakete: () => roar('rakete', .55, 1),
  haus: () => roar('haus', .55, 1),
  kochen: () => { noise(500, 1100, .12, .22, 'lowpass'); [0, .13].forEach((t, i) => tone(1180 + i * 390, 1180 + i * 390, .3, .08, 'triangle', .08 + t)); },
  zahlen: () => { roar('wuerfel', .35, .8); [0, 4, 7].forEach((n, i) => { const f = 523 * 2 ** (n / 12); tone(f, f, .12, .1, 'triangle', .1 + i * .1); }); },
  keks: () => crunch(2, 2600),
  apfel: () => roar('apfel', .6, 1),
  donut: munch,
  burger: () => { munch(); crunch(2, 1500); },
  torte: () => { munch(); [523, 523, 587, 523, 698].forEach((f, i) => tone(f, f, .16, .12, 'triangle', .5 + i * .15)); },
  waggon: () => [0, .1, .28, .38].forEach(t => noise(900, 500, .05, .7, 'bandpass', t, 4)),
  lok: () => roar('lok', .5, 1),
  kokos: () => roar('kokos', .5, 1),
  seestern: () => roar('seestern', .35, 1),
  krebs: () => roar('krebs', .5, 1),
  eimer: () => { tone(300, 230, .12, .2, 'triangle'); noise(4200, 2500, .25, .2, 'bandpass', .08); },
  boot: () => roar('boot', .45, 1),
  burg: () => { noise(1800, 300, .7, .5, 'lowpass'); [523, 659, 784].forEach((f, i) => tone(f, f, .14, .09, 'square', i * .13)); },
  huetchen: () => tone(260, 520, .14, .22, 'triangle'),
  helm: () => { tone(760, 700, .07, .22, 'triangle'); tone(740, 690, .07, .16, 'triangle', .12); },
  fass: () => roar('fass', .55, 1),
  rohr: () => roar('rohr', .45, 1),
  kipper: () => roar('kipper', .5, 1),
  bagger: () => roar('bagger', .5, 1),
  mondstein: () => { [523, 659, 784, 1047].forEach((f, i) => tone(f, f * 1.03, .5, .09, 'sine', i * .11)); tone(1950, 2500, .3, .04, 'sine', .4); },
  alien: () => roar('alien', .35, 1),
  astronaut: () => { noise(2200, 1800, .4, .15, 'bandpass', 0, 3); tone(1200, 1200, .12, .1, 'sine', .4); },
  satellit: () => [0, .14, .28].forEach((t, i) => tone(i === 1 ? 1400 : 1050, i === 1 ? 1400 : 1050, .09, .1, 'square', t)),
  mondauto: () => { if (!save.seat || $('v-album').hidden) { [0, .2].forEach(t => tone(1040, 1040, .11, .13, 'square', t)); return; } roar('mondauto', .4, .62); tone(55, 125, .8, .2, 'triangle'); [.3, .62, 1.05].forEach(t => noise(190, 90, .09, .4, 'lowpass', t)); }, // allein piept es nur, mit Astronaut brummt und hoppelt es los
  ufo: () => roar('ufo', .45, 1),
  planet: () => roar('planet', .55, 1),
  dino: () => roar('dino', .6),
  trex: () => { roar('trex', .5, 1.62); voice([330, 520, 430, 300], .5, .22, 1150, .05, 26); voice([620, 880, 700], .16, .14, 1700, .62); } // Dino-Kind: hell und kurz, zum Schluss ein Kiekser
};
const burp = late => voice([115, 135, 88, 60], .42, .9, 380, late || .45, 32);
// Vorlesen mit der Stimme des Geräts; ohne Stimme bleibt das Spiel trotzdem verständlich
/* ---------- Stimme: eigene Tondateien, damit es überall spricht (Verzeichnis: stimmen.js) ---------- */
const norm = t => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const Mund = {
  run: 0, live: [], teile: [], end: 0, tail: Promise.resolve(), files: {}, clips: {}, bad: '',
  adr: (l, i) => `stimme_${l}_${i}.mp3?${StimmTeile[l][i][1]}`, // die Kennung ändert sich nur, wenn sich das Stück ändert
  lager() { return this.lager_ || (this.lager_ = (window.caches ? caches.open('lochi-stimmen') : Promise.resolve(null)).catch(() => null)); }, // bleibt auf dem Gerät, auch nach dem Schließen
  async hol(l, i, leise) { // erst im Lager nachsehen, sonst aus dem Netz und gleich einlagern
    const u = this.adr(l, i), c = await this.lager(), da = c && await c.match(u).catch(() => null); if (da) return leise ? null : da.arrayBuffer(); const r = await fetch(u, leise ? { priority: 'low' } : {}); if (!r.ok) throw new Error('Stimme ' + r.status);
const d = await r.arrayBuffer(); if (c) { const p = c.put(u, new Response(d.slice(0), { headers: { 'content-type': 'audio/mpeg' } })).catch(() => { this.voll = true; }); if (leise) await p; } return leise ? null : d; },
  load(l, i) { const k = l + '_' + i; return this.files[k] || (this.files[k] = this.hol(l, i).catch(() => new Promise(ok => setTimeout(ok, 700)).then(() => this.hol(l, i))).catch(e => { if (navigator.onLine) MERK('Stimme ' + k, e); this.files[k] = null; return null; })); }, // nur das Stück, in dem der Satz steckt; klappt es nicht, ein zweites Mal
  wlan() { const n = navigator.connection; return !!n && !n.saveData && (n.type === 'wifi' || n.type === 'ethernet'); },
  async vorrat(alles) { // im WLAN nach und nach alle Stücke auf das Gerät holen, eins nach dem anderen; ohne WLAN hört es sofort auf
    if (this.holt || !window.StimmTeile || !alles && !this.wlan()) return; this.holt = true; try { const c = await this.lager(); if (!c) return; const soll = new Set(); for (const l in StimmTeile) StimmTeile[l].forEach((_, i) => soll.add(new URL(this.adr(l, i), location.href).href)); for (const r of await c.keys()) if (!soll.has(r.url)) await c.delete(r); // alte Stücke weg
      for (const l in StimmTeile) for (let i = 0; i < StimmTeile[l].length; i++) { while (document.hidden) await new Promise(ok => setTimeout(ok, 3000)); if (!alles && !this.wlan() || this.voll) return; await this.hol(l, i, true); await new Promise(ok => setTimeout(ok, 120)); } } catch (e) { /* Netz weg: beim nächsten Mal geht es hier weiter */ } finally { this.holt = false; } },
  vor(l) { if (window.StimmTeile && StimmTeile[l]) this.load(l, 0); }, // schon mal das erste Stück holen
  parts(l, t) { // Satz aus den längsten bekannten Stücken zusammensetzen
    const all = (window.Stimmen || {})[l]; if (!all) return null; const w = norm(t).split(' '), out = []; for (let i = 0; i < w.length;) { let j = w.length; while (j > i && !(w.slice(i, j).join(' ') in all)) j--; if (j === i) return null; out.push(w.slice(i, j).join(' ')); i = j; } return out; },
  async clip(l, p) { const id = l + p; if (this.clips[id]) return this.clips[id]; const [q, n] = Stimmen[l][p], t = StimmTeile[l], i = t.findLastIndex(s => s[0] <= q), d = await this.load(l, i); if (!d) return null; const a = q - t[i][0]; return this.clips[id] = await new Promise(ok => { ac.decodeAudioData(d.slice(a, a + n), ok, () => ok(null)); }); },
  hush() { this.run++; this.end = 0; this.teile = []; for (const o of this.live) try { o.stop(0); } catch (e) { /* Ton schon aus */ } this.live = []; this.tail = Promise.resolve(); if (window.speechSynthesis) speechSynthesis.cancel(); },
  dauer(l, t) { const p = this.parts(l, t); return p ? p.reduce((s, q) => s + Stimmen[l][q][1] / (Stimmen.rate / 8), 0) : 0; },
  say(l, t, more) {
    if (!more) this.hush(); const ps = this.parts(l, t), run = this.run; if (!ps || !ac) return false;
    this.tail = this.tail.then(async () => {
      if (ac.state !== 'running') await Promise.race([ac.resume(), new Promise(r => setTimeout(r, 1500))]).catch(() => {}); const cs = await Promise.all(ps.map(p => this.clip(l, p))); if (run !== this.run || mute) return;
      this.bad = cs.some(c => !c) ? 'laden' : ac.state !== 'running' ? 'stumm' : ''; if (bird) birdTip(); let at = Math.max(ac.currentTime + .02, this.end + .22);
      for (const c of cs) if (c) { const o = ac.createBufferSource(); o.buffer = c; o.connect(bus()); o.start(at); this.live.push(o); this.teile.push([at, at + c.duration]); at += c.duration - .05; } this.end = at; });
    return true; }
};
const hush = () => Mund.hush();
window.Stimmenvorrat = { zahl: Object.values(window.StimmTeile || {}).flat().length, fehlen: 1, get holt() { return !!Mund.holt; }, alles: () => { Mund.voll = false; return Mund.vorrat(true).then(() => Stimmenvorrat.zaehl()); }, // für app.js: was liegt schon auf dem Gerät?
  async zaehl() { const c = await Mund.lager(); if (!c) return; const da = new Set((await c.keys()).map(r => r.url)); let n = 0; for (const l in StimmTeile) StimmTeile[l].forEach((_, i) => { if (!da.has(new URL(Mund.adr(l, i), location.href).href)) n++; }); this.fehlen = n; } }; Stimmenvorrat.zaehl();
setTimeout(() => Mund.vorrat(), 8000); if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener('change', () => setTimeout(() => Mund.vorrat(), 2000));
const woke = audio;
addEventListener('pointerdown', woke, true); addEventListener('keydown', woke, true);

/* ---------- Spielstand ---------- */
let save = { open: 1, stars: {}, mute: false, kidOpen: 1, album: {}, fed: 0, nap: false, world: 'zimmer', kid: true, play: 'duel', more: {}, beat: { m: 4, p: { 2: [], 3: [], 4: [] } } }; // beim ersten Öffnen: Kindermodus, eins gegen eins
let first = true; // noch nie gespielt: zuerst die Auswahl zeigen
try { const old = localStorage.getItem('schluckloch'); first = !old; save = { ...save, ...JSON.parse(old || '{}') }; if (save.album && save.album.gitarre) { save.album.ukulele = save.album.gitarre; delete save.album.gitarre; } const q = save.beat || {}, ok = m => (q.p && Array.isArray(q.p[m]) ? q.p[m] : []).filter(h => /^\d+:(hihat|trommel|rim|bass|becken|triangel|stimme|(floete|trompete|piano|ukulele)[0-5])(:\d+){0,2}$/.test(h) && parseInt(h) < m * 4); save.beat = { m: [2, 3, 4].includes(q.m) ? q.m : 4, p: { 2: ok(2), 3: ok(3), 4: ok(4) } }; } catch (e) { MERK('Spiel laden', e); }
mute = !!save.mute; if (!Worlds[save.world]) save.world = 'zimmer';
// Fortschritt je Welt; das Zimmer liegt aus älteren Spielständen direkt in save
const prof = w => { w = w || save.world; return w === 'zimmer' ? save : save.more[w] || (save.more[w] = { open: 1, stars: {}, kidOpen: 1 }); };
const isOpen = () => save.kid ? prof().kidOpen : prof().open, duel = () => save.play === 'duel', two = () => save.play !== 'solo';
const store = () => { try { localStorage.setItem('schluckloch', JSON.stringify(save)); } catch (e) { MERK('Spiel speichern', e); } };
let fresh = [], lv = 0, L, world, got, time, state = 'play', begun = false, meshes = new Map();
const cp = new T.Vector3();
const clock = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');

function start(i, from) {
  lv = i; L = (save.kid ? kidLevel : levelAt)(i, save.world); fresh = []; setTheme(save.world);
  if (duel()) L = { ...duelLevel(L, i, save.world), goal: {}, limit: save.kid ? 60 : 75 }; for (const m of meshes.values()) scene.remove(m); meshes.clear();
  world = new Phys.World(L.a); world.hole.r = L.r; got = {}; time = 0; begun = false; for (const p of P) { p.joy = null; p.vx = p.vz = p.count = 0; p.wake(); }
  if (two()) { world.hole.x = -L.r - .4; world.addHole(L.r + .4, 0, L.r); }
  for (const k in L.goal) got[k] = 0;
  if (from) { // nach einem Neuladen der Seite dort weitermachen, wo man war
    Object.assign(got, from.got); time = from.time; begun = true; (from.h || [[from.x, from.z, from.r, 0]]).forEach(([x, z, r, n], j) => { if (world.holes[j]) { Object.assign(world.holes[j], { x, z, r }); P[j].count = n; } });
    for (const [k, c, p, q, t] of from.b) { const b = new Phys.Body(Toys[k], ...p, 0); b.q = q; b.color = c; if (t) b.rail = t; b.update(); world.bodies.push(b); }
    L.track = from.track || 0; world.g = Worlds[save.world].gravity || 26;
  } else buildLevel(L, world);
  if (save.kid) { world.trainSpeed = 1.2; world.dinoSpeed = 2.4; }
  for (const b of world.bodies) { const m = new T.Mesh(geo(b.d, b.color), mat); m.castShadow = m.receiveShadow = true; scene.add(m); meshes.set(b, m); }
  world.onSwallow = (b, h) => swallow(b, h); world.onBrake = () => { [1900, 1420].forEach((f, i) => tone(f, f * .82, .16, .045, 'triangle', i * .02)); noise(2600, 1500, .16, .07); }; world.onHop = b => b.d.key in beasts ? stomp(b.d.key === 'trex') : tone(b.d.need > 1.5 ? 150 : 320, 90, .07, .08, 'triangle');
  world.onHit = (b, v) => { const n = performance.now(); if (n - lastKnock > 170 && v > 5.5) { lastKnock = n; const f = 330 / Math.sqrt(b.d.br); tone(f, f * .6, .07, Math.min(.12, v * .01), 'triangle'); } };
  makeBumper(L.a); makeRails(L.track, save.world === 'bau'); for (const t of tracks) if (from && (from.rl || []).includes(t.i)) { t.gone = true; t.m.visible = false; } P[1].show(two()); hole.value[1].set(0, 0, 0); P.forEach((p, j) => { if (world.holes[j]) p.shown = world.holes[j].r; }); document.body.classList.toggle('kid', !!save.kid); document.body.classList.toggle('duel', duel()); state = 'play'; $('veil').hidden = true;
  $('lvl').textContent = Worlds[save.world].name + ' ' + (i + 1); $('goals').innerHTML = duel() ? P.map((p, j) => `<li class="score s${j}"><b id="s${j}">0</b><span></span></li>`).join('') : Object.keys(L.goal).map(k => `<li><button id="g-${k}" data-k="${k}"><img alt="${Toys[k].many}" src="${icons[k]}"><b></b><small></small></button></li>`).join('');
  if (duel()) document.querySelectorAll('#goals .score span').forEach((e, j) => { e.textContent = P[j].name; });
  hud(); aim(true);
  $('hint').textContent = duel() ? `Links spielt ${P[0].name}, rechts ${P[1].name}. Wer schluckt mehr?` : two() ? `Links spielt ${P[0].name}, rechts ${P[1].name}` : i ? 'Schluck alles, was oben steht' : 'Ziehen oder Pfeiltasten: Loch bewegen. Kleines zuerst!'; $('hint').classList.toggle('off', begun || !!save.kid && !two()); $('hand').hidden = begun || !save.kid || two();
}
function hud() {
  if (duel()) { P.forEach((p, j) => { $('s' + j).textContent = p.count; }); return; }
  for (const k in L.goal) { const e = $('g-' + k), left = L.goal[k] - got[k], big = left > 0 && Toys[k].need > maxR();
    e.className = left <= 0 ? 'done' : big ? 'big' : ''; e.children[1].textContent = left > 0 ? left : '✓'; e.children[2].textContent = big ? 'Zu groß' : left === 1 ? Toys[k].one : Toys[k].many;
    if (save.kid) e.children[2].innerHTML = Array.from({ length: L.goal[k] }, (_, i) => `<i class="${i < got[k] ? 'on' : ''}"></i>`).join('');
    e.children[2].style.fontSize = !big && Toys[k].many.length > 11 ? '11.5px' : ''; }
}
const v3 = new T.Vector3(), maxR = () => Math.max(...world.holes.map(h => h.r));
function pop(txt, h) {
  h = h || world.hole; v3.set(h.x, .5, h.z).project(cam); const e = document.createElement('div'); e.className = 'pop'; e.textContent = txt;
  e.style.left = (v3.x + 1) / 2 * innerWidth + 'px'; e.style.top = (1 - v3.y) / 2 * innerHeight + 'px'; document.body.append(e); setTimeout(() => e.remove(), 850);
}
let lastEat = 0;
function swallow(b, h) {
  const k = b.d.key, p = P[world.holes.indexOf(h)] || P[0], before = maxR(); p.count++; h.r = Math.max(h.r, Math.min(L.a * (two() ? .27 : .34), h.r + L.g * b.d.need)); p.gulp = 1;
  if (!save.album[k]) { fresh.push(k); setTimeout(() => pop('Neuer Sticker!'), 350); } save.album[k] = (save.album[k] || 0) + 1; store(); if (k === 'globus') globusKachel();
  const jetzt = performance.now(), frei = jetzt - lastEat > 260, roarer = k in clips && frei; if (frei) { lastEat = jetzt; sounds[k](); } // nie alles übereinander if (b.d.need >= 1.7) { if (frei) burp(roars[k] ? roars[k].duration * .9 : 0); p.squint = .9; }
  h.moved = true; if (baer) baer.sieht(b.d.need);
  const f = 520 / Math.pow(b.d.need + .4, .7);
  if (duel()) { hud(); pop('+1', h); return; }
  if (k in got && got[k] < L.goal[k]) { got[k]++; pop('+1', h); if (!roarer) tone(f, f * 1.9, .13, .12); hud(); const e = $('g-' + k); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); }
  else if (!roarer) tone(f, f * .45, .14, .1);
  for (const g in L.goal) if (Toys[g].need > before && Toys[g].need <= h.r) { hud(); if (got[g] < L.goal[g]) { pop(Toys[g].many + ' passen jetzt!'); } }
  if (state === 'play' && Object.keys(got).every(g => got[g] >= L.goal[g])) win();
}
const star = on => `<svg viewBox="0 0 24 24"><path class="${on ? 'on' : ''}" d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.4-5.8-3-5.8 3 1.1-6.4L2.600 9.400l6.500-.9z"/></svg>`;
let wait = 0;
function win() {
  state = 'won'; P.forEach(p => { p.joy = null; }); if (duel()) return finish(); const s = save.kid || time <= L.t[0] ? 3 : time <= L.t[1] ? 2 : 1;
  if (save.kid) { prof().kidOpen = Math.max(prof().kidOpen, lv + 2); save.fed++; } else { prof().stars[lv] = Math.max(prof().stars[lv] || 0, s); prof().open = Math.max(prof().open, lv + 2); } store();
  [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .3, .16, 'triangle', .25 + i * .11));
  clearTimeout(wait); wait = setTimeout(() => { if (state === 'won') { show(s); } }, (save.kid ? 1900 : 1100) + (baer ? baer.ende() : 0));
}
// Wettessen vorbei: Anzahl entscheidet
function finish() {
  const o = save.kid ? 'kidOpen' : 'open'; prof()[o] = Math.max(prof()[o], lv + 2); if (save.kid) save.fed++; store(); // auch hier geht es ein Level weiter, mit neuen Sachen [523, 659, 784, 1047].forEach((f, i) => tone(f, f, .3, .16, 'triangle', i * .11));
  const [a, b] = P.map(p => p.count), w = a > b ? P[0] : b > a ? P[1] : null; clearTimeout(wait);
  wait = setTimeout(() => { if (state !== 'won') return; show(3); $('stars').innerHTML = ''; $('head').textContent = w ? w.name + ' gewinnt!' : 'Unentschieden!'; $('text').textContent = `${P[0].name} ${a}, ${P[1].name} ${b}`; $('go').textContent = 'Nächste Runde';
    }, 900 + (baer ? baer.ende() : 0));
}
function show(s) {
  view('main'); globusKachel();
  const won = state === 'won'; $('card').classList.toggle('pause', !won); $('stars').innerHTML = won ? [1, 2, 3].map(i => star(i <= s)).join('') : '';
  $('head').textContent = won ? 'Alles geschluckt!' : 'Pause';
  $('text').textContent = save.kid ? (won ? `Level ${lv + 1} geschafft.` : duel() ? 'Wettessen: Wer mehr schluckt, gewinnt.' : 'Kindermodus: ohne Uhr') : won ? `Level ${lv + 1} in ${clock(time)} geschafft.` + (s < 3 ? ` Drei Sterne gibt es bis ${clock(L.t[0])}.` : '') : duel() ? 'Wettessen: Wer mehr schluckt, gewinnt.' : `Drei Sterne in Level ${lv + 1}: bis ${clock(L.t[0])}`;
  $('new').innerHTML = won ? fresh.map(k => `<img alt="Neuer Sticker: ${Toys[k].one}" src="${icons[k]}">`).join('') : ''; $('new').hidden = !won || !fresh.length;
  $('mode').textContent = save.kid ? 'Modus: Kind' : 'Modus: Groß'; $('team').textContent = 'Spiel: ' + { solo: 'Allein', team: 'Zusammen', duel: 'Wettessen' }[save.play];
  $('worlds').hidden = $('wh').hidden = won && !duel(); $('worlds').innerHTML = Object.keys(Worlds).map(k => `<button data-w="${k}" class="${k === save.world ? 'now' : ''}"><img alt="" src="${icons[Worlds[k].icon]}">${Worlds[k].name}</button>`).join('');
  $('levels').style.display = won ? 'none' : '';
  const n = Math.max(Worlds[save.world].levels.length > 6 ? 12 : 8, Math.ceil(isOpen() / 4) * 4), first = Math.max(0, n - 16);
  $('levels').innerHTML = Array.from({ length: n - first }, (_, j) => j + first).map(i => `<button data-l="${i}" class="${i === lv ? 'now' : ''}" ${i < isOpen() ? '' : 'disabled'} aria-label="Level ${i + 1}">${i + 1}<small>${'★'.repeat(save.kid ? (i < prof().kidOpen - 1 ? 3 : 0) : prof().stars[i] || 0)}</small></button>`).join('');
  $('go').textContent = won ? 'Nächstes Level' : 'Weiterspielen'; $('snd').textContent = mute ? 'Ton an' : 'Ton aus';
  $('veil').hidden = false; $('go').focus({ preventScroll: true });
}
// Sprache der Kacheln: 0 Deutsch, 1 Englisch, 2 Französisch, 3 Spanisch, 4 Italienisch
let tongue = 0, book = null; const wordOf = k => tongue ? Woerter[k][tongue - 1] : Toys[k].one;
// Es sprechen nur der T-Rex (wenn er ausgewählt ist) und der Teddy (wenn er unterwegs ist); more: an das Gesagte anhängen, who: wessen Stimme
const speak = (t, lang, rate, more, who) => { if (mute) return; if (TEXTE.sprache !== 'de' && lang.startsWith('de')) TEXTE.sprich(t, more); else Mund.say(who || lang.slice(0, 2), t, more); };
// Der T-Rex: hält die Flaggen hin und spricht jedes angetippte Ding in der gewählten Sprache nach
let bird = null, repeat = 0; const ASK = 'Hallo! Welche Sprache möchtest du lernen?', birdSay = (t, small) => { if (!bird) return; const p = bird.querySelector('p'); p.lang = Sprachen[tongue].id; p.textContent = t; if (!tongue) p.classList.add('de'); else p.classList.remove('de'); if (small) { const s = document.createElement('small'); s.lang = 'de'; s.textContent = small; p.append(s); } if (!calm) bird.querySelector('.bird').animate([{ transform: 'none' }, { transform: 'translateY(-7px) rotate(-9deg)' }, { transform: 'rotate(7deg)' }, { transform: 'translateY(-5px) rotate(-5deg)' }, { transform: 'none' }], 700); };
// Hinweis für die Großen, wenn nichts zu hören ist: nennt den Grund, soweit das Spiel ihn kennt
function birdTip() { const t = bird.querySelector('.tip'); t.innerHTML = mute ? 'Der Ton im Spiel ist aus. <button data-t="an">Ton an</button>' : Mund.bad === 'laden' ? 'Die Stimme lädt nicht. Sag einem Großen: Internet prüfen und das Spiel neu laden.' : Mund.bad === 'stumm' ? 'Der Ton ist noch blockiert. Tippe noch einmal auf eine Flagge.' : 'Du hörst nichts? Sag einem Großen: Medienlautstärke am Handy hochstellen.'; }
// Solange eine Stimme zu hören ist, geht das Maul auf und zu. Satzende und Pausen zwischen den Sätzen: Maul zu
let maulUhr = 0, maulNr = 0, maulI = -1; function maulTakt() { const t = ac ? ac.currentTime : 0, s = bird && Mund.teile.some(([a, e]) => t > a && t < e - .08); maulNr++; const i = s ? [1, 2, 1, 2, 2, 0, 1, 2, 0][maulNr % 9] : 0; if (i !== maulI) { maulI = i; bird.querySelector('.bird').src = icons['trexmaul' + i]; } }
function openBird() {
  maulI = -1;
  if (bird) return; for (const s of ['trex', 'en', 'fr', 'es', 'it']) Mund.vor(s); stopSong(); bird = document.createElement('div'); bird.id = 'lang'; bird.innerHTML = `<div class="top"><img class="bird" alt="" src="${icons.trexmaul0}"><p></p><button class="x" aria-label="Zurück zu Deutsch"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="flags" role="group" aria-label="Sprache wählen">${Sprachen.slice(1).map((s, i) => `<button data-s="${i + 1}" lang="${s.id}" aria-pressed="false"><svg viewBox="0 0 30 20" aria-hidden="true">${s.flag}</svg>${s.name}</button>`).join('')}</div><div class="tip"></div>`; birdTip();
  bird.onclick = e => { const b = e.target.closest('button'); if (!b || mic) return; if (b.dataset.t) { $('snd').click(); birdTip(); audio(); if (!tongue) speak(ASK, 'de-DE', .95, false, 'trex'); return; } if (!b.dataset.s) return closeBird(true); setTongue(+b.dataset.s); clearTimeout(nameIn); audio(); const s = Sprachen[tongue]; const tip = `Tippe auf ein Bild, dann sage ich dir das Wort auf ${s.de}!`; repeat = 2; birdSay(s.hallo, tip); speak(s.hallo, s.id); speak(tip, 'de-DE', .95, true, 'trex'); };
  maulUhr = setInterval(maulTakt, 85); document.body.append(bird); $('card').style.paddingBottom = '240px'; birdSay(ASK); if (!calm) bird.animate([{ transform: 'translate(-50%,120%)' }, { transform: 'translate(-50%,0)' }], { duration: 320, easing: 'cubic-bezier(.2,1.2,.4,1)' });
}
function closeBird(back) { if (!bird) return; clearInterval(maulUhr); bird.remove(); bird = null; $('card').style.paddingBottom = ''; if (back) { setTongue(0); const b = $('stickers').querySelector('[data-k=trex]'); if (b) b.focus({ preventScroll: true }); } else tongue = 0; }
function setTongue(n) { // nur die Namen tauschen, alles andere bleibt, wie es ist
  tongue = n; $('stickers').lang = Sprachen[n].id; for (const b of $('stickers').querySelectorAll('button[data-k]:not(:disabled)')) { const k = b.dataset.k === 'stimme' ? 'mikro' : b.dataset.k; b.querySelector('.name').textContent = wordOf(k); if (k !== 'mikro') b.querySelector('small').textContent = n ? Toys[k].one : save.album[k] + '×'; }
  if (bird) for (const b of bird.querySelectorAll('[data-s]')) { const on = +b.dataset.s === n; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
}
// Was jedes Unterspiel vom Hauptspiel bekommt; who = eigene Stimme
// Ganzes Lied aus einer Datei; gibt eine Funktion zum Anhalten zurück
const stuecke = {}, stueck = datei => stuecke[datei] = stuecke[datei] || fetch(datei + V).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(d => new Promise((ok, no) => ac.decodeAudioData(d, ok, no))).catch(e => { delete stuecke[datei]; throw e; });
// Zwei Wege: zuerst über den Klangbaukasten; lädt der nicht oder bleibt er stumm (auf manchen Handys bei langen Stücken), spielt ein gewöhnlicher Abspieler.
// melde('wartet' | 'spielt' | 'ende' | 'zu') sagt dem Knopf, was los ist; 'zu' = der Browser will erst einen Fingertipp. direkt = gleich der gewöhnliche Abspieler (Play-Knopf).
let spieler = null, spielerFrei = false; const STILLE = 'data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQgAAACAgICAgICAgA==';
const musik = (datei, warte, melde = () => {}, direkt) => {
  let aus = false, q = null, g = null, ton = false; const uhren = []; audio(); if (mute) { melde('ende'); return () => {}; } if (!spieler) spieler = new Audio(); const sp = spieler; sp.onended = sp.onerror = null;
  const spaeter = (f, ms) => uhren.push(setTimeout(() => { if (!aus) f(); }, ms)), weg = () => { if (q) { try { g.gain.setTargetAtTime(0, ac.currentTime, .06); q.onended = null; q.stop(ac.currentTime + .35); } catch (e) { /* Ton schon aus */ } q = null; } }, ende = () => { if (!aus) { aus = true; melde('ende'); } };
  const zwei = () => { if (ton || aus) return; ton = true; weg(); sp.src = datei + V; sp.volume = .8; sp.onended = ende; sp.onerror = () => { if (!aus) { aus = true; melde('zu'); } }; const p = sp.play(); if (p) p.then(() => { if (aus) sp.pause(); else melde('spielt'); }).catch(e => { if (!aus) { MERK('Musik ' + datei, e); aus = true; melde('zu'); } }); else melde('spielt'); };
  melde('wartet');
  if (direkt || !ac) zwei(); else {
    if (!spielerFrei) { sp.src = STILLE; const p = sp.play(); if (p) p.then(() => { spielerFrei = true; }).catch(() => {}); } // im Fingertipp einmal kurz anspielen, dann darf er später von selbst loslegen
    const los = ac.currentTime + (warte || 0) / 1000; spaeter(() => { if (!q) zwei(); }, (warte || 0) + 1800);
    stueck(datei).then(b => { if (aus || ton || mute) return; q = ac.createBufferSource(); g = ac.createGain(); q.buffer = b; g.gain.value = .85; q.connect(g).connect(bus()); const o = ac.createAnalyser(), d = new Uint8Array(2048); g.connect(o); q.onended = ende; const n = ac.currentTime, v = n - los; q.start(Math.max(los, n), Math.max(0, v)); const da = Math.max(0, los - n) * 1000; spaeter(() => { if (q) melde('spielt'); }, da);
      let laut = false; for (let k = 1; k < 9; k++) spaeter(() => { o.getByteTimeDomainData(d); if (d.some(x => x !== 128)) laut = true; if (k === 8 && !laut) zwei(); }, da + k * 180); }).catch(() => spaeter(zwei, Math.max(0, (los - ac.currentTime) * 1000)));
  }
  return () => { aus = true; uhren.forEach(clearTimeout); weg(); if (ton) sp.pause(); }; };
document.addEventListener('visibilitychange', () => { if (document.hidden && spieler && !spieler.paused) { spieler.pause(); if (spieler.onended) spieler.onended(); } }); // andere App offen: Musik aus
// Hupen wie echte: zwei Hörner, leicht verstimmt, durch Verzerrer und Blechfilter; art auto, sport, luft (Bus, Laster), schiff, klein (Roller)
let blech = null; function horn(f, len, vol, art = 'auto', at) {
  if (!ac || mute || ac.state !== 'running') return; const A = { auto: [320, 2100, 5200, .012, .05, 1], sport: [420, 2900, 7000, .008, .04, 1], luft: [90, 640, 2300, .06, .16, .5], schiff: [50, 260, 900, .22, .5, .5], klein: [600, 2600, 4200, .006, .03, 2] }[art], t = ac.currentTime + (at || 0), w = ac.createWaveShaper(), h = ac.createBiquadFilter(), m = ac.createBiquadFilter(), l = ac.createBiquadFilter(), g = ac.createGain(), v = ac.createGain(), r = ac.createGain(), O = [];
  if (!blech) { blech = new Float32Array(257); for (let i = 0; i < 257; i++) blech[i] = Math.tanh((i / 128 - 1) * 2.6); } w.curve = blech; v.gain.value = .55; h.type = 'highpass'; h.frequency.value = A[0]; m.type = 'peaking'; m.frequency.value = A[1]; m.Q.value = 1.1; m.gain.value = 9; l.type = 'lowpass'; l.frequency.value = A[2];
  for (const [k, typ, z] of [[1, 'sawtooth', .6], [1.0045, 'sawtooth', .4], [A[5], 'square', .3]]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = typ; o.frequency.setValueAtTime(f * k * .93, t); o.frequency.linearRampToValueAtTime(f * k, t + A[3] * 2.2); o.frequency.setValueAtTime(f * k, t + len); o.frequency.linearRampToValueAtTime(f * k * .955, t + len + A[4]); q.gain.value = z; o.connect(q).connect(v); O.push(o); }
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + A[3]); g.gain.linearRampToValueAtTime(vol * .86, t + len); g.gain.exponentialRampToValueAtTime(.0008, t + len + A[4]); r.gain.value = art === 'luft' || art === 'schiff' ? .8 : .35; v.connect(w).connect(h).connect(m).connect(l).connect(g); g.connect(bus()); g.connect(r).connect(halle()); for (const o of O) { o.start(t); o.stop(t + len + A[4] + .03); }
}
function klingel(at = 0, vol = .1) { // Fahrradklingel: das Zahnrad schlägt schnell auf die Glocke, die dann ausklingt
  if (!ac || mute || ac.state !== 'running') return; for (let i = 0; i < 9; i++) { const t = ac.currentTime + at + i * .042, v = vol * (i % 2 ? .6 : 1) * (.6 + i * .05), e = i > 7 ? 1.1 : .22; [[2190, 1], [2206, .7], [5230, .45], [8420, .22]].forEach(([f, k], j) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v * k, t + .002); g.gain.exponentialRampToValueAtTime(.0006, t + e / (1 + j * .5)); o.connect(g).connect(bus()); o.start(t); o.stop(t + e + .02); }); }
}
const tonAn = (id, k, st = 1, fest) => { audio(); klack = false; regieJetzt = true; regieFest = fest; try { if (isWind(k) || roars[k + '_lang'] ? !ringOn(id, k, st) : true) if (!isWind(k)) sounds[k](st); } finally { regieJetzt = false; regieFest = undefined; } return klack; }; // Taste gedrückt: der Ton klingt, bis ringOff kommt
const instrument = (k, n, at = 0, v = 1, len = 0) => { // ein Ton von unseren Instrumenten: n Halbtöne über C, at in Sekunden ab jetzt
  if (!ac) return; const t = ac.currentTime + Math.max(.005, at), w = winds[k]; let o; if (!w) return void roar(k, v, 1, t, true);
  if (w.c) { const s = n > 5 ? 'g' : 'c'; o = roar(k + '_' + s, v, w.base * 2 ** (n / 12) / w[s], t, true); } else { const j = NOTE.reduce((a, q, i) => Math.abs(q - n) < Math.abs(NOTE[a] - n) ? i : a, 0); o = roar(k + '_' + j, v, 2 ** ((n - NOTE[j]) / 12), t, true); }
  if (o && len) cut(o, v, t + len, .05);
};
const kiste = (k, who) => ({ redet: () => !!(ac && Mund.end > ac.currentTime + .05), dauer: (w, t) => Mund.dauer(w, t) || 0, get mikro() { return mikro; }, staerke: (...a) => staerke(...a), hell: st => hell(st), instrument, band: ende => window.Band && openBand(ende), misch: (...a) => window.Mischpult && openMisch(...a), regler, bandAn: () => !!(band && band.on || misch && misch.on), teddyDa: () => !!(baer && baer.on), helfer: (...a) => baer && baer.on && baer.koche(...a), hilf: (...a) => baer && baer.on && baer.hilf(...a), tone, warm, noise, horn, klingel, schlag: (k, v, r, dt) => { if (!ac) return null; umweg = mischBus(); try { return roar(k, v * (loud[k] || .5), r, ac.currentTime + Math.max(0, dt), true); } finally { umweg = null; } }, an: tonAn, aus: ringOff, uhr: () => ac ? ac.currentTime : performance.now() / 1000, lieder: SONGS, motor: motorTon, reifen: reifenTon, wind: windTon, sirene: sireneTon, musik, laut: (datei, v = 1) => { audio(); if (!ac || mute) return; stueck(datei).then(b => { if (mute) return; const q = ac.createBufferSource(), g = ac.createGain(); q.buffer = b; g.gain.value = v; q.connect(g).connect(bus()); q.start(); }).catch(e => MERK('Klang ' + datei, e)); }, bereit: datei => { if (ac) stueck(datei).catch(e => MERK('Klang ' + datei, e)); }, hush, icons, calm, speak: (t, l, rate, more) => { const w = who(l); speak(t, l, rate, more, w); if (w !== 'still' && w !== 'radio' && w !== 'maerchen' && w !== 'mission' && baer && baer.on) baer.talk(Mund.dauer(w, t)); },
  shot: (...a) => { const r = shot(...a); size(); gl.render(scene, cam); return r; }, ende: () => { if (k === 'globus' && globusZu) { const f = globusZu; globusZu = null; return f(); } if (k === 'fernseher' && tvBaer) { tvBaer = false; if (baer && !baer.on) baer.start(kachel0('teddy'), true); } const b = $('stickers').querySelector(`[data-k=${k}]`); if (b) b.focus({ preventScroll: true }); } });
const still = () => { stopSong(); clearTimeout(nameIn); audio(); };
const vor = k => () => baer && baer.on ? k : 'still'; // Vorleser ist nur der Teddy; ohne ihn bleibt es still
function openBook(from) { if (!book) book = ABC(kiste('buch', vor('teddy'))); if (baer && baer.on) Mund.vor('teddy'); still(); book.open(from); } // ist der Teddy unterwegs, liest er vor
let baer = null; const PACK = { haus: 'puppe', globus: 'welt', zahlen: 'zahlen', kochen: 'kochen', fernseher: 'welt' }, welten = {}; // Puppenhaus und Globus: erst beim ersten Antippen bauen
function bauWelt(k) { const F = { haus: window.Puppenhaus, globus: window.Globus, zahlen: window.Zahlen, kochen: window.Kochen, fernseher: window.Fernseher }[k]; if (F && !welten[k]) welten[k] = F(kiste(k, k === 'zahlen' ? l => baer && baer.on ? l === 'hundert' ? l : 'zahlen' : 'still' : k === 'globus' ? l => l === 'radio' || l === 'maerchen' || l === 'mission' || l === 'telefon' ? l : baer && baer.on ? l === 'strand' ? l : 'welt' : l === 'gruss' ? l : 'still' : vor(PACK[k]))); return welten[k]; }
let tvBaer = false; // Teddy steht nicht vor dem Film: Er ruht, solange der Fernseher offen ist, und kommt danach wieder
function openWelt(k) { if (!bauWelt(k)) return; if (k === 'fernseher') { tvBaer = !!(baer && baer.on); if (tvBaer) baer.stop(true); } if (baer && baer.on) Mund.vor(PACK[k]); still(); welten[k].open(k === 'globus' && !calm ? globusOrt() : undefined); }
// Wo der kleine Globus gerade zu sehen ist (Sticker im Album oder Knopf): Von dort wächst der große heran, dorthin schrumpft er zurück
function globusOrt() {
  const karte = !$('v-album').hidden && !$('veil').hidden, b = karte ? $('stickers').querySelector('[data-k=globus] .pic') : [$('glb'), $('glb2')].map(k => k.querySelector('circle')).find(k => k && k.getBoundingClientRect().width); if (!b) return null;
  const wo = () => { const q = b.getBoundingClientRect(), S = spot.globus; if (!q.width || q.bottom < 0 || q.top > innerHeight) return null; return karte ? { x: q.x + q.width / 2 + S.x, y: q.y + 33 + S.y, r: S.r } : { x: q.x + q.width / 2, y: q.y + q.height / 2, r: q.width / 2 }; }, o = wo(); return o && { ...o, wo, film: () => karte && b.querySelector('.turn') };
}
// Die Leiste unten am Handy (zum Hochwischen) nimmt die Hintergrundfarbe der Seite: Sie passt sich dem Spiel an, das gerade offen ist
const LEISTE = [['arc', '#1d1147'], ['hop', () => ['#7b2f63', '#216955', '#8f4222'][hop && hop.G && hop.G.lv] || '#7b2f63'], ['misch', '#2a2130'], ['band', '#ffe3c9'], ['fussball', '#3f9e54'], ['korbball', '#8ed8a0'], ['volleyball', '#f7dfae'], ['baseball', '#6fbf63'], ['skate', '#7cc96f'], ['rallye', '#eebd69'], ['surfen', '#4fb4e6'], ['retter', '#4fb9dc'], ['wikinger', '#3a9cc0'], ['odyssee', '#e2a567'], ['kanada', '#3f7f8f'], ['trickfilm', '#121212'], ['raketenflug', '#05070f'], ['raumstation', '#05070f'], ['raumspaziergang', '#05070f'], ['karaoke', '#241447'], ['maerchen', '#2a1420'], ['domino', '#a5602a'], ['miami', '#ffc4d6'], ['strand', '#f7dca0'], ['globus', '#ffc471'], ['puppen', '#8a5230'], ['kochen', .69], ['fernseher', '#2a2130'], ['zahlen', .69], ['abc', .69], ['veil', .5]];
const mische = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
let leisteAlt = ''; function leiste() { const da = LEISTE.find(([id]) => { const e = $(id); return e && !e.hidden && !e.classList.contains('fenster'); }), f = da && da[1], c = !f ? theme.bg : typeof f === 'number' ? mische(mische(theme.bg, '#2a2130', .5), '#2a2130', f === .5 ? 0 : f) : typeof f === 'function' ? f() : f; if (c === leisteAlt) return; leisteAlt = c; document.documentElement.style.background = document.body.style.background = c; const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = c; }
{ let bald = 0; const spaeter = () => { cancelAnimationFrame(bald); bald = requestAnimationFrame(leiste); }, sieh = new MutationObserver(l => { for (const x of l) for (const n of x.addedNodes) if (n.nodeType === 1) sieh.observe(n, { attributes: true, attributeFilter: ['hidden', 'class'] }); spaeter(); }); sieh.observe(document.body, { childList: true }); for (const n of document.body.children) sieh.observe(n, { attributes: true, attributeFilter: ['hidden', 'class'] }); }
// Die Seite selbst darf nie verrutschen (etwa nach Vollbild oder Tastatur): Sonst träfe der Finger daneben
{ const fest = () => { if (scrollX || scrollY) scrollTo(0, 0); for (const e of [document.documentElement, document.body]) if (e.scrollTop) e.scrollTop = 0; }; for (const n of ['scroll', 'focus', 'blur', 'resize', 'orientationchange', 'pageshow']) addEventListener(n, () => setTimeout(fest, 0)); document.addEventListener('fullscreenchange', () => setTimeout(fest, 60)); if (window.visualViewport) visualViewport.addEventListener('resize', fest); }
function baerTap(b) { if (!window.Teddy) return; if (!baer) baer = Teddy(Object.assign(kiste('teddy', () => ''), { kitzel: () => teddyWort('kitzel', 500) })); if (bird || tongue) return baer.on ? baer.wink() : baer.start(b, false, true); const gehalten = baer.on; if (gehalten) baer.stop(); else baer.start(b); teddyWort(gehalten ? 'tschuess' : 'hallo', 350); }
// Teddy grüßt, verabschiedet sich und kichert mit Worten: So merken die Kinder, dass er sprechen kann
const TEDDYSAGT = { hallo: ['Hallo! Ich bin Teddy, und ich lese euch vor!', 'Hallo, da bin ich wieder! Soll ich euch etwas vorlesen?', 'Juhu, ich komme mit! Ich lese euch alles vor.', 'Hallo! Tippt auf das Buch, dann lese ich euch vor!'], tschuess: ['Tschüss, ihr beiden! Bis zum nächsten Mal!', 'Tschüss, ihr zwei! Das war schön.', 'Bis später! Ich ruhe mich ein bisschen aus.'], kitzel: ['Hihi, das kitzelt!'] }, teddyNr = { hallo: 0, tschuess: 0, kitzel: 0 }; let teddyUhr = 0;
function teddyWort(art, warte = 0) { clearTimeout(teddyUhr); if (bird || tongue) return; /* T-Rex lehrt gerade Sprachen: Teddy winkt nur, damit man sein Wort hört */ Mund.vor('teddygruss'); teddyUhr = setTimeout(() => { if (mute || $('v-album').hidden || $('veil').hidden || loop || mic || song || art !== 'tschuess' && !(baer && baer.on)) return; const L = TEDDYSAGT[art], t = L[teddyNr[art]++ % L.length]; clearTimeout(nameIn); speak(t, 'de-DE', 1, false, 'teddygruss'); if (art !== 'tschuess') baer.talk(Mund.dauer('teddygruss', t)); }, warte); }
const view = v => { if (v === 'album' && save.album.globus && !welten.globus) setTimeout(() => { if (!$('v-album').hidden && !$('veil').hidden && bauWelt('globus')) welten.globus.bereit(); }, 500); /* schon im Album vorbereiten, damit der Sticker ohne Ruck aufgeht */ penUp(); for (const id of [...rings.keys()]) ringOff(id); if ($('scribble')) $('scribble').remove(); stopSong(); closeBird(); if (v !== 'album') { stopLoop(); stopMic(); } for (const s of ['main', 'album', 'who', 'team', 'nap']) $('v-' + s).hidden = s !== v; $('card').classList.toggle('album', v === 'album'); $('card').classList.remove('pause'); $('veil').scrollTop = 0; };
let musikAn = false; // Musikstudio statt Sammelalbum
const kachelHtml = (k, zahl) => { const c = save.album[k]; return `<button data-k="${k}" ${c ? '' : 'disabled'}${k === 'astronaut' && save.seat ? ' class="away"' : ''}><span class="pic">${c && k === 'wuerfel' ? DIE : `<img alt="" src="${k === 'mondauto' && save.seat ? icons.voll : icons[k]}"${c && inkCss(k) ? ` style="${inkCss(k)}"` : ''}>`}</span><span class="name">${c ? wordOf(k) : '?'}</span>${zahl ? `<small>${c ? c + '×' : ''}</small>` : ''}</button>`; };
// Der Globus als eigene Kachel: grau, bis er im Lochspiel gefunden ist. globusZu: wohin es nach dem Schließen geht
let globusZu = null; function globusKachel() { const da = !!save.album.globus && !!window.Globus, b = $('glb'); $('glb2').hidden = !da; b.classList.toggle('noch', !da); b.setAttribute('aria-disabled', !da); b.querySelector('small').textContent = da ? 'Reisen, Länder, Abenteuer' : 'Finde ihn im Zimmer, Level 8'; }
function zumGlobus(zurueck) { audio(); globusZu = zurueck; openWelt('globus'); }
function album(musik) { // das Musikstudio zeigt nur, was klingt, und zählt nicht; im Album liegt alles
  const mit = baer && baer.mit; if (baer && baer.on) baer.stop(true); stopLoop(); stopMic(); view('album'); musikAn = !!musik; $('albh').textContent = musikAn ? 'Musikstudio' : 'Sammelalbum'; $('wmus').hidden = musikAn; $('walb').hidden = true; $('v-album').classList.toggle('musik', musikAn);
  if (musikAn) {
    const hat = kit.some(k => save.album[k]), rest = [...Object.keys(SONGS), 'kuhglocke', 'teddy'].filter(k => Toys[k]);
    $('count').textContent = save.album.mikro ? '' : hat ? 'Tippt auf die Instrumente!' : 'Schluckt im Spiel Instrumente, dann könnt ihr sie hier spielen.';
    $('stickers').innerHTML = `<div id="kit">${kit.map(k => kachelHtml(k)).join('')}${keyRow()}${hat || roars.stimme ? studio : ''}${window.Band && hat ? bandKnopf() : ''}</div>${save.album.mikro ? '<p class="miktext">Zieh das Mikrofon auf ein Bild, dann kommt ein Lied.</p>' : ''}` + voiceTile() + mischKnopf() + rest.map(k => kachelHtml(k)).join(''); pickWind(wind); showLoop();
  } else {
    const vorn = ['trex', 'buch', 'zahlen', 'kochen', 'haus', 'globus', 'fernseher', 'teddy', ...kit, 'mikro', ...Object.keys(SONGS)].filter(k => Toys[k]), ks = [...vorn, ...Object.keys(Toys).filter(k => !vorn.includes(k)).sort((a, b) => Toys[a].need - Toys[b].need)], n = ks.filter(k => save.album[k]).length; // Spiele zuerst, dann Instrumente und Lieder
    ks.splice(ks.indexOf('mondauto'), 1); ks.splice(ks.indexOf('astronaut') + 1, 0, 'mondauto');
    $('count').textContent = n === ks.length ? 'Alle Sticker gesammelt! Tippt sie an und probiert sie aus.' : `${n} von ${ks.length} Stickern. Schluck Neues, um es zu sammeln und hier auszuprobieren.`; $('stickers').innerHTML = ks.map(k => kachelHtml(k, true)).join('');
  }
  if (mit) baer.start(kachel0('teddy'), true); // er war dabei und kommt wieder mit
}
const bandKnopf = () => { const h = kit.filter(k => save.album[k]), a = h.find(k => drums.includes(k)) || h[0], b = h.slice().reverse().find(k => k !== a) || a; return `<button id="bandan"><img alt="" src="${icons[a]}">Band zu zweit<img alt="" src="${icons[b]}"></button>`; };
// Mischpult: eine Tonspur je Instrument, Blöcke zusammenlegen (mischpult.js)
const PULT = `<svg viewBox="0 0 66 66" aria-hidden="true"><rect x="5" y="9" width="56" height="50" rx="9" fill="#4b3f55" stroke="#2a2130" stroke-width="3"/><rect x="11" y="15" width="44" height="13" rx="4" fill="#1d1624"/><path d="M15 21.500h9M35 21.500h6" stroke="#ffd23a" stroke-width="5" stroke-linecap="round"/><path d="M27.500 21.500h2M46 21.500h5" stroke="#3ec46d" stroke-width="5" stroke-linecap="round"/><path d="M17 34v19M27.700 34v19M38.300 34v19M49 34v19" stroke="#1d1624" stroke-width="3.500" stroke-linecap="round"/><g stroke="#2a2130" stroke-width="1.500"><rect x="12.500" y="43" width="9" height="6" rx="2" fill="#e5382f"/><rect x="23.200" y="36" width="9" height="6" rx="2" fill="#ff8a1f"/><rect x="33.800" y="46" width="9" height="6" rx="2" fill="#2f8de4"/><rect x="44.500" y="39" width="9" height="6" rx="2" fill="#8a55cc"/></g></svg>`;
const mischKnopf = () => window.Mischpult ? `<button id="mischan" ${kit.some(k => save.album[k]) ? '' : 'disabled'}><span class="pic">${PULT}</span><span class="name">Mischpult</span></button>` : '';
let misch = null, mischEnde = null, ladenBand = null, ladenTromp = false; const LADEN = ['bass', 'trommel', 'hihat', 'becken', 'piano', 'ebass', 'ukulele']; // das steht im Musikgeschäft in Miami
icons.ebass = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><g transform='rotate(40 50 50)'><path d='M46 4q-5-6 0-10h9q3 5 0 11l-1 6h-7z' fill='#5a3018' stroke='#2a2130' stroke-width='2'/><g fill='#d9d6e6' stroke='#2a2130'><circle cx='43' cy='-3' r='2.500'/><circle cx='43' cy='3' r='2.500'/><circle cx='57' cy='-3' r='2.500'/><circle cx='57' cy='3' r='2.500'/></g><path d='M34 52q-3-10 6-8l5 6h10l5-3q9-1 6 8-4 8 1 17 7 16-7 23-12 6-22 0-13-8-6-22 5-10 2-21z' fill='#e5382f' stroke='#2a2130' stroke-width='2.500'/><rect x='46.500' y='8' width='7.500' height='54' rx='1' fill='#7a4a2b' stroke='#2a2130' stroke-width='1.500'/><path d='M47 18h7M47 27h7M47 35h7M47 42h7M47 48h7' stroke='#d9d6e6' stroke-width='1'/><path d='M57 62q10 4 5 20l-12 6-7-6 2-14z' fill='#fff4dc'/><rect x='43' y='66' width='14' height='5' rx='1.500' fill='#2a2130'/><rect x='44' y='82' width='13' height='4' rx='1' fill='#8a86a6'/><path d='M48 0v84M49.700 0v84M51.400 0v84M53 0v84' stroke='#fff8ea' stroke-width='.7'/></g></svg>`);
function ladenBlock(k) { // was im Laden an den Instrumenten aufgenommen wurde, in Takte geschnitten
  const B = ladenBand && ladenBand(); if (!B || !B.N.length || !(B.lang > 0)) return []; const n = Math.max(1, Math.min(8, Math.round(B.lang / 2400))) * 16, T = Array.from({ length: n / 16 }, () => []);
  for (const x of B.N) { if (tileOf(x.k) !== k && !(x.k === 'rim' && k === 'trommel')) continue; const s = Math.round(x.t / B.lang * n) % n, ton = isWind(x.k) ? +x.k.slice(-1) : x.k === 'rim' ? 1 : 0, l = Math.round(x.l / B.lang * n), t = T[s >> 4]; if (!t.some(q => q[0] === s % 16 && q[1] === ton)) t.push([s % 16, ton, l > 2 ? Math.min(l, 32) : 0, x.v || 1, ...(x.r && x.r[0] ? [x.r[0]] : [])]); }
  const da = new Set(); return T.filter(t => t.length && !da.has(JSON.stringify(t)) && da.add(JSON.stringify(t))).slice(0, 4);
}
const mischOrt = () => mischEnde ? 'laden' : 'studio';
function openMisch(ende, aufnahme, tromp) {
  if (!misch) misch = Mischpult({ icons, ort: () => mischEnde ? 'laden' : 'studio', hat: k => k.startsWith('stimme') ? STIMMEN.alle(mischOrt()).length > 0 || !noMic && (!!mischEnde || !!save.album.mikro) : mischEnde ? LADEN.includes(k) || k === 'trompete' && (ladenTromp || !!save.mischladen && (save.mischladen.l || []).some(q => q && q.s && (q.s.trompete || []).some(b => b !== null))) : !!save.album[k],
    stimme: { alle: () => STIMMEN.alle(mischOrt()), lade: () => STIMMEN.lade(mischOrt()), voll: () => STIMMEN.alle(mischOrt()).length >= STIMMEN.MAX, kann: () => !noMic, an: () => mikro.an, los: f => { const o = mischOrt(); mikro.nimm(() => {}, b => f(STIMMEN.neu(o, b))); }, stopp: () => mikro.stopp(), weg: i => STIMMEN.weg(mischOrt(), i),
      ton: (k, i, t, vol, ring) => { umweg = mischBus(); const o = roar('v_' + mischOrt() + i, .95 * vol, 1, t, true); umweg = null; if (!o) return; for (const x of ring[k] || []) if (x.ab < t) mute1(x, t); o.ab = t; ring[k] = [...(ring[k] || []).filter(x => x.ab >= t), o]; } }, // Gesang gleich am Mischpult aufnehmen
   lies: () => mischEnde ? save.mischladen : save.misch, merke: d => { save[mischEnde ? 'mischladen' : 'misch'] = d; store(); }, staerke, hell, lang: k => !!roars[k + '_lang'], ac: () => ac, wach: () => audio(), tick: (eins, t) => tone(eins ? 1650 : 1100, 1000, .04, .06, 'triangle', t - ac.currentTime),
    studio: k => { if (mischEnde) return ladenBlock(k); const m = [4, 2].find(m => save.beat.p[m].length); if (!m) return []; const T = Array.from({ length: m / 2 }, () => []); for (const x of save.beat.p[m]) { const [s, q, l, z] = x.split(':'); if (tileOf(q) === k || q === 'rim' && k === 'trommel') T[s >> 3].push([s % 8 * 2, isWind(q) ? +q.slice(-1) : q === 'rim' ? 1 : 0, (+l || 0) * 2, +z ? z / 10 : 1]); } return T.filter(t => t.length); }, // Was im Musikstudio aufgenommen ist, liegt hier als Block bereit
    ton: (...a) => { umweg = mischBus(); try { mischTon(...a); } finally { umweg = null; } }, aus: ring => { for (const k in ring) for (const o of ring[k]) mute1(o, ac.currentTime); }, an: (id, k, st) => { klack = false; if (isWind(k) || roars[k + '_lang'] ? !ringOn(id, k, st) : true) if (!isWind(k)) sounds[k](st); return klack; }, weg: ringOff, ende: () => { if (mischEnde) return mischEnde(); const b = $('mischan'); if (b) b.focus({ preventScroll: true }); } });
  mischEnde = ende || null; ladenBand = aufnahme || null; ladenTromp = !!tromp; audio(); if (mic) stopMic(); stopLoop(); if (!ende) { still(); closeBird(); } misch.open(); // das Musikgeschäft in Miami hat eigene Lieder, eigene Aufnahmen und nur die Instrumente, die dort stehen
}
function mischTon(k, l, t, st, vol, h, ring, alle, hoehe) { // ein Ton zu einer festen Zeit; ein neuer löst auf demselben Instrument den alten ab
  const w = isWind(k), g = /^[fte]/.test(k) && w ? tileOf(k) : k, v = (w ? winds[tileOf(k)].vol : loud[k]) * st * vol, dauer = l * h; if (!(v > .001)) return; const lang = !w && dauer > .4 && roars[k + '_lang'];
  const o = w ? blow(k, t) : lang && k === 'trommel' ? wirbel(t, st * vol) : roar(lang ? k + '_lang' : k, v, 1, t, k === 'stimme'); if (!o) return; if (hoehe) o.playbackRate.setValueAtTime(o.playbackRate.value * 2 ** (hoehe / 12), ac.currentTime); if (w) { o.vol.value = v; cut(o, v, t + (l ? dauer - .02 : k[0] === 'u' ? 1.2 : /^[pe]/.test(k) ? .5 : .25), k[0] === 'u' ? .3 : /^[pe]/.test(k) ? .1 : .045); }
  if (lang) { const e = t + dauer; o.vol.setValueAtTime(v, e); o.vol.setTargetAtTime(0, e, .06); o.stop(e + .45); }
  const alt = ring[g] || []; if (!alle && (w || roars[k + '_lang'] || k === 'stimme')) for (const x of alt) if (x.ab < t) mute1(x, t); o.ab = t; ring[g] = alle ? [...alt, o] : [...alt.filter(x => x.ab >= t), o];
}
let band = null, bandFrei = false; function openBand(ende) { // zwei Kinder, zwei Hälften, zwei Instrumente (band.js)
  if (!band) band = Band({ icons, hat: k => bandFrei || k.startsWith('bongo') || (k === 'tom' ? !!(save.album.trommel || save.album.bass) : !!save.album[k]), wahl: () => save.band, merke: w => { save.band = w; store(); }, staerke, hell, an: (id, k, st) => { if (isWind(k) || roars[k + '_lang'] ? !ringOn(id, k, st) : true) if (!isWind(k)) sounds[k](st); }, aus: ringOff, reib, ende: () => { const b = $('bandan'); if (b) b.focus({ preventScroll: true }); } });
  bandFrei = !!ende; audio(); if (mic) stopMic(); stopLoop(); if (!ende) { still(); closeBird(); } band.open(ende); // in Miami liegen alle Instrumente bereit
}
// Vom Mikrofon im Album gleich zu der Stelle im Musikstudio, wo es liegt, mit den Bildern zum Draufziehen darunter
function zumMikro() { const v = $('stickers').querySelector('.voice'), z = $('veil'); if (!v) return; z.scrollTop += v.getBoundingClientRect().top - z.getBoundingClientRect().top - 78; const b = [v.querySelector('button'), ...$('stickers').querySelectorAll(DROP.stimme)].filter(b => !b.disabled); b.forEach(x => x.classList.add('cand')); setTimeout(() => b.forEach(x => x.classList.remove('cand')), 2200); }
const kachel0 = k => $('stickers').querySelector(`[data-k=${k}]`);
function who() { state = 'who'; view('who'); $('veil').hidden = false; }
function nap() { state = 'nap'; save.nap = true; store(); view('nap'); $('veil').hidden = false; }
function pickMode(kid) { save.kid = kid; save.fed = 0; store(); start(isOpen() - 1); }
const pause = () => { if (state === 'play') { state = 'pause'; P.forEach(p => { p.joy = null; }); keys.clear(); show(); } };
const resume = () => { stopLoop(); state = 'play'; $('veil').hidden = true; canvas.focus({ preventScroll: true }); };

/* ---------- Steuerung ---------- */
const keys = new Set(), held = id => P.find(p => p.joy && p.joy.id === id);
const dirs = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
// Zu zweit gehört die linke Bildschirmhälfte Spieler 1, die rechte Spieler 2
const sideOf = new Map(); // Finger -> Spieler, bleibt gleich, auch wenn der Finger über die Mitte wandert
const grip = (e, i) => { P[i].joy = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 }; return P[i]; };
// Der neueste Finger einer Seite steuert immer; so kann kein verlorener oder aufliegender Finger die Steuerung sperren
canvas.addEventListener('pointerdown', e => { audio(); const i = two() && e.clientX > innerWidth / 2 ? 1 : 0; sideOf.set(e.pointerId, i); if (state !== 'play') return; try { canvas.setPointerCapture(e.pointerId); } catch (x) { /* Finger schon weg */ } grip(e, i); });
canvas.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
canvas.addEventListener('pointermove', e => { let p = held(e.pointerId);
  // Finger liegt noch auf, steuert aber nicht (neue Runde, Unterbrechung): einfach weitermachen
  if (!p) { const i = two() ? sideOf.get(e.pointerId) : 0; if (state !== 'play' || !e.buttons || !sideOf.has(e.pointerId) || P[i].joy) return; p = grip(e, i); }
  const j = p.joy;
  let x = e.clientX - j.x, y = e.clientY - j.y; const l = Math.hypot(x, y), m = 64;
  if (l > m) { j.x += x * (1 - m / l); j.y += y * (1 - m / l); x *= m / l; y *= m / l; } // Ankerpunkt wandert mit
  j.dx = Math.hypot(x, y) < 5 ? 0 : x / m; j.dy = Math.hypot(x, y) < 5 ? 0 : y / m; });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(t, e => { const p = held(e.pointerId); if (p) p.joy = null; if (t !== 'lostpointercapture') sideOf.delete(e.pointerId); });
addEventListener('keydown', e => { if (dirs[e.code] && state === 'play') { audio(); keys.add(e.code); e.preventDefault(); } else if (e.code === 'Escape') { if (state === 'play') pause(); else if (state === 'pause') resume(); } });
addEventListener('keyup', e => keys.delete(e.code)); addEventListener('blur', () => { keys.clear(); P.forEach(p => { p.joy = null; }); });
addEventListener('spielpause', () => { penUp(); for (const id of [...rings.keys()]) ringOff(id); stopLoop(); stopMic(); stopSong(); if (spieler && !spieler.paused) { spieler.pause(); if (spieler.onended) spieler.onended(); } }); // Pausenfrage: Musik aus
document.addEventListener('visibilitychange', () => { if (document.hidden) { penUp(); for (const id of [...rings.keys()]) ringOff(id); stopLoop(); stopMic(); stopSong(); } if (document.hidden && begun) pause(); });
$('menu').onclick = () => { audio(); pause(); };
$('go').onclick = () => { audio(); if (state !== 'won') return resume(); const next = lv + 1; if (save.kid && save.fed >= 3) { start(next); $('hand').hidden = true; nap(); } else start(next); };
function chooseTeam() { for (const b of document.querySelectorAll('#v-team [data-p]')) b.classList.toggle('main', b.dataset.p === save.play); view('team'); }
$('team').onclick = chooseTeam;
$('v-team').onclick = e => { const b = e.target.closest('button'); if (b && b.dataset.p) { save.play = b.dataset.p; store(); start(Math.min(lv, isOpen() - 1)); } };
$('worlds').onclick = e => { const b = e.target.closest('button'); if (b) { save.world = b.dataset.w; store(); start(isOpen() - 1); } };
$('mode').onclick = who; $('kid').onclick = () => pickMode(true); $('big').onclick = () => pickMode(false);
$('glb').onclick = () => { if ($('glb').classList.contains('noch')) { audio(); $('text').textContent = 'Der Globus steckt im Zimmer, in Level 8. Schluck ihn mit dem Loch!'; tone(330, 250, .14, .12, 'triangle'); if (!calm) $('glb').animate([{ transform: 'none' }, { transform: 'rotate(-4deg)' }, { transform: 'rotate(4deg)' }, { transform: 'rotate(-2deg)' }, { transform: 'none' }], 380); return; } zumGlobus(() => $('glb').focus({ preventScroll: true })); };
$('glb2').onclick = () => { if (state !== 'play') return; pause(); zumGlobus(resume); };
let direkt = false; for (const [id, m] of [['alb', false], ['mus', true]]) { $(id).onclick = () => { audio(); direkt = false; album(m); }; $(id + '2').onclick = () => { audio(); if (state !== 'play') return; pause(); direkt = true; album(m); }; } for (const [id, m] of [['walb', false], ['wmus', true]]) $(id).onclick = () => { audio(); album(m); { const w = $('v-album').querySelector('.wechsel:not([hidden]),button'); if (w) w.focus({ preventScroll: true }); } }; // vom Spiel direkt ins Album und genauso zurück
$('back').onclick = () => { if (!direkt) return view('main'); direkt = false; view('main'); resume(); };
// Instrumente klingen schon beim Aufsetzen des Fingers, auch schnell und mit zwei Fingern; der Name kommt erst, wenn kurz Ruhe ist
const drums = ['hihat', 'trommel', 'bass', 'becken', 'triangel'], kit = [...drums, 'ukulele', 'floete', 'trompete', 'piano']; let nameIn = 0, wind = 'floete';
/* ---------- Sticker bewegen sich beim Antippen ---------- */
// Würfel aus sechs Flächen: 2 liegt in Ruhe oben; UP dreht die gewünschte Zahl nach oben
const PIPS = [[4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]], SIDE = ['', 'rotateX(90deg)', 'rotateY(90deg)', 'rotateY(-90deg)', 'rotateX(-90deg)', 'rotateY(180deg)'], UP = [[90, 0], [0, 0], [0, -90], [0, 90], [180, 0], [-90, 0]];
const DIE = `<span class="table"><span class="die">${SIDE.map((t, i) => `<span class="face" data-n="${i + 1}" style="transform:${t} translateZ(18px)">${Array.from({ length: 9 }, (_, j) => `<i${PIPS[i].includes(j) ? ' class="dot"' : ''}></i>`).join('')}</span>`).join('')}</span></span>`;
const WORDS = ['Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs'];
let rolled = 0, rollEnd = 0;
function roll(b) {
  const n = rolled = 1 + Math.floor(Math.random() * 6), [x, z] = UP[n - 1], y = Math.floor(Math.random() * 4) * 90 + 25 + Math.random() * 40, die = b.querySelector('.die'), table = b.querySelector('.table'), name = b.querySelector('.name');
  const at = (a, c, d) => `rotateX(-48deg) rotateY(${y + c}deg) rotateX(${x + a}deg) rotateZ(${z + d}deg)`; die.style.transform = at(0, 0, 0); clearTimeout(rollEnd);
  const done = () => { name.textContent = 'Eine ' + n + '!'; }; if (calm) return done(); name.textContent = '…';
  die.animate([{ transform: at(-810, -300, 540) }, { transform: at(0, 0, 0) }], { duration: 760, easing: 'cubic-bezier(.2,.6,.35,1)' });
  table.animate([{ translate: '-34px -14px' }, { translate: '-12px 4px', offset: .25 }, { translate: '4px -12px', offset: .45 }, { translate: '9px 3px', offset: .65 }, { translate: '4px -3px', offset: .8 }, { translate: '0 0' }], { duration: 760 }); rollEnd = setTimeout(done, 760);
}
// Drei Bisse, dann liegt ein neues Stück da. Ein Biss = drei überlappende Kreise in der Farbe der Taste
const BITES = [[[22, -9], [27, 4], [19, 11]], [[-24, -2], [-20, 11], [-28, 8]], [[10, -20], [-3, -24], [21, -24]]];
function bite(b) {
  const pic = b.querySelector('.pic'), n = +(b.dataset.bites || 0); if (n >= 3) { pic.querySelectorAll('.bite').forEach(x => x.remove()); b.dataset.bites = 0; if (!calm) pic.animate([{ transform: 'scale(.2)' }, { transform: 'scale(1.1)', offset: .7 }, { transform: 'none' }], 260); return false; }
  for (const [x, y] of BITES[n]) { const i = document.createElement('i'); i.className = 'bite'; i.style.left = `calc(50% + ${x}px)`; i.style.top = `calc(50% + ${y}px)`; pic.append(i); }
  b.dataset.bites = n + 1; if (!calm) { pic.animate([{ transform: 'none' }, { transform: `translateX(${[-5, 5, 0][n]}px) rotate(${[-9, 9, 0][n]}deg) scale(.92)` }, { transform: 'none' }], 220); crumbs(pic, BITES[n][0]); } return true;
}
function crumbs(pic, [x, y]) { for (let i = 0; i < 5; i++) { const c = document.createElement('i'); c.className = 'crumb'; c.style.left = `calc(50% + ${x}px)`; c.style.top = `calc(50% + ${y}px)`; pic.append(c); c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${(Math.random() - .5) * 46}px,${18 + Math.random() * 26}px)`, opacity: 0 }], 480).onfinish = () => c.remove(); } }
const MOVE = { still: [['none', 'none'], 60], rub: [['none', 'translate(-20px,6px) rotate(-12deg)', 'translate(20px,2px) rotate(8deg)', 'translate(-18px,-4px) rotate(-10deg)', 'translate(16px,-8px) rotate(6deg)', 'none'], 620],
  puff: [['none', 'translateY(2px) scale(1.04,.95)', 'translateY(-2px) scale(.98,1.03)', 'none'], 320],
  fly: [['none', { transform: 'translate(-2px,3px)', offset: .06 }, { transform: 'translate(2px,3px)', offset: .12 }, { transform: 'translate(-2px,2px)', offset: .18 }, { transform: 'translate(1px,0)', offset: .24 }, { transform: 'translateY(-150px)', offset: .62 }, { transform: 'translateY(120px)', offset: .62 }, 'none'], 1900], drive: [['none', 'translateX(-7px)', { transform: 'translateX(125px)', offset: .5 }, { transform: 'translateX(125px)', offset: .75 }, { transform: 'translateX(-125px)', offset: .75 }, 'none'], 1500],
  hover: [['none', 'translate(-9px,-9px) rotate(-10deg)', 'translate(9px,-12px) rotate(10deg)', 'translate(-5px,-5px) rotate(-5deg)', 'none'], 900], hop: [['none', 'scale(1.12,.84)', 'translateY(-20px) scale(.94,1.08)', 'scale(1.12,.86)', 'translateY(-8px)', 'none'], 620],
  squash: [['none', 'scale(1.18,.68)', 'scale(.93,1.12)', 'scale(1.12,.8)', 'none'], 520], shake: [['none', 'translateX(-5px) rotate(-5deg)', 'translateX(5px) rotate(5deg)', 'translateX(-4px) rotate(-4deg)', 'translateX(4px) rotate(4deg)', 'none'], 560],
  rover: [['none', { transform: 'translateX(-5px) rotate(-5deg)', offset: .07 }, { transform: 'translate(22px,-6px) rotate(-9deg)', offset: .17 }, { transform: 'translate(48px,1px) rotate(5deg)', offset: .26 }, { transform: 'translate(82px,-5px) rotate(-6deg)', offset: .35 }, { transform: 'translateX(130px)', offset: .45 }, { transform: 'translateX(130px)', offset: .55 }, { transform: 'translateX(-130px)', offset: .55 }, { transform: 'translate(-60px,-6px) rotate(-7deg)', offset: .7 }, { transform: 'translate(-26px,1px) rotate(4deg)', offset: .82 }, 'none'], 1900],
  spin: [['none', 'rotate(360deg)'], 800], rock: [['none', 'rotate(-14deg)', 'rotate(12deg)', 'rotate(-8deg)', 'none'], 1100], stomp: [['none', 'translateY(-12px) rotate(-8deg)', 'translateY(2px) scale(1.12)', 'translateY(-7px) rotate(7deg) scale(1.12)', 'none'], 800],
  fall: [['none', 'rotate(24deg)', 'rotate(82deg)', 'rotate(74deg)', 'rotate(82deg)', 'none'], 850], hit: [['none', 'scale(.9) rotate(-4deg)', 'scale(1.06) rotate(3deg)', 'none'], 190]
};
const HOW = {}; for (const [m, ks] of Object.entries({ fly: 'rakete', drive: 'auto waggon', rover: 'mondauto', puff: 'lok', hover: 'ufo satellit astronaut', hop: 'ball kokos alien teddy huetchen helm vogel', shake: 'krebs zahlen kochen fernseher haus eimer spray kuhglocke', rub: 'radierer', haul: 'bagger kipper', spin: 'murmel planet seestern mondstein fass', still: 'buch', rock: 'boot', stomp: 'dino trex', fall: 'kegel stift rohr', hit: 'hihat trommel bass becken triangel stimme ukulele floete trompete piano' })) for (const k of ks.split(' ')) HOW[k] = m;
const FOOD = ['apfel', 'keks', 'donut', 'burger', 'torte'];
function puff(b, x, y, dx, dy, size, delay, dur, col) {
  const c = document.createElement('i'); c.className = 'puff'; c.style.cssText = `left:calc(50% + ${x}px);top:calc(50% + ${y}px);width:${size}px;height:${size}px;margin:-${size / 2}px${col ? ';background:' + col : ''}`; b.querySelector('.pic').append(c);
  c.animate([{ transform: 'scale(.3)', opacity: 0 }, { transform: `translate(${dx * .3}px,${dy * .4}px) scale(1)`, opacity: .95, offset: .25 }, { transform: `translate(${dx}px,${dy}px) scale(1.9)`, opacity: 0 }], { duration: dur, delay, fill: 'backwards', easing: 'ease-out' }).onfinish = () => c.remove();
}
// Kipper und Bagger: Film aus Einzelbildern [Bild, ms], Fahrt [px, ms], dazu ein Erdhaufen, der liegen bleibt
const seq = (a, z, t0, t1) => Array.from({ length: Math.abs(z - a) + 1 }, (_, i, n = Math.abs(z - a)) => [a + Math.sign(z - a) * i, t0 + (t1 - t0) * i / n]);
const HAUL = { // haufen: [wächst ab, fertig, blasst ab, weg]
  kipper: { n: 20, T: 3300, film: [...seq(0, 14, 250, 1250), ...seq(15, 19, 1350, 1700), [0, 2500]], fahrt: [[0, 0], [15, 250], [15, 1750], [130, 2450], [-130, 2451], [-130, 2600], [0, 3300]], stand: 15, haufen: [800, 1250, 2250, 2500], e0: 750 },
  bagger: { n: 32, T: 3900, film: [...seq(0, 23, 0, 1150), [0, 1200], ...seq(24, 31, 1300, 1750), [0, 3000]], fahrt: [[0, 0], [-10, 1200], [-10, 2050], [-130, 2800], [-130, 3100], [0, 3900]], stand: -10, haufen: [1500, 1850, 2800, 3050], e0: 1450 }
};
function drehGlobus(b) { if (calm) return; const pic = b.querySelector('.pic'), img = pic.querySelector('img'), t = document.createElement('span'); pic.querySelectorAll('.turn').forEach(x => x.remove()); t.className = 'turn'; t.style.backgroundImage = `url(${icons.globus_film})`; t.style.backgroundSize = 36 * 66 + 'px 66px'; pic.append(t); img.style.visibility = 'hidden';
  const N = 108, M = N * .432; t.animate(Array.from({ length: N + 1 }, (_, i) => ({ backgroundPosition: -((36 - i % 36) % 36) * 66 + 'px 0', offset: i < M ? .432 * Math.sqrt(i / M) : 1 - .568 * Math.sqrt((N - i) / (N - M)), easing: 'step-end' })), 2200).onfinish = () => { t.remove(); if (!pic.querySelector('.turn')) img.style.visibility = ''; }; } // er dreht sich wie der große Globus und wird schneller, bis der aufgeht
function haul(b, k) {
  const { n, T, film, fahrt, stand, haufen: [h0, h1, h2, h3], e0 } = HAUL[k], S = spot[k], slope = S.vor[1] / S.vor[0], hx = S.haufen[0] + stand, hy = S.haufen[1] + stand * slope, ex = S.klappe[0] + stand, ey = S.klappe[1] + stand * slope; noise(700, 260, .55, .3, 'lowpass', e0 / 1000); if (calm) return;
  const pic = b.querySelector('.pic'), img = pic.querySelector('img'); pic.querySelectorAll('.turn,.pile,.puff').forEach(x => x.remove());
  const p = document.createElement('img'), t = document.createElement('span'); p.className = 'pile'; p.alt = ''; p.src = icons.haufen; p.style.marginLeft = hx - 17 + 'px'; p.style.top = 33 + hy - 18 + 'px'; t.className = 'turn'; t.style.backgroundImage = `url(${icons[k + '_film']})`; t.style.backgroundSize = n * 66 + 'px 66px'; pic.append(...(k === 'kipper' ? [p, t] : [t, p])); img.style.visibility = 'hidden';
  const at = ([i, ms]) => ({ backgroundPosition: -i * 66 + 'px 0', offset: ms / T, easing: 'step-end' }), last = film[film.length - 1][0]; t.animate([...(film[0][1] ? [at([film[0][0], 0])] : []), ...film.map(at), at([last, T])], T);
  t.animate(fahrt.map(([x, ms]) => ({ transform: `translate(${x}px,${(x * slope).toFixed(1)}px)`, offset: ms / T, easing: 'ease-in-out' })), T).onfinish = () => { t.remove(); p.remove(); if (!pic.querySelector('.turn')) img.style.visibility = ''; };
  p.animate([{ transform: 'scale(0)', opacity: 1, offset: 0 }, { transform: 'scale(0)', opacity: 1, offset: h0 / T }, { transform: 'scale(1)', opacity: 1, offset: h1 / T }, { transform: 'scale(1)', opacity: 1, offset: h2 / T }, { transform: 'scale(1)', opacity: 0, offset: h3 / T }, { transform: 'scale(1)', opacity: 0, offset: 1 }], T);
  for (let i = 0; i < 9; i++) puff(b, ex + (i % 3 - 1) * 4, ey, (hx - ex) * .8 + (i % 3 - 1) * 3, hy - ey, 6 + i % 3 * 2, e0 + i * 50, 330, ['#6b4226', '#7d5232', '#8a5c39'][i % 3]);
  for (let i = 0; i < 4; i++) puff(b, k === 'kipper' ? -20 + i * 18 : 16 - i * 18, (k === 'kipper' ? -20 + i * 18 : 16 - i * 18) * slope + 8, k === 'kipper' ? -9 : 9, -7, 9, (k === 'kipper' ? 1900 : 2200) + i * 110, 700);
}
// Karaoke: Mikrofon auf einen Sticker ziehen. Eigene kleine Texte; Weisen: alte Volkslieder (gemeinfrei) oder selbst erfunden.
// Je Silbe Text:Ton:Länge, Strich am Ende = Wort geht weiter; q = Sekunden je Zählzeit, m = Zählzeiten je Takt
const SONGS = {
  vogel: { q: .42, m: 4, t: ['Su-:e per-:e vo-:g gel,:g flieg:e ganz:d weit:c:2', 'in:d dem:d bun-:f ten:f Fe-:e der-:d kleid.:g:2', 'Klei-:e ner:e Um-:g hang,:g gro-:a ßer:h Mut,:C:2', 'al-:C les,:g al-:a les:f wird:e jetzt:d gut!:c:2'] },
  ente: { q: .44, m: 4, t: ['Klei-:c ne:d gel-:e be:f En-:g:2 te:g:2', 'schwimmt:a im:a Ba-:a de-:a schaum,:g:4', 'macht:a die:a Na-:a se:a nass,:g:4', 'wa-:f ckelt:f mit:f den:f Fü-:e:2 ßen:e:2', 'und:g hat:g ganz:g viel:g Spaß!:c:4'] },
  lok: { q: .46, m: 4, t: ['Klei-:c ne:d Dampf-:e lok,:c klei-:c ne:d Dampf-:e lok,:c', 'tschu,:e tschu,:f tschu!:g:2 Tschu,:e tschu,:f tschu!:g:2', 'Fährst:g:.5 mit:a:.5 uns:g:.5 nach:f:.5 Hau-:e se,:c fährst:g:.5 mit:a:.5 uns:g:.5 nach:f:.5 Hau-:e se,:c', 'ruh:c dich:G aus!:c:2 Ruh:c dich:G aus!:c:2'] },
  boot: { q: .25, m: 6, t: ['Schau-:c:3 kel,:c:3 klei-:c:2 nes:d Boot,:e:3', 'ü-:e:2 ber:d Wel-:e:2 len:f hin,:g:6', 'blub-:C ber-:C di:C blub-:g ber-:g di:g blub-:e ber-:e di:e blub-:c ber-:c di,:c', 'ich:g:2 sitz:f mit-:e:2 ten:d drin!:c:6'] },
  rakete: { q: .42, m: 4, t: ['Drei,:c zwei,:c eins,:g jetzt:g geht:a es:a los,:g:2', 'un-:f ser:f Feu-:e er-:e schweif:d ist:d groß!:c:2', 'Hoch:g hin-:g auf:f zum:f Ster-:e nen-:e zelt,:d:2', 'win-:g ken:g wir:f der:f gan-:e zen:e Welt.:d:2', 'Vor:c dem:c Schla-:g fen,:g fünf:a nach:a acht,:g:2', 'lan-:f den:f wir:e ganz:e sanft:d und:d sacht.:c:2'] },
  bagger: { q: .42, m: 4, t: ['Brumm,:g brumm,:f brumm,:e:2', 'Bag-:d ger,:e dreh:f dich:d um!:c:4', 'Schau-:e fel:f run-:g ter,:e Er-:d de:e ho-:f len,:d', 'auf:e den:f gro-:g ßen:e Hau-:d fen:e rol-:f len.:d', 'Brumm,:g brumm,:f brumm,:e:2', 'Bag-:d ger,:e dreh:f dich:d um!:c:4'] },
  dino: { q: .42, m: 4, t: ['Di-:g no:e groß:e:2 stampft:f gleich:d los,:d:2', 'frisst:c das:d Gras:e und:f auch:g das:g Moos.:g:2', 'Lan-:g ger:e Hals,:e:2 lan-:f ger:d Schwanz,:d:2', 'wa-:c ckelt:e wie:g beim:g Tanz!:c:4'] },
  torte: { q: .4, m: 4, t: ['Rüh-:g re,:g rüh-:e re,:e rüh-:g re:g um,:e:2', 'But-:f ter,:f Zu-:d cker,:d di-:f del-:f dum!:d:2', 'Ker-:e zen:f o-:g ben:a drauf:g und:f dann:e:2', 'bei-:d ßen:e wir:f die:d Tor-:e te:d an!:c:2'] }
};
const SEMI = { G: -5, A: -3, H: -1, c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, h: 11, C: 12 }; let song = null;
function key(n, at, len, vol) { const g = n > 3, o = roar(g ? 'piano_g' : 'piano_c', vol, 2 ** ((g ? n - 7 : n) / 12), at, true); if (o) { cut(o, vol, at + len, .09); song.live.push(o); } }
function stopSong() { if (!song) return; const me = song; song = null; me.timers.forEach(clearTimeout); clearInterval(me.run); for (const o of me.live) try { o.stop(0); } catch (e) { /* Ton schon aus */ } me.box.remove(); $('card').style.paddingBottom = ''; }
function startSong(k, back) {
  closeBird(true); stopSong(); stopLoop(); audio(); clearTimeout(nameIn); hush(); if (!ac) return;
  const S = SONGS[k], box = document.createElement('div'); box.id = 'sing'; box.innerHTML = `<img alt="" src="${icons[k]}"><p><b></b><span></span></p><button aria-label="Noch einmal"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12a7 7 0 1 0 2.5-5.4M5 4v4h4"/></svg></button><button aria-label="Karaoke beenden"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`; document.body.append(box); $('card').style.paddingBottom = '170px';
  const [again, end] = box.querySelectorAll('button'), now = box.querySelector('b'), next = box.querySelector('p span'), img = box.querySelector('img'); again.onclick = () => startSong(k, y0); end.onclick = () => { stopSong(); glide(y0); };
  // Noten in Zählzeiten auslegen
  let at = 0; const lines = S.t.map(l => l.split(' ').map(x => { const [w, n, d] = x.split(':'), o = { w, n: SEMI[n], d: +d || 1, at }; at += o.d; return o; })), all = lines.flat(), beats = Math.ceil(at / S.m) * S.m, lead = S.m === 6 ? 12 : 4;
  // zu jedem Takt der Akkord (C, F oder G), der am besten zur Melodie passt
  const chord = b => { const w = [0, 5, 7].map(c => all.filter(o => o.at >= b && o.at < b + S.m).reduce((a, o) => a + ([0, 4, 7].includes((o.n - c + 24) % 12) ? o.d : 0), 0)); return b + S.m >= beats ? 0 : [0, 5, 7][w.indexOf(Math.max(...w))]; };
  const plan = all.map(o => [o.at, (t, me) => key(o.n, t, o.d * S.q * .92, .5)]), half = S.m / 2;
  for (let b = -lead; b < beats; b++) { const in1 = ((b % S.m) + S.m) % S.m; if (b < 0) { if (S.m !== 6 || in1 % 3 === 0) plan.push([b, t => roar('hihat', .4, 1, t, true)]); continue; } if (in1 === 0) { const c = chord(b); plan.push([b, t => { key(c - 12, t, half * S.q, .3); roar('bass', .45, 1, t, true); }]); plan.push([b + half, t => { key(c - 5 > 0 ? c - 17 : c - 5, t, half * S.q, .22); roar('hihat', .16, 1.1, t, true); }]); } }
  const lit = [...all.map(o => [o.at, NOTE.includes(o.n) ? 'piano' + NOTE.indexOf(o.n) : 'piano'])]; for (let b = -lead; b < beats; b++) { const i = ((b % S.m) + S.m) % S.m; if (b < 0 ? S.m !== 6 || i % 3 === 0 : i === half) lit.push([b, 'hihat']); else if (b >= 0 && i === 0) lit.push([b, 'bass']); }
  pickWind('piano'); const veil = $('veil'), y0 = back === undefined ? veil.scrollTop : back, glide = y => veil.scrollTo({ top: y, behavior: calm ? 'auto' : 'smooth' }); $('kit').scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); // Instrumente zeigen, sie werden beim Spielen angetippt
  plan.sort((a, b) => a[0] - b[0]); const me = song = { box, live: [], timers: [], run: 0, k }, t0 = ac.currentTime + .15 + lead * S.q; let i = 0;
  const show = n => { const words = l => l ? l.map((o, j) => `<i>${o.w.replace(/-$/, '')}</i>${/-$/.test(o.w) ? '' : ' '}`).join('') : ''; now.innerHTML = words(lines[n]); next.textContent = (lines[n + 1] || []).map(o => o.w.replace(/-$/, '\u0001') + ' ').join('').replace(/\u0001 /g, ''); }; show(0);
  const later = (b, f) => me.timers.push(setTimeout(f, Math.max(0, (t0 + b * S.q - ac.currentTime + (ac.outputLatency || 0)) * 1000)));
  lines.forEach((l, n) => { if (n) later(l[0].at - .35, () => show(n)); l.forEach((o, j) => later(o.at, () => { const e = now.children[j]; if (e) e.className = 'on'; })); });
  if (!calm) for (let b = 0; b < beats; b += S.m === 6 ? 3 : 1) later(b, () => img.animate([{ transform: 'none' }, { transform: 'translateY(-9px) rotate(6deg)' }, { transform: 'none' }], { duration: S.q * (S.m === 6 ? 2600 : 850), easing: 'ease-out' }));
  later(beats + .5, () => { now.textContent = 'Super gesungen!'; next.textContent = ''; [0, .09, .2, .28, .41, .5, .62, .7, .84].forEach((t, i) => noise(1500 + i % 3 * 400, 1100, .07, .22, 'bandpass', t)); }); later(beats + 7 / S.q, () => { stopSong(); glide(y0); });
  for (const [b, k] of lit) later(b, () => { const e = $('stickers').querySelector(`[data-k=${tileOf(k)}]`); if (e && !e.disabled) blink(k); });
  const run = () => { while (i < plan.length && t0 + plan[i][0] * S.q < ac.currentTime + .4) { const [b, f] = plan[i++]; f(Math.max(ac.currentTime + .005, t0 + b * S.q), me); } }; run(); me.run = setInterval(run, 60);
}
// Gag: Buntstift gedrückt halten, dann kommt er aus seiner Karte und malt frei auf dem Album
let pen = null, drewAt = -1e9, ink = { stift: 0, spray: 0 }; const INK = [0, 215, 115, 35, 285]; // Farbdrehung je Strich, 0 = rot
const tint = deg => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), [r, g, b] = [229, 56, 47], q = (x, y, z) => Math.max(0, Math.min(255, Math.round(x * r + y * g + z * b))); return `rgb(${q(.213 + .787 * c - .213 * s, .715 - .715 * c - .715 * s, .072 - .072 * c + .928 * s)},${q(.213 - .213 * c + .143 * s, .715 + .285 * c + .14 * s, .072 - .072 * c - .283 * s)},${q(.213 - .213 * c - .787 * s, .715 - .715 * c + .715 * s, .072 + .928 * c + .072 * s)})`; };
const nextInk = k => INK[ink[k] % INK.length], inkCss = k => ink[k] !== undefined && nextInk(k) ? `filter:hue-rotate(${nextInk(k)}deg)` : '';
function penDown(e) {
  if (pen || !e.isPrimary || e.button > 0) return; drewAt = -1e9; const b = e.target.closest(':is([data-k=stift],[data-k=spray],[data-k=astronaut],[data-k=vogel],[data-k=stimme]):not(:disabled)'); if (!b || b.dataset.k === 'stimme' && mic) return; if (b.dataset.k === 'stimme') { stopSong(); if (loop && !loop.rec) stopLoop(); } // Mikrofon unterbricht, was gerade spielt
  pen = { id: e.pointerId, x: e.clientX, y: e.clientY, b, k: b.dataset.k, was: b.dataset.k === 'stimme' && loop ? [...hits()] : null, spray: b.dataset.k === 'spray', mouse: e.pointerType === 'mouse', up: e.pointerType === 'mouse' ? 0 : 16, timer: setTimeout(penOut, ['astronaut', 'stimme'].includes(b.dataset.k) ? 200 : 320) };
}
const kostuem = (b, k) => { const i = b.querySelector('.pic img'); if (i) i.src = icons[k]; }; // Supervogel: beim Solo ohne Kostüm
// Feuerschweif über dem ganzen Bildschirm: Glutbälle, die von Gelb über Orange zu Rauch werden
function feuerschweif(G) {
  let c = null, x = null, an = false, letzt = 0, ring = null, kopf = null; const P = [], f = Math.random, k = Math.min(2, devicePixelRatio || 1) * .6, ball = (r, g, b) => { const e = document.createElement('canvas'), z = e.getContext('2d'), v = z.createRadialGradient(32, 32, 0, 32, 32, 32); e.width = e.height = 64; [[0, 1], [.6, .85], [1, 0]].forEach(([o, a]) => v.addColorStop(o, `rgba(${r},${g},${b},${a})`)); z.fillStyle = v; z.fillRect(0, 0, 64, 64); return e; };
  let F = null; const start = () => { if (an) return; F = F || [ball(110, 92, 92), ball(206, 38, 20), ball(247, 92, 12), ball(255, 158, 20), ball(255, 222, 70)]; c = document.createElement('canvas'); c.className = 'planlos'; c.style.cssText = 'width:100%;height:100%;z-index:59;filter:none'; c.width = innerWidth * k; c.height = innerHeight * k; x = c.getContext('2d'); document.body.append(c); an = true; letzt = performance.now(); };
  const aus = () => { an = false; P.length = 0; ring = null; if (c) c.remove(); c = null; };
  const mal = t => { if (!an) return; const dt = Math.min(.05, (t - letzt) / 1000); letzt = t; x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; p.t += dt / p.l; if (p.t >= 1) { P.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; }
    for (let s = 0; s < 5; s++) for (const p of P) { const n = p.t < .1 ? 4 : p.t < .28 ? 3 : p.t < .56 ? 2 : p.t < .82 ? 1 : 0; if (n !== s) continue; const g = p.g * (1.1 - p.t * .75); x.globalAlpha = n ? .9 : .4 * (1 - p.t) / .18; x.drawImage(F[n], p.x - g, p.y - g, g * 2, g * 2); }
    if (kopf) { const h = G * kopf[2]; [[1, 1], [2, .82], [3, .62], [4, .42]].forEach(([n, w]) => { const e = h * w * (1 + f() * .12); x.globalAlpha = .95; x.drawImage(F[n], kopf[0] - e, kopf[1] - e, e * 2, e * 2); }); kopf = null; }
    if (ring) { ring.t += dt / .6; if (ring.t < 1) { x.globalAlpha = (1 - ring.t) * .8; x.strokeStyle = '#ffb52e'; x.lineWidth = G * .16 * (1 - ring.t); x.beginPath(); x.ellipse(ring.x, ring.y, G * 2.2 * ring.t, G * 1.3 * ring.t, 0, 0, 7); x.stroke(); } else ring = null; }
    x.globalAlpha = 1; if (!P.length && !ring) aus(); };
  const nach = (px, py, st, n) => { start(); for (let i = 0; i < n && P.length < 520; i++) P.push({ x: px + (f() - .5) * G * .4 * st, y: py + (f() - .5) * G * .4 * st, vx: (f() - .5) * 60, vy: -20 - f() * 50, g: G * (.24 + f() * .26) * st, l: .55 + f() * .75, t: 0 }); };
  return { nach, aus, mal, kopf(px, py, st) { start(); kopf = [px, py, st]; }, knall(px, py) { nach(px, py, 1.2, 6); for (let i = 0; i < 46; i++) { const a = f() * 6.3, v = G * (1 + f() * 3.2); P.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .7, g: G * (.12 + f() * .24), l: .4 + f() * .6, t: 0 }); } ring = { x: px, y: py + G * .3, t: 0 }; } };
}
// ... und eilt planlos über den Bildschirm: rennen, abrupt stehen, umschauen, am Kopf kratzen, woandershin
function planlos(b, stim) { const hau = (...a) => { if (an && stim.hau) stim.hau(...a); }; let bildNr = -1, gross = 1;
  document.querySelectorAll('.planlos').forEach(d => d.remove()); const pic = b.querySelector('.pic'), G = Math.min(130, innerWidth * .32), d = document.createElement('div'), mitte = () => { const r = pic.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  d.className = 'planlos'; d.setAttribute('aria-hidden', 'true'); d.style.cssText = `width:${G}px;height:${G}px;margin:${-G / 2}px 0 0 ${-G / 2}px;background-image:url(${icons.rennt})`; document.body.append(d); pic.style.opacity = 0;
  let [x, y] = mitte(), zx = x, zy = y, weg = 0, steh = 0, mode = 0, sieht = 1, letzt = performance.now(), an = true, rast = 0; const f = Math.random;
  const ziel = () => { const m = G * .45, W = innerWidth, H = innerHeight; for (let i = 0; i < 9; i++) { zx = m + f() * (W - 2 * m); zy = m + f() * (H - 2 * m); if (Math.hypot(zx - x, zy - y) > 110) break; } rast = f() < .3 ? .3 + f() * .4 : 0; if (rast) { zx = x + (zx - x) * rast; zy = y + (zy - y) * rast; } }; // manchmal kehrt er schon unterwegs um
  const zeig = i => { if (i !== bildNr) { if (i === 8 || i === 9) hau('bass', .42, i === 8 ? 2.3 : 1.7); bildNr = i; } d.style.backgroundPositionX = -i * G + 'px'; d.style.transform = `translate(${x}px,${y}px) scale(${sieht * gross},${gross})`; };
  // Nach 15 Sekunden geht ihm ein Licht auf: Er schwebt im Schneidersitz, wo er gerade ist. 5 Sekunden später wird er zum Feuerball,
  // steigt in den Himmel und kracht mit langem Feuerschweif auf seinen Platz. Dort steht dann wieder der Supervogel.
  let teil = 0, seit = 0, sx = 0, sy = 0, q0 = 0, alt = null; const los = performance.now(), weiter = t => { teil++; seit = t; }, feuer = feuerschweif(G);
  const lauf = t => { if (!an) return; const dt = Math.min(.05, (t - letzt) / 1000); letzt = t; const [hx, hy] = mitte();
    if (!teil && t - los > 15000) { weiter(t); stim.was = 'aha'; roar('triangel', .4, 1); sieht = 1; d.animate([{ translate: '0 0' }, { translate: '0 -18px' }, { translate: '0 0' }], { duration: 380, easing: 'ease-out' }); }
    const q = t - seit;
    if (teil === 1) { zeig(12); if (q > 1100) { weiter(t); stim.was = 'schwebt'; sx = x; sy = y; } }
    else if (teil === 2) { const e = Math.min(1, q / 1300), w = q > 3900 ? (q - 3900) / 1100 : 0, oben = Math.min(G * .4, Math.max(0, sy - G * .55)); y = sy - oben * e * e * (3 - 2 * e) + Math.sin(q / 480) * 6 * e; x = sx + (w ? Math.sin(q / 17) * 5 * w : 0); zeig(13); // zum Schluss zittert und glüht er
      if (w) { d.style.filter = `brightness(${1 + w * .1}) sepia(${w * .7}) saturate(${1 + w * 3}) hue-rotate(${-28 * w}deg)`; feuer.nach(x, y + G * .25, w * .7, 1); }
      if (q > 5000) { weiter(t); stim.was = 'feuer'; sx = x; sy = y; noise(300, 2600, 1, .35, 'lowpass'); noise(2400, 250, 1.5, .5, 'lowpass', 1.15); tone(1500, 90, 1.45, .1, 'sawtooth', 1.2); } }
    else if (teil === 3) { // 1 Sekunde hinauf, kurz weg, dann schräg herunter
      const W = innerWidth, seite = hx > W / 2 ? -1 : 1, ax = hx + seite * Math.max(W * .62, 260), ay = -G * 1.2;
      const ort = z => { if (z < 1000) { const u = Math.max(0, z / 1000); return [sx + (ax - sx) * u * u * .5, sy + (ay - G - sy) * u * u, .75]; } if (z < 1400) return null; const v = Math.min(1, (z - 1400) / 1250) ** 1.7; return [ax + (hx - ax) * v, ay + (hy - ay) * v, 1.1]; };
      for (let z = q0; z <= q; z += 4) { const o = ort(z); if (o && (!alt || Math.hypot(o[0] - alt[0], o[1] - alt[1]) > G * .1)) { feuer.nach(o[0], o[1], o[2], 2); alt = o; } } q0 = q; // lückenlos, egal wie schnell das Gerät zeichnet
      const o = ort(q); if (o) { x = o[0]; y = o[1]; if (q < 2650) feuer.kopf(x, y, o[2] * .95); }
      zeig(13); if (q > 2650) { weiter(t); stim.was = 'vogel'; x = hx; y = hy; d.style.filter = ''; zeig(14); feuer.knall(x, y);
        hau('becken', 1, .8); hau('bass', 1, .8); hau('trommel', .8, .8); noise(900, 50, 1.1, .8, 'lowpass'); setTimeout(() => { if (an) sounds.vogel(); }, 480); tone(120, 32, .7, .5); [523, 659, 784, 1047].forEach((h, i) => tone(h, h, .18, .1, 'triangle', .45 + i * .08));
        const c = $('card'), s = G / 14; if (c) c.animate([0, 1, -1, .7, -.6, .3, 0].map((k, i) => ({ translate: `${k * s * (i & 1 ? 1 : -.6)}px ${k * s}px` })), { duration: 520 });
        const da = `translate(${hx}px,${hy}px) scale`; d.animate([{ transform: da + '(1.5,.3)', filter: 'brightness(1.3)' }, { transform: da + '(.85,1.25)', offset: .45 }, { transform: da + '(1.08,.94)', offset: .75 }, { transform: da + '(1,1)', filter: 'none' }], { duration: 800, easing: 'ease-out' }); } }
    else if (teil === 4) { const e = Math.max(0, Math.min(1, (q - 1500) / 700)); x = hx; y = hy; gross = 1 - .4 * e * e * (3 - 2 * e); zeig(14); } // steht wieder auf seinem Platz
    else if (t < steh) { zeig(mode === 0 ? 8 + (Math.floor((steh - t) / 230) & 1) : 9 + mode); }
    else { stim.was = 'rennt'; const dx = zx - x, dy = zy - y, w = Math.hypot(dx, dy), s = Math.min(w, dt * (innerWidth > 700 ? 420 : 300)); if (w < 4) { if (!rast && f() < .55) { mode = Math.floor(f() * 3); steh = t + 480 + f() * 520; hau('trommel', .6); hau('becken', .22, 1.3); stim.was = ['schaut', 'kratz', 'ratlos'][mode]; if (mode === 2) setTimeout(() => hau('bass', .6, 1.45), 170); } else hau('trommel', .5, 1.1); ziel(); } else { x += dx / w * s; y += dy / w * s; weg += s; if (Math.abs(dx) > 3) sieht = dx > 0 ? 1 : -1; } zeig(Math.floor(weg / 13) % 8); }
    feuer.mal(t); requestAnimationFrame(lauf); }; ziel(); zeig(0); requestAnimationFrame(lauf);
  return () => { an = false; feuer.aus(); d.style.filter = ''; const [hx, hy] = mitte(), a = d.animate([{ transform: `translate(${x}px,${y}px) scale(${sieht * gross},${gross})` }, { transform: `translate(${hx}px,${hy}px) scaleX(${sieht}) scale(.55)` }], { duration: 240, easing: 'ease-in' }), fertig = () => { if (d.isConnected) { d.remove(); if (!document.querySelector('.planlos')) pic.style.opacity = ''; } }; a.onfinish = a.oncancel = fertig; setTimeout(fertig, 450); }; // zurück ins Album
}
function penOut() {
  if (pen.k === 'vogel') { pen.out = true; clearTimeout(nameIn); const stim = { was: 'rennt' }; pen.solo = solo(stim); kostuem(pen.b, 'unterhose'); if (!calm) pen.heim = planlos(pen.b, stim); return; }
  if (DROP[pen.k]) return carry();
  const p = pen, deg = INK[ink[p.k]++ % INK.length], pic = p.b.querySelector('.pic'); p.out = true; clearTimeout(nameIn); pic.style.opacity = .15;
  let s = $('scribble'); if (!s) { $('card').insertAdjacentHTML('beforeend', '<svg id="scribble" class="scribble" aria-hidden="true"></svg>'); s = $('scribble'); }
  p.path = stroke(s, p.col = tint(deg), p.spray ? 'cloud' : ''); p.d = '';
  p.img = new Image(); p.img.id = 'pen'; p.img.alt = ''; p.img.src = p.spray ? icons.spray : icons.stift; p.img.className = p.spray ? 'can' : ''; p.img.style.filter = deg ? `hue-rotate(${deg}deg)` : ''; document.body.append(p.img); penTo(p.x, p.y); if (p.spray) { p.sx = p.X; p.sy = p.Y; p.air = hissOn(); p.mist = setInterval(mist, 30); mist(); }
}
function stroke(s, col, cls) { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.style.stroke = col; e.setAttribute('class', cls); s.append(e); return e; }
function mist() { // feine Tröpfchen zwischen letzter und jetziger Stelle, in der Mitte dichter
  const p = pen, s = $('scribble'); if (!p || !p.out || !s) return; if (!p.dots || p.n > 200) { p.dots = stroke(s, p.col, 'dots'); p.n = 0; p.e = ''; const old = s.querySelectorAll('.dots'); if (old.length > 80) old[0].remove(); }
  const far = Math.hypot(p.X - p.sx, p.Y - p.sy), n = Math.min(60, 14 + Math.round(far / 2)); for (let i = 0; i < n; i++) { const f = Math.random(), w = Math.random() * 6.283, r = 21 * Math.sqrt(-Math.log(1 - Math.random() * .98)) * .62; p.e += `M${(p.sx + (p.X - p.sx) * f + Math.cos(w) * r).toFixed(1)} ${(p.sy + (p.Y - p.sy) * f + Math.sin(w) * r).toFixed(1)}h.1`; }
  p.n += n; p.dots.setAttribute('d', p.e); p.sx = p.X; p.sy = p.Y;
}
// Astronaut gedrückt halten und auf das Mondauto ziehen: er steigt ein
const DROP = { astronaut: '[data-k=mondauto]', stimme: Object.keys(SONGS).map(k => `[data-k=${k}]`).join() }; // wohin man es ziehen kann
function carry() {
  const p = pen, voc = p.k === 'stimme'; p.out = true; clearTimeout(nameIn); clearTimeout(p.timer); if (!voc && save.seat) seat(0); if (voc) { if (loop && p.was) { save.beat.p[loop.m || save.beat.m] = p.was; store(); } stopLoop(); $('stickers').querySelectorAll(DROP.stimme).forEach(b => b.classList.toggle('cand', !b.disabled)); } p.b.classList.add('away'); p.img = document.createElement('div'); p.img.id = 'pen'; p.img.className = voc ? 'guy sing' : 'guy'; p.img.style.backgroundImage = `url(${voc ? icons.mikro : icons.float})`; document.body.append(p.img); penTo(p.x, p.y);
  p.lx = p.x; p.ly = p.y; p.a = p.w = p.t = p.ph = p.ox = p.oy = 0;
  p.mist = setInterval(() => { const v = $('veil'), y = p.y; v.scrollTop += y < 80 ? -9 : y > innerHeight - 110 ? 9 : 0; over(p);
    // schwerelos: treibt dem Finger weich hinterher, dreht sich langsam, strampelt bei Schwung schneller
    const vx = p.x - p.lx, vy = p.y - p.ly; p.lx = p.x; p.ly = p.y; if (calm) return; p.t += .016; p.ox = Math.max(-46, Math.min(46, p.ox - vx * .5)) * .95; p.oy = Math.max(-30, Math.min(46, p.oy - vy * .5)) * .95;
    p.w = (p.w + Math.max(-20, Math.min(20, vx)) * .07 - p.a * .006) * .97; p.a = Math.max(-100, Math.min(100, p.a + p.w)); p.ph += .055 + Math.min(.3, Math.abs(p.w) * .05 + Math.hypot(vx, vy) * .01);
    if (!voc) p.img.style.backgroundPosition = -110 * (Math.floor(p.ph / 6.283 * 16) % 16) + 'px 0'; p.img.style.transform = `translate(${(p.ox + Math.sin(p.t * 1.3) * 5).toFixed(1)}px,${(p.oy + Math.sin(p.t * 1.9) * 6).toFixed(1)}px) rotate(${(p.a + Math.sin(p.t * 1.1) * 12).toFixed(1)}deg)`; }, 16);
}
function over(p) { const at = y => { const e = document.elementFromPoint(p.x, Math.min(innerHeight - 2, y)); return e && e.closest(`:is(${DROP[p.k]}):not(:disabled)`); }, b = at(p.y) || at(p.y + 45); if (b !== p.car) { if (p.car) p.car.classList.remove('held'); if (b) b.classList.add('held'); p.car = b; } }
function seat(on) { save.seat = on; store(); const q = k => $('stickers').querySelector(`[data-k=${k}]`), a = q('astronaut'), m = q('mondauto'); if (a) a.classList.toggle('away', !!on); if (m && !m.disabled) m.querySelector('img').src = on ? icons.voll : icons.mondauto; }
// Supervogel gedrückt halten: eigenes, jedes Mal neu gewürfeltes Jazz-Solo auf unseren Instrumenten
function solo(stim = { was: 'rennt' }) { // stim.was: was der Mann ohne Kostüm gerade tut, das Schlagzeug reagiert darauf
  if (!ac) return null; stopLoop(); stopSong(); const E = 60 / 172 / 3, any = a => a[Math.floor(Math.random() * a.length)], live = [], lit = []; let n = 0, t = ac.currentTime + .05, fill = null; // E = Achteltriole
  const hit = (k, v, rate, at, show) => { const o = roar(k, v, rate, at, true); if (o) { live.push([o, at]); if (live.length > 40) live.shift(); } if (show) lit.push(setTimeout(blink, Math.max(0, (at - ac.currentTime) * 1000), k.replace('_zu', ''), show === 'sacht')); };
  const FILLS = ['s.ss.sh.hm.mL..', 'sss...hhh...mmL', 's..h..m..s.hm.L', 'ssshhhmmmLLLb.b', 'b.sb.sb.hb.mb.L'], DRUM = { s: ['trommel', .5, 1], h: ['bass', .5, 2.3], m: ['bass', .6, 1.85], L: ['bass', .7, 1.45], b: ['bass', .85, 1] }; // s kleine Trommel, h m L Toms, b Basstrommel
  stim.hau = (k, v, rate = 1) => hit(k, v, rate, ac.currentTime + .01, v > .3 || 'sacht'); let vorher = stim.was; // sofortiger Schlag zu einer Bewegung
  const step = () => {
    if (stim.was !== vorher) { vorher = stim.was; n = 0; fill = null; } const f = Math.random, i = n % 12, bar = Math.floor(n / 12), beat = i % 3 === 0;
    if (stim.was !== 'rennt' && stim.was !== 'vogel') { // leise Zwischenspiele
      if (stim.was === 'kratz') { if (i % 3 !== 1 || f() < .5) hit('trommel', .07 + f() * .07, 1.25, t, beat && 'sacht'); } // Kratzen auf der kleinen Trommel
      else if (stim.was === 'feuer') { hit('trommel', Math.min(.75, .12 + n * .028), 1 + n * .008, t, i % 6 === 0); if (beat) hit('bass', Math.min(.8, .2 + n * .03), 1, t, i % 6 === 3); } // Wirbel, der bis zum Einschlag anschwillt
      else if (stim.was === 'schwebt') { if (i === 0 && bar % 2 === 0) hit('becken', .13, .8, t, 'sacht'); if (i === 6 && bar % 2) hit('triangel', .13, bar % 4 === 1 ? 1 : 1.19, t, 'sacht'); if (i === 3 || i === 9) hit('hihat_zu', .1, 1, t, 'sacht'); if (i % 3 === 2 && f() < .25) hit('bass', .14, [2.3, 1.85, 1.45][Math.floor(f() * 3)], t, 'sacht'); } // ruhig, fast nur Luft
      n++; t += E; return; }
    if (i === 0) fill = bar % 4 === 3 || bar === 0 || stim.was === 'vogel' && bar === 1 ? any(FILLS) : null;
    const at = t + (f() - .5) * .008;
    if (fill) { const d = DRUM[fill[i]]; if (d) hit(d[0], d[1] * (beat ? 1 : .75), d[2], at, beat); }
    else {
      if (beat || i === 5 || i === 11) hit('hihat', beat ? .24 : .16, 1.12, at, i === 0); if (i === 3 || i === 9) hit('hihat_zu', .3, 1, at);
      if (i === 0 && bar % 4 === 0) { hit('becken', .34, 1, at, true); hit('bass', .8, 1, at, true); }
      else if (f() < (i % 3 === 2 ? .22 : .07)) hit('bass', .45 + f() * .3, 1, at, true);
      if (f() < (i % 3 === 1 ? .3 : .16)) hit('trommel', .07 + f() * .08, 1.05, at); else if (i % 3 === 2 && f() < .2) hit('trommel', .4 + f() * .15, 1, at, true);
      if (bar % 8 === 6 && i === 6) hit('triangel', .2, 1, at, true);
    } n++; t += E;
  };
  const run = () => { if (t < ac.currentTime) t = ac.currentTime + .02; while (t < ac.currentTime + .2) step(); }; run(); const timer = setInterval(run, 40);
  return { off() { clearInterval(timer); lit.forEach(clearTimeout); const e = ac.currentTime; for (const [o, at] of live) if (at > e) o.stop(0); roar('bass', .85, 1, e + .02, true); roar('becken', .36, 1, e + .02, true); } }; // Schlussschlag beim Loslassen
}
function penTo(x, y) {
  if (pen.k === 'vogel') return; if (DROP[pen.k]) { pen.x = x; pen.y = y; pen.img.style.left = x + 'px'; pen.img.style.top = y + 'px'; return over(pen); }
  const p = pen, o = $('scribble').getBoundingClientRect(); y -= p.up; p.img.style.left = x + 'px'; p.img.style.top = y + 'px';
  if (p.spray) { x -= 34; y -= 14; } p.X = x - o.left; p.Y = y - o.top; const X = p.X.toFixed(1), Y = p.Y.toFixed(1); p.d += p.d ? `L${X} ${Y}` : `M${X} ${Y}l.1 0`; p.path.setAttribute('d', p.d);
}
function penUp(drop) {
  if (!pen) return; clearTimeout(pen.timer); const p = pen; if (p.out && p.k === 'vogel') { if (p.solo) p.solo.off(); kostuem(p.b, 'vogel'); if (p.heim) p.heim(); drewAt = performance.now(); pen = null; return; }
  if (p.out && DROP[p.k]) { const voc = p.k === 'stimme'; if (voc) $('stickers').querySelectorAll('.cand').forEach(b => b.classList.remove('cand')); // loslassen: er fällt ins Mondauto oder hüpft zurück auf seine Karte
    clearInterval(p.mist); drewAt = performance.now(); pen = null; if (p.car) p.car.classList.remove('held'); const inn = p.car && drop === true, to = (inn ? p.car : p.b).getBoundingClientRect(), dx = to.x + to.width / 2 - p.x, dy = to.y + 36 - p.y - 50; p.img.id = ''; p.img.classList.add('fall'); if (inn && !voc) save.seat = 1;
    p.img.animate([{ transform: p.img.style.transform }, { transform: `translate(${dx}px,${dy}px) scale(${inn ? .45 : .6})` }], { duration: calm || drop !== true ? 1 : inn ? 420 : 380, easing: inn ? 'ease-in' : 'ease-out', fill: 'forwards' }).onfinish = () => { p.img.remove(); if (pen && pen.k === p.k && pen.out) return; if (voc) { p.b.classList.remove('away'); if (inn && !$('v-album').hidden) startSong(p.car.dataset.k); return; } seat(inn ? 1 : 0); if (inn && !$('v-album').hidden) { tapSticker('mondauto'); clearTimeout(nameIn); } }; return;
  }
  if (pen.out) { clearInterval(pen.mist); if (pen.air) pen.air.off(); pen.img.remove(); pen.b.querySelector('.pic').style.opacity = ''; pen.b.querySelector('.pic img').style.filter = inkCss(pen.k).slice(7); drewAt = performance.now(); } pen = null; }
addEventListener('pointermove', e => { if (!pen || e.pointerId !== pen.id) return; if (pen.out) { for (const q of (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e])) penTo(q.clientX, q.clientY); } else if (Math.hypot(e.clientX - pen.x, e.clientY - pen.y) > 12) { if (DROP[pen.k] && pen.mouse) { penOut(); penTo(e.clientX, e.clientY); } else penUp(); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (pen && e.pointerId === pen.id) penUp(n === 'pointerup'); });
document.addEventListener('touchmove', e => { if (pen && pen.out && e.cancelable) e.preventDefault(); }, { passive: false });
$('back2').onclick = () => $('back').click();
$('stickers').addEventListener('pointerdown', penDown); $('stickers').addEventListener('contextmenu', e => e.preventDefault()); $('stickers').addEventListener('dragstart', e => e.preventDefault());
$('stickers').addEventListener('click', e => { if (performance.now() - drewAt < 350) { drewAt = -1e9; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
// Mondauto mit Astronaut gedrückt halten: das Minispiel Krater-Hopser (hopser.js)
let hop = null, hopIn = 0, hopAt = null, hopEnde = null;
const hopBau = () => { if (!hop) hop = Hopser({ toys: Toys, icon: icons.voll, tone, noise, roar, shot, calm, now: () => ac && !mute && ac.state === 'running' ? ac.currentTime : null, get: () => save.hop || 0, set: v => { save.hop = v; store(); }, ende: () => { const f = hopEnde; hopEnde = null; if (f) f(); } }); };
function hopStart(b) {
  hopAt = null; if (!window.Hopser || $('v-album').hidden || mic) return; stopLoop(); stopSong(); clearTimeout(nameIn); hush(); audio();
  hopBau(); hopEnde = () => { size(); b.focus({ preventScroll: true }); };
  hop.start(b); size(); gl.render(scene, cam);
}
const hopOff = () => { clearTimeout(hopIn); hopAt = null; };
$('stickers').addEventListener('pointerdown', e => { const b = e.target.closest('[data-k=mondauto]:not(:disabled)'); hopOff(); if (!b || !save.seat || !e.isPrimary || e.button > 0) return; hopAt = [e.clientX, e.clientY]; hopIn = setTimeout(hopStart, 450, b); });
addEventListener('pointermove', e => { if (hopAt && Math.hypot(e.clientX - hopAt[0], e.clientY - hopAt[1]) > 14) hopOff(); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, hopOff);
$('stickers').addEventListener('click', e => { if (hop && hop.on) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); // Loslassen nach dem Start zählt nicht als Tippen
// Der Buntstift malt jedes Mal ein anderes Bild auf seine Karte (Fläche 84 x 66)
const ART = [
  ['M22 58V30L42 10L62 30V58Z', 'M36 58V42H48V58', 'M27 34H34V40H27Z'], // Haus
  ['M42 33m-12 0a12 12 0 1 1 24 0a12 12 0 1 1 -24 0', 'M42 15V7', 'M55 20L61 14', 'M60 33H68', 'M55 46L61 52', 'M42 51V59', 'M29 46L23 52', 'M24 33H16', 'M29 20L23 14'], // Sonne
  ['M42 58C10 36 18 10 32 10C39 10 42 17 42 20C42 17 45 10 52 10C66 10 74 36 42 58Z'], // Herz
  ['M42 6L50 25L70 26L54 39L60 59L42 48L24 59L30 39L14 26L34 25Z'], // Stern
  ['M10 46V34H22L30 20H52L60 34H74V46Z', 'M18 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0', 'M52 48a7 7 0 1 0 14 0a7 7 0 1 0 -14 0'], // Auto
  ['M17 33a25 25 0 1 1 50 0a25 25 0 1 1 -50 0', 'M33 22V29', 'M51 22V29', 'M29 40Q42 54 55 40'], // Gesicht
  ['M12 33Q34 8 58 33Q34 58 12 33Z', 'M58 33L74 20V46Z', 'M24 29V32'] // Fisch
];
let art = -1;
// Radierer: nimmt alles Freihandgemalte, Gesprühte und das Bild auf der Stiftkarte wieder weg
function wipe() {
  penUp(); const s = $('scribble'), a = $('stickers').querySelector('.art');
  if (s) { s.removeAttribute('id'); s.animate([{ opacity: 1 }, { opacity: 0 }], { duration: calm ? 1 : 520, fill: 'forwards' }).onfinish = () => s.remove(); }
  if (a) { const img = a.parentNode.querySelector('img'); a.remove(); img.getAnimations().forEach(x => x.cancel()); img.style.transform = ''; }
}
function draw(b) {
  const pic = b.querySelector('.pic'), img = pic.querySelector('img'), old = pic.querySelector('svg'); if (old) old.remove(); art = (art + 1 + Math.floor(Math.random() * (ART.length - 1))) % ART.length;
  pic.insertAdjacentHTML('afterbegin', `<svg class="art" style="stroke:${tint(nextInk('stift'))}" viewBox="0 0 84 66" aria-hidden="true">${ART[art].map(d => `<path d="${d}"/>`).join('')}</svg>`);
  const rest = 'translate(24px,20px) scale(.5)'; img.getAnimations().forEach(a => a.cancel()); img.style.transform = rest; if (calm) return;
  const ps = [...pic.querySelectorAll('path')], len = ps.map(p => p.getTotalLength()), sum = len.reduce((a, c) => a + c, 0), T = 1300, keys = []; let at = 0;
  ps.forEach((p, i) => {
    const l = len[i], n = Math.max(2, Math.ceil(l / 7)); p.style.strokeDasharray = `${l} ${l + 9}`;
    p.animate([{ strokeDashoffset: l + 4 }, { strokeDashoffset: 0 }], { duration: l / sum * T, delay: at / sum * T, fill: 'backwards' });
    for (let j = 0; j <= n; j++) { const q = p.getPointAtLength(l * j / n); keys.push({ offset: Math.min(1, (at + l * j / n) / sum) * .9, transform: `translate(${q.x - 42 - 18}px,${q.y - 33 - 6}px) scale(.6)` }); } at += l;
  });
  img.animate([...keys, { offset: 1, transform: rest }], { duration: T / .9 });
}
// false = nichts abgebissen, es kommt nur Nachschub
function schweben(b) { // Mondstein: leuchtet, und alles auf den Kacheln schwebt kurz wie auf dem Mond
  const D = 3600, soft = 'cubic-bezier(.35,0,.4,1)'; b.getAnimations().filter(a => a.id === 'mond').forEach(a => a.cancel());
  b.animate([{ background: '#fff', boxShadow: '0 2px 0 #0002' }, { background: '#e9dcff', boxShadow: '0 0 0 4px #c9a9ff, 0 0 34px 14px #b58cffb0', offset: .12 }, { background: '#e2d1ff', boxShadow: '0 0 0 4px #c9a9ff, 0 0 26px 8px #b58cff90', offset: .8 }, { background: '#fff', boxShadow: '0 2px 0 #0002' }], { duration: D, id: 'mond' }); if (calm) return;
  $('stickers').classList.add('mond'); clearTimeout(schweben.t); schweben.t = setTimeout(() => $('stickers').classList.remove('mond'), D + 100);
  const o = b.getBoundingClientRect(); for (const t of $('stickers').querySelectorAll('button[data-k]')) { const r = t.getBoundingClientRect(); if (r.bottom < -40 || r.top > innerHeight + 40) continue;
    const p = t.querySelector('.pic'); if (!p) continue; p.getAnimations().filter(a => a.id === 'mond').forEach(a => a.cancel()); const h = 13 + Math.random() * 11, x = (Math.random() - .5) * 12, w = (Math.random() < .5 ? -1 : 1) * (7 + Math.random() * 13);
    p.animate([{ translate: '0 0', rotate: '0deg' }, { translate: `${x * .5}px ${-h}px`, rotate: `${w * .6}deg`, offset: .3 }, { translate: `${x}px ${-h * .65}px`, rotate: `${w}deg`, offset: .52 }, { translate: `${x * .6}px ${-h}px`, rotate: `${w * .4}deg`, offset: .72 }, { translate: '0 0', rotate: '0deg', offset: .95 }, { translate: '0 -2px', offset: .975 }, { translate: '0 0', rotate: '0deg' }].map(f => ({ ...f, easing: soft })), { duration: D - 500, delay: Math.min(500, Math.hypot(r.x - o.x, r.y - o.y) * .9), id: 'mond' }); }
}
function stir(k) {
  if (k === 'astronaut' && save.seat) seat(0); // Antippen holt ihn wieder heraus
  const b = $('stickers').querySelector(`[data-k=${k}]`); if (!b) return true; if (k === 'wuerfel') { roll(b); return true; } if (k === 'stift') { draw(b); return true; } if (HAUL[k]) { haul(b, k); return true; } if (k === 'globus') drehGlobus(b); if (FOOD.includes(k)) return bite(b);
  if (!calm && k !== 'globus') { const [f, d] = MOVE[k === 'mondauto' && !save.seat ? 'hit' : HOW[k] || 'squash'], p = b.querySelector('.pic img, .pic svg'); p.getAnimations().forEach(a => a.cancel()); p.animate(f.map(t => t.transform ? t : { transform: t }), { duration: d, easing: 'ease-in-out' }); }
  if (k === 'rakete' && !calm) { // Feuerschweif fliegt mit, Rauch bleibt am Boden
    const pic = b.querySelector('.pic'), [f, d] = MOVE.fly; pic.querySelectorAll('.fire').forEach(x => x.remove()); pic.insertAdjacentHTML('afterbegin', '<span class="fire"><i></i><i></i><i></i></span>'); const fire = pic.firstChild;
    fire.animate(f.map(t => t.transform ? t : { transform: t }), { duration: d, easing: 'ease-in-out' }).onfinish = () => fire.remove();
    fire.animate([{ opacity: 0 }, { opacity: 1, offset: .05 }, { opacity: 1, offset: .9 }, { opacity: 0 }], d); for (const [i, x] of [...fire.children].entries()) x.animate([{ transform: 'scale(.7,.25)' }, { transform: 'scale(1,.4)', offset: .22 }, { transform: 'scale(1,1)', offset: .4 }, { transform: 'scale(1,1)', offset: .75 }, { transform: 'scale(.6,.2)' }], { duration: d }), x.animate([{ scale: '1 1' }, { scale: '.82 .88' }, { scale: '1.1 1.04' }], { duration: 90 + i * 25, iterations: Infinity, direction: 'alternate' });
    for (let i = 0; i < 8; i++) puff(b, i % 2 ? 6 : -4, 28, (i % 2 ? 1 : -1) * (16 + i * 3), -3, 11, 60 + i * 60, 1000);
  }
  if (k === 'mondstein') schweben(b);
  if (k === 'radierer') wipe();
  if (k === 'trex' && !loop) openBird();
  if (k === 'teddy' && !loop) baerTap(b);
  if ((k === 'haus' || k === 'globus' || k === 'zahlen' || k === 'kochen' || k === 'fernseher') && !loop && !bird) setTimeout(() => { if (!$('v-album').hidden && !(hop && hop.on)) openWelt(k); }, calm ? 0 : k === 'globus' ? 380 : 420);
  if (k === 'buch' && !loop && !bird) setTimeout(() => { if (!$('v-album').hidden && !(hop && hop.on)) openBook(b.querySelector('.pic')); }, 60); // Buch aufschlagen: ABC
  if (k === 'spray') { const c = tint(INK[ink.spray % INK.length]); for (let i = 0; i < 7; i++) puff(b, 12, -22, 14 + i * 5, (i % 3 - 1) * 12, 10, 380 + i * 55, 600, c); }
  if (k === 'lok') for (let i = 0; i < 4; i++) puff(b, 14, -20, -12 - i * 9, -15 - i * 2, 12, i * 130, 900); // Rauch aus dem Schornstein
  if (k === 'auto' || k === 'mondauto' && save.seat) for (let i = 0; i < 6; i++) puff(b, -30 + i * 14, 20, -9, -7, 9, 230 + i * 65, 900); // Abgaswolken bleiben stehen
  return true;
}
// Tonleiter für Flöte und Trompete: sechs bunte Tasten, passend für „Alle meine Entchen“
const HUES = ['#e5382f', '#ff8a1f', '#ffd23a', '#2ba860', '#2f8de4', '#8a55cc'], haveWind = () => Object.keys(winds).filter(k => save.album[k]);
const keyRow = () => haveWind().length ? `<div id="keys">${HUES.map((c, i) => `<button data-n="${i}" style="--c:${c}">${'CDEFGA'[i]}</button>`).join('')}</div>` : '';
function pickWind(w) { const have = haveWind(); wind = have.includes(w) ? w : have[0] || wind; for (const k in winds) { const b = $('stickers').querySelector(`[data-k=${k}]`); if (b) b.classList.toggle('sel', k === wind && have.length > 0); } }
const letzterTon = {}; // je Instrument der zuletzt gespielte Ton; das Antippen des Instruments spielt ihn wieder
function toot(n, when, id, name) {
  const k = wind + n; letzterTon[wind] = n; if (baer && baer.on) baer.react(k, $('stickers').querySelector(`[data-k=${wind}]`)); blink(k); hush(); clearTimeout(nameIn); if (!ringOn(id, k)) return; rings.get(id).name = name; if (loop && loop.rec) attach(k, when, id);
}
function attach(k, when, id, st) { const h = record(k, when ? Math.min(.3, Math.max(0, (performance.now() - when) / 1000)) : 0, st), x = rings.get(id); if (x && x.k === k) { x.h = h; x.loop = loop; x.next = loop.fresh[h]; loop.fresh[h] = Infinity; } }
function flash(b) { if (!b) return; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); }
const blink = (k, sacht, st = 1) => { if (isWind(k)) { if (/^[tpf]/.test(k)) valves(k, .28); if (tileOf(k) === wind) flash($('stickers').querySelector(`[data-n="${k.slice(-1)}"]`)); k = tileOf(k); } const b = $('stickers').querySelector(`[data-k=${k}]`); if (!b) return; b.style.setProperty('--hell', hell(st)); b.classList.remove('tap', 'sacht'); void b.offsetWidth; b.classList.add('tap'); if (sacht) b.classList.add('sacht'); if (HOW[k] === 'hit') stir(k); }; // sacht: leise angeschlagen, leuchtet zarter
const nameLater = k => { clearTimeout(nameIn); nameIn = setTimeout(() => { if (!$('v-album').hidden) { if (tongue) { const w = k === 'wuerfel' ? Sprachen[tongue].zahl[rolled - 1] : wordOf(k); birdSay(w, k === 'wuerfel' ? WORDS[rolled - 1] : Toys[k].one); speak(w, Sprachen[tongue].id, .8); if (repeat-- > 0) speak('Sprich mir nach!', 'de-DE', .95, true, 'trex'); } else if (bird) speak(k === 'trex' ? ASK : 'Tippe erst auf eine Flagge!', 'de-DE', .95, false, 'trex'); } }, k === 'trex' ? 1700 : 1000); }; // erst zu Ende brüllen
// Wie beim echten Schlagzeug: Becken und Hi-Hat sind am Rand laut und in der Mitte leise, Trommel und Basstrommel umgekehrt (st = Stärke 0.35 bis 1)
const staerke = (b, e, k) => { const blech = /^(hihat|becken)$/.test(k); if (!blech && !/^(trommel|tom|bass|bongo_hoch|bongo_tief)$/.test(k)) return 1; const r = b.getBoundingClientRect(), d = Math.max(Math.abs(e.clientX - r.x - r.width / 2) / r.width, Math.abs(e.clientY - r.y - r.height / 2) / r.height) * 2, rand = Math.max(0, Math.min(1, (d - .3) / .5)); return .35 + .65 * (blech ? rand : 1 - rand); };
const hell = st => `rgb(${[127, 208, 247].map(c => Math.round(255 - (255 - c) * (.1 + .9 * st)))})`; // je leiser, desto blasser
function tapSticker(k, when, id, st = 1) { klack = false; if (baer && baer.on && k !== 'teddy') baer.react(k, $('stickers').querySelector(`[data-k=${k}]`)); blink(k, false, st); hush(); if (k === 'stimme') roar(k, .9, 1); else if (id !== undefined && roars[k + '_lang'] && ringOn(id, k, st)); else if (HOW[k] === 'hit' || stir(k)) sounds[k](st); else tone(500, 900, .09, .12); clearTimeout(nameIn); if (loop) { if (loop.rec) attach(klack ? 'rim' : k, when, id, st); return; } if (k !== 'stimme' && !rings.has(id)) nameLater(k); }

/* ---------- Eigene Stimme: sechste Taste, bleibt nur auf diesem Gerät (localStorage) ---------- */
const FASSUNG = 202; $('fassung').textContent = 'Version ' + FASSUNG; // bei jeder Änderung um eins hochzählen
const VKEY = 'schluckloch-stimme', RATE = 16000; let mic = null, noMic = !(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
function loadVoice() { // 16-Bit-Töne als Text gespeichert
  try { const t = atob(localStorage.getItem(VKEY) || ''), n = t.length >> 1; if (!n) return; const b = ac.createBuffer(1, n, RATE), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const v = t.charCodeAt(2 * i) | t.charCodeAt(2 * i + 1) << 8; d[i] = (v > 32767 ? v - 65536 : v) / 32768; } roars.stimme = b; } catch (e) { MERK('Spiel laden', e); }
}
const voiceTile = () => { const c = save.album.mikro; return `<div class="voice"><button data-k="stimme" ${c ? '' : 'disabled'}><span class="pic"><img alt="" src="${icons.mikro}"></span><span class="name">${c ? wordOf('mikro') : '?'}</span><small>${!c || noMic && !roars.stimme ? '' : roars.stimme ? 'Meine' : 'Neu'}</small></button>${c && roars.stimme && !noMic ? '<button data-l="neu" aria-label="Stimme neu aufnehmen"><i></i></button>' : ''}</div>`; };
function micText(name, small, live) { const b = $('stickers').querySelector('[data-k=stimme]'); if (!b) return; b.classList.toggle('live', !!live); b.querySelector('.name').textContent = name; b.querySelector('small').textContent = small; }
function redrawVoice() { const v = $('stickers').querySelector('.voice'); if (v) v.outerHTML = voiceTile(); if (roars.stimme && !$('loop') && $('kit')) $('kit').insertAdjacentHTML('beforeend', studio); showLoop(); }
function stopMic() { if (!mic) return; const m = mic; mic = null; clearTimeout(m.timer); if (m.stream) m.stream.getTracks().forEach(t => t.stop()); if (m.node) { m.node.onaudioprocess = null; m.node.disconnect(); m.src.disconnect(); } redrawVoice(); }
async function listen() {
  if (mic || noMic) return; stopSong(); stopLoop(); audio(); clearTimeout(nameIn); hush(); if (!ac) return;
  const m = mic = {}; micText('Moment …', 'Mikrofon');
  try { m.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: true, autoGainControl: true } }); }
  catch (e) { if (mic === m) { mic = null; noMic = true; redrawVoice(); $('count').textContent = 'Das Mikrofon geht hier gerade nicht. Im Browser klappt es, wenn ein Großer es erlaubt.'; } return; }
  if (mic !== m) return m.stream.getTracks().forEach(t => t.stop()); // inzwischen abgebrochen
  try { await ac.resume(); } catch (e) { MERK('Ton wecken', e); }
  if (mic !== m) return;
  const parts = [], sr = ac.sampleRate; let heard = -1, quiet = 0, n = 0, floor = .01;
  m.src = ac.createMediaStreamSource(m.stream); m.node = ac.createScriptProcessor(1024, 1, 1); m.src.connect(m.node); m.node.connect(ac.destination);
  micText('Jetzt!', 'Sprich!', true); m.timer = setTimeout(() => { if (mic === m) { stopMic(); micText(wordOf('mikro'), 'Nichts gehört'); } }, 6000);
  m.node.onaudioprocess = e => {
    const d = e.inputBuffer.getChannelData(0).slice(), t = d.length / sr; let p = 0; for (const x of d) p += x * x; p = Math.sqrt(p / d.length); parts.push(d); n += t;
    if (heard < 0) { if (n > .12 && p > Math.max(.02, floor * 3)) heard = n; else { floor = floor * .9 + Math.min(p, .05) * .1; while (parts.length * t > .12) parts.shift(); } return; }
    quiet = p < Math.max(.012, floor * 2) ? quiet + t : 0; if (quiet > .3 || n - heard > 1.2) keep(m, parts, sr, quiet);
  };
}
function keep(m, parts, sr, quiet) {
  const len = parts.reduce((a, p) => a + p.length, 0), all = new Float32Array(len); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
  const step = sr / RATE; let n = Math.floor((len - Math.max(0, quiet - .1) * sr) / step); let out = new Float32Array(n), top = .01;
  for (let i = 0; i < n; i++) { let a = 0, c = 0; for (let j = Math.floor(i * step); j < Math.max(Math.floor(i * step) + 1, (i + 1) * step) && j < len; j++) { a += all[j]; c++; } out[i] = c ? a / c : 0; top = Math.max(top, Math.abs(out[i])); }
  const first = Math.max(0, out.findIndex(x => Math.abs(x) > top * .15) - RATE * .02); out = out.subarray(first); n = out.length; // Pause am Anfang weg, damit es im Takt sitzt
  let t = ''; for (let i = 0; i < n; i++) { const v = Math.round(out[i] / top * .92 * Math.min(1, i / 80, (n - i) / 640) * 32767) & 65535; t += String.fromCharCode(v & 255, v >> 8); }
  try { localStorage.setItem(VKEY, btoa(t)); } catch (e) { MERK('Spiel speichern', e); }
  const b = ac.createBuffer(1, n, RATE), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const v = t.charCodeAt(2 * i) | t.charCodeAt(2 * i + 1) << 8; d[i] = (v > 32767 ? v - 65536 : v) / 32768; } roars.stimme = b; STIMMEN.auch('studio', b);
  stopMic(); setTimeout(() => { if (!mic && !$('v-album').hidden) tapSticker('stimme'); }, 250);
}
// Mikrofon im Musikladen von Miami: Rot nimmt auf (höchstens 10 Sekunden), noch einmal Rot hört auf. Bleibt nur auf diesem Gerät
// Gesangsstimmen fürs Mischpult: bis zu sechs je Ort (Musikstudio und Laden in Miami). Sie bleiben auf dem Gerät (IndexedDB)
const STIMMEN = (() => {
  const MAX = 6, L = { studio: [], laden: [] }, lad = {}; let db = null;
  const auf = () => db = db || new Promise((ja, nein) => { const q = indexedDB.open('schluckloch-stimmen', 1); q.onupgradeneeded = () => q.result.createObjectStore('s'); q.onsuccess = () => ja(q.result); q.onerror = q.onblocked = () => nein(q.error); }), tu = (art, f) => auf().then(d => new Promise((ja, nein) => { const q = f(d.transaction('s', art).objectStore('s')); q.onsuccess = () => ja(q.result); q.onerror = () => nein(q.error); }));
  const rein = (ort, i, buf) => { const d = buf.getChannelData(0), n = 14, w = Array.from({ length: n }, (_, k) => { let m = 0; for (let j = Math.floor(k * d.length / n); j < (k + 1) * d.length / n; j += 8) m = Math.max(m, Math.abs(d[j] || 0)); return m; }); L[ort][i] = { i, buf, welle: w, dauer: buf.duration }; roars['v_' + ort + i] = buf; };
  const buffer = d => { const b = ac.createBuffer(1, d.length, RATE), z = b.getChannelData(0); for (let i = 0; i < d.length; i++) z[i] = d[i] / 32768; return b; };
  function knapp(buf) { // Stille vorn und hinten weg, dann sitzt die Stimme auf dem Takt
    const d = buf.getChannelData(0), F = 160; let a = 0, e = d.length; const laut = i => { let m = 0; for (let j = i; j < i + F && j < d.length; j++) m = Math.max(m, Math.abs(d[j])); return m > .09; }; while (a < e - F && !laut(a)) a += F; while (e > a + F && !laut(e - F)) e -= F; a = Math.max(0, a - 320); e = Math.min(d.length, e + 1600); if (e - a < RATE * .15) return null; const o = new Int16Array(e - a); for (let i = a; i < e; i++) o[i - a] = Math.round(d[i] * 32767 * Math.min(1, (i - a) / 80, (e - i) / 400)); return o;
  }
  function neu(ort, buf) { const d = buf && knapp(buf); if (!d) return -1; let i = 0; while (L[ort][i]) i++; if (i >= MAX) return -1; rein(ort, i, buffer(d)); tu('readwrite', s => s.put(d, ort + i)).catch(e => MERK('Aufnahme speichern', e)); return i; }
  const lade = ort => lad[ort] = lad[ort] || (async () => { for (let i = 0; i < MAX; i++) try { const d = await tu('readonly', s => s.get(ort + i)); if (d && d.length && !L[ort][i]) rein(ort, i, buffer(d)); } catch (e) { MERK('Aufnahme laden', e); break; } const k = 'stimmenalt' + ort; let alt = 1; try { alt = localStorage.getItem(k); localStorage.setItem(k, 1); } catch (e) { MERK('Spiel speichern', e); } const b = ort === 'laden' ? mikro.ton : roars.stimme; if (!alt && b && !L[ort].some(Boolean)) neu(ort, b); })(); // die eine Stimme von früher wird Nummer 1
  return { MAX, lade, neu, alle: ort => L[ort].filter(Boolean), auch: (ort, buf) => lade(ort).then(() => neu(ort, buf)), weg: (ort, i) => { delete L[ort][i]; delete roars['v_' + ort + i]; tu('readwrite', s => s.delete(ort + i)).catch(e => MERK('Aufnahme löschen', e)); } };
})();
const MKEY = 'miamistimme', mikro = (() => {
  let m = null, ton = null, geladen = false, q = null, nr = 0; const lies = t => { const n = t.length >> 1; if (!n) return null; const b = ac.createBuffer(1, n, RATE), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const v = t.charCodeAt(2 * i) | t.charCodeAt(2 * i + 1) << 8; d[i] = (v > 32767 ? v - 65536 : v) / 32768; } return b; };
  const lade = () => { if (geladen || !ac) return; geladen = true; try { ton = lies(atob(localStorage.getItem(MKEY) || '')); } catch (e) { MERK('Spiel laden', e); } };
  const still = () => { if (!q) return; const s = q; q = null; s.onended = null; try { s.stop(); } catch (e) { /* Ton schon aus */ } };
  function stopp(weg) {
    nr++; still(); if (!m) return; const z = m; m = null; clearTimeout(z.uhr); if (z.stream) z.stream.getTracks().forEach(t => t.stop()); if (z.node) { z.node.onaudioprocess = null; z.node.disconnect(); z.src.disconnect(); }
    if (z.teile && z.teile.length) { // auf 16 000 Töne je Sekunde verkleinern und gleich laut machen
      const len = z.teile.reduce((a, p) => a + p.length, 0), all = new Float32Array(len); let o = 0; for (const p of z.teile) { all.set(p, o); o += p.length; } const s = ac.sampleRate / RATE, n = Math.floor(len / s), out = new Float32Array(n); let top = .01;
      for (let i = 0; i < n; i++) { const a = Math.floor(i * s), e = Math.min(len, Math.max(a + 1, Math.floor((i + 1) * s))); let w = 0; for (let j = a; j < e; j++) w += all[j]; out[i] = w / (e - a); top = Math.max(top, Math.abs(out[i])); }
      if (n > RATE * .25 && top > .015) { let t = ''; for (let i = 0; i < n; i++) { const v = Math.round(out[i] / top * .92 * Math.min(1, i / 160, (n - i) / 640) * 32767) & 65535; t += String.fromCharCode(v & 255, v >> 8); } if (z.ziel) { const f = z.ziel; z.ziel = null; f(lies(t)); } else { geladen = true; ton = lies(t); try { localStorage.setItem(MKEY, btoa(t)); } catch (e) { MERK('Spiel speichern', e); } STIMMEN.auch('laden', ton); } }
    }
    if (z.ziel) z.ziel(null);
    if (!weg) z.neu();
  }
  return { kann: () => !noMic, da: () => { lade(); return !!ton; }, get ton() { lade(); return ton; }, get an() { return !!m; }, get wartet() { return !!m && !m.node; }, get spielt() { return !!q; }, get pegel() { return m ? m.pegel : 0; }, stopp,
    async nimm(neu, ziel) { // ziel: Die Aufnahme geht ans Mischpult statt an den Mikrofonständer
      if (m || noMic) return; audio(); if (!ac) return; still(); const z = m = { neu, ziel, teile: [], pegel: 0 }; neu();
      try { z.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } }); } catch (e) { if (m === z) { m = null; noMic = true; neu(); if (ziel) ziel(null); } return; }
      if (m !== z) return z.stream.getTracks().forEach(t => t.stop()); try { await ac.resume(); } catch (e) { MERK('Ton wecken', e); } if (m !== z) return;
      z.src = ac.createMediaStreamSource(z.stream); z.node = ac.createScriptProcessor(1024, 1, 1); z.src.connect(z.node); z.node.connect(ac.destination);
      z.node.onaudioprocess = e => { const d = e.inputBuffer.getChannelData(0).slice(); z.teile.push(d); let p = 0; for (const x of d) p += x * x; z.pegel = Math.min(1, Math.sqrt(p / d.length) * 6); }; z.uhr = setTimeout(() => { if (m === z) stopp(); }, 10000); neu();
    },
    spiel(neu) { lade(); if (q) { still(); return neu(); } if (!ton || mute) return; audio(); const s = q = ac.createBufferSource(), g = ac.createGain(); s.buffer = ton; g.gain.value = .95; s.connect(g); anRegler(s, g, 1); s.onended = () => { if (q === s) { q = null; neu(); } }; s.start(); neu(); } };
})();
document.addEventListener('visibilitychange', () => { if (document.hidden) mikro.stopp(); });
// In der Claude-App gibt es kein Mikrofon: Taste gar nicht erst zeigen
try { if (window.claude && claude.use) claude.use('permissions').then(async p => { if (p && p.state && await p.state('microphone') === 'unavailable') { noMic = true; redrawVoice(); } }).catch(() => {}); } catch (e) { /* nicht überall erlaubt */ }

/* ---------- Tonstudio im Album: zwei Takte im Kreis, neue Schläge kommen dazu ---------- */
// save.beat: m = Schläge je Takt, p[m] = Schläge als 'Schritt:Instrument' (Schritt = halber Schlag), gehalten mit Länge: 'Schritt:triangel:5', sachte mit Stärke in Zehnteln: 'Schritt:becken:0:4'
const loud = { hihat: .5, trommel: .7, rim: .8, bass: .85, becken: .4, triangel: .4, stimme: .9 }, HALF = .3; // 100 Schläge je Minute
let loop = null, bin = null;
const hits = () => save.beat.p[save.beat.m], steps = () => save.beat.m * 4;
const studio = `<div id="loop"><div id="dots" aria-hidden="true"></div>
  <button data-l="rec"><i></i><span>Aufnehmen</span></button><button data-l="play"><i></i><span>Abspielen</span></button><button data-l="bin"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="b1" d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/><path class="b2" d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/></svg></button>
  <div id="meter" role="group" aria-label="Takt">${[2, 3, 4].map(m => `<button data-l="${m}">${m}/4</button>`).join('')}</div></div>`;
function showLoop() {
  if (!$('loop')) return; const q = l => $('loop').querySelector(`[data-l="${l}"]`), n = hits().length;
  q('rec').classList.toggle('on', !!loop && loop.rec); q('play').classList.toggle('on', !!loop); q('play').lastElementChild.textContent = loop ? 'Stopp' : 'Abspielen'; q('play').disabled = !loop && !n;
  q('bin').disabled = !n && !bin; const back = !n && !!bin; q('bin').classList.toggle('back', back); q('bin').setAttribute('aria-label', back ? 'Zurückholen' : 'Leeren');
  for (const m of [2, 3, 4]) { q(m).classList.toggle('on', save.beat.m === m); q(m).setAttribute('aria-pressed', save.beat.m === m); }
  $('dots').innerHTML = Array.from({ length: steps() / 2 }, (_, i) => `<i class="${i % save.beat.m ? '' : 'one'} ${hits().some(h => parseInt(h) >> 1 === i) ? 'has' : ''}"></i>`).join('');
}
function startLoop(rec) {
  stopLoop(); audio(); clearTimeout(nameIn); if (!ac) return;
  loop = { rec, t0: ac.currentTime + .25, next: 0, fresh: {}, ring: {} }; loop.timer = setInterval(runLoop, 25); showLoop();
}
function stopLoop() { if (!loop) return; clearInterval(loop.timer); for (const k in loop.ring) mute1(loop.ring[k], ac.currentTime); $('stickers').querySelectorAll('.held').forEach(b => b.classList.remove('held')); loop = null; showLoop(); }
const baseOf = h => h.split(':', 2).join(':');
const mute1 = (o, t) => { try { if (o.zu) o.zu.stop(t); o.vol.cancelScheduledValues(t); o.vol.setTargetAtTime(0, t, .05); o.stop(t + .4); } catch (e) { /* Ton schon aus */ } };
function playHit(k, l, t, st = 1) { if (isWind(k)) { const o = blow(k, t), v = winds[tileOf(k)].vol; if (!o) return; if (loop.ring[k]) mute1(loop.ring[k], t); loop.ring[k] = o; cut(o, v, t + (l ? l * HALF - .03 : k[0] === 'u' ? 1.4 : /^[pe]/.test(k) ? .5 : .25), k[0] === 'u' ? .3 : /^[pe]/.test(k) ? .1 : .045); return; } // gehaltene Töne klingen so lange wie aufgenommen; ein neuer Schlag löst den alten ab
  const long = l && roars[k + '_lang'], o = long && k === 'trommel' ? wirbel(t, st) : roar(long ? k + '_lang' : k, loud[k] * st, 1, t); if (!o || !roars[k + '_lang']) return;
  if (loop.ring[k]) mute1(loop.ring[k], t); loop.ring[k] = o; if (long) { const e = t + l * HALF; o.vol.setValueAtTime(loud[k] * st, e); o.vol.setTargetAtTime(0, e, k === 'hihat' ? .035 : .06); o.stop(e + .45); if (k === 'hihat') o.zu = roar('hihat_zu', .35 * st, 1, e); }
}
function glow(k, sec) { if (isWind(k) && /^[tpf]/.test(k)) valves(k, sec - .04); const b = $('stickers').querySelector(`[data-k=${tileOf(k)}]`), me = loop; if (!b) return; b.classList.add('held'); const n = b.glow = (b.glow || 0) + 1; setTimeout(() => { if (loop === me && b.glow === n) b.classList.remove('held'); }, sec * 1000 - 40); }
function runLoop() {
  if (ac.state !== 'running') { loop.t0 = ac.currentTime + .1 - loop.next * HALF; return; }
  while (loop.t0 + loop.next * HALF < ac.currentTime + .12) {
    const n = loop.next++, t = loop.t0 + n * HALF, s = n % steps(), play = hits().filter(h => parseInt(h) === s && !(loop.fresh[baseOf(h)] > t)).map(h => h.split(':')).map(([, k, l, z]) => [k, +l || 0, +z ? z / 10 : 1]);
    if (t < ac.currentTime - .1) continue; // nach einer Pause nicht alles nachholen
    for (const [k, l, st] of play) playHit(k, l, t, st);
    if (loop.rec && !(s % 2)) tone(s % (save.beat.m * 2) ? 1100 : 1650, 1000, .04, .07, 'triangle', t - ac.currentTime);
    const me = loop; setTimeout(() => { if (loop !== me) return; play.forEach(([k, l, st]) => { blink(k === 'rim' ? 'trommel' : k, false, st); if (l) glow(k, l * HALF); }); if (!(s % 2)) [...$('dots').children].forEach((d, i) => d.classList.toggle('now', i === s / 2)); }, Math.max(0, (t - ac.currentTime) * 1000));
  }
}
// Schlag auf den nächsten halben Schlag rücken, damit es immer im Takt klingt
function record(k, late, st = 1) {
  const x = (ac.currentTime - late - (ac.outputLatency || 0) - loop.t0) / HALF, n = Math.max(0, Math.round(x)), h = n % steps() + ':' + k; bin = null;
  loop.fresh[h] = loop.t0 + (n + 1) * HALF; // gerade selbst gespielt, erst in der nächsten Runde wieder
  putHit(h, 0, st); const d = $('dots').children[(n % steps()) >> 1]; if (d) d.classList.add('has'); $('loop').querySelector('[data-l=bin]').disabled = false; return h;
}
function putHit(h, l, st) { const p = save.beat.p, m = save.beat.m, z = st === undefined ? (p[m].find(x => baseOf(x) === h) || '').split(':')[3] : st < .95 ? Math.round(st * 10) : ''; p[m] = p[m].filter(x => baseOf(x) !== h); p[m].push(h + (l || z ? ':' + (l || 0) : '') + (z ? ':' + z : '')); store(); }
function loopButton(l) {
  if (l === 'rec') { if (loop) { loop.rec = !loop.rec; showLoop(); } else startLoop(true); }
  else if (l === 'play') { if (loop) stopLoop(); else startLoop(false); }
  else if (l === 'bin') { const p = save.beat.p, m = save.beat.m; if (p[m].length) { bin = { m, p: p[m] }; p[m] = []; } else if (bin) { p[bin.m] = bin.p; bin = null; } store(); showLoop(); }
  else { const was = loop; save.beat.m = +l; bin = null; store(); if (was) startLoop(was.rec); else showLoop(); }
}
const noteAt = (x, y) => { const e = document.elementFromPoint(x, y), b = e && e.closest('#keys button'); return b ? +b.dataset.n : -1; };
$('stickers').addEventListener('pointerdown', e => {
  const n = e.target.closest('#keys button'), w = e.target.closest('button[data-k]:not(:disabled)'); if (n) { audio(); toot(+n.dataset.n, e.timeStamp, e.pointerId); const x = rings.get(e.pointerId); if (x) x.slide = +n.dataset.n; } else if (w && winds[w.dataset.k]) { audio(); pickWind(w.dataset.k); toot(letzterTon[wind] || 0, e.timeStamp, e.pointerId, true); }
});
addEventListener('pointermove', e => { const x = rings.get(e.pointerId); if (!x || x.slide === undefined) return; const n = noteAt(e.clientX, e.clientY); if (n >= 0 && n !== x.slide) { toot(n, e.timeStamp, e.pointerId); const y = rings.get(e.pointerId); if (y) y.slide = n; } }); // über die Tasten wischen
$('stickers').addEventListener('pointerdown', e => { const b = e.target.closest('button[data-k]:not(:disabled)'); if (b && (drums.includes(b.dataset.k) || b.dataset.k === 'stimme' && roars.stimme && !mic && loop && loop.rec)) { const w = e.timeStamp; audio(); tapSticker(b.dataset.k, w, e.pointerId, staerke(b, e, b.dataset.k)); } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => ringOff(e.pointerId));
$('stickers').onclick = e => { if (e.target.closest('#bandan')) return openBand(); if (e.target.closest('#mischan')) { audio(); return openMisch(); } const nk = e.target.closest('#keys button'), wk = e.target.closest('button[data-k]'); if (nk || wk && winds[wk.dataset.k]) { if (!e.detail) { audio(); if (!nk) pickWind(wk.dataset.k); toot(nk ? +nk.dataset.n : letzterTon[wind] || 0, 0, 'key'); ringOff('key'); } return; } const l = e.target.closest('[data-l]'); if (l) return l.dataset.l === 'neu' ? listen() : loopButton(l.dataset.l); const b = e.target.closest('button[data-k]'); if (b && b.dataset.k === 'mikro' && !bird) { audio(); sounds.mikro(); album(true); return zumMikro(); } if (b && b.dataset.k === 'stimme') { if (mic) stopMic(); else if (bird) { blink('stimme'); audio(); sounds.mikro(); nameLater('mikro'); } else if (roars.stimme) { if (!e.detail || !(loop && loop.rec)) tapSticker('stimme'); } else if (noMic) { blink('stimme'); audio(); sounds.mikro(); } else listen(); return; } if (b && !(drums.includes(b.dataset.k) && e.detail)) tapSticker(b.dataset.k); };
$('goals').onclick = e => { const b = e.target.closest('button'); if (!b) return; sounds[b.dataset.k](); };
// Aufwecken: drei Sekunden halten, damit es nicht aus Versehen passiert
let hold = 0; const letGo = () => { clearTimeout(hold); hold = 0; $('wake').classList.remove('on'); };
const press = () => { if (hold) return; $('wake').classList.add('on'); hold = setTimeout(() => { letGo(); save.nap = false; save.fed = 0; store(); start(lv); }, 3000); };
$('wake').onpointerdown = press; for (const t of ['pointerup', 'pointerleave', 'pointercancel', 'blur']) $('wake').addEventListener(t, letGo);
$('wake').oncontextmenu = e => e.preventDefault(); $('wake').onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); press(); } }; $('wake').onkeyup = letGo;
$('again').onclick = () => start(lv);
$('snd').onclick = () => { mute = save.mute = !mute; store(); if (mute) hush(); $('snd').textContent = mute ? 'Ton an' : 'Ton aus'; };
// Vollbild: nur zeigen, wo der Browser es kann (iPhone kann es nicht, eingebettet meist auch nicht)
{ const D = document, E = D.documentElement, an = () => D.fullscreenElement || D.webkitFullscreenElement, rein = E.requestFullscreen || E.webkitRequestFullscreen, raus = D.exitFullscreen || D.webkitExitFullscreen, zeig = () => { $('voll').textContent = an() ? 'Vollbild aus' : 'Vollbild an'; };
  $('voll').hidden = window.ALSAPP || !rein || !(D.fullscreenEnabled || D.webkitFullscreenEnabled); for (const n of ['fullscreenchange', 'webkitfullscreenchange']) D.addEventListener(n, zeig);
  $('voll').onclick = () => { try { const r = an() ? raus.call(D) : rein.call(E, { navigationUI: 'hide' }); if (r && r.catch) r.catch(() => {}); } catch (e) { /* nicht überall erlaubt */ } }; }
$('levels').onclick = e => { const b = e.target.closest('button'); if (b) start(+b.dataset.l); };

/* ---------- Ablauf ---------- */
const DT = 1 / 120; let acc = 0, last = 0;
function size() { const w = innerWidth, h = innerHeight; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener('resize', size);
function aim(jump, dt) {
  const H = world.holes, a = H[0], b = H[1] || a, k = jump ? 1 : 1 - Math.exp(-7 * dt), R = Math.max(P[0].shown, H[1] ? P[1].shown : 0);
  let d = (13 + R * 4.6) * Math.min(1.5, Math.max(1, 1.05 / cam.aspect));
  if (H[1]) d = Math.max(d, (Math.abs(a.x - b.x) + 2 * R + 6) / (.768 * cam.aspect), (Math.abs(a.z - b.z) * 1.1 + 2 * R + 9) / .768); // beide Löcher im Bild
  cp.x += ((a.x + b.x) / 2 - cp.x) * k; cp.z += ((a.z + b.z) / 2 - cp.z) * k; cp.y += (d - cp.y) * (jump ? 1 : 1 - Math.exp(-2.5 * dt));
  cam.position.set(cp.x, cp.y * .84, cp.z + cp.y * .56); cam.lookAt(cp.x, 0, cp.z - cp.y * .03); scene.fog.near = 40 + cp.y * 1.2; scene.fog.far = 90 + cp.y * 2.2;
  const e = Math.min(L.a + 6, cp.y * .95); sun.target.position.set(cp.x, 0, cp.z - 2); sun.position.set(cp.x - 18, 40, cp.z - 16);
  const c = sun.shadow.camera; if (Math.abs(c.right - e) > .5) { c.left = c.bottom = -e; c.right = c.top = e; c.near = -40; c.far = 130; c.updateProjectionMatrix(); }
}
const keysOf = [['KeyW', 'KeyA', 'KeyS', 'KeyD'], ['ArrowUp', 'ArrowLeft', 'ArrowDown', 'ArrowRight']];
function tick(dt) {
  const H = world.holes, from = H.map(h => [h.x, h.z]);
  H.forEach((h, i) => {
    const p = P[i]; let x = 0, z = 0;
    if (state === 'play') { if (p.joy) { x = p.joy.dx; z = p.joy.dy; } for (const k of keys) if (!H[1] || keysOf[i].includes(k)) { x += dirs[k][0]; z += dirs[k][1]; } }
    const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; }
    const s = 7 + h.r * .9, k = 1 - Math.exp(-14 * dt); p.vx += (x * s - p.vx) * k; p.vz += (z * s - p.vz) * k; h.x += p.vx * dt; h.z += p.vz * dt;
    if (l > 0 && !begun) { begun = true; $('hint').classList.add('off'); $('hand').hidden = true; }
  });
  const inside = () => { for (const h of H) { const r = Math.hypot(h.x, h.z), m = L.a - h.r * .8; if (r > m) { h.x *= m / r; h.z *= m / r; } } }; inside();
  if (H[1]) for (let n = 0; n < 3; n++) { // Löcher schieben sich gegenseitig weg, statt zu verschmelzen
    const x = H[1].x - H[0].x, z = H[1].z - H[0].z, d = Math.hypot(x, z) || 1, o = H[0].r * 1.07 + H[1].r * 1.07 + .25 - d; if (o <= 0) break; if (!n && state === 'play') { P[0].startle(-x / d, -z / d); P[1].startle(x / d, z / d); }
    H[0].x -= x / d * o / 2; H[0].z -= z / d * o / 2; H[1].x += x / d * o / 2; H[1].z += z / d * o / 2; inside();
  }
  H.forEach((h, i) => { h.vx = (h.x - from[i][0]) / dt; h.vz = (h.z - from[i][1]) / dt; if (Math.hypot(h.vx, h.vz) > .01) h.moved = true; });
  world.step(dt); dropRails(dt); if (begun && state === 'play') { time += dt; if (duel() && (time >= L.limit || !world.bodies.some(b => !b.gone))) win(); }
}
// Durchsichtiger Steuerknopf unter dem Finger, in der Farbe des Spielers. Zu zweit liegt er vor dem Start schon bereit.
const sticks = [$('k0'), $('k1')];
function drawSticks() {
  P.forEach((p, i) => {
    const e = sticks[i], j = state === 'play' ? p.joy : null, wait = !j && two() && !begun && state === 'play';
    e.className = 'stick' + (j ? ' on' : wait ? ' wait' : ''); if (!j && !wait) return;
    const x = j ? j.x : innerWidth * (i ? .8 : .2), y = j ? j.y : innerHeight * .7;
    e.style.transform = `translate(${x}px,${y}px)`; e.firstElementChild.style.transform = j ? `translate(${j.dx * 64}px,${j.dy * 64}px)` : '';
  });
}
// Was der Teddy am Spielfeldrand wissen muss
const fv = new T.Vector3(), FELD = { get w() { return world; }, get a() { return L.a + .75; }, get won() { return state === 'won'; }, bild: (x, y, z) => { fv.set(x, y, z).project(cam); const sx = (fv.x + 1) / 2 * innerWidth, sy = (1 - fv.y) / 2 * innerHeight, d = cam.position.distanceTo(fv.set(x, y, z)); return [sx, sy, innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360) * d)]; },
  weg: i => { const p = P[i] || P[0]; p.gulp = 1; p.squint = .9; burp(.05); }, finger: () => P.filter(p => p.joy).map(p => p.joy.x), kopf: () => document.querySelector('header').getBoundingClientRect().bottom };
function frame(now) {
  requestAnimationFrame(frame); if (hop && hop.on) { last = now; return; } const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (welten.globus && welten.globus.on || welten.fernseher && welten.fernseher.on) { if (baer) baer.feld(null, now, dt); return; } // Globus und Fernseher decken alles zu: Das Spiel darunter muss nicht gemalt werden
  if (state === 'play' || state === 'won') { acc += dt; let n = 0; while (acc >= DT && n++ < 6) { tick(DT); acc -= DT; } if (n >= 6) acc = 0; }
  world.holes.forEach((h, i) => P[i].draw(h, hole.value[i], dt, now));
  const live = new Set(world.bodies);
  for (const [b, m] of meshes) { if (!live.has(b)) { scene.remove(m); meshes.delete(b); continue; } m.position.set(...b.p); m.quaternion.set(...b.q); }
  $('time').textContent = clock(duel() ? Math.max(0, Math.ceil(L.limit - time)) : time); drawSticks(); aim(false, dt); if (!(misch && misch.on || band && band.on)) gl.render(scene, cam); /* Mischpult und Band decken alles zu */ pegel(); if (baer) baer.feld((state === 'play' || state === 'won') && $('veil').hidden ? FELD : null, now, dt);
}
const hot = window.claude && window.claude.hot;
if (hot && hot.snapshot) hot.snapshot(() => ({ lv, kid: save.kid, world: save.world, play: save.play, run: begun && state !== 'won' ? { track: L.track, rl: tracks.filter(t => t.h || t.gone).map(t => t.i), got, time, h: world.holes.map((h, i) => [h.x, h.z, h.r, P[i].count]), b: world.bodies.filter(b => !b.gone).map(b => [b.d.key, b.color, b.p, b.q, b.rail || null]) } : null }));
const boot = d => { size(); if (d && d.kid !== undefined) save.kid = d.kid; if (d && Worlds[d.world]) { save.world = d.world; save.play = d.play; }
  start(d && d.lv !== undefined ? d.lv : isOpen() - 1, d && d.run);
  if (first) { $('hint').classList.add('off'); state = 'who'; chooseTeam(); $('veil').hidden = false; } else if (save.kid && save.nap) { $('hand').hidden = true; nap(); } else if (!d) { pause(); $('head').textContent = 'Lochi und die große Weltreise'; $('text').textContent = save.play === 'solo' ? 'Was möchtest du spielen?' : 'Was möchtet ihr spielen?'; $('go').textContent = 'Spielen'; } // beim Neuladen zuerst die Auswahl
  requestAnimationFrame(frame); };
if (window.Pause) window.PAUSE = Pause({ tone, icons, hush, calm, shot: (...a) => { const r = shot(...a); size(); gl.render(scene, cam); return r; }, sag: t => { audio(); Mund.say('welt', t); }, redet: () => !!(ac && Mund.end > ac.currentTime) });
if (hot && hot.ready) hot.ready(boot); else boot(hot && hot.data);
}
