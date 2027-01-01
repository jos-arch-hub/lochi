/* Sprache des Spiels. Deutsch steht direkt im Spiel und ist die Grundsprache; dafür passiert hier nichts.
   Für eine andere Sprache gibt es eine Übersetzungsdatei texte_XX.js (zum Beispiel texte_en.js):
     TEXTE.neu('en', { 'Sammelalbum': 'Sticker album', '{0} von {1} Stickern. Schluck Neues, um es zu sammeln.': '{0} of {1} stickers. …' });
   {0}, {1} … stehen für alles, was das Spiel selbst einsetzt (Zahlen, Namen). Alle deutschen Texte zum Ausfüllen: texte_vorlage.js.
   Umschalten: …/lochi/?sprache=en (merkt sich das Gerät, ?sprache=de schaltet zurück).
   Was noch keine Übersetzung hat, bleibt deutsch und steht in TEXTE.fehlt. */
window.TEXTE = (() => {
  const LAGER = 'schluckloch-sprache', T = { sprache: 'de', fehlt: new Set(), W: null, M: [], t: s => s, neu(k, w) { if (k === T.sprache) lade(w); } };
  let k = 'de'; try { const m = /[?&]sprache=([a-z]{2})\b/.exec(location.search); if (m) localStorage.setItem(LAGER, m[1]); k = localStorage.getItem(LAGER) || 'de'; } catch (e) { /* kein Speicher: deutsch */ }
  if (!/^[a-z]{2}$/.test(k) || k === 'de') return T;
  T.sprache = k;
  const glatt = s => s.replace(/\s+/g, ' ').trim(), BUCH = /[A-Za-zÄÖÜäöüß]{2}/;
  function lade(w) { // feste Sätze ins Verzeichnis, Sätze mit Lücken als Muster
    T.W = new Map(); T.M = []; for (const [d, x] of Object.entries(w)) { if (!x) continue; if (!/\{\d\}/.test(d)) { T.W.set(glatt(d), x); continue; }
      const N = []; T.M.push({ r: new RegExp('^' + glatt(d).split(/(\{\d\})/).map(p => { const m = /^\{(\d)\}$/.exec(p); if (m) { N.push(m[1]); return '(.+?)'; } return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('') + '$'), N, x, l: d.length }); }
    T.M.sort((a, b) => b.l - a.l); document.documentElement.lang = k; merk.clear(); if (document.body) baum(document.body); }
  const merk = new Map(), SELBST = new Set(); // SELBST: schon übersetzte Texte, damit nichts zweimal übersetzt wird
  T.t = s => { if (typeof s !== 'string' || !T.W || !BUCH.test(s)) return s; let e = merk.get(s); if (e !== undefined) return e; const g = glatt(s); e = s; if (SELBST.has(g)) return s;
    const f = T.W.get(g); let x = f; if (x === undefined) for (const m of T.M) { const q = m.r.exec(g); if (q) { x = m.x.replace(/\{(\d)\}/g, (_, n) => T.t(q[m.N.indexOf(n) + 1] ?? '')); break; } }
    if (x === undefined) T.fehlt.add(g); else { SELBST.add(glatt(x)); e = s.replace(/^(\s*)[\s\S]*?(\s*)$/, (_, a, b) => a + x + b); } if (merk.size > 6000) merk.clear(); merk.set(s, e); return e; };
  // Alles, was auf der Seite steht: Texte und Beschriftungen für das Vorlesen
  const ATTR = ['aria-label', 'title', 'alt', 'placeholder'], text = n => { const a = n.nodeValue, b = T.t(a); if (b !== a) n.nodeValue = b; }, attr = (e, a) => { const v = e.getAttribute(a); if (v) { const b = T.t(v); if (b !== v) e.setAttribute(a, b); } };
  function baum(n) { if (n.nodeType === 3) { if (n.parentNode && !/^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) text(n); return; } if (n.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(n.nodeName)) return; for (const a of ATTR) attr(n, a); for (const c of n.childNodes) baum(c); }
  new MutationObserver(L => { for (const m of L) if (m.type === 'childList') m.addedNodes.forEach(baum); else if (m.type === 'attributes') attr(m.target, m.attributeName); else if (m.target.parentNode) baum(m.target); }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTR });
  // Alles, was gemalt wird: Schilder, Namen auf dem Globus
  for (const P of [window.CanvasRenderingContext2D, window.OffscreenCanvasRenderingContext2D]) if (P) for (const f of ['fillText', 'strokeText', 'measureText']) { const alt = P.prototype[f]; P.prototype[f] = function (s, ...r) { return alt.call(this, T.t(s), ...r); }; }
  // Was gesprochen wird: eigene Aufnahmen stimme_XX_… gibt es noch nicht, darum liest das Gerät vor
  T.sprich = (s, mehr) => { const S = window.speechSynthesis; if (!S) return false; if (!mehr) S.cancel(); const u = new SpeechSynthesisUtterance(T.t(s)); u.lang = k; S.speak(u); return true; };
  document.write(`<script src="texte_${k}.js"><\/script>`); // vor allen anderen Teilen des Spiels
  return T;
})();
