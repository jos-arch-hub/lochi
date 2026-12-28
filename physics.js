// Kleine Starrkörper-Physik für einen Boden mit beweglichem Loch.
// Jeder Körper hat Formen (Quader, Zylinder, Kugel) und Tastpunkte. Kontakte entstehen aus:
//  Tastpunkt gegen Boden/Lochwand, Lochrand gegen Form, Tastpunkt gegen Form eines anderen Körpers.
(function (root) {
  const SLOP = 0.008, ITER = 8;

  // Abstand eines lokalen Punkts zur Form; schreibt die Normale nach out
  function sdf(s, x, y, z, out) {
    x -= s.c[0]; y -= s.c[1]; z -= s.c[2];
    if (s.t === 'sph') {
      const l = Math.hypot(x, y, z) || 1e-6;
      out[0] = x / l; out[1] = y / l; out[2] = z / l;
      return l - s.r;
    }
    if (s.t === 'box') {
      const h = s.h, dx = Math.abs(x) - h[0], dy = Math.abs(y) - h[1], dz = Math.abs(z) - h[2];
      const sx = x < 0 ? -1 : 1, sy = y < 0 ? -1 : 1, sz = z < 0 ? -1 : 1;
      if (dx <= 0 && dy <= 0 && dz <= 0) {
        out[0] = out[1] = out[2] = 0;
        if (dx > dy && dx > dz) { out[0] = sx; return dx; }
        if (dy > dz) { out[1] = sy; return dy; }
        out[2] = sz; return dz;
      }
      const a = Math.max(dx, 0), b = Math.max(dy, 0), c = Math.max(dz, 0), l = Math.hypot(a, b, c);
      out[0] = a * sx / l; out[1] = b * sy / l; out[2] = c * sz / l;
      return l;
    }
    // Zylinder entlang der Achse s.a (0=x, 1=y, 2=z)
    const u = s.a === 0 ? x : s.a === 1 ? y : z, p = s.a === 0 ? y : x, q = s.a === 2 ? y : z;
    const l = Math.hypot(p, q) || 1e-6, dr = l - s.r, da = Math.abs(u) - s.hh, su = u < 0 ? -1 : 1;
    let nr, na, d;
    if (dr <= 0 && da <= 0) { if (dr > da) { nr = 1; na = 0; d = dr; } else { nr = 0; na = su; d = da; } }
    else { const a = Math.max(dr, 0), b = Math.max(da, 0); d = Math.hypot(a, b); nr = a / d; na = b / d * su; }
    const P = nr * p / l, Q = nr * q / l;
    if (s.a === 0) { out[0] = na; out[1] = P; out[2] = Q; }
    else if (s.a === 1) { out[0] = P; out[1] = na; out[2] = Q; }
    else { out[0] = P; out[1] = Q; out[2] = na; }
    return d;
  }

  // Aus einer Formenliste (Boden bei y=0) Schwerpunkt, Trägheit und Tastpunkte berechnen
  function prepare(shapes, density) {
    let V = 0; const com = [0, 0, 0];
    const vol = s => s.t === 'box' ? 8 * s.h[0] * s.h[1] * s.h[2] : s.t === 'sph' ? 4.19 * s.r ** 3 : 6.28 * s.r * s.r * s.hh;
    for (const s of shapes) { const v = vol(s); V += v; for (let i = 0; i < 3; i++) com[i] += v * s.c[i]; }
    for (let i = 0; i < 3; i++) com[i] /= V;
    const out = [], pts = [], I = [0, 0, 0];
    for (const s0 of shapes) {
      const s = { ...s0, c: s0.c.map((v, i) => v - com[i]) }; out.push(s);
      const m = vol(s) / V, c = s.c;
      const e = s.t === 'box' ? s.h.map(h => h * h / 3) : s.t === 'sph' ? [0, 0, 0].map(() => s.r * s.r / 5)
        : [0, 1, 2].map(i => i === s.a ? s.hh * s.hh / 3 : s.r * s.r / 4);
      for (let i = 0; i < 3; i++) { const j = (i + 1) % 3, k = (i + 2) % 3; I[i] += m * (e[j] + e[k] + c[j] ** 2 + c[k] ** 2); }
      if (s.t === 'sph') pts.push([...c, s.r]);
      else if (s.t === 'box') {
        const k = Math.min(0.05, Math.min(...s.h) * 0.3), [a, b, d] = s.h.map(h => h - k); // Ecken leicht gerundet, sonst sind bündige Stapel mehrdeutig
        for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) pts.push([c[0] + x * a, c[1] + y * b, c[2] + z * d, k]);
        if (Math.max(a, b, d) > 0.6) for (const x of [-1, 1]) for (const y of [-1, 1])
          pts.push([c[0] + x * a, c[1] + y * b, c[2], k], [c[0] + x * a, c[1], c[2] + y * d, k], [c[0], c[1] + x * b, c[2] + y * d, k]);
      } else for (let i = 0; i < 10; i++) for (const y of [-1, 1]) {
        const k = Math.min(0.05, s.r * 0.3, s.hh * 0.3), g = i * Math.PI / 5, p = (s.r - k) * Math.cos(g), q = (s.r - k) * Math.sin(g), u = y * (s.hh - k);
        const v = s.a === 0 ? [u, p, q] : s.a === 1 ? [p, u, q] : [p, q, u];
        pts.push([c[0] + v[0], c[1] + v[1], c[2] + v[2], k]);
      }
    }
    const br = Math.max(...pts.map(p => Math.hypot(p[0], p[1], p[2]) + p[3]));
    const m = V * (density || 1);
    return { shapes: out, pts, com, br, im: 1 / m, ii: I.map(v => 1 / (v * m)) };
  }

  class Body {
    constructor(def, x, y, z, yaw) {
      this.d = def; this.p = [x, y, z]; this.q = [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)];
      this.v = [0, 0, 0]; this.w = [0, 0, 0]; this.R = new Float64Array(9); this.J = new Float64Array(9);
      this.pw = new Float64Array(def.pts.length * 3);
      this.sleep = true; this.still = 0; this.gone = false; this.stuck = 0; this.update();
    }
    update() {
      const [x, y, z, w] = this.q, R = this.R, I = this.d.ii, J = this.J;
      R[0] = 1 - 2 * (y * y + z * z); R[1] = 2 * (x * y - z * w); R[2] = 2 * (x * z + y * w);
      R[3] = 2 * (x * y + z * w); R[4] = 1 - 2 * (x * x + z * z); R[5] = 2 * (y * z - x * w);
      R[6] = 2 * (x * z - y * w); R[7] = 2 * (y * z + x * w); R[8] = 1 - 2 * (x * x + y * y);
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++)
        J[i * 3 + j] = R[i * 3] * I[0] * R[j * 3] + R[i * 3 + 1] * I[1] * R[j * 3 + 1] + R[i * 3 + 2] * I[2] * R[j * 3 + 2];
      const P = this.d.pts, o = this.pw, p = this.p;
      for (let i = 0; i < P.length; i++) {
        const a = P[i];
        o[i * 3] = p[0] + R[0] * a[0] + R[1] * a[1] + R[2] * a[2];
        o[i * 3 + 1] = p[1] + R[3] * a[0] + R[4] * a[1] + R[5] * a[2];
        o[i * 3 + 2] = p[2] + R[6] * a[0] + R[7] * a[1] + R[8] * a[2];
      }
    }
    wake() { this.sleep = false; this.still = 0; }
  }

  const n = [0, 0, 0], best = [0, 0, 0];
  // tiefste Form eines Körpers an einem Weltpunkt; Normale (Welt) in best
  function probe(b, x, y, z, limit) {
    const R = b.R, p = b.p; x -= p[0]; y -= p[1]; z -= p[2];
    const lx = R[0] * x + R[3] * y + R[6] * z, ly = R[1] * x + R[4] * y + R[7] * z, lz = R[2] * x + R[5] * y + R[8] * z;
    let d = limit, hit = false;
    for (const s of b.d.shapes) {
      const e = sdf(s, lx, ly, lz, n);
      if (e < d) { d = e; hit = true; best[0] = n[0]; best[1] = n[1]; best[2] = n[2]; }
    }
    if (!hit) return null;
    const [a, c, e] = best;
    best[0] = R[0] * a + R[1] * c + R[2] * e; best[1] = R[3] * a + R[4] * c + R[5] * e; best[2] = R[6] * a + R[7] * c + R[8] * e;
    return d;
  }

  class World {
    addHole(x, z, r) { const h = { x, z, r, vx: 0, vz: 0, moved: true }; (this.holes = this.holes || []).push(h); return h; }
    // das für einen Körper maßgebliche Loch: das mit dem nächsten Rand
    pick(b) {
      let m = null, d = 1e9; for (const h of this.holes) { const e = Math.hypot(b.p[0] - h.x, b.p[2] - h.z) - h.r; if (e < d) { d = e; m = h; } }
      return b.h = m;
    }
    constructor(arena) { this.arena = arena; this.bodies = []; this.g = 26; this.hole = this.addHole(0, 0, 1); this.onSwallow = null; this.trainSpeed = 1.8; this.gaps = []; this.tv = {}; this.onBrake = null; this.dinoSpeed = 3.6; this.onHit = null; }
    contact(a, b, x, y, z, nx, ny, nz, pen, dt, fixed) {
      const c = { a, b, nx, ny, nz, jn: 0, j1: 0, j2: 0, wall: 0 };
      c.ra = [x - a.p[0], y - a.p[1], z - a.p[2]]; c.rb = b ? [x - b.p[0], y - b.p[1], z - b.p[2]] : null;
      if (!b && !fixed) c.wall = a.h.vx * nx + a.h.vz * nz;
      const l = Math.abs(nx) > 0.7 ? [ny, -nx, 0] : [0, nz, -ny], k = Math.hypot(...l) || 1;
      c.t1 = [l[0] / k, l[1] / k, l[2] / k];
      const t = c.t1; c.t2 = [ny * t[2] - nz * t[1], nz * t[0] - nx * t[2], nx * t[1] - ny * t[0]];
      c.n = [nx, ny, nz];
      c.mn = 1 / this.mass(c, c.n); c.m1 = 1 / this.mass(c, c.t1); c.m2 = 1 / this.mass(c, c.t2);
      const vn = this.rel(c, c.n) - c.wall, e = Math.max(a.d.bounce || 0, b ? b.d.bounce || 0 : 0);
      c.bias = Math.min(2.2, Math.max(0, pen - SLOP) * 0.18 / dt) + (vn < -1.2 ? -vn * e : 0);
      c.mu = b || ny > 0.6 ? 0.45 : 0.04; // Lochwand ist glatt, damit nichts verkeilt
      if (vn < -3 && this.onHit) this.onHit(a, -vn);
      this.cs.push(c);
    }
    mass(c, d) {
      const f = (b, r) => {
        if (!b || b.sleep || b.rail) return 0; // Züge auf Schienen sind nicht zu verschieben
        const x = r[1] * d[2] - r[2] * d[1], y = r[2] * d[0] - r[0] * d[2], z = r[0] * d[1] - r[1] * d[0], J = b.J;
        return b.d.im + x * (J[0] * x + J[1] * y + J[2] * z) + y * (J[3] * x + J[4] * y + J[5] * z) + z * (J[6] * x + J[7] * y + J[8] * z);
      };
      return f(c.a, c.ra) + f(c.b, c.rb) || 1e9;
    }
    rel(c, d) {
      const f = (b, r) => {
        const v = b.v, w = b.w;
        return (v[0] + w[1] * r[2] - w[2] * r[1]) * d[0] + (v[1] + w[2] * r[0] - w[0] * r[2]) * d[1] + (v[2] + w[0] * r[1] - w[1] * r[0]) * d[2];
      };
      return f(c.a, c.ra) - (c.b ? f(c.b, c.rb) : 0);
    }
    push(b, r, d, j) {
      if (b.sleep || b.rail) return;
      const v = b.v, w = b.w, J = b.J, m = j * b.d.im;
      v[0] += d[0] * m; v[1] += d[1] * m; v[2] += d[2] * m;
      const x = (r[1] * d[2] - r[2] * d[1]) * j, y = (r[2] * d[0] - r[0] * d[2]) * j, z = (r[0] * d[1] - r[1] * d[0]) * j;
      w[0] += J[0] * x + J[1] * y + J[2] * z; w[1] += J[3] * x + J[4] * y + J[5] * z; w[2] += J[6] * x + J[7] * y + J[8] * z;
    }
    ground(b, dt) {
      const h = b.h, P = b.d.pts, W = b.pw, A = this.arena;
      const dx = b.p[0] - h.x, dz = b.p[2] - h.z, dist = Math.hypot(dx, dz), near = dist < h.r + b.d.br;
      for (let i = 0; i < P.length; i++) {
        const x = W[i * 3], y = W[i * 3 + 1], z = W[i * 3 + 2], r = P[i][3];
        const o = Math.hypot(x, z);
        if (o + r > A && y > 0) this.contact(b, null, x + x / o * r, y, z + z / o * r, -x / o, 0, -z / o, o + r - A, dt, true); // Teppichrand steht still
        if (y - r > 0) continue;
        if (!near) { this.contact(b, null, x, y - r, z, 0, 1, 0, r - y, dt); continue; }
        const ex = x - h.x, ez = z - h.z, d = Math.hypot(ex, ez) || 1e-6, up = r - y, wall = d + r - h.r;
        if (y < 0 && wall > 0 && (wall < up || d < h.r)) this.contact(b, null, x + ex / d * r, y, z + ez / d * r, -ex / d, 0, -ez / d, wall, dt);
        else if (d > h.r) this.contact(b, null, x, y - r, z, 0, 1, 0, up, dt);
      }
      if (!near || Math.abs(b.p[1]) > b.d.br) return;
      // Lochrand: Punkte auf der Kante, die im Körper stecken
      const full = dist < b.d.br * 0.7 || b.d.br > h.r, N = full ? 16 : 11, g = Math.atan2(dz, dx);
      const span = full ? Math.PI : Math.asin(Math.min(1, b.d.br / Math.max(dist, h.r, b.d.br)));
      for (let i = 0; i < N; i++) {
        const a = g + (full ? i * 2 * Math.PI / N : span * (i * 2 / (N - 1) - 1));
        const x = h.x + Math.cos(a) * h.r, z = h.z + Math.sin(a) * h.r;
        if (Math.hypot(x, z) > A) continue;
        const d = probe(b, x, 0, z, 0);
        // Normale nie nach unten: die Kante trägt, sie zieht nicht
        if (d !== null && best[1] < 0.3) this.contact(b, null, x, 0, z, -best[0], -best[1], -best[2], -d, dt);
      }
    }
    pair(a, b, dt) {
      const br = a.d.br + b.d.br + 0.02, x = a.p[0] - b.p[0], y = a.p[1] - b.p[1], z = a.p[2] - b.p[2];
      if (x * x + y * y + z * z > br * br) return;
      if (b.sleep || a.sleep) {
        const s = a.sleep ? b : a, o = a.sleep ? a : b;
        if (Math.hypot(...s.v) + Math.hypot(...s.w) * 0.4 > 0.35 && this.touch(s, o)) o.wake();
      }
      for (const [p, q] of [[a, b], [b, a]]) {
        const P = p.d.pts, W = p.pw, r2 = q.d.br;
        for (let i = 0; i < P.length; i++) {
          const r = P[i][3], X = W[i * 3], Y = W[i * 3 + 1], Z = W[i * 3 + 2];
          if ((X - q.p[0]) ** 2 + (Y - q.p[1]) ** 2 + (Z - q.p[2]) ** 2 > (r2 + r) ** 2) continue;
          const d = probe(q, X, Y, Z, r);
          if (d !== null) this.contact(p, q, X - best[0] * r, Y - best[1] * r, Z - best[2] * r, best[0], best[1], best[2], r - d, dt);
        }
      }
    }
    touch(a, b) {
      for (const [p, q] of [[a, b], [b, a]]) for (let i = 0; i < p.d.pts.length; i++)
        if (probe(q, p.pw[i * 3], p.pw[i * 3 + 1], p.pw[i * 3 + 2], p.d.pts[i][3] + 0.04) !== null) return true;
      return false;
    }
    // Fehlt vor oder unter dem Zug ein Stück Schiene oder steht dort ein anderer Zug, bremst er und bleibt stehen
    trains(dt) {
      const on = this.bodies.filter(b => b.rail && !b.gone), half = b => b.d.half || (b.d.half = Math.max(...b.d.pts.map(p => Math.abs(p[0])))), rest = x => { x %= 6.2832; return x < 0 ? x + 6.2832 : x; }, stop = {};
      for (const b of on) { const t = b.rail, l = half(b), free = (ang, w) => { const d = rest(ang - t.ang) * t.r; return d > l + w + 0.55 && d < 6.2832 * t.r - l - w; }; // Abstand nach vorn, einmal herum
        if (this.gaps.some(g => !free(g, 0.1)) || on.some(o => o.rail.train !== t.train && !free(o.rail.ang, half(o)))) stop[t.train] = true; }
      for (const b of on) { const n = b.rail.train; if (n in stop) continue; stop[n] = false; }
      for (const n in stop) { const v = this.tv[n] === undefined ? this.trainSpeed : this.tv[n]; if (stop[n] && v === this.trainSpeed && this.onBrake) this.onBrake(+n); this.tv[n] = stop[n] ? Math.max(0, v - this.trainSpeed / 0.45 * dt) : Math.min(this.trainSpeed, v + this.trainSpeed * dt); }
    }
    // Zug: fährt im Kreis, bis das Loch einen Wagen holt; alles dahinter bleibt dann stehen
    drive(b, dt) {
      const h = this.pick(b), t = b.rail, d = Math.hypot(b.p[0] - h.x, b.p[2] - h.z);
      if (b.d.need <= h.r && d < h.r + 0.5) {
        for (const o of this.bodies) if (o.rail && o.rail.train === t.train && o.rail.idx >= t.idx) { o.off = o.rail; if (o !== b) o.rail = null; }
        b.rail = null; return;
      }
      const s = this.tv[t.train]; t.ang += s / t.r * dt; this.place(b);
      const a = t.ang;
      b.v[0] = -Math.sin(a) * s; b.v[1] = 0; b.v[2] = Math.cos(a) * s; b.w[0] = b.w[2] = 0; b.w[1] = -s / t.r;
    }
    place(b) {
      const t = b.rail, a = t.ang, y = Math.atan2(-Math.cos(a), -Math.sin(a));
      b.p[0] = Math.cos(a) * t.r; b.p[1] = b.d.com[1]; b.p[2] = Math.sin(a) * t.r;
      b.q[0] = b.q[2] = 0; b.q[1] = Math.sin(y / 2); b.q[3] = Math.cos(y / 2); b.sleep = false; b.update();
    }
    // Dinos hüpfen vor dem Loch davon
    flee(b, dt) {
      const h = b.h, x = b.p[0] - h.x, z = b.p[2] - h.z, d = Math.hypot(x, z) || 1;
      b.hop = (b.hop || 0) - dt;
      if (b.hop > 0 || d > h.r + 4.5 || d < h.r + 0.2 || b.R[4] < 0.9 || Math.abs(b.p[1] - b.d.com[1]) > 0.08) return;
      const o = Math.hypot(b.p[0], b.p[2]) || 1, e = Math.max(0, (o - this.arena + 5) / 3); // am Rand nach innen abbiegen
      const side = (x * b.p[2] - z * b.p[0]) > 0 ? 1 : -1;
      let X = x / d - e * b.p[0] / o + e * side * b.p[2] / o * 0.6, Z = z / d - e * b.p[2] / o - e * side * b.p[0] / o * 0.6; const l = Math.hypot(X, Z) || 1; X /= l; Z /= l;
      let turn = Math.atan2(-Z, X) - Math.atan2(-b.R[6], b.R[0]); turn = Math.atan2(Math.sin(turn), Math.cos(turn));
      b.wake(); b.hop = 0.34; b.v[0] = X * this.dinoSpeed; b.v[1] = 3 * Math.sqrt(this.g / 26); b.v[2] = Z * this.dinoSpeed;
      b.w[0] = b.w[2] = 0; b.w[1] = Math.max(-7, Math.min(7, turn / 0.24 * Math.sqrt(this.g / 26)));
      if (this.onHop) this.onHop(b);
    }
    step(dt) {
      const G = this.g, B = this.bodies; this.cs = []; this.trains(dt);
      for (const b of B) {
        const h = b.gone ? b.h : this.pick(b);
        if (b.gone) { // schon geschluckt: fällt mit dem Loch weiter in die Tiefe
          b.v[1] -= G * dt; b.p[0] += h.vx * dt; b.p[2] += h.vz * dt;
          const e = h.r * 0.6, x = b.p[0] - h.x, z = b.p[2] - h.z, l = Math.hypot(x, z);
          if (l > e) { b.p[0] -= x * dt * 5; b.p[2] -= z * dt * 5; }
          continue;
        }
        if (b.rail) { this.drive(b, dt); if (b.rail) continue; }
        if (b.d.flee) this.flee(b, dt);
        const x = h.x - b.p[0], z = h.z - b.p[2], l = Math.hypot(x, z), over = l < h.r + b.d.br;
        if (b.sleep && over && h.moved) b.wake();
        if (b.sleep) continue;
        b.v[1] -= G * dt;
        if (over && b.d.need <= h.r && l < h.r) { // passt hinein: leichter Sog zur Mitte
          const s = 9 * dt / (l || 1); b.v[0] += x * s; b.v[2] += z * s; b.v[1] -= 6 * dt;
        }
        if (over && b.p[1] < 0.05 && b.d.need > h.r) { if ((b.stuck += dt) > 1.6) { b.stuck = 0; b.v[1] = 9; b.v[0] -= x * 1.5; b.v[2] -= z * 1.5; b.w[0] += 2; } }
        else if (over && b.d.need <= h.r && l < h.r * 0.6) { // passt, klemmt aber: nach kurzer Zeit durchrutschen
          if ((b.stuck += dt) > 1.1) { b.gone = true; if (this.onSwallow) this.onSwallow(b, b.h); continue; }
        } else b.stuck = 0;
        const f = 1 - 0.25 * dt, g = 1 - (b.d.roll || 0.8) * dt;
        for (let i = 0; i < 3; i++) { b.v[i] *= f; b.w[i] *= g; }
      }
      for (let i = 0; i < B.length; i++) {
        const a = B[i]; if (a.gone) continue;
        for (let j = i + 1; j < B.length; j++) { const b = B[j]; if (!b.gone && !(a.sleep && b.sleep) && !(a.rail && b.rail)) this.pair(a, b, dt); }
      }
      for (const b of B) if (!b.gone && !b.sleep && !b.rail) this.ground(b, dt);
      const C = this.cs;
      for (let k = 0; k < ITER; k++) for (const c of C) {
        let j = (c.bias + c.wall - this.rel(c, c.n)) * c.mn, o = c.jn;
        c.jn = Math.max(0, o + j); j = c.jn - o; this.push(c.a, c.ra, c.n, j); if (c.b) this.push(c.b, c.rb, c.n, -j);
        const m = c.mu * c.jn;
        j = -this.rel(c, c.t1) * c.m1; o = c.j1; c.j1 = Math.max(-m, Math.min(m, o + j)); j = c.j1 - o;
        this.push(c.a, c.ra, c.t1, j); if (c.b) this.push(c.b, c.rb, c.t1, -j);
        j = -this.rel(c, c.t2) * c.m2; o = c.j2; c.j2 = Math.max(-m, Math.min(m, o + j)); j = c.j2 - o;
        this.push(c.a, c.ra, c.t2, j); if (c.b) this.push(c.b, c.rb, c.t2, -j);
      }
      for (const b of B) {
        if (b.rail || b.sleep && !b.gone) continue;
        const { p, q, v, w } = b, s = Math.hypot(...v), t = Math.hypot(...w);
        if (s > 22) for (let i = 0; i < 3; i++) v[i] *= 22 / s;
        if (t > 16) for (let i = 0; i < 3; i++) w[i] *= 16 / t;
        for (let i = 0; i < 3; i++) p[i] += v[i] * dt;
        const [x, y, z, e] = q, k = dt / 2;
        q[0] += k * (w[0] * e + w[1] * z - w[2] * y); q[1] += k * (w[1] * e + w[2] * x - w[0] * z);
        q[2] += k * (w[2] * e + w[0] * y - w[1] * x); q[3] -= k * (w[0] * x + w[1] * y + w[2] * z);
        const l = Math.hypot(...q); for (let i = 0; i < 4; i++) q[i] /= l;
        b.update();
        if (b.gone) continue;
        if (s < 0.22 && t < 0.35 && p[1] > 0) { if ((b.still += dt) > 0.45) { b.sleep = true; v.fill(0); w.fill(0); } } else b.still = 0;
        let top = -1e9; for (let i = 0; i < b.d.pts.length; i++) top = Math.max(top, b.pw[i * 3 + 1] + b.d.pts[i][3]);
        if (top < -0.12) { b.gone = true; if (this.onSwallow) this.onSwallow(b, b.h); }
      }
      this.bodies = B.filter(b => b.p[1] > -14);
      for (const h of this.holes) h.moved = false;
    }
  }
  root.Phys = { World, Body, prepare };
})(typeof window === 'undefined' ? globalThis : window);
