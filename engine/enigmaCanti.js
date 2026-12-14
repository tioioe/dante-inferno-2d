/* ============================================================
   enigmaCanti.js — la serratura dei versi: la lapide chiede una
   parola che si trova solo leggendo i canti (tasto L, il libro dei
   canti della zona). La parola si compone su ruote di lettere:
   ogni ruota ha la lettera giusta e cinque false, e parte sempre
   sbagliata. Tirare a indovinare non serve: bisogna leggere.
   Due forme (storie/<storia>/indovinelli.js):
   - la domanda  «Di che colore è la pietra di Malebolge?»
   - il verso mancante  «Lasciate ogne _ _ _ _ _ _ _ _, voi ch’intrate»
   Mai punitiva: sbagliare non costa nulla; Virgilio dice canto e
   verso e mette a posto una lettera (il premio scende a 100).
   ============================================================ */
import { Enigma, fondo, bagliore, testo, registraEnigma, LW, LH } from './enigmi.js';
import { nota } from './audio.js';

const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const parolaIn = (p, s) => new RegExp(`(^|[^a-z])${p}([^a-z]|$)`).test(norm(s));
const ROMANI = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV', 'XXVI', 'XXVII', 'XXVIII', 'XXIX', 'XXX', 'XXXI', 'XXXII', 'XXXIII', 'XXXIV'];
const romano = n => ROMANI[n] || String(n);
const FALSE = 'AEIOURSTLNCMDPGBVFZ';                 // le lettere finte: quelle che si trovano davvero nei versi
const K = 6;                                         // lettere su ogni ruota

/* quale indovinello va su questa lapide: mai uno la cui risposta sta già scritta
   nell'incisione della lapide; due lapidi della stessa zona non hanno lo stesso */
export function scegliIndovinello(I, n, incisione, seme = 0) {
  if (!I || !I.lapidi.includes(n)) return null;
  const usati = new Set();
  let scelto = null;
  for (const m of I.lapidi) {
    const tz = incisione(m), testoInciso = tz ? tz.v.join(' ') : '';
    const buoni = I.lista.filter(q => !parolaIn(q.parola, testoInciso) && !usati.has(q));
    const lista = buoni.length ? buoni : I.lista.filter(q => !usati.has(q));
    const q = lista[(seme + m * 7) % lista.length];
    usati.add(q);
    if (m === n) { scelto = q; break; }
  }
  return scelto;
}

/* va a capo dentro una larghezza */
function aCapo(c, s, max) {
  const out = []; let r = '';
  for (const w of s.split(' ')) { const p = r ? r + ' ' + w : w; if (c.measureText(p).width > max && r) { out.push(r); r = w; } else r = p; }
  if (r) out.push(r);
  return out;
}

class SerraturaVersi extends Enigma {
  constructor(r, liv, emblema, opz = {}) {
    super(r, liv);
    const q = opz.indovinello, tz = opz.terzina;
    this.q = q; this.tz = tz;
    this.parola = q.parola.toUpperCase(); this.L = this.parola.length;
    this.canto = tz ? tz.c : +String(q.rif).split('.')[0];
    // il verso dove sta la parola (per il verso mancante e per l'aiuto di Virgilio)
    const k = tz ? Math.max(0, tz.v.findIndex(v => parolaIn(q.parola, v))) : 0;
    this.riga = tz ? tz.v[k] : '';
    this.nv = tz ? tz.n + k : 0;
    this.lacuna = this.riga ? this.buco(this.riga) : null;   // [prima, dopo]: il verso attorno alla parola tolta
    // le ruote: la lettera giusta e cinque false, in ordine sparso; si parte sempre da una sbagliata
    this.ruote = [...this.parola].map(ch => {
      const pool = [...new Set(FALSE)].filter(x => x !== ch).sort(() => this.r() - 0.5).slice(0, K - 1);
      const lettere = [ch, ...pool].sort(() => this.r() - 0.5);
      return { lettere, giusta: lettere.indexOf(ch) };
    });
    this.pos = this.ruote.map(w => (w.giusta + 1 + this.ri(K - 1)) % K);
    this.giro = this.pos.map(() => 0);
    this.messe = new Set();                          // le ruote messe a posto da Virgilio
  }
  /* il verso con la parola tolta: al suo posto, una casella per lettera */
  buco(v) {
    const n = norm(v), m = new RegExp(`(^|[^a-z])(${this.q.parola})(?=[^a-z]|$)`).exec(n);
    if (!m) return null;
    const i = m.index + m[1].length;
    return [v.slice(0, i), v.slice(i + this.L)];
  }
  nome() { return this.q.d ? 'La serratura dei versi' : 'Il verso mancante'; }
  spiega() { return 'Cerca la risposta nei canti: premi L per aprire il libro. ↑ ↓ girano la lettera, ← → passano all’altra.'; }
  /* il verso con le caselle: dentro, tenui, le lettere che le ruote mostrano ora */
  disegnaLacuna(c, y, t) {
    const [prima, dopo] = this.lacuna, B = 17, G = 5, larga = this.L * B + (this.L - 1) * G;
    let size = 21;
    const misura = () => { c.font = `italic ${size}px serif`; return c.measureText('«' + prima).width + c.measureText(dopo + '»').width + larga + 12; };
    while (misura() > LW - 130 && size > 14) size--;
    const tot = misura(), x0 = (LW - tot) / 2, wa = c.measureText('«' + prima).width;
    testo(c, '«' + prima, x0, y, { size, col: '#f0d8a8', stile: 'italic', al: 'left' });
    const bx = x0 + wa + 6;
    for (let i = 0; i < this.L; i++) {
      const x = bx + i * (B + G), ch = this.ruote[i].lettere[this.pos[i]], qui = i === this.cur;
      c.fillStyle = qui ? `rgba(255,200,110,${0.16 + Math.sin(t * 5) * 0.06})` : 'rgba(0,0,0,.28)';
      c.fillRect(x, y - 13, B, 25);
      c.fillStyle = qui ? '#ffd890' : '#b8925a'; c.fillRect(x, y + 11, B, 2);
      testo(c, ch, x + B / 2, y, { size: 15, col: this.messe.has(i) ? 'rgba(200,220,255,.85)' : 'rgba(240,216,168,.5)', font: 'serif', stile: 'bold' });
    }
    testo(c, dopo + '»', bx + larga + 6, y, { size, col: '#f0d8a8', stile: 'italic', al: 'left' });
  }
  elementi() {
    const gap = this.L > 7 ? 8 : 12, W = Math.min(66, Math.floor((620 - (this.L - 1) * gap) / this.L)), x0 = (LW - this.L * W - (this.L - 1) * gap) / 2;
    return this.ruote.map((_, i) => ({ x: x0 + i * (W + gap), y: 166, w: W, h: 150 }));
  }
  giusto() { return this.pos.every((p, i) => p === this.ruote[i].giusta); }
  gira(i, d) {
    this.pos[i] = (this.pos[i] + d + K) % K; this.giro[i] = d; this.indicato = -1;
    nota(560 + i * 45, 0.05, 'scatto');
    if (this.giusto()) this.vinto();
  }
  tasto(a) {
    if (this.risolto) return;
    if (a === 'up') this.gira(this.cur, -1); else if (a === 'down' || a === 'azione' || a === 'spada') this.gira(this.cur, 1);
    else super.tasto(a);
  }
  attiva(i, dx, dy) { this.gira(i, dy != null && dy < 75 ? -1 : 1); }
  aggiorna(dt) { super.aggiorna(dt); for (let i = 0; i < this.L; i++) this.giro[i] *= Math.pow(0.0004, dt); }
  aiuto() {
    const i = this.pos.findIndex((p, k) => p !== this.ruote[k].giusta); if (i < 0) return '';
    this.pos[i] = this.ruote[i].giusta; this.indicato = i; this.messe.add(i); nota(700, 0.2, 'campana');
    if (this.giusto()) this.vinto();
    const dove = `canto ${romano(this.canto)}, verso ${this.nv}`;
    return this.messe.size === 1
      ? `Cercala nel ${dove}: apri i canti con L. Intanto una lettera te l’ho messa io.`
      : `Ancora una lettera è a posto. Rileggi il ${dove}.`;
  }
  disegna(c, t) {
    fondo(c, t, '60,40,20');
    // la lastra con la domanda (o il verso da completare)
    const lx = 40, ly = 14, lw = LW - 80, lh = 128;
    const g = c.createLinearGradient(0, ly, 0, ly + lh); g.addColorStop(0, '#41342b'); g.addColorStop(1, '#2a201a');
    c.fillStyle = g; c.fillRect(lx, ly, lw, lh);
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.strokeRect(lx + 0.5, ly + 0.5, lw, lh);
    c.strokeStyle = 'rgba(138,106,58,.35)'; c.lineWidth = 1; c.strokeRect(lx + 6.5, ly + 6.5, lw - 12, lh - 12);
    const fatto = this.risolto;
    testo(c, fatto ? `CANTO ${romano(this.canto)}, ${this.nv}` : this.q.d ? 'LA LAPIDE CHIEDE' : 'COMPLETA IL VERSO', LW / 2, ly + 24, { size: 12, col: '#b89a70', stile: 'bold' });
    if (!fatto && !this.q.d && this.lacuna) this.disegnaLacuna(c, ly + 76, t);
    else {
      const frase = fatto ? '«' + this.riga + '»' : this.q.d || '«' + this.riga + '»';
      c.font = `italic ${fatto ? 21 : 20}px serif`;
      const righe = aCapo(c, frase, lw - 60).slice(0, 3), y0 = ly + 74 - (righe.length - 1) * 13;
      righe.forEach((r, k) => testo(c, r, LW / 2, y0 + k * 26, { size: fatto ? 21 : 20, col: fatto ? '#ffe2a8' : '#f0d8a8', stile: 'italic' }));
    }
    // le ruote di lettere
    this.elementi().forEach((e, i) => {
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2, w = this.ruote[i];
      c.fillStyle = '#140c09'; c.fillRect(e.x, e.y, e.w, e.h);
      const tam = c.createLinearGradient(0, e.y, 0, e.y + e.h);
      tam.addColorStop(0, '#0c0705'); tam.addColorStop(0.5, '#56402c'); tam.addColorStop(1, '#0c0705');
      c.fillStyle = tam; c.fillRect(e.x + 5, e.y, e.w - 10, e.h);
      // lati del tamburo, di bronzo
      c.fillStyle = 'rgba(150,110,60,.5)'; c.fillRect(e.x + 3, e.y, 2, e.h); c.fillRect(e.x + e.w - 5, e.y, 2, e.h);
      const off = this.giro[i] * 50;
      c.save(); c.beginPath(); c.rect(e.x, e.y, e.w, e.h); c.clip();
      for (const k of [-2, -1, 0, 1, 2]) {
        const ch = w.lettere[(this.pos[i] + k + K * 2) % K], y = cy + k * 50 + off;
        const vicino = Math.abs(k * 50 + off) < 25;
        c.globalAlpha = vicino ? 1 : 0.3;
        testo(c, ch, cx, y + 2, { size: vicino ? 38 : 26, col: fatto ? '#ffe0a0' : this.messe.has(i) && vicino ? '#c8dcff' : '#ead2a6', font: 'serif', stile: 'bold' });
      }
      c.restore(); c.globalAlpha = 1;
      // la finestra della lettera
      c.strokeStyle = fatto ? '#ffd890' : '#a88050'; c.lineWidth = 2; c.strokeRect(e.x + 4, cy - 27, e.w - 8, 54);
      testo(c, '▲', cx, e.y - 10, { size: 11, col: 'rgba(232,200,140,.55)' }); testo(c, '▼', cx, e.y + e.h + 10, { size: 11, col: 'rgba(232,200,140,.55)' });
    });
    testo(c, fatto ? '' : `${this.L} lettere`, LW / 2, LH - 22, { size: 14, col: 'rgba(222,190,140,.72)', stile: 'italic' });
    if (fatto) bagliore(c, LW / 2, 240, 300, '255,200,110', 0.26 + Math.sin(t * 5) * 0.08);
    this.disegnaIndicato(c, t); this.disegnaCursore(c);
  }
}

registraEnigma('canto', SerraturaVersi);
export { SerraturaVersi };
