// Spielzeug: Kollisionsformen (hit), Aussehen (look) und nötiger Lochradius (need). Boden liegt bei y=0.
(function (root) {
  const box = (w, h, d, x, y, z) => ({ t: 'box', h: [w / 2, h / 2, d / 2], c: [x, y, z] });
  const sph = (r, x, y, z) => ({ t: 'sph', r, c: [x, y, z] });
  const cyl = (r, l, x, y, z, a = 1) => ({ t: 'cyl', r, hh: l / 2, a, c: [x, y, z] });
  const RED = '#e5382f', YEL = '#ffc41f', BLU = '#2367d1', GRN = '#2ba860', ORA = '#ff7f27', WHT = '#fff8ea', INK = '#2a2130', PNK = '#ff7da8', SKY = '#58bff0', WOD = '#dda768';
  const eyes = (x, y, z, s) => [['sph', INK, s, -x, y, z], ['sph', INK, s, x, y, z]];
  const wheels = (xs, z, q, c) => xs.flatMap(x => [z, -z].flatMap(k => [['cyl', INK, q, q, .16, x, q, k, 2], ['cyl', c, q * .6, q * .6, .2, x, q, k, 2]]));
  // ['ring',Farbe,Radius,Dicke,x,y,z] ['tube',Farbe,[[x,y,z,Radius],...]]
  // look-Teile: ['box',Farbe,b,h,t,x,y,z,Rundung] ['sph',Farbe,r,x,y,z,[Streckung]] ['cyl',Farbe,rOben,rUnten,Länge,x,y,z,Achse]
  root.Toys = {
    murmel: { one: 'Murmel', many: 'Murmeln', need: .4, bounce: .4, roll: 1.4, colors: [SKY, GRN, RED, YEL], hit: [sph(.3, 0, .3, 0)],
      look: c => [['sph', c, .3, 0, .3, 0], ['sph', WHT, .302, 0, .3, 0, [.3, 1.003, 1.003]]] },
    wuerfel: { one: 'Würfel', many: 'Würfel', need: .52, colors: [WHT, RED, WHT], hit: [box(.66, .66, .66, 0, .33, 0)],
      look: c => { const o = c === WHT ? INK : WHT, a = .335, p = [['box', c, .66, .66, .66, 0, .33, 0, .09]], d = .17, r = .062;
        const dot = (x, y, z) => p.push(['sph', o, r, x, y + .33, z, [Math.abs(x) === a ? .25 : 1, Math.abs(y) === a ? .25 : 1, Math.abs(z) === a ? .25 : 1]]);
        for (const [u, v] of [[-d, -d], [d, d], [0, 0], [-d, d], [d, -d]]) { dot(u, a, v); dot(a, u, v); }
        for (const [u, v] of [[-d, -d], [d, d], [0, 0]]) dot(u, v, a);
        for (const [u, v] of [[-d, -d], [d, d]]) dot(-a, u, v);
        dot(0, 0, -a); return p; } },
    stein: { one: 'Baustein', many: 'Bausteine', need: .72, colors: [RED, BLU, YEL, GRN], hit: [box(1.2, .6, .7, 0, .3, 0)],
      look: c => [['box', c, 1.2, .6, .7, 0, .3, 0, .05], ...[-.36, 0, .36].flatMap(x => [-.17, .17].map(z => ['cyl', c, .12, .12, .1, x, .64, z]))] },
    stift: { one: 'Buntstift', many: 'Buntstifte', need: .7, roll: 1.5, colors: [RED, BLU, GRN, ORA, PNK], hit: [cyl(.15, 2, 0, .15, 0, 0)],
      look: c => [['cyl', c, .15, .15, 1.6, -.2, .15, 0, 0, 6], ['cyl', WOD, .06, .15, .28, .74, .15, 0, 0, 12], ['cyl', c, .01, .06, .13, .945, .15, 0, 0, 10]] },
    radierer: { one: 'Radierer', many: 'Radierer', need: .8, density: .8, colors: [RED], hit: [box(1.3, .42, .62, 0, .21, 0)],
      look: c => [['box', c, .72, .42, .62, -.3, .21, 0, .1], ['box', BLU, .72, .42, .62, .3, .21, 0, .1], ['box', WHT, .3, .45, .65, 0, .215, 0, .03]] },
    spray: { one: 'Sprühdose', many: 'Sprühdosen', art: 'eine', need: .85, density: .6, colors: [RED, BLU, GRN, ORA, PNK], hit: [cyl(.4, 1.45, 0, .725, 0), cyl(.2, .5, 0, 1.7, 0)],
      look: c => [['cyl', c, .4, .4, 1.3, 0, .72, 0], ['cyl', '#cfd6dd', .42, .42, .1, 0, .05, 0], ['cyl', WHT, .408, .408, .34, 0, .72, 0], ['lathe', '#cfd6dd', [[.42, 1.34], [.42, 1.42], [.34, 1.54], [.2, 1.62], [0, 1.64]]], ['cyl', WHT, .14, .17, .3, 0, 1.76, 0], ['cyl', INK, .045, .045, .06, .14, 1.8, 0, 0, 10], ...[[-.12, .1], [.02, .16], [.14, .07]].map(([y, q], i) => ['sph', [YEL, BLU, GRN][i], q * .6, .3, .72 + y, .3 - i * .05])] },
    kegel: { one: 'Kegel', many: 'Kegel', need: .6, colors: [WHT], hit: [cyl(.3, .3, 0, .15, 0), sph(.4, 0, .7, 0), sph(.25, 0, 1.6, 0), cyl(.18, .6, 0, 1.25, 0)],
      look: c => [['lathe', c, [[0, 0], [.28, 0], [.36, .3], [.42, .65], [.34, 1], [.2, 1.25], [.18, 1.38], [.25, 1.6], [.2, 1.8], [.08, 1.88], [0, 1.89]]], ['cyl', RED, .205, .235, .07, 0, 1.21, 0], ['cyl', RED, .19, .19, .07, 0, 1.36, 0]] },
    ente: { one: 'Ente', many: 'Enten', need: .95, colors: [YEL], hit: [sph(.6, 0, .55, 0), sph(.4, 0, 1.3, .25), sph(.3, 0, .72, -.62)],
      look: c => [['sph', c, .72, 0, .6, -.05, [.9, .82, 1.15]], ['sph', c, .43, 0, 1.32, .28], ['sph', c, .3, 0, .85, -.72, [.8, .7, 1.1]], ['sph', ORA, .2, 0, 1.24, .7, [1, .45, 1.1]], ['sph', '#f5ae00', .4, -.6, .68, -.12, [.3, .65, 1]], ['sph', '#f5ae00', .4, .6, .68, -.12, [.3, .65, 1]], ...eyes(.2, 1.44, .62, .065)] },
    vogel: { one: 'Supervogel', acc: 'Supervogel', many: 'Supervögel', need: 1.15, density: .5, colors: ['#17b3a3'], hit: [box(.8, .7, .6, 0, .35, 0), box(.95, .85, .6, 0, 1.1, 0), sph(.47, 0, 1.95, 0), box(2.1, .3, .3, 0, 1.4, 0)], // Mensch im Vogelkostüm
      look: c => [['box', c, .82, .9, .56, 0, 1.12, 0, .2], ['box', PNK, .84, .14, .58, 0, .76, 0, .05], ['gem', YEL, .2, 0, 1.24, .27],
        ['sph', '#f3c19a', .43, 0, 1.93, .05], ['sph', c, .49, 0, 2, -.08, [1, 1, .95]], ['tube', c, [[-.4, 1.72, .12, .1], [-.2, 1.56, .24, .1], [0, 1.53, .28, .1], [.2, 1.56, .24, .1], [.4, 1.72, .12, .1]]],
        ['cyl', ORA, .02, .2, .42, 0, 2.27, .5, 2, 16], ['box', PNK, .66, .19, .16, 0, 1.99, .4, .07], ['sph', WHT, .1, -.16, 1.99, .45], ['sph', WHT, .1, .16, 1.99, .45], ...eyes(.15, 1.99, .54, .05), ['sph', '#e8a57c', .06, 0, 1.87, .48], ['tube', '#a63d2f', [[-.13, 1.77, .43, .025], [0, 1.72, .46, .03], [.13, 1.77, .43, .025]]],
        ...[-1, 0, 1].map(i => ['tube', [YEL, PNK, YEL][i + 1], [[i * .07, 2.42, -.08, .09], [i * .17, 2.62, -.14, .1], [i * .3, 2.78 - Math.abs(i) * .1, -.24, .03]]]),
        ...[-1, 1].flatMap(x => [['tube', c, [[x * .34, 1.42, 0, .16], [x * .72, 1.44, .02, .14], [x * 1.05, 1.66, .06, .12]]], ['sph', '#f3c19a', .15, x * 1.12, 1.76, .07], ...[0, 1, 2].map(i => ['tube', [YEL, ORA, PNK][i], [[x * (.52 + i * .2), 1.4 + i * .07, -.04, .1], [x * (.58 + i * .23), 1.12 + i * .1, -.07, .12], [x * (.6 + i * .27), .86 + i * .16, -.1, .04]]]), ['cyl', c, .17, .16, .5, x * .22, .5, 0], ['cyl', ORA, .2, .19, .22, x * .22, .26, 0], ['box', ORA, .32, .2, .5, x * .22, .1, .08, .08]]),
        ['box', PNK, .95, 1.15, .07, 0, .92, -.4, .03], ['box', PNK, .7, .16, .3, 0, 1.52, -.25, .06]] },
    ball: { one: 'Ball', many: 'Bälle', need: 1, bounce: .6, roll: .9, density: .35, colors: [RED, BLU, ORA], hit: [sph(.85, 0, .85, 0)],
      look: c => [['beach', c, .85, 0, .85, 0]] },
    buch: { one: 'Buch', many: 'Bücher', need: 1.35, colors: [BLU, RED, GRN], hit: [box(2.2, .5, 1.6, 0, .25, 0)],
      look: c => [['box', c, 2.2, .09, 1.6, 0, .045, 0, .02], ['box', c, 2.2, .09, 1.6, 0, .455, 0, .02], ['box', c, .1, .5, 1.6, -1.05, .25, 0, .02], ['box', WHT, 2.02, .34, 1.48, .02, .25, 0, .01], ['box', YEL, 1.1, .02, .5, .1, .505, 0, .005], ['cyl', WHT, .16, .16, .02, .1, .52, 0]] },
    auto: { one: 'Auto', many: 'Autos', need: 1.45, colors: [RED, YEL, SKY], hit: [box(2.5, .6, 1.3, 0, .62, 0), box(1.3, .55, 1.1, -.1, 1.2, 0), cyl(.36, 1.4, -.8, .36, 0, 2), cyl(.36, 1.4, .8, .36, 0, 2)],
      look: c => [['box', c, 2.5, .6, 1.3, 0, .64, 0, .16], ['box', c, 1.3, .6, 1.12, -.1, 1.2, 0, .16], ['box', '#2b4a6b', 1.34, .32, .86, -.1, 1.2, 0, .05], ['box', '#2b4a6b', .9, .32, 1.16, -.1, 1.2, 0, .05], ['box', WHT, .12, .16, 1.32, 1.2, .45, 0, .04], ['sph', WHT, .13, 1.22, .72, .4], ['sph', WHT, .13, 1.22, .72, -.4],
        ...[[-.8, .62], [.8, .62], [-.8, -.62], [.8, -.62]].flatMap(([x, z]) => [['cyl', INK, .36, .36, .26, x, .36, z, 2], ['cyl', WHT, .17, .17, .3, x, .36, z, 2]])] },
    teddy: { one: 'Teddy', many: 'Teddys', need: 1.6, density: .5, colors: ['#b8703a', '#8c5230'], hit: [sph(.95, 0, .95, 0), sph(.72, 0, 2.3, .05), sph(.38, -.6, .4, .85), sph(.38, .6, .4, .85), sph(.3, -1, 1.3, .3), sph(.3, 1, 1.3, .3)],
      look: c => [['sph', c, 1, 0, .98, 0, [1, 1, .92]], ['sph', '#f0c692', .68, 0, .95, .42, [1, 1.05, .8]], ['sph', c, .76, 0, 2.3, .05], ['sph', c, .28, -.56, 2.92, 0], ['sph', c, .28, .56, 2.92, 0], ['sph', '#f0c692', .17, -.56, 2.92, .17], ['sph', '#f0c692', .17, .56, 2.92, .17], ['sph', '#f0c692', .34, 0, 2.14, .62, [1.1, .85, .8]], ['sph', INK, .11, 0, 2.28, .9], ...eyes(.27, 2.5, .69, .08),
        ['sph', c, .4, -.6, .4, .85], ['sph', c, .4, .6, .4, .85], ['sph', '#f0c692', .24, -.6, .42, 1.06], ['sph', '#f0c692', .24, .6, .42, 1.06], ['sph', c, .36, -.96, 1.3, .3, [.8, 1.25, .9]], ['sph', c, .36, .96, 1.3, .3, [.8, 1.25, .9]], ['sph', RED, .24, -.22, 1.66, .72, [1, .65, .5]], ['sph', RED, .24, .22, 1.66, .72, [1, .65, .5]]] },
    trommel: { one: 'Trommel', many: 'Trommeln', need: 1.9, density: .5, colors: [RED, BLU], hit: [cyl(1.6, 1.7, 0, .85, 0)],
      look: c => [['cyl', c, 1.52, 1.52, 1.5, 0, .85, 0], ['cyl', YEL, 1.62, 1.62, .24, 0, .12, 0], ['cyl', YEL, 1.62, 1.62, .24, 0, 1.56, 0], ['cyl', WHT, 1.5, 1.5, .05, 0, 1.69, 0], ...Array.from({ length: 12 }, (_, i) => ['rope', WHT, i])] },
    hihat: { one: 'Hi-Hat', many: 'Hi-Hats', need: 1.5, density: .6, colors: [RED, BLU], hit: [cyl(.8, .2, 0, .1, 0), cyl(.12, 1.8, 0, 1, 0), cyl(1.05, .3, 0, 1.95, 0), cyl(.06, .4, 0, 2.3, 0)],
      look: c => [...[0, 1, 2].map(i => ['tube', '#aab2ba', [[0, .75, 0, .07], [Math.sin(i * 2.094) * .4, .42, Math.cos(i * 2.094) * .4, .06], [Math.sin(i * 2.094) * .78, .07, Math.cos(i * 2.094) * .78, .08]]]), ['box', c, .34, .08, .8, 0, .1, .45, .03], ['cyl', '#aab2ba', .07, .07, 1.7, 0, 1, 0], ['cyl', c, .13, .13, .3, 0, 1.1, 0],
        ['lathe', '#f2b632', [[0, 1.72], [.24, 1.74], [.34, 1.82], [1.05, 1.9], [1.05, 1.93], [.3, 1.9], [0, 1.88]]], ['lathe', YEL, [[0, 2.02], [.3, 2], [1.05, 1.97], [1.05, 2], [.34, 2.09], [.24, 2.18], [0, 2.2]]], ['cyl', '#aab2ba', .045, .045, .5, 0, 2.3, 0], ['cyl', c, .12, .12, .12, 0, 2.27, 0]] },
    bass: { one: 'Basstrommel', many: 'Basstrommeln', art: 'eine', need: 2.1, density: .4, colors: [RED, BLU], hit: [cyl(1.45, 1.5, 0, 1.5, 0, 2), box(2.6, .2, 1.3, 0, .1, 0)],
      look: c => [['cyl', c, 1.4, 1.4, 1.4, 0, 1.5, 0, 2, 40], ...[-.68, .68].flatMap(z => [['cyl', YEL, 1.5, 1.5, .2, 0, 1.5, z, 2, 40], ['cyl', WHT, 1.32, 1.32, .06, 0, 1.5, z * 1.14, 2, 40]]), ['cyl', c, .62, .62, .04, 0, 1.5, .82, 2, 32], ['cyl', YEL, .36, .36, .06, 0, 1.5, .83, 2, 24],
        ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => ['cyl', '#aab2ba', .07, .07, 1.3, Math.sin(i * .785 + .39) * 1.45, 1.5 + Math.cos(i * .785 + .39) * 1.45, 0, 2, 8]), ...[-1, 1].map(x => ['tube', '#aab2ba', [[x * 1.05, .75, .2, .09], [x * 1.2, .4, .4, .09], [x * 1.3, .08, .6, .1]]])] },
    becken: { one: 'Becken', many: 'Becken', art: 'ein', need: 1.7, density: .6, colors: [BLU, RED], hit: [cyl(.85, .2, 0, .1, 0), cyl(.12, 2.4, 0, 1.3, 0), cyl(1.3, .2, 0, 2.55, 0)],
      look: c => [...[0, 1, 2].map(i => ['tube', '#aab2ba', [[0, .8, 0, .07], [Math.sin(i * 2.094) * .42, .45, Math.cos(i * 2.094) * .42, .06], [Math.sin(i * 2.094) * .82, .07, Math.cos(i * 2.094) * .82, .08]]]), ['cyl', '#aab2ba', .07, .07, 2.1, 0, 1.4, 0], ['cyl', c, .13, .13, .3, 0, 1.4, 0],
        ['lathe', '#f2b632', [[0, 2.68], [.2, 2.66], [.34, 2.55], [.9, 2.49], [1.32, 2.41], [1.32, 2.45], [.9, 2.54], [.36, 2.62], [.22, 2.74], [0, 2.76]]], ['cyl', c, .11, .11, .12, 0, 2.8, 0], ['cyl', '#aab2ba', .045, .045, .3, 0, 2.85, 0]] },
    triangel: { one: 'Triangel', many: 'Triangeln', art: 'eine', need: 1.15, density: .8, colors: ['#b9c0d4'], hit: [box(1.9, .24, .5, 0, .12, 0), ...[0, 1, 2, 3, 4].flatMap(i => [-1, 1].map(x => sph(.14, x * (.9 - i * .2), .3 + i * .34, 0)))],
      look: c => [['tube', c, [[.62, .13, 0, .11], [.1, .13, 0, .11], [-.75, .13, 0, .11], [-.98, .2, 0, .11], [-.88, .42, 0, .11], [-.45, 1.15, 0, .11], [-.12, 1.72, 0, .11], [0, 1.82, 0, .11], [.12, 1.72, 0, .11], [.45, 1.15, 0, .11], [.8, .55, 0, .11]]],
        ['tube', RED, [[0, 1.78, 0, .035], [.09, 2, 0, .035], [0, 2.14, 0, .035], [-.09, 2, 0, .035], [0, 1.78, 0, .035]]], ['cyl', '#aab2ba', .05, .05, 1.1, .1, .12, .3, 0, 10], ['cyl', RED, .085, .085, .4, -.55, .12, .3, 0, 12], ['box', RED, .5, .08, .5, -.2, .04, 0, .03]] },
    kuhglocke: { one: 'Kuhglocke', many: 'Kuhglocken', art: 'eine', need: 1.05, density: .8, colors: ['#e0a92e'], hit: [cyl(.74, .5, 0, .25, 0), cyl(.55, .8, 0, .9, 0), sph(.2, 0, 1.62, 0)],
      look: c => [['lathe', c, [[0, 1.36], [.26, 1.34], [.46, 1.2], [.53, .95], [.58, .55], [.68, .24], [.8, .06], [.8, 0], [.7, .02], [0, .1]]], ['cyl', WHT, .56, .6, .14, 0, .72, 0], ['tube', RED, [[-.3, 1.2, 0, .09], [-.34, 1.55, 0, .09], [-.18, 1.8, 0, .09], [.18, 1.8, 0, .09], [.34, 1.55, 0, .09], [.3, 1.2, 0, .09]]]] },
    floete: { one: 'Flöte', many: 'Flöten', art: 'eine', need: 1.2, roll: 1.5, density: .7, colors: ['#e9c48a'], hit: [cyl(.2, 2.7, 0, .2, 0, 0)],
      look: c => [['cyl', c, .15, .17, 1.45, .15, .2, 0, 0, 16], ['cyl', '#8a4b2a', .2, .2, .16, -.62, .2, 0, 0, 16], ['cyl', c, .18, .19, .45, -.9, .2, 0, 0, 16], ['cyl', '#8a4b2a', .17, .08, .3, -1.25, .2, 0, 0, 16], ['cyl', '#8a4b2a', .17, .17, .12, .92, .2, 0, 0, 16], ['cyl', c, .22, .16, .4, 1.16, .2, 0, 0, 16], ['box', INK, .16, .06, .13, -.86, .375, 0, .01], ...[-.4, -.18, .04, .26, .48, .7].map(x => ['cyl', INK, .05, .05, .04, x, .355, 0, 1, 10])] },
    trompete: { one: 'Trompete', many: 'Trompeten', art: 'eine', need: 1.4, density: .5, colors: ['#f2b632'], hit: [box(2.3, .8, .34, -.3, .5, 0), cyl(.5, .3, 1.15, .5, 0, 0)],
      look: (c, v = '') => [['tube', c, [[-1.25, .68, 0, .06], [-.6, .68, 0, .06], [.2, .68, 0, .06], [.75, .66, 0, .07], [.95, .6, 0, .08]]], ['cyl', c, .2, .08, .34, .86, .55, 0, 0, 20], ['cyl', c, .34, .2, .16, 1.1, .55, 0, 0, 24], ['cyl', c, .52, .34, .12, 1.23, .55, 0, 0, 28], ['cyl', '#a86a12', .44, .3, .02, 1.295, .55, 0, 0, 28],
        ['tube', c, [[.7, .5, .02, .06], [.2, .24, .04, .06], [-.4, .2, .04, .06], [-.85, .24, .04, .06], [-1, .42, .02, .06], [-.85, .6, .02, .06], [-.4, .64, .02, .06]]], ['cyl', '#cfd6dd', .06, .13, .2, -1.38, .68, 0, 0, 16], ...[-.34, -.02, .3].flatMap((x, i) => { const d = v.includes(i + 1) ? .29 : 0; return [['cyl', c, .12, .12, .66, x, .5, 0, 1, 14], ['cyl', '#cfd6dd', .05, .05, .3, x, .95 - d, 0, 1, 10], ['cyl', RED, .125, .125, .09, x, 1.12 - d, 0, 1, 14]]; })] },
    piano: { one: 'Piano', many: 'Pianos', art: 'ein', need: 1.85, density: .5, colors: ['#a4552c'], hit: [box(2.4, 1.95, .8, 0, .98, -.2), box(2.4, .35, .6, 0, .85, .45)],
      look: c => [['box', c, 2.4, 1.9, .72, 0, 1, -.22, .07], ['box', '#7c3c1c', 2.55, .12, .9, 0, 1.99, -.2, .05], ['box', c, 2.4, .2, .66, 0, .74, .4, .05], ...[-1.12, 1.12].flatMap(x => [['box', c, .16, .3, .66, x, .92, .4, .04], ['box', '#7c3c1c', .16, .66, .16, x, .33, .62, .04]]),
        ...Array.from({ length: 8 }, (_, i) => ['box', WHT, .25, .1, .5, -.93 + i * .266, .88, .46, .015]), ...[0, 1, 3, 4, 5].map(i => ['box', INK, .14, .1, .3, -.8 + i * .266, .95, .36, .015]), ['box', WHT, .8, .5, .05, 0, 1.4, .17, .02], ...[-.22, 0, .22].map((x, i) => ['sph', INK, .05, x, 1.34 + i * .07, .21]), ['cyl', YEL, .07, .07, .04, -.3, .16, .17, 2], ['cyl', YEL, .07, .07, .04, .3, .16, .17, 2]] },
    mikro: { one: 'Mikrofon', many: 'Mikrofone', art: 'ein', need: .8, roll: 1.4, density: .7, colors: ['#8a55cc'], hit: [cyl(.2, 1.3, -.35, .3, 0, 0), sph(.36, .55, .36, 0)],
      look: c => [['cyl', c, .22, .14, 1.2, -.4, .34, 0, 0, 20], ['cyl', INK, .15, .15, .12, -1.03, .34, 0, 0, 16], ['cyl', YEL, .27, .25, .12, .24, .36, 0, 0, 20], ['sph', '#cfd6dd', .36, .55, .37, 0], ['ring', INK, .355, .025, .55, .37, 0], ['box', RED, .16, .06, .1, -.15, .55, 0, .02]] },
    rakete: { one: 'Rakete', many: 'Raketen', need: 1.75, density: .5, colors: [WHT], hit: [cyl(.85, 2.6, 0, 2, 0), cyl(.45, 1, 0, 3.8, 0), box(2.7, .9, .2, 0, .5, 0), box(.2, .9, 2.7, 0, .5, 0)],
      look: c => [['lathe', c, [[0, .5], [.6, .5], [.85, 1.3], [.92, 2.1], [.8, 3], [.55, 3.6]]], ['lathe', RED, [[.55, 3.6], [.3, 4.1], [.1, 4.5], [0, 4.6]]], ['cyl', INK, .45, .6, .4, 0, .4, 0], ['cyl', BLU, .36, .36, .3, 0, 2.5, .8, 2], ['cyl', SKY, .25, .25, .34, 0, 2.5, .81, 2], ['box', RED, 2.7, .95, .2, 0, .5, 0, .08], ['box', RED, .2, .95, 2.7, 0, .5, 0, .08]] },
    keks: { one: 'Keks', many: 'Kekse', need: .56, colors: ['#d99a4e'], hit: [cyl(.44, .2, 0, .1, 0)],
      look: c => [['cyl', c, .4, .44, .2, 0, .1, 0], ...[[0, .05], [.22, .14], [-.2, .2], [-.24, -.1], [.08, -.24], [.27, -.12], [.03, .29]].map(([x, z]) => ['sph', '#4a2a1a', .07, x, .2, z, [1, .6, 1]])] },
    apfel: { one: 'Apfel', many: 'Äpfel', need: .64, roll: 1.6, colors: [RED, '#7cc142'], hit: [sph(.48, 0, .48, 0)],
      look: c => [['lathe', c, [[0, .06], [.16, 0], [.34, .1], [.48, .38], [.49, .62], [.38, .84], [.2, .9], [.06, .82], [0, .78]]], ['cyl', '#6b4226', .035, .03, .3, 0, .93, 0], ['sph', GRN, .16, .15, 1.02, 0, [1.1, .25, .55]]] },
    donut: { one: 'Donut', many: 'Donuts', need: .95, colors: [PNK, '#6b3a22', WHT], hit: [cyl(.76, .5, 0, .25, 0)],
      look: c => [['ring', '#dda055', .5, .26, 0, .25, 0], ['ring', c, .5, .245, 0, .31, 0], ...Array.from({ length: 18 }, (_, i) => { const a = i * 2.4, d = .4 + (i % 3) * .1; return ['sph', [YEL, SKY, c === WHT ? RED : WHT, GRN][i % 4], .045, Math.cos(a) * d, .545, Math.sin(a) * d, i % 2 ? [1.8, .6, .7] : [.7, .6, 1.8]]; })] },
    burger: { one: 'Burger', many: 'Burger', need: 1.12, colors: ['#e0a04a'], hit: [cyl(.9, .9, 0, .45, 0), cyl(.6, .4, 0, 1.08, 0)],
      look: c => [['lathe', c, [[0, 0], [.75, 0], [.86, .1], [.86, .28], [0, .3]]], ['cyl', '#5b3320', .92, .92, .24, 0, .42, 0], ['box', YEL, 1.42, .06, 1.42, 0, .57, 0, .02], ['cyl', RED, .86, .86, .1, 0, .64, 0], ['cyl', '#6cc04a', .98, .93, .09, 0, .73, 0, 1, 9],
        ['lathe', c, [[0, .77], [.88, .77], [.92, .9], [.82, 1.12], [.55, 1.3], [.25, 1.38], [0, 1.4]]], ...Array.from({ length: 14 }, (_, i) => { const a = i * 2.4, d = .12 + i * .045; return ['sph', WHT, .05, Math.cos(a) * d, 1.4 - d * d * .42, Math.sin(a) * d, [1.4, .7, .8]]; })] },
    torte: { one: 'Torte', many: 'Torten', need: 1.95, density: .5, colors: [PNK, WHT], hit: [cyl(1.6, 1.3, 0, .65, 0), cyl(.9, .7, 0, 1.65, 0)],
      look: c => { const w = c === WHT ? PNK : WHT, p = [['cyl', c, 1.55, 1.55, 1.25, 0, .65, 0], ['ring', w, 1.5, .13, 0, .13, 0], ['ring', w, 1.48, .13, 0, 1.27, 0], ['cyl', w, .9, .9, .7, 0, 1.62, 0], ['ring', c, .84, .1, 0, 1.97, 0]];
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; p.push(['sph', RED, .16, Math.cos(a) * 1.2, 1.42, Math.sin(a) * 1.2]); }
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + .6, x = Math.cos(a) * .45, z = Math.sin(a) * .45; p.push(['cyl', [BLU, YEL, GRN, RED][i], .06, .06, .55, x, 2.24, z], ['sph', ORA, .085, x, 2.6, z, [.8, 1.6, .8]]); }
        return p; } },
    waggon: { one: 'Waggon', many: 'Waggons', need: 1.3, density: .7, colors: [BLU, YEL, GRN], hit: [box(2, .8, 1.2, 0, .85, 0), cyl(.32, 1.3, -.6, .32, 0, 2), cyl(.32, 1.3, .6, .32, 0, 2)],
      look: c => [['box', INK, 2.3, .14, .5, 0, .42, 0, .04], ['box', c, 2, .78, 1.2, 0, .84, 0, .07], ['box', INK, 1.76, .06, .96, 0, 1.22, 0, .02], ...[[-.6, .1, .27], [-.1, -.15, .3], [.45, .12, .28], [.15, .2, .22], [-.4, -.25, .22], [.62, -.2, .22]].map(([x, z, q]) => ['sph', c === YEL ? RED : ORA, q, x, 1.24, z]), ...wheels([-.6, .6], .62, .32, WHT)] },
    lok: { one: 'Lok', many: 'Loks', need: 1.75, room: 1.9, density: .55, colors: [RED, GRN], hit: [box(2.8, .5, 1.3, 0, .62, 0), cyl(.5, 1.6, .5, 1.3, 0, 0), box(1, 1.5, 1.3, -.85, 1.6, 0), cyl(.2, .6, .95, 2, 0), cyl(.36, 1.4, -.85, .36, 0, 2), cyl(.36, 1.4, .85, .36, 0, 2)],
      look: c => [['box', INK, 2.8, .3, 1.1, 0, .55, 0, .05], ['box', c, 2.7, .22, 1.3, 0, .76, 0, .06], ['cyl', c, .52, .52, 1.6, .5, 1.32, 0, 0], ['cyl', YEL, .55, .55, .12, .15, 1.32, 0, 0], ['cyl', YEL, .55, .55, .12, 1.28, 1.32, 0, 0], ['cyl', INK, .42, .42, .06, 1.36, 1.32, 0, 0], ['sph', WHT, .15, 1.38, 1.36, 0],
        ['box', c, 1, 1.35, 1.24, -.85, 1.5, 0, .06], ['box', '#2b4a6b', .6, .5, 1.28, -.85, 1.75, 0, .04], ['box', '#2b4a6b', 1.04, .45, .8, -.85, 1.78, 0, .04], ['box', INK, 1.25, .16, 1.5, -.85, 2.26, 0, .06], ['cyl', INK, .28, .17, .7, .95, 2.05, 0], ['cyl', YEL, .3, .3, .1, .95, 2.4, 0], ['sph', YEL, .2, .4, 1.86, 0], ['box', YEL, .3, .22, 1.2, 1.45, .36, 0, .05], ...wheels([-.85, 0, .85], .62, .36, YEL)] },
    dino: { one: 'Langhals', many: 'Langhälse', need: 1.75, room: 2.2, density: .55, colors: ['#4fae5b', SKY], hit: [box(1.5, .8, 1.2, 0, .4, 0), sph(.75, 0, 1.2, 0), sph(.32, .95, 1.8, 0), sph(.32, 1.4, 2.9, 0), sph(.3, -1.15, .95, 0), sph(.13, -1.9, .55, 0)],
      look: c => { const d = c === SKY ? BLU : '#2a7d43', p = [['sph', c, .85, 0, 1.2, 0, [1.2, .9, .85]], ['tube', c, [[.45, 1.3, 0, .5], [.95, 1.75, 0, .36], [1.15, 2.4, 0, .26], [1.3, 2.95, 0, .24]]], ['tube', c, [[-.5, 1.2, 0, .56], [-1.1, .95, 0, .34], [-1.6, .65, 0, .19], [-2.1, .55, 0, .05]]], ['sph', c, .34, 1.46, 2.98, 0, [1.35, .85, .95]], ['sph', INK, .03, 1.9, 3.03, .1], ['sph', INK, .03, 1.9, 3.03, -.1]];
        for (const z of [-1, 1]) { p.push(['sph', WHT, .1, 1.48, 3.16, z * .23], ['sph', INK, .06, 1.52, 3.17, z * .3]); for (const x of [-.52, .52]) p.push(['cyl', c, .25, .28, .85, x, .43, z * .4], ['cyl', WHT, .29, .3, .08, x, .04, z * .4]); for (const [x, y, q] of [[-.35, 1.45, .17], [.1, 1.6, .2], [.45, 1.35, .13], [-.1, 1.2, .12]]) p.push(['sph', d, q, x, y, z * (y > 1.5 ? .5 : .63), [1, 1, .4]]); }
        return p; } },
    trex: { one: 'T-Rex', many: 'T-Rexe', need: 1.8, room: 2, density: .5, colors: [ORA, '#8a55cc'], hit: [box(1.2, .8, 1.4, .05, .4, 0), sph(.75, 0, 1.45, 0), box(1.2, .75, .7, .95, 2.65, 0), sph(.35, .4, 2.2, 0), sph(.34, -.9, 1.1, 0), sph(.15, -1.65, .8, 0)],
      look: c => { const b = '#ffe3b0', p = [['sph', c, .82, 0, 1.45, 0, [1, 1.1, .85]], ['sph', b, .62, .28, 1.4, 0, [1, 1.1, .8]], ['tube', c, [[.05, 1.7, 0, .6], [.35, 2.2, 0, .42], [.6, 2.65, 0, .36]]], ['tube', c, [[-.3, 1.35, 0, .6], [-.95, 1.05, 0, .36], [-1.45, .8, 0, .2], [-1.95, .85, 0, .05]]], ['box', c, 1.25, .5, .74, .95, 2.82, 0, .2], ['box', c, 1.0, .2, .62, .9, 2.4, 0, .09], ['box', '#b3211a', .85, .12, .5, .9, 2.52, 0, .03]];
        for (const [x, y] of [[.42, 3.12], [.08, 2.75], [-.25, 2.42], [-.62, 1.95], [-.98, 1.48], [-1.35, 1.1]]) p.push(['cyl', YEL, 0, .17, .36, x, y, 0, 1, 8]);
        for (const z of [-1, 1]) { p.push(['sph', WHT, .14, .85, 3.06, z * .26], ['sph', INK, .08, .92, 3.09, z * .34], ['sph', INK, .035, 1.55, 2.95, z * .14], ['sph', c, .42, -.05, .85, z * .5, [1, 1.2, .7]], ['cyl', c, .2, .22, .55, .02, .4, z * .5], ['box', c, .75, .25, .42, .2, .125, z * .5, .1], ['tube', c, [[.55, 1.75, z * .5, .12], [.85, 1.6, z * .55, .1], [1, 1.75, z * .5, .07]]]);
          for (let i = 0; i < 4; i++) p.push(['cyl', WHT, .055, 0, .15, .75 + i * .22, 2.53, z * .3, 1, 6]); }
        return p; } },
    // Strand
    kokos: { one: 'Kokosnuss', many: 'Kokosnüsse', art: 'eine', need: .56, roll: 1.5, colors: ['#7a4a2b'], hit: [sph(.42, 0, .42, 0)],
      look: c => [['sph', c, .42, 0, .42, 0], ...[[-.12, .1], [.12, .1], [0, -.1]].map(([x, z]) => ['sph', INK, .06, x, .8, z + .05, [1, .5, 1]]), ['ring', '#96623c', .41, .02, 0, .42, 0]] },
    seestern: { one: 'Seestern', many: 'Seesterne', need: .78, colors: [ORA, RED, PNK], hit: [cyl(.55, .22, 0, .11, 0)],
      look: c => [['sph', c, .32, 0, .14, 0, [1, .6, 1]], ...[0, 1, 2, 3, 4].flatMap(i => { const a = i * 1.2566 - 1.57, x = Math.cos(a), z = Math.sin(a); return [['tube', c, [[0, .13, 0, .24], [x * .4, .12, z * .4, .18], [x * .72, .1, z * .72, .08]]], ['sph', c, .085, x * .72, .1, z * .72], ['sph', WHT, .05, x * .3, .3, z * .3, [1, .6, 1]], ['sph', WHT, .04, x * .5, .24, z * .5, [1, .6, 1]]]; }), ...eyes(.1, .33, .06, .05)] },
    krebs: { one: 'Krebs', many: 'Krebse', need: .9, flee: true, colors: [RED, ORA], hit: [box(1.1, .5, .75, 0, .3, 0), sph(.2, -.7, .5, .3), sph(.2, .7, .5, .3)],
      look: c => [['sph', c, .5, 0, .42, 0, [1.15, .65, .85]], ...[-1, 1].flatMap(x => [['cyl', c, .05, .05, .3, x * .2, .8, .22], ['sph', WHT, .12, x * .2, .97, .22], ['sph', INK, .065, x * .2, .99, .31], ['tube', c, [[x * .45, .4, .2, .1], [x * .75, .4, .35, .09], [x * .78, .55, .5, .08]]], ['sph', c, .2, x * .74, .62, .56, [.8, 1, 1.1]], ['cyl', WHT, .02, .06, .16, x * .74, .8, .66], ...[-.2, .02, .24].map(z => ['tube', c, [[x * .4, .35, z - .05, .07], [x * .68, .32, z - .1, .06], [x * .82, .03, z - .12, .035]]])])] },
    eimer: { one: 'Eimer', many: 'Eimer', need: .95, colors: [BLU, RED, YEL], hit: [cyl(.62, 1.2, 0, .6, 0)],
      look: c => [['cyl', c, .68, .5, 1.2, 0, .6, 0], ['ring', WHT, .68, .06, 0, 1.18, 0], ['sph', '#f0cd84', .62, 0, 1.18, 0, [1, .4, 1]], ['sph', WHT, .2, 0, .65, .56, [1, 1, .3]], ['tube', WHT, [[-.7, 1.15, 0, .04], [-.6, 1.6, .15, .04], [0, 1.85, .25, .04], [.6, 1.6, .15, .04], [.7, 1.15, 0, .04]]]] },
    boot: { one: 'Boot', many: 'Boote', art: 'ein', need: 1.75, room: 1.8, density: .5, colors: [RED, BLU], hit: [box(2.8, .8, 1.3, 0, .45, 0), box(1.5, 2, .12, .05, 2, 0)],
      look: c => [['hull', c, 3.3, .85, 1.4], ['box', WOD, 2, .1, .9, -.1, .82, 0, .03], ['cyl', WOD, .07, .08, 2.8, .15, 2.1, 0], ['sail', WHT, 1.5, 2, .25, 1.1], ['sail', YEL, -.9, 1.5, .05, 1.1], ['box', RED, .5, .25, .04, -.1, 3.4, 0, .01]] },
    burg: { one: 'Sandburg', many: 'Sandburgen', art: 'eine', need: 2.6, density: .3, colors: ['#eec277'], hit: [box(2.8, 1.4, 2.8, 0, .7, 0), ...[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].map(([x, z]) => cyl(.6, 2.2, x, 1.1, z)), cyl(.8, 1.4, 0, 2.1, 0)],
      look: c => [['box', c, 2.8, 1.4, 2.8, 0, .7, 0, .05], ...[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].flatMap(([x, z], j) => [['cyl', c, .56, .66, 2.1, x, 1.05, z], ['cyl', [RED, BLU, YEL, GRN][j], 0, .72, .9, x, 2.55, z]]), ['cyl', c, .75, .85, 1.5, 0, 2.1, 0], ...[0, 1, 2, 3, 4, 5].map(i => ['box', c, .3, .3, .3, Math.cos(i * 1.047) * .62, 2.95, Math.sin(i * 1.047) * .62, .03]), ...[-.9, -.3, .3, .9].flatMap(x => [['box', c, .3, .28, .25, x * .8, 1.5, 1.3, .03], ['box', c, .3, .28, .25, x * .8, 1.5, -1.3, .03]]), ['box', '#7a4a2b', .7, .85, .1, 0, .45, 1.4, .04], ['sph', '#7a4a2b', .35, 0, .87, 1.4, [1, 1, .15]], ['cyl', WOD, .035, .035, 1.1, 0, 3.4, 0], ['box', RED, .6, .35, .04, .32, 3.75, 0, .01]] },
    // Baustelle
    huetchen: { one: 'Hütchen', many: 'Hütchen', art: 'ein', need: .7, colors: [ORA], hit: [box(.95, .12, .95, 0, .06, 0), cyl(.32, .5, 0, .37, 0), cyl(.17, .5, 0, .87, 0)],
      look: c => [['box', c, .95, .12, .95, 0, .06, 0, .04], ['lathe', c, [[.36, .1], [.1, 1.12], [0, 1.14]]], ['cyl', WHT, .23, .3, .22, 0, .42, 0], ['cyl', WHT, .15, .2, .16, 0, .76, 0]] },
    helm: { one: 'Helm', many: 'Helme', need: .72, colors: [YEL, WHT, RED], hit: [cyl(.55, .16, 0, .08, 0), sph(.42, 0, .42, 0)],
      look: c => [['lathe', c, [[.56, 0], [.6, .05], [.5, .12], [.48, .35], [.38, .6], [.2, .74], [0, .78]]], ['box', c, .16, .12, .95, 0, .72, 0, .05], ['sph', c, .3, 0, .08, .5, [1.3, .22, .8]]] },
    fass: { one: 'Fass', many: 'Fässer', art: 'ein', need: .82, colors: [BLU, RED, GRN], hit: [cyl(.6, 1.5, 0, .75, 0)],
      look: c => [['cyl', c, .58, .58, 1.46, 0, .75, 0], ...[.06, .52, .98, 1.44].map(y => ['ring', c, .575, .045, 0, y, 0]), ['cyl', '#cfd3d6', .52, .52, .04, 0, 1.47, 0], ['cyl', INK, .09, .09, .06, .25, 1.5, 0], ['box', YEL, .5, .4, .06, 0, .75, .57, .02]] },
    rohr: { one: 'Rohr', many: 'Rohre', art: 'ein', need: .88, roll: 1.4, colors: ['#9aa9b5', ORA], hit: [cyl(.3, 2.4, 0, .3, 0, 0)],
      look: c => [['cyl', c, .28, .28, 2.4, 0, .3, 0, 0], ['cyl', c, .33, .33, .3, 1.05, .3, 0, 0], ['cyl', c, .33, .33, .3, -1.05, .3, 0, 0], ['cyl', INK, .23, .23, .02, 1.205, .3, 0, 0], ['cyl', INK, .23, .23, .02, -1.205, .3, 0, 0]] },
    kipper: { one: 'Kipper', many: 'Kipper', need: 1.7, room: 1.85, density: .55, colors: [YEL, GRN], hit: [box(3, .5, 1.3, 0, .65, 0), box(.95, 1.2, 1.3, 1, 1.45, 0), box(1.9, .9, 1.5, -.5, 1.4, 0), cyl(.4, 1.4, -.9, .4, 0, 2), cyl(.4, 1.4, .95, .4, 0, 2)],
      look: (c, tip = 0, out = 0) => [['box', INK, 3, .28, 1, 0, .6, 0, .05], ['box', c, .95, 1.35, 1.35, 1, 1.35, 0, .12], ['box', '#2b4a6b', .3, .5, 1.1, 1.36, 1.6, 0, .05], ['box', '#2b4a6b', .5, .45, 1.39, 1.05, 1.62, 0, .05], ['box', WHT, .1, .16, 1.1, 1.47, .85, 0, .03], ...[['box', c, 2, .95, 1.5, -.55, 1.35, 0, .07], ['box', '#a8791a', 1.76, .06, 1.26, -.55, 1.81, 0, .02],
        ...(out < 1 ? [['box', '#6b4226', 1.76 * (1 - out * .8), .08, 1.26, -.55 - out * .75, 1.82, 0, .02], ['sph', '#7d5232', .62 * (1 - out * .55), -.75 - out * .6, 1.75, 0, [1.1, .7, .9]], ['sph', '#7d5232', .45 * (1 - out * .5), -.2 - out * 1.1, 1.75, .1, [1, .7, 1]]] : [])].map(p => tip ? ['kipp', c, tip, -1.5, .9, p] : p), ...wheels([-1.05, -.2, .95], .66, .4, WHT)] },
    bagger: { one: 'Bagger', many: 'Bagger', need: 2.15, room: 2.4, density: .5, colors: [YEL, ORA], hit: [box(2.6, .75, 2, 0, .38, 0), box(2, 1.2, 1.6, -.2, 1.4, 0), sph(.3, 1.5, 2.4, 0), sph(.38, 2.6, 1.3, -.1)],
      look: (c, tip = 0, out = 0) => [['cyl', INK, .37, .37, .5, -.95, .37, .75, 2], ...[-.75, .75].flatMap(z => [['box', INK, 2.7, .72, .5, 0, .37, z, .3], ...[-.8, -.27, .27, .8].map(x => ['cyl', '#8d8794', .2, .2, .54, x, .37, z, 2])]), ['cyl', '#8d8794', .6, .6, .3, 0, .8, 0], ['box', c, 2.1, .75, 1.6, -.25, 1.25, 0, .12], ['box', c, .95, 1.1, .8, .2, 2, .38, .1], ['box', '#2b4a6b', .98, .62, .62, .2, 2.12, .38, .05], ['box', '#2b4a6b', .65, .62, .84, .2, 2.12, .38, .05], ['box', INK, .5, .5, 1.62, -1.1, 1.3, 0, .06],
        ['tube', c, [[.6, 1.4, -.3, .22], [1.1, 2.4, -.3, .2], [1.8, 2.85, -.3, .16]]], ['tube', c, [[1.75, 2.9, -.3, .17], [2.2, 2.2, -.3, .14], [2.4, 1.6, -.3, .12]]], ['tube', '#cfd3d6', [[.9, 1.6, -.3, .07], [1.5, 2.55, -.3, .07]]], ...[['box', '#8d8794', .1, .66, .94, 2.34, 1.33, -.3, .03], ['box', '#77717f', .72, .1, .94, 2.66, 1.03, -.3, .03], ...[-.75, .15].map(z => ['box', '#8d8794', .66, .46, .07, 2.64, 1.25, z, .03]), // offene Schaufel, Zähne vorn
        ...[-.62, -.3, .02].map(z => ['box', WHT, .22, .08, .13, 3.08, 1.03, z, .02]), ...(out < 1 ? [['sph', '#7d5232', .4 * (1 - out * .55), 2.68, 1.32 + out * .55, -.3, [.85, .75, 1.05]]] : [])].map(p => tip ? ['kipp', c, -tip, 2.36, 1.55, p] : p)] },
    // Weltraum
    mondstein: { one: 'Mondstein', many: 'Mondsteine', need: .54, roll: 1.6, colors: ['#b9a7d8', '#8fd3d1'], hit: [sph(.4, 0, .4, 0)],
      look: c => [['gem', c, .44, 0, .4, 0]] },
    alien: { one: 'Alien', many: 'Aliens', art: 'ein', need: .74, flee: true, colors: ['#8bdc4a', PNK], hit: [cyl(.42, .6, 0, .3, 0), sph(.45, 0, .95, 0)],
      look: c => [['cyl', c, .3, .42, .6, 0, .32, 0], ['sph', c, .5, 0, .98, 0, [1.05, .9, .95]], ['sph', WHT, .25, 0, 1.05, .33], ['sph', INK, .13, 0, 1.06, .53], ...[-1, 1].flatMap(x => [['tube', c, [[x * .2, 1.35, 0, .05], [x * .3, 1.6, 0, .04], [x * .42, 1.72, 0, .04]]], ['sph', YEL, .1, x * .43, 1.75, 0], ['sph', c, .13, x * .45, .5, .1, [.8, 1.4, .8]], ['sph', c, .17, x * .2, .08, .12, [1, .5, 1.4]]])] },
    astronaut: { one: 'Astronaut', acc: 'Astronauten', many: 'Astronauten', need: 1, colors: [WHT], hit: [box(1, .95, .75, 0, .95, 0), box(.8, .5, .6, 0, .25, 0), sph(.5, 0, 1.8, 0)],
      look: (c, ph) => [['box', c, .9, .95, .7, 0, 1, 0, .25], ['sph', c, .52, 0, 1.82, 0], ['sph', '#2b4a6b', .4, 0, 1.84, .2, [1, .8, .9]], ['sph', WHT, .07, -.15, 1.98, .53], ['box', '#aab2ba', .8, .85, .35, 0, 1.15, -.45, .1], ['box', RED, .3, .18, .08, .15, 1.2, .35, .03], ['box', BLU, .16, .16, .08, -.18, 1.2, .35, .03], ...(ph === undefined ? [...[-1, 1].flatMap(x => [['tube', c, [[x * .4, 1.3, 0, .2], [x * .62, 1, .08, .18], [x * .62, .75, .2, .15]]], ['sph', ORA, .17, x * .62, .7, .23], ['cyl', c, .2, .22, .5, x * .23, .4, 0], ['box', ORA, .36, .22, .5, x * .23, .11, .06, .1]])] : [-1, 1].flatMap(x => { // schwerelos: Arme und Beine treiben
        const u = .55 + Math.sin(ph + x) * .55, w = Math.sin(ph + x * 1.7) * .35, hx = x * (.42 + Math.cos(u) * .62), hy = 1.3 + Math.sin(u) * .62, fx = x * (.3 + .12 * Math.cos(ph + x)), fy = .16 + Math.abs(w) * .25;
        return [['tube', c, [[x * .36, 1.3, 0, .2], [x * .72, 1.24 + Math.sin(u) * .2, .1, .18], [hx, hy, .14 + w * .3, .15]]], ['sph', ORA, .17, hx * 1.06, hy + .06, .15 + w * .3], ['tube', c, [[x * .22, .72, 0, .21], [x * .27, .42, .16 + w * .5, .21], [fx, fy, w, .2]]], ['sph', ORA, .24, fx, fy - .06, w + .06, [.85, .65, 1.15]]]; }))] },
    satellit: { one: 'Satellit', acc: 'Satelliten', many: 'Satelliten', need: 1.5, room: 1.75, density: .7, colors: [YEL], hit: [box(1, 1, 1, 0, .5, 0), box(3.3, .1, .9, 0, .6, 0), cyl(.3, .5, 0, 1.25, 0)],
      look: c => [['box', c, 1, 1, 1, 0, .5, 0, .08], ...[-1, 1].flatMap(x => [['box', BLU, 1.1, .08, .95, x * 1.12, .6, 0, .02], ...[-.28, 0, .28].map(z => ['box', SKY, 1.04, .1, .03, x * 1.12, .6, z, .01]), ['box', SKY, .03, .1, .9, x * 1.12, .6, 0, .01]]), ['lathe', WHT, [[0, 1.05], [.15, 1.1], [.35, 1.25], [.5, 1.5], [.46, 1.5], [.3, 1.3], [0, 1.15]]], ['cyl', INK, .03, .03, .6, 0, 1.4, 0], ['sph', RED, .09, 0, 1.72, 0]] },
    mondauto: { one: 'Mondauto', many: 'Mondautos', art: 'ein', need: 1.5, density: .6, colors: [WHT, ORA], hit: [box(2.3, .45, 1.1, 0, .72, 0), box(.7, .8, .9, -.35, 1.25, 0), cyl(.42, 1.6, -.8, .42, 0, 2), cyl(.42, 1.6, .8, .42, 0, 2)],
      look: (c, voll) => [['box', c, 2.3, .3, 1.1, 0, .72, 0, .1], ['box', INK, .55, .16, .9, -.3, .95, 0, .06], ['box', INK, .16, .7, .9, -.6, 1.25, 0, .06], ['cyl', '#aab2ba', .04, .04, 1.1, .75, 1.35, .35], ['lathe', YEL, [[0, .9], [.12, .92], [.3, 1.05], [.26, 1.08], [0, .98]]], ['box', '#aab2ba', .5, .4, .7, .75, 1.02, -.1, .08], ['sph', RED, .1, .75, 1.92, .35],
        ...(!voll ? [] : [['box', WHT, .42, .56, .52, -.26, 1.32, 0, .14], ['sph', WHT, .34, -.24, 1.88, 0], ['sph', '#2b4a6b', .27, -.12, 1.89, 0, [.9, .8, 1]], ['box', RED, .06, .12, .2, -.04, 1.42, 0, .02],
        ...[-1, 1].flatMap(z => [['tube', WHT, [[-.2, 1.1, z * .15, .13], [.16, 1.14, z * .16, .13], [.3, .95, z * .16, .11]]], ['tube', WHT, [[-.26, 1.5, z * .27, .11], [-.02, 1.3, z * .33, .1], [.24, 1.38, z * .2, .09]]], ['sph', ORA, .11, .28, 1.4, z * .19]])]), // Astronaut: nur im Album, wenn er hineingesetzt wurde
        ['cyl', INK, .2, .2, .05, .34, 1.4, 0, 0], ['tube', '#aab2ba', [[.36, 1.4, 0, .035], [.45, 1.25, 0, .035], [.55, 1.05, 0, .035]]], ...wheels([-.8, .8], .68, .42, '#aab2ba')] },
    ufo: { one: 'Ufo', many: 'Ufos', art: 'ein', need: 1.72, flee: true, density: .5, colors: ['#b9c0d4', PNK], hit: [cyl(1.5, .3, 0, .6, 0), sph(.7, 0, .95, 0), cyl(.8, .45, 0, .25, 0)],
      look: c => [['lathe', c, [[0, .02], [.7, .02], [.85, .3], [1.5, .55], [1.55, .66], [1.45, .76], [.7, 1], [0, 1]]], ['sph', SKY, .72, 0, 1, 0, [1, .95, 1]], ['sph', '#8bdc4a', .3, 0, 1.45, .32, [1, 1.1, 1]], ...eyes(.11, 1.58, .58, .06), ...Array.from({ length: 10 }, (_, i) => ['sph', [YEL, RED][i % 2], .11, Math.cos(i * .628) * 1.25, .82, Math.sin(i * .628) * 1.25])] },
    planet: { one: 'Planet', acc: 'Planeten', many: 'Planeten', need: 2.35, density: .25, roll: 1, colors: [ORA, SKY], hit: [sph(1.5, 0, 1.5, 0), cyl(2.15, .12, 0, 1.5, 0)],
      look: c => { const o = c === ORA ? YEL : WHT; return [['sph', c, 1.5, 0, 1.5, 0], ['ring', o, 1.35, .17, 0, 2.05, 0], ['ring', o, 1.36, .14, 0, .92, 0], ['cyl', o, 2.2, 2.2, .06, 0, 1.5, 0, 1, 48], ['cyl', '#8a55cc', 1.95, 1.95, .08, 0, 1.5, 0, 1, 48]]; } },
    haus: { one: 'Puppenhaus', many: 'Puppenhäuser', need: 2.85, density: .35, colors: [PNK, SKY], hit: [box(4, 3, 3.2, 0, 1.5, 0), box(3, .8, 3.2, 0, 3.4, 0), box(1.2, .8, 3.2, 0, 4.1, 0)],
      look: c => [['box', c, 4, 3, 3.2, 0, 1.5, 0, .06], ['roof', RED, 4.5, 1.7, 3.6, 3], ['box', WHT, .9, 1.6, .1, 0, .85, 1.6, .04], ['sph', YEL, .08, .28, .8, 1.68], ...[-1.3, 1.3].flatMap(x => [['box', WHT, .95, .95, .1, x, 1.75, 1.6, .04], ['box', '#2b4a6b', .72, .72, .12, x, 1.75, 1.61, .02], ['box', WHT, .07, .74, .14, x, 1.75, 1.61, .01], ['box', WHT, .74, .07, .14, x, 1.75, 1.61, .01], ['box', GRN, 1, .22, .25, x, 1.2, 1.7, .05]]), ['cyl', '#2b4a6b', .32, .32, .1, 0, 3.7, 1.78, 2], ['box', WHT, .5, 1.1, .5, 1.2, 4.2, -.5, .04]] }
  };
  for (const k in root.Toys) { const t = root.Toys[k]; t.key = k; t.flee = t.flee || k === 'dino' || k === 'trex'; t.art = t.art || 'ente murmel trommel rakete torte lok'.includes(k) ? 'eine' : 'buch auto haus'.includes(k) ? 'ein' : 'einen'; Object.assign(t, root.Phys.prepare(t.hit, t.density)); }

  // Level: Teppichradius a, Startgröße r, Wachstum g, Einzelstücke, Aufbauten, Ziele, Zeiten für 3 und 2 Sterne
  root.Levels = [
    { a: 11.5, seed: 3, items: { murmel: 14, wuerfel: 8, stein: 5, keks: 6, apfel: 4 }, sets: ['pyramide'], goal: { murmel: 10, wuerfel: 8 } },
    { a: 14, seed: 11, items: { murmel: 16, wuerfel: 6, keks: 6, apfel: 9, ente: 6, stift: 6, radierer: 3, mikro: 2 }, sets: ['kegel', 'kekse'], goal: { kegel: 10, apfel: 6 } },
    { a: 15, seed: 7, items: { murmel: 16, wuerfel: 8, stift: 8, radierer: 3, mikro: 2, spray: 3, vogel: 2, ente: 4, ball: 6, buch: 4, dino: 4, hihat: 2, triangel: 3, floete: 2, kuhglocke: 2 }, sets: ['mauer', 'pyramide'], goal: { stein: 10, ball: 5, dino: 2 } },
    { a: 17, seed: 21, items: { murmel: 20, wuerfel: 10, stift: 8, radierer: 3, mikro: 2, spray: 3, vogel: 2, apfel: 6, ente: 7, ball: 5, auto: 5, hihat: 3, becken: 2, bass: 2, triangel: 3, floete: 2, kuhglocke: 2, trompete: 1, piano: 1 }, sets: ['kegel', 'turm', 'zug'], goal: { lok: 1, waggon: 2, ente: 6 } },
    { a: 18, seed: 5, items: { murmel: 18, wuerfel: 8, keks: 8, ente: 5, ball: 6, burger: 6, auto: 5, teddy: 5 }, sets: ['mauer', 'donuts', 'pyramide'], goal: { teddy: 4, burger: 5, donut: 4 } },
    { a: 19, seed: 14, items: { murmel: 22, wuerfel: 8, stift: 8, radierer: 3, mikro: 2, spray: 3, vogel: 2, apfel: 6, ente: 6, ball: 5, auto: 5, teddy: 3, rakete: 4, trommel: 3, hihat: 3, becken: 2, bass: 2, triangel: 3, floete: 3, kuhglocke: 2, trompete: 2, piano: 1, trex: 3 }, sets: ['kegel', 'turm', 'buecher'], goal: { rakete: 3, trex: 2, kegel: 10 } },
    { a: 21, seed: 9, items: { murmel: 24, wuerfel: 10, stift: 8, radierer: 3, mikro: 2, spray: 3, vogel: 2, ente: 6, ball: 6, auto: 7, teddy: 5, rakete: 3, trommel: 3, hihat: 3, becken: 2, bass: 2, triangel: 3, floete: 3, kuhglocke: 3, trompete: 2, piano: 1, haus: 2, burger: 5 }, sets: ['mauer', 'kegel', 'buecher'], goal: { haus: 1, teddy: 5, auto: 6 } },
    { a: 22, seed: 33, items: { murmel: 22, wuerfel: 10, stift: 8, radierer: 3, mikro: 2, spray: 3, vogel: 2, ente: 8, ball: 7, auto: 6, teddy: 4, rakete: 4, trommel: 4, hihat: 4, becken: 2, bass: 3, triangel: 3, floete: 3, kuhglocke: 3, trompete: 3, piano: 2, haus: 4 }, sets: ['mauer', 'turm', 'kegel', 'buecher'], goal: { haus: 4, rakete: 4, trommel: 4 } },
    // Naschtisch
    { a: 18, seed: 41, items: { murmel: 10, keks: 14, apfel: 14, donut: 6, burger: 9, torte: 4 }, sets: ['kekse', 'kekse', 'donuts', 'donuts'], goal: { torte: 3, burger: 8, donut: 10 } },
    // Dinotal
    { a: 21, seed: 52, items: { murmel: 20, apfel: 16, keks: 10, ente: 8, stein: 8, ball: 6, auto: 4, dino: 7, trex: 6 }, sets: ['mauer', 'turm'], goal: { dino: 6, trex: 5, apfel: 12 } },
    // Bahnhof
    { a: 22, seed: 63, items: { murmel: 22, wuerfel: 12, stein: 8, stift: 8, radierer: 3, mikro: 2, spray: 3, vogel: 2, ente: 6, ball: 6, auto: 7, trommel: 2, haus: 2 }, sets: ['zug', 'zug', 'zug', 'kegel', 'mauer'], goal: { lok: 3, waggon: 6, auto: 6 } },
    // Alles durcheinander
    { a: 24, seed: 74, items: { murmel: 22, keks: 12, apfel: 10, stift: 8, radierer: 3, mikro: 2, spray: 3, vogel: 2, ente: 6, donut: 5, burger: 6, ball: 5, auto: 5, teddy: 4, dino: 5, trex: 4, torte: 4, rakete: 3, haus: 3 }, sets: ['zug', 'zug', 'kegel', 'turm'], goal: { trex: 4, lok: 2, torte: 4, haus: 2 } }
  ];
  const TIMES = [[25, 45], [30, 55], [35, 65], [40, 75], [40, 75], [55, 100], [70, 130], [90, 160], [50, 90], [65, 120], [70, 130], [80, 150]]; // Sekunden für 3 und 2 Sterne

  const W = root.Worlds = {
    zimmer: { name: 'Zimmer', icon: 'teddy', levels: root.Levels },
    strand: { name: 'Strand', icon: 'eimer', times: [[20, 35], [25, 45], [40, 70], [55, 95], [60, 110], [70, 130]], levels: [
      { a: 13, seed: 4, items: { kokos: 14, seestern: 9, ente: 4, ball: 2 }, sets: [], goal: { kokos: 8, seestern: 5 } },
      { a: 15, seed: 8, items: { kokos: 14, seestern: 8, krebs: 6, eimer: 3, ball: 4 }, sets: ['eimer'], goal: { krebs: 4, eimer: 4 } },
      { a: 17, seed: 15, items: { kokos: 16, seestern: 10, krebs: 5, eimer: 4, ball: 6, ente: 5, boot: 4 }, sets: ['eimer'], goal: { ball: 4, boot: 2, seestern: 6 } },
      { a: 19, seed: 23, items: { kokos: 18, seestern: 10, krebs: 7, eimer: 5, ball: 6, ente: 6, boot: 4, burg: 3 }, sets: ['eimer', 'eimer'], goal: { burg: 2, krebs: 5, eimer: 6 } },
      { a: 20, seed: 31, items: { kokos: 20, seestern: 10, krebs: 5, ball: 7, ente: 10, boot: 6, burg: 2 }, sets: ['eimer', 'eimer'], goal: { boot: 5, ente: 8, burg: 1 } },
      { a: 22, seed: 44, items: { kokos: 22, seestern: 12, krebs: 10, eimer: 4, ball: 8, ente: 7, boot: 6, burg: 5 }, sets: ['eimer', 'eimer'], goal: { burg: 4, boot: 5, krebs: 8 } } ] },
    bau: { name: 'Baustelle', icon: 'bagger', times: [[20, 35], [30, 50], [35, 65], [55, 100], [55, 100], [80, 145]], levels: [
      { a: 13, seed: 6, items: { helm: 9, huetchen: 6, stein: 5 }, sets: ['reihe'], goal: { huetchen: 8, helm: 6 } },
      { a: 16, seed: 12, items: { helm: 9, huetchen: 6, stein: 6, rohr: 4, fass: 3 }, sets: ['reihe', 'faesser', 'rohre'], goal: { fass: 6, rohr: 4 } },
      { a: 17, seed: 19, items: { helm: 9, huetchen: 6, stein: 4, rohr: 4, fass: 4 }, sets: ['laster', 'laster', 'mauer', 'faesser'], goal: { kipper: 2, stein: 8 } },
      { a: 19, seed: 27, items: { helm: 12, huetchen: 6, stein: 6, rohr: 5, fass: 5, bagger: 3, auto: 4 }, sets: ['reihe', 'rohre', 'mauer', 'faesser'], goal: { bagger: 2, rohr: 6, helm: 8 } },
      { a: 21, seed: 35, items: { helm: 12, huetchen: 6, stein: 6, rohr: 5, fass: 5, bagger: 3, auto: 3 }, sets: ['laster', 'laster', 'laster', 'reihe', 'faesser', 'mauer'], goal: { kipper: 3, fass: 8, huetchen: 10 } },
      { a: 23, seed: 46, items: { helm: 14, huetchen: 8, stein: 8, rohr: 5, fass: 5, bagger: 5, auto: 5 }, sets: ['laster', 'laster', 'laster', 'laster', 'reihe', 'rohre', 'faesser', 'turm'], goal: { bagger: 4, kipper: 4, rohr: 8 } } ] },
    all: { name: 'Weltraum', icon: 'ufo', gravity: 11, times: [[25, 45], [30, 55], [40, 75], [70, 120], [65, 115], [95, 165]], levels: [
      { a: 13, seed: 2, items: { mondstein: 18, alien: 6, astronaut: 3 }, sets: [], goal: { mondstein: 10, alien: 3 } },
      { a: 16, seed: 10, items: { mondstein: 20, alien: 8, astronaut: 7, satellit: 2 }, sets: [], goal: { astronaut: 5, alien: 5 } },
      { a: 17, seed: 17, items: { mondstein: 22, alien: 7, astronaut: 7, satellit: 4, mondauto: 4 }, sets: [], goal: { mondauto: 3, satellit: 3 } },
      { a: 19, seed: 25, items: { mondstein: 24, alien: 8, astronaut: 8, satellit: 4, mondauto: 4, ufo: 4, rakete: 3 }, sets: [], goal: { ufo: 3, rakete: 2, mondstein: 12 } },
      { a: 21, seed: 37, items: { mondstein: 26, alien: 8, astronaut: 9, satellit: 5, mondauto: 5, ufo: 3, rakete: 3, planet: 3 }, sets: [], goal: { planet: 2, astronaut: 6, satellit: 4 } },
      { a: 23, seed: 48, items: { mondstein: 28, alien: 10, astronaut: 9, satellit: 5, mondauto: 5, ufo: 6, rakete: 5, planet: 5 }, sets: [], goal: { planet: 4, ufo: 5, rakete: 4 } } ] }
  };
  for (const w of ['strand', 'bau', 'all']) W[w].levels.forEach((l, i) => { l.r = .9; l.g = .06; l.world = w; l.t = W[w].times ? W[w].times[i] : [60, 120]; });
  root.Levels.forEach((l, i) => { l.r = .9; l.g = .055; l.t = TIMES[i] || [60, 120]; });
  // Aufbauten: Liste [Spielzeug, x, y, z, Drehung]
  const S = root.Sets = {
    pyramide: () => { const o = []; for (let l = 0; l < 4; l++) for (let i = 0; i < 4 - l; i++) o.push(['wuerfel', (i - (3 - l) / 2) * .74, l * .66, 0, 0]); return o; },
    mauer: () => { const o = []; for (let l = 0; l < 4; l++) for (let i = 0; i < (l % 2 ? 2 : 3); i++) o.push(['stein', (i - (l % 2 ? .5 : 1)) * 1.24, l * .6, 0, 0]); return o; },
    turm: () => { const o = []; for (let l = 0; l < 6; l++) for (const s of [-.36, .36]) o.push(l % 2 ? ['stein', s, l * .6, 0, Math.PI / 2] : ['stein', 0, l * .6, s, 0]); return o; },
    kegel: () => { const o = []; for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) o.push(['kegel', (i - r / 2) * 1.05, 0, r * .9 - 1.35, 0]); return o; },
    kekse: () => [0, 1, 2, 3, 4, 5, 6].map(l => ['keks', l === 6 ? 1 : 0, l === 6 ? 0 : l * .2, l === 6 ? .2 : 0, l]),
    donuts: () => [0, 1, 2, 3].map(l => ['donut', 0, l * .5, 0, l]),
    eimer: () => { const o = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) o.push(['eimer', (i - (2 - l) / 2) * 1.3, l * 1.2, 0, 0]); return o; },
    faesser: () => { const o = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) o.push(['fass', (i - (2 - l) / 2) * 1.22, l * 1.5, 0, 0]); return o; },
    rohre: () => { const o = []; for (let l = 0; l < 3; l++) for (let i = 0; i < 3 - l; i++) o.push(['rohr', 0, l * .53, (i - (2 - l) / 2) * .62, 0]); return o; },
    reihe: () => [0, 1, 2, 3, 4, 5].map(i => ['huetchen', (i - 2.5) * 1.15, 0, 0, 0]),
    laster: () => [['kipper', 0, 0, 0, 0]],
    zug: () => [['lok', 2.65, 0, 0, 0], ['waggon', 0, 0, 0, 0], ['waggon', -2.4, 0, 0, 0]],
    buecher: () => [0, 1, 2, 3].map(l => ['buch', 0, l * .51, 0, [0, .25, -.15, .4][l]])
  };
  // Kindermodus: höchstens zwei Ziele, höchstens fünf Stück, größeres und schneller wachsendes Loch
  root.kidLevel = (i, w) => {
    const L = root.levelAt(i, w), g = Object.entries(L.goal).sort((a, b) => root.Toys[a[0]].need - root.Toys[b[0]].need).slice(0, 2);
    return { ...L, r: 1.15, g: .1, goal: Object.fromEntries(g.map(([k, n], j) => [k, Math.min(n, j ? 3 : 5)])) };
  };
  root.levelAt = (i, w) => {
    const L = W[w || 'zimmer'].levels; if (i < L.length) return L[i];
    const m = L.length - 4 > 4 ? 8 : 4, b = L[L.length - m + i % m], k = Math.floor((i - L.length + m) / m); // danach endlos: neue Anordnung, mehr verlangt
    return { ...b, seed: 100 + i * 17, goal: Object.fromEntries(Object.entries(b.goal).map(([t, n]) => {
      const all = (b.items[t] || 0) + b.sets.reduce((s, x) => s + S[x]().filter(e => e[0] === t).length, 0); return [t, Math.min(all, n + k)]; })) };
  };
  root.buildLevel = (L, world) => {
    world.g = W[L.world || 'zimmer'].gravity || 26;
    let s = L.seed * 7919 + 1; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    const taken = [[0, 0, L.r + .8]], out = [], ring = n => n === 'zug' || n === 'laster', unit = L.sets.find(ring), trains = L.sets.filter(ring).length, T = L.track = trains ? L.a * .6 : 0;
    const spot = (r, pad) => { for (let k = 0; k < 900; k++) {
      const a = rnd() * 6.283, d = Math.sqrt(rnd()) * (L.a - r - .3), x = Math.cos(a) * d, z = Math.sin(a) * d, q = k > 500 ? .05 : pad;
      if ((!T || Math.abs(d - T) > r + 1) && taken.every(t => Math.hypot(t[0] - x, t[1] - z) > t[2] + r + q)) { taken.push([x, z, r]); return [x, z]; } } return null; };
    const add = (k, x, y, z, yaw) => { const d = root.Toys[k], c = d.com, b = new root.Phys.Body(d, x + Math.cos(yaw) * c[0] + Math.sin(yaw) * c[2], y + c[1], z - Math.sin(yaw) * c[0] + Math.cos(yaw) * c[2], yaw); b.color = d.colors[Math.floor(rnd() * d.colors.length)]; world.bodies.push(b); out.push(b); return b; };
    const big = Object.keys(L.items).sort((a, b) => root.Toys[b].need - root.Toys[a].need);
    const put = k => { const p = spot((root.Toys[k].room || root.Toys[k].need) * .92, .25); if (p) add(k, p[0], 0, p[1], rnd() * 6.283); };
    for (const k of big) if (root.Toys[k].need > 1.7) for (let i = 0; i < L.items[k]; i++) put(k);
    for (let i = 0; i < trains; i++) S[unit]().forEach(([k, x], idx) => { const b = add(k, 0, 0, 0, 0); b.rail = { train: i, idx, r: T, ang: i / trains * 6.2832 + .6 + (x + b.d.com[0]) / T }; world.place(b); });
    for (const n of L.sets) if (!ring(n)) { const e = S[n](), r = Math.max(...e.map(i => Math.hypot(i[1], i[3]) + root.Toys[i[0]].need)), p = spot(r, .3), w = rnd() * 6.283; if (p) for (const [k, x, y, z, t] of e) add(k, p[0] + Math.cos(w) * x + Math.sin(w) * z, y, p[1] - Math.sin(w) * x + Math.cos(w) * z, t + w); }
    for (const k of big) if (root.Toys[k].need <= 1.7) for (let i = 0; i < L.items[k]; i++) put(k);
    return out;
  };
})(typeof window === 'undefined' ? globalThis : window);
