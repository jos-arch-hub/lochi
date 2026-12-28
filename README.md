# Paul und Levi: Das Schluckloch

Ein Browserspiel für ein oder zwei Kinder: Man steuert ein Loch, das Dinge schluckt und dabei wächst.

Spielen: https://jos-arch-hub.github.io/schluckloch/

## Was man machen kann

- **Lochspiel:** allein oder zu zweit gegeneinander, in verschiedenen Welten
- **Album:** alle Spielsachen antippen, hören und ausprobieren. Auf den Instrumenten kann man spielen und sich aufnehmen
- **ABC-Buch:** Buchstaben anhören, suchen und nachmalen
- **Zahlenwürfel:** zählen, plus, minus, mal und geteilt, von 5 bis 100
- **Kochmütze:** Ei kochen, Spiegelei, Gemüse schneiden und braten, Fleischbraten und Pizza
- **Hawaii:** auf dem Globus antippen, über die Inseln bis zum Strand vor Honolulu fliegen, Sandburgen bauen, baggern, Welle
- **Puppenhaus:** Kinder passend anziehen
- **Globus:** Länder entdecken und suchen
- **Sprachen:** Wörter auf Englisch, Französisch, Spanisch und Italienisch
- **Krater-Hopser:** kleines Hüpfspiel mit dem Mondauto
- **Teddy:** liest vor, macht Musik und schaut beim Lochspiel zu

## Technik

Das Spiel braucht keinen Build. `index.html` lädt diese Dateien:

| Datei | Inhalt |
| --- | --- |
| `physics.js` | Bewegung und Zusammenstöße |
| `toys.js` | Spielsachen |
| `hopser.js` | Krater-Hopser |
| `lernen.js` | ABC-Buch und Sprachen |
| `zahlen.js` | Rechnen mit dem Zahlenwürfel |
| `kochen.js` | Kochspiel |
| `strand.js`, `hawaii1.jpg` bis `hawaii4.jpg` | Flug nach Hawaii und Strandspiel |
| `stimmen.js` | Verzeichnis der Sätze in `stimme_*.mp3` |
| `puppen.js` | Puppenhaus |
| `globus.js` | Globus |
| `flaggen.js` | Flaggen der Länder ohne eigenes Bild |
| `teddy.js` | Teddy |
| `game.js` | Lochspiel, Album und Töne |

Zum Ausprobieren auf dem eigenen Rechner: `python3 -m http.server` starten und http://localhost:8000 öffnen.

Spielstand und Aufnahmen bleiben auf dem eigenen Gerät.

## Quellen

- 3D: three.js r128
- Schrift: Fredoka (Google Fonts)
- Geräusche und Instrumente: CC0-Aufnahmen aus ESC-50/freesound.org, der Versilian Community Sample Library, VSCO 2 Community Edition und Kenney Casino Audio, einige selbst berechnet (einzeln aufgeführt in `game.js`)
- Ukulele: Mateusz Dąbrowski, FreePats (CC0)
- Stimmen: erzeugt mit Supertonic 3 (Supertone Inc.), Tonlage leicht verändert; das chinesische Hallo mit Kokoro (Apache 2.0)
- Flaggen in `flaggen.js`: flag-icons, Copyright (c) 2013 Panayiotis Lipiridis, MIT-Lizenz (https://github.com/lipis/flag-icons)
- Kartendaten: Natural Earth (gemeinfrei) über world-atlas; Änderungen an den Grenzen stehen in `globus.js`

Die Luftbilder von Hawaii sind selbst gerechnet und gemalt. Die Höhen stammen aus den freien [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (für Hawaii vor allem USGS 3DEP/SRTM und NOAA ETOPO1).
