/* ============================================================
   enigmi.js — gli enigmi delle lapidi, da videogioco: meccanismi
   da far scattare, non domande da scuola.
   - leve      I bracieri del sigillo (ogni leva accende/spegne il suo
               braciere e quelli accanto: accenderli tutti)
   - canali    I canali di fuoco (ruotare le pietre finché il fuoco va
               dal crogiolo al sigillo)
   - sequenza  Le campane dei dannati (ascoltare i rintocchi e ripeterli)
   - ruote     Le ruote dei simboli (girarle come dice l'incisione)
   - mosaico   Il mosaico infranto (ricomporre l'emblema a tessere)
   - bilancia  La bilancia di Pluto (piatti in pari con i pesi giusti)
   Mai punitivi: sbagliare non costa nulla, Virgilio può dare un aiuto.
   Ognuno ha: tasto(azione), clic(x, y), aiuto() → testo, aggiorna(dt),
   disegna(ctx, t), risolto. Coordinate logiche: 680 × 380.
   ============================================================ */
import { rng } from './util.js';
import { nota, sfx } from './audio.js';

export const LW = 680, LH = 380;
const TAU = Math.PI * 2;

/* ---------- disegno comune ---------- */
function fondo(c, t, tinta = '90,20,8') {
  const g = c.createRadialGradient(LW / 2, LH * 0.45, 30, LW / 2, LH / 2, LW * 0.62);
  g.addColorStop(0, '#2a1610'); g.addColorStop(1, '#0a0504');
  c.fillStyle = g; c.fillRect(0, 0, LW, LH);
  // conci di pietra
  c.strokeStyle = 'rgba(0,0,0,.35)'; c.lineWidth = 2;
  for (let y = 0; y < LH; y += 48) { c.beginPath(); c.moveTo(0, y); c.lineTo(LW, y); c.stroke(); for (let x = (y / 48) % 2 ? 0 : 60; x < LW; x += 120) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 48); c.stroke(); } }
  const v = c.createRadialGradient(LW / 2, LH / 2, LH * 0.3, LW / 2, LH / 2, LW * 0.7);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(${tinta},.25)`);
  c.fillStyle = v; c.fillRect(0, 0, LW, LH);
}
function bagliore(c, x, y, r, col, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore();
}
function fiammella(c, x, y, s, t, k = 0) {
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const [m, col] of [[1, '255,80,20,.75'], [0.66, '255,170,50,.85'], [0.36, '255,240,190,.95']]) {
    const h = s * m * (1 + Math.sin(t * 9 + k) * 0.1), w = s * 0.42 * m, sw = Math.sin(t * 7 + k) * s * 0.08;
    c.fillStyle = `rgba(${col})`; c.beginPath(); c.moveTo(x - w, y);
    c.quadraticCurveTo(x - w * 1.1, y - h * 0.5, x + sw, y - h); c.quadraticCurveTo(x + w * 1.1, y - h * 0.5, x + w, y); c.closePath(); c.fill();
  }
  c.restore();
}
function cornice(c, x, y, w, h, on) {
  c.strokeStyle = on ? '#ffd890' : 'rgba(184,136,72,.55)'; c.lineWidth = on ? 3 : 1.5;
  c.strokeRect(x + 0.5, y + 0.5, w, h);
  if (on) { c.save(); c.shadowColor = '#ff7a20'; c.shadowBlur = 14; c.strokeRect(x + 0.5, y + 0.5, w, h); c.restore(); }
}
function testo(c, s, x, y, { size = 15, col = '#e8d0a8', al = 'center', font = 'serif', stile = '' } = {}) {
  c.fillStyle = col; c.font = `${stile} ${size}px ${font}`; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y);
}

/* ---------- i simboli (incisi a mano) ---------- */
export const SIMBOLI = {
  lupa: 'la lupa', leone: 'il leone', lonza: 'la lonza', fiamma: 'la fiamma', chiave: 'la chiave', croce: 'la croce',
  luna: 'la luna', occhio: 'l’occhio', serpe: 'la serpe', corona: 'la corona', spada: 'la spada', teschio: 'il teschio'
};
function simbolo(c, nome, x, y, s, col = '#f0d090') {
  c.save(); c.translate(x, y); c.scale(s / 40, s / 40);
  c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.lineCap = 'round'; c.lineJoin = 'round';
  const P = (...pts) => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); };
  switch (nome) {
    case 'lupa': P(-16, 8, -10, -4, -4, -6, 2, -14, 6, -6, 14, -8, 16, -2, 10, 2, 12, 12); c.stroke(); P(-16, 8, -18, 14); c.stroke(); c.beginPath(); c.arc(9, -5, 1.6, 0, TAU); c.fill(); break;
    case 'leone': c.beginPath(); c.arc(0, -2, 10, 0, TAU); c.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; P(Math.cos(a) * 12, Math.sin(a) * 12 - 2, Math.cos(a) * 17, Math.sin(a) * 17 - 2); c.stroke(); } c.beginPath(); c.arc(-3, -4, 1.5, 0, TAU); c.arc(3, -4, 1.5, 0, TAU); c.fill(); P(-3, 3, 0, 5, 3, 3); c.stroke(); break;
    case 'lonza': c.beginPath(); c.ellipse(0, 0, 15, 8, 0, 0, TAU); c.stroke(); for (const [a, b] of [[-7, -2], [0, 2], [6, -3], [-2, -4], [9, 2]]) { c.beginPath(); c.arc(a, b, 1.8, 0, TAU); c.fill(); } P(15, -2, 19, -8); c.stroke(); break;
    case 'fiamma': c.beginPath(); c.moveTo(0, 16); c.quadraticCurveTo(-14, 6, -4, -8); c.quadraticCurveTo(-2, 0, 2, -2); c.quadraticCurveTo(0, -10, 4, -16); c.quadraticCurveTo(14, 0, 0, 16); c.stroke(); break;
    case 'chiave': c.beginPath(); c.arc(-9, 0, 6, 0, TAU); c.stroke(); P(-3, 0, 16, 0, 16, 6); c.stroke(); P(10, 0, 10, 5); c.stroke(); break;
    case 'croce': P(0, -16, 0, 16); c.stroke(); P(-10, -6, 10, -6); c.stroke(); break;
    case 'luna': c.beginPath(); c.arc(0, 0, 14, -1.2, 1.2 + Math.PI, false); c.quadraticCurveTo(-6, 0, Math.cos(-1.2) * 14, Math.sin(-1.2) * 14); c.stroke(); break;
    case 'occhio': c.beginPath(); c.moveTo(-16, 0); c.quadraticCurveTo(0, -14, 16, 0); c.quadraticCurveTo(0, 14, -16, 0); c.stroke(); c.beginPath(); c.arc(0, 0, 4.5, 0, TAU); c.fill(); break;
    case 'serpe': c.beginPath(); c.moveTo(-16, 10); c.bezierCurveTo(-6, 18, -4, -2, 4, 2); c.bezierCurveTo(12, 6, 14, -10, 6, -12); c.stroke(); c.beginPath(); c.arc(6, -12, 2.4, 0, TAU); c.fill(); break;
    case 'corona': P(-14, 10, -14, -6, -7, 2, 0, -12, 7, 2, 14, -6, 14, 10); c.closePath(); c.stroke(); break;
    case 'spada': P(0, -17, 0, 10); c.stroke(); P(-8, 6, 8, 6); c.stroke(); P(0, 10, 0, 16); c.stroke(); break;
    case 'teschio': c.beginPath(); c.arc(0, -3, 11, Math.PI * 0.85, Math.PI * 0.15); c.lineTo(6, 10); c.lineTo(-6, 10); c.closePath(); c.stroke(); c.beginPath(); c.arc(-4.5, -3, 3, 0, TAU); c.arc(4.5, -3, 3, 0, TAU); c.fill(); break;
  }
  c.restore();
}

/* ---------- base ---------- */
class Enigma {
  constructor(r, liv) { this.r = r; this.liv = liv; this.cur = 0; this.risolto = false; this.festa = 0; this.indicato = -1; }
  ri(n) { return Math.floor(this.r() * n); }
  elementi() { return []; }               // rettangoli {x,y,w,h} su cui si muove il cursore
  attiva() { }
  aggiorna(dt) { if (this.risolto) this.festa += dt; }
  /* frecce: il cursore va all'elemento più vicino in quella direzione */
  muovi(dx, dy) {
    const E = this.elementi(); if (!E.length) return;
    const a = E[this.cur] || E[0], ax = a.x + a.w / 2, ay = a.y + a.h / 2;
    let best = -1, bs = 1e9;
    E.forEach((e, i) => {
      if (i === this.cur) return;
      const ex = e.x + e.w / 2 - ax, ey = e.y + e.h / 2 - ay;
      const lungo = ex * dx + ey * dy; if (lungo <= 4) return;
      const lato = Math.abs(ex * dy - ey * dx), s = lungo + lato * 2.2;
      if (s < bs) { bs = s; best = i; }
    });
    if (best >= 0) { this.cur = best; nota(900, 0.04, 'scatto'); }
  }
  tasto(a) {
    if (this.risolto) return;
    if (a === 'left') this.muovi(-1, 0); else if (a === 'right') this.muovi(1, 0);
    else if (a === 'up') this.muovi(0, -1); else if (a === 'down') this.muovi(0, 1);
    else if (a === 'azione' || a === 'spada') this.attiva(this.cur);
  }
  clic(x, y) {
    if (this.risolto) return;
    const E = this.elementi();
    for (let i = 0; i < E.length; i++) { const e = E[i]; if (x >= e.x && x <= e.x + e.w && y >= e.y && y <= e.y + e.h) { this.cur = i; this.attiva(i, x - e.x, y - e.y); return; } }
  }
  vinto() { if (this.risolto) return; this.risolto = true; this.festa = 0; sfx('giusto'); }
  disegnaCursore(c) {
    const e = this.elementi()[this.cur]; if (!e || this.risolto) return;
    cornice(c, e.x - 4, e.y - 4, e.w + 8, e.h + 8, true);
  }
  disegnaIndicato(c, t) {
    const e = this.elementi()[this.indicato]; if (!e || this.risolto) return;
    c.save(); c.strokeStyle = `rgba(160,200,255,${0.55 + Math.sin(t * 6) * 0.35})`; c.lineWidth = 3; c.setLineDash([8, 6]);
    c.strokeRect(e.x - 9, e.y - 9, e.w + 18, e.h + 18); c.restore();
  }
}

/* ---------- I bracieri del sigillo (lights out) ---------- */
class Leve extends Enigma {
  constructor(r, liv) {
    super(r, liv);
    [this.C, this.R] = liv < 0.34 ? [5, 1] : liv < 0.67 ? [3, 2] : [4, 2];
    const n = this.C * this.R;
    this.on = new Array(n).fill(true); this.sol = new Set();
    const k = 2 + this.ri(liv < 0.34 ? 2 : 3);
    while (this.sol.size < k) this.sol.add(this.ri(n));
    for (const i of this.sol) this.premi(i, true);
    while (this.on.every(Boolean)) { let i; do i = this.ri(n); while (this.sol.has(i)); this.sol.add(i); this.premi(i, true); }
    this.leva = new Array(n).fill(0);
  }
  nome() { return 'I bracieri del sigillo'; }
  spiega() { return 'Ogni leva accende o spegne il suo braciere e quelli accanto. Accendili tutti.'; }
  vicini(i) { const x = i % this.C, y = (i / this.C) | 0, v = [i]; if (x > 0) v.push(i - 1); if (x < this.C - 1) v.push(i + 1); if (y > 0) v.push(i - this.C); if (y < this.R - 1) v.push(i + this.C); return v; }
  premi(i, muto) { for (const j of this.vicini(i)) this.on[j] = !this.on[j]; if (!muto) { if (this.sol.has(i)) this.sol.delete(i); else this.sol.add(i); } }
  elementi() {
    const W = 92, H = this.R > 1 ? 140 : 180, gx = (LW - this.C * W - (this.C - 1) * 22) / 2, gy = this.R > 1 ? 40 : 90;
    const E = []; for (let i = 0; i < this.C * this.R; i++) E.push({ x: gx + (i % this.C) * (W + 22), y: gy + ((i / this.C) | 0) * (H + 22), w: W, h: H }); return E;
  }
  attiva(i) {
    this.premi(i); this.leva[i] = 1 - this.leva[i]; this.indicato = -1;
    nota(this.on[i] ? 520 : 330, 0.25, 'fuoco'); nota(700, 0.05, 'scatto');
    if (this.on.every(Boolean)) this.vinto();
  }
  aiuto() { const i = [...this.sol][0]; this.indicato = i; return 'Tira la leva che ti indico: poi guarda quali bracieri restano spenti.'; }
  disegna(c, t) {
    fondo(c, t);
    this.elementi().forEach((e, i) => {
      const cx = e.x + e.w / 2, by = e.y + e.h * 0.42;
      if (this.on[i]) bagliore(c, cx, by - 20, 70, '255,110,30', 0.4);
      // braciere
      c.fillStyle = '#3a2a22'; c.beginPath(); c.moveTo(cx - 30, by - 14); c.lineTo(cx + 30, by - 14); c.lineTo(cx + 18, by + 8); c.lineTo(cx - 18, by + 8); c.closePath(); c.fill();
      c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#2a1e18'; c.fillRect(cx - 4, by + 8, 8, 18); c.fillRect(cx - 16, by + 24, 32, 6);
      if (this.on[i]) fiammella(c, cx, by - 14, 44, t, i * 1.7);
      else { c.fillStyle = 'rgba(120,110,100,.5)'; c.beginPath(); c.ellipse(cx, by - 15, 20, 4, 0, 0, TAU); c.fill(); }
      // leva
      const ly = e.y + e.h - 26, a = (this.leva[i] ? 0.6 : -0.6);
      c.fillStyle = '#1e1410'; c.fillRect(cx - 18, ly + 6, 36, 12);
      c.strokeStyle = '#a88050'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(cx, ly + 10); c.lineTo(cx + Math.sin(a) * 26, ly + 10 - Math.cos(a) * 26); c.stroke();
      c.fillStyle = '#d8b070'; c.beginPath(); c.arc(cx + Math.sin(a) * 26, ly + 10 - Math.cos(a) * 26, 6, 0, TAU); c.fill();
    });
    this.disegnaIndicato(c, t); this.disegnaCursore(c);
  }
}

/* ---------- I canali di fuoco (tubi da ruotare) ---------- */
const N = 1, E_ = 2, S = 4, O = 8;
const ruota = m => ((m << 1) | (m >> 3)) & 15;
const DIRS = [[N, 0, -1, S], [E_, 1, 0, O], [S, 0, 1, N], [O, -1, 0, E_]];
class Canali extends Enigma {
  constructor(r, liv) {
    super(r, liv);
    [this.C, this.R] = liv < 0.34 ? [4, 3] : liv < 0.67 ? [5, 3] : [6, 4];
    this.sr = this.ri(this.R); this.tr = this.ri(this.R);
    // un cammino a caso dal crogiolo al sigillo
    const n = this.C * this.R, visto = new Set(), cam = [];
    const dfs = (x, y) => {
      visto.add(x + ',' + y); cam.push([x, y]);
      if (x === this.C - 1 && y === this.tr) return true;
      const d = DIRS.slice().sort(() => this.r() - 0.5);
      for (const [, dx, dy] of d) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= this.C || ny >= this.R || visto.has(nx + ',' + ny)) continue; if (dfs(nx, ny)) return true; }
      cam.pop(); return false;
    };
    dfs(0, this.sr);
    this.giusto = new Array(n).fill(0); this.inCam = new Array(n).fill(false);
    cam.forEach(([x, y], k) => {
      const i = y * this.C + x; let m = 0;
      const prima = k ? cam[k - 1] : [-1, y], dopo = k < cam.length - 1 ? cam[k + 1] : [this.C, y];
      for (const [bx, by] of [prima, dopo]) for (const [b, dx, dy] of DIRS) if (bx === x + dx && by === y + dy) m |= b;
      this.giusto[i] = m; this.inCam[i] = true;
    });
    const FORME = [5, 10, 3, 6, 12, 9, 7, 11, 13, 14];
    for (let i = 0; i < n; i++) if (!this.inCam[i]) this.giusto[i] = FORME[this.ri(FORME.length)];
    this.m = this.giusto.map(m => { let q = m; for (let k = this.ri(4); k > 0; k--) q = ruota(q); return q; });
    if (this.acceso().fine) this.m[cam[0][1] * this.C + cam[0][0]] = ruota(this.m[cam[0][1] * this.C + cam[0][0]]);
    this.ang = this.m.map(() => 0);
  }
  nome() { return 'I canali di fuoco'; }
  spiega() { return 'Ruota le pietre: il fuoco deve correre dal crogiolo, a sinistra, fino al sigillo a destra.'; }
  acceso() {
    const lit = new Set(), coda = [];
    const i0 = this.sr * this.C;
    if (this.m[i0] & O) { lit.add(i0); coda.push(i0); }
    let fine = false;
    while (coda.length) {
      const i = coda.pop(), x = i % this.C, y = (i / this.C) | 0, m = this.m[i];
      if (x === this.C - 1 && y === this.tr && (m & E_)) fine = true;
      for (const [b, dx, dy, opp] of DIRS) {
        if (!(m & b)) continue; const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= this.C || ny >= this.R) continue;
        const j = ny * this.C + nx; if (!lit.has(j) && (this.m[j] & opp)) { lit.add(j); coda.push(j); }
      }
    }
    return { lit, fine };
  }
  geo() { const s = Math.min(72, Math.floor(300 / this.R), Math.floor(480 / this.C)); return { s, x0: (LW - s * this.C) / 2, y0: (LH - s * this.R) / 2 + 6 }; }
  elementi() { const { s, x0, y0 } = this.geo(), E = []; for (let i = 0; i < this.C * this.R; i++) E.push({ x: x0 + (i % this.C) * s, y: y0 + ((i / this.C) | 0) * s, w: s, h: s }); return E; }
  attiva(i) {
    this.m[i] = ruota(this.m[i]); this.ang[i] -= Math.PI / 2; this.indicato = -1;
    nota(560 + (i % 5) * 40, 0.05, 'scatto');
    if (this.acceso().fine) this.vinto();
  }
  aggiorna(dt) { super.aggiorna(dt); for (let i = 0; i < this.ang.length; i++) this.ang[i] *= Math.pow(0.0005, dt); }
  aiuto() {
    for (let i = 0; i < this.m.length; i++) {
      if (!this.inCam[i]) continue;
      const g = this.giusto[i], dritto = g === 5 || g === 10;
      if (this.m[i] === g || (dritto && this.m[i] === ruota(ruota(g)))) continue;
      while (this.m[i] !== g) this.m[i] = ruota(this.m[i]);
      this.indicato = i; nota(700, 0.2, 'campana');
      if (this.acceso().fine) this.vinto();
      return 'Ho girato io questa pietra: segui il fuoco da lì.';
    }
    return 'Il cammino del fuoco c’è già: guarda dove si interrompe.';
  }
  disegna(c, t) {
    fondo(c, t);
    const { s, x0, y0 } = this.geo(), { lit } = this.acceso();
    // crogiolo e sigillo
    const yS = y0 + this.sr * s + s / 2, yT = y0 + this.tr * s + s / 2;
    bagliore(c, x0 - 34, yS, 60, '255,100,20', 0.45); fiammella(c, x0 - 34, yS + 14, 34, t);
    c.fillStyle = '#3a2a22'; c.fillRect(x0 - 52, yS + 10, 36, 16);
    c.fillStyle = this.risolto ? '#ffcf70' : '#5a4434'; c.beginPath(); c.arc(x0 + this.C * s + 34, yT, 24, 0, TAU); c.fill();
    c.strokeStyle = '#a88050'; c.lineWidth = 3; c.stroke(); simbolo(c, 'croce', x0 + this.C * s + 34, yT, 26, this.risolto ? '#5a1a08' : '#c8a070');
    if (this.risolto) bagliore(c, x0 + this.C * s + 34, yT, 90 + Math.sin(t * 4) * 10, '255,200,90', 0.6);
    this.elementi().forEach((e, i) => {
      c.fillStyle = '#241812'; c.fillRect(e.x + 2, e.y + 2, s - 4, s - 4);
      c.strokeStyle = 'rgba(0,0,0,.6)'; c.lineWidth = 2; c.strokeRect(e.x + 2, e.y + 2, s - 4, s - 4);
      c.save(); c.translate(e.x + s / 2, e.y + s / 2); c.rotate(this.ang[i]);
      const m = this.m[i], on = lit.has(i), w = s * 0.26;
      for (const [b, dx, dy] of DIRS) if (m & b) {
        c.fillStyle = on ? '#ff8a2a' : '#5a4636'; c.fillRect(Math.min(0, dx * s / 2) - (dx ? 0 : w / 2), Math.min(0, dy * s / 2) - (dy ? 0 : w / 2), dx ? s / 2 : w, dy ? s / 2 : w);
        if (on) { c.fillStyle = 'rgba(255,230,160,.85)'; c.fillRect(Math.min(0, dx * s / 2) - (dx ? 0 : w / 6), Math.min(0, dy * s / 2) - (dy ? 0 : w / 6), dx ? s / 2 : w / 3, dy ? s / 2 : w / 3); }
      }
      c.fillStyle = on ? '#ffb050' : '#6a5440'; c.beginPath(); c.arc(0, 0, w * 0.62, 0, TAU); c.fill();
      c.restore();
      if (on) bagliore(c, e.x + s / 2, e.y + s / 2, s * 0.6, '255,120,30', 0.18);
    });
    this.disegnaIndicato(c, t); this.disegnaCursore(c);
  }
}

/* ---------- Le campane dei dannati (ripetere i rintocchi) ---------- */
const CAMPANE = [{ f: 392, s: 'fiamma', col: '255,110,40' }, { f: 494, s: 'luna', col: '150,190,255' }, { f: 587, s: 'serpe', col: '120,220,120' }, { f: 659, s: 'teschio', col: '235,225,200' }, { f: 784, s: 'corona', col: '255,210,90' }];
class Sequenza extends Enigma {
  constructor(r, liv) {
    super(r, liv);
    this.n = liv < 0.5 ? 4 : 5; this.L = 4 + Math.round(liv * 3);
    this.seq = []; for (let i = 0; i < this.L; i++) { let k; do k = this.ri(this.n); while (i && k === this.seq[i - 1] && this.r() < 0.7); this.seq.push(k); }
    this.fase = 'pausa'; this.tf = 0.8; this.k = 0; this.suona = -1; this.ts = 0; this.fatti = 0; this.guida = false; this.msg = '';
  }
  nome() { return 'Le campane dei dannati'; }
  spiega() { return 'Ascolta i rintocchi, poi suona le campane nello stesso ordine.'; }
  elementi() { const W = 96, gap = 18, x0 = (LW - this.n * W - (this.n - 1) * gap) / 2; return Array.from({ length: this.n }, (_, i) => ({ x: x0 + i * (W + gap), y: 120 + (i % 2) * 24, w: W, h: 150 })); }
  rintocco(i) { this.suona = i; this.ts = 0.35; nota(CAMPANE[i].f, 1.1, 'campana'); }
  aggiorna(dt) {
    super.aggiorna(dt);
    if (this.ts > 0) this.ts -= dt; else this.suona = -1;
    if (this.fase === 'pausa') { this.tf -= dt; if (this.tf <= 0) { this.fase = 'ascolta'; this.k = 0; this.tf = 0.2; this.msg = 'Ascolta…'; } }
    else if (this.fase === 'ascolta') {
      this.tf -= dt;
      if (this.tf <= 0) {
        if (this.k < this.L) { this.rintocco(this.seq[this.k++]); this.tf = this.guida ? 0.95 : 0.68; }
        else { this.fase = 'tocca'; this.fatti = 0; this.msg = 'Ora tocca a te.'; }
      }
    }
  }
  attiva(i) {
    if (this.fase !== 'tocca') return;
    this.rintocco(i); this.indicato = -1;
    if (i === this.seq[this.fatti]) {
      this.fatti++;
      if (this.fatti >= this.L) { this.msg = ''; this.vinto(); }
      else if (this.guida) this.indicato = this.seq[this.fatti];
    } else {
      // niente punizione: si riascolta
      sfx('sbagliato'); this.msg = 'Stonata. Riascolta i rintocchi.';
      this.fase = 'pausa'; this.tf = 1.1;
    }
  }
  aiuto() { this.guida = true; this.fase = 'pausa'; this.tf = 0.6; this.indicato = this.seq[0]; return 'Te li suono più lenti. E ti indico la campana giusta ogni volta.'; }
  tasto(a) { if (this.fase === 'tocca') super.tasto(a); else if (a === 'left' || a === 'right') super.tasto(a); }
  disegna(c, t) {
    fondo(c, t, '40,30,80');
    c.strokeStyle = '#3a2a1c'; c.lineWidth = 10; c.beginPath(); c.moveTo(40, 96); c.lineTo(LW - 40, 96); c.stroke();
    this.elementi().forEach((e, i) => {
      const B = CAMPANE[i], cx = e.x + e.w / 2, on = this.suona === i;
      const osc = on ? Math.sin(t * 30) * 0.12 : 0;
      c.strokeStyle = '#4a3424'; c.lineWidth = 3; c.beginPath(); c.moveTo(cx, 96); c.lineTo(cx, e.y + 6); c.stroke();
      if (on) bagliore(c, cx, e.y + 60, 110, B.col, 0.55);
      c.save(); c.translate(cx, e.y + 6); c.rotate(osc);
      const g = c.createLinearGradient(-40, 0, 40, 0); g.addColorStop(0, '#5a3a18'); g.addColorStop(0.5, on ? '#ffd890' : '#b08a48'); g.addColorStop(1, '#4a2e12');
      c.fillStyle = g; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-18, 30, -26, 70); c.quadraticCurveTo(-38, 86, -42, 96); c.lineTo(42, 96); c.quadraticCurveTo(38, 86, 26, 70); c.quadraticCurveTo(18, 30, 14, 0); c.closePath(); c.fill();
      c.fillStyle = '#2a1a0c'; c.beginPath(); c.arc(0, 100, 7, 0, TAU); c.fill();
      simbolo(c, B.s, 0, 52, 30, on ? '#3a1406' : `rgba(${B.col},.95)`);
      c.restore();
      testo(c, String(i + 1), cx, e.y + e.h - 4, { size: 13, col: 'rgba(232,208,168,.55)' });
    });
    testo(c, this.msg, LW / 2, LH - 22, { size: 17, col: '#f0dcb0', stile: 'italic' });
    if (this.fase === 'tocca' && !this.risolto) for (let i = 0; i < this.L; i++) { c.fillStyle = i < this.fatti ? '#ffc060' : 'rgba(255,255,255,.18)'; c.beginPath(); c.arc(LW / 2 - (this.L - 1) * 11 + i * 22, 40, 6, 0, TAU); c.fill(); }
    if (this.fase === 'tocca') { this.disegnaIndicato(c, t); this.disegnaCursore(c); }
  }
}

/* ---------- Le ruote dei simboli (combinazione dall'incisione) ---------- */
class Ruote extends Enigma {
  constructor(r, liv) {
    super(r, liv);
    this.K = liv < 0.5 ? 3 : 4;
    const tutti = Object.keys(SIMBOLI).sort(() => this.r() - 0.5);
    this.set = tutti.slice(0, 6);
    const idx = [0, 1, 2, 3, 4, 5].sort(() => this.r() - 0.5);
    this.meta = idx.slice(0, this.K);                    // simboli tutti diversi: l'incisione si legge meglio
    this.pos = this.meta.map(m => (m + 1 + this.ri(5)) % 6);
    this.giro = this.pos.map(() => 0);
    const nomi = this.meta.map(k => SIMBOLI[this.set[k]]);
    const ord = ['Prima', 'poi', 'quindi', 'e per ultima'];
    this.incisione = nomi.map((s, i) => `${i ? ord[Math.min(i, 3)] : ord[0]} ${s}`).join(', ').replace('e per ultima il', 'e per ultimo il').replace('e per ultima l’', 'e per ultimo l’') + '.';
  }
  nome() { return 'Le ruote dei simboli'; }
  spiega() { return '↑ ↓ girano la ruota, ← → passano all’altra. Componi i simboli come dice l’incisione.'; }
  elementi() { const W = 104, gap = 26, x0 = (LW - this.K * W - (this.K - 1) * gap) / 2; return Array.from({ length: this.K }, (_, i) => ({ x: x0 + i * (W + gap), y: 108, w: W, h: 190 })); }
  gira(i, d) { this.pos[i] = (this.pos[i] + d + 6) % 6; this.giro[i] = d; this.indicato = -1; nota(640 + i * 60, 0.05, 'scatto'); if (this.pos.every((p, k) => p === this.meta[k])) this.vinto(); }
  tasto(a) {
    if (this.risolto) return;
    if (a === 'up') this.gira(this.cur, -1); else if (a === 'down' || a === 'azione' || a === 'spada') this.gira(this.cur, 1);
    else super.tasto(a);
  }
  attiva(i, dx, dy) { this.gira(i, dy != null && dy < 95 ? -1 : 1); }
  aggiorna(dt) { super.aggiorna(dt); for (let i = 0; i < this.K; i++) this.giro[i] *= Math.pow(0.0004, dt); }
  aiuto() { const i = this.pos.findIndex((p, k) => p !== this.meta[k]); if (i < 0) return ''; this.pos[i] = this.meta[i]; this.indicato = i; nota(700, 0.2, 'campana'); if (this.pos.every((p, k) => p === this.meta[k])) this.vinto(); return 'Questa ruota l’ho messa a posto io. Rileggi l’incisione per le altre.'; }
  disegna(c, t) {
    fondo(c, t);
    // l'incisione su una lastra
    c.fillStyle = '#3a2e28'; c.fillRect(70, 22, LW - 140, 58); c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.strokeRect(70, 22, LW - 140, 58);
    testo(c, '«' + this.incisione + '»', LW / 2, 51, { size: 18, col: '#f0d8a8', stile: 'italic' });
    this.elementi().forEach((e, i) => {
      const cx = e.x + e.w / 2, cy = e.y + e.h / 2, ok = this.risolto;
      c.fillStyle = '#1a100c'; c.fillRect(e.x, e.y, e.w, e.h);
      const g = c.createLinearGradient(0, e.y, 0, e.y + e.h); g.addColorStop(0, '#0e0806'); g.addColorStop(0.5, '#4a3424'); g.addColorStop(1, '#0e0806');
      c.fillStyle = g; c.fillRect(e.x + 8, e.y, e.w - 16, e.h);
      const off = this.giro[i] * 56;
      for (const k of [-1, 0, 1]) {
        const s = this.set[(this.pos[i] + k + 6) % 6], y = cy + k * 56 + off;
        c.globalAlpha = k ? 0.32 : 1; simbolo(c, s, cx, y, k ? 30 : 44, ok ? '#ffe0a0' : '#e8c888'); c.globalAlpha = 1;
      }
      c.strokeStyle = '#a88050'; c.lineWidth = 2; c.strokeRect(e.x + 8, cy - 30, e.w - 16, 60);
      testo(c, '▲', cx, e.y - 10, { size: 12, col: 'rgba(232,200,140,.6)' }); testo(c, '▼', cx, e.y + e.h + 10, { size: 12, col: 'rgba(232,200,140,.6)' });
    });
    if (this.risolto) bagliore(c, LW / 2, LH / 2 + 20, 260, '255,190,90', 0.25 + Math.sin(t * 5) * 0.08);
    this.disegnaIndicato(c, t); this.disegnaCursore(c);
  }
}

/* ---------- Il mosaico infranto (gioco del quindici 3×3) ---------- */
class Mosaico extends Enigma {
  constructor(r, liv, emblema = 'fiamma') {
    super(r, liv);
    this.emblema = emblema;
    this.b = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    let vuoto = 8, prima = -1;
    for (let k = 0; k < 24 + Math.round(liv * 40) || this.fatto(); k++) {
      const mv = this.mosse(vuoto).filter(j => j !== prima); const j = mv[this.ri(mv.length)];
      [this.b[vuoto], this.b[j]] = [this.b[j], this.b[vuoto]]; prima = vuoto; vuoto = j;
    }
    this.anim = new Array(9).fill(null);
  }
  nome() { return 'Il mosaico infranto'; }
  spiega() { return 'Fai scorrere le tessere nel posto vuoto e ricomponi l’emblema. I numeri incisi dicono l’ordine.'; }
  mosse(v) { const x = v % 3, y = (v / 3) | 0, m = []; if (x > 0) m.push(v - 1); if (x < 2) m.push(v + 1); if (y > 0) m.push(v - 3); if (y < 2) m.push(v + 3); return m; }
  fatto() { return this.b.every((v, i) => v === (i + 1) % 9); }
  elementi() { const s = 96, x0 = LW / 2 - s * 1.5 - 90, y0 = (LH - s * 3) / 2; return Array.from({ length: 9 }, (_, i) => ({ x: x0 + (i % 3) * s, y: y0 + ((i / 3) | 0) * s, w: s - 4, h: s - 4 })); }
  attiva(i) {
    const v = this.b.indexOf(0); if (!this.mosse(v).includes(i)) { nota(220, 0.06, 'scatto'); return; }
    const E = this.elementi(); this.anim[v] = { dx: E[i].x - E[v].x, dy: E[i].y - E[v].y, t: 0.12 };
    [this.b[v], this.b[i]] = [this.b[i], this.b[v]]; this.cur = v; this.indicato = -1;
    nota(480 + this.b[v] * 30, 0.05, 'scatto');
    if (this.fatto()) this.vinto();
  }
  aggiorna(dt) { super.aggiorna(dt); for (const a of this.anim) if (a) a.t -= dt; }
  /* il prossimo passo giusto (IDA* con la distanza di Manhattan) */
  prossima() {
    const man = b => { let s = 0; for (let i = 0; i < 9; i++) { const v = b[i]; if (!v) continue; const g = v - 1; s += Math.abs(g % 3 - i % 3) + Math.abs(((g / 3) | 0) - ((i / 3) | 0)); } return s; };
    const b = this.b.slice(); let primo = -1;
    const cerca = (g, lim, v, prima, strada) => {
      const h = man(b), f = g + h; if (f > lim) return f; if (!h) return -1;
      let min = 1e9;
      for (const j of this.mosse(v)) {
        if (j === prima) continue;
        [b[v], b[j]] = [b[j], b[v]]; strada.push(j);
        const r = cerca(g + 1, lim, j, v, strada);
        if (r === -1) return -1; if (r < min) min = r;
        strada.pop(); [b[v], b[j]] = [b[j], b[v]];
      }
      return min;
    };
    let lim = man(b);
    for (let k = 0; k < 40; k++) { const strada = []; const r = cerca(0, lim, b.indexOf(0), -1, strada); if (r === -1) { primo = strada[0]; break; } lim = r; }
    return primo;
  }
  aiuto() { const j = this.prossima(); if (j < 0) return ''; this.indicato = j; this.cur = j; return 'Muovi la tessera che ti indico. Chiedimelo di nuovo se serve.'; }
  disegna(c, t) {
    fondo(c, t);
    const E = this.elementi(), s = 96, x0 = E[0].x, y0 = E[0].y;
    // l'emblema intero, piccolo, a destra: il modello
    const mx = LW / 2 + 150, my = LH / 2;
    c.fillStyle = '#1a100c'; c.fillRect(mx - 74, my - 74, 148, 148); c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.strokeRect(mx - 74, my - 74, 148, 148);
    c.save(); c.translate(mx - 72, my - 72); c.scale(144 / 288, 144 / 288); this.immagine(c, t); c.restore();
    testo(c, 'IL MODELLO', mx, my + 92, { size: 11, col: '#a8886a', font: 'serif' });
    for (let i = 0; i < 9; i++) {
      const v = this.b[i]; if (!v) continue;
      const e = E[i], a = this.anim[i], k = a && a.t > 0 ? a.t / 0.12 : 0;
      const ex = e.x + (a ? a.dx * k : 0), ey = e.y + (a ? a.dy * k : 0), g = v - 1;
      c.save(); c.beginPath(); c.rect(ex, ey, s - 4, s - 4); c.clip();
      c.translate(ex - (g % 3) * s, ey - ((g / 3) | 0) * s); this.immagine(c, t); c.restore();
      c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 2; c.strokeRect(ex, ey, s - 4, s - 4);
      testo(c, ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'][v - 1], ex + 14, ey + 13, { size: 12, col: 'rgba(255,230,180,.75)' });
    }
    c.strokeStyle = '#8a6a3a'; c.lineWidth = 3; c.strokeRect(x0 - 6, y0 - 6, s * 3 + 8, s * 3 + 8);
    if (this.risolto) bagliore(c, x0 + s * 1.5, y0 + s * 1.5, 220, '255,190,90', 0.3);
    this.disegnaIndicato(c, t); this.disegnaCursore(c);
  }
  immagine(c, t) {
    // l'emblema: una rosa di fuoco con il simbolo al centro, su 288×288
    const g = c.createRadialGradient(144, 144, 10, 144, 144, 150); g.addColorStop(0, '#7a2a10'); g.addColorStop(0.6, '#3a140a'); g.addColorStop(1, '#140806');
    c.fillStyle = g; c.fillRect(0, 0, 288, 288);
    c.strokeStyle = '#c89048'; c.lineWidth = 5; c.beginPath(); c.arc(144, 144, 118, 0, TAU); c.stroke();
    c.lineWidth = 2; c.beginPath(); c.arc(144, 144, 100, 0, TAU); c.stroke();
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c.save(); c.translate(144 + Math.cos(a) * 109, 144 + Math.sin(a) * 109); c.rotate(a); c.fillStyle = '#e8b060'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(0, -9); c.lineTo(6, 0); c.lineTo(0, 9); c.fill(); c.restore(); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; c.strokeStyle = 'rgba(255,170,80,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(144 + Math.cos(a) * 40, 144 + Math.sin(a) * 40); c.quadraticCurveTo(144 + Math.cos(a + 0.4) * 70, 144 + Math.sin(a + 0.4) * 70, 144 + Math.cos(a) * 96, 144 + Math.sin(a) * 96); c.stroke(); }
    simbolo(c, this.emblema, 144, 144, 110, '#ffd890');
  }
}

/* ---------- La bilancia di Pluto ---------- */
class Bilancia extends Enigma {
  constructor(r, liv) {
    super(r, liv);
    const n = 5; const val = new Set(); while (val.size < n) val.add(1 + this.ri(9));
    this.pesi = [...val]; this.su = new Array(n).fill(false);
    const k = 2 + this.ri(2), scelti = this.pesi.slice().sort(() => this.r() - 0.5).slice(0, k);
    this.meta = scelti.reduce((a, b) => a + b, 0);
    this.inclina = 0;
  }
  nome() { return 'La bilancia di Pluto'; }
  spiega() { return `Sul piatto di destra c’è un sacco d’oro da ${this.meta}. Metti sul piatto di sinistra i pesi giusti: i piatti devono stare in pari.`; }
  somma() { return this.pesi.reduce((s, p, i) => s + (this.su[i] ? p : 0), 0); }
  elementi() { const W = 72, gap = 22, x0 = (LW - 5 * W - 4 * gap) / 2; return this.pesi.map((_, i) => ({ x: x0 + i * (W + gap), y: 276, w: W, h: 80 })); }
  attiva(i) { this.su[i] = !this.su[i]; this.indicato = -1; nota(this.su[i] ? 620 : 420, 0.08, 'scatto'); if (this.somma() === this.meta) this.vinto(); }
  aggiorna(dt) { super.aggiorna(dt); const obj = Math.max(-1, Math.min(1, (this.meta - this.somma()) / 8)); this.inclina += (obj - this.inclina) * Math.min(1, dt * 5); }
  soluzione() { const n = this.pesi.length; for (let m = 1; m < 1 << n; m++) { let s = 0; for (let i = 0; i < n; i++) if (m >> i & 1) s += this.pesi[i]; if (s === this.meta) return m; } return 0; }
  aiuto() { const m = this.soluzione(); for (let i = 0; i < this.pesi.length; i++) if (!!(m >> i & 1) !== this.su[i]) { this.indicato = i; this.cur = i; return this.su[i] ? 'Questo peso è di troppo: toglilo.' : 'Questo peso serve: mettilo sul piatto.'; } return ''; }
  disegna(c, t) {
    fondo(c, t, '120,90,20');
    const cx = LW / 2, cy = 88, a = this.inclina * 0.22, L = 190;
    c.fillStyle = '#4a3622'; c.fillRect(cx - 8, cy, 16, 150); c.fillRect(cx - 50, cy + 146, 100, 14);
    c.save(); c.translate(cx, cy); c.rotate(a);
    c.strokeStyle = '#c8a050'; c.lineWidth = 8; c.beginPath(); c.moveTo(-L, 0); c.lineTo(L, 0); c.stroke();
    c.restore();
    const piatto = (sx, peso, testoP) => {
      const px = cx + Math.cos(a) * sx, py = cy + Math.sin(a) * sx;
      c.strokeStyle = '#8a6a3a'; c.lineWidth = 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px - 46, py + 70); c.moveTo(px, py); c.lineTo(px + 46, py + 70); c.stroke();
      c.fillStyle = '#b08840'; c.beginPath(); c.ellipse(px, py + 72, 54, 10, 0, 0, TAU); c.fill();
      peso(px, py + 62); testo(c, testoP, px, py + 100, { size: 15, col: '#f0d8a8' });
    };
    piatto(-L, (x, y) => { let k = 0; this.pesi.forEach((p, i) => { if (!this.su[i]) return; c.fillStyle = '#6a6460'; c.fillRect(x - 40 + k * 20, y - 6 - p, 18, 6 + p); k++; }); }, String(this.somma()));
    piatto(L, (x, y) => { c.fillStyle = '#7a5a2a'; c.beginPath(); c.ellipse(x, y - 8, 26, 20, 0, 0, TAU); c.fill(); c.fillStyle = '#ffd060'; for (let k = 0; k < 4; k++) { c.beginPath(); c.arc(x - 12 + k * 8, y - 26 - (k % 2) * 3, 5, 0, TAU); c.fill(); } }, String(this.meta));
    this.elementi().forEach((e, i) => {
      const p = this.pesi[i];
      c.globalAlpha = this.su[i] ? 0.28 : 1;
      c.fillStyle = '#5a5450'; c.beginPath(); c.moveTo(e.x + 14, e.y + e.h - 8); c.lineTo(e.x + 20, e.y + 24); c.lineTo(e.x + e.w - 20, e.y + 24); c.lineTo(e.x + e.w - 14, e.y + e.h - 8); c.closePath(); c.fill();
      c.fillStyle = '#8a8480'; c.fillRect(e.x + e.w / 2 - 8, e.y + 14, 16, 10);
      testo(c, String(p), e.x + e.w / 2, e.y + 52, { size: 20, col: '#f8e8c8' });
      c.globalAlpha = 1;
    });
    if (this.risolto) bagliore(c, cx, cy + 60, 240, '255,210,90', 0.3);
    this.disegnaIndicato(c, t); this.disegnaCursore(c);
  }
}

const TIPI = { leve: Leve, canali: Canali, sequenza: Sequenza, ruote: Ruote, mosaico: Mosaico, bilancia: Bilancia };
export const NOMI_TIPI = Object.keys(TIPI);
/* altri moduli aggiungono i loro enigmi (engine/enigmaCanti.js) */
export function registraEnigma(nome, classe) { TIPI[nome] = classe; }
export { Enigma, fondo, bagliore, cornice, testo };
export function creaEnigma(tipo, liv, seme, opz = {}) {
  const T = TIPI[tipo] || Leve;
  return new T(rng(seme), Math.max(0, Math.min(1, liv)), opz.emblema, opz);
}
