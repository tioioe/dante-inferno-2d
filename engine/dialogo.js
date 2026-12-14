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
   Domanda (solo nei dialoghi bloccanti):
     { chi, domanda: { testi: [formulazioni], giusta: { t: [formulazioni], poi: [battute] },
                       sbagliate: [{ t, poi: [battute] }, …almeno quattro] } }
     A ogni giro: una formulazione della domanda, una della risposta
     giusta e due sbagliate (prima quelle mai viste, mai quella appena
     scelta), in ordine sempre diverso. Dante dice la risposta scelta,
     poi seguono le battute `poi`. Una risposta sbagliata non fa male:
     toglie punti (opzione `punisci` di parla) e la domanda torna
     riformulata, con un'altra combinazione di risposte.
     (Vecchio formato, ancora accettato: { chi, testo, ancora, scelte: [{ t, ok, poi }] }.)
     esito() → { sbagli } della conversazione appena finita.
   ============================================================ */
import { POSE, disegnaDante, disegnaDemone, VIRGILIO } from './figura.js';
import { blip } from './audio.js';
import { PERSONAGGI, ritrattoPersonaggio } from './personaggi.js';

const VEL = 52;                      // lettere al secondo
const PAUSE = { ',': 0.09, ';': 0.16, ':': 0.14, '.': 0.24, '!': 0.24, '?': 0.24, '—': 0.12, '…': 0.3 };
// il timbro di ciascuno: altezza del suono delle sillabe
const TIMBRI = { Virgilio: 150, Dante: 220, Lapide: 95, Iscrizione: 95, Sigillo: 95 };

const D = {
  el: null, rit: null, nome: null, testo: null, sotto: null, freccia: null, barra: null,
  coda: [], riga: null, i: 0, acc: 0, fine: 0, blocca: false, res: null, attesa: 0, tz: null,
  scelte: null, sel: 0, sbagli: 0, esito: { sbagli: 0 },
  stili: {},                         // ritratti dei demoni: nome → stile (dai tipi delle zone)
  tasti: s => s                      // per scrivere i tasti nel testo (lo imposta main.js)
};

export function initDialogo({ tasti, stili } = {}) {
  if (tasti) D.tasti = tasti;
  if (stili) D.stili = stili;
  const el = D.el = document.createElement('div'); el.id = 'dialogo'; el.className = 'via';
  el.innerHTML = `<div class="dritr"><canvas width="168" height="168"></canvas></div><div class="dcorpo"><div class="dnome"></div><div class="dtesto"></div><ol class="dscelte"></ol><div class="dsotto"></div></div><i class="dfreccia">▼</i><b class="dbarra"></b>`;
  document.body.appendChild(el);
  D.rit = el.querySelector('canvas'); D.nome = el.querySelector('.dnome'); D.testo = el.querySelector('.dtesto');
  D.sotto = el.querySelector('.dsotto'); D.freccia = el.querySelector('.dfreccia'); D.barra = el.querySelector('.dbarra');
  D.lista = el.querySelector('.dscelte');
  el.addEventListener('pointerdown', e => {
    e.stopPropagation();
    const li = e.target.closest && e.target.closest('.dscelte li');
    if (li && D.scelte) { scegli(+li.dataset.k); return; }
    if (!D.scelte) avanti();
  });
  // le risposte anche coi numeri 1-4
  addEventListener('keydown', e => { const m = /^(?:Digit|Numpad)([1-4])$/.exec(e.code); if (m && D.scelte) { e.preventDefault(); scegli(+m[1] - 1, true); } });
}

/* ---------- ritratti ---------- */
function ritratto(chi) {
  const c = D.rit.getContext('2d'), W = D.rit.width;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, W);
  const g = c.createRadialGradient(W / 2, W * 0.42, 0, W / 2, W / 2, W * 0.6);
  const demone = D.stili[chi];
  g.addColorStop(0, PERSONAGGI[chi] && PERSONAGGI[chi].alone ? `rgba(${PERSONAGGI[chi].alone},.45)` : demone ? '#5a1408' : chi === 'Virgilio' ? '#2c3442' : chi === 'Dante' ? '#4a1410' : '#3a2a1c'); g.addColorStop(1, '#0a0404');
  c.fillStyle = g; c.fillRect(0, 0, W, W);
  if (PERSONAGGI[chi]) { ritrattoPersonaggio(c, chi, W, performance.now() / 1000); return; }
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
  D.scelte = null; D.lista.innerHTML = ''; D.el.classList.remove('sceglie');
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
  let r = D.coda.shift();
  if (r && r.domanda) r = componi(r);
  if (r) { mostra(r); return; }
  chiudi(true);
}
/* ---------- le domande a più giri ---------- */
const SBAGLIATE_PER_GIRO = 2;
function mescola(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function componi(r) {
  const q = r.domanda, g = r.giro || 0;
  const st = r.stato || (r.stato = { viste: new Set(), ultima: null, posGiusta: -1 });
  const giusta = { t: q.giusta.t[g % q.giusta.t.length], ok: true, poi: q.giusta.poi };
  // prima le sbagliate mai viste, mai quella appena scelta
  const pool = q.sbagliate.filter(o => o !== st.ultima);
  const scelte = [...mescola(pool.filter(o => !st.viste.has(o))), ...mescola(pool.filter(o => st.viste.has(o)))]
    .slice(0, SBAGLIATE_PER_GIRO).map(o => { st.viste.add(o); return { t: o.t, ok: false, poi: o.poi, orig: o }; });
  const tutte = mescola([giusta, ...scelte]);
  // la risposta giusta non resta nello stesso posto del giro prima
  let k = tutte.indexOf(giusta);
  if (k === st.posGiusta && tutte.length > 1) { const j = (k + 1 + Math.floor(Math.random() * (tutte.length - 1))) % tutte.length; [tutte[k], tutte[j]] = [tutte[j], tutte[k]]; k = j; }
  st.posGiusta = k;
  return { chi: r.chi, sotto: r.sotto, testo: q.testi[g % q.testi.length], scelte: tutte, sorgente: r };
}
function chiudi(fatto) {
  D.el.classList.add('via'); D.riga = null; D.coda.length = 0; D.blocca = false; D.ultimoChi = null;
  D.scelte = null; D.lista.innerHTML = ''; D.el.classList.remove('sceglie');
  D.esito = { sbagli: D.sbagli };
  const res = D.res; D.res = null; if (res) res(fatto);
}

/* ---------- le risposte a scelta ---------- */
function mostraScelte() {
  const r = D.riga; if (!r || !r.scelte || D.scelte) return;
  D.scelte = r.scelte; D.sel = r.scelte.findIndex(o => !o.usata);
  D.lista.innerHTML = r.scelte.map((o, k) => `<li data-k="${k}" class="${o.usata ? 'usata' : ''}"><b>${k + 1}</b><span>${D.tasti(o.t)}</span></li>`).join('');
  D.el.classList.add('sceglie'); D.freccia.classList.remove('on');
  evidenzia();
}
function evidenzia() { D.lista.querySelectorAll('li').forEach((li, k) => li.classList.toggle('sel', k === D.sel)); }
/* frecce su/giù fra le risposte (salta quelle già scartate) */
export function muoviScelta(d) {
  if (!D.scelte) return false;
  const n = D.scelte.length; let k = D.sel;
  for (let i = 0; i < n; i++) { k = (k + d + n) % n; if (!D.scelte[k].usata) break; }
  if (k !== D.sel) { D.sel = k; evidenzia(); blip(260); }
  return true;
}
export function inScelta() { return !!D.scelte; }
function scegli(k, daTasto) {
  const o = D.scelte && D.scelte[k]; if (!o || o.usata) return;
  if (daTasto && k !== D.sel) { D.sel = k; evidenzia(); }
  const r = D.riga, dopo = [{ chi: 'Dante', testo: o.t }, ...(o.poi || [])];
  if (!o.ok) {
    // sbagliare non fa male: costa punti, e la domanda torna riformulata con altre risposte
    D.sbagli++;
    if (D.punisci) D.punisci(o);
    if (r.sorgente) { r.sorgente.stato.ultima = o.orig; dopo.push({ ...r.sorgente, giro: (r.sorgente.giro || 0) + 1 }); }
    else { o.usata = true; dopo.push({ ...r, testo: r.ancora || r.testo }); }    // vecchio formato
  }
  D.scelte = null; D.lista.innerHTML = ''; D.el.classList.remove('sceglie');
  D.coda.unshift(...dopo);
  blip(330); prossima();
}
export function esito() { return D.esito; }

/* una battuta che non ferma il gioco (sostituisce quella in corso, se non è bloccante) */
export function dici(chi, testo, opz = {}) {
  if (D.blocca) return Promise.resolve(false);
  return parla([{ chi, testo, ...opz }], {});
}
/* più battute; con { blocca:true } si va avanti solo a tasto */
export function parla(righe, { blocca = false, punisci = null } = {}) {
  // una battuta di passaggio non interrompe mai una conversazione che ferma il gioco
  if (D.blocca && D.res && !blocca) return Promise.resolve(false);
  if (D.res) { const r = D.res; D.res = null; r(false); }
  // ogni conversazione riparte con le sue risposte tutte disponibili
  for (const r of righe) for (const o of r.scelte || []) o.usata = false;
  D.coda = righe.map(r => r.domanda ? { ...r, giro: 0, stato: null } : r);   // le domande ripartono dal primo giro
  D.blocca = blocca; D.tz = null; D.sbagli = 0; D.punisci = punisci;
  const p = new Promise(res => { D.res = res; });
  prossima();
  return p;
}
/* il tasto: completa la riga che si sta scrivendo, oppure passa alla prossima */
export function avanti() {
  const r = D.riga; if (!r || D.tz) return;
  if (D.i < r.pieno.length) { D.i = r.pieno.length; D.testo.innerHTML = r.html; if (r.scelte) mostraScelte(); return; }
  if (D.scelte) { scegli(D.sel); return; }
  if (r.scelte) { mostraScelte(); return; }
  prossima();
}
export function inCorso() { return !!D.riga; }
export function chiParla() { return D.riga && !D.tz && D.i > 0 ? D.riga.chi : null; }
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
    if (D.i >= r.pieno.length) { D.testo.innerHTML = r.html; D.fine = 0; if (r.scelte) mostraScelte(); }
    return;
  }
  if (D.scelte) return;                                      // si aspetta la risposta
  // riga completa: nelle battute bloccanti si aspetta il tasto, nelle altre si legge e si passa oltre
  if (D.blocca) { D.freccia.classList.add('on'); return; }
  const durata = r.durata || Math.max(2.4, r.pieno.length * 0.045 + 1.2);
  D.fine += dt; D.barra.style.transform = `scaleX(${Math.min(1, D.fine / durata)})`;
  if (D.fine >= durata) prossima();
}
function suono(chi, ch) {
  if (!/[a-zà-ù]/i.test(ch)) return;
  D.blip = (D.blip || 0) + 1; if (D.blip % 3) return;      // una sillaba ogni tre lettere
  const f = TIMBRI[chi] || (PERSONAGGI[chi] && PERSONAGGI[chi].timbro) || (D.stili[chi] ? 85 : 180);
  blip(f * (0.92 + Math.random() * 0.16));
}
