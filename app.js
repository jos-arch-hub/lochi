// Lochi als App: installieren, ohne Internet starten, neue Versionen holen. Auf claude.ai (private Kopie) bleibt das alles aus.
{
  const $ = id => document.getElementById(id), N = navigator, mm = a => matchMedia(`(display-mode: ${a})`).matches, apple = /iP(hone|ad|od)/.test(N.userAgent) || /Macintosh/.test(N.userAgent) && N.maxTouchPoints > 1;
  const alsApp = window.ALSAPP = N.standalone === true || !document.fullscreenElement && (mm('standalone') || mm('fullscreen')); // beim Start gefragt: später ist „fullscreen“ auch beim Vollbild im Browser wahr
  const geht = 'serviceWorker' in N && window.isSecureContext && !/claude/.test(location.hostname); let frage = null, zeigApple = false, bereit = false, prozent = -1, fehler = false, beruehrt = false;
  // Android lässt oben neben der Kamera sonst einen leeren Streifen frei: Erst echtes Vollbild (nach einem Tipp) nutzt auch diese Fläche
  if (alsApp && /Android/.test(N.userAgent) && document.documentElement.requestFullscreen) {
    let neu = false, laeuft = false; const D = document, raus = () => { try { return Promise.resolve(D.fullscreenElement ? D.exitFullscreen() : 0).catch(() => {}); } catch (e) { return Promise.resolve(); } };
    // War die App im Hintergrund, vergisst Android die Fläche neben der Kamera, obwohl das Vollbild noch an ist. Darum ganz neu einschalten
    const zurueck = () => { if (D.hidden) neu = true; else if (neu) raus(); }; D.addEventListener('visibilitychange', zurueck); addEventListener('pageshow', zurueck);
    addEventListener('pointerup', () => { if (laeuft || D.fullscreenElement && !neu) return; laeuft = true; raus().then(() => D.documentElement.requestFullscreen({ navigationUI: 'hide' })).then(() => { neu = false; }).catch(() => {}).then(() => { laeuft = false; }); }, { capture: true });
  }
  addEventListener('pointerdown', () => { beruehrt = true; }, { once: true, capture: true });
  if (geht) {
    // Liegt eine neue Version fertig bereit, gleich am Anfang wechseln, solange noch niemand spielt. Sonst beim nächsten Start
    N.serviceWorker.getRegistration().then(r => { if (!r || !r.waiting || beruehrt) return; N.serviceWorker.addEventListener('controllerchange', () => { if (!beruehrt) location.reload(); }, { once: true }); r.waiting.postMessage('neu'); }).catch(() => {});
    let reg = null, zuletzt = 0; const schau = () => { if (!N.onLine || Date.now() - zuletzt < 36e5) return; zuletzt = Date.now(); reg ? reg.update().catch(() => {}) : N.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => { reg = r; }).catch(() => { zuletzt = Date.now() - 35e5; }); };
    addEventListener('load', () => setTimeout(schau, 4000)); addEventListener('online', () => setTimeout(schau, 2000)); document.addEventListener('visibilitychange', () => { if (!document.hidden) schau(); });
    N.serviceWorker.ready.then(() => { bereit = true; zeig(); });
  }
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); frage = e; zeig(); }); addEventListener('appinstalled', () => { frage = null; zeig(); });
  const inst = $('inst'), lade = $('lade'), text = $('geraet');
  function zeig() {
    const V = window.Stimmenvorrat, offen = V ? V.fehlen : 1, laedt = V && V.holt; inst.hidden = alsApp || !(frage || apple && geht); lade.hidden = !geht || !V || laedt || !offen;
    const t = zeigApple ? 'Auf „Teilen“ tippen, dann auf „Zum Home-Bildschirm“. Öffne Lochi danach von dort und tippe hier auf „Alles aufs Gerät laden“.' : !geht || !V ? '' : laedt ? `Lochi wird auf das Gerät geladen: ${Math.max(0, prozent)} Prozent` : fehler ? 'Das hat nicht geklappt. Bitte mit Internet noch einmal versuchen.' : !offen && bereit ? 'Lochi startet jetzt auch ohne Internet.' : offen ? 'Damit Lochi auch ohne Internet spricht. Am besten im WLAN, es sind etwa 30 Megabyte.' : '';
    if (text.textContent !== t) text.textContent = t; text.hidden = !t;
  }
  inst.onclick = async () => { if (!frage) { zeigApple = !zeigApple; return zeig(); } const f = frage; frage = null; try { await f.prompt(); } catch (e) { /* schon gefragt */ } zeig(); };
  lade.onclick = async () => { const V = window.Stimmenvorrat; fehler = false; prozent = 0; if (N.storage && N.storage.persist) N.storage.persist().catch(() => {}); const p = V.alles(); zeig(); await p; fehler = V.fehlen > 0; zeig(); };
  setInterval(() => { if (!text.parentNode.offsetParent) return; const V = window.Stimmenvorrat; if (!V) return; prozent = Math.round(100 - 100 * V.fehlen / V.zahl); V.zaehl().then(zeig); }, 1000);
}
