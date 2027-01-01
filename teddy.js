// Ausgebüxt: Der Teddy klettert aus seiner Kachel und begleitet die Kinder durchs Album und die Unterspiele.
// Eine Gliederpuppe aus gerenderten 3D-Teilen; alle Haltungen sind Zahlen und werden weich ineinander überblendet.
window.Teddy = function (X) {
  const FELL = '#b8703a', HELL = '#f0c692', INK = '#2a2130', RED = '#e5382f', YEL = '#ffc41f', BLU = '#2367d1', GRN = '#2ba860', WHT = '#fff8ea', CREME = '#fffaf0', TAU = Math.PI * 2, RAD = Math.PI / 180;
  const el = document.createElement('div'); el.id = 'teddy'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<style>#teddy{position:fixed;inset:0;z-index:200;overflow:hidden;pointer-events:none;user-select:none;-webkit-user-select:none}#teddy[hidden]{display:none}#teddy .b{position:absolute;left:0;top:0;will-change:transform}#teddy canvas{position:absolute;display:block}#teddy .t{position:absolute;border-radius:45%;pointer-events:none;touch-action:none;cursor:pointer;-webkit-touch-callout:none}#teddy .t.an{pointer-events:auto}
#stickers .teddy-weg .pic{background:#ecdcc0;border-radius:14px;box-shadow:inset 0 5px 0 #2a213026,inset 0 0 0 2px #2a21301a}#stickers .teddy-weg .pic>*{visibility:hidden}</style><div class="b"><canvas></canvas><div class="t"></div></div>`;
  const body = el.querySelector('.b'), cv = el.querySelector('canvas'), hit = el.querySelector('.t'), c = cv.getContext('2d');
  const $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v)), sin = Math.sin, abs = Math.abs;

  /* ---------- Bilder: wenige Bögen, jeder mit Aufkleberrand ---------- */
  const DPR = cl(devicePixelRatio || 1, 1.5, 2.6), PX = Math.round(30 * DPR); // Bildpunkte je Einheit; der Teddy ist 3,6 Einheiten hoch
  const YAW = [0, 28, 50, 180], FACES = ['a', 'b', 'j', 'o', 'z', 'm', 'x', 'g', 'w', 't', 'u'], heads = [], bodies = [], limbs = {}, feet = {}, props = {};
  const rim = (src, r) => { const o = document.createElement('canvas'), k = o.getContext('2d'); o.width = src.width; o.height = src.height; for (let i = 0; i < 14; i++) k.drawImage(src, Math.cos(i / 14 * TAU) * r, sin(i / 14 * TAU) * r); k.globalCompositeOperation = 'source-in'; k.fillStyle = CREME; k.fillRect(0, 0, o.width, o.height); return o; };
  const sheet = (parts, rect, dir) => { const s = X.shot(parts, rect, PX, dir); s.o = rim(s.c, .07 * PX); return s; };
  // Zelle: Ausschnitt eines Bogens um einen Mittelpunkt
  const cell = (s, x, y, w, h) => ({ s, sx: (x - w / 2 - s.x0) * PX, sy: (s.y1 - y - h / 2) * PX, sw: w * PX, sh: h * PX, w, h });
  const move = (ps, dy) => ps.map(p => { p = p.slice(); const t = p[0]; if (t === 'sph') p[4] += dy; else if (t === 'box' || t === 'cyl') p[6] += dy; else if (t === 'tube') p[2] = p[2].map(q => [q[0], q[1] + dy, q[2], q[3]]); return p; });
  function face(f) {
    const p = [], arc = (x, y, w, h, z = .78, c = INK, r = .042) => p.push(['tube', c, [[x - w, y, z - .04, r], [x, y + h, z + .02, r], [x + w, y, z - .04, r]]]), dot = r => { for (const s of [-1, 1]) p.push(['sph', INK, r, s * .31, .14, .75], ['sph', '#ffffff', r * .36, s * .31 - r * .3, .14 + r * .4, .75 + r * .85]); };
    const smile = () => p.push(['tube', '#7a3d1c', [[-.17, -.27, .93, .026], [0, -.34, .96, .03], [.17, -.27, .93, .026]]]), mouth = (y, w, h) => p.push(['sph', '#7d1f2b', .2, 0, y, .88, [w, h, .5]], ['sph', '#ff7d8f', .13, 0, y - .1 * h, .93, [w, h * .7, .5]]);
    if (f === 'a') { dot(.115); smile(); }
    if (f === 't') { dot(.115); mouth(-.33, .95, .5); } // Sprechen: halb und ganz offen
    if (f === 'u') { dot(.115); mouth(-.38, .8, 1); }
    if (f === 'b') { arc(-.31, .1, .12, .02); arc(.31, .1, .12, .02); smile(); }
    if (f === 'j') { arc(-.31, .08, .13, .13); arc(.31, .08, .13, .13); mouth(-.36, 1, .85); }
    if (f === 'o') { for (const s of [-1, 1]) p.push(['sph', '#ffffff', .2, s * .3, .19, .68, [1, 1.15, .6]], ['sph', INK, .08, s * .29, .19, .8]); arc(-.32, .5, .13, .06, .66, '#7a4423'); arc(.32, .5, .13, .06, .66, '#7a4423'); mouth(-.42, .62, .75); }
    if (f === 'z') { arc(-.31, .13, .13, -.09); arc(.31, .13, .13, -.09); p.push(['sph', '#7d1f2b', .06, 0, -.33, .95]); }
    if (f === 'm') { arc(-.31, .1, .13, .1); arc(.31, .1, .13, .1); p.push(['sph', '#e79a5e', .2, -.36, -.22, .68], ['sph', '#e79a5e', .2, .36, -.22, .68]); smile(); }
    if (f === 'x') { for (const s of [-1, 1]) p.push(['tube', INK, [[s * .43, .25, .7, .042], [s * .2, .14, .82, .042]]], ['tube', INK, [[s * .43, .03, .72, .042], [s * .2, .14, .82, .042]]]); p.push(['tube', '#7a3d1c', [[-.17, -.33, .92, .026], [-.06, -.28, .95, .03], [.06, -.35, .95, .03], [.17, -.3, .92, .026]]]); }
    if (f === 'g') { arc(-.31, .16, .13, .05); arc(.31, .16, .13, .05); mouth(-.42, .95, 1.25); }
    if (f === 'w') { p.push(['sph', INK, .115, -.31, .14, .75], ['sph', '#ffffff', .042, -.35, .19, .85]); arc(.31, .08, .13, .12); smile(); p.push(['sph', '#ff7d8f', .1, .06, -.38, .93, [.9, 1.2, .5]]); }
    return p;
  }
  const kopf = f => [['sph', FELL, .84, 0, 0, 0, [1, .95, .95]], ...[-1, 1].flatMap(s => [['sph', FELL, .31, s * .62, .64, -.06, [1, 1, .7]], ['sph', HELL, .19, s * .62, .64, .1, [1, 1, .6]], ['sph', '#d98a55', .14, s * .55, -.12, .62, [1, .8, .5]]]), ['sph', HELL, .39, 0, -.23, .6, [1.12, .86, .8]], ['sph', INK, .13, 0, -.06, .92, [1.25, .85, .75]], ['sph', '#ffffff', .03, -.05, -.01, 1.02], ...face(f)];
  const rumpf = move([['sph', FELL, .76, 0, .56, 0, [1, 1.08, .9]], ['sph', HELL, .52, 0, .5, .3, [1, 1.1, .82]], ['sph', FELL, .2, 0, .24, -.68], ['box', '#5aa7e8', .42, .42, .05, .16, .72, -.68, .03],
    ['sph', RED, .25, -.24, 1.02, .62, [1, .72, .5]], ['sph', RED, .25, .24, 1.02, .62, [1, .72, .5]], ['sph', '#b3211a', .11, 0, 1.02, .7]], -.56);
  const strip = (list, yaw) => { const a = yaw * RAD, w = 2.3, h = 2.2, s = sheet(list.flatMap((ps, i) => move(ps, i * h)), [-w / 2, -h / 2, w / 2, list.length * h - h / 2], [-sin(a), 0, Math.cos(a)]); return list.map((_, i) => cell(s, 0, i * h, w, h)); };
  // Glied von a nach b in 16 Richtungen, damit das Licht immer von oben kommt
  const LIMB = { ua: [.5, .21, .2], fa: [.55, .2, .25], th: [.3, .3, .27], sh: [.32, .27, .24] }, NA = 16; for (const k of ['ua', 'fa']) [.62, .3].forEach((f, i) => LIMB[k + (i + 1)] = [LIMB[k][0] * f, LIMB[k][1], LIMB[k][2]]); // Arme auch verkürzt: so knicken sie nie scharf ab
  const jobs = [
    ...[0, 1, 2].map(y => () => { heads[y] = strip(FACES.map(kopf), YAW[y]); }), () => { heads[4] = strip(FACES.map(kopf), 14); },
    () => { const s = strip([kopf('b'), rumpf], 180); heads[3] = FACES.map(() => s[0]); bodies[3] = s[1]; },
    ...[0, 1, 2].map(y => () => { bodies[y] = strip([rumpf], YAW[y])[0]; }),
    ...[['ua', 'fa'], ['ua1', 'fa1', 'ua2', 'fa2'], ['th', 'sh']].map(ks => () => { const q = 1.2, ps = []; ks.forEach((k, j) => { const [L, r0, r1] = LIMB[k]; for (let i = 0; i < NA; i++) { const a = i / NA * TAU, x = i * q, y = j * q, X0 = x - sin(a) * L / 2, Y0 = y + Math.cos(a) * L / 2, X1 = x + sin(a) * L / 2, Y1 = y - Math.cos(a) * L / 2; ps.push(['kipp', FELL, a, x, y, ['cyl', FELL, r0 * .98, r1 * (k[0] === 'f' ? .84 : .98), L, x, y, 0]], ['sph', FELL, r0, X0, Y0, 0], ['sph', FELL, r1, X1, Y1, 0]); if (k[0] === 'f') ps.push(['sph', HELL, .14, X1, Y1, .2, [1, 1, .55]]); } });
      const s = sheet(ps, [-q / 2, -q / 2, NA * q - q / 2, ks.length * q - q / 2], [0, 0, 1]); ks.forEach((k, j) => { limbs[k] = Array.from({ length: NA }, (_, i) => cell(s, i * q, j * q, q, q)); }); }),
    () => { const zeh = (x, y, z) => ['sph', HELL, .075, x, y, z, [1, 1, .6]], s = sheet([ // Fuß von vorn, von der Seite, von unten (Sohle); Pfote über einer Kante
      ['sph', FELL, .3, 0, 0, 0, [1, .8, 1]], ['sph', FELL, .27, 1.2, 0, 0, [1.3, .8, 1]], ['sph', FELL, .34, 2.4, 0, 0, [1, 1.05, .8]], ['sph', HELL, .19, 2.4, -.05, .22, [1, .95, .5]], zeh(2.22, .19, .25), zeh(2.4, .24, .25), zeh(2.58, .19, .25),
      ['sph', FELL, .27, 3.6, .04, 0, [1.05, .8, .8]], ...[-.17, 0, .17].map(x => ['sph', FELL, .115, 3.6 + x, -.14, .13, [1, 1.25, 1]])], [-.6, -.6, 4.2, .6], [0, 0, 1]);
      ['s', 'd', 'o', 'p'].forEach((k, i) => { feet[k] = cell(s, i * 1.2, 0, 1.2, 1.2); }); }
  ];
  // Sachen zum Halten und Aufsetzen: Teile, Ausschnitt, Blickrichtung
  const toy = (k, r, dir) => [() => { const d = window.Toys[k]; return d.look(d.colors[0]); }, r, dir || [.3, .3, 1]];
  const fass = (c, r, h) => [['cyl', c, r, r, h, 0, 0, 0], ['cyl', YEL, r + .05, r + .05, .11, 0, -h / 2 + .03, 0], ['cyl', YEL, r + .05, r + .05, .11, 0, h / 2 - .03, 0], ['cyl', WHT, r - .02, r - .02, .04, 0, h / 2 + .02, 0], ...Array.from({ length: 9 }, (_, i) => { const a = (i - 4) * .36, b = a + .18, R = r + .015, y = h / 2 - .1; return ['tube', WHT, [[sin(a) * R, y, Math.cos(a) * R, .022], [sin(b) * R, -y, Math.cos(b) * R, .022], [sin(a + .36) * R, y, Math.cos(a + .36) * R, .022]]]; })];
  const PROPS = {
    ball: toy('ball', [-.95, -.1, .95, 1.8]), krebs: toy('krebs', [-1.6, -.3, 1.6, 1.9]), floete: toy('floete', [-1.5, -.2, 1.5, .6], [0, 1, .35]), trompete: toy('trompete', [-1.6, -.1, 1.6, 1.4], [0, .1, 1]), ukulele: toy('ukulele', [-1.3, -.7, 1.6, .8], [0, 1, .3]),
    apfel: toy('apfel', [-1, -.2, 1, 2]), keks: toy('keks', [-1, -.8, 1, 1], [0, 1, .5]), donut: toy('donut', [-1.2, -.8, 1.2, 1.2], [0, 1, .6]), burger: toy('burger', [-1.3, -.3, 1.3, 1.9], [0, .3, 1]), torte: toy('torte', [-1.7, -.5, 1.7, 2.3], [0, .4, 1]),
    helm: toy('helm', [-.8, -.35, .8, 1.05], [0, .12, 1]), huetchen: toy('huetchen', [-.7, -.2, .7, 1.3], [0, .12, 1]), eimer: [() => window.Toys.eimer.look(RED).slice(0, 2).map(p => p[0] === 'ring' ? ['ring', WHT, .68, .06, 0, .02, 0] : ['cyl', RED, .5, .68, 1.2, 0, .6, 0]).concat([['sph', WHT, .2, 0, .6, .58, [1, 1, .3]]]), [-.8, -.2, .8, 1.4], [0, .1, 1]],
    stock: [() => [['cyl', '#e2b36b', .05, .06, .95, 0, 0, 0], ['sph', '#e2b36b', .11, 0, .5, 0]], [-.2, -.6, .2, .7], [0, 0, 1]],
    trommelchen: [() => fass(RED, .66, .62), [-.95, -.75, .95, 1.1], [0, .5, 1]], pauke: [() => fass(BLU, .8, .8), [-1.05, -.9, 1.05, 1.15], [0, .5, 1]],
    hihat: toy('hihat', [-1.2, -.3, 1.2, 2.7], [0, .3, 1]), becken: toy('becken', [-1.45, -.3, 1.45, 3.1], [0, .3, 1]),
    triangel_: [() => [['tube', '#b9c0d4', [[.34, -.42, 0, .07], [-.42, -.42, 0, .07], [-.52, -.34, 0, .07], [-.08, .34, 0, .07], [0, .4, 0, .07], [.08, .34, 0, .07], [.46, -.26, 0, .07]]], ['tube', RED, [[0, .38, 0, .025], [0, .56, 0, .025]]]], [-.7, -.65, .7, .7], [0, 0, 1]],
    kuhglocke_: [() => [['lathe', '#e0a92e', [[0, .3], [.2, .28], [.3, .16], [.36, -.12], [.46, -.42], [.46, -.45], [0, -.4]]], ['cyl', WHT, .345, .37, .09, 0, -.06, 0], ['tube', RED, [[-.12, .26, 0, .05], [0, .46, 0, .05], [.12, .26, 0, .05]]]], [-.6, -.65, .6, .65], [0, .1, 1]],
    tasten: [() => [['box', '#a4552c', 2.1, .5, .2, 0, 0, -.12, .06], ['box', '#ffffff', 1.9, .32, .1, 0, -.02, .02, .02], ...[-.71, -.47, 0, .24, .71].map(x => ['box', INK, .13, .19, .06, x, .06, .09, .01]), ...[-.83, -.59, -.35, -.11, .12, .36, .6].map(x => ['box', '#b9b2a4', .02, .3, .02, x, -.02, .075, .005])], [-1.15, -.35, 1.15, .35], [0, 0, 1]],
    buch: [() => [['box', BLU, 1, 1.15, .08, -.5, 0, 0, .03], ['box', BLU, 1, 1.15, .08, .5, 0, 0, .03], ['sph', YEL, .22, .5, .05, .05, [1, 1, .25]], ['box', '#1a4f9f', .12, 1.15, .11, 0, 0, 0, .03]], [-1.15, -.7, 1.15, .7], [0, .15, 1]],
    mikro: [() => [['cyl', INK, .13, .08, .7, 0, -.3, 0], ['sph', '#aab2ba', .24, 0, .15, 0], ['ring', YEL, .17, .04, 0, .02, 0]], [-.4, -.8, .4, .5], [0, .1, 1]],
    muetze: toy('kochen', [-.95, -.05, .95, 1.65], [0, .12, 1]),
    loeffel_: [() => [['tube', '#dda768', [[0, -.75, 0, .07], [0, .1, 0, .07], [0, .8, 0, .085]]], ['sph', '#dda768', .24, 0, -.8, 0, [.85, 1.15, .45]]], [-.35, -1.15, .35, .95], [0, 0, 1]],
    schuessel: [() => [['lathe', '#5aa9e0', [[0, -.34], [.3, -.34], [.6, -.08], [.72, .26], [.62, .26], [.5, -.02], [0, -.2]]], ['cyl', '#ffe9b0', .62, .6, .05, 0, .2, 0]], [-.8, -.45, .8, .45], [0, .3, 1]],
    streuer: [() => [['cyl', '#ffffff', .2, .24, .5, 0, -.05, 0], ['cyl', '#aab4bf', .15, .21, .16, 0, .28, 0]], [-.35, -.4, .35, .45], [0, .1, 1]],
    party: [() => [['lathe', BLU, [[.42, 0], [.02, 1], [0, 1]]], ['ring', YEL, .42, .06, 0, .02, 0], ['sph', YEL, .15, 0, 1.03, 0], ['sph', RED, .08, -.12, .4, .27], ['sph', WHT, .08, .14, .28, .29], ['sph', YEL, .07, .03, .62, .15]], [-.6, -.2, .6, 1.3], [0, .12, 1]],
    ballon: [() => [['sph', RED, .72, 0, 0, 0, [1, 1.14, 1]], ['cyl', RED, .02, .12, .16, 0, -.86, 0], ['sph', '#ffffff', .1, -.28, .36, .62, [1, 1.3, .3]]], [-.85, -1, .85, .95], [0, 0, 1]]
  };
  const prop = k => { if (!props[k]) { const [f, r, d] = PROPS[k], s = sheet(f(), r, d); props[k] = cell(s, (r[0] + r[2]) / 2, (r[1] + r[3]) / 2, r[2] - r[0], r[3] - r[1]); } return props[k]; };
  let ready = false, buildT = 0; const wants = Object.keys(PROPS);
  // Häppchenweise: je Pause ein Bogen, damit nichts ruckelt
  function build() { buildT = 0; if (!on) return; if (jobs.length) { jobs.shift()(); if (!jobs.length) { ready = true; begin(); } } else { if (!wants.length) return; if (!cur || cur.k !== 'go') prop(wants.shift()); } buildT = setTimeout(build, ready ? 350 : 24); }

  /* ---------- Haltungen ---------- */
  // Füße vom Boden aus, Pfoten von der Hüfte aus; L ist im Bild links, y zeigt nach oben
  const BASE = { h: .78, x: 0, tilt: 0, ht: 0, hd: 0, plx: -.8, ply: .2, prx: .8, pry: .2, flx: -.34, fly: 0, frx: .34, fry: 0, sq: 1, rot: 0, lift: 0 }, NUM = Object.keys(BASE);
  const both = (x, y) => ({ plx: -x, ply: y, prx: x, pry: y }), ft = (x, y) => ({ flx: -x, fly: y, frx: x, fry: y });
  let grab = null, schwung = 0, dreh = 0, sinn = 0, blickX = 0, blickT = -1e9, spiel = 0; const V = {}, ZAEH = { ht: .42, tilt: .5, hd: .5, sq: .42, plx: .6, ply: .6, prx: .6, pry: .6 }; let schlag = 'trommel', seated = false, pulse = 0, side = 1, beat = 0, per = .5, talkEnd = 0;
  const look = q => [0, 0, 1, 0, -1, 0, 0, -1, 1][Math.floor(q / 1.3) % 9], blink = (q, f = 'a') => q % 3.1 > 2.95 ? 'b' : f;
  // Sitzen: Atem, baumelnde Beine und alle paar Sekunden ein anderer Einfall
  const sitz = q => { const n = (Math.floor(q / 2.7) + sinn) % 6, w = q % 2.7, a = sin(q * 2.6), p = { h: .14, fly: -.62 + .1 * a, fry: -.62 - .1 * a, flx: -.4 - .06 * a, frx: .4 + .06 * sin(q * 2.6 + 1), ...both(.74, .1), front: 1, hyaw: 0, face: blink(q), ht: 3 * sin(q * .9), tilt: 1.5 * sin(q * .7), sq: 1 + .016 * sin(q * 2.4), k: 13 };
    if (n === 1) return { ...p, tilt: 6, ht: 13, hyaw: 1, prx: .92, pry: -.02, plx: -.34, ply: .42 }; // stützt sich auf und staunt
    if (n === 2) { const s = sin(q * 11); return { ...p, plx: -.42, ply: .16 + .13 * s, prx: .42, pry: .16 - .13 * s, face: w > .5 && w < 2 ? 'j' : 'a', ht: 5 * sin(q * 5.5), k: 24 }; } // patscht auf die Knie
    if (n === 3) return { ...p, ...both(.98, -.02), tilt: -4, ht: -9, hd: .05, hyaw: w < 1.3 ? -1 : 1, fly: -.5 + .16 * sin(q * 6), fry: -.5 - .16 * sin(q * 6) }; // lehnt sich zurück, strampelt
    if (n === 4) return { ...p, ...both(.26, .24), hd: -.1, ht: 7 * sin(q * 1.8), flx: -.3 + .1 * abs(sin(q * 5)), frx: .3 - .1 * abs(sin(q * 5)), fly: -.58, fry: -.58 }; // schaut auf seine Füße
    if (n === 5) return { ...p, hyaw: w < .9 ? -2 : w < 1.8 ? 2 : 0, ht: w < 1.8 ? 5 : 0, ...(w > 1.8 ? { plx: -.2, ply: .5 + .1 * sin(q * 14), face: 'j' } : {}) }; // guckt weit herum, reibt sich den Bauch
    return { ...p, hyaw: look(q) }; };
  // Reglos wie ein echtes Kuscheltier; K = Beine nach vorn in der Kachel, sonst baumeln sie
  const schlaff = K => ({ h: .12, ...(K ? { leg: 'o', ...ft(.52, .1) } : ft(.36, -.62)), front: 1, plx: -.7, ply: -.02, prx: .62, pry: -.04, face: 'a', hyaw: 0, tilt: 6, ht: 19, hd: -.12, sq: .97, k: 12 });
  const steh = q => ({ hyaw: look(q), face: blink(q), sq: 1 + .014 * sin(q * 2.6), ht: 3 * sin(q * .8) }), da = q => seated ? sitz(q) : steh(q);
  const A = {
    steh, sitz,
    puppe: q => { const w = q % 3.6; return { ...schlaff(cur && cur.box), ...(w > 2.9 && w < 3.3 ? { hyaw: 1, k: 30 } : {}) }; }, // ganz still, nur ein heimlicher Blick
    erwach: q => { if (cur && cur.box) q *= 1.75; const p = schlaff(cur && cur.box), z = { ...p, h: .14, tilt: 0, hd: 0, sq: 1 }; // blinzeln, links und rechts gucken, aufrichten, schütteln, strecken
      return q < .35 ? p : q < .47 || q > .6 && q < .72 ? { ...p, face: 'b' } : q < .85 ? p : q < 1.25 ? { ...p, hyaw: -2, ht: 10, k: 26 } : q < 1.7 ? { ...p, hyaw: 2, ht: 4, k: 26 } : q < 2 ? { ...z, face: 'o', ht: 0, ...both(.72, .12), sq: 1.06, k: 24 } : q < 2.5 ? { ...z, face: 'b', ht: 15 * sin(q * 34), tilt: 3 * sin(q * 34 + 1), ...both(.8, .2 + .12 * sin(q * 34)), k: 40 } : { ...z, face: 'j', hd: .06, ht: -5, sq: 1.08, ...both(1.02, 1.6 + .05 * sin(q * 20)), k: 16 }; },
    duck: () => ({ h: .46, sq: .88, face: 'a', hyaw: 1, ...both(.86, -.02), hd: -.08, tilt: 7, k: 30 }), // Schwung holen
    wink: q => ({ ...da(q), hyaw: 0, face: 'j', prx: 1.12 + .26 * sin(q * 12), pry: 1.72, ht: 7 + 3 * sin(q * 6), af: 1 }),
    geh: q => { const w = q * 10; return { yaw: 2, hyaw: 2, leg: 'd', face: blink(q), flx: -.02 + .36 * sin(w), fly: .2 * Math.max(0, Math.cos(w)), frx: .02 - .36 * sin(w), fry: .2 * Math.max(0, -Math.cos(w)), plx: -.2 - .42 * sin(w), ply: .16, prx: .25 + .42 * sin(w), pry: .16, h: .75 + .04 * abs(Math.cos(w)), tilt: 5, ht: 3 * sin(w) }; },
    renn: q => { const w = q * 17; return { ...A.geh(q * 1.7), face: 'j', flx: .5 * sin(w), frx: -.5 * sin(w), plx: .35 - .5 * sin(w), ply: .55, prx: .45 + .5 * sin(w), pry: .55, tilt: 14, lift: .12 * abs(sin(w)) }; },
    sprung: () => ({ yaw: 1, hyaw: 1, leg: 'd', face: 'j', ...both(.98, 1.62), flx: -.42, fly: .22, frx: .4, fry: .34, tilt: 6, h: .84 }),
    fall: q => ({ face: 'o', plx: -1 + .1 * sin(q * 25), ply: 1.65, prx: 1 + .1 * sin(q * 25 + 2), pry: 1.65, ...ft(.46, .2), h: .84 }),
    haeng: q => ({ yaw: 3, hyaw: 3, ...both(.52, 2), flx: -.3 + .14 * sin(q * 7), fly: -.02, frx: .3 + .14 * sin(q * 7 + .6), fry: .04, x: .05 * sin(q * 7), tilt: 4 * sin(q * 7) }),
    zieh: q => ({ yaw: 3, hyaw: 3, ...both(.66, cl(1.9 - q * 3.6, -.1, 2)), flx: -.45, fly: .3 + .2 * sin(q * 18), frx: .45, fry: .3 - .2 * sin(q * 18), tilt: 5 * sin(q * 14) }),
    lach: q => ({ ...da(q), hyaw: 0, face: 'j', ...both(.3, .5), sq: 1 + .055 * sin(q * 24), tilt: 4 * sin(q * 9), ht: 8 * sin(q * 9 + 1) }),
    huepf: q => { const s = abs(sin(q * 7.5)); return { face: 'j', lift: .85 * s, ...both(.95, .6 + 1.1 * s), ...ft(.34 + .14 * s, .1 * s), sq: .93 + .11 * s }; },
    tanz: q => { const b = beat, s = sin(b * Math.PI), u = abs(sin(b * TAU)); return { face: b % 8 > 6.5 ? 'w' : 'j', hyaw: s > .5 ? 1 : s < -.5 ? -1 : 0, x: .2 * s, tilt: 9 * s, ht: -10 * s, h: .72 + .07 * u, plx: -.95, ply: .85 + .85 * s, prx: .95, pry: .85 - .85 * s, fly: .26 * Math.max(0, s), fry: .26 * Math.max(0, -s), sq: .97 + .04 * u }; },
    trommel: q => { const p = (performance.now() - pulse) / 1000, z = cl((p - .05) / .22, 0, 1), up = z * z * (3 - 2 * z), b = .8 + .08 * sin(q * 6), hit = p < .3 ? (1 - p / .3) * Math.cos(p * 40) : 0, s = schlag, L = side > 0 ? b : b * up, R = side > 0 ? b * up : b; // ein Tipp, ein Schlag, mal links, mal rechts
      if (s === 'triangel' || s === 'kuhglocke') return { face: 'j', h: .74, tilt: 3, ht: 6 - 5 * hit, plx: -.36, ply: 1.02, prx: .98 - .2 * (1 - up), pry: .62 + .12 * up, af: 1, k: 34, pr: [[s + '_', 't', -.36, s === 'triangel' ? .5 : .56, 14 * hit, 1], ['stock', 'r', -92 + 30 * up]] };
      const top = { hihat: ['hihat', 0, .02, .6], becken: ['becken', 0, 0, .47], bass: ['pauke', 0, .22, 1] }[s] || ['trommelchen', 0, .28, 1];
      return { face: 'j', h: .72 - .03 * abs(hit), tilt: side > 0 ? 3 : -3, ht: (side > 0 ? -5 : 5) * (1 - up), plx: -.98, ply: .8 + .5 * L, prx: .98, pry: .8 + .5 * R, af: 1, k: 34, pr: [[top[0], 't', top[1], top[2] - .05 * hit, (s === 'becken' || s === 'hihat' ? 7 : 2) * hit, top[3]], ['stock', 'l', 108 - 140 * L], ['stock', 'r', -108 + 140 * R]] }; },
    floete: q => { const s = sin(beat * Math.PI); return { face: q % 1.4 < .7 ? 'b' : 'a', plx: -.2, ply: .72, prx: .2, pry: .3 + .06 * sin(q * 20), af: 1, tilt: 6 * s, ht: -4 * s, x: .08 * s, h: .74 + .04 * abs(s), pr: [['floete', 't', 0, .62, 90, .85]] }; },
    trompete: q => { const s = abs(sin(beat * Math.PI)); return { yaw: 2, hyaw: 2, leg: 'd', face: q % .8 < .4 ? 'm' : 'b', plx: .62, ply: 1.32, prx: .95, pry: 1.35 + .06 * sin(q * 22), af: 1, tilt: -7 - 5 * s, ht: -5, flx: -.24, frx: .26, pr: [['trompete', 't', 1.45, 1.56, -8, .6]] }; },
    ukulele: q => { const s = sin(beat * Math.PI), t = sin(q * 20); return { face: 'j', plx: -.3, ply: .5 + .16 * t, prx: .95, pry: .98, af: 1, ht: 9 * s, tilt: 4 * s, k: 26, pr: [['ukulele', 't', .2, .62, -20, .66]] }; },
    piano: q => { const s = sin(beat * Math.PI), t = sin(q * 22); return { face: 'j', plx: -.42 + .2 * s, ply: .42 + .13 * t, prx: .42 + .2 * s, pry: .42 - .13 * t, af: 1, ht: 8 * s, tilt: 3 * s, k: 26, pr: [['tasten', 't', 0, .14, 0, .92]] }; },
    reit: q => ({ ...sitz(q), leg: 'd', yaw: 1, hyaw: 1, face: 'j', ...(q % 1.5 < .8 ? both(.6, .42) : both(1, 1.65)), lift: .07 * abs(sin(q * 13)), tilt: 5 * sin(q * 7), ht: 5 * sin(q * 7 + 1), flx: -.45, frx: .5 }),
    koepf: q => { const b = (q % .62) / .62, y = 4 * b * (1 - b); return { hyaw: 0, face: q > 1.75 ? 'j' : 'a', ...both(.98, .85), h: .76 - .1 * (b < .12 || b > .9 ? 1 : 0), ht: 4 * sin(q * 5), k: 30, pr: [['ball', 'g', .06 * sin(q * 5), 3.9 + 1.2 * y, q * 200, .5]] }; },
    kippum: q => { const w = q < .45 ? 9 * sin(q * 24) : q < .8 ? 90 * Math.pow((q - .45) / .35, 2) : q < 1.9 ? 90 : 0; return { face: q < .45 ? 'o' : q < 1.9 ? 'x' : 'j', rot: w, lift: w > 60 ? .75 : 0, ...both(q > .8 && q < 1.9 ? .75 : .7, q < .8 ? .1 : .5), k: 30 }; },
    iss: q => { const n = Math.min(2, Math.floor(q / .42)), z = (q % .42) / .42; if (q < 1.26) return { face: z < .4 ? 'g' : 'm', ...both(.5, z < .4 ? 1.1 : .74), af: 1, ht: z < .4 ? -4 : 5 * sin(q * 30), k: 26, pr: [[food, 't', 0, z < .4 ? 1.22 : .88, 0, fs * [1, .72, .45][n]]] }; return { face: 'm', plx: -.75, ply: .3, prx: .18 + .2 * Math.cos(q * 10), pry: .5 + .2 * sin(q * 10), ht: 6 * sin(q * 5), sq: 1 + .02 * sin(q * 10) }; },
    zwick: q => { const s = abs(sin(q * 11)); return { face: q < 1.5 ? 'o' : 'x', lift: q < 1.5 ? .75 * s : 0, plx: -.45, ply: .15, prx: 1, pry: 1.4 + .2 * s, tilt: 8, ...ft(.4, .12 * s), k: 28, pr: q < 1.5 ? [['krebs', 'g', -1.15, .95, 60 + 12 * sin(q * 30), .62]] : [] }; },
    schreck: q => q < .3 ? { face: 'o', lift: sin(q / .3 * Math.PI), ...both(1, 1.65), ...ft(.5, .1), k: 34 } : q < 1.15 ? { face: 'o', lift: -3.9, ...both(.3, 1.6), clip: 1, k: 26 } : q < 1.9 ? { face: q > 1.6 && q < 1.7 ? 'b' : 'o', lift: -2.1, ...both(.8, 1.34), clip: 1, grip: 1, hyaw: q < 1.4 ? -1 : q < 1.65 ? 1 : 0, k: 16 } : { ...A.wink(q), clip: 1, k: 14 },
    zuhalt: q => q % 1.8 < 1.05 ? { ...da(q), face: 'b', hyaw: 0, ...both(.3, 1.72), hd: -.12, af: 1 } : { ...da(q), face: 'j', hyaw: 0, ...both(1.05, 1.5), af: 1, k: 24 },
    tada: q => ({ face: q % 1.4 < .9 ? 'j' : 'w', plx: -1.1, ply: 1.25 + .08 * sin(q * 9), prx: .62, pry: 1.92, ht: 6 * sin(q * 5), tilt: 3 * sin(q * 5), h: .75 + .04 * abs(sin(q * 5)), af: 1 }),
    quak: q => { const s = sin(q * 11); return { face: q % .55 < .28 ? 'j' : 'a', h: .58, tilt: 6 * s, rot: 7 * s, plx: -.86, ply: .62 + .24 * sin(q * 22), prx: .86, pry: .62 + .24 * sin(q * 22), flx: -.42, frx: .42, fly: .2 * Math.max(0, s), fry: .2 * Math.max(0, -s), hyaw: s > 0 ? 1 : -1 }; },
    purzel: q => ({ yaw: 2, hyaw: 2, leg: 'd', face: q < 1.15 ? 'b' : q < 1.8 ? 'x' : 'j', spin: q < 1.15 ? q / 1.15 * 720 : 0, ...(q < 1.15 ? { h: .5, plx: .45, ply: .2, prx: .5, pry: .1, flx: .25, fly: .28, frx: .4, fry: .28, hd: -.18, ht: 18 } : { plx: -.9, ply: .9, prx: .95, pry: .9, x: .12 * sin(q * 9), tilt: 7 * sin(q * 9) }) }),
    schweb: q => ({ yaw: 1, hyaw: 1, face: q % 2.4 < 1.7 ? 'j' : 'a', bubble: 1, lift: .9 + .3 * sin(q * 2.2), rot: 16 * sin(q * 1.6), plx: -.95, ply: .9 + .45 * sin(q * 2), prx: .95, pry: 1.05 + .45 * sin(q * 2 + 2), flx: -.42 + .14 * sin(q * 2.4), fly: .06, frx: .42 + .14 * sin(q * 2), fry: .2, k: 7 }),
    rutsch: q => q < .5 ? { yaw: 2, hyaw: 2, leg: 'd', face: 'o', flx: .5 * sin(q * 45), frx: -.5 * sin(q * 45), plx: -.9, ply: 1.3, prx: 1, pry: 1.4, tilt: -14, k: 34 } : q < .75 ? { face: 'o', leg: 'o', h: .95, ...ft(.6, .8), ...both(1, 1.6), k: 34 } : { face: q < 1.3 ? 'x' : 'j', leg: 'o', front: 1, h: .12, ...ft(.52, .1), ...(q < 1.3 ? both(.72, .3) : both(.32, .5)), sq: q < .85 ? .84 : 1 + .03 * sin(q * 20), ht: 6 * sin(q * 8), k: 30 },
    boden: q => ({ face: blink(q), leg: 'o', front: 1, h: .12, ...ft(.52, .1), ...both(.7, .3), hyaw: look(q) }),
    klopf: q => q < 1.1 ? { yaw: 2, hyaw: 2, leg: 'd', face: 'a', h: .62, tilt: 24, ht: 4, plx: .1, ply: .1, prx: .78, pry: -.12 + .4 * abs(sin(q * 14)), flx: -.3, frx: .2, k: 30 } : { yaw: 1, hyaw: 1, face: q < 1.9 ? 'a' : 'j', h: .7, tilt: 10, ht: 12, prx: 1.12, pry: 1.82, plx: -.75 },
    lies: q => ({ ...sitz(q), hyaw: 0, face: q % 2.2 > 1.9 ? 'j' : 'a', ...both(.92, .5), ht: 4 * sin(q * 3), hd: -.03, bf: 1, pr: [['buch', 't', 0, .52 + .02 * sin(q * 3), 0, .8]] }),
    sing: q => { const s = sin(beat * Math.PI); return { face: q % .7 < .42 ? 'g' : 'j', plx: -1.05, ply: 1.15 + .4 * s, prx: .42, pry: .72, x: .1 * s, tilt: 6 * s, ht: -6 * s, h: .75, pr: [['mikro', 't', .34, 1.06, 14, .95]] }; },
    flatter: q => { const s = sin(q * 17); return { face: 'j', lift: .8 + .25 * sin(q * 5), ...both(1.02, 1 + .75 * s), flx: -.24, frx: .24, fly: -.02, fry: .08, tilt: 5 * sin(q * 3), k: 28 }; },
    stern: q => { const s = cl(sin(q * 5.2), 0, 1); return { face: 'j', lift: .8 * s, ...both(1.05, .5 + 1.05 * s), ...ft(.36 + .34 * s, .2 * s), k: 26 }; },
    schlaf: q => ({ h: .14, ...ft(.4, -.62), ...both(.6, .06), front: 1, face: 'z', ht: 13 + 2 * sin(q * 1.5), hd: -.13, tilt: 3, sq: 1 + .028 * sin(q * 1.5), hyaw: 1 }),
    gaehn: q => ({ ...da(q), hyaw: 0, face: 'g', ...(q < 1 ? both(1, 1.6) : both(.8, .3)), ht: -4, sq: 1.03, k: 7 }),
    kratz: q => ({ ...da(q), hyaw: -1, face: 'a', prx: .72 + .06 * sin(q * 26), pry: 1.86, af: 1, ht: 9, k: 22 }),
    klatsch: q => ({ ...da(q), hyaw: 0, face: 'j', ...both(.14 + .34 * abs(sin(q * 13)), .98), af: 1, ht: 5 * sin(q * 6), k: 34 }),
    jubel: q => ({ ...A.huepf(q), ...both(.14 + .4 * abs(sin(q * 13)), 1.75), af: 1, k: 30 }),
    wackel: q => ({ face: q % 1.6 < 1 ? 'o' : 'j', plx: -1.05, ply: 1 + .4 * sin(q * 5), prx: 1.05, pry: 1 - .4 * sin(q * 5), tilt: 9 * sin(q * 5), ht: -7 * sin(q * 5), frx: .3, fry: .3 + .1 * sin(q * 7), flx: -.05 }),
    ballon: q => ({ face: 'j', plx: -.95, ply: .5 + .15 * sin(q * 3), prx: .5, pry: 2, flx: -.3 + .1 * sin(q * 3), frx: .3 + .12 * sin(q * 3 + 1), tilt: 4 * sin(q * 2), rot: 6 * sin(q * 2), k: 10, pr: [['ballon', 't', 1.0 + .08 * sin(q * 2), 3.75, 4 * sin(q * 2), .95]] }),
    rutsche: q => ({ ...sitz(q), leg: 'd', yaw: 1, hyaw: 1, face: 'j', ...both(1, 1.65), flx: -.1, frx: .55, fly: -.3, fry: -.3, tilt: -8 }),
    rede: q => ({ ...da(q), hyaw: 0, face: 'a', ...(q % 3.4 < 1.5 ? { plx: -.85, ply: .75, prx: .85, pry: .8 + .15 * sin(q * 5) } : both(.74, seated ? .1 : .3)), ht: 5 * sin(q * 2.3) }),
    guck: q => ({ lift: -1.78, ...both(.86, 1.06), face: blink(q), hyaw: look(q), ht: 4 * sin(q), grip: 1, k: 9 }),
    guckwink: q => ({ lift: -1.4, plx: -.86, ply: .68, prx: 1.28 + .16 * sin(q * 11), pry: 1.6, face: 'j', ht: 8, af: 1, grip: 2, k: 12 }),
    guckzu: q => q % 1.8 < 1 ? { lift: -1.7, ...both(.3, 1.72), hd: -.1, face: 'b', af: 1, k: 14 } : { lift: -1.4, ...both(1, 1.5), face: 'j', af: 1, k: 22 },
    guckklatsch: q => ({ lift: -1.1 + .15 * abs(sin(q * 7)), ...both(.14 + .34 * abs(sin(q * 13)), 1), face: 'j', ht: 6 * sin(q * 6), af: 1, k: 30 }),
    // Vorlesen hinter dem Buch: Pfoten an der Kante, mal zeigt eine auf die Seite, mal winkt sie mit
    vorles: q => { const w = q % 5.2, l = { lift: -1.66, ...both(.95, .92), face: 'a', hyaw: 0, ht: 5 * sin(q * 2.1), hd: .03 * sin(q * 4.2), grip: 1, k: 11 }; return w > 1.4 && w < 2.8 ? { ...l, prx: .8, pry: .74 + .05 * sin(q * 9), hyaw: w < 2.1 ? 1 : 0, ht: 8 } : w > 3.7 && w < 4.6 ? { ...l, prx: 1.24 + .12 * sin(q * 8), pry: 1.6, grip: 2, af: 1, ht: -5 } : l; },
    seite: q => ({ lift: -1.72, ...both(.86, 1), face: blink(q), hyaw: 0, ht: 62 + 5 * sin(q * 2.1), hd: -.12, grip: 1, k: 10 }),
    trag: q => q < .75 ? { face: q > .5 && q < .62 ? 'b' : 'a', tilt: -(schwung *= .9), ht: q < .6 ? 17 : 0, hd: -.1, ...both(.74, .16), h: .84, ...ft(.24, .02), k: 15 } : ({ face: q < 1.05 ? 'o' : 'j', tilt: -(schwung *= .9), ...both(1.02, 1.62 + .06 * sin(q * 9)), h: .84, flx: -.32 + .16 * sin(q * 9), frx: .32 + .16 * sin(q * 9), fly: .02 + .1 * sin(q * 9 + 1), fry: .02 - .1 * sin(q * 9 + 1), k: 22 }), // am Finger, strampelt
    // In der Küche: rühren, streuen, zeigen, probieren
    ruehr: q => { const w = q * 7, x = .16 + .2 * Math.cos(w), y = .74 + .07 * sin(w); return { face: q % 3 > 2.4 ? 'b' : 'j', hyaw: q % 4 < 2.6 ? 0 : 1, plx: -.5, ply: .34, prx: x + .16, pry: y + .14, af: 1, ht: 5 * sin(q * 3.5), tilt: 2 * sin(q * 3.5), k: 26, pr: [['loeffel_', 't', x, y, -14 + 16 * Math.cos(w), .9], ['schuessel', 't', 0, .3, 0, 1]] }; },
    streu: q => ({ face: 'j', hyaw: 1, plx: -.75, ply: .3, prx: 1, pry: 1.22 + .13 * sin(q * 22), af: 1, ht: 6, tilt: 3, k: 34, pr: [['streuer', 'r', 152 + 10 * sin(q * 22)]] }),
    zeig: q => ({ face: q % 1.4 < 1 ? 'j' : 'a', hyaw: 1, plx: -.5, ply: .4, prx: 1.12 + .06 * sin(q * 9), pry: 1.02 + .05 * sin(q * 9), af: 1, ht: 5 + 3 * sin(q * 5), tilt: 5, k: 24 }),
    probier: q => { const z = q % 1.3 < .5; return { face: z ? 'g' : 'm', hyaw: 0, plx: -.3, ply: .5 + .05 * sin(q * 9), prx: z ? .42 : .7, pry: z ? 1.18 : .8, af: 1, ht: z ? -4 : 5 * sin(q * 12), k: 22, pr: [['loeffel_', 't', z ? .34 : .74, z ? 1.12 : .95, z ? -58 : -12, .9]] }; },
    weg: () => ({ lift: -4.6, ...both(.6, 1.3), face: 'a', k: 13 })
  };
  let food = 'apfel', fs = .5; const EAT = { apfel: .62, keks: .72, donut: .68, burger: .62, torte: .48 };

  /* ---------- Zeichnen ---------- */
  let U = 21, W = 132, H = 180, OX = 66, OY = 128, D = DPR, Z = 1, U1 = 21; // Punkte je Einheit; Fußpunkt auf der Leinwand; Vergrößerung am Buch
  const S = { ...BASE }; let pose = {}, bits = [], hat = null, soot = 0, blot = null, land = 0, flip = 1;
  function fit(z = Z) { Z = z; U1 = cl(Math.min(innerWidth, innerHeight * 1.2) * .19, 66, 84) / 3.6; U = U1 * Z; D = Math.min(2.6, devicePixelRatio || 1); W = Math.ceil(U * 6.4); H = Math.ceil(U * 8.6); OX = W / 2; OY = Math.round(U * 6.4); cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.cssText = `width:${W}px;height:${H}px;left:${-OX}px;top:${-OY}px`; }
  function ik(x0, y0, x1, y1, a, b, bend) { let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || .001; const m = (a + b) * .995; if (d > m) { dx *= m / d; dy *= m / d; d = m; } d = Math.max(d, abs(a - b) + .02); const g = Math.atan2(dy, dx), k = Math.acos(cl((a * a + d * d - b * b) / (2 * a * d), -1, 1)) * bend; return [x0 + Math.cos(g + k) * a, y0 + sin(g + k) * a, x0 + dx, y0 + dy]; }
  const list = [], put = (q, x, y, a = 0, s = 1, m = 1) => list.push([q, x, y, a, s, m]);
  // Weicher Teddyarm: der Ellenbogen zeigt nach außen unten und wandert ohne Sprung, die Glieder werden kürzer statt zu knicken
  const weich = (x0, y0, x1, y1, ex, ey) => { let dx = x1 - x0, dy = y1 - y0, d = Math.hypot(dx, dy) || .001; if (d > 1.04) { dx *= 1.04 / d; dy *= 1.04 / d; d = 1.04; } const nx = -dy / d, ny = dx / d, w = cl((nx * ex + ny * ey) * 1.7, -1, 1), h = Math.min(Math.sqrt(Math.max(0, .27 - d * d / 4)), .05 + .27 * d) * w; return [x0 + dx * .48 + nx * h, y0 + dy * .48 + ny * h, x0 + dx, y0 + dy]; };
  const armteil = (k, x0, y0, x1, y1) => { const d = Math.hypot(x1 - x0, y1 - y0) / LIMB[k][0]; limb(k + (d > .81 ? '' : d > .46 ? 1 : 2), x0, y0, x1, y1); };
  const limb = (k, x0, y0, x1, y1) => { const a = Math.atan2(x1 - x0, y0 - y1), i = Math.round(a / TAU * NA); put(limbs[k][(i % NA + NA) % NA], (x0 + x1) / 2, (y0 + y1) / 2, a - i / NA * TAU); };
  function draw(now) {
    const P = pose, yaw = P.yaw || 0, hr = abs(dreh), hy = P.hyaw === 3 ? 3 : (hr < 7 ? 0 : hr < 21 ? 4 : hr < 39 ? 1 : 2) * (dreh < 0 ? -1 : 1), co = Math.cos(YAW[yaw] * RAD) * (yaw === 3 ? -1 : 1), t = -S.tilt * RAD, ct = Math.cos(t), st = sin(t), R = (x, y) => [S.x + x * ct - y * st, S.h + x * st + y * ct]; list.length = 0;
    const leg = s => { const a = R(s * .33 * co, 0), k = ik(a[0], a[1], s < 0 ? S.flx : S.frx, (s < 0 ? S.fly : S.fry) + .2, .3, .32, yaw === 2 ? 1 : s); if (P.leg === 'o' && P.front) limb('th', a[0], a[1] + .1, k[2], k[3]); else { limb('th', a[0], a[1], k[0], k[1]); limb('sh', k[0], k[1], k[2], k[3]); } put(feet[P.leg || 's'], k[2] + (P.leg === 'd' ? .12 : 0), k[3] - .03); };
    const hand = {}; for (const s of [-1, 1]) { const a = R(s * .6 * co, 1), b = R(s < 0 ? S.plx : S.prx, s < 0 ? S.ply : S.pry); hand[s] = [a, weich(a[0], a[1], b[0], b[1], yaw === 2 ? -.8 : s * .8, -.6)]; }
    const arm = s => { const [a, k] = hand[s]; armteil('ua', a[0], a[1], k[0], k[1]); armteil('fa', k[0], k[1], k[2], k[3]); }, arms = () => { arm(-1); arm(1); }, legs = () => { leg(-1); leg(1); }, pr = P.pr || [];
    const things = held => { for (const [n, m, x, y, g, s] of pr) { const h = m === 'l' || m === 'r'; if (h !== held) continue; if (h) { const k = hand[m === 'l' ? -1 : 1][1], w = -x * RAD; put(prop(n), k[2] - sin(w) * .3, k[3] + Math.cos(w) * .3, w); } else { const z = m === 't' ? R(x, y) : [x, y]; put(prop(n), z[0], z[1], (m === 't' ? t : 0) - g * RAD, s); } } };
    const n = R(0, 1.2), ha = t - S.ht * RAD, HX = n[0] - sin(ha) * (.7 + S.hd), HY = n[1] + Math.cos(ha) * (.7 + S.hd), tr = R(0, .56), head = () => { put(heads[abs(hy)][Math.max(0, FACES.indexOf(P.face || 'a'))], HX, HY, ha, 1, hy < 0 ? -1 : 1); if (hat) put(prop(hat.k), HX - sin(ha) * hat.o, HY + Math.cos(ha) * hat.o, ha + hat.r, hat.s); };
    if (yaw === 3) { arms(); legs(); put(bodies[3], ...tr, t); head(); }
    else if (yaw === 2) { if (!P.af) arm(1); leg(1); put(bodies[2], ...tr, t); leg(-1); head(); things(false); if (P.af) arm(1); arm(-1); }
    else { if (!P.front) legs(); put(bodies[yaw], ...tr, t); if (P.front) legs(); if (P.bf) { things(false); arms(); head(); } else { if (!P.af) arms(); head(); things(false); things(true); if (P.af) arms(); } }
    // Leinwand: Fußpunkt unten, y nach oben gerechnet
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); const u = U * D, ox = OX * D, oy = OY * D, clip = P.clip || at && at.clip && base === at.b;
    const sq = S.sq * (1 - land * .2), sw = 1 / Math.sqrt(sq), pv = P.spin ? 1.1 : P.bubble ? 1.6 : 0; // Purzeln dreht um den Bauch
    const frameIt = () => { c.translate(ox, oy); if (base) c.rotate(base * RAD); }, inner = () => { c.translate(0, -(S.lift + pv) * u); c.rotate((S.rot + (P.spin || 0)) * RAD * flip); c.translate(0, pv * u); c.scale(flip * sw * u / PX, sq * u / PX); };
    const paint = l => { for (const o of ['o', 'c']) for (const [q, x, y, a, s, m] of l) { c.save(); c.translate(x * PX, -y * PX); if (a) c.rotate(-a); if (s !== 1 || m !== 1) c.scale(s * m, s); c.drawImage(q.s[o], q.sx, q.sy, q.sw, q.sh, -q.w * PX / 2, -q.h * PX / 2, q.w * PX, q.h * PX); c.restore(); } };
    c.save(); frameIt(); if (clip) { c.beginPath(); c.rect(-3 * W * D, -3 * H * D, 6 * W * D, 3 * H * D); c.clip(); } inner(); paint(list);
    const blob = (x, y, r, col, a) => { c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.ellipse(x * PX, -y * PX, r * PX, r * .78 * PX, .3, 0, TAU); c.fill(); c.globalAlpha = 1; };
    if (soot > now) { const a = Math.min(1, (soot - now) / 900) * .5; for (const [x, y, r] of [[-.45, .1, .2], [-.3, .3, .13], [.5, -.18, .18], [.15, .52, .16], [.02, -.3, .1]]) blob(HX + x, HY + y, r, '#3a333d', a); }
    if (blot && blot.t > now) { const a = Math.min(1, (blot.t - now) / 1500) * .85, [bx, by] = tr; for (const [x, y, r] of [[.1, .02, .32], [-.2, .2, .15], [.36, -.2, .12], [.42, .16, .08], [-.12, -.3, .09]]) blob(bx + x, by + y, r, blot.c, a); blob(HX + .42, HY - .1, .12, blot.c, a); }
    if (pr[0] && pr[0][0] === 'ballon') { const b = pr[0], q = R(b[2], b[3] - .9), k = hand[1][1]; c.strokeStyle = INK; c.lineWidth = .05 * PX; c.beginPath(); c.moveTo(q[0] * PX, -q[1] * PX); c.quadraticCurveTo((q[0] + .12) * PX, -(q[1] + k[3]) / 2 * PX, k[2] * PX, -k[3] * PX); c.stroke(); }
    if (P.bubble || helmet) { c.fillStyle = 'rgba(190,232,255,.26)'; c.strokeStyle = '#fff'; c.lineWidth = .09 * PX; c.beginPath(); c.arc(HX * PX, -(HY + .06) * PX, 1.13 * PX, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(42,33,48,.35)'; c.lineWidth = .03 * PX; c.beginPath(); c.arc(HX * PX, -(HY + .06) * PX, 1.19 * PX, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineCap = 'round'; c.lineWidth = .12 * PX; c.beginPath(); c.arc(HX * PX, -(HY + .06) * PX, .92 * PX, 3.5, 4.25); c.stroke(); }
    c.restore();
    if (P.grip && S.lift > -2.6) { list.length = 0; for (const s of P.grip === 2 ? [-1] : [-1, 1]) { const k = hand[s][1]; put(feet.p, k[2], cl(k[3], -S.lift - .3, -S.lift + .02), 0); } c.save(); frameIt(); inner(); paint(list); c.restore(); } // Pfoten greifen vorn über die Kante
    for (const b of bits) { // Krümel, Noten, Schnarch-Z und Rauch
      c.save(); c.globalAlpha = Math.min(1, (b.e - b.t) * 3); c.translate(ox + b.x * u, oy - b.y * u); c.rotate(b.r); const s = b.s * u; c.fillStyle = b.c; c.strokeStyle = INK; c.lineWidth = .05 * u; c.lineJoin = 'round';
      if (b.k === 'z') { c.font = `700 ${s * 1.7}px Fredoka,sans-serif`; c.lineWidth = .16 * u; c.strokeStyle = CREME; c.strokeText('z', 0, 0); c.fillText('z', 0, 0); }
      else if (b.k === 'note') { const n = () => { c.beginPath(); c.ellipse(-s * .3, s * .6, s * .42, s * .32, -.4, 0, TAU); c.moveTo(s * .05, s * .5); c.lineTo(s * .05, -s * .8); c.lineTo(s * .55, -s * .45); c.stroke(); }; c.strokeStyle = CREME; c.lineWidth = s * .65; n(); c.strokeStyle = b.c; c.lineWidth = s * .28; n(); c.beginPath(); c.ellipse(-s * .3, s * .6, s * .42, s * .32, -.4, 0, TAU); c.fill(); }
      else if (b.k === 'stern') { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? s * .48 : s, w = i * Math.PI / 5; c[i ? 'lineTo' : 'moveTo'](sin(w) * q, -Math.cos(w) * q); } c.closePath(); c.fill(); c.stroke(); }
      else { c.beginPath(); c.arc(0, 0, s * (b.k === 'rauch' ? 1 + b.t * 1.6 : 1), 0, TAU); c.fill(); } c.restore(); }
  }
  const bit = (k, x, y, vx, vy, g, e, s, col) => { if (!X.calm && bits.length < 26) bits.push({ k, x: x * flip, y, vx: vx * flip, vy, g, e, s, c: col, t: 0, r: k === 'z' ? -.15 : rnd(-.4, .4), w: k === 'krumen' || k === 'stern' ? rnd(-4, 4) : 0 }); };
  const burst = (k, n, y, col) => { for (let i = 0; i < n; i++) bit(k, rnd(-.5, .5), y, rnd(-2.4, 2.4), rnd(1.5, 4), -9, rnd(.5, .95), k === 'stern' ? rnd(.18, .28) : rnd(.06, .12), Array.isArray(col) ? pick(col) : col); };

  /* ---------- Ablauf: eine Liste von Schritten, die neueste gewinnt ---------- */
  let on = false, raf = 0, home = null, steps = [], cur = null, at = null, px = 0, py = 0, base = 0, then = 0, tick = 0, lastTouch = 0, lastReact = -1e9, taps = [], ov = null, hide = false, leaving = false, helmet = false, scrollT = 0, dance = false, beatT = 0, beatI = -1, ridden = '', davor = false, asleep = false, bitT = 0, cost = 0;
  const vis = e => e && e.isConnected && !e.hidden && e.getClientRects().length > 0, talking = () => performance.now() < talkEnd, inBook = () => !!ov && ov.id === 'abc', kachel = k => document.querySelector(`#stickers button[data-k="${k}"]`);
  const pos = a => { if (a.f) return a.f(); if (!a.el.isConnected) { const q = kachel(a.el.dataset.k); if (!q) return [px, py]; a.el = q; } const r = a.el.getBoundingClientRect(), m = U * 1.1; return [cl(r.left + r.width * a.fx, m, innerWidth - m), r.top + 2 + (a.dy || 0)]; };
  const run = (...s) => { steps = s; cur = null; }, go = (to, D, o) => ({ k: 'go', to, D, ...o }), act = (n, d, o) => ({ k: 'do', n, d, ...o }), call = f => ({ k: 'f', f }), S0 = { s: 0 }; // s: 0 = im Stehen
  const far = to => { const p = pos(to); return Math.hypot(p[0] - px, p[1] - py); }, quickly = to => cl(far(to) / 900, .28, .7), nowhere = () => ({ f: () => [innerWidth / 2, -500] });
  const quiet = () => performance.now() - lastReact > 2600 && !dance && !ov && !talking() && !(window.speechSynthesis && speechSynthesis.speaking);
  const giggle = () => { if (performance.now() - lastReact > 1500 && !ov && !dance && !talking()) [880, 1040, 930, 1170].forEach((f, i) => X.tone(f, f * 1.18, .07, .045, 'sine', i * .085)); }, plop = () => { if (quiet() && Math.random() < .4) X.tone(330, 190, .08, .04, 'sine'); }, squeak = () => { if (quiet()) X.tone(700, 1300, .1, .035, 'triangle'); };
  function next(now) {
    cur = steps.shift() || null; if (!cur) { think(now); cur = steps.shift() || null; } if (!cur) return; cur.t0 = now;
    if (cur.k === 'f') { const me = cur; me.f(); if (cur === me) cur = null; return; }
    if (cur.k === 'go') { cur.x0 = px; cur.y0 = py; const p = pos(cur.to); if (abs(p[0] - px) > 6) flip = p[0] > px ? 1 : -1; cur.D = X.calm ? .01 : cur.D || quickly(cur.to); cur.A = X.calm || cur.n || cur.soft || cur.arc !== undefined || hide ? 0 : .17; cur.up = cur.arc === undefined ? U * 1.2 + far(cur.to) * .16 : cur.arc; seated = false; }
    if (cur.k === 'geh') { flip = cur.fx > at.fx ? 1 : -1; seated = false; }
    if (cur.k === 'do') { if (cur.n === 'sitz') sinn = Math.floor(Math.random() * 6); if (/^(sitz|schlaf|lies|puppe|erwach)$/.test(cur.n)) seated = true; if (cur.s === 0) seated = false; if (cur.on) cur.on(); }
  }
  function glied(P, name, dt, now, tk) { const k = X.calm ? 1 : 1 - Math.exp(-(P.k || 17) * dt); for (const n of NUM) { const T = P[n] === undefined ? BASE[n] : P[n], z = ZAEH[n]; if (!z || X.calm) { S[n] += (T - S[n]) * k; continue; } const w = (P.k || 17) * 1.15, m = Math.ceil(dt * w / .3), h = dt / m; let v = V[n] || 0; for (let i = 0; i < m; i++) { v += ((T - S[n]) * w * w - 2 * z * w * v) * h; S[n] += v * h; } V[n] = v; } // federt nach, wie Stoff und Watte
    if ((name === 'sitz' || name === 'steh') && now - blickT < 1500 && !tk) { const d = (blickX - px) * flip; P.hyaw = abs(d) < U * 1.3 ? 0 : (abs(d) > U * 4 ? 2 : 1) * Math.sign(d); } // schaut dorthin, wo ein Finger tippt
    { const T = P.hyaw === 3 ? dreh : YAW[abs(P.hyaw || 0)] * Math.sign(P.hyaw || 0), d = T - dreh; dreh += d * (X.calm ? 1 : 1 - Math.exp(-13 * dt)); if (abs(d) > 24 && P.face === 'a' && !tk && name !== 'puppe') P.face = 'b'; } // blinzelt beim Umschauen
    land = Math.max(0, land - dt * 7); }
  function frame(now) {
    if (!on) return; raf = requestAnimationFrame(frame); const dt = cl((now - then) / 1000, .001, .05), c0 = performance.now(); then = now; if (!ready) return;
    if (now - tick > 120 && !(grab && grab.hoch)) { tick = now; check(now); if (!on) return; }
    rhythm(now); if (inBook() && ov.spot && !hide && flying() && !(cur && cur.n === 'weg')) { const p = [px, py]; if (at) at = { ...at, f: () => p }; run(act('weg', .26, { end: gone })); } // Buch geht zu: erst abtauchen
    for (let n = 0; on && !cur && n < 6; n++) next(now); if (!cur || !on) return;
    let q = (now - cur.t0) / 1000, name = 'steh'; if (cur.A) q -= cur.A;
    if (cur.k === 'go' && q < 0) { name = 'duck'; q = 0; }
    else if (cur.k === 'go') { const me = cur, u = Math.min(1, q / cur.D), p = pos(cur.to), e = cur.lin ? u : u * u * (3 - 2 * u) * .4 + u * .6; px = cur.x0 + (p[0] - cur.x0) * e; py = cur.y0 + (p[1] - cur.y0) * e - cur.up * 4 * u * (1 - u); name = cur.n || (u > .55 && p[1] - cur.y0 > 160 ? 'fall' : 'sprung'); if (u >= 1) { at = cur.to; if (!cur.soft) { land = 1; plop(); } if (cur.end) cur.end(); if (cur === me) cur = null; } }
    else { const me = cur; if (cur.k === 'geh') { const w = pos(at) && at.el.getBoundingClientRect().width || 1, d = cur.fx - at.fx, v = (cur.v || 46) * dt / w; name = cur.v ? 'renn' : 'geh'; if (abs(d) <= v || X.calm) { at.fx = cur.fx; cur = null; } else at.fx += Math.sign(d) * v; }
      else { name = cur.n; if (q > cur.d) { if (cur.end) cur.end(); if (cur === me) cur = null; } }
      if (!on) return; if (at) { const p = pos(at); if (abs(p[1] - py) > 3 && !at.f && !ov) scrollT = now; px = p[0]; py = p[1]; } }
    const tk = now < talkEnd, idle = IDLE.has(name); if (tk && idle && name !== 'schlaf') name = 'rede'; if (tk && (name === 'guck' || name === 'guckzu' || name === 'guckwink')) name = 'vorles';
    if (now - scrollT < 260 && !leaving && idle && at && !at.f) name = 'klammer'; // beim Scrollen hält er sich fest
    if (X.calm) q = q > 1.4 && name === 'schreck' ? 2.4 : .3; let P = name === 'klammer' ? { ...sitz(q), hyaw: 0, face: 'o', ...both(.62, -.05), k: 24, sq: .94 } : A[name](q);
    if (tk && (!P.pr || ov && ov.koch)) { const m = Math.floor(now / 105), z = (m * 7919 + (m >> 2) * 31) % 7; P = { ...P, hyaw: 0, face: 'autuatu'[z] }; } if (abs(base) === 62 && P.lift > -3) P = { ...P, lift: P.lift + .7, ht: (P.ht || 0) - 16, grip: 0 }; pose = P; // Mund auf und zu, etwa neunmal je Sekunde
    glied(P, name, dt, now, tk);
    emit(name, q, dt); if (bits.length) bits = bits.filter(b => { b.t += dt; b.vy += b.g * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.w * dt; return b.t < b.e; }); if (hat && hat.t < now) { hat = null; burst('stern', 2, 3, YEL); }
    body.style.transform = `translate3d(${px.toFixed(1)}px,${py.toFixed(1)}px,0)`; const koch = !!(ov && ov.koch), off = koch || hide || py < -H || py > innerHeight + H; body.style.visibility = off ? 'hidden' : ''; if (!off || koch) draw(now); // in der Küche malt ihn das Kochspiel an seinen Platz
    // Antippbar sind nur Bauch und Kopf und nur, wenn er in Ruhe ist
    const t = !!(!off && cur && cur.k === 'do' && !base && !leaving && (grab || (IDLE.has(cur.n) || cur.n === 'huepf') && !davor) && (grab || now - lastReact > 700) && (!ov || ov.sit)); if (t !== hit.an) { hit.an = t; hit.classList.toggle('an', t); } if (t) { const y = (seated ? .3 : .9) * U; if (hit.y !== y) { hit.y = y; hit.style.cssText = `width:${U * 1.7}px;height:${U * 2.3}px;left:${-U * .85}px;top:${-y - U * 2.3}px`; } }
    cost += (performance.now() - c0 - cost) * .05;
  }
  function emit(n, q, dt) { bitT -= dt; if (bitT > 0) return; const r = (w, ...a) => { bit(...a); bitT = w; };
    if (n === 'schlaf') r(.95, 'z', .8, 2.6, .35, .75, 0, 2, rnd(.24, .38), '#5b4a8a'); else if (n === 'floete' || n === 'trompete' || n === 'piano' || n === 'ukulele' || n === 'sing') r(.32, 'note', n === 'trompete' ? 2 : rnd(.9, 1.3), 2.5, rnd(.2, .7), rnd(1, 1.6), 0, 1.1, .26, pick([RED, BLU, GRN, '#8a55cc']));
    else if (n === 'iss' && q < 1.3) r(.09, 'krumen', rnd(-.2, .2), 2.2, rnd(-1.6, 1.6), rnd(.5, 2), -9, .6, rnd(.06, .1), '#e8b45a'); else if ((n === 'kippum' && q > .8 || n === 'purzel' && q > 1.15 || n === 'rutsch' && q > .8) && q < 1.9) r(.22, 'stern', rnd(-.9, .9) + (n === 'kippum' ? 1.6 : 0), n === 'kippum' ? 1.8 : 3.4, rnd(-.6, .6), 1, 0, .7, .2, YEL);
    else if (n === 'reit' && /lok|rakete/.test(ridden)) r(.1, 'rauch', rnd(-.6, .6), rnd(1.4, 2.8), rnd(-.7, .7), 1.3, 0, .7, .24, 'rgba(120,112,128,.6)'); }
  // Takt: Punkte des Aufnahmestudios oder Wörter beim Karaoke geben den Schlag vor
  function rhythm(now) { let i = -1; if (dance) { const d = $('dots') && $('dots').querySelector('.now'); i = ov && ov.id === 'sing' ? ov.el.querySelectorAll('i.on').length : d ? [...d.parentNode.children].indexOf(d) : -1; } if (i >= 0 && i !== beatI) { if (beatI >= 0 && now - beatT > 180 && now - beatT < 1100) per += ((now - beatT) / 1000 - per) * .4; beatT = now; beatI = i; } beat += Math.min(.05, (now - (rhythm.l || now)) / 1000) / per; rhythm.l = now; }

  /* ---------- Wohin? ---------- */
  const IDLE = new Set(['steh', 'sitz', 'schlaf', 'wink', 'kratz', 'gaehn', 'tanz', 'zuhalt', 'klatsch', 'lach', 'puppe', 'erwach']);
  const cross = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1], rc = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; }, boxAt = (x, y) => [x - U * .95, y - U * 3.3, x + U * .95, y - 4];
  function perch(near, not) { // freie Kachelkanten im Bild; nie vor Tontasten, Studio, Instrumenten und Schließen-Knöpfen
    const no = [...document.querySelectorAll('#keys,#loop,#back2,#back,#kit [data-k]')].map(rc), panel = ov && vis(ov.el) ? rc(ov.el) : null, out = []; if (panel) no.push(panel);
    for (const b of document.querySelectorAll('#stickers button[data-k]')) { const r = b.getBoundingClientRect(); if (r.top < U * 3.6 || r.top > innerHeight - U * 1.5) continue; for (const fx of [.14, .86, .5]) { const x = r.left + r.width * fx, y = r.top + 2; if (x < U || x > innerWidth - U || no.some(n => cross(boxAt(x, y), n))) continue; const d = Math.hypot(x - px, y - py); if (not && d < 24) continue; out.push({ el: b, fx, d: d * (near ? 1 : .3) + (fx === .5 ? 70 : 0) + (b.disabled ? -40 : 0) + rnd(0, 170) }); } }
    out.sort((a, b) => a.d - b.d); return out[0] || null; }
  const ground = to => !X.calm && pos(to)[1] - py < -U * 2.2 && far(to) < 420 && Math.random() < .55 ? [go({ el: to.el, fx: to.fx, dy: U * 2.75 }, .42, { n: 'sprung', soft: 1 }), act('haeng', .5), go({ el: to.el, fx: to.fx }, .5, { n: 'zieh', arc: 0, soft: 1 })] : [go(to)];
  function think(now) { // eigene Einfälle, wenn gerade nichts zu tun ist
    if (leaving) return; if (ov && !ov.free) return inBook() ? bookThink() : ov.koch ? run(act('steh', rnd(1.5, 3), S0), act(pick(['steh', 'ruehr', 'ruehr', 'wink', 'kratz']), rnd(1.6, 3), S0)) : peekThink(); if (dance) return run(act(Math.random() < .8 ? 'tanz' : 'klatsch', rnd(2, 4), S0));
    if (!at || at.f && !at.panel || !at.el) return comeIn(); if (ov && ov.free && !at.panel && ov.sitz !== false) return sitOn();
    if (talking()) return run(act('sitz', 1)); const still = now - lastTouch; if (still > 45000 && !ov) { const s = asleep; asleep = true; return run(...(s ? [] : [act('gaehn', 1.6)]), act('schlaf', 1e4)); } asleep = false;
    const y = pos(at)[1]; if (y < U * 2.4 || y > innerHeight) return comeIn();
    if (ov) return run(act('sitz', rnd(3, 6)), ...pick([[act('wink', 1.6)], [act('klatsch', 1.6)], [act('kratz', 1.4)], [act('zuhalt', 3.6)], [setHat('party'), act('lach', 1.5)], [setHat('party'), act('tada', 1.8, S0)]]));
    if (X.calm) return run(act(pick(['sitz', 'steh', 'wink', 'zuhalt']), rnd(4, 7), S0));
    const z = Math.random(), P = perch(true, true), sit = act('sitz', rnd(3, 6.5)); if (++spiel % 5 === 1) return run(act('puppe', rnd(2.6, 5)), act('erwach', 3), act('huepf', .84, S0), sit); // spielt Kuscheltier
    if (inKit(at.el) && P) return run(...ground(P), sit);
    if (z < .34 && P) return run(act('steh', .3, S0), ...ground(P), sit);
    if (z < .56) return run(act('steh', .3, S0), { k: 'geh', fx: at.fx < .5 ? .86 : .14 }, act('steh', rnd(.6, 1.4), S0), sit);
    if (z < .6) return run(act('steh', .2, S0), act('purzel', 2.4, S0), sit);
    run(...pick([[act('wink', 1.8)], [act('kratz', 1.4)], [act('gaehn', 1.6)], [act('zuhalt', 3.6)], [act('tanz', 3, S0)], [act('klatsch', 1.3)], [act('lach', 1.1, { on: squeak })]]), sit); }
  const inKit = e => !!(e && e.closest && e.closest('#kit')), HATS = { helm: [1.3, .92, 0], huetchen: [1.05, 1.3, .08], party: [1.05, 1.24, -.14], eimer: [1.05, 1.02, -.12], muetze: [1.2, 1.42, .06] }, wear = k => { const [s, o, r] = HATS[k]; hat = { k, s, o, r, t: performance.now() + 7000 }; }, setHat = k => call(() => wear(k));
  // Neu ins Bild: von oben fallen lassen (auch mal am Ballon) oder von unten hochklettern
  function comeIn() { const P = perch(false), low = py > innerHeight * .8 && !hide; base = 0; if (!P) { hide = true; at = nowhere(); return run(act('steh', .5)); } const p = pos(P); hide = false; if (X.calm) { at = P; return run(act('sitz', 5)); } px = cl(p[0] + rnd(-60, 60), U, innerWidth - U); py = low ? innerHeight + U * 3 : -U * 1.2;
    if (!low && Math.random() < .4) { px = p[0]; return run(go(P, 2, { n: 'ballon', arc: 0, lin: 1 }), act('sitz', 3)); } run(go(P, low ? .6 : .65, { arc: low ? U * 2 : 0, n: low ? 'sprung' : 'fall' }), act('lach', .7, S0), act('sitz', 4)); }

  /* ---------- Mitmachen beim Antippen ---------- */
  const DO = {}; for (const [n, d, ks] of [['trommel', 1.3, 'hihat trommel bass becken triangel kuhglocke'], ['floete', 1.8, 'floete'], ['trompete', 1.8, 'trompete'], ['piano', 1.8, 'piano'], ['ukulele', 1.8, 'ukulele'], ['reit', 1.7, 'lok auto waggon bagger kipper mondauto boot rakete ufo'], ['koepf', 2.2, 'ball kokos'], ['kippum', 2.5, 'kegel'], ['iss', 2.4, 'apfel keks donut burger torte'], ['zwick', 2.1, 'krebs'], ['schreck', 3.4, 'trex dino'], ['tada', 2, 'eimer helm huetchen'], ['quak', 2.1, 'ente'], ['purzel', 2.5, 'wuerfel zahlen kochen'], ['schweb', 3.2, 'planet mondstein astronaut satellit alien'], ['rutsch', 2.3, 'murmel'], ['klopf', 2.4, 'haus'], ['lies', 3.6, 'buch'], ['sing', 2.2, 'stimme mikro'], ['flatter', 1.9, 'vogel'], ['stern', 1.8, 'seestern'], ['lach', 1.6, 'spray stift radierer']]) for (const k of ks.split(' ')) DO[k] = [n, d];
  function react(key, e) {
    if (!on || !ready || leaving || typeof key !== 'string' || grab && grab.hoch) return; const k = key.replace(/\d+$/, ''), now = performance.now(); if (k === 'teddy') return; lastTouch = lastReact = pulse = now; side = -side; asleep = false;
    if (ov && !ov.free) return; const tile = k === 'mikro' && kachel('stimme') || kachel(k) || (e && e.isConnected && e.dataset ? e : null), [n, d] = DO[k] || ['huepf', 1.3], kit = inKit(tile); if (!tile) return; if (n === 'trommel') schlag = k; taps = taps.filter(t => now - t < 2500); if (kit) { taps.push(now); if (!dance) per = .42; }
    if (EAT[k]) { food = k; fs = EAT[k]; } const extra = () => { const t = performance.now(); if (k === 'spray' || k === 'stift') { blot = { c: pick([RED, BLU, GRN, '#ff7f27', '#ff7da8']), t: t + 5200 }; burst('krumen', 6, 1.6, blot.c); } if (k === 'radierer') blot = null; if (k === 'lok' || k === 'rakete') soot = t + 4800; if (n === 'tada') wear(k); if (n === 'reit') ridden = k; };
    if (ov && ov.id === 'sing' && at && at.panel) { if (!cur || cur.k !== 'go') { if (cur && cur.n === n) steps = [], cur.d = (now - cur.t0) / 1000 + 1.2; else run(act(kit ? n : 'huepf', 1.2, S0)); } return; } // beim Karaoke bleibt er auf der Tafel und spielt von dort mit
    let to = { el: tile, fx: .5 }; const me = act(n, d, { s: 0, on: extra }), tail = [act('sitz', rnd(2, 4))];
    if (kit && taps.length > 2) { const r = rc(tile), top = $('kit').getBoundingClientRect().top + 30, q = [...document.querySelectorAll('#kit [data-k]')].filter(b => rc(b)[1] < top).sort((a, b) => abs(rc(a)[0] - r[0]) - abs(rc(b)[0] - r[0]))[0]; if (q && rc(q)[1] > U * 3) to = { el: q, fx: .5 }; } // wer viel spielt, braucht freie Instrumente: dann oben auf der Kante
    if (n === 'reit') to = { el: tile, fx: .5, f: () => { const p = tile.querySelector('.pic'), i = [...p.children].find(z => z.matches('img,.turn') && z.style.visibility !== 'hidden') || p, a = rc(i), o = rc(p); return [cl((a[0] + a[2]) / 2, o[0] - 30, o[2] + 30), cl(a[1], o[1] - 60, o[1] + 24) + 14]; } }; // sitzt auf dem Bild und fährt mit
    const p = pos(to), seen = p[1] > U * 2 && p[1] < innerHeight + 4, same = !hide && !!at && py > -U && at.el === to.el && !at.f === !to.f && !at.dy && (!cur || cur.k === 'do');
    if (same && cur && cur.n === n && /trommel|floete|trompete|piano|ukulele/.test(n)) { cur.d = (now - cur.t0) / 1000 + d; return; } // schnelles Spielen: einfach weiter
    if (cur && cur.k === 'go' && cur.to.el === to.el && steps[0] && steps[0].n === n) return; // schon unterwegs dorthin
    const after = n === 'reit' ? [go({ el: tile, fx: .5 }, .3), ...tail] : tail; if (hide || py < -U || py > innerHeight + U * 3) { if (!seen) return; hide = false; px = p[0]; py = -U; at = null; }
    if (X.calm) { if (seen) at = to; return run(me, ...after); }
    if (same || !seen) return run(me, ...(same ? after : tail)); run(go(to), me, ...after); }

  /* ---------- Unterspiele: zuschauen und harmloser Schabernack am Rand ---------- */
  const OV = ['band', 'strand', 'zahlen', 'kochen', 'globus', 'puppen', 'hop', 'abc', 'sing', 'lang'], TAPS = 'button,a,input,select,label,[role=button],[role=slider],[draggable=true]';
  function panelOf(r) { let b = r; for (let n = 0; n < 3; n++) { const q = b.getBoundingClientRect(); if (q.width * q.height < innerWidth * innerHeight * .97) return b; const k = [...b.children].find(z => { if (z.tagName === 'STYLE' || z.tagName === 'CANVAS' || z.matches(TAPS)) return false; const h = z.getBoundingClientRect().height; return h > innerHeight * .3 && h < innerHeight * .97; }); if (!k) return null; b = k; } return b === r ? null : b; }
  function free(q) { // nichts Bedienbares unter dem Kasten?
    const o = ov.el, big = [q[0] - 4, q[1] - 4, q[2] + 4, q[3] + 4]; for (const b of o.querySelectorAll(TAPS)) if (cross(big, rc(b)) && b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden') return false;
    for (const [u, v] of [[.5, .5], [.1, .1], [.9, .1], [.1, .9], [.9, .9]]) { const e = document.elementsFromPoint(cl(q[0] + (q[2] - q[0]) * u, 1, innerWidth - 2), cl(q[1] + (q[3] - q[1]) * v, 1, innerHeight - 2)).find(z => !el.contains(z)); if (!e || e === o || !o.contains(e)) continue; const s = getComputedStyle(e), r = e.getBoundingClientRect(); if ((/pointer|grab|crosshair/.test(s.cursor) || s.touchAction === 'none') && r.width * r.height < innerWidth * innerHeight * .3) return false; } return true; }
  // Plätze: auf der Oberkante sitzen, links, rechts, unten hereinschauen, kopfüber von oben
  function spots() { const w = innerWidth, h = innerHeight, p = ov.panel ? ov.panel.getBoundingClientRect() : null, out = [], L = U * 2.1, add = (kind, f, b, q) => { if (free(q)) out.push({ kind, f, b, q }); };
    if (p && p.top > U * 3.2) for (const u of [.78, .62, .45, .3, .16]) { const x = p.left + p.width * u; if (ov.id === 'lang' && u < .4) continue; add('sit', () => { const r = ov.panel.getBoundingClientRect(); return [r.left + r.width * u, r.top + 1]; }, 0, [x - U, p.top - U * 3.2, x + U, p.top + U * .8]); }
    if (ov.free) return out;
    for (const v of [.2, .32, .44, .56, .68, .8]) { const y = h * v; add('rechts', () => [innerWidth, innerHeight * v], -62, [w - U * 2.6, y - U * 2.2, w, y + U * .7]); add('links', () => [0, innerHeight * v], 62, [0, y - U * 2.2, U * 2.6, y + U * .7]); }
    for (const u of [.2, .4, .6, .8]) { const x = w * u; add('unten', () => [innerWidth * u, innerHeight], 0, [x - U, h - L, x + U, h]); add('oben', () => [innerWidth * u, 0], 180, [x - U, 0, x + U, L]); } return out; }
  function enter(s, name = 'guck', d = rnd(4, 7)) { return s.kind === 'sit' ? [call(() => { const p = s.f(), z = Math.random() < .5; hide = false; ov.spot = s; ov.sit = true; base = 0; at = null; Object.assign(S, BASE); if (X.calm) { [px, py] = p; return; } px = z ? p[0] : innerWidth + U * 2; py = z ? -U : p[1] - U; }), go({ f: s.f }, .6, { arc: X.calm ? 0 : U, n: 'fall' }), act('sitz', d)]
    : [call(() => { hide = false; ov.spot = s; ov.sit = false; flip = s.kind === 'links' ? -1 : 1; at = { f: s.f, b: s.b, clip: s.clip }; base = s.b; seated = false; if (!X.calm) Object.assign(S, BASE, { lift: -4.6 }); [px, py] = s.f(); }), act(name, d)]; }
  const leave = () => X.calm || !ov.spot || hide ? [] : ov.sit ? [act('huepf', .35, S0), go({ f: () => [px, innerHeight + U * 5] }, .55, { arc: U * 1.5, n: 'sprung', soft: 1 })] : [act('weg', .4)], gone = () => { hide = true; if (ov) ov.spot = null; };
  const fly = () => { // schwebt oben durchs Bild, am Ballon oder im All mit Helm
    const w = innerWidth, dir = Math.random() < .5 ? 1 : -1, sp = ov.id === 'hop'; for (const v of [.2, .3, .38, .26]) { const y = Math.max(U * 5.2, innerHeight * v); let ok = true; for (let i = 0; i <= 8 && ok; i++) ok = free([w * i / 8 - U, y - U * (sp ? 4.4 : 6), w * i / 8 + U, y + U * .2]); if (!ok) continue;
      return [...leave(), call(() => { hide = false; ov.spot = { fly: 1 }; ov.sit = false; base = 0; at = null; px = dir > 0 ? -U * 3 : w + U * 3; py = y; Object.assign(S, BASE); }), go({ f: () => [dir > 0 ? innerWidth + U * 3 : -U * 3, y] }, w / 62 + 1.5, { n: sp ? 'schweb' : 'ballon', arc: U * .4, lin: 1, soft: 1, end: gone })]; } return null; };
  const slide = () => { const p = ov.panel && ov.panel.getBoundingClientRect(); if (!p || p.top < U * 3.2) return null; let y = p.top; const x = Math.max(U * .8, p.left + 2); while (y < p.bottom - U && free([x - U, y - U, x + U, y + U * 1.4])) y += U; if (y - p.top < U * 3 || !free([x - U, p.top - U * 3.2, x + U, p.top])) return null; // am Rand hinunterrutschen, nur soweit frei
    return [...leave(), ...enter({ kind: 'sit', f: () => [x, ov.panel.getBoundingClientRect().top + 1], b: 0 }, '', .8), go({ f: () => [x, y] }, .9, { n: 'rutsche', arc: 0, soft: 1 }), go({ f: () => [-U * 4, y + U * 2] }, .4, { n: 'sprung', soft: 1, end: gone })]; };
  const kugel = () => { const g = ov.el.querySelector('[data-teddy=kugel]') || ov.el.querySelector('canvas'); if (!g) return null; const r = rc(g); if (r[1] < U * 3.4 || r[3] - r[1] > innerHeight * .8) return null; const f = () => { const q = rc(g); return [(q[0] + q[2]) / 2, q[1] + 2]; }, p = f(); return free([p[0] - U, p[1] - U * 3.3, p[0] + U, p[1] - 6]) ? { kind: 'sit', f, b: 0 } : null; };
  function peekThink() { helmet = ov.id === 'hop'; const now = ov.spot, first = !ov.n; ov.n = 1; const stay = act(ov.sit ? 'sitz' : 'guck', rnd(3.5, 6.5)), up = now && !ov.sit;
    if (!now || now.fly) { const s = spots(), sit = s.filter(z => z.kind === 'sit'); if (!s.length) { hide = true; at = nowhere(); return run(act('steh', .8)); } return run(...enter(first && sit.length ? sit[0] : pick(s))); }
    if (talking()) return run(act(up ? 'guck' : 'sitz', 1)); if (X.calm) return run(act(up ? pick(['guck', 'guckwink']) : pick(['sitz', 'wink']), rnd(4, 7)));
    const z = Math.random(); if (z < .5) return run(...(Math.random() < .3 && ov.id !== 'hop' && ov.id !== 'kochen' ? [setHat('party')] : []), act(up ? pick(['guckwink', 'guckzu', 'guckklatsch']) : pick(['wink', 'zuhalt', 'lach', 'klatsch', 'kratz']), rnd(1.6, 2.8)), stay);
    if (z < .68) { const f = fly(); if (f) return run(...f); } if (z < .78 && ov.id !== 'hop') { const f = slide(); if (f) return run(...f); } if (z < .9 && ov.id === 'globus') { const b = kugel(); if (b) return run(...leave(), ...enter(b, '', .3), act('wackel', 3.2, S0), act('tada', 1.4, S0)); }
    const o = spots().filter(s => s.kind !== now.kind); run(...(o.length ? [...leave(), ...enter(pick(o))] : [stay])); }
  // ABC-Buch: groß hinter der Buchkante, liest vor; wartet, bis das Buch aufgeklappt ist
  const book = () => ov.el.querySelector('.book') || ov.panel, flying = () => ov.el.classList.contains('fly');
  function bookSpot() { const p = book().getBoundingClientRect(), rand = 6, oben = p.top + rand, links = p.left + rand, z = r => cl((r - 3) / (1.92 * U1), .8, 1.85);
    if (oben >= U1 * 1.92 || oben >= links) { fit(z(oben)); const u = [.4, .5, .3, .6, .2].find(u => { const x = p.left + p.width * u; return free([x - U * 1.25, p.top - U * 1.9, x + U * 1.25, p.top + rand - 2]); }) || .4; return { kind: 'buch', b: 0, clip: 1, z: z(oben), f: () => { const r = book().getBoundingClientRect(); return [r.left + r.width * u, r.top + rand]; } }; }
    fit(z(links)); return { kind: 'buch', b: -90, clip: 1, z: z(links), quer: 1, f: () => { const r = book().getBoundingClientRect(); return [r.left + rand, r.top + r.height * .3]; } }; }
  function bookThink() { if (flying() || !book()) { hide = true; at = nowhere(); return run(act('steh', .15)); }
    if (!ov.spot) { const s = bookSpot(); ov.lage = innerWidth + 'x' + innerHeight; return run(...enter(s, s.quer ? 'seite' : 'vorles', 2.2)); }
    if (ov.spot.quer) return run(act('seite', 3)); if (talking() || X.calm) return run(act('vorles', 1.5)); const z = Math.random();
    run(...(z < .12 && book().getBoundingClientRect().top > U * 3 ? [setHat('party')] : []), act('guck', rnd(3, 5)), act(pick(['guckwink', 'guckzu', 'guck']), 1.8)); }
  function sitOn() { const s = spots(); if (!s.length) { ov.sitz = false; return; } const a = { f: s[0].f, el: ov.panel, panel: 1 }; hide = false; base = 0; run(go(a), act(dance ? 'tanz' : 'sitz', 2)); }
  function talk(sec) { const t = performance.now(); talkEnd = sec > 0 ? t + sec * 1000 : 0; if (sec > 0) { lastTouch = t; asleep = false; if (cur && cur.n === 'schlaf') cur = null; if (inBook() && cur && cur.k === 'do' && ov.spot && cur.n.startsWith('guck')) run(act(ov.spot.quer ? 'seite' : 'vorles', sec)); } }

  const imWeg = () => { const q = boxAt(px, py); return [...document.querySelectorAll('#keys,#loop,#back2,#kit [data-k]')].some(b => b !== at.el && cross(q, rc(b))); };

  /* ---------- Rundblick, ein paar Mal je Sekunde ---------- */
  function check(now) {
    const v = $('veil'); if (!vis($('v-album')) || v && v.hidden) return off();
    if (!home || !home.isConnected || !home.classList.contains('teddy-weg')) { const t = kachel('teddy'); if (t) { home = t; t.classList.add('teddy-weg'); } }
    const id = OV.find(i => vis($(i))), l = document.querySelector('#loop .on[data-l=play],#loop .on[data-l=rec]'), was = dance; dance = !!l || id === 'sing'; if (dance) lastTouch = now; else beatI = -1;
    if ((ov ? ov.id : undefined) !== id && !leaving) { const old = ov, e = id && $(id), light = id === 'lang' || id === 'sing'; ov = id ? { id, el: e, panel: light ? e : panelOf(e), free: light, spot: null, sit: light, st: 0 } : null; helmet = id === 'hop'; bits = []; if (Z !== 1) fit(1);
      if (!ov) { if (old.free && at && !hide) { base = 0; const P = perch(true); run(...(P ? [go(P), act('sitz', 3)] : [call(comeIn)])); } else { Object.assign(S, BASE); hide = true; comeIn(); } }
      else if (light) { if (nurWink) nurWink = false; else if (now - lastReact > 3000 || !cur || hide) { run(); sitOn(); } }
      else { const p0 = px + (px > innerWidth / 2 ? 1 : -1) * innerWidth, y0 = py; run(...(hide || X.calm ? [] : [go({ f: () => [p0, y0] }, .45, { n: 'sprung', soft: 1 })]), call(() => { hide = true; at = nowhere(); })); } return; }
    davor = !!at && (!ov || ov.free) && imWeg(); if (was && !dance && cur && cur.n === 'tanz') cur = null; if (dance && !was && cur && cur.k === 'do' && IDLE.has(cur.n)) run(act('tanz', 3, S0));
    if (ov && ov.id === 'kochen') { if (!hat || hat.k !== 'muetze') wear('muetze'); hat.t = now + 900; const k = vis(ov.el.querySelector('canvas')); if (k !== !!ov.koch) { ov.koch = k; ov.sit = k; base = 0; flip = 1; seated = false; if (k) { ov.spot = { koch: 1 }; hide = false; at = { f: () => [0, 0] }; Object.assign(S, BASE); run(act('wink', 1.4, S0)); } else { ov.spot = null; hide = true; at = nowhere(); run(); } return; } }
    if (ov && !ov.free) { lastTouch = now; if (!ov.panel || !ov.panel.isConnected) ov.panel = panelOf(ov.el); const s = ov.spot, still = cur && cur.k === 'do' && cur.n !== 'weg' && !hide, buch = inBook();
      if (buch && s && !hide && cur && cur.n !== 'weg' && ov.lage !== innerWidth + 'x' + innerHeight) return run(act('weg', .3, { end: gone }));
      const n = ov.el.querySelectorAll('.stars .on,.st .on,.yes,[data-stern].on,.stamp:not([hidden])').length; if (n > ov.st && s && still && !s.quer) run(act(ov.sit ? 'jubel' : 'guckklatsch', 1.8, { s: 0, on: () => burst('stern', 5, ov && ov.sit ? 2.8 : 1.8, [YEL, RED, '#fff']) }), act(ov.koch ? 'steh' : ov.sit ? 'sitz' : buch ? 'vorles' : 'guck', 3)); ov.st = n; if (buch) return;
      if (s && s.kind && still) { const p = s.f(); if (s.kind === 'sit') s.q = [p[0] - U, p[1] - U * 3.2, p[0] + U, p[1] - 6]; if (!free(s.q)) run(...leave(), call(gone)); } // Knopf aufgetaucht: Platz machen
      else if (s && s.fly && cur && cur.k === 'go' && !cur.flucht && !free([px - U, py - U * 4.4, px + U, py])) { const x = px; run(go({ f: () => [x, -U * 3] }, .7, { n: cur.n, arc: 0, soft: 1, flucht: 1, end: gone })); } return; }
    if (at && !at.f && at.el && !hide && !leaving && now - scrollT > 260 && now - lastReact > 900 && cur && cur.k === 'do') { const y = pos(at)[1]; if (y < U * 1.8 || y > innerHeight - 4) comeIn(); else if (IDLE.has(cur.n) && now - lastReact > 2500 && !dance) { const P = imWeg() && perch(true, true); if (P) run(go(P), act('sitz', 3)); } } } // steht er vor Tasten, sucht er sich nach dem Spielen einen anderen Platz

  /* ---------- Antippen, Raus und Rein ---------- */
  const veilBy = d => { const v = $('veil'); if (v && (!ov || ov.free)) v.scrollTop = d; };
  // Kurz tippen: er lacht. Gedrückt halten: er wird hochgehoben und getragen. Wischen: das Album scrollt
  const heb = g => { if (grab !== g || g.m || !on || leaving || hide) return; g.hoch = true; g.at = at; lastTouch = performance.now(); asleep = seated = false; at = null; base = 0; run(act('trag', 1e9, S0)); if (!ov && !dance) X.tone(420, 900, .14, .05, 'sine'); hebAn(g); };
  const hebAn = g => { const x = cl(g.x, U, innerWidth - U), y = cl(g.yy + U * 1.7, U * 3.4, innerHeight + U); schwung = cl((x - px) * 1.4, -26, 26); px = x; py = y; };
  function lass(e) { const g = grab; if (!g || e && g.id !== e.pointerId) return; grab = null; clearTimeout(g.t); if (!on || leaving) return; if (!g.hoch) { if (!g.m && e && e.type === 'pointerup') tapped(); return; } lastTouch = performance.now();
    const P = ov ? g.at : perch(true) || g.at; if (!P) { cur = null; return; } run(go(P, cl(far(P) / 700, .22, .6), { n: 'fall', arc: 0 }), act('lach', .7, S0), act('sitz', 3)); }
  hit.onpointerdown = e => { if (grab) return; const g = grab = { x: e.clientX, y: e.clientY, yy: e.clientY, id: e.pointerId, top: $('veil') ? $('veil').scrollTop : 0, m: false }; g.t = setTimeout(() => heb(g), 240); try { hit.setPointerCapture(e.pointerId); } catch (x) { /* Finger schon weg */ } };
  hit.onpointermove = e => { const g = grab; if (!g || g.id !== e.pointerId) return; g.x = e.clientX; g.yy = e.clientY; if (g.hoch) return hebAn(g); const d = e.clientY - g.y; if (Math.hypot(d, e.clientX - (g.x0 === undefined ? g.x0 = e.clientX : g.x0)) > 12) g.m = true; if (g.m) veilBy(g.top - d); };
  hit.onpointerup = hit.onpointercancel = hit.onlostpointercapture = lass; hit.oncontextmenu = e => e.preventDefault(); hit.onclick = e => e.stopPropagation(); hit.onwheel = e => veilBy($('veil').scrollTop + e.deltaY);
  function tapped() { const woke = asleep || cur && cur.n === 'puppe'; lastTouch = performance.now(); asleep = false; if (!ov && !dance && !talking() && X.kitzel) X.kitzel(); giggle(); burst('stern', 4, 2.6, [YEL, RED, '#ff7da8']); if (ov && !ov.free) return run(act('lach', .8), act('sitz', 3)); const P = !ov && !dance && perch(true, true); // danach hüpft er weiter, damit das Bild darunter frei wird
    run(...(woke ? [act('fall', .3, S0)] : []), act('lach', .75), act('huepf', .84, S0), ...(P ? ground(P) : []), act(dance ? 'tanz' : 'sitz', 3)); }
  const inBox = () => { const p = (home.querySelector('.pic') || home).getBoundingClientRect(); return [p.left + p.width / 2, p.bottom - 6]; };
  let nurWink = false; function wink() { if (!on || !ready || leaving || hide) return; lastTouch = lastReact = performance.now(); run(act('wink', 2.4, S0), act('sitz', 3)); } // im Sprachmodus des T-Rex: kein Wort, nur winken
  function start(tile, gleich, still) { F = null; nurWink = !!still; body.style.transform = ''; mit = true; if (on) { if (leaving) { leaving = false; run(act('huepf', .8, S0)); } return; } const t = tile && tile.closest && tile.closest('[data-k]') || kachel('teddy'); if (!t) return;
    on = true; home = t; fit(1); if (!el.isConnected) document.body.append(el); el.hidden = false; body.style.visibility = 'hidden'; Object.assign(S, BASE); steps = []; cur = at = ov = hat = blot = null; bits = []; taps = []; spiel = dreh = 0; for (const n in V) V[n] = 0; soot = land = base = talkEnd = 0; hide = helmet = dance = asleep = leaving = false; flip = 1; lastTouch = then = tick = performance.now(); lastReact = -1e9; raf = requestAnimationFrame(frame); for (const i of ['v-album', 'veil']) if ($(i)) zu.observe($(i), { attributes: true, attributeFilter: ['hidden'] }); schnell = !!gleich; if (ready) begin(); if (on) build(); }
  const zu = new MutationObserver(() => { if (on && (!vis($('v-album')) || $('veil') && $('veil').hidden)) off(); }); // Album zu: sofort weg, ohne auf das nächste Bild zu warten
  let schnell = false; function begin() { if (!home.isConnected && !(home = kachel('teddy'))) return off(); home.classList.add('teddy-weg'); if (schnell) { drin = -1; spiel = 1; hide = true; return comeIn(); } [px, py] = inBox(); at = { f: inBox }; const r = home.getBoundingClientRect(), hang = Math.min(r.height - 4, U * 2.75);
    if (X.calm || nurWink) { at = { el: home, fx: .5 }; lastReact = performance.now(); return run(act('wink', 3, S0), act('sitz', 4)); }
    Object.assign(S, BASE, { h: .12, flx: -.52, frx: .52, fly: .1, fry: .1 }); run(act('puppe', .5, { box: 1 }), act('erwach', 1.75, { box: 1 }), act('huepf', .42, S0), go({ el: home, fx: .5, dy: hang }, .22, { n: 'haeng', arc: 0, soft: 1 }), act('haeng', .45), go({ el: home, fx: .5 }, .6, { n: 'zieh', arc: 0, soft: 1 }), act('wink', 1.5, { s: 0, on: () => { land = .6; if (quiet()) X.tone(520, 880, .1, .04, 'sine'); } }), call(() => { const P = perch(true, true); if (P && !ov) steps.unshift(go(P)); }), act('lach', .7, S0), act('sitz', 3)); }
  /* ---------- Mit im Lochspiel: sitzt auf dem Rand, schaut zu und hüpft am Ende manchmal hinein ---------- */
  let mit = false, F = null, drin = -1;
  const platz = G => { // sichtbarer Platz auf dem gepolsterten Rand, möglichst hinten und nah am Loch
    const h = G.w.holes[0], top = G.kopf(); let best = null; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, x = Math.cos(a) * G.a, z = sin(a) * G.a, [sx, sy, p] = G.bild(x, 1.35, z), m = p * 1.1; if (sx < m || sx > innerWidth - m || sy < top + p * 2.6 || sy > innerHeight - p * .8) continue; const w = Math.hypot(x - h.x, z - h.z) + (z > G.a * .3 ? 14 : 0) + (F && F.p && Math.hypot(F.p[0] - x, F.p[1] - z) < 1 ? -3 : 0); if (!best || w < best.w) best = { w, x, z }; } return best && [best.x, best.z]; };
  const unten = G => { const w = innerWidth, f = [...G.finger(), ...G.w.holes.filter(h => G.bild(h.x, 0, h.z)[1] > innerHeight * .72).map(h => G.bild(h.x, 0, h.z)[0])]; let b = null; for (const x of G.w.holes[1] ? [.5, .13, .87] : [.84, .16, .5]) { const d = Math.min(w * .3, ...f.map(v => abs(v - x * w))) + (F.p && F.p.x === x ? 20 : 0); if (!b || d > b.d + 1) b = { x, d }; } return { x: b.x }; }; // schaut über die untere Bildschirmkante, weg vom Finger
  const ort = (G, p) => p.x === undefined ? G.bild(p[0], 1.35, p[1]) : [p.x * innerWidth, innerHeight + 2, U1 * 1.25];
  const imBild = (G, p) => { if (p.x !== undefined) return !G.finger().some(v => abs(v - p.x * innerWidth) < 90); const [x, y, u] = ort(G, p); return x > -u && x < innerWidth + u && y > G.kopf() + u * 1.5 && y < innerHeight + u; };
  function feld(G, now, dt) {
    if (!mit || on || !G) { if (F && !on) { el.remove(); F = null; } return; } if (!ready) { if (jobs.length) jobs.shift()(); if (!jobs.length) ready = true; return; }
    if (!F || F.w !== G.w) { F = { w: G.w, p: null, n: 'warte', t: now, froh: 0, da: now }; seated = true; sinn = Math.floor(Math.random() * 6); base = 0; flip = 1; bits = []; hat = blot = null; soot = land = 0; cur = at = ov = null; hide = helmet = dance = false; fit(1); if (!el.isConnected) document.body.append(el); el.hidden = false; hit.classList.remove('an'); body.style.visibility = 'hidden'; Object.assign(S, BASE, { h: .14 }); }
    const T = () => (now - F.t) / 1000, neu = n => { F.n = n; F.t = now; }; let q = T(), P, s = 1, spot = null;
    if (F.n === 'warte') { if (q < .35) return; F.p = platz(G) || unten(G); neu(drin >= 0 ? 'raus' : 'kletter'); F.von = drin; drin = -1; q = 0; }
    if (F.n === 'weg') return;
    const tief = F.p.x !== undefined, [rx, ry, ru] = ort(G, F.p), hs = G.w.holes, L = tief ? hs.reduce((a, b) => abs(G.bild(b.x, 0, b.z)[0] - rx) < abs(G.bild(a.x, 0, a.z)[0] - rx) ? b : a) : hs.reduce((a, b) => Math.hypot(b.x - F.p[0], b.z - F.p[1]) < Math.hypot(a.x - F.p[0], a.z - F.p[1]) ? b : a), back = F.back = !tief && F.p[1] > G.a * .45, hin = (o, u, arc) => { const [x, y, k] = G.bild(o.x, 0, o.z); return [rx + (x - rx) * u, ry + (y - ry) * u - arc * ru * 4 * u * (1 - u), ru + (k - ru) * u]; };
    let x = rx, y = ry, u = ru, name = 'sitz';
    if (F.n === 'raus') { const e = Math.min(1, q / .95), v = 1 - e; [x, y, u] = hin(hs[F.von] || hs[0], v, 3); s = cl(e * 4, .1, 1); P = A.purzel(e * 1.14); if (e >= 1) { land = 1; neu('sitz'); } } // das Loch spuckt ihn wieder aus
    else if (F.n === 'kletter') { P = { ...A.guck(q), lift: -3.6 + (tief ? 2.27 : 3.6) * cl(q / .7, 0, 1), clip: 1, grip: tief || q < .75 ? 1 : 0, k: 30 }; if (q < .1) S.lift = -3.6; if (q > .8) neu('sitz'); }
    else if (F.n === 'duck') { P = A.duck(); if (q > .28) neu('flug'); }
    else if (F.n === 'flug') { const e = Math.min(1, q / .8); [x, y, u] = hin(L, e, 3.2); P = e < .3 ? A.sprung() : A.purzel((e - .3) * 1.6); if (e >= 1) { neu('sink'); drin = hs.indexOf(L); G.weg(drin); } }
    else if (F.n === 'sink') { const e = q / .3; [x, y, u] = hin(L, 1, 0); s = Math.max(.02, 1 - e * e); P = A.purzel(.8 + q); if (e >= 1) { neu('weg'); body.style.visibility = 'hidden'; return; } }
    else if (F.n === 'tauch') { P = { ...A.weg(), clip: 1, hyaw: back ? 3 : 0, yaw: back ? 3 : 0, k: 18 }; if (q > .3) { F.p = platz(G) || unten(G); neu('kletter'); } }
    else {
      if (!imBild(G, F.p)) { if (!F.aus) F.aus = now; if (now - F.aus > (tief ? 60 : 500)) { F.aus = 0; neu('tauch'); } } else F.aus = 0; if (tief && now - F.t > 4000 && F.n === 'sitz') { if (platz(G)) neu('tauch'); else F.t = now; } // Loch ist weitergezogen: er taucht woanders auf
      const [lx, ly] = G.bild(L.x, 0, L.z), dx = lx - rx, nah = Math.hypot(L.x - F.p[0], L.z - F.p[1]) < L.r + 3.2; q = (now - F.da) / 1000;
      if (G.won) P = q % 1.6 < .8 ? A.jubel(q) : A.klatsch(q);
      else if (F.froh > now) P = { ...A.klatsch(q), ...(F.gross ? { lift: .35 * abs(sin(q * 9)) } : {}) };
      else if (nah && !back) P = { ...sitz(q), face: 'o', hyaw: 0, ...both(1, 1.5 + .06 * sin(q * 30)), fly: -.2, fry: -.2, h: .2, tilt: -4, k: 24 }; // huch, Füße hoch!
      else P = { ...sitz(q), hyaw: abs(dx) < u * 1.6 ? 0 : (abs(dx) > u * 5 ? 2 : 1) * Math.sign(dx), hd: -.05 };
      if (tief) { const hy = P.hyaw; P = G.won ? A.guckklatsch(q) : F.froh > now ? A.guckklatsch(q) : Math.hypot(lx - rx, ly - ry) < ru * 4 ? { ...A.guck(q), face: 'o', lift: -2.1, hyaw: hy } : { ...A.guck(q), hyaw: hy, hd: .03, ...(q % 9 > 7.4 ? A.guckwink(q) : {}) }; P = { ...P, lift: P.lift + .45, clip: 1 }; }
      if (back) P = { ...P, yaw: 3, hyaw: 3, grip: 0 }; }
    if (X.calm) P = { ...sitz(.3), hyaw: 0 }; pose = P; glied(P, name, dt, now, false); emit(name, q, dt); if (bits.length) bits = [];
    px = x; py = y; body.style.visibility = ''; body.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(u / U * s).toFixed(4)})`; draw(now);
  }
  const sieht = need => { if (!F || F.n !== 'sitz') return; const n = performance.now(); if (need >= 1.5 || Math.random() < .12) { F.froh = n + (need >= 1.5 ? 1300 : 700); F.gross = need >= 1.5; } };
  // Gewonnen: mal springt er ins Loch, mal jubelt er nur; Rückgabe = so viele Millisekunden soll das Menü warten
  const ende = () => { if (!F || F.n !== 'sitz' || X.calm || F.back || Math.random() < .5) return 0; F.n = 'duck'; F.t = performance.now(); return 900; };
  function off() { zu.disconnect(); clearTimeout(buildT); cancelAnimationFrame(raf); raf = 0; on = leaving = false; steps = []; cur = null; bits = []; talkEnd = 0; hit.an = false; hit.classList.remove('an'); for (const b of document.querySelectorAll('.teddy-weg')) b.classList.remove('teddy-weg'); el.remove(); home = ov = at = grab = null; }
  function stop(quick) { if (!on) return; mit = false; if (grab) { clearTimeout(grab.t); if (grab.hoch) at = grab.at; grab = null; } if (quick || X.calm || !ready || ov && !ov.free || !home || !home.isConnected) return off(); if (leaving) return; leaving = true; hat = null; talkEnd = 0; if (hide) { hide = false; px = innerWidth / 2; py = -U; } base = 0;
    const r = home.getBoundingClientRect(), top = { el: home, fx: .5 }; // rennt zurück und plumpst in seine Kachel
    if (r.top < -20 || r.top > innerHeight) return run(act('huepf', .3, S0), go({ f: () => [innerWidth / 2, r.top < 0 ? -U * 5 : innerHeight + U * 5] }, .6), call(off)); const here = at && at.el === home;
    run(...(here || !at || at.f || !at.el ? [] : [{ k: 'geh', fx: pos(top)[0] > px ? .95 : .05, v: 190 }]), ...(here && !at.f ? [] : [go(top, cl(far(top) / 800, .3, .8))]), act('wink', .7, S0), go({ f: inBox }, .34, { n: 'fall', arc: U * 1.4 }), act('boden', .25), act('puppe', .8, { box: 1 }), call(off)); }
  addEventListener('resize', () => { if (on) fit(); }); addEventListener('pointerdown', e => { blickX = e.clientX; blickT = performance.now(); }, { capture: true, passive: true });
  // Nur zum Prüfen: eine Haltung als Bild
  const bild = (n, q, o = {}) => { while (jobs.length) jobs.shift()(); ready = true; fit(1); flip = o.flip || 1; base = 0; hat = null; soot = o.soot ? 1e12 : 0; blot = o.blot ? { c: RED, t: 1e12 } : null; seated = !!o.sit; sinn = o.sinn || 0; cur = o.box ? { box: 1 } : null; beat = o.beat || 0; schlag = o.schlag || 'trommel'; pulse = performance.now() - (o.p || 0); if (o.hat) wear(o.hat); if (o.food) { food = o.food; fs = EAT[food]; } pose = { ...A[n](q), ...o.P }; for (const k of NUM) S[k] = pose[k] === undefined ? BASE[k] : pose[k]; dreh = pose.hyaw === 3 ? 0 : YAW[abs(pose.hyaw || 0)] * Math.sign(pose.hyaw || 0); if (o.clip) pose.clip = 1; land = 0; draw(0); hat = blot = null; soot = 0; return cv; };
  const koche = (k, x, y, g) => { if (!on || !ready || !ov || !ov.koch) return; const s = g / (U * D); k.drawImage(cv, x - OX * D * s, y - OY * D * s, cv.width * s, cv.height * s); };
  const hilf = (n, d = 1.5) => { if (!on || !ready || !ov || !ov.koch) return; const now = performance.now(); if (cur && cur.n === n) { cur.d = Math.max(cur.d, (now - cur.t0) / 1000 + d); return; } run(act(n, d, S0)); };
  return { koche, hilf, start, stop, wink, react, talk, feld, sieht, ende, get mit() { return mit; }, get feldInfo() { return F && { n: F.n, p: F.p, x: px, y: py }; }, get on() { return on; }, bild, get info() { return { ov: ov && ov.id, spot: ov && ov.spot && ov.spot.kind, tut: cur && (cur.n || cur.k), x: px, y: py, U, base, hide, leaving, dance, cost, posen: Object.keys(A) }; } };
};
