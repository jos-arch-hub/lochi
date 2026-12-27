// Krater-Hopser: kleines Minispiel mit dem Mondauto. Eigene Figuren, Planeten, Strecken und Musik.
// X liefert die Werkzeuge aus game.js: tone, noise, roar, say, shot, now, get/set (Level merken), calm, ende
window.Hopser = function (X) {
  const INK = '#2a2130', L0 = .62, WR = .42, AX = .8, GRAV = 12, CRUISE = 4.4;
  // Strecken: s Stein, c Krater, C breiter Krater, a Alien, u Ufo, g Geysir; Zahl = Ort in Metern
  const LEVELS = [
    { len: 150, go: 's16 c27 s38 a50 c63 s72 s79 u88 c112 s122 c133', sky: ['#2b1559', '#7a3f9d', '#ff9e7a'], hill: ['#6b3a94', '#54297d'], soil: ['#e0709a', '#9c3f78', '#7b2f63'], ball: ['#ffd27a', '#f2a14e'], key: 0 },
    { len: 200, go: 's15 c25 a36 C48 s60 g72 u84 c108 s117 g129 a141 C153 u165 s190', sky: ['#0d2b45', '#1f6f7f', '#9fe3b4'], hill: ['#1d6070', '#154a5b'], soil: ['#6fcf97', '#2f8a6d', '#216955'], ball: ['#ff9fb0', '#d95f86'], key: 3, pedal: true },
    { len: 246, go: 'c15 s24 a33 g45 C58 u70 c95 g106 s115 a124 a131 C144 u156 g182 c193 s202 u211 C234', sky: ['#1a1030', '#5a1f3d', '#ff7a3d'], hill: ['#5b2440', '#431a34'], soil: ['#ffb347', '#c4622d', '#8f4222'], ball: ['#a8d8ff', '#5f8fd9'], key: -2, pedal: true }
  ];
  const RUN = -42, FREE = 3.2; // Anlauf ohne Hindernisse, Dauer des Einblendens
  const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => { t = cl(t, 0, 1); return t * t * (3 - 2 * t); }, rnd = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
  const el = document.createElement('div'); el.id = 'hop'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Krater-Hopser');
  const I = p => `<svg viewBox="0 0 48 48" aria-hidden="true">${p}</svg>`;
  el.innerHTML = `<canvas></canvas><div class="bar"><button data-h="x" aria-label="Zurück">${I('<path d="M30 10L16 24l14 14"/>')}</button><div class="way"><i></i><b></b></div><span class="gems"><svg viewBox="0 0 20 24" aria-hidden="true"><path d="M10 1l8 8-8 14L2 9z" fill="#7be0ff" stroke="#2a2130" stroke-width="2" stroke-linejoin="round"/></svg><b>0</b></span></div>
  <div class="pads"><button data-h="brake" class="ped">${I('<path d="M26 12L14 24l12 12M36 12L24 24l12 12"/>')}<small>Bremse</small></button><button data-h="jump">${I('<path d="M24 38V12M12 23L24 11l12 12"/><path d="M15 42h18"/>')}<small>Springen</small></button><button data-h="fire">${I('<path d="M6 17h24v9H19l-3 11H8l3-11H6z"/><path d="M35 21h9M35 13l6-4M35 29l6 4"/>')}<small>Laser</small></button><button data-h="gas" class="ped">${I('<path d="M12 12l12 12-12 12M22 12l12 12-12 12"/>')}<small>Gas</small></button></div>
  <div class="ask" hidden><h2></h2><p class="st"></p><p class="tx"></p><button data-h="more"></button><button data-h="x">Zurück zum Album</button></div>`;
  document.body.append(el); const cv = el.querySelector('canvas'), c = cv.getContext('2d'), q = s => el.querySelector(s), bar = q('.bar'), pads = q('.pads'), ask = q('.ask');
  let S = null, W = 0, H = 0, dpr = 1, s = 40, gy = 0, sky = null, raf = 0, last = 0, tile = null, G = null; const keys = { jump: false, fire: false, gas: false, brake: false }, held = new Map();

  function sprites() { // einmal aus den 3D-Spielsachen fotografieren
    if (S) return; const T = X.toys, m = T.mondauto.look('#fff8ea', true), n = m.length, side = [.24, .2, 1], arm = '#fff8ea';
    S = {
      car: X.shot(m.filter((_, i) => i < n - 8 && i !== n - 11 && i !== n - 12), [-1.6, .2, 1.6, 2.5], 150, side),
      wheel: X.shot([['cyl', INK, .42, .42, .2, 0, 0, 0, 2], ['cyl', '#aab2ba', .27, .27, .24, 0, 0, 0, 2], ['cyl', '#5b5566', .08, .08, .28, 0, 0, 0, 2], ...[0, 1, 2, 3, 4].map(i => ['cyl', '#5b5566', .045, .045, .27, Math.cos(i * 1.257) * .17, Math.sin(i * 1.257) * .17, 0, 2]), ...Array.from({ length: 10 }, (_, i) => ['sph', '#4a4056', .07, Math.cos(i * .628) * .4, Math.sin(i * .628) * .4, .03])], [-.5, -.5, .5, .5], 150, [0, 0, 1]),
      arm: X.shot([['tube', arm, [[0, 0, 0, .12], [.24, -.04, 0, .11], [.46, 0, 0, .1]]], ['sph', '#ff7f27', .13, .5, .01, 0], ['box', '#8a55cc', .2, .3, .14, .55, .04, .02, .04], ['box', '#7fd0f7', .5, .17, .16, .74, .16, .02, .05], ['cyl', '#ffc41f', .1, .1, .08, 1.02, .16, .02, 0], ['sph', '#e5382f', .07, 1.1, .16, .02]], [-.2, -.4, 1.3, .45], 150, [.1, .15, 1]),
      stone: ['#b9a7d8', '#8fd3d1', '#ffc98f'].map(k => X.shot([['gem', k, .5, 0, .4, 0], ['gem', k, .32, .45, .22, .12], ['gem', k, .26, -.42, .18, .1]], [-.9, -.15, .9, 1], 130, side)),
      alien: ['#8bdc4a', '#ff8fc0'].map(k => X.shot(T.alien.look(k), [-.8, -.1, .8, 1.95], 130, [-.75, .15, 1])),
      ufo: ['#b9c0d4', '#ff8fc0'].map(k => X.shot(T.ufo.look(k), [-1.7, -.15, 1.7, 2], 130, [-.3, .22, 1])),
      base: X.shot([['sph', '#e9eef5', 1.9, 0, 0, 0], ['cyl', '#aab2ba', 2, 2.1, .3, 0, .1, 0], ['box', '#8a55cc', 1.1, 1.3, .5, 0, .65, 1.7, .1], ['box', INK, .8, 1.05, .1, 0, .58, 1.95, .05], ...[-1, 1].map(x => ['sph', '#7fd0f7', .34, x * 1.05, 1.05, 1.25]), ['sph', '#7fd0f7', .3, 0, 1.55, 1.1], ['cyl', '#aab2ba', .8, .85, 1.5, 2.7, .75, -.2], ['sph', '#ff7f27', .8, 2.7, 1.5, -.2, [1, .8, 1]], ['cyl', '#aab2ba', .3, .3, 1.4, 1.8, .4, 0, 0], ['cyl', INK, .05, .05, 1.4, 0, 2.5, 0], ['sph', '#e5382f', .15, 0, 3.25, 0], ['lathe', '#fff8ea', [[0, 2.4], [.2, 2.45], [.5, 2.75], [.44, 2.78], [0, 2.55]]], ['cyl', INK, .04, .04, 2.6, -2.5, 1.3, 0], ['box', '#ffc41f', 1.1, .65, .06, -3.05, 2.25, 0, .03], ['sph', '#e5382f', .17, -3.05, 2.25, .04]], [-3.9, -.25, 3.8, 3.6], 110, side)
    };
  }
  const put = (p, x, y, k = 1) => c.drawImage(p.c, x + p.x0 * k * s, y - p.y1 * k * s, (p.x1 - p.x0) * k * s, (p.y1 - p.y0) * k * s);

  function size() {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; s = Math.min(W / 9.4, H / 7.6); gy = Math.min(H - 138, H * .67);
    if (!G) return; const l = LEVELS[G.lv]; sky = document.createElement('canvas'); sky.width = W; sky.height = H; const x = sky.getContext('2d'), g = x.createLinearGradient(0, 0, 0, gy); l.sky.forEach((k, i) => g.addColorStop(i / 2, k)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i++) { x.globalAlpha = .35 + rnd(i) * .65; x.fillStyle = '#fff'; x.beginPath(); x.arc(rnd(i + 200) * W, rnd(i + 400) * gy * .62, .6 + rnd(i + 600) * 1.5, 0, 7); x.fill(); } x.globalAlpha = 1;
    const r = Math.min(W, H) * .13, px = W * .76, py = Math.max(r * 1.5 + 60, gy * .3); const ring = (a, b) => { x.lineWidth = r * .16; x.strokeStyle = '#fff3'; x.beginPath(); x.ellipse(px, py, r * 1.75, r * .45, -.35, a, b); x.stroke(); x.strokeStyle = l.ball[0]; x.lineWidth = r * .09; x.stroke(); };
    ring(Math.PI, 2 * Math.PI); const b = x.createRadialGradient(px - r * .4, py - r * .4, r * .1, px, py, r); b.addColorStop(0, l.ball[0]); b.addColorStop(1, l.ball[1]); x.fillStyle = b; x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); ring(0, Math.PI);
    if (G.lv === 2) { x.fillStyle = '#ffe8c4'; x.beginPath(); x.arc(W * .2, gy * .34, r * .32, 0, 7); x.fill(); }
  }
  // Gelände
  const amp = x => ease((x - 5) / 8) * (1 - ease((x - G.len + 14) / 10));
  const flat = x => amp(x) * (Math.sin(x * .32 + G.lv) * .32 + Math.sin(x * .83) * .13 + Math.sin(x * 2.1) * .035);
  const pit = x => G.pits.find(p => x > p.a && x < p.b);
  const ground = x => pit(x) ? -4 : flat(x);

  function build(lv) {
    const l = LEVELS[lv]; G = { lv, len: l.len, pits: [], things: [], gems: [], shots: [], blobs: [], bits: [], t: 0, x: RUN, y: L0 + .02, vx: CRUISE, vy: 0, a: 0, va: 0, spin: 0, on: 1, air: 0, want: 0, fuel: 0, inv: 0, hits: 0, got: 0, cool: 0, aim: 0, kick: 0, save: 0, ph: 'spiel', pt: 0, alpha: 1, zoom: 1, off: .24, camy: 0, note: 0, step: 0, sink: [0, 0] };
    const line = (x, n, h) => { for (let i = 0; i < n; i++) G.gems.push({ x: x + i * .9, h }); }, arc = (x, w, h) => { for (let i = 0; i < 5; i++) G.gems.push({ x: x - w / 2 + i * w / 4, h: 1.5 + Math.sin(i / 4 * Math.PI) * h }); };
    line(-9, 3, .9); line(-1, 3, .9); let prev = 1; for (const w of l.go.split(' ')) { const k = w[0], x = +w.slice(1);
      if (k === 'c' || k === 'C') { const r = k === 'c' ? 1.25 : 1.95; G.pits.push({ a: x - r, b: x + r }); arc(x, r * 2 + .8, 1); }
      else if (k === 's') { G.things.push({ k, x, n: G.things.length % 3 }); arc(x, 2.6, .9); }
      else if (k === 'a') G.things.push({ k, x: x + 4, n: G.things.length % 2, hp: 1 }); else if (k === 'u') G.things.push({ k, x, n: G.things.length % 2, hp: 3 }); else G.things.push({ k, x });
      if (x - prev > 9) line(prev + 5, 3, .9); prev = x; }
    q('.gems b').textContent = 0; q('.way i').style.width = 0; el.classList.toggle('pedal', !!l.pedal); size();
  }

  /* ---------- Ablauf: Kachel -> weiß mit Namen -> Planet -> Spiel ---------- */
  function start(from) {
    if (!el.hidden) return; tile = from; sprites(); el.hidden = false; build(cl(X.get() | 0, 0, 2)); Object.assign(G, { ph: 'aus', alpha: 0, zoom: 1.55, off: -.6 }); ask.hidden = true; bar.classList.add('weg'); pads.classList.add('weg'); for (const k in keys) keys[k] = false; held.clear();
    fly(true); X.noise(140, 320, 1.1, .3, 'lowpass'); X.tone(60, 150, 1, .16, 'triangle'); last = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(frame);
  }
  function fly(out, done) { // das Mondauto aus der Kachel heraus oder wieder hinein
    const im = tile.querySelector('img'), r = im.getBoundingClientRect(), m = document.createElement('img'); m.src = X.icon; m.alt = ''; m.className = 'fly'; m.style.cssText = `left:${r.x}px;top:${r.y}px;width:${r.width}px;height:${r.height}px`; el.append(m); im.style.visibility = 'hidden';
    const far = `translateX(${W - r.x + 40}px) scale(1.5)`, near = `translateX(${-r.right - 40}px)`, a = out ? [{ transform: 'none' }, { transform: 'translateX(-8px) rotate(-3deg)', offset: .22 }, { transform: far }] : [{ transform: near }, { transform: 'none' }];
    el.animate(out ? [{ background: '#fff0' }, { background: '#fff', offset: .7 }, { background: '#fff' }] : [{ background: '#fff' }, { background: '#fff0' }], { duration: out ? 1000 : 700, fill: 'forwards' });
    m.animate(a, { duration: 1000, easing: out ? 'ease-in' : 'ease-out', fill: 'forwards' }).onfinish = () => { m.remove(); if (!out) im.style.visibility = ''; if (done) done(); };
  }
  function phase(p) { G.ph = p; G.pt = 0; }
  const home = () => leave(-1);
  function leave(go) { if (!G || G.ph === 'heim' || G.ph === 'weg' || G.ph === 'aus') return; ask.hidden = true; bar.classList.add('weg'); pads.classList.add('weg'); for (const k in keys) keys[k] = false; G.go = go; G.from = G.off; G.a0 = G.alpha; phase('heim'); X.noise(140, 360, 1, .25, 'lowpass'); }
  function close() { cancelAnimationFrame(raf); el.getAnimations().forEach(a => a.cancel()); el.hidden = true; G = null; X.ende(); }
  const LOS = ['Links springen, rechts schießen! Halte Springen gedrückt, dann schwebst du.', 'Jetzt kannst du auch Gas geben und bremsen!', 'Der letzte Planet. Pass auf die Geysire auf!'];
  function next() { leave((G.lv + 1) % 3); }

  function hit(up) { if (G.inv > 0) return false; G.inv = 1.6; G.hits++; G.vy = up || 4.2; G.on = 0; G.air = 1; G.vx *= .45; X.noise(300, 90, .3, .5, 'lowpass'); X.tone(260, 120, .25, .16, 'triangle'); const n = Math.min(3, G.got); G.got -= n; q('.gems b').textContent = G.got; for (let i = 0; i < n; i++) G.bits.push({ x: G.x, y: G.y + 1, vx: -2 + i * 2 + G.vx, vy: 5, t: 0, d: .9, r: .17, k: '#7be0ff', g: 9 }); return true; }
  const burst = (x, y, ks, n, v) => { for (let i = 0; i < n; i++) { const a = i / n * 6.28 + rnd(i + G.t) * .6; G.bits.push({ x, y, vx: Math.cos(a) * v * (.5 + rnd(i + x)), vy: Math.sin(a) * v * (.5 + rnd(i + y)) + 1.5, t: 0, d: .55 + rnd(i) * .4, r: .06 + rnd(i * 3) * .13, k: ks[i % ks.length], g: 7 }); } };
  const jump = () => { if (G.ph === 'spiel') G.want = .16; };

  function step(d) {
    G.t += d; const auto = G.ph !== 'spiel', wish = G.ph === 'ziel' ? cl((G.len + 1.2 - G.x) * 1.6, 0, CRUISE) : G.ph === 'frage' ? 0 : keys.gas ? 7 : keys.brake ? 1 : CRUISE;
    if (G.save > 0) { // Blase trägt das Mondauto über den Krater
      G.save -= d / 1.5; const u = ease(1 - G.save), p = G.bub; G.x = lerp(p.x, p.to, u); G.y = lerp(p.y, flat(p.to) + L0 + .4, u) + Math.sin(u * Math.PI) * 2.6; G.a *= .95; G.vy = 0; if (G.save <= 0) { G.save = 0; G.vx = 2; X.tone(900, 1500, .1, .16); burst(G.x, G.y + .5, ['#ffffff', '#bfefff'], 12, 3); } return; }
    G.vx += cl(wish - G.vx, -9 * d, (wish > CRUISE ? 7 : 5) * d); const old = G.x; G.x += G.vx * d; G.spin += (G.x - old) / WR;
    // Federung: zwei Räder drücken über Feder und Dämpfer gegen den Aufbau
    let on = 0; [-AX, AX].forEach((ax, i) => { const wx = G.x + ax * Math.cos(G.a), my = G.y + ax * Math.sin(G.a), g = ground(wx), z = g + L0 - my, v = G.vy + G.va * ax; G.sink[i] = cl(z, -.2, .34);
      if (z > 0 && z < 1.5) { on = 1; const f = Math.max(0, Math.min(z, .5) * 95 - v * 7.5); G.vy += f * d; G.va += f * ax * d * 1.25; if (z > .34) { G.y += (z - .34) * .3; if (G.vy < 0) G.vy *= .8; } } });
    if (on && !G.on && G.vy < -2.5) { X.noise(220, 90, .16, Math.min(.5, -G.vy * .06), 'lowpass'); for (let i = 0; i < 7; i++) G.bits.push({ x: G.x - 1 + i * .33, y: ground(G.x) + .1, vx: (i - 3) * .7 + G.vx * .4, vy: 1 + rnd(i) * 1.2, t: 0, d: .5, r: .16, k: LEVELS[G.lv].soil[0], g: 2 }); }
    G.on = on; G.air = on ? 0 : G.air + d; G.vy -= GRAV * d; if (!on) G.va += (-G.a * 9 - G.va * 3) * d; G.va *= 1 - 2.2 * d; G.a = cl(G.a + G.va * d, -.5, .5);
    G.want -= d; if (G.want > 0 && G.air < .13 && !auto) { G.want = 0; G.vy = 7.6; G.va *= .3; G.air = .2; G.fuel = 1.5; G.y += .05; X.tone(240, 620, .22, .2, 'triangle'); X.noise(500, 1600, .18, .2); }
    G.boost = 0; if (keys.jump && !on && G.vy < 1 && G.fuel > 0 && !auto) { G.boost = 1; G.fuel -= d; G.vy = Math.max(G.vy, -1.5); if ((G.puff = (G.puff || 0) - d) < 0) { G.puff = .11; X.noise(700, 450, .16, .16, 'lowpass'); for (const ax of [-.19, .19]) G.bits.push({ x: G.x + ax, y: G.y - .8, vx: G.vx * .4, vy: -3, t: 0, d: .4, r: .13, k: '#fff8ea', g: 0 }); } }
    G.y += G.vy * d; if (G.inv > 0) G.inv -= d;
    const hole = pit(G.x) || pit(G.x + AX) || pit(G.x - AX); if (hole && G.y < flat(G.x) - .75) { if (G.inv <= 0) { G.inv = 0; hit(0); } G.inv = 3; G.save = 1; G.bub = { x: G.x, y: G.y, to: hole.b + 2 }; X.tone(400, 90, .4, .2, 'triangle'); X.tone(300, 800, .7, .1, 'sine', .4); return; }
    if (hole && G.y < flat(G.x) + .2) G.x = Math.min(G.x, hole.b - .75); // nicht durch die Kraterwand
    if (G.vx > 2 && on && (G.dust = (G.dust || 0) - d) < 0) { G.dust = .09; G.bits.push({ x: G.x - 1.1, y: ground(G.x - 1) + .08, vx: .8, vy: .7, t: 0, d: .5, r: .1, k: LEVELS[G.lv].soil[0], g: 0 }); }
    // Laserpistole zielt von selbst auf das nächste Ziel
    const mx = G.x - .15, my = G.y + .95; let tg = null, best = 8.5; if (!auto) for (const o of [...G.things, ...G.blobs]) if (!o.weg && o.k !== 'g' && o.k !== 'p') { const dx = o.x - mx; if (dx > 1 && dx < best && dx < W / s * .78) { best = dx; tg = o; } }
    const mid = o => (o.y === undefined ? ground(o.x) : o.y) + (o.k === 'u' ? .75 : o.k === 'a' ? .8 : o.k === 's' ? .4 : 0); G.aim += (cl(tg ? Math.atan2(mid(tg) - my, tg.x - mx) : 0, -.6, 1.2) - G.aim) * Math.min(1, d * 14); G.kick *= 1 - 9 * d; G.cool -= d;
    if (keys.fire && G.cool <= 0 && !auto) { G.cool = .3; G.kick = 1; const a = G.aim; G.shots.push({ x: mx + Math.cos(a) * 1.15, y: my + Math.sin(a) * 1.15 + .12, a, t: 0, tg }); X.tone(1500, 320, .13, .1, 'sawtooth'); X.tone(2100, 700, .09, .07, 'square'); }
    for (const b of G.shots) { b.t += d; if (b.tg && !b.tg.weg) b.a = Math.atan2(mid(b.tg) - b.y, b.tg.x - b.x); b.x += (Math.cos(b.a) * 19 + G.vx) * d; b.y += Math.sin(b.a) * 19 * d;
      for (const o of [...G.things, ...G.blobs]) if (!o.weg && o.k !== 'g' && o.k !== 'p' && Math.hypot(o.x - b.x, mid(o) - b.y) < (o.k === 'u' ? 1.1 : .65) && o.x < G.x + W / s) { b.t = 9; burst(b.x, b.y, ['#fff', '#ff5f8f', '#ffc41f'], 7, 3); o.flash = .15;
        if (o.k === 'a') { o.weg = 1; o.t = 0; o.y = mid(o) - .8; X.tone(500, 1300, .3, .14); X.roar('alien', .45, 1.2); } else if (o.k === 'u') { X.tone(700, 260, .16, .14, 'square'); if (--o.hp <= 0) { o.weg = 1; o.t = 0; burst(o.x, o.y + .6, ['#ffc41f', '#ff7f27', '#fff'], 22, 5); X.noise(900, 120, .5, .5, 'lowpass'); X.tone(900, 180, .7, .14, 'triangle'); gems(o.x, o.y); } } else { o.weg = 2; burst(o.x, mid(o), o.k === 's' ? ['#b9a7d8', '#8fd3d1', '#fff'] : ['#8bdc4a', '#c8ff8f'], 12, 3.6); X.noise(1200, 300, .2, .35); } break; } }
    G.shots = G.shots.filter(b => b.t < .75);
    const low = G.y - L0, near = (o, r) => Math.abs(o.x - G.x) < r;
    for (const o of G.things) { if (o.flash > 0) o.flash -= d; if (o.weg === 1) { o.t += d; if (o.k === 'a') { o.y += 1.9 * d; o.x += Math.sin(o.t * 3) * .8 * d; } else { o.y += (2 + o.t * 3) * d; o.x += (6 + o.t * 6) * d; } if (o.t > 4) o.weg = 2; } if (o.weg || o.x - G.x > 20) continue;
      if (o.k === 's') { if (near(o, 1.35) && low < ground(o.x) + .62) { if (hit()) { o.weg = 2; burst(o.x, ground(o.x) + .4, ['#b9a7d8', '#8fd3d1', '#fff'], 12, 3.6); } } }
      else if (o.k === 'a') { if (o.x - G.x < 9.5) { o.t = (o.t || 0) + d; if (!pit(o.x - .9)) o.x -= .9 * d; o.y = flat(o.x) + Math.abs(Math.sin(o.t * 4)) * .55; if (near(o, 1.3) && low < o.y + 1.1 && hit()) { o.weg = 1; o.t = 0; X.roar('alien', .4, 1); } if (o.x < G.x - 6) o.weg = 2; } else o.y = flat(o.x); }
      else if (o.k === 'u') { if (o.x - G.x < 8 || o.t) { if (!o.t) { X.tone(300, 900, .5, .08); X.tone(900, 400, .5, .07, 'sine', .4); } o.t = (o.t || 0) + d; const go = o.t > 11, wx = G.x + cl(W / s * .5, 4.6, 7) + Math.sin(o.t * 1.3) * .8 + (go ? (o.t - 11) * 7 : 0); o.x += (wx - o.x) * Math.min(1, d * 3); const wy = flat(G.x) + 3 + Math.sin(o.t * 2.1) * .45 + (go ? (o.t - 11) * 3 : 0); o.y = o.y === undefined ? wy + 4 : o.y + (wy - o.y) * Math.min(1, d * 2.2);
          if (!go && o.t > (o.drop || 2.2)) { o.drop = o.t + 2.7; G.blobs.push({ k: 'b', x: o.x, y: o.y, vy: 1, vx: G.vx + .5 }); X.tone(500, 200, .25, .12); } if (o.t > 14) o.weg = 2; } }
      else if (o.k === 'g') { const u = (G.t + o.x) % 3; if (u > 1.7 && !o.up && o.x - G.x < 9 && o.x > G.x - 3) { X.noise(500, 1800, .9, .2); } o.up = u > 1.7; if (o.up && near(o, .95) && low < flat(o.x) + 2.4) hit(8.4); } }
    for (const b of G.blobs) { if (b.k === 'b' && !b.weg) { b.vy -= 7 * d; b.x += b.vx * d; b.vx *= 1 - .6 * d; b.y += b.vy * d; if (Math.hypot(b.x - G.x, b.y - G.y - .6) < 1.05 && hit()) b.weg = 2; else if (b.y < ground(b.x) + .1) { if (pit(b.x)) b.weg = 2; else { b.k = 'p'; b.y = flat(b.x); X.noise(400, 200, .15, .2, 'lowpass'); } } } else if (b.k === 'p' && !b.weg && near(b, 1.1) && low < b.y + .25 && hit(3)) b.weg = 2; if (b.x < G.x - 8) b.weg = 2; }
    G.blobs = G.blobs.filter(b => !b.weg);
    for (const g of G.gems) if (!g.weg && Math.abs(g.x - G.x) < 1.5) { const y = g.y === undefined ? flat(g.x) + g.h : g.y; if (Math.hypot(g.x - G.x, y - G.y - .55) < 1.3) { g.weg = 1; G.got++; G.combo = G.t - (G.gt || -9) < .7 ? Math.min(9, (G.combo || 0) + 1) : 0; G.gt = G.t; q('.gems b').textContent = G.got; const f = 880 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21][G.combo] / 12); X.tone(f, f * 1.01, .16, .11); burst(g.x, y, ['#fff', '#7be0ff'], 5, 1.8); } }
    for (const b of G.bits) { b.t += d; b.x += b.vx * d; b.y += b.vy * d; b.vy -= b.g * d; } G.bits = G.bits.filter(b => b.t < b.d);
    if (G.ph === 'spiel') { q('.way i').style.width = cl((G.x + 18) / (G.len + 18) * 100, 0, 100) + '%'; if (G.x > G.len - 3 && G.on) { phase('ziel'); pads.classList.add('weg'); for (const k in keys) keys[k] = false; } }
  }
  const gems = (x, y) => { for (let i = 0; i < 5; i++) G.gems.push({ x: x - 1.6 + i * 1.1, y: undefined, h: .9 }); };

  function music() { // eigene kleine Weltraum-Melodie
    const n = X.now(); if (n === null || G.ph === 'heim' || G.ph === 'frage') return; if (G.note < n) G.note = n + .05; const beat = .19, bass = [0, 0, 7, 0, -4, -4, 3, -4, -7, -7, 0, -7, -5, -5, 2, 5], top = [12, null, 15, 19, null, 15, 12, null, 8, null, 12, 15, null, 12, 14, null, 5, null, 8, 12, null, 8, 5, null, 7, null, 11, 14, 17, 14, 11, 7];
    while (G.note < n + .25) { const i = G.step++ % 32, at = G.note - n, k = 2 ** (LEVELS[G.lv].key / 12); if (i % 2 === 0) { const f = 110 * k * 2 ** (bass[i / 2] / 12); X.tone(f, f, .2, .1, 'triangle', at); } if (top[i] !== null) { const f = 220 * k * 2 ** (top[i] / 12); X.tone(f, f, .17, .028, 'square', at); } if (i % 4 === 2) X.noise(7000, 6000, .04, .035, 'highpass', at); G.note += beat; }
  }

  function frame(now) {
    if (!G) return; raf = requestAnimationFrame(frame); const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; tick(dt); if (G) draw(); }
  function tick(dt) {
    G.pt += dt; const p = G.pt; if (G.ph !== 'aus' && G.ph !== 'titel') music();
    if (G.ph === 'aus') { if (p > 1.05) { phase('titel'); X.say('Krater-Hopser!'); [0, 4, 7, 12].forEach((n, i) => { const f = 262 * 2 ** (n / 12); X.tone(f, f, .3, .13, 'triangle', .5 + i * .13); }); } return; }
    if (G.ph === 'titel') { const o = G.off; G.off = lerp(-.45, .5, 1 - (1 - cl(p / 1.1, 0, 1)) ** 3); G.spin += (G.off - o) * W / s / G.zoom / WR; if (p > (G.words ? 2.1 : 2.9)) { G.t1 = p; phase('auf'); X.say(LOS[G.lv]); } }
    if (G.ph === 'auf') { const u = ease(p / FREE); if (!G.z0) { G.z0 = G.zoom; G.o0 = G.off; } G.alpha = 1; G.wash = p / (FREE - .3); G.zoom = lerp(G.z0, 1, u); G.off = lerp(G.o0, .24, u); if (p > FREE) { bar.classList.remove('weg'); pads.classList.remove('weg'); phase('spiel'); } }
    if (G.ph === 'ziel' && p > 2.6) finish(); if (G.ph === 'ziel' && !G.yay && G.x > G.len - .6) { G.yay = 1; [0, 4, 7, 12, 7, 12].forEach((n, i) => { const f = 392 * 2 ** (n / 12); X.tone(f, f, i === 5 ? .5 : .16, .15, 'triangle', i * .14); }); for (let i = 0; i < 3; i++) burst(G.x + 1 + i * 2, G.y + 3 + i % 2, ['#ffc41f', '#e5382f', '#7fd0f7', '#8a55cc', '#fff'], 18, 5); }
    if (G.ph === 'heim') { G.zoom = 1; G.off = lerp(G.from, 1.35, (p / 1.1) ** 2); G.spin += dt * 14; G.alpha = G.a0 * (1 - ease((p - .25) / .8)); if (p > 1.2) { if (G.go < 0) { phase('weg'); fly(false, close); } else { build(G.go); Object.assign(G, { ph: 'titel', alpha: 0, zoom: 1.55, off: -.6, words: ['Planet', String(G.lv + 1)] }); [0, 4, 7].forEach((n, i) => { const f = 330 * 2 ** (n / 12); X.tone(f, f, .25, .12, 'triangle', .3 + i * .13); }); } } return; }
    if (G.ph === 'weg') return;
    for (let n = Math.ceil(dt / .004), i = 0; i < n; i++) { step(dt / n); }
    G.camy += (Math.max(0, G.y - 2.1) * .55 - G.camy) * Math.min(1, dt * 5);
  }
  function finish() {
    phase('frage'); const st = G.hits <= 1 ? 3 : G.hits <= 4 ? 2 : 1, end = G.lv === 2; X.set((G.lv + 1) % 3); q('.ask h2').textContent = end ? 'Alle drei Planeten geschafft!' : 'Mondbasis erreicht!'; q('.st').innerHTML = [1, 2, 3].map(i => `<svg viewBox="0 0 40 40" class="${i <= st ? 'on' : ''}" aria-hidden="true"><path d="M20 3l5.2 11 12 1.5-8.9 8.2 2.4 11.9L20 29.7 9.3 35.6l2.4-11.9L2.8 15.5l12-1.5z"/></svg>`).join('');
    q('.tx').textContent = `${G.got} Kristalle gesammelt.`; q('[data-h=more]').textContent = end ? 'Noch einmal von vorn' : `Weiter zu Planet ${G.lv + 2}`; ask.hidden = false; q('[data-h=more]').focus({ preventScroll: true }); X.say(end ? 'Alle drei Planeten geschafft! Wollt ihr noch einmal spielen?' : 'Geschafft! Wollt ihr noch mehr spielen?');
  }

  /* ---------- Zeichnen ---------- */
  function draw() { const s0 = s; s *= G.zoom; try { paint(); } finally { s = s0; } }
  function paint() {
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, W, H); if (G.ph === 'aus' || G.ph === 'weg') return; const l = LEVELS[G.lv], cam = G.x - G.off * W / s, sx = x => (x - cam) * s, sy = y => gy - (y - G.camy) * s, R = cam + W / s;
    if (G.alpha > 0) { c.drawImage(sky, 0, 0, W, H);
      l.hill.forEach((k, j) => { const f = [.18, .42][j], h = [2.1, 1.1][j] * s; c.fillStyle = k; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 12; x += 12) { const u = x / s + cam * f + j * 40; c.lineTo(x, gy + G.camy * s * f - h * (.65 + .35 * Math.sin(u * .55 + j) + .18 * Math.sin(u * 1.35)) + 6); } c.lineTo(W, H); c.fill(); });
      if (R > G.len) put(S.base, sx(G.len + 5.4), sy(-.05), 1);
      for (const p of G.pits) if (p.b > cam - 1 && p.a < R + 1) { const g = c.createLinearGradient(0, sy(0), 0, sy(-3)); g.addColorStop(0, l.soil[2]); g.addColorStop(1, INK); c.fillStyle = g; c.fillRect(sx(p.a) - 2, sy(flat(p.a) + .02), (p.b - p.a) * s + 4, H); }
      const land = new Path2D(); { let open = false; for (let x = -10; x <= W + 10; x += 5) { const wx = cam + x / s, p = pit(wx); if (p) { if (open) { land.lineTo(sx(p.a), sy(flat(p.a))); land.lineTo(sx(p.a) + s * .25, H + 9); open = false; } continue; } if (!open) { const pr = G.pits.find(p => wx - p.b >= 0 && wx - p.b < 6 / s); if (pr) { land.moveTo(sx(pr.b) - s * .25, H + 9); land.lineTo(sx(pr.b), sy(flat(pr.b))); } else land.moveTo(x, H + 9); open = true; } land.lineTo(x, sy(flat(wx))); } if (open) land.lineTo(W + 10, H + 9); }
      c.fillStyle = l.soil[1]; c.fill(land); c.save(); c.clip(land); c.fillStyle = l.soil[2]; for (let i = Math.floor(cam / 1.7) - 1; i < R / 1.7 + 1; i++) { c.beginPath(); c.ellipse(sx(i * 1.7 + rnd(i) * 1.2), sy(-.75 - rnd(i + 50) * 3.4), (.16 + rnd(i + 9) * .3) * s, (.1 + rnd(i + 9) * .14) * s, 0, 0, 7); c.fill(); } c.strokeStyle = l.soil[0]; c.lineWidth = s * .42; c.lineJoin = 'round'; c.stroke(land); c.restore();
      for (let i = Math.floor(cam / 5) - 1; i < R / 5 + 1; i++) { const x = i * 5 + rnd(i + 70) * 3; if (pit(x - .5) || pit(x + .5) || x > G.len) continue; const h = (.35 + rnd(i) * .5) * s, bx = sx(x), by = sy(flat(x)) + 3; c.strokeStyle = l.hill[0]; c.lineWidth = s * .08; c.lineCap = 'round'; c.beginPath(); c.moveTo(bx, by); c.quadraticCurveTo(bx + h * .1, by - h * .6, bx + Math.sin(G.t * 1.5 + i) * s * .06, by - h); c.stroke(); c.fillStyle = l.ball[i & 1]; c.beginPath(); c.arc(bx + Math.sin(G.t * 1.5 + i) * s * .06, by - h, s * .13, 0, 7); c.fill(); }
      for (const g of G.gems) if (!g.weg && g.x > cam - 1 && g.x < R + 1) { const x = sx(g.x), y = sy(flat(g.x) + g.h) + Math.sin(G.t * 3 + g.x) * 3, w = s * .19 * (.55 + .45 * Math.abs(Math.cos(G.t * 2 + g.x))); c.beginPath(); c.moveTo(x, y - s * .27); c.lineTo(x + w, y - s * .06); c.lineTo(x, y + s * .27); c.lineTo(x - w, y - s * .06); c.closePath(); c.fillStyle = '#7be0ff'; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke(); c.fillStyle = '#fff9'; c.beginPath(); c.moveTo(x, y - s * .27); c.lineTo(x - w, y - s * .06); c.lineTo(x, y - s * .06); c.fill(); }
      for (const o of G.things) { if (o.weg === 2 || o.x < cam - 3 || o.x > R + 3) continue; const x = sx(o.x); if (o.flash > 0) c.filter = 'brightness(1.7)';
        if (o.k === 's') put(S.stone[o.n], x, sy(flat(o.x)) + 3, 1.15); else if (o.k === 'a') { put(S.alien[o.n], x, sy(o.y), 1); if (o.weg) { const y = sy(o.y + .85); c.fillStyle = '#bfefff40'; c.strokeStyle = '#ffffffcc'; c.lineWidth = 3; c.beginPath(); c.arc(x, y, s * 1.15, 0, 7); c.fill(); c.stroke(); c.lineWidth = 4; c.beginPath(); c.arc(x, y, s * .92, 3.5, 4.3); c.stroke(); } }
        else if (o.k === 'u') { if (o.y !== undefined) { c.save(); c.translate(x, sy(o.y)); c.rotate(o.weg ? Math.sin(o.t * 14) * .35 : Math.sin(o.t * 2) * .09); put(S.ufo[o.n], 0, 0, .8); c.restore(); } }
        else { const u = (G.t + o.x) % 3, y = sy(flat(o.x)); if (u > 1.7) { const h = s * 2.9 * Math.min(1, (u - 1.7) * 7) * Math.min(1, (3 - u) * 5); for (let i = 0; i < 9; i++) { const v = (i / 9 + G.t * 1.7) % 1; c.fillStyle = ['#e9fbff', '#9fe8ff', '#6fcdf0'][i % 3]; c.beginPath(); c.arc(x + Math.sin(i * 2.4 + G.t * 9) * s * .28 * (.4 + v), y - v * h, s * (.2 + v * .28), 0, 7); c.fill(); } } else if (u > 1) for (let i = 0; i < 3; i++) { c.fillStyle = '#e9fbff'; c.beginPath(); c.arc(x + (i - 1) * s * .2, y - s * (.15 + ((G.t * 2.4 + i * .33) % 1) * .5), s * .09, 0, 7); c.fill(); }
          c.fillStyle = l.soil[1]; c.beginPath(); c.moveTo(x - s * .8, y + s * .15); c.quadraticCurveTo(x - s * .3, y, x - s * .32, y - s * .22); c.lineTo(x + s * .32, y - s * .22); c.quadraticCurveTo(x + s * .3, y, x + s * .8, y + s * .15); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(x, y - s * .22, s * .32, s * .09, 0, 0, 7); c.fill(); }
        c.filter = 'none'; }
      for (const b of G.blobs) { c.fillStyle = '#8bdc4a'; c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); if (b.k === 'b') c.arc(sx(b.x), sy(b.y), s * .24, 0, 7); else c.ellipse(sx(b.x), sy(b.y + .05), s * .55, s * .15, 0, 0, 7); c.fill(); c.stroke(); }
      for (const b of G.bits) { c.globalAlpha = Math.min(1, (1 - b.t / b.d) * 1.6); c.fillStyle = b.k; c.beginPath(); c.arc(sx(b.x), sy(b.y), b.r * s, 0, 7); c.fill(); } c.globalAlpha = 1;
      c.lineCap = 'round'; for (const b of G.shots) { const x = sx(b.x), y = sy(b.y), u = Math.cos(b.a) * s * .55, v = Math.sin(b.a) * s * .55; c.strokeStyle = '#ff3d7f88'; c.lineWidth = s * .24; c.beginPath(); c.moveTo(x - u, y + v); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = s * .09; c.stroke(); }
      if (G.ph === 'auf' && G.wash < 1) { // der Planet kommt weich von rechts herein, der Buggy faehrt in ihn hinein
        const w = W * 1.1, x = lerp(W, -w, G.wash * G.wash * (1.6 - .6 * G.wash)), m = c.createLinearGradient(x, 0, x + w, 0); for (let i = 0; i <= 8; i++) m.addColorStop(i / 8, `rgba(0,0,0,${ease(i / 8)})`); c.globalCompositeOperation = 'destination-in'; c.fillStyle = m; c.fillRect(0, 0, W, H); }
      else if (G.alpha < 1) { c.globalCompositeOperation = 'destination-in'; c.fillStyle = `rgba(0,0,0,${G.alpha})`; c.fillRect(0, 0, W, H); } }
    if (G.ph === 'titel' || G.ph === 'auf' && G.wash < 1 || G.ph === 'heim') { // auf dem Weiss: blasse Bodenlinie, Steinchen und Staub ziehen vorbei
      c.globalCompositeOperation = 'destination-over'; const f = G.ph === 'titel' ? ease(G.pt / .5) : G.ph === 'heim' ? 1 - G.alpha - ease((G.pt - .8) / .35) : 1; c.globalAlpha = cl(f, 0, 1); c.lineCap = 'round'; for (let i = Math.floor(cam / 1.7) - 1; i < R / 1.7 + 1; i++) { c.fillStyle = '#e6e0ee'; c.beginPath(); c.ellipse(sx(i * 1.7 + rnd(i) * 1.2), sy(-.75 - rnd(i + 50) * 3.4), (.16 + rnd(i + 9) * .3) * s, (.1 + rnd(i + 9) * .14) * s, 0, 0, 7); c.fill(); }
      for (const b of G.bits) { c.globalAlpha = cl(f, 0, 1) * (1 - b.t / b.d); c.fillStyle = '#cfc6dc'; c.beginPath(); c.arc(sx(b.x), sy(b.y), b.r * s, 0, 7); c.fill(); } c.globalAlpha = cl(f, 0, 1); c.strokeStyle = '#d6cde2'; c.lineWidth = s * .1; c.beginPath(); for (let x = -10; x <= W + 10; x += 10) c.lineTo(x, sy(flat(cam + x / s)) + s * .05); c.stroke(); }
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    if (!(G.inv > 0 && !G.save && Math.floor(G.t * 12) % 2)) car(sx(G.x), sy(G.y), sy); if (G.save > 0) { c.fillStyle = '#bfefff33'; c.strokeStyle = '#ffffffcc'; c.lineWidth = 3; c.beginPath(); c.arc(sx(G.x), sy(G.y + .55), s * 1.75, 0, 7); c.fill(); c.stroke(); }
    if (G.ph === 'titel' || G.ph === 'auf' && G.z0 > 1.5) logo();
  }
  function car(x, y) {
    c.save(); c.translate(x, y); const u = G.sink, w = S.wheel; c.rotate(-G.a);
    const wheel = (i, far) => { const ax = [-AX, AX][i], wy = (L0 - WR - cl(u[i], -.2, .34)) * s; c.save(); c.translate(ax * s + (far ? s * .13 : 0), wy - (far ? s * .1 : 0)); if (!far) { c.strokeStyle = '#8d8794'; c.lineWidth = s * .09; c.lineCap = 'round'; c.beginPath(); const h = -wy - s * .02; for (let j = 0; j <= 6; j++) c.lineTo((j % 2 ? .1 : -.1) * s * (j && j < 6 ? 1 : 0), h * j / 6); c.stroke(); } c.rotate(G.spin); if (far) c.filter = 'brightness(.6)'; put(w, 0, 0); c.restore(); c.filter = 'none'; };
    wheel(0, 1); wheel(1, 1);
    if (G.boost) for (const ax of [-.19, .19]) { const h = s * (1.15 + Math.sin(G.t * 60 + ax) * .16); c.fillStyle = '#ff7f27'; c.beginPath(); c.moveTo((ax - .17) * s, -s * .02); c.quadraticCurveTo(ax * s, h * 2, (ax + .17) * s, -s * .02); c.fill(); c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo((ax - .09) * s, 0); c.quadraticCurveTo(ax * s, h * 1.25, (ax + .09) * s, 0); c.fill(); }
    put(S.car, 0, s * .55); wheel(0); wheel(1);
    c.save(); c.translate(-s * .22, -s * .93); c.rotate(-(G.aim - G.a)); c.translate(-G.kick * s * .12, 0); put(S.arm, 0, 0, .92); c.restore(); c.restore();
  }
  function logo() { // Buchstaben purzeln herein, das o ist ein Ringplanet
    const p = G.ph === 'titel' ? G.pt : G.t1 + G.pt, big = Math.min(W / 4.3, H * .2, 150), two = !!G.words || W < 620, words = G.words || (two ? ['Krater', 'Hopser'] : ['Krater-Hopser']), cy = gy - s / G.zoom * 2.95 * 1.55 - (two ? big * 1.05 : big * .35); c.font = `700 ${big}px Fredoka,"Trebuchet MS",sans-serif`; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; let n = 0; c.save(); if (G.ph === 'auf') { const u = cl(G.pt / 1.1, 0, 1); c.translate(0, -(u * u * u) * (cy + big * 3)); }
    words.forEach((w, r) => { const ws = [...w].map(k => c.measureText(k).width * 1.02), k = Math.min(1, W * .92 / ws.reduce((a, b) => a + b, 0)); let x = W / 2 - ws.reduce((a, b) => a + b, 0) * k / 2; [...w].forEach((ch, i) => { const u = cl((p - .45 - n * .06) / .45, 0, 1), e = u === 1 ? 1 : 1 - 2 ** (-9 * u) * Math.cos(u * 9), wv = Math.sin(p * 3 + n * .7) * big * .025; c.save(); c.translate(x + ws[i] * k / 2, Math.max(big, cy) + r * big * .92 + wv - (1 - e) * big * 2.2); c.rotate((n % 2 ? 1 : -1) * .06); c.scale(k * (u ? 1 : 0), k); const g = c.createLinearGradient(0, -big * .72, 0, 0); g.addColorStop(0, r || !two && i > 6 ? '#ffb04a' : '#b58af0'); g.addColorStop(1, r || !two && i > 6 ? '#f0562e' : '#6d3bb0');
      if (ch === 'o') { const q = big * .27; const ring = (a, b) => { c.beginPath(); c.ellipse(0, -q, q * 1.5, q * .42, -.3, a, b); c.strokeStyle = INK; c.lineWidth = q * .5; c.stroke(); c.strokeStyle = '#ffc41f'; c.lineWidth = q * .22; c.stroke(); }; ring(Math.PI, 6.283); c.fillStyle = g; c.strokeStyle = INK; c.lineWidth = big * .075; c.beginPath(); c.arc(0, -q, q, 0, 7); c.stroke(); c.fill(); ring(0, Math.PI); }
      else { c.textAlign = 'center'; c.strokeStyle = INK; c.lineWidth = big * .15; c.strokeText(ch, 0, 0); c.fillStyle = g; c.fillText(ch, 0, 0); } c.restore(); x += ws[i] * k; n++; }); }); c.restore();
  }

  /* ---------- Bedienung ---------- */
  const down = (id, k) => { held.set(id, k); sync(); if (k === 'jump') jump(); }, up = id => { if (held.delete(id)) sync(); };
  function sync() { const v = new Set(held.values()); for (const k in keys) { keys[k] = v.has(k) && (k !== 'gas' && k !== 'brake' || !!LEVELS[G.lv].pedal); q(`[data-h=${k}]`).classList.toggle('on', keys[k]); } }
  el.addEventListener('pointerdown', e => { if (!G) return; const b = e.target.closest('button'); if (b && b.dataset.h in keys) { e.preventDefault(); if (G.ph === 'spiel') down(e.pointerId, b.dataset.h); } else if (!b && G.ph === 'spiel' && e.target === cv) down(e.pointerId, e.clientX < W / 2 ? 'jump' : 'fire'); });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => up(e.pointerId)); el.addEventListener('contextmenu', e => e.preventDefault()); el.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !G) return; if (b.dataset.h === 'x') home(); else if (b.dataset.h === 'more' && G.ph === 'frage') next(); else if (b.dataset.h in keys && !e.detail && G.ph === 'spiel') { down('k', b.dataset.h); setTimeout(up, 120, 'k'); } });
  const MAP = { Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyX: 'fire', KeyF: 'fire', ControlRight: 'fire', ArrowRight: 'gas', KeyD: 'gas', ArrowLeft: 'brake', KeyA: 'brake' };
  addEventListener('keydown', e => { if (!G) return; e.stopPropagation(); if (e.code === 'Escape') return home(); const k = MAP[e.code]; if (k && G.ph === 'spiel') { e.preventDefault(); if (!e.repeat) down(e.code, k); } }, true); addEventListener('keyup', e => up(e.code), true);
  addEventListener('blur', () => { if (G) { held.clear(); sync(); } }); document.addEventListener('visibilitychange', () => { if (G && document.hidden) { held.clear(); sync(); } }); addEventListener('resize', () => { if (G) size(); });
  return { start, draw, get on() { return !!G; }, get G() { return G; }, tick, keys, jump, next, home };
};
