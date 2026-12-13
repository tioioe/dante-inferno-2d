/* ============================================================
   hud.js — l'interfaccia sopra il gioco: zona, energia, tempo,
   punti, messaggi di Virgilio, titoli, notifiche, numeri volanti,
   suggerimento dell'azione possibile.
   ============================================================ */
import { $, fmtTempo, clamp } from './util.js';
import { input } from './input.js';
import { manufatto } from './render.js';

const el = {};
export function initHud() {
  for (const id of ['hud', 'znome', 'zsub', 'zlabel', 'vitafill', 'vitatxt', 'vita', 'lapn', 'mann', 'tempo', 'orologio', 'punti', 'spadaind', 'pozioni', 'msg', 'banner', 'toasts', 'prompt', 'volanti', 'bossbar', 'bossnome', 'bossfill', 'bosschip', 'bosstit']) el[id] = $('#' + id);
}
let ultimiPunti = null, ultimoTempo = '', ultimePozioni = -1;
export const hud = {
  mostra(si) { el.hud.classList.toggle('via', !si); },
  zona(z, storia) {
    el.zlabel.textContent = `${storia.titolo.toUpperCase()} · ${z.etichetta.toUpperCase()}`;
    el.znome.textContent = z.nome.toUpperCase();
    el.zsub.textContent = cantiDi(z.canti) + ' · ' + z.sotto;
  },
  aggiorna(P, G, M) {
    const e = clamp(P.energia / P.max, 0, 1);
    el.vitafill.style.width = (e * 100).toFixed(1) + '%';
    el.vitatxt.textContent = Math.ceil(Math.max(0, P.energia));
    el.vita.classList.toggle('basso', e < 0.3 && !P.morto);
    const tt = fmtTempo(G.tempo); if (tt !== ultimoTempo) { el.tempo.textContent = tt; ultimoTempo = tt; el.orologio.classList.toggle('poco', G.tempo < 300); }
    if (G.punti !== ultimiPunti) {
      if (ultimiPunti !== null) { el.punti.classList.remove('su', 'giu'); void el.punti.offsetWidth; el.punti.classList.add(G.punti > ultimiPunti ? 'su' : 'giu'); }
      el.punti.textContent = G.punti.toLocaleString('it-IT'); ultimiPunti = G.punti;
    }
    el.spadaind.classList.toggle('on', P.spada);
    if (M && M.pozioni !== ultimePozioni) { ultimePozioni = M.pozioni; el.pozioni.innerHTML = '<i></i>'.repeat(M.pozioni) + '<i class="vuota"></i>'.repeat(Math.max(0, 3 - M.pozioni)); el.pozioni.classList.remove('su'); void el.pozioni.offsetWidth; el.pozioni.classList.add('su'); }
    const b = this._boss;
    if (b) { el.bossfill.style.width = (clamp(b.hp / b.hpMax, 0, 1) * 100).toFixed(1) + '%'; el.bosschip.style.width = (clamp(b.hpVisto / b.hpMax, 0, 1) * 100).toFixed(1) + '%'; el.bossbar.classList.toggle('furia', b.fase2); }
    if (M) {
      const L = M.liv.lapidi; el.lapn.textContent = `${L.filter(l => l.risolta).length}/${L.length}`;
      const tot = (M.zona.manufatti || []).length; el.mann.textContent = `${tot - M.oggetti.filter(o => o.tipo === 'manufatto').length}/${tot}`;
    }
  },
  /* messaggio di Virgilio (o di altri): { chi, verso, testo } */
  _tmsg: 0,
  messaggio(m, durata = 6) {
    const tasti = s => s.replace(/BARRA/g, `<kbd>${input.nomeTasto(input.tasti.azione)}</kbd>`).replace(/INVIO/g, `<kbd>${input.nomeTasto(input.tasti.spada)}</kbd>`).replace(/([←→↑↓])/g, '<kbd>$1</kbd>');
    const tr = s => (input.tasti.schema === 'wasd' ? s.replace(/←/g, 'A').replace(/→/g, 'D').replace(/↑/g, 'W').replace(/↓/g, 'S') : s);
    el.msg.innerHTML = `<div class="say">${m.chi ? `<div class="spk">${m.chi.toUpperCase()}</div>` : ''}${m.verso ? `<div class="vtxt">«${m.verso}»</div>` : ''}${m.testo ? `<div class="${m.verso ? 'para' : 'vtxt'}">${tasti(tr(m.testo))}</div>` : ''}</div>`;
    el.msg.classList.add('on'); clearTimeout(this._tmsg);
    this._tmsg = setTimeout(() => el.msg.classList.remove('on'), durata * 1000);
  },
  /* il duello con un guardiano */
  _boss: null, _tbt: 0,
  boss(b) { this._boss = b; el.bossnome.textContent = b.b.nome; el.bossbar.classList.remove('via', 'vinto', 'furia'); document.body.classList.add('duello'); },
  bossVia(vinto) {
    if (vinto) { el.bossbar.classList.add('vinto'); setTimeout(() => { el.bossbar.classList.add('via'); }, 1800); }
    else el.bossbar.classList.add('via');
    this._boss = null; document.body.classList.remove('duello');
  },
  titoloBoss(sopra, nome) {
    el.bosstit.innerHTML = `<small>${sopra}</small><b>${nome}</b>`;
    el.bosstit.classList.remove('on'); void el.bosstit.offsetWidth; el.bosstit.classList.add('on');
    clearTimeout(this._tbt); this._tbt = setTimeout(() => el.bosstit.classList.remove('on'), 3400);
  },
  nascondiMessaggio() { el.msg.classList.remove('on'); },
  /* i nomi dei tasti dentro un testo (BARRA, INVIO, frecce) */
  tasti(s) {
    const w = input.tasti.schema === 'wasd', fr = { '←': w ? 'A' : '←', '→': w ? 'D' : '→', '↑': w ? 'W' : '↑', '↓': w ? 'S' : '↓' };
    return s.replace(/BARRA/g, `<kbd>${input.nomeTasto(input.tasti.azione)}</kbd>`).replace(/INVIO/g, `<kbd>${input.nomeTasto(input.tasti.spada)}</kbd>`).replace(/[←→↑↓]/g, c => `<kbd>${fr[c]}</kbd>`);
  },
  _tban: 0,
  banner(piccolo, grande, sotto, durata = 3.5) {
    el.banner.innerHTML = `<small>${piccolo}</small><b>${grande}</b><span>${sotto || ''}</span>`;
    el.banner.classList.add('on'); clearTimeout(this._tban); this._tban = setTimeout(() => el.banner.classList.remove('on'), durata * 1000);
  },
  toast(titolo, sotto, icona, colore = '#e0bc70') {
    const d = document.createElement('div'); d.className = 'toast'; d.style.borderLeftColor = colore;
    if (icona) { const c = document.createElement('canvas'); c.width = c.height = 68; const x = c.getContext('2d'); x.setTransform(68, 0, 0, 68, 34, 36); manufatto(x, 0, 0, icona, 1.2); d.appendChild(c); }
    const t = document.createElement('div'); t.innerHTML = `<b>${titolo}</b>${sotto ? `<small>${sotto}</small>` : ''}`; d.appendChild(t);
    el.toasts.appendChild(d);
    setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 900); }, 5200);
    while (el.toasts.children.length > 3) el.toasts.firstChild.remove();
  },
  volante(testo, sx, sy, cls = 'p') {
    const d = document.createElement('div'); d.className = 'vol ' + cls; d.textContent = testo; d.style.left = sx + 'px'; d.style.top = sy + 'px';
    el.volanti.appendChild(d); setTimeout(() => d.remove(), 1400);
  },
  _prompt: '',
  prompt(testo) {
    if (testo === this._prompt) return; this._prompt = testo;
    if (testo) { el.prompt.innerHTML = testo; el.prompt.classList.add('on'); } else el.prompt.classList.remove('on');
  }
};
export function romano(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX', 'XXXI', 'XXXII', 'XXXIII', 'XXXIV'][n] || String(n); }

/* «Canto V», «Canti VII, VIII», «Canti XII–XVII»: i canti di una zona in breve */
export function cantiDi(c) {
  const consecutivi = c.every((x, i) => i === 0 || x === c[i - 1] + 1);
  const elenco = c.length > 2 && consecutivi ? `${romano(c[0])}–${romano(c[c.length - 1])}` : c.length > 3 ? `${romano(c[0])}–${romano(c[c.length - 1])}` : c.map(romano).join(', ');
  return (c.length > 1 ? 'Canti ' : 'Canto ') + elenco;
}
