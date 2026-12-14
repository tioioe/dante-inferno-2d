/* ============================================================
   compagno.js — la guida che cammina con il giocatore (Virgilio).
   Non si controlla: ripercorre la scia esatta di Dante con un
   piccolo ritardo, così fa gli stessi salti, si appende agli stessi
   bordi e scende per le stesse radici senza mai restare bloccato.
   Quando Dante si ferma, la guida lo raggiunge e aspetta a terra.
   È un'ombra: i nemici non la toccano e non combatte.
   Parla con un fumetto sopra la testa (vedi main.js → dici()).
   ============================================================ */
import { Giocatore } from './giocatore.js';
import { POSE } from './figura.js';
import { clamp } from './util.js';

const DIST = 1.9;                 // distanza lungo la scia a cui la guida sta dietro
const VMAX = 7.2;                 // velocità massima con cui recupera
const A_TERRA = new Set(['fermo', 'corsa', 'atterra', 'accovacciato', 'slancio']);
const SPADA = new Set(['sguaina', 'rinfodera', 'guardia', 'passoSpada', 'carica', 'fendente', 'rovescio', 'caricaAffondo', 'affondoD', 'colpoAlto', 'riposta', 'parata', 'colpito', 'raccoglie', 'beve', 'morto', 'risorge']);

export class Compagno {
  constructor(mondo) {
    this.M = mondo;
    this.scia = [];               // { x, y, s, stato, dir, vy, anim, t }
    this.S = 0;                   // lunghezza totale percorsa da Dante
    this.s = 0;                   // punto della scia in cui si trova la guida
    this.x = 0; this.y = 0; this.dir = 1; this.vx = 0; this.vy = 0;
    this.stato = 'fermo'; this.fase = 0; this.t = 0; this.anim = null;
    this.posa = null; this.spada = false; this.posaRisorgi = null;
    this.alfa = 0; this.fermo = 0;
    this.aspetta = null;          // { s }: il punto della scia dove Dante gli ha detto di aspettare
    this.riparti();
  }
  /* la guida ricompare accanto a Dante (inizio zona, dopo una caduta) */
  riparti() {
    const P = this.M.P;
    this.scia.length = 0; this.S = 0; this.s = 0; this.aspetta = null;
    const L = this.M.liv;
    // un posto a terra dietro di lui, se c'è
    let x = P.x;
    for (const dx of [-1.6, -1.2, -0.8, 1.2, 0]) { const cx = Math.floor(P.x + dx * P.dir); if (!L.solido(cx, Math.floor(P.y - 0.5)) && !L.solido(cx, Math.floor(P.y - 1.5)) && L.solido(cx, Math.floor(P.y + 0.05))) { x = P.x + dx * P.dir; break; } }
    // e sempre coi piedi a terra, anche se Dante in quel momento è in aria
    let y = P.y, cy = Math.floor(P.y - 0.01) + 1; while (cy < L.h && cy - P.y < 8 && !L.solido(Math.floor(x), cy)) cy++;
    if (L.solido(Math.floor(x), cy)) y = cy;
    this.x = x; this.y = y; this.dir = P.dir; this.stato = 'fermo'; this.posa = null; this.alfa = 0;
    this.scia.push({ x: this.x, y: this.y, s: 0, stato: 'fermo', dir: P.dir, vy: 0, anim: null, t: 0 });
    this.aggiungi(P, true);
    this.s = 0;
  }
  aggiungi(P, forza = false) {
    const u = this.scia[this.scia.length - 1];
    const d = Math.hypot(P.x - u.x, P.y - u.y);
    let stato = P.stato; if (SPADA.has(stato)) stato = Math.abs(P.vx) > 0.3 ? 'corsa' : 'fermo';
    if (d < 0.04 && stato === u.stato) return;
    if (d > 6 && !forza) { this.riparti(); return; }  // Dante è stato spostato (ripresa, nuova zona)
    this.S += d;
    this.scia.push({ x: P.x, y: P.y, s: this.S, stato, dir: P.dir, vy: P.vy, anim: P.anim && typeof P.anim === 'string' ? P.anim : null, t: P.t });
  }
  passo(dt) {
    const P = this.M.P;
    this.alfa = Math.min(1, this.alfa + dt * 2.5);
    if (!P.morto && P.stato !== 'risorge') this.aggiungi(P);
    // dove deve stare: DIST dietro Dante lungo la scia, ma mai sospeso se Dante è fermo
    let meta = Math.max(0, this.S - DIST);
    const dantefermo = A_TERRA.has(P.stato) && Math.abs(P.vx) < 0.2;
    if (this.aspetta) meta = this.aspetta.s;          // «aspetta qui»: va fin lì e resta (sulle pedane)
    else if (dantefermo) {
      const sc = this.scia, i0 = this.indice(meta);
      if (!A_TERRA.has(sc[i0].stato)) {
        // non si aspetta sospesi: indietro fino a terra (se è vicina), altrimenti avanti fino a terra
        let i = i0; while (i > 0 && !A_TERRA.has(sc[i].stato) && meta - sc[i].s < 6) i--;
        if (A_TERRA.has(sc[i].stato) && meta - sc[i].s < 6 && sc[i].s >= this.s - 0.01) meta = sc[i].s;
        else { let j = i0; while (j < sc.length - 1 && !A_TERRA.has(sc[j].stato)) j++; meta = sc[j].s; }
      }
    }
    const prima = this.s;
    if (meta > this.s) {
      const ritardo = meta - this.s;
      const v = ritardo > 14 ? VMAX * 3 : ritardo > 4 ? VMAX * 1.4 : VMAX;
      this.s = Math.min(meta, this.s + v * dt);
    }
    // posizione e stato dal punto della scia
    const i = this.indice(this.s), a = this.scia[i], b = this.scia[Math.min(i + 1, this.scia.length - 1)];
    const k = b.s > a.s ? clamp((this.s - a.s) / (b.s - a.s), 0, 1) : 0;
    const nx = a.x + (b.x - a.x) * k, ny = a.y + (b.y - a.y) * k;
    this.vx = dt > 0 ? (nx - this.x) / dt : 0; this.vy = a.vy;
    this.x = nx; this.y = ny;
    const muove = this.s - prima > 1e-4;
    this.fermo = muove ? 0 : this.fermo + dt;
    let st = a.stato;
    if (!muove && A_TERRA.has(st)) st = 'fermo';
    if (st !== this.stato) { this.stato = st; this.t = a.stato === st ? a.t : 0; } else this.t += dt;
    this.anim = a.anim;
    if (st === 'corsa' && Math.abs(this.vx) > 0.1) this.dir = Math.sign(this.vx);
    else if (st === 'fermo') { if (this.fermo > 0.3 && Math.abs(P.x - this.x) > 0.3) this.dir = Math.sign(P.x - this.x); }
    else this.dir = a.dir;
    if (muove) this.fase += Math.abs(this.s - prima) * (st === 'parete' ? 0.7 : 0.36);
    // la scia vecchia non serve più
    if (i > 40) { this.scia.splice(0, i - 2); }
  }
  /* Dante è tornato di colpo all'ultimo punto sicuro (un salto sbagliato): la scia si taglia lì,
     così Virgilio non rifà il salto finito male. Se stava aspettando su una pedana, resta lì. */
  torna(x, y) {
    const sc = this.scia;
    for (let i = sc.length - 1; i >= 0; i--) {
      if (Math.abs(sc[i].x - x) < 0.8 && Math.abs(sc[i].y - y) < 0.3 && A_TERRA.has(sc[i].stato)) {
        sc.length = i + 1; this.S = sc[i].s;
        if (this.aspetta) { if (this.aspetta.s > this.S) this.aspetta.s = this.S; return; }
        if (this.s > this.S - 0.5) { this.s = Math.max(sc[0].s, this.S - DIST); this.alfa = 0; }   // era già nel salto: ricompare dietro
        return;
      }
    }
    if (!this.aspetta) this.riparti();
  }
  /* il comando di Dante (tasto G): «aspetta qui» nel punto dove sta lui, oppure «seguimi» */
  comanda() {
    const P = this.M.P;
    if (this.aspetta) {
      this.aspetta = null;
      // se è rimasto lontano (o di là da una grata chiusa) svanisce e ricompare accanto a Dante
      if (this.S - this.s > 7 || this.M.liv.urtaRett(Math.min(this.x, P.x), Math.min(this.y, P.y) - 1.2, Math.max(this.x, P.x), Math.max(this.y, P.y) - 0.4)) this.riparti();
      return 'segue';
    }
    if (!P.aTerra) return 'aria';
    this.aggiungi(P); this.aspetta = { s: this.S };
    return 'aspetta';
  }
  indice(s) {
    const sc = this.scia; let lo = 0, hi = sc.length - 1;
    while (lo < hi) { const m = (lo + hi + 1) >> 1; if (sc[m].s <= s) lo = m; else hi = m - 1; }
    return lo;
  }
  /* la posa si calcola con le stesse regole di Dante, senza spada */
  aggiornaPosa(dt, tempo) {
    const finto = this;
    if (finto.stato === 'corsa') finto.vx = Math.sign(finto.vx || 1) * Math.min(Math.abs(finto.vx), 5.4);
    const p = Giocatore.prototype.aggiornaPosa.call(finto, dt, tempo);
    if (p && p.sp != null) p.sp = null;
    return p || POSE.fermo;
  }
}
