/* ============================================================
   nemici.js — demoni a terra (duello con parata, stile Prince of
   Persia), ombre fluttuanti e insetti volanti (vespe e mosconi).
   I tipi e gli stili arrivano dalla storia (zona.nemici).
   ============================================================ */
import { clamp, sgn, rnd } from './util.js';
import { POSE, mix, ciclo, insegui } from './figura.js';

export const TIPI_BASE = {
  vespa: { vola: true, hp: 1, vel: 3.4, danno: 5, punti: 60, vista: 6.5, stile: { corpo: '#e0a020', scala: 1 } },
  moscone: { vola: true, hp: 1, vel: 3.0, danno: 5, punti: 50, vista: 6, stile: { corpo: '#3a5a40', scala: 1.15 } },
  diavoletto: { hp: 2, vel: 3.4, danno: 10, punti: 100, vista: 7, para: 0.1, carica: 0.38, stile: { pelle: '#8a2a18', scuro: '#3a0c06', occhi: '#ffd040', scala: 0.78, corna: true, ali: true, coda: true, arma: 'artigli' } },
  demone: { hp: 4, vel: 2.3, danno: 14, punti: 250, vista: 7.5, para: 0.35, carica: 0.48, stile: { pelle: '#6a1c12', scuro: '#2a0805', occhi: '#ffb020', scala: 1.06, corna: true, ali: true, coda: true, arma: 'forcone' } },
  campione: { hp: 7, vel: 2.5, danno: 20, punti: 500, vista: 8, para: 0.5, carica: 0.42, stile: { pelle: '#3a1410', scuro: '#120403', occhi: '#ff4020', scala: 1.25, corna: true, ali: true, coda: true, arma: 'raffio' } },
  ombra: { hp: 3, vel: 1.8, danno: 12, punti: 150, vista: 7, para: 0.2, carica: 0.55, ombra: true, stile: { pelle: 'rgba(150,170,200,.85)', scuro: 'rgba(60,70,100,.9)', occhi: '#b0e0ff', scala: 1, ombra: true, arma: 'artigli' } }
};

export class Nemico {
  constructor(g, e, tipo, def) {
    this.g = g; this.id = e.id; this.tipo = tipo; this.def = def;
    this.x = e.x; this.y = e.y; this.casaX = e.x; this.casaY = e.y - (def.vola ? 1.6 : 0);
    if (def.vola) this.y = this.casaY;
    this.hp = def.hp; this.dir = -1; this.stato = 'ronda'; this.t = rnd(2); this.cool = rnd(0.5, 1.2);
    this.vx = 0; this.vy = 0; this.posa = null; this.fase = rnd(1); this.lampo = 0; this.morto = false; this.alfa = 1; this.tt = rnd(10);
    this.hw = 0.3 * (def.stile.scala || 1);
    if (!def.vola) this.limiti();
  }
  /* fin dove può camminare sulla sua piattaforma (senza cadere né finire nelle trappole) */
  limiti() {
    const L = this.g.liv, cy = Math.round(this.y), cx = Math.floor(this.x);
    const ok = x => L.solido(x, cy) && !L.solido(x, cy - 1) && !L.solido(x, cy - 2) && L.tile(x, cy - 1) !== '^' && L.tile(x, cy - 1) !== '~';
    let a = cx, b = cx; while (a > cx - 14 && ok(a - 1)) a--; while (b < cx + 14 && ok(b + 1)) b++;
    // evita le trappole a tempo
    for (const tr of this.g.trappole || []) { if (Math.abs(tr.cy + 1 - cy) < 1) { if (tr.cx < cx && tr.cx >= a) a = tr.cx + 1; if (tr.cx > cx && tr.cx <= b) b = tr.cx - 1; } }
    this.x0 = a + 0.4; this.x1 = b + 0.6;
  }
  get vivo() { return !this.morto; }

  passo(dt) {
    this.t += dt; this.tt += dt; if (this.lampo > 0) this.lampo -= dt;
    if (this.morto) {
      this.alfa -= dt * 0.7;
      if (this.def.vola) { this.vy += 20 * dt; this.y += this.vy * dt; }
      else if (this.alfa > 0.1 && Math.random() < dt * 22) { const sc = this.def.stile.scala || 1; this.g.part.push({ x: this.x + rnd(-0.4, 0.4) * sc, y: this.y - rnd(0.1, 1.2) * sc, vx: rnd(-0.3, 0.3), vy: rnd(-1.6, -0.5), vita: rnd(0.6, 1.3), max: 1.3, col: this.def.ombra ? '170,210,255' : '255,' + Math.floor(rnd(70, 160)) + ',30', r: rnd(0.02, 0.045), g: -0.3, add: 1 }); }   // il corpo si sfalda in brace
      return;
    }
    const P = this.g.P;
    if (this.def.vola) return this.passoVolo(dt, P);
    const dx = P.x - this.x, dy = P.y - this.y, dist = Math.abs(dx);
    const vede = !P.morto && dist < this.def.vista && Math.abs(dy) < 1.6 && P.stato !== 'risorge';
    const s = this.stato;
    if (this.cool > 0) this.cool -= dt;
    const muovi = v => { const nx = clamp(this.x + v * dt, this.x0, this.x1); this.fase += (nx - this.x) * this.dir * 0.45; this.x = nx; this.vx = v; };
    switch (s) {
      case 'ronda':
        if (vede) { this.stato = 'insegue'; this.t = 0; if (this.tipo !== 'ombra') this.g.sfx('demone'); break; }
        // passeggia piano avanti e indietro
        if (this.t > 2.4) { this.t = 0; this.dir = -this.dir; }
        if (this.t > 1.2) muovi(this.dir * this.def.vel * 0.3); else this.vx = 0;
        if (this.x <= this.x0 + 0.01) this.dir = 1; if (this.x >= this.x1 - 0.01) this.dir = -1;
        break;
      case 'insegue':
        if (!vede && this.t > 1) { this.stato = 'ronda'; this.t = 0; break; }
        this.dir = sgn(dx);
        if (dist > 1.3) muovi(this.dir * this.def.vel);
        else if (dist < 0.85) muovi(-this.dir * this.def.vel * 0.5);
        else { this.vx = 0; if (this.cool <= 0) { this.stato = 'carica'; this.t = 0; } }
        break;
      case 'carica':
        this.vx = 0; this.dir = sgn(dx) || this.dir;
        if (this.t >= this.def.carica) { this.stato = 'colpo'; this.t = 0; this.colpito = false; this.g.sfx('fendente'); }
        break;
      case 'colpo':
        if (this.t < 0.1) muovi(this.dir * 2.5);
        if (!this.colpito && this.t > 0.03) {
          this.colpito = true;
          if (Math.abs(dx) < 1.65 && sgn(dx) === this.dir && Math.abs(dy) < 1.3) {
            const r = P.ferisci(this.def.danno, this.x, 'colpo');
            if (r === 'perfetta') { this.stato = 'stordito'; this.t = 0; this.vx = -this.dir * 3.2; this.g.scintille(this.x + this.dir * 0.6, this.y - 1.2, 22); return; }
            if (r === 'parata') { this.stato = 'barcolla'; this.t = 0; this.vx = -this.dir * 2; this.g.scintille(this.x + this.dir * 0.6, this.y - 1.2); return; }
          }
        }
        if (this.t >= 0.36) { this.stato = 'insegue'; this.t = 0; this.cool = rnd(0.6, 1.3); }
        break;
      case 'stordito': muovi(this.vx); this.vx *= Math.pow(0.02, dt); if (this.t >= 1.3) { this.stato = 'insegue'; this.t = 0; this.cool = 0.3; } break;
      case 'barcolla': muovi(this.vx); this.vx *= Math.pow(0.05, dt); if (this.t >= 0.62) { this.stato = 'insegue'; this.t = 0; this.cool = 0.25; } break;
      case 'para': this.vx = 0; if (this.t >= 0.32) { this.stato = 'insegue'; this.t = 0; this.cool = rnd(0.1, 0.4); } break;
      case 'colpito': muovi(this.vx); this.vx *= Math.pow(0.03, dt); if (this.t >= 0.36) { this.stato = 'insegue'; this.t = 0; this.cool = rnd(0.2, 0.6); } break;
    }
  }
  passoVolo(dt, P) {
    const dx = P.x - this.x, ty = P.y - 1.15, dy = ty - this.y;
    const vede = !P.morto && Math.hypot(dx, dy) < this.def.vista && P.stato !== 'risorge';
    if (this.stato === 'ronda') {
      this.x += Math.cos(this.tt * 1.3) * dt * 1.2; this.y += Math.sin(this.tt * 2.1) * dt * 0.8;
      this.x += (this.casaX - this.x) * dt * 0.5; this.y += (this.casaY - this.y) * dt * 0.5;
      if (vede) { this.stato = 'insegue'; this.t = 0; }
      this.dir = Math.cos(this.tt * 1.3) > 0 ? 1 : -1;
      if (Math.random() < dt * 0.4 && Math.abs(dx) < 10) this.g.sfx('vespa');
    } else if (this.stato === 'insegue') {
      const d = Math.hypot(dx, dy) || 1;
      this.vx += (dx / d * this.def.vel - this.vx) * dt * 3; this.vy += (dy / d * this.def.vel + Math.sin(this.tt * 7) * 2 - this.vy) * dt * 3;
      this.x += this.vx * dt; this.y += this.vy * dt; this.dir = sgn(this.vx);
      if (d < 0.45) { const r = P.ferisci(this.def.danno, this.x, 'colpo'); this.stato = 'ritira'; this.t = 0; if (r === 'parata' || r === 'perfetta') { this.lampo = 0.2; this.vx = sgn(this.x - P.x) * (r === 'perfetta' ? 9 : 5); this.vy = -3; } }
      if (!vede && this.t > 1.5) { this.stato = 'ritira'; this.t = 0; }
      if (Math.random() < dt * 1.5) this.g.sfx('vespa');
    } else if (this.stato === 'ritira') {
      this.vx += (sgn(this.x - P.x) * 2.5 - this.vx) * dt * 3; this.vy += (-2.5 - this.vy) * dt * 3;
      this.x += this.vx * dt; this.y += this.vy * dt;
      if (this.t > 1.1) { this.stato = 'insegue'; this.t = 0; }
    }
    // niente dentro la roccia
    const L = this.g.liv;
    if (L.solido(Math.floor(this.x), Math.floor(this.y))) { this.x -= this.vx * dt * 2; this.y -= this.vy * dt * 2; this.vx = -this.vx * 0.5; this.vy = -this.vy * 0.5; }
  }
  /* il fendente di Dante: restituisce 'parato' | 'colpito' | 'ucciso' | null */
  subisci(hx, hy, dir, forza = 1) {
    if (this.morto) return null;
    const cy = this.def.vola ? this.y : this.y - 0.9;
    if (Math.abs(hx - this.x) > 0.85 + this.hw * 0.6 || Math.abs(hy - cy) > (this.def.vola ? 0.9 : 1.1)) return null;
    if (!this.def.vola && ['insegue', 'ronda'].includes(this.stato) && sgn(this.g.P.x - this.x) === this.dir && Math.random() < (this.def.para || 0)) {
      this.stato = 'para'; this.t = 0; return 'parato';
    }
    this.hp -= forza + (this.stato === 'stordito' ? 1 : 0); this.lampo = 0.18;     // da stordito il colpo vale di più
    if (this.hp <= 0) { this.morto = true; this.stato = 'morto'; this.t = 0; this.vy = -2; return 'ucciso'; }
    if (!this.def.vola) { this.stato = 'colpito'; this.t = 0; this.vx = dir * 3.2; } else { this.stato = 'ritira'; this.t = 0; }
    return 'colpito';
  }
  aggiornaPosa(dt) {
    if (this.def.vola) return null;
    let obj, k = Math.min(1, dt * 14);
    const G = { ...POSE.guardiaDemone, sp: this.def.stile.arma === 'artigli' ? 70 : 60 };
    switch (this.stato) {
      case 'ronda': obj = Math.abs(this.vx) > 0.1 ? ciclo(POSE.passo, this.fase) : mix(POSE.fermo, POSE.fermo2, (Math.sin(this.tt * 1.5) + 1) / 2); obj = { ...obj, sp: 30, tor: (obj.tor || 0) + 8 }; break;
      case 'insegue': obj = Math.abs(this.vx) > 0.1 ? { ...ciclo(POSE.passo, this.fase), sp: 60, bA: 60, aA: 80, tor: 12 } : { ...G, h: G.h + Math.sin(this.tt * 3) * 0.015 }; break;
      case 'carica': obj = { ...POSE.caricaColpo, sp: 200 }; k = Math.min(1, dt * 10); break;
      case 'colpo': obj = { ...POSE.fendente, sp: 98 }; k = Math.min(1, dt * 40); break;
      case 'barcolla': obj = { ...POSE.colpito, sp: 140, tor: -24 }; break;
      case 'stordito': obj = { ...POSE.stordito, tes: POSE.stordito.tes + Math.sin(this.tt * 7) * 10, tor: POSE.stordito.tor + Math.sin(this.tt * 3.5) * 6 }; k = Math.min(1, dt * 10); break;
      case 'para': obj = { ...POSE.parataDemone, sp: 175 }; k = Math.min(1, dt * 40); break;
      case 'colpito': obj = { ...POSE.colpito, sp: 120 }; k = Math.min(1, dt * 30); break;
      case 'morto': obj = POSE.morto; k = Math.min(1, dt * 8); break;
      default: obj = G;
    }
    this.posa = insegui(this.posa, obj, k);
    return this.posa;
  }
}
