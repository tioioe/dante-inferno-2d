/* ============================================================
   input.js — tastiera (WASD oppure frecce, tasti personalizzabili)
   e comandi touch sovrapposti per il cellulare.
   Azioni: left right up down azione spada mappa canti pausa corri
   (corri: tenuto premuto, di base SHIFT; sul telefono è un interruttore)
   ============================================================ */
import { store, $, $$ } from './util.js';

export const DEF_TASTI = { schema: 'frecce', azione: 'Space', spada: 'Enter', mappa: 'KeyM', canti: 'KeyL', corri: 'ShiftLeft', pozione: 'KeyQ', guida: 'KeyG' };
const SCHEMI = {
  frecce: { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' },
  wasd: { KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down' }
};
const AZ = ['left', 'right', 'up', 'down', 'azione', 'spada', 'mappa', 'canti', 'pausa', 'corri', 'pozione', 'guida'];

export const input = {
  tasti: { ...DEF_TASTI, ...store.get('tasti', {}) },
  held: Object.fromEntries(AZ.map(a => [a, false])),
  _edge: new Set(),
  _keys: new Map(),          // codice -> azione premuta
  _touch: new Map(),         // pointerId -> azione
  _cattura: null,
  _qualsiasi: [],
  enabled: true,
  correSempre: store.get('correSempre', true),     // interruttore CORRI dei comandi touch
  /* Dante corre? (tasto tenuto, oppure l'interruttore touch acceso quando si gioca col dito) */
  corre() { return this.held.corri || (this._dito && this.correSempre); },
  _dito: false,

  /* l'azione è stata premuta da questo fotogramma? (si consuma) */
  pressed(a) { if (this._edge.has(a)) { this._edge.delete(a); return true; } return false; },
  peek(a) { return this._edge.has(a); },
  fineFrame() { this._edge.clear(); },
  azzera() { for (const a of AZ) this.held[a] = false; this._keys.clear(); this._touch.clear(); this._edge.clear(); },

  mappaCodice(code) {
    const t = this.tasti;
    const s = SCHEMI[t.schema] || SCHEMI.frecce;
    if (s[code]) return s[code];
    if (code === t.azione) return 'azione';
    if (code === t.spada) return 'spada';
    if (code === t.mappa) return 'mappa';
    if (code === t.canti) return 'canti';
    if (code === (t.pozione || 'KeyQ')) return 'pozione';
    if (code === (t.guida || 'KeyG')) return 'guida';
    if (code === t.corri || (t.corri && t.corri.startsWith('Shift') && code.startsWith('Shift'))) return 'corri';
    if (code === 'Escape' || code === 'KeyP') return 'pausa';
    return null;
  },
  nomeTasto(code) {
    if (!code) return '—';
    const n = { Space: 'BARRA', Enter: 'INVIO', Escape: 'ESC', ShiftLeft: 'SHIFT', ShiftRight: 'SHIFT', ControlLeft: 'CTRL', ControlRight: 'CTRL', AltLeft: 'ALT', Tab: 'TAB', Backspace: '⌫', ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', NumpadEnter: 'INVIO' };
    if (n[code]) return n[code];
    if (code.startsWith('Key')) return code.slice(3);
    if (code.startsWith('Digit')) return code.slice(5);
    if (code.startsWith('Numpad')) return 'N' + code.slice(6);
    return code.toUpperCase();
  },
  salvaTasti() { store.set('tasti', this.tasti); },
  /* attende il prossimo tasto (per personalizzare); cb(code) */
  cattura(cb) { this._cattura = cb; },
  /* richiamata una sola volta al primo tasto/tocco qualunque */
  qualsiasi(cb) { this._qualsiasi.push(cb); },
  _fireQualsiasi(e) { const l = this._qualsiasi; this._qualsiasi = []; l.forEach(f => f(e)); },

  _premi(a) { if (!this.held[a]) this._edge.add(a); this.held[a] = true; },
  _rilascia(a) {
    // un'azione resta premuta se un altro tasto o dito la tiene
    for (const v of this._keys.values()) if (v === a) return;
    for (const v of this._touch.values()) if (v === a) return;
    this.held[a] = false;
  }
};

addEventListener('keydown', e => {
  input._dito = false;
  if (input._cattura) { e.preventDefault(); const cb = input._cattura; input._cattura = null; cb(e.code); return; }
  if (input._qualsiasi.length) { input._fireQualsiasi(e); }
  const a = input.mappaCodice(e.code);
  if (!a) return;
  // non rubare i tasti alle caselle di testo
  if (e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  e.preventDefault();
  if (e.repeat) return;
  input._keys.set(e.code, a); input._premi(a);
});
addEventListener('keyup', e => {
  const a = input._keys.get(e.code); if (!a) return;
  input._keys.delete(e.code); input._rilascia(a);
});
addEventListener('blur', () => input.azzera());
addEventListener('pointerdown', e => { if (input._qualsiasi.length) input._fireQualsiasi(e); }, true);

/* ---------- comandi touch ----------
   I pulsanti hanno data-az="left" ecc. Il dito può scivolare da un pulsante
   all'altro (la croce direzionale funziona come un vero pad). */
export function initTouch(root) {
  const zona = el => { const b = el && el.closest && el.closest('[data-az]'); return b && root.contains(b) ? b : null; };
  const aggiornaVista = () => { $$('[data-az]', root).forEach(b => b.classList.toggle('on', !!input.held[b.dataset.az])); };
  const giu = (id, b) => {
    input._dito = true;
    // CORRI è un interruttore: un tocco lo accende, un altro lo spegne
    if (b && b.dataset.az === 'corri') { if (input._touch.get(id) !== 'corri') { input.correSempre = !input.correSempre; store.set('correSempre', input.correSempre); b.classList.toggle('acceso', input.correSempre); } }
    const prima = input._touch.get(id);
    const ora = b ? b.dataset.az : null;
    if (prima === ora) return;
    if (prima) { input._touch.delete(id); input._rilascia(prima); }
    if (ora) { input._touch.set(id, ora); input._premi(ora); if (navigator.vibrate) navigator.vibrate(8); }
    aggiornaVista();
  };
  root.addEventListener('pointerdown', e => { const b = zona(e.target); if (!b) return; e.preventDefault(); try { root.setPointerCapture(e.pointerId); } catch (_) { } giu(e.pointerId, b); });
  root.addEventListener('pointermove', e => { if (!input._touch.has(e.pointerId)) return; const b = zona(document.elementFromPoint(e.clientX, e.clientY)); if (b && b.dataset.fisso) return; giu(e.pointerId, b); });
  const su = e => { giu(e.pointerId, null); };
  root.addEventListener('pointerup', su); root.addEventListener('pointercancel', su); root.addEventListener('lostpointercapture', su);
  root.addEventListener('contextmenu', e => e.preventDefault());
  const bc = root.querySelector('[data-az=corri]'); if (bc) bc.classList.toggle('acceso', input.correSempre);
}
