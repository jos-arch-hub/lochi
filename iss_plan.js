// Bauplan der echten Raumstation ISS (Stand Ende 2026), gemeinsam für Andocken, Innenräume und Weltraumspaziergang.
// Achsen in Metern: x = vorn (Flugrichtung), y = oben (weg von der Erde), z = rechts (Steuerbord). Mitte von Unity = Nullpunkt. Maße gerundet.
// Modul: von/bis = Mittelpunkte der beiden Enden, r = Außenradius. an = [Nachbar, Seite des Nachbarn]. innen: begehbar im Spiel
window.IssPlan = { module: {
  unity: { name: 'Unity', von: [-2.75, 0, 0], bis: [2.75, 0, 0], r: 2.25, innen: true },
  destiny: { name: 'Destiny', von: [2.75, 0, 0], bis: [11.25, 0, 0], r: 2.15, an: ['unity', 'vorn'], innen: true },
  harmony: { name: 'Harmony', von: [11.25, 0, 0], bis: [18.45, 0, 0], r: 2.2, an: ['destiny', 'vorn'], innen: true },
  pma2: { name: 'Andockstutzen vorn', von: [18.45, 0, 0], bis: [20.45, 0, 0], r: .95, an: ['harmony', 'vorn'], innen: true },
  pma3: { name: 'Andockstutzen oben', von: [14.85, 2.2, 0], bis: [14.85, 4.2, 0], r: .95, an: ['harmony', 'oben'] },
  columbus: { name: 'Columbus', von: [14.85, 0, 2.2], bis: [14.85, 0, 9.1], r: 2.2, an: ['harmony', 'rechts'], innen: true },
  kibo: { name: 'Kibo', von: [14.85, 0, -2.2], bis: [14.85, 0, -13.4], r: 2.2, an: ['harmony', 'links'], innen: true },
  kibolager: { name: 'Kibo-Lager', von: [14.85, 2.2, -4.6], bis: [14.85, 6.4, -4.6], r: 2.2, an: ['kibo', 'oben'], innen: true },
  quest: { name: 'Quest', von: [0, 0, 2.25], bis: [0, 0, 5.4], r: 2, an: ['unity', 'rechts'], innen: true },
  schleuse: { name: 'Luftschleuse', von: [0, 0, 5.4], bis: [0, 0, 7.8], r: 1, an: ['quest', 'rechts'], innen: true, luke: [0, -1, 6.9] },
  tranquility: { name: 'Tranquility', von: [0, 0, -2.25], bis: [0, 0, -8.95], r: 2.24, an: ['unity', 'links'], innen: true },
  cupola: { name: 'Cupola', von: [0, -2.24, -6.5], bis: [0, -3.75, -6.5], r: 1.48, an: ['tranquility', 'unten'], innen: true },
  leonardo: { name: 'Leonardo', von: [2.24, 0, -6.5], bis: [8.85, 0, -6.5], r: 2.2, an: ['tranquility', 'vorn'], innen: true },
  beam: { name: 'BEAM', von: [-2.24, 0, -6.5], bis: [-6.25, 0, -6.5], r: 1.6, an: ['tranquility', 'hinten'] },
  bishop: { name: 'Bishop', von: [0, 0, -8.95], bis: [0, 0, -10.75], r: 1, an: ['tranquility', 'links'] },
  pma1: { name: 'Verbindung', von: [-2.75, 0, 0], bis: [-4.6, 0, 0], r: .95, an: ['unity', 'hinten'], innen: true },
  zarya: { name: 'Sarja', von: [-4.6, 0, 0], bis: [-17.2, 0, 0], r: 2.05, an: ['pma1', 'hinten'], innen: true },
  rassvet: { name: 'Rasswet', von: [-5.7, -1.1, 0], bis: [-5.7, -7.1, 0], r: 1.17, an: ['zarya', 'unten'], innen: true },
  zvezda: { name: 'Swesda', von: [-17.2, 0, 0], bis: [-30.3, 0, 0], r: 2.07, an: ['zarya', 'hinten'], innen: true },
  poisk: { name: 'Poisk', von: [-18.4, 1.1, 0], bis: [-18.4, 5.15, 0], r: 1.27, an: ['zvezda', 'oben'], innen: true },
  nauka: { name: 'Nauka', von: [-18.4, -1.1, 0], bis: [-18.4, -14.1, 0], r: 2.1, an: ['zvezda', 'unten'], innen: true },
  prichal: { name: 'Pritschal', von: [-18.4, -14.1, 0], bis: [-18.4, -17.4, 0], r: 1.65, an: ['nauka', 'unten'], innen: true, kugel: true }
}, // Drumherum, nicht begehbar: Kibos Außenplattform, Gitterträger quer (z) über Destiny, daran 4 Paar große Solarflügel an beiden Enden, weiße Kühlflächen dazwischen, Roboterarm, Z1-Stück oben auf Unity
  plattform: { von: [14.85, -.6, -13.4], bis: [14.85, -.6, -19] }, traeger: { x: 7, y: 4.6, z: [-54, 54] }, z1: { von: [0, 2.25, 0], bis: [0, 5.2, 0] }, fluegel: { z: [-50, -36, 36, 50], laenge: 34, breite: 11.8 }, kuehler: { z: [-12, 12], laenge: 23, breite: 3.4 }, arm: { an: [5, 2.15, 1] },
  andocken: { an: 'pma2', punkt: [20.45, 0, 0], blick: [-1, 0, 0] }, // Kapsel kommt von vorn an Harmony
  einrichtung: { harmony: 'vier Schlafkabinen', unity: 'Esstisch', destiny: 'Labor, Fahrrad, Fenster zur Erde', tranquility: 'Laufband, Kraftgerät, Toilette, darunter die Cupola', leonardo: 'Lager', columbus: 'Labor', kibo: 'großes Labor, zwei Fenster, kleine Schleuse mit Roboterarm', quest: 'Raumanzüge und Werkzeug', zvezda: 'Schlafkabinen, Tisch, Laufband', zarya: 'Lager' }
};
