// Wer spielt? Ein Knopf für ganz Miami und die Sportplätze: Paul, Levi oder zu zweit. Die Wahl bleibt gemerkt
window.WER = (() => {
  let haupt = 0, offen = null; try { haupt = localStorage.getItem('schluckloch-wer') === '1' ? 1 : 0; } catch (e) {}
  const N = ['Paul', 'Levi'], F = ['#8d5bd6', '#ff8a2a'], H = [];
  const kopf = (i, x) => `<g transform="translate(${x} 0)" stroke="none"><path d="M-7.500 23c0-6 3-9 7.500-9s7.500 3 7.500 9z" fill="${F[i]}"/><circle cy="7.500" r="5.500" fill="#f3c9a2"/><path d="M-5.500 7a5.500 5.500 0 0 1 11 0z" fill="${F[i]}"/></g>`;
  const bild = w => `<svg viewBox="0 0 34 24" aria-hidden="true">${w === 2 ? kopf(0, 9.5) + kopf(1, 24.5) : kopf(w, 17)}</svg>`;
  const st = document.createElement('style'); st.textContent = '#wer{position:fixed;inset:0;z-index:95;display:grid;place-items:center;background:#1b1c4a66;font-family:Fredoka,"Trebuchet MS",sans-serif;touch-action:none;user-select:none;-webkit-user-select:none}#wer[hidden]{display:none}#wer div{display:flex;gap:12px;padding:16px;border-radius:26px;background:#fff8ea;box-shadow:0 6px 0 #0004}#wer.gedreht div{transform:rotate(90deg)}#wer button{width:92px;padding:12px 4px 8px;border:4px solid #0000;border-radius:20px;background:#efe3d6;color:#2a2130;font:600 17px Fredoka,"Trebuchet MS",sans-serif;cursor:pointer}#wer button svg{display:block;width:76px;height:54px;margin:0 auto 6px}#wer button[aria-pressed=true]{border-color:#19a7cf;background:#fff}#wer button:focus-visible{outline:4px solid #2a2130}';
  const el = document.createElement('div'); el.id = 'wer'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Wer spielt?'); el.innerHTML = '<div></div>'; document.head.append(st); document.body.append(el);
  const zu = () => { if (el.hidden) return; el.hidden = true; const o = offen; offen = null; if (o && o.b.isConnected) o.b.focus({ preventScroll: true }); };
  function knopf(b, zwei) { b.innerHTML = bild(zwei ? 2 : haupt); b.setAttribute('aria-pressed', zwei); b.setAttribute('aria-label', `Wer spielt? Jetzt: ${zwei ? 'zu zweit' : N[haupt]}`); }
  function setz(h) { h = h ? 1 : 0; if (h === haupt) return; haupt = h; try { localStorage.setItem('schluckloch-wer', h); } catch (e) {} H.forEach(f => f()); }
  // ruf(zwei) kommt erst, wenn wirklich etwas anderes gewählt wurde
  function waehle(b, zwei, ruf) { offen = { b, zwei, ruf }; const jetzt = zwei ? 2 : haupt; el.firstChild.innerHTML = [0, 1, 2].map(w => `<button data-w="${w}" aria-pressed="${w === jetzt}">${bild(w)}${N[w] || 'Zu zweit'}</button>`).join(''); el.classList.toggle('gedreht', !!b.closest('.gedreht')); el.hidden = false; el.querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }
  el.addEventListener('pointerdown', e => { e.stopPropagation(); if (e.target === el) { e.preventDefault(); zu(); } });
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !offen) return; e.stopPropagation(); const w = +b.dataset.w, o = offen, alt = o.zwei ? 2 : haupt; zu(); if (w === alt) return; if (w < 2) setz(w); o.ruf(w === 2); });
  addEventListener('keydown', e => { if (el.hidden) return; e.stopImmediatePropagation(); if (e.code === 'Escape') { e.preventDefault(); zu(); } }, true);
  return { get haupt() { return haupt; }, get offen() { return !el.hidden; }, setz, knopf, waehle, zu, hoere: f => H.push(f) };
})();
