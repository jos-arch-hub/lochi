// Mischpult: Jedes Instrument hat eine Tonspur mit acht Takten. In die Takte legt man Blöcke, fertige oder selbst gespielte, und alles klingt zusammen.
// Ein Takt hat 16 kleine Schritte. Ein Block ist eine Zahl (fertiges Muster 0 bis 3) oder eine Liste von Schlägen [Schritt, Ton, Länge, Stärke].
// Gleiche Blocknummern passen immer zusammen: 1 = C, 2 = a-Moll, 3 = F, 4 = G
window.Mischpult = function (X) {
  const MIX = .82, TAKTE = 8, FEIN = 16, SPUREN = ['bass', 'trommel', 'hihat', 'becken', 'triangel', 'piano', 'ukulele', 'floete', 'trompete', 'stimme'], TON = { piano: 1, ukulele: 1, floete: 1, trompete: 1 };
  const NAME = { bass: 'Basstrommel', trommel: 'Trommel', hihat: 'Hi-Hat', becken: 'Becken', triangel: 'Triangel', piano: 'Piano', ukulele: 'Ukulele', floete: 'Flöte', trompete: 'Trompete', stimme: 'Meine Stimme' };
  const FARBE = { bass: '#e5382f', trommel: '#ff8a1f', hihat: '#e0a800', becken: '#2ba860', triangel: '#14a3a3', piano: '#2f8de4', ukulele: '#5b62d6', floete: '#8a55cc', trompete: '#d9489a', stimme: '#7a5a48' }, BUNT = ['#e5382f', '#ff8a1f', '#ffd23a', '#2ba860', '#2f8de4', '#8a55cc'];
  const S = (...s) => s.map(x => Array.isArray(x) ? [x[0], 0, 0, x[1]] : [x, 0, 0, 1]), M = (...m) => m.map(([s, t, l = 2]) => [s, t, l, 1]), AK = (T, ...z) => z.flatMap(([s, l]) => T.map(t => [s, t, l, .8]));
  const MUSTER = {
    bass: [S(0, 8), S(0, 6, 8), S(0, 4, 8, 12), S(0, 3, 8, 11)], trommel: [S(4, 12), S(4, 12, [14, .5]), S(4, [7, .4], [9, .4], 12), S([8, .5], [10, .6], [12, .8], [13, .8], 14, 15)],
    hihat: [S(0, 4, 8, 12), S(0, [2, .5], 4, [6, .5], 8, [10, .5], 12, [14, .5]), S(2, 6, 10, 14), S(0, [2, .5], [3, .5], 4, [6, .5], [7, .5], 8, [10, .5], [11, .5], 12, [14, .5], [15, .5])], becken: [S(0), S(0, [8, .6]), S(12), S([0, .4], [4, .4], [8, .4], [12, .4])], triangel: [S(0), S(4, 12), S(0, 6, 12), S(2, 6, 10, 14)],
    piano: [AK([0, 2, 4], [0, 6], [8, 6]), AK([0, 2, 5], [0, 6], [8, 6]), AK([0, 3, 5], [0, 6], [8, 6]), AK([1, 3, 4], [0, 4], [6, 2], [8, 6])],
    ukulele: [M([0, 0], [2, 2], [4, 4], [6, 2], [8, 0], [10, 2], [12, 4], [14, 2]), M([0, 5], [2, 0], [4, 2], [6, 0], [8, 5], [10, 0], [12, 2], [14, 0]), M([0, 3], [2, 5], [4, 0], [6, 5], [8, 3], [10, 5], [12, 0], [14, 5]), M([0, 4], [2, 1], [4, 3], [6, 1], [8, 4], [10, 1], [12, 3], [14, 4])],
    floete: [M([0, 2, 3], [4, 4, 3], [8, 5, 2], [10, 4, 5]), M([0, 5, 5], [6, 4], [8, 2, 3], [12, 0, 3]), M([0, 3, 2], [2, 5, 2], [4, 5, 3], [8, 3, 6]), M([0, 4, 3], [4, 3, 2], [6, 1, 2], [8, 4, 7])],
    trompete: [M([0, 4, 2], [3, 4, 2], [6, 4, 4]), M([4, 5, 2], [6, 5, 2], [8, 2, 5]), M([0, 3, 2], [3, 3, 2], [6, 5, 5]), M([0, 1, 2], [4, 3, 2], [8, 4, 6])], stimme: [S(0), S(0, 8), S(0, 4, 8, 12), S(8)] };
  const HMS = [.18, .15, .125], TEMPO = ['langsam', 'normal', 'schnell'], WER = ['Paul', 'Levi'], leer = () => Array(TAKTE).fill(null), eng = (x, a, b) => Math.max(a, Math.min(b, x));
  const svg = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`, el = document.createElement('div'), st = document.createElement('style');
  st.textContent = `#misch{position:fixed;inset:0;z-index:86;display:grid;grid-template:auto auto minmax(0,1fr) auto/minmax(0,1fr);gap:8px;padding:max(8px,env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) max(10px,env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box;background:#2a2130;color:#fff8ea;font-family:Fredoka,"Trebuchet MS",sans-serif;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;overscroll-behavior:none;touch-action:none}#misch[hidden],#misch [hidden]{display:none!important}
#misch button{touch-action:none;-webkit-tap-highlight-color:transparent;min-width:0;min-height:0;padding:0;box-shadow:none;color:#2a2130;background:#fff8ea}#misch :focus-visible{outline:3px solid #fff;outline-offset:2px}#misch img{pointer-events:none;-webkit-user-drag:none;object-fit:contain;display:block}#misch svg{fill:none;stroke:currentColor;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
#misch .oben{display:flex;align-items:center;gap:8px}#misch h2{flex:1;min-width:0;margin:0;font-size:24px;line-height:1.1;font-weight:700}#misch .lied{height:44px;padding:0 14px;border-radius:14px;background:#4b3f55;color:#fff8ea;font-size:17px;font-weight:700}#misch .lied[aria-pressed=true]{background:var(--c);color:#fff;box-shadow:0 0 0 3px #fff8ea}#misch .zu{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center}#misch .zu svg{width:24px;height:24px}
#misch .leiste{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(0,1.7fr) repeat(4,minmax(0,1fr));gap:6px}#misch .leiste button{height:58px;border-radius:16px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:14px;line-height:1.1;font-weight:700}#misch .leiste svg{width:28px;height:28px;flex:none}#misch .leiste button:disabled{opacity:.4}#misch .spiel{background:#3ec46d}#misch .rec i{width:22px;height:22px;margin:3px;border-radius:50%;background:#e5382f}#misch .rec.an{background:#e5382f;color:#fff}#misch .rec.an i{background:#fff;border-radius:4px}
#misch .spuren{position:relative;display:grid;grid-template-columns:52px repeat(8,minmax(0,1fr));grid-template-rows:22px;grid-auto-rows:minmax(0,1fr);gap:4px 3px;min-height:0;background:#1d1624;border-radius:18px;padding:6px 8px 8px 6px}#misch .zahl{background:none;color:#cdbfda;font-size:15px;font-weight:700;border-radius:8px}#misch .zahl.jetzt{background:#ffd23a;color:#2a2130}
#misch .kopf{position:relative;border-radius:12px;display:grid;place-items:center;overflow:hidden;background:#fff8ea}#misch .kopf img{position:absolute;inset:2px;width:calc(100% - 4px);height:calc(100% - 4px)}#misch .kopf.an{box-shadow:0 0 0 3px var(--c)}#misch .kopf.stumm img{opacity:.25}#misch .kopf.stumm::after{content:"";position:absolute;width:70%;height:4px;border-radius:2px;background:#e5382f;transform:rotate(-35deg)}#misch .kopf.klingt{background:color-mix(in srgb,var(--c) 45%,#fff8ea)}
#misch .takt{border-radius:9px;background:#3a3044;overflow:hidden}#misch .an-spur{background:#51445f}#misch .takt.voll{background:var(--c)}#misch .takt.stumm{opacity:.45}#misch .takt svg,#misch .pinsel svg{display:block;width:100%;height:100%;stroke:none;fill:#fff}#misch .takt.ziel{box-shadow:0 0 0 3px #fff}#misch .takt.weg{opacity:.35}
#misch .strich{position:absolute;top:6px;bottom:6px;width:3px;margin-left:-1px;border-radius:2px;background:#ffd23a;pointer-events:none;left:0}
#misch .pult{display:grid;gap:8px;background:#fff8ea;color:#2a2130;border-radius:20px;padding:10px;min-height:0}#misch .regler{display:grid;grid-template-columns:auto minmax(0,1fr) 48px;align-items:center;gap:10px}#misch .regler b{font-size:18px;color:var(--c)}#misch .regler input{width:100%;height:44px;margin:0;touch-action:pan-y;-webkit-appearance:none;appearance:none;background:none}#misch .regler input::-webkit-slider-runnable-track{height:12px;border-radius:6px;background:linear-gradient(90deg,var(--c) var(--w,80%),#d9ccb6 var(--w,80%))}#misch .regler input::-moz-range-track{height:12px;border-radius:6px;background:linear-gradient(90deg,var(--c) var(--w,80%),#d9ccb6 var(--w,80%))}#misch .regler input::-webkit-slider-thumb{-webkit-appearance:none;width:26px;height:38px;margin-top:-13px;border-radius:9px;border:3px solid #2a2130;background:linear-gradient(90deg,#fff 42%,#2a2130 42% 58%,#fff 58%)}#misch .regler input::-moz-range-thumb{width:20px;height:32px;border-radius:9px;border:3px solid #2a2130;background:linear-gradient(90deg,#fff 42%,#2a2130 42% 58%,#fff 58%)}#misch .regler button{height:44px;border-radius:14px;display:grid;place-items:center;background:#eadfcd}#misch .regler button[aria-pressed=true]{background:#e5382f;color:#fff}#misch .regler svg{width:26px;height:26px}
#misch .bloecke{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:7px}#misch .pinsel{height:56px;border-radius:12px;background:var(--c);display:grid;grid-template-rows:20px 1fr;overflow:hidden;opacity:.72}#misch .pinsel b{font-size:14px;line-height:20px;color:#fff;background:#0003}#misch .pinsel[aria-pressed=true]{opacity:1;box-shadow:0 0 0 3px #fff8ea,0 0 0 6px #2a2130}
#misch .tasten{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}#misch .tasten button{height:64px;border-radius:14px;background:var(--t);color:#fff;font-size:22px;font-weight:700;text-shadow:0 1px 2px #0007}#misch .tasten .schlag{grid-column:1/-1;background:#fff;box-shadow:inset 0 0 0 3px var(--c)}#misch .tasten .schlag img{height:58px;margin:0 auto}#misch .tasten .runter{filter:brightness(1.15);transform:translateY(2px)}#misch .tasten .schlag.runter{background:var(--hell,#fff)}
@media(max-width:370px){#misch h2{font-size:19px}#misch .leiste button span{display:none}#misch .lied{padding:0 10px}}
@media(orientation:landscape) and (max-height:620px){#misch{grid-template:44px minmax(0,1fr)/minmax(0,1fr) minmax(0,300px);gap:6px 8px}#misch h2{display:none}#misch .oben{grid-area:1/2;justify-content:flex-end}#misch .leiste{grid-area:1/1}#misch .leiste button{height:44px;flex-direction:row;gap:6px}#misch .spuren{grid-area:2/1;grid-template-rows:18px;gap:3px}#misch .pult{grid-area:2/2;align-content:space-between}}
@media(min-width:760px) and (min-height:700px){#misch{padding:18px max(18px,calc(50vw - 520px))}#misch h2{font-size:32px}#misch .spuren{grid-template-columns:84px repeat(8,minmax(0,1fr))}#misch .leiste button{height:62px;font-size:20px;flex-direction:row;gap:8px}#misch .pinsel{height:72px}#misch .tasten button{height:80px}}`;
  document.head.append(st); el.id = 'misch'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Mischpult'); document.body.append(el);
  let D = null, nr = 0, sp = [], wahl = '', zurueck = [], lauf = null, zug = null; const finger = new Map(), Q = q => el.querySelector(q), lied = () => D.l[nr], spur = k => lied().s[k] || (lied().s[k] = leer()), laut = k => lied().v[k] ?? .8, h = () => HMS[lied().t];

  /* ---------- Speichern: was nicht passt, fliegt beim Laden raus ---------- */
  const note = n => Array.isArray(n) && n.every(Number.isFinite) && n[0] >= 0 && n[0] < FEIN ? [n[0] | 0, eng(n[1] | 0, 0, 5), eng(n[2] | 0, 0, 32), eng(+n[3] || 1, .1, 1)] : null, block = b => Number.isInteger(b) && b >= 0 && b < 4 ? b : Array.isArray(b) && b.length ? b.map(note).filter(Boolean) : null;
  function laden() {
    const r = X.lies() || {}, L = i => { const q = (r.l || [])[i]; if (!q || !q.s) return null; const z = { t: [0, 1, 2].includes(q.t) ? q.t : 1, s: {}, v: {}, m: {} }; for (const k of SPUREN) { if (Array.isArray(q.s[k])) z.s[k] = leer().map((_, j) => block(q.s[k][j])); if (q.v && Number.isFinite(q.v[k])) z.v[k] = eng(q.v[k], 0, 1); if (q.m && q.m[k]) z.m[k] = 1; } return z; };
    D = { l: [L(0) || beispiel(0), L(1) || beispiel(1)], e: {} }; for (const k of SPUREN) { const b = r.e && block(r.e[k]); if (Array.isArray(b)) D.e[k] = b; } nr = r.n === 1 ? 1 : 0;
  }
  const merke = () => X.merke({ ...D, n: nr }), sichern = () => { zurueck.push(JSON.stringify([nr, lied()])); if (zurueck.length > 40) zurueck.shift(); };
  // Ein fertiges Lied zum Loslegen: Es fängt klein an, dann kommen immer mehr Instrumente dazu
  function beispiel(art) {
    const z = n => Math.floor(Math.random() * n), fest = art !== undefined, a = fest ? art : z(4), R = [[0, 1, 2, 3, 0, 1, 2, 3], [0, 2, 0, 3, 1, 2, 3, 0], [1, 2, 0, 3, 1, 2, 0, 3], [0, 0, 2, 3, 0, 0, 2, 3]][a], ab = (n, f) => R.map((x, i) => i < n ? null : f(x, i)), g = fest ? art : z(2);
    return { t: fest ? 1 : z(3), v: {}, m: {}, s: { bass: ab(0, (x, i) => i % 4 === 3 ? 3 : g), trommel: ab(1, (x, i) => i === 7 ? 3 : i % 4 === 3 ? 1 : 0), hihat: ab(2, () => g ? 1 : 2), becken: ab(0, (x, i) => i % 4 ? null : 0), triangel: ab(4, (x, i) => i % 2 ? 1 : null), piano: g ? ab(4, x => x) : ab(0, x => x), ukulele: g ? ab(0, x => x) : ab(4, x => x), floete: ab(2, (x, i) => i % 4 < 2 || i > 5 ? x : null), trompete: ab(4, (x, i) => i < 6 ? x : null) } };
  }

  /* ---------- Bild ---------- */
  const noten = (k, b) => typeof b === 'number' ? MUSTER[k][b] : b || [];
  const bildVon = (k, b) => `<svg viewBox="0 0 64 24" preserveAspectRatio="none" aria-hidden="true">${noten(k, b).map(([s, t, l, z]) => TON[k] ? `<rect x="${s * 4 + .5}" y="${19 - t * 3.2}" width="${Math.min(64 - s * 4, Math.max(2, l) * 4) - 1}" height="3.4" rx="1"/>` : `<rect x="${s * 4 + .5}" y="${12 - 8 * z}" width="3.4" height="${16 * z}" rx="1"/>`).join('')}</svg>`;
  const pinselVon = k => { const st_ = X.studio(k), a = [0, 1, 2, 3].map(i => [String(i + 1), i]); st_.forEach((b, i) => a.push(['♪' + (st_.length > 1 ? i + 1 : ''), b, 'Aus dem Musikstudio'])); if (D.e[k]) a.push(['Ich', D.e[k], 'Selbst gespielt']); return a; }, gleich = (a, b) => JSON.stringify(a) === JSON.stringify(b), pinsel = {};
  function rahmen() {
    el.innerHTML = `<div class="oben"><h2>Mischpult</h2>${WER.map((n, i) => `<button class="lied" data-lied="${i}" style="--c:${['#8a55cc', '#e0661a'][i]}">${n}</button>`).join('')}<button class="zu" data-a="zu" aria-label="Mischpult schließen">${svg('<path d="M6 6l12 12M18 6L6 18"/>')}</button></div>
<div class="leiste"><button class="spiel" data-a="spiel"></button><button class="rec" data-a="rec"><i></i><span>Aufnehmen</span></button><button data-a="tempo"></button><button data-a="wuerfel" aria-label="Neues Lied würfeln">${svg('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8.500 8.500h.01M15.500 15.500h.01M12 12h.01M15.500 8.500h.01M8.500 15.500h.01" stroke-width="3.200"/>')}</button><button data-a="undo" aria-label="Rückgängig">${svg('<path d="M9 5 4 10l5 5M4 10h10a5 5 0 0 1 0 10h-3"/>')}</button><button data-a="leer" aria-label="Alles leeren">${svg('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/>')}</button></div>
<div class="spuren"></div><div class="pult"></div>`; spurenBild(); pultBild(); leiste();
  }
  function spurenBild() {
    Q('.spuren').innerHTML = '<span></span>' + Array.from({ length: TAKTE }, (_, i) => `<button class="zahl" data-ab="${i}" aria-label="Ab Takt ${i + 1} spielen">${i + 1}</button>`).join('') + sp.map(k => `<button class="kopf" data-k="${k}" style="--c:${FARBE[k]}" aria-label="${NAME[k]}"><img alt="" src="${X.icons[k === 'stimme' ? 'mikro' : k]}"></button>` + leer().map((_, i) => `<button class="takt" data-s="${k}" data-i="${i}" style="--c:${FARBE[k]}"></button>`).join('')).join('') + '<div class="strich" hidden></div>'; for (const k of sp) spurBild(k);
  }
  const zelle = (k, i) => Q(`.takt[data-s=${k}][data-i="${i}"]`);
  function taktBild(k, i) { const b = spur(k)[i], z = zelle(k, i); if (!z) return; z.classList.toggle('voll', b !== null); z.innerHTML = b === null ? '' : bildVon(k, b); z.setAttribute('aria-label', `${NAME[k]}, Takt ${i + 1}, ${b === null ? 'leer' : typeof b === 'number' ? 'Block ' + (b + 1) : 'selbst gespielt'}`); }
  function spurBild(k) { const st_ = !!lied().m[k], o = Q(`.kopf[data-k=${k}]`); o.classList.toggle('stumm', st_); o.classList.toggle('an', k === wahl); o.setAttribute('aria-pressed', k === wahl); for (let i = 0; i < TAKTE; i++) { taktBild(k, i); const z = zelle(k, i); z.classList.toggle('stumm', st_); z.classList.toggle('an-spur', k === wahl); } }
  function pultBild() {
    const k = wahl, P = pinselVon(k), stumm = !!lied().m[k]; if (!P.some(p => gleich(p[1], pinsel[k]))) pinsel[k] = 0; const p = Q('.pult'); p.style.setProperty('--c', FARBE[k]);
    p.innerHTML = `<div class="regler"><b>${NAME[k]}</b><input type="range" min="0" max="100" value="${Math.round(laut(k) * 100)}" style="--w:${Math.round(laut(k) * 100)}%" aria-label="Lautstärke ${NAME[k]}"><button data-a="stumm" aria-pressed="${stumm}" aria-label="Stumm">${svg(`<path d="M4 9.500v5h4l5 4v-13l-5 4z"/>${stumm ? '<path d="M16.500 9.500l5 5M21.500 9.500l-5 5"/>' : '<path d="M16.500 9a4.500 4.500 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11"/>'}`)}</button></div>
<div class="bloecke">${P.map(([n, b, t], i) => `<button class="pinsel" data-p="${i}" aria-pressed="${gleich(b, pinsel[k])}" aria-label="${t || 'Block ' + n}"><b>${n}</b>${bildVon(k, b)}</button>`).join('')}</div>
<div class="tasten">${TON[k] ? BUNT.map((c, i) => `<button data-t="${i}" style="--t:${c}">${'CDEFGA'[i]}</button>`).join('') : `<button class="schlag" data-t="0" aria-label="${NAME[k]} spielen"><img alt="" src="${X.icons[k === 'stimme' ? 'mikro' : k]}"></button>`}</div>`;
  }
  function leiste() {
    const s = Q('.spiel'), r = Q('.rec'), t = Q('[data-a=tempo]'); s.innerHTML = lauf ? svg('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>') + '<span>Stopp</span>' : svg('<path d="M8 5l11 7-11 7z" fill="currentColor"/>') + '<span>Abspielen</span>'; s.setAttribute('aria-label', lauf ? 'Stopp' : 'Abspielen'); r.classList.toggle('an', !!(lauf && lauf.rec)); r.setAttribute('aria-label', 'Aufnehmen'); r.setAttribute('aria-pressed', !!(lauf && lauf.rec)); if (!lauf || !lauf.rec) r.lastElementChild.textContent = 'Aufnehmen';
    t.innerHTML = svg([ '<path d="M3 18h16a2 2 0 0 0 2-2V9M21 9l-1.500-3M21 9l1-3"/><circle cx="11" cy="12" r="6"/><path d="M11 12a2.500 2.500 0 1 1 2.500 2.500"/>', '<circle cx="12" cy="13" r="8"/><path d="M12 13V8M9 2h6"/>', '<path d="M4 6l7 6-7 6zM13 6l7 6-7 6z" fill="currentColor"/>' ][lied().t]); t.setAttribute('aria-label', 'Tempo: ' + TEMPO[lied().t]); Q('[data-a=undo]').disabled = !zurueck.length; Q('[data-a=leer]').disabled = !sp.some(k => spur(k).some(b => b !== null)); el.querySelectorAll('.lied').forEach((b, i) => b.setAttribute('aria-pressed', i === nr));
  }
  function waehle(k) { if (k === wahl) return; const a = wahl; wahl = k; if (a && sp.includes(a)) spurBild(a); spurBild(k); pultBild(); }

  /* ---------- Abspielen: immer ein kleines Stück voraus, damit es nicht stolpert ---------- */
  function start(rec, ab = 0) { stopp(); const ac = X.ac(); if (!ac) return; const vor = rec ? FEIN : 0; lauf = { rec, n: ab * FEIN - vor, t: ac.currentTime + .15, ring: {}, frisch: new Map(), uhr: setInterval(takt, 25), h: h() }; lauf.t0 = lauf.t - lauf.n * lauf.h; leiste(); requestAnimationFrame(strich); }
  function stopp() { if (!lauf) return; clearInterval(lauf.uhr); X.aus(lauf.ring); lauf = null; el.querySelectorAll('.jetzt,.klingt').forEach(b => b.classList.remove('jetzt', 'klingt')); if (Q('.strich')) Q('.strich').hidden = true; if (Q('.spiel')) leiste(); merke(); }
  const GANZ = TAKTE * FEIN, mod = n => (n % GANZ + GANZ) % GANZ;
  function takt() {
    const ac = X.ac(), L = lauf; if (!L) return; if (ac.state !== 'running') { L.t0 = ac.currentTime + .1 - L.n * L.h; return; }
    if (L.h !== h()) { L.t0 = L.t0 + L.n * L.h - L.n * h(); L.h = h(); } // neues Tempo ab dem nächsten Schritt
    while (L.t0 + L.n * L.h < ac.currentTime + .12) {
      const n = L.n++, t = L.t0 + n * L.h, m = mod(n), i = Math.floor(m / FEIN), s = m % FEIN; if (t < ac.currentTime - .1) continue; const warte = Math.max(0, (t - ac.currentTime) * 1000);
      if (n >= 0) for (const k of sp) { const b = spur(k)[i]; if (b === null || lied().m[k]) continue; let kl = false; for (const [q, ton, l, z] of noten(k, b)) if (q === s && L.frisch.get(k + ton) !== n) { X.ton(TON[k] ? k + ton : k, l, t, z, laut(k) * MIX, L.h, L.ring); kl = true; } if (kl) setTimeout(blitz, warte, k, L); }
      if (L.rec && s % 4 === 0) X.tick(!s, t); setTimeout(() => { if (lauf !== L) return; if (s % 4 === 0 && L.rec) Q('.rec span').textContent = n < 0 ? String(4 - s / 4) : 'Läuft'; }, warte);
    }
  }
  function blitz(k, L) { if (lauf !== L) return; const o = Q(`.kopf[data-k=${k}]`); if (!o) return; o.classList.add('klingt'); clearTimeout(o.uhr); o.uhr = setTimeout(() => o.classList.remove('klingt'), 110); }
  function strich() {
    if (!lauf || el.hidden) return; requestAnimationFrame(strich); const x = (X.ac().currentTime - lauf.t0) / lauf.h, s = Q('.strich'); if (x < 0) { s.hidden = true; return; } const m = mod(x), i = Math.floor(m / FEIN), z = zelle(sp[0], i); s.hidden = false; s.style.transform = `translateX(${z.offsetLeft + (m % FEIN) / FEIN * z.offsetWidth}px)`;
    if (lauf.i !== i) { lauf.i = i; el.querySelectorAll('.zahl').forEach((b, j) => b.classList.toggle('jetzt', j === i)); }
  }
  let vorhoer = null; function probe(k, b) { // einen Block kurz vorspielen, wenn gerade nichts läuft
    if (lauf) return; const ac = X.ac(); if (!ac) return; if (vorhoer) X.aus(vorhoer); vorhoer = {}; for (const [s, ton, l, z] of noten(k, b)) X.ton(TON[k] ? k + ton : k, l, ac.currentTime + .03 + s * h(), z, laut(k) * MIX, h(), vorhoer, true);
  }

  /* ---------- Blöcke legen, wegnehmen, verschieben ---------- */
  function setze(k, i, b) { spur(k)[i] = b === null || typeof b === 'number' ? b : JSON.parse(JSON.stringify(b)); taktBild(k, i); }
  function tippe(k, i) { waehle(k); sichern(); const b = spur(k)[i], p = pinsel[k] ?? 0; if (b !== null && gleich(b, p)) setze(k, i, null); else { setze(k, i, p); probe(k, p); } leiste(); merke(); }
  const unter = (e, k) => { const L = Q(`.takt[data-s=${k}][data-i="0"]`).getBoundingClientRect(), R = zelle(k, TAKTE - 1).getBoundingClientRect(); return eng(Math.floor((e.clientX - L.left) / (R.right - L.left) * TAKTE), 0, TAKTE - 1); };
  function zieh(e) {
    if (!zug || e.pointerId !== zug.id) return; const i = unter(e, zug.k); if (!zug.los && Math.hypot(e.clientX - zug.x, e.clientY - zug.y) < 10) return;
    if (zug.leer) { if (!zug.los) { zug.los = true; sichern(); waehle(zug.k); setze(zug.k, zug.i, pinsel[zug.k] ?? 0); } if (i !== zug.letzt || !zug.gemalt) { zug.gemalt = true; for (let j = Math.min(i, zug.letzt); j <= Math.max(i, zug.letzt); j++) if (spur(zug.k)[j] === null) setze(zug.k, j, pinsel[zug.k] ?? 0); zug.letzt = i; } return; }
    zug.los = true; el.querySelectorAll('.ziel').forEach(z => z.classList.remove('ziel')); zelle(zug.k, zug.i).classList.add('weg'); zelle(zug.k, i).classList.add('ziel'); zug.letzt = i;
  }
  function lasse(e, ab) {
    if (!zug || e.pointerId !== zug.id) return; const z = zug; zug = null; el.querySelectorAll('.ziel,.weg').forEach(q => q.classList.remove('ziel', 'weg')); if (z.leer && z.los) { leiste(); merke(); return; } if (ab) return; if (!z.los) return tippe(z.k, z.i);
    waehle(z.k); if (z.letzt !== z.i) { sichern(); const a = spur(z.k)[z.i], b = spur(z.k)[z.letzt]; setze(z.k, z.letzt, a); setze(z.k, z.i, b); leiste(); merke(); }
  }

  /* ---------- Selbst spielen und aufnehmen: Der Schlag rückt auf den nächsten halben Schlag, der Block entsteht in dem Takt, der gerade läuft ---------- */
  function druck(id, b, e) {
    los(id); const k = wahl, ton = +b.dataset.t, st_ = e ? X.staerke(b, e, k) : 1; b.style.setProperty('--hell', X.hell(st_)); b.classList.add('runter'); X.an('misch' + id, TON[k] ? k + ton : k, st_); const f = { b, k, ton, ab: performance.now() }; finger.set(id, f); const L = lauf; if (!L || !L.rec) return;
    const ac = X.ac(), spaet = e ? Math.min(.2, Math.max(0, (performance.now() - e.timeStamp) / 1000)) : 0, n = Math.round((ac.currentTime - spaet - (ac.outputLatency || 0) - L.t0) / L.h / 2) * 2; if (n < 0) return; const m = mod(n), i = Math.floor(m / FEIN), S_ = spur(k); if (!L.gesichert) { L.gesichert = true; sichern(); }
    if (!Array.isArray(S_[i]) ) S_[i] = []; const N = S_[i].filter(q => !(q[0] === m % FEIN && q[1] === ton)), neu = [m % FEIN, ton, 0, Math.round(st_ * 10) / 10]; N.push(neu); S_[i] = N; f.neu = neu; f.i = i; f.lied = lied(); L.frisch.set(k + ton, n); D.e[k] = N; taktBild(k, i); leiste();
  }
  function los(id) { const f = finger.get(id); if (!f) return; finger.delete(id); X.weg('misch' + id); f.b.classList.remove('runter'); if (!f.neu) return; const l = Math.round((performance.now() - f.ab) / 1000 / h()); f.neu[2] = (TON[f.k] || X.lang(f.k)) && l > 2 ? Math.min(l, 32) : 0; if (lied() === f.lied) taktBild(f.k, f.i); if (wahl === f.k) { pinselNeu(); } merke(); }
  function pinselNeu() { if (finger.size) return; const alt = Q('.bloecke'); if (!alt) return; const k = wahl; pinsel[k] = D.e[k] || 0; const t = document.createElement('div'); const P = pinselVon(k); t.innerHTML = P.map(([n, b, q], i) => `<button class="pinsel" data-p="${i}" aria-pressed="${i === P.length - 1}" aria-label="${q || 'Block ' + n}"><b>${n}</b>${bildVon(k, b)}</button>`).join(''); alt.replaceChildren(...t.childNodes); }

  el.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button) return; const b = e.target.closest('button'); if (!b) return; if (b.hasPointerCapture && b.hasPointerCapture(e.pointerId)) b.releasePointerCapture(e.pointerId);
    if (b.dataset.t) { e.preventDefault(); X.wach(); druck(e.pointerId, b, e); } else if (b.dataset.s && !zug) { X.wach(); const k = b.dataset.s, i = +b.dataset.i; zug = { id: e.pointerId, k, i, letzt: i, x: e.clientX, y: e.clientY, leer: spur(k)[i] === null }; }
  });
  addEventListener('pointermove', e => { if (el.hidden) return; zieh(e); const f = finger.get(e.pointerId); if (!f || !TON[f.k]) return; const x = document.elementFromPoint(e.clientX, e.clientY), b = x && x.closest('#misch [data-t]'); if (b && b !== f.b) druck(e.pointerId, b); });
  addEventListener('pointerup', e => { if (el.hidden) return; los(e.pointerId); lasse(e); }, true); addEventListener('pointercancel', e => { if (el.hidden) return; los(e.pointerId); lasse(e, true); }, true);
  el.addEventListener('input', e => { if (e.target.type !== 'range') return; lied().v[wahl] = e.target.value / 100; e.target.style.setProperty('--w', e.target.value + '%'); if (lied().m[wahl] && +e.target.value) { delete lied().m[wahl]; spurBild(wahl); const b = Q('[data-a=stumm]'); b.setAttribute('aria-pressed', false); } merke(); });
  el.addEventListener('change', e => { if (e.target.type === 'range') { probe(wahl, pinsel[wahl] ?? 0); pultBild(); } });
  function neuLied(q) { D.l[nr] = q; for (const k of sp) spurBild(k); pultBild(); leiste(); merke(); }
  el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; X.wach(); const d = b.dataset;
    if (d.t) { if (!e.detail) { druck('klick', b); setTimeout(los, 180, 'klick'); } return; } if (d.s) { if (!e.detail) tippe(d.s, +d.i); return; } if (d.k) return waehle(d.k);
    if (d.p) { const p = pinselVon(wahl)[d.p]; pinsel[wahl] = p[1]; el.querySelectorAll('.pinsel').forEach(q => q.setAttribute('aria-pressed', q === b)); return probe(wahl, p[1]); }
    if (d.ab) return start(false, +d.ab); if (d.lied) { if (+d.lied === nr) return; stopp(); nr = +d.lied; for (const k of sp) spurBild(k); pultBild(); leiste(); return merke(); }
    if (d.a === 'zu') close(); else if (d.a === 'spiel') lauf ? stopp() : start(false); else if (d.a === 'rec') { if (!lauf) start(true); else { lauf.rec = !lauf.rec; lauf.gesichert = false; leiste(); if (lauf.rec) Q('.rec span').textContent = 'Läuft'; } } else if (d.a === 'tempo') { lied().t = (lied().t + 1) % 3; leiste(); merke(); }
    else if (d.a === 'wuerfel') { sichern(); neuLied(beispiel()); if (!lauf) start(false); } else if (d.a === 'leer') { sichern(); stopp(); neuLied({ t: lied().t, s: {}, v: lied().v, m: {} }); } else if (d.a === 'undo') { const u = zurueck.pop(); if (!u) return; const [n, q] = JSON.parse(u); if (n !== nr) { stopp(); nr = n; } neuLied(q); }
    else if (d.a === 'stumm') { if (lied().m[wahl]) delete lied().m[wahl]; else lied().m[wahl] = 1; spurBild(wahl); pultBild(); merke(); }
  });
  for (const n of ['contextmenu', 'dblclick', 'gesturestart']) el.addEventListener(n, e => e.preventDefault()); el.addEventListener('touchmove', e => { if (e.target.type !== 'range') e.preventDefault(); }, { passive: false });
  let frageAn = false; addEventListener('spielpause', () => { frageAn = !el.hidden; ruhe(); }); addEventListener('pointerdown', () => { frageAn = false; }, true);
  addEventListener('keydown', e => { if (el.hidden) return; if (frageAn && document.querySelector('#pause:not([hidden])')) return; e.stopPropagation(); if (e.code === 'Escape') return close(); if (e.code === 'Space' && !e.target.closest('button')) { e.preventDefault(); lauf ? stopp() : start(false); } }, true);
  const ruhe = () => { for (const id of [...finger.keys()]) los(id); if (vorhoer) { X.aus(vorhoer); vorhoer = null; } if (zug) { zug = null; el.querySelectorAll('.ziel,.weg').forEach(q => q.classList.remove('ziel', 'weg')); } stopp(); }; document.addEventListener('visibilitychange', () => { if (document.hidden && !el.hidden) ruhe(); });
  function open() { sp = SPUREN.filter(X.hat); if (!sp.length) return; if (!D) laden(); zurueck = []; if (!sp.includes(wahl)) wahl = sp[0]; el.hidden = false; rahmen(); Q('[data-a=spiel]').focus({ preventScroll: true }); }
  function close() { if (el.hidden) return; ruhe(); el.hidden = true; X.ende(); }
  return { open, close, get on() { return !el.hidden; }, test: { get D() { return D; }, get lauf() { return lauf; }, get nr() { return nr; }, get wahl() { return wahl; }, MUSTER } };
};
