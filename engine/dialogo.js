/* ============================================================
   dialogo.js — le box dei dialoghi (niente voce): ritratto di chi
   parla, nome, testo che si scrive lettera per lettera con un
   piccolo suono a ogni sillaba, come nei giochi d'avventura.
   - dici(chi, testo, opz)   una battuta (non ferma il gioco)
   - parla(righe, opz)       una serie di battute; con { blocca:true }
                             il gioco aspetta e si va avanti a tasto
   - terzina(tz, opz) / verso(i) / chiudiTerzina()
                             i versi della Commedia nella stessa box
   - avanti()                completa la riga o passa alla successiva
   Battuta: { chi, testo, verso:bool (corsivo tra «»), sotto, durata }
   ============================================================ */
import { POSE, disegnaDante, disegnaDemone, VIRGILIO } from './figura.js';
import { blip } from './audio.js';

const VEL = 52;                      // lettere al secondo
const PAUSE = { ',': 0.09, ';': 0.16, ':': 0.14, '.': 0.24, '!': 0.24, '?': 0.24, '—': 0.12, '…': 0.3 };
// il timbro di ciascuno: altezza del suono delle sillabe
const TIMBRI = { Virgilio: 150, Dante: 220, Lapide: 95, Iscrizione: 95, Sigillo: 95 };

const D = {
  el: null, rit: null, nome: null, testo: null, sotto: null, freccia: null, barra: null,
  coda: [], riga: null, i: 0, acc: 0, fine: 0, blocca: false, res: null, attesa: 0, tz: null,
  stili: {},                         // ritratti dei demoni: nome → stile (dai tipi delle zone)
  tasti: s => s                      // per scrivere i tasti nel testo (lo imposta main.js)
};

export function initDialogo({ tasti, stili } = {}) {
  if (tasti) D.tasti = tasti;
  if (stili) D.stili = stili;
  const el = D.el = document.createElement('div'); el.id = 'dialogo'; el.className = 'via';
  el.innerHTML = `<div class="dritr"><canvas width="168" height="168"></canvas></div><div class="dcorpo"><div class="dnome"></div><div class="dtesto"></div><div class="dsotto"></div></div><i class="dfreccia">▼</i><b class="dbarra"></b>`;
  document.body.appendChild(el);
  D.rit = el.querySelector('canvas'); D.nome = el.querySelector('.dnome'); D.testo = el.querySelector('.dtesto');
  D.sotto = el.querySelector('.dsotto'); D.freccia = el.querySelector('.dfreccia'); D.barra = el.querySelector('.dbarra');
  el.addEventListener('pointerdown', e => { e.stopPropagation(); avanti(); });
}

/* ---------- ritratti ---------- */
function ritratto(chi) {
  const c = D.rit.getContext('2d'), W = D.rit.width;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
  const g = c.createRadialGradient(W / 2, W * 0.42, 0, W / 2, W / 2, W * 0.6);
  const demone = D.stili[chi];
  g.addColorStop(0, demone ? '#5a1408' : chi === 'Virgilio' ? '#2c3442' : chi === 'Dante' ? '#4a1410' : '#3a2a1c'); g.addColorStop(1, '#0a0404');
  c.fillStyle = g; c.fillRect(0, 0, W, W);
  if (TIMBRI[chi] && chi !== 'Virgilio' && chi !== 'Dante') {
    // una lapide incisa
    c.fillStyle = '#6a5a50'; c.beginPath(); c.moveTo(W * 0.28, W * 0.92); c.lineTo(W * 0.28, W * 0.36); c.quadraticCurveTo(W * 0.5, W * 0.1, W * 0.72, W * 0.36); c.lineTo(W * 0.72, W * 0.92); c.fill();
    c.strokeStyle = '#2a1e18'; c.lineWidth = 3; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo(W * 0.37, W * (0.48 + k * 0.1)); c.lineTo(W * 0.63, W * (0.48 + k * 0.1)); c.stroke(); }
    c.fillStyle = 'rgba(255,170,80,.35)'; c.fillRect(W * 0.28, W * 0.36, W * 0.44, 3);
    return;
  }
  // la figura ingrandita: testa e spalle
  const sc = demone ? (demone.scala || 1) : 1, k = W / (demone ? 1.15 : 0.95) / sc;
  c.setTransform(k, 0, 0, k, W * 0.5, W * 0.56 + 1.62 * sc * k);
  const p = { ...POSE.fermo, tes: -4 };
  if (demone) disegnaDemone(c, 0, 0, p, demone, { dir: 1, t: performance.now() / 1000 });
  else disegnaDante(c, 0, 0, p, { dir: 1, C: chi === 'Virgilio' ? VIRGILIO : undefined, senzaSpada: true });
}

/* ---------- mostrare una battuta ---------- */
function mostra(r) {
  D.riga = r; D.i = 0; D.acc = 0; D.attesa = 0; D.blip = 0;
  D.el.classList.remove('via'); D.el.classList.toggle('verso', !!r.verso); D.el.classList.toggle('blocca', D.blocca);
  D.el.dataset.chi = r.chi || '';
  D.nome.textContent = (r.chi || '').toUpperCase(); D.nome.classList.toggle('via', !r.chi);
  D.sotto.textContent = r.sotto || '';
  r.pieno = r.verso ? `«${r.testo}»` : r.testo;
  r.html = D.tasti(r.pieno);
  D.testo.textContent = '';
  D.freccia.classList.remove('on'); D.barra.style.transform = 'scaleX(0)';
  if (r.chi !== D.ultimoChi) { ritratto(r.chi); D.ultimoChi = r.chi; }
  D.el.querySelector('.dritr').classList.toggle('via', !r.chi);
}
function prossima() {
  const r = D.coda.shift();
  if (r) { mostra(r); return; }
  chiudi(true);
}
function chiudi(fatto) {
  D.el.classList.add('via'); D.riga = null; D.coda.length = 0; D.blocca = false; D.ultimoChi = null;
  const res = D.res; D.res = null; if (res) res(fatto);
}

/* una battuta che non ferma il gioco (sostituisce quella in corso, se non è bloccante) */
export function dici(chi, testo, opz = {}) {
  if (D.blocca) return Promise.resolve(false);
  return parla([{ chi, testo, ...opz }], {});
}
/* più battute; con { blocca:true } si va avanti solo a tasto */
export function parla(righe, { blocca = false } = {}) {
  if (D.res) { const r = D.res; D.res = null; r(false); }
  D.coda = righe.slice(); D.blocca = blocca; D.tz = null;
  const p = new Promise(res => { D.res = res; });
  prossima();
  return p;
}
/* il tasto: completa la riga che si sta scrivendo, oppure passa alla prossima */
export function avanti() {
  const r = D.riga; if (!r || D.tz) return;
  if (D.i < r.pieno.length) { D.i = r.pieno.length; D.testo.innerHTML = r.html; return; }
  prossima();
}
export function inCorso() { return !!D.riga; }
export function bloccante() { return !!(D.riga && D.blocca); }
export function zitto() { if (D.riga) chiudi(false); }

/* ---------- i versi (al posto della voce): una terzina, i versi si scrivono uno alla volta ---------- */
export function terzina(tz, { chi = 'Dante', sotto = '' } = {}) {
  if (D.res) { const r = D.res; D.res = null; r(false); }
  D.coda.length = 0; D.blocca = false;
  D.tz = { tz, n: -1, sotto };
  mostra({ chi, testo: '', sotto, verso: true });
  D.testo.innerHTML = tz.v.map(() => '<div class="dv"></div>').join('') + (tz.p ? '<div class="dpara"></div>' : '');
}
export function verso(i) {
  const T = D.tz; if (!T || i <= T.n) return;
  const righe = D.testo.querySelectorAll('.dv');
  for (let k = 0; k < righe.length; k++) if (k < i) { righe[k].textContent = T.tz.v[k]; righe[k].classList.add('letto'); }
  T.n = i; T.cur = righe[i] || null; T.i = 0; T.acc = 0;
  if (i >= T.tz.v.length) { const pa = D.testo.querySelector('.dpara'); if (pa) { pa.textContent = T.tz.p; pa.classList.add('on'); } }
}
export function chiudiTerzina() { if (D.tz) { D.tz = null; chiudi(true); } }

/* ---------- ogni fotogramma ---------- */
export function aggiornaDialogo(dt) {
  if (D.tz) {
    // il verso corrente si scrive con la sua macchina da scrivere
    const T = D.tz; if (!T.cur) return;
    const s = T.tz.v[T.n]; if (T.i >= s.length) return;
    T.acc += dt * VEL * 0.8; let n = 0;
    while (T.acc >= 1 && T.i < s.length) { T.acc -= 1; T.i++; n++; }
    if (n) { T.cur.textContent = s.slice(0, T.i); suono('Dante', s[T.i - 1]); }
    return;
  }
  const r = D.riga; if (!r) return;
  if (D.i < r.pieno.length) {
    if (D.attesa > 0) { D.attesa -= dt; return; }
    D.acc += dt * VEL;
    while (D.acc >= 1 && D.i < r.pieno.length) {
      D.acc -= 1; const ch = r.pieno[D.i++];
      if (PAUSE[ch] && D.i < r.pieno.length) { D.attesa = PAUSE[ch]; D.acc = 0; break; }
      suono(r.chi, ch);
    }
    D.testo.textContent = r.pieno.slice(0, D.i);
    if (D.i >= r.pieno.length) { D.testo.innerHTML = r.html; D.fine = 0; }
    return;
  }
  // riga completa: nelle battute bloccanti si aspetta il tasto, nelle altre si legge e si passa oltre
  if (D.blocca) { D.freccia.classList.add('on'); return; }
  const durata = r.durata || Math.max(2.4, r.pieno.length * 0.045 + 1.2);
  D.fine += dt; D.barra.style.transform = `scaleX(${Math.min(1, D.fine / durata)})`;
  if (D.fine >= durata) prossima();
}
function suono(chi, ch) {
  if (!/[a-zà-ù]/i.test(ch)) return;
  D.blip = (D.blip || 0) + 1; if (D.blip % 3) return;      // una sillaba ogni tre lettere
  const f = TIMBRI[chi] || (D.stili[chi] ? 85 : 180);
  blip(f * (0.92 + Math.random() * 0.16));
}
