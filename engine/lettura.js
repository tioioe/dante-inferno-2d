/* ============================================================
   lettura.js — il nastro dei versi e il riquadro che li mostra.
   - ascolta(n): recita le prossime n terzine dal punto salvato
     (intro e risurrezione). La posizione si salva di continuo:
     ricaricando la pagina si riprende dallo stesso secondo.
   - recita(terzina): recita una terzina qualunque (domande, lettore).
   ============================================================ */
import { $, store } from './util.js';
import { voce } from './audio.js';
import { romano } from './hud.js';
import { terzina as boxTerzina, verso as boxVerso, chiudiTerzina } from './dialogo.js';

let NASTRO = [];
const box = {};
export function initLettura(nastro) {
  NASTRO = nastro;
}
export const pos = { get() { const p = store.get('nastro', { i: 0, t: 0 }); if (p.i >= NASTRO.length) p.i = 0; return p; }, set(p) { store.set('nastro', p); } };

/* cerca una terzina: 'canto.verso' oppure oggetto già pronto */
export function trovaTerzina(rif) {
  if (!rif) return null;
  if (typeof rif === 'object') return rif;
  const [c, n] = String(rif).split('.').map(Number);
  return NASTRO.find(t => t.c === c && t.n === n) || NASTRO.find(t => t.c === c && n >= t.n && n < t.n + 3) || null;
}
export function terzineDelCanto(c) { return NASTRO.filter(t => t.c === c); }

/* ---------- riquadro dei versi ---------- */
// i versi vanno nella box dei dialoghi: Dante «parla» e ogni verso si scrive a sua volta
export function mostraTerzina(tz, { chi = 'Dante' } = {}) {
  boxTerzina(tz, { chi, sotto: `Inferno · Canto ${romano(tz.c)}, ${tz.n}–${tz.n + tz.v.length - 1}` });
}
function evidenzia(i) { boxVerso(i); }
export function nascondiVersi() { chiudiTerzina(); }

/* recita una terzina con evidenziazione; restituisce una promessa */
export function recita(tz, { da = 0, alto = false, gioco = false } = {}) {
  mostraTerzina(tz, { alto, gioco });
  return new Promise(res => {
    const c = voce.play(tz, { da, onVerso: evidenzia, onFine: () => { evidenzia(tz.v.length); setTimeout(() => res(true), tz.p ? 2600 : 900); } });
    recita.corrente = c;
  });
}

/* ---------- il nastro ---------- */
let sessione = null;
/* ascolta(n, { onProgresso(frazione), alto }) → promessa che si risolve a fine terzine */
export function ascolta(n = 3, opz = {}) {
  ferma();
  const s = sessione = { n, fatte: 0, attivo: true, opz };
  const durate = []; let p = pos.get();
  for (let k = 0; k < n; k++) durate.push(voce.durata(NASTRO[(p.i + k) % NASTRO.length]));
  s.totale = durate.reduce((a, b) => a + b, 0) - Math.min(p.t, durate[0] * 0.95);
  s.trascorso = 0;
  const giro = async () => {
    while (s.attivo && s.fatte < n) {
      p = pos.get(); const tz = NASTRO[p.i];
      const da = Math.min(p.t, voce.durata(tz) * 0.95);
      s.tz = tz;
      await recita(tz, { da, alto: opz.alto, gioco: opz.gioco });
      if (!s.attivo) return;
      p = pos.get(); p.i = (p.i + 1) % NASTRO.length; p.t = 0; pos.set(p);    // finito il nastro si ricomincia
      s.fatte++;
      if (s.fatte < n) await pausa(900, s);
    }
    if (s.attivo) { s.attivo = false; s.finito = true; }
  };
  s.promessa = new Promise(r => { s.res = r; });
  giro().then(() => s.res(!!s.finito));
  return s.promessa;
}
function pausa(ms, s) { return new Promise(r => { const t0 = performance.now(); const f = () => { if (!s.attivo || performance.now() - t0 >= ms) r(); else requestAnimationFrame(f); }; f(); }); }
/* da chiamare a ogni fotogramma: aggiorna la voce e salva la posizione */
let ultimoSalvo = 0;
export function aggiornaLettura() {
  voce.update();
  if (sessione && sessione.attivo && voce.attiva && sessione.tz) {
    const now = performance.now();
    if (now - ultimoSalvo > 400) { ultimoSalvo = now; const p = pos.get(); if (NASTRO[p.i] === sessione.tz) { p.t = voce.t; pos.set(p); } }
  }
}
/* frazione ascoltata della sessione corrente (per la barra dell'energia che si ricarica) */
export function progresso() {
  const s = sessione; if (!s) return 1; if (s.finito) return 1;
  const p = pos.get(); let fatto = 0;
  // stima semplice: terzine finite + tempo nella corrente
  const unit = 1 / s.n; fatto = s.fatte * unit + (s.tz ? Math.min(1, voce.t / Math.max(1, voce.durata(s.tz))) * unit : 0);
  return Math.min(1, fatto);
}
export function ferma() { const s = sessione; sessione = null; if (s) { s.attivo = false; s.res && s.res(false); } voce.stop(); }
export function inCorso() { return !!(sessione && sessione.attivo); }
