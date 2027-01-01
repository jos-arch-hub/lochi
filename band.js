// Band: zwei Kinder spielen zugleich, jedes hat seine eigene Bildschirmhälfte und sein eigenes Instrument.
// X: an(id, klang), aus(id), icons, hat(k) schon gesammelt, wahl (gespeicherte Auswahl), merke(wahl), stimme(), stopp(), ende
window.Band = function (X) {
  const TROMMELN = ['hihat', 'becken', 'tom', 'trommel', 'bass'], PERC = ['triangel', 'kuhglocke', 'bongo_hoch', 'bongo_tief'], SATZ = { schlagzeug: TROMMELN, perc: PERC }, TASTEN = ['piano', 'ukulele', 'floete', 'trompete'], NAME = { schlagzeug: 'Schlagzeug', perc: 'Percussion', triangel: 'Triangel', kuhglocke: 'Kuhglocke', bongo_hoch: 'Kleines Bongo', bongo_tief: 'Großes Bongo', piano: 'Piano', ukulele: 'Ukulele', floete: 'Flöte', trompete: 'Trompete', hihat: 'Hi-Hat', becken: 'Becken', tom: 'Tom', trommel: 'Trommel', bass: 'Basstrommel' };
  const BUNT = ['#e5382f', '#ff8a1f', '#ffd23a', '#2ba860', '#2f8de4', '#8a55cc'], KEYS = [['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH'], ['KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Backslash']], GRIFF = ['', '13', '12', '1', '', '12'];
  const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, el = document.createElement('div'), st = document.createElement('style');
  st.textContent = `#band{position:fixed;inset:0;z-index:86;display:grid;grid-template:minmax(0,1fr) 52px minmax(0,1fr)/minmax(0,1fr);background:#2a2130;color:#2a2130;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none}
#band button{touch-action:none;-webkit-tap-highlight-color:transparent}#band img{pointer-events:none;-webkit-user-drag:none}
#band .halb{display:flex;flex-direction:column;gap:8px;min-width:0;min-height:0;padding:max(8px,env(safe-area-inset-top)) 10px 10px;background:var(--f)}#band .halb.um{transform:rotate(180deg)}#band .h0{--f:#e6dafb;--d:#8a55cc}#band .h1{--f:#ffe3c9;--d:#e0661a}
#band .kopf{display:flex;align-items:center;gap:6px}#band .kopf b{flex:1;min-width:0;font-size:22px;font-weight:700;color:var(--d)}#band .kopf button{flex:none;width:48px;height:48px;min-height:0;padding:3px;border-radius:14px;background:#fff9;box-shadow:none}#band .kopf img{width:100%;height:100%;object-fit:contain;display:block}#band .kopf [aria-pressed=true]{background:#fff;box-shadow:0 0 0 3px var(--d)}
#band .feld{flex:1;min-height:0;display:grid;gap:8px}#band .feld button{min-width:0;min-height:0;padding:4px;border-radius:20px;background:#fff;box-shadow:0 5px 0 #0003;overflow:hidden}#band .feld .an{transform:translateY(4px);box-shadow:0 1px 0 #0003;filter:brightness(1.12)}
#band .trommeln{grid-template-columns:repeat(6,minmax(0,1fr))}#band .trommeln img{display:block;width:100%;height:100%;object-fit:contain}#band .trommeln .an{background:var(--hell,#fff);filter:none}#band .trommeln .an img{transform:scale(var(--gr,1.12))}
#band .noten{grid-template:minmax(0,3fr) minmax(0,4fr)/repeat(6,minmax(0,1fr));gap:6px}#band .noten>div{grid-column:1/-1;min-height:0;display:grid;place-items:center}#band .noten>div img{height:100%;width:100%;min-height:0;object-fit:contain}#band .noten>div .lang{transform:scale(1.7)}#band .noten button{background:var(--c);color:#fff;font-size:26px;font-weight:700;text-shadow:0 1px 2px #0006;border-radius:16px}
#band .mitte{display:flex;align-items:center;justify-content:center;gap:16px;background:#2a2130;color:#fff8ea}#band .mitte b{font-size:19px}#band .mitte button{width:44px;height:44px;min-height:0;padding:0;display:grid;place-items:center;border-radius:50%;background:#fff8ea;box-shadow:none}#band .mitte svg{width:24px;height:24px;fill:none;stroke:#2a2130;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
@media(orientation:landscape){#band{grid-template:minmax(0,1fr)/minmax(0,1fr) 56px minmax(0,1fr)}#band .halb.um{transform:none}#band .mitte{flex-direction:column}#band .mitte b{writing-mode:vertical-rl}#band .dreh{display:none!important}#band .h0{padding-left:max(10px,env(safe-area-inset-left))}#band .h1{padding-right:max(10px,env(safe-area-inset-right))}}
@media(max-width:430px) and (orientation:portrait),(max-width:900px) and (orientation:landscape){#band .kopf{gap:5px}#band .kopf button{width:46px;height:46px}#band .kopf b{font-size:20px}}@media(max-width:380px) and (orientation:portrait),(max-width:760px) and (orientation:landscape){#band .kopf{gap:4px}#band .kopf button{width:39px;height:42px}#band .kopf b{font-size:17px}}@media(max-width:700px) and (orientation:landscape){#band .kopf button{width:35px}#band .kopf b{font-size:16px}}
@media(min-width:760px) and (min-height:700px){#band .kopf button{width:68px;height:68px}#band .kopf b{font-size:30px}#band .noten button{font-size:36px}}`;
  st.textContent += `#band.fenster{inset:max(12px,12vh) max(12px,5vw);border-radius:26px;overflow:hidden;box-shadow:0 0 0 5px #fff8ea,0 14px 40px #0008}#bandhinter{position:fixed;inset:0;z-index:85;background:#1b1c4a4d;touch-action:none}#bandhinter[hidden]{display:none}@media (max-height:480px){#band.fenster{inset:12px max(12px,7vw)}}`; const hinter = document.createElement('div'); hinter.id = 'bandhinter'; hinter.hidden = true; let nachher = null; // als Fenster über einem anderen Spiel
  document.head.append(st); el.id = 'band'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Band');
  el.innerHTML = `<section class="halb h0" aria-label="Paul"></section><div class="mitte"><button class="dreh" data-a="dreh" aria-label="Obere Hälfte umdrehen">${svg('<path d="M4 10a8 8 0 0 1 14-4l2 2M20 3v5h-5M20 14a8 8 0 0 1-14 4l-2-2M4 21v-5h5"/>')}</button><b>Unsere Band</b><button data-a="zu" aria-label="Band beenden">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div><section class="halb h1" aria-label="Levi"></section>`;
  document.body.append(el); const H = [...el.querySelectorAll('.halb')];
  let wahl = ['', ''], um = true; const finger = new Map(), rueck = new Map();
  const moeglich = () => [...(TROMMELN.some(X.hat) ? ['schlagzeug'] : []), 'perc', ...TASTEN.filter(X.hat)], bildVon = k => X.icons[k === 'perc' ? 'bongos' : k === 'schlagzeug' ? TROMMELN.slice().reverse().find(X.hat) : k];
  function male(s) {
    const w = wahl[s], T = (SATZ[w] || []).filter(X.hat), oben = T.length > 3 ? T.length - 2 : T.length, breit = i => T.length > 3 && i >= oben ? 3 : 6 / oben;
    H[s].innerHTML = `<div class="kopf"><b>${['Paul', 'Levi'][s]}</b>${moeglich().map(k => `<button data-i="${k}" aria-pressed="${k === w}" aria-label="${NAME[k]}"><img alt="" src="${bildVon(k)}"></button>`).join('')}</div>` + (SATZ[w]
      ? `<div class="feld trommeln">${T.map((k, i) => `<button data-t="${k}" style="grid-column:span ${breit(i)}" aria-label="${NAME[k]}"><img alt="" src="${X.icons[k]}"></button>`).join('')}</div>`
      : `<div class="feld noten"><div><img class="gross${w === 'floete' ? ' lang' : ''}" alt="" src="${X.icons[w]}"></div>${BUNT.map((c, i) => `<button data-t="${w}${i}" style="--c:${c}">${'CDEFGA'[i]}</button>`).join('')}</div>`);
  }
  function nimm(s, k) { for (const [id, f] of [...finger]) if (f.s === s) los(id); wahl[s] = k; X.merke({ wahl, gerade: !um }); male(s); }
  // Das große Bild zeigt, was die Hand macht: Tasten am Piano, Ventile an der Trompete, zugehaltene Löcher an der Flöte
  function zeige(s, k) { const g = H[s].querySelector('.gross'); if (!g) return; clearTimeout(rueck.get(s)); const w = wahl[s], n = k ? +k.slice(-1) : -1; g.src = n >= 0 && (w === 'piano' ? X.icons['taste' + n] : w === 'floete' ? X.icons['griff' + n] : w === 'trompete' && GRIFF[n] && X.icons['ventil' + GRIFF[n]]) || X.icons[w]; }
  function druck(id, b, e) {
    los(id); const k = b.dataset.t, s = H.indexOf(b.closest('.halb')); const st = e ? X.staerke(b, e, k) : 1; b.style.setProperty('--hell', X.hell(st)); b.style.setProperty('--gr', 1 + .13 * st); X.an(`band${s}-${id}`, k, st); finger.set(id, { b, s, k, x: e && e.clientX, y: e && e.clientY, t: performance.now(), weg: 0 }); b.classList.add('an'); zeige(s, k);
  }
  function los(id) { const f = finger.get(id); if (!f) return; finger.delete(id); X.aus(`band${f.s}-${id}`); if (![...finger.values()].some(o => o.b === f.b)) f.b.classList.remove('an'); const noch = [...finger.values()].find(o => o.s === f.s); if (noch) zeige(f.s, noch.k); else rueck.set(f.s, setTimeout(zeige, wahl[f.s] === 'floete' ? 1600 : 130, f.s, '')); }
  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button) return; const b = e.target.closest('button'); if (!b || !b.dataset.t) return; e.preventDefault(); if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId); druck(e.pointerId, b, e);
  });
  el.addEventListener('pointermove', e => { // über die Tasten streichen; niemand rutscht dabei in die Hälfte des anderen
    const f = finger.get(e.pointerId); if (f && f.k.startsWith('bongo')) { // Finger drauflassen und wischen: das Fell wird gerieben
      const d = Math.hypot(e.clientX - f.x, e.clientY - f.y), n = performance.now(), dt = Math.max(8, n - f.t), q = f.b.getBoundingClientRect(); f.x = e.clientX; f.y = e.clientY; f.t = n; f.weg += d; if (f.weg > 9 && d > .5 && f.x > q.left && f.x < q.right && f.y > q.top && f.y < q.bottom) X.reib(`band${f.s}-${e.pointerId}`, f.k, d / dt * 1000 / q.width / 4, X.staerke(f.b, e, f.k)); return; }
    if (!f || SATZ[wahl[f.s]]) return; const x = document.elementFromPoint(e.clientX, e.clientY), b = x && x.closest('#band [data-t]'); if (b && b !== f.b && H[f.s].contains(b)) druck(e.pointerId, b);
  });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => los(e.pointerId), true);
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.a === 'zu') return close(); if (d.a === 'dreh') { um = !um; H[0].classList.toggle('um', um); X.merke({ wahl, gerade: !um }); return; }
    if (d.i) return nimm(H.indexOf(b.closest('.halb')), d.i); if (d.t && !e.detail) { druck('klick', b); setTimeout(los, 180, 'klick'); }
  });
  for (const n of ['contextmenu', 'dblclick', 'gesturestart', 'touchmove']) el.addEventListener(n, e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => {
    if (el.hidden) return; e.stopPropagation(); if (e.code === 'Escape') return close(); if (e.repeat || e.ctrlKey || e.metaKey || e.altKey) return; const s = KEYS.findIndex(k => k.includes(e.code)); if (s < 0) return; const b = H[s].querySelectorAll('[data-t]')[KEYS[s].indexOf(e.code)]; if (b) { e.preventDefault(); druck(e.code, b); }
  }, true);
  addEventListener('keyup', e => los(e.code), true); const alleLos = () => { for (const id of [...finger.keys()]) los(id); }; addEventListener('blur', alleLos); document.addEventListener('visibilitychange', alleLos);
  function open(ende) {
    const m = moeglich(); if (!m.length) return; const w = X.wahl() || {}; um = !w.gerade; // hochkant sitzen sich die Kinder gegenüber: obere Hälfte steht auf dem Kopf
    const alt = w.wahl || []; wahl = [m.includes(alt[0]) ? alt[0] : m[0], m.includes(alt[1]) ? alt[1] : m[1] || m[0]]; H[0].classList.toggle('um', um); male(0); male(1); nachher = ende || null; el.classList.toggle('fenster', !!ende); if (ende && !hinter.isConnected) el.before(hinter); hinter.hidden = !ende; el.hidden = false; el.querySelector('[data-a=zu]').focus({ preventScroll: true });
  }
  function close() { if (el.hidden) return; alleLos(); el.hidden = hinter.hidden = true; const f = nachher; nachher = null; if (f) f(); else X.ende(); }
  return { open, close, get on() { return !el.hidden; }, get wahl() { return wahl; }, get finger() { return finger; } };
};
