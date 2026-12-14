/* ============================================================
   boss.js — i guardiani dei cerchi (Minosse, Cerbero, Pluto…)
   combattuti in un'arena che si chiude, alla maniera dei giochi
   d'azione moderni: titolo d'ingresso, barra della vita, attacchi
   annunciati da un bagliore, due fasi, momenti di stordimento.
   - fendente: si para (↑ con la spada) → il boss barcolla
   - affondo: carica attraverso l'arena; parato → stordito
   - balzo: salta su Dante e schiaccia il suolo; le onde di fuoco
     si parano o si tagliano con la spada (o si saltano)
   - raffica: globi che si respingono parando o si tagliano
   La storia dà i dati in zona.tipi[tipo].boss.
   ============================================================ */
import { Nemico } from './nemici.js';
import { POSE, mix, insegui, ciclo, giunti, stella } from './figura.js';
import { clamp, sgn, rnd } from './util.js';

const G2 = 34;                              // gravità del balzo
const scegli = l => l[Math.floor(Math.random() * l.length)];

export class Boss extends Nemico {
  constructor(g, e, tipo, def) {
    super(g, e, tipo, def);
    this.b = def.boss; this.hpMax = def.hp; this.stato = 'dorme'; this.dir = -1;
    this.sc = def.stile.scala || 1;
    this.colpi = []; this.onde = []; this.sassi = [];
    this.fase2 = false; this.poise = 0; this.poiseT = 0; this.arena = null;
    this.attiva = false; this.vinto = false; this.chiusa = 0; this.ultimi = []; this.combo = 0;
    this.yTerra = this.y; this.vy = 0; this.aura = 0; this.hpVisto = def.hp;
    // luce del boss (occhi e aura) e delle mura di fuoco
    const me = this;
    g.luci.push({ get x() { return me.x; }, get y() { return me.y - 1.6 * me.sc; }, r: 6.5, col: me.b.aura || '255,80,40', f: () => me.morto ? 0 : 0.45 + me.aura * 0.45 });
    g.luci.push({ get x() { return me.arena ? me.arena.x0 : -99; }, get y() { return me.arena ? me.arena.y - 2 : -99; }, r: 4.5, col: '255,110,40', f: () => me.chiusa * 0.9 });
    g.luci.push({ get x() { return me.arena ? me.arena.x1 : -99; }, get y() { return me.arena ? me.arena.y - 2 : -99; }, r: 4.5, col: '255,110,40', f: () => me.chiusa * 0.9 });
  }

  /* l'arena: il pavimento del boss, stretta a ±12 blocchi e senza altri demoni dentro */
  preparaArena() {
    const L = this.g.liv;
    let a = this.x0 - 0.4, b = this.x1 + 0.4;
    a = Math.max(a, this.casaX - 12); b = Math.min(b, this.casaX + 12);
    for (const n of this.g.nemici) {
      if (n === this || n.def.vola || Math.abs(n.y - this.y) > 0.6 || n.x < a - 1 || n.x > b + 1) continue;
      if (n.x < this.casaX) a = Math.max(a, n.x + 1.4); else b = Math.min(b, n.x - 1.4);
    }
    for (const n of this.g.nemici) {
      if (n === this || n.def.vola || Math.abs(n.y - this.y) > 0.6) continue;
      if (n.x < this.casaX) n.x1 = Math.min(n.x1, a - 0.6); else n.x0 = Math.max(n.x0, b + 0.6);
    }
    let alto = 0; const cx = Math.floor(this.casaX); while (alto < 14 && !L.solido(cx, Math.round(this.y) - 1 - alto)) alto++;
    this.arena = { x0: a, x1: b, y: this.y, alto };
    this.x0 = a + this.hw + 0.1; this.x1 = b - this.hw - 0.1;
  }

  avvia() {
    if (this.attiva) return;
    this.attiva = true; this.vai('ruggito'); this.dir = sgn(this.g.P.x - this.x) || this.dir;
    this.g.boss = this;
    this.g.sfx('ruggito'); this.g.scossa = Math.max(this.g.scossa, 0.5);
    this.g.cb.boss && this.g.cb.boss('inizio', this);
  }
  vai(s, cool) { this.stato = s; this.t = 0; if (cool != null) this.cool = cool; }
  /* Dante muore: tutto torna come prima, il boss si riaddormenta */
  ripristina() {
    if (this.vinto) return;
    this.hp = this.hpMax; this.hpVisto = this.hpMax; this.fase2 = false; this.poise = 0; this.attiva = false; this.indebolito = false;
    this.x = this.casaX; this.y = this.yTerra; this.vx = this.vy = 0; this.vai('dorme'); this.dir = -1;
    this.colpi.length = this.onde.length = this.sassi.length = 0;
    if (this.g.boss === this) { this.g.boss = null; this.g.cb.boss && this.g.cb.boss('fine', this); }
  }
  get vel() { return this.def.vel * (this.fase2 ? 1.25 : 1); }
  get vulnerabile() { return ['barcolla', 'stordito'].includes(this.stato); }

  passo(dt) {
    if (!this.arena) this.preparaArena();
    this.t += dt; this.tt += dt; if (this.lampo > 0) this.lampo -= dt;
    this.chiusa = clamp(this.chiusa + ((this.attiva && !this.vinto) ? dt * 1.8 : -dt * 1.4), 0, 1);
    this.aura += ((this.attiva && !this.vinto ? (this.fase2 ? 1 : 0.55) : 0.15) - this.aura) * Math.min(1, dt * 3);
    this.hpVisto += (this.hp - this.hpVisto) * Math.min(1, dt * 2.5);
    if (this.poiseT > 0) { this.poiseT -= dt; if (this.poiseT <= 0) this.poise = 0; }
    this.passoColpi(dt);
    if (this.morto) { this.alfa -= dt * 0.6; return; }
    const P = this.g.P, A = this.arena, dx = P.x - this.x, dist = Math.abs(dx);
    const muovi = v => { const nx = clamp(this.x + v * dt, this.x0, this.x1); this.fase += (nx - this.x) * this.dir * 0.4 / this.sc; this.x = nx; this.vx = v; };
    if (this.cool > 0) this.cool -= dt;
    const k = this.fase2 ? 0.78 : 1;            // in seconda fase tutto è più rapido
    switch (this.stato) {
      case 'dorme': {
        this.vx = 0;
        if (this.t > 3) { this.t = 0; this.dir = -this.dir; }
        const dentro = !P.morto && P.stato !== 'risorge' && P.aTerra && Math.abs(P.y - A.y) < 0.35 && P.x > A.x0 + 1.2 && P.x < A.x1 - 1.2;
        if (dentro) this.avvia();
        break;
      }
      case 'ruggito':
        this.vx = 0;
        if (this.t > 0.3 && this.t - dt <= 0.3) { this.g.effetto({ tipo: 'anello', x: this.x, y: this.y - 1.7 * this.sc, vita: 0.6, max: 0.6, r0: 0.4, r1: 5, col: this.b.aura || '255,90,40' }); }
        if (this.t >= 1.6) this.vai('pensa', 0.5);
        break;
      case 'fase':
        this.vx = 0;
        if (this.t > 0.25 && this.t - dt <= 0.25) { this.g.sfx('ruggito'); this.g.scossa = Math.max(this.g.scossa, 0.6); this.g.effetto({ tipo: 'anello', x: this.x, y: this.y - 1.6 * this.sc, vita: 0.7, max: 0.7, r0: 0.4, r1: 6, col: '255,60,20' }); this.g.effetto({ tipo: 'lampo', x: this.x, y: this.y - 1.6 * this.sc, vita: 0.25, max: 0.25, r: 4, col: '255,120,60' }); }
        if (this.t >= 1.3) this.vai('pensa', 0.2);
        break;
      case 'pensa': {
        this.dir = sgn(dx) || this.dir;
        const vicino = 1.35 + this.sc * 0.4;
        if (dist > 3.2) muovi(this.dir * this.vel * 0.8);
        else if (dist < vicino) muovi(-this.dir * this.vel * 0.45);
        else this.vx = 0;
        if (this.cool <= 0 && !P.morto && P.stato !== 'risorge') this.scegliAttacco(dist);
        break;
      }
      case 'carica':
        this.vx = 0; this.dir = sgn(dx) || this.dir;
        if (this.t >= this.def.carica * k * (this.combo ? 0.55 : 1)) { this.vai('colpo'); this.colpito = false; this.g.sfx('fendente'); }
        break;
      case 'colpo': {
        if (this.t < 0.12) muovi(this.dir * 3.2);
        const portata = 1.5 + this.sc * 0.42;
        if (!this.colpito && this.t > 0.04) {
          this.colpito = true;
          if (Math.abs(dx) < portata && sgn(dx) === this.dir && Math.abs(P.y - this.y) < 1.6) {
            const r = P.ferisci(this.def.danno, this.x, 'colpo');
            if (r === 'perfetta') { this.vai('stordito'); this.vx = 0; this.combo = 0; this.g.scintille(this.x + this.dir * 0.9 * this.sc, this.y - 1.3 * this.sc, 30); this.g.sfx('demone'); return; }   // parata perfetta: il guardiano resta stordito
            if (r === 'parata') { this.vai('barcolla'); this.vx = -this.dir * 2.4; this.combo = 0; this.g.scintille(this.x + this.dir * 0.9 * this.sc, this.y - 1.3 * this.sc, 20); return; }
          }
        }
        if (this.t >= 0.4) {
          if (this.fase2 && this.combo < 1) { this.combo++; this.vai('carica'); }
          else { this.combo = 0; this.vai('pensa', rnd(0.5, 1.0) * k); }
        }
        break;
      }
      case 'preAffondo':
        this.vx = 0; this.dir = sgn(dx) || this.dir;
        if (this.t >= 0.62 * k) { this.vai('affondo'); this.colpito = false; this.g.sfx('affondo'); }
        break;
      case 'affondo': {
        const v = this.dir * (this.b.velAffondo || 11) * (this.fase2 ? 1.12 : 1);
        const prima = this.x; muovi(v);
        if (Math.random() < dt * 30) this.g.polvere(this.x - this.dir * 0.4, this.y, 1);
        if (!this.colpito && !P.morto && Math.abs(P.x - this.x) < this.hw + 0.55 && Math.abs(P.y - this.y) < 1.6) {
          this.colpito = true;
          const r = P.ferisci(this.def.danno, this.x, 'colpo');
          if (r === 'parata' || r === 'perfetta') { this.vai('stordito'); this.g.scintille(this.x + this.dir * 0.7, this.y - 1.3 * this.sc, 30); this.g.scossa = Math.max(this.g.scossa, 0.35); this.g.fermo = Math.max(this.g.fermo, 0.14); this.g.sfx('colpo'); return; }
          if (r === 'ferito' || r === 'morto') P.vx = this.dir * 5;
        }
        if (this.x === prima || this.t > 0.85 || (sgn(P.x - this.x) !== this.dir && Math.abs(P.x - this.x) > 2.5)) {
          if (this.x === prima) { this.g.scossa = Math.max(this.g.scossa, 0.3); this.g.detriti(this.x + this.dir * 0.6, this.y - 1, 8); this.g.sfx('crollo'); }
          this.vai('frena');
        }
        break;
      }
      case 'frena': muovi(this.vx * (1 - Math.min(1, dt * 6))); if (this.t >= 0.45) this.vai('pensa', rnd(0.5, 0.9) * k); break;
      case 'preBalzo':
        this.vx = 0; this.dir = sgn(dx) || this.dir;
        if (this.t >= 0.45 * k) {
          const T = this.tempoBalzo(), tx = clamp(P.x, this.x0, this.x1);
          this.vx = (tx - this.x) / T; this.vy = -G2 * T / 2; this.vai('balzo'); this.g.sfx('salto'); this.g.polvere(this.x, this.y, 8);
        }
        break;
      case 'balzo': {
        this.vy += G2 * dt; const nx = clamp(this.x + this.vx * dt, this.x0, this.x1); this.x = nx; this.y += this.vy * dt;
        if (this.vy > 0 && this.y >= this.yTerra) { this.y = this.yTerra; this.vy = 0; this.vai('schianto'); this.schianto(); }
        break;
      }
      case 'schianto': this.vx = 0; if (this.t >= 0.55 * k) this.vai('pensa', rnd(0.3, 0.7) * k); break;
      case 'preRaffica':
        this.vx = 0; this.dir = sgn(dx) || this.dir;
        if (this.t >= 0.6 * k) { this.vai('raffica'); this.lanciati = 0; }
        break;
      case 'raffica': {
        const n = this.fase2 ? 5 : 3;
        if (this.lanciati < n && this.t >= this.lanciati * 0.16) { this.lancia(this.lanciati, n); this.lanciati++; }
        if (this.t >= n * 0.16 + 0.45) this.vai('pensa', rnd(0.6, 1.0) * k);
        break;
      }
      case 'barcolla': muovi(this.vx); this.vx *= Math.pow(0.04, dt); if (this.t >= 0.85) this.vai('pensa', 0.15); break;
      case 'stordito': this.vx = 0; if (this.t >= 1.7) this.vai('pensa', 0.3); break;
      case 'para': this.vx = 0; if (this.t >= 0.3) { this.vai('carica'); this.t = this.def.carica * 0.45; } break;   // contrattacco
      case 'morente': {
        this.vx = 0;
        if (Math.random() < dt * 40) this.g.part.push({ x: this.x + rnd(-0.5, 0.5) * this.sc, y: this.y - rnd(0.2, 2.4) * this.sc, vx: rnd(-0.6, 0.6), vy: rnd(-3, -1), vita: rnd(0.8, 1.6), max: 1.6, col: '255,' + Math.floor(rnd(80, 170)) + ',40', r: rnd(0.03, 0.07), g: -0.4, add: 1 });
        if (this.t > 0.6 && Math.floor(this.t * 6) !== Math.floor((this.t - dt) * 6)) { this.lampo = 0.06; this.g.sfx('colpo'); }
        if (this.t >= 2.4) {
          this.morto = true; this.stato = 'morto';
          for (let i = 0; i < 70; i++) this.g.part.push({ x: this.x + rnd(-0.6, 0.6) * this.sc, y: this.y - rnd(0, 2.6) * this.sc, vx: rnd(-3, 3), vy: rnd(-6, -1), vita: rnd(0.8, 2), max: 2, col: '255,' + Math.floor(rnd(90, 200)) + ',50', r: rnd(0.03, 0.08), g: 1, add: 1 });
          this.g.effetto({ tipo: 'anello', x: this.x, y: this.y - 1.4 * this.sc, vita: 0.8, max: 0.8, r0: 0.3, r1: 7, col: '255,200,120' });
          this.g.effetto({ tipo: 'lampo', x: this.x, y: this.y - 1.4 * this.sc, vita: 0.5, max: 0.5, r: 6, col: '255,220,160' });
          this.g.scossa = Math.max(this.g.scossa, 0.7); this.g.sfx('crollo'); this.g.sfx('vittoria');
          if (this.g.boss === this) this.g.boss = null;
          this.g.cb.boss && this.g.cb.boss('vinto', this);
        }
        break;
      }
    }
  }
  tempoBalzo() { const h = clamp((this.arena.alto - 2.9 * this.sc) * 0.9, 0.8, 2.6 + (this.b.ali ? 0.6 : 0)); return Math.sqrt(8 * h / G2); }

  scegliAttacco(dist) {
    const at = this.b.attacchi || ['fendente'];
    const ok = a => at.includes(a) && !(this.ultimi.length >= 2 && this.ultimi[0] === a && this.ultimi[1] === a);
    const pesi = [];
    const vicino = dist < 1.6 + this.sc * 0.55;
    if (ok('fendente') && vicino) pesi.push(['fendente', 5]);
    if (ok('affondo') && dist > 2.4) pesi.push(['affondo', 3]);
    if (ok('balzo') && this.arena.alto >= 4.5) pesi.push(['balzo', vicino ? 1.5 : 2.5]);
    if (ok('raffica') && dist > 2) pesi.push(['raffica', this.fase2 ? 3 : 2.2]);
    if (!pesi.length) { if (vicino && at.includes('fendente')) pesi.push(['fendente', 1]); else { this.cool = 0.25; return; } }
    let s = pesi.reduce((a, b) => a + b[1], 0) * Math.random(), scelto = pesi[0][0];
    for (const [a, w] of pesi) { s -= w; if (s <= 0) { scelto = a; break; } }
    this.ultimi.unshift(scelto); this.ultimi.length = Math.min(this.ultimi.length, 3);
    this.vai({ fendente: 'carica', affondo: 'preAffondo', balzo: 'preBalzo', raffica: 'preRaffica' }[scelto]);
    if (scelto !== 'fendente') this.g.sfx('demone');
  }

  /* l'atterraggio del balzo: colpo diretto e due onde di fuoco lungo il suolo */
  schianto() {
    const P = this.g.P, g = this.g;
    g.sfx('atterraPesante'); g.sfx('onda'); g.scossa = Math.max(g.scossa, 0.55); g.polvere(this.x, this.y, 16); g.detriti(this.x, this.y - 0.2, 10);
    g.effetto({ tipo: 'anello', x: this.x, y: this.y - 0.1, vita: 0.4, max: 0.4, r0: 0.3, r1: 2.6, col: '255,150,60', piatto: 1 });
    if (!P.morto && Math.abs(P.x - this.x) < 1.1 + this.sc * 0.35 && Math.abs(P.y - this.y) < 1.4) P.ferisci(this.def.danno, this.x, 'urto');
    const v = this.fase2 ? 8.5 : 7;
    for (const d of [-1, 1]) this.onde.push({ x: this.x + d * 0.6 * this.sc, d, v, vita: 4, h: 0.75 });
    // seconda fase: dal soffitto cadono massi (annunciati dalla polvere)
    if (this.fase2) for (let i = 0; i < 3; i++) {
      const x = clamp(P.x + (i - 1) * rnd(1.6, 2.4), this.arena.x0 + 0.6, this.arena.x1 - 0.6);
      this.sassi.push({ x, y: this.arena.y - this.arena.alto - 0.2, vy: 0, attesa: 0.55 + i * 0.18, r: 0.32 });
    }
  }
  /* un globo (fuoco, fango, monete, pece…) lanciato ad arco verso Dante */
  lancia(i, n) {
    const P = this.g.P, j = giunti(this.posa || POSE.lancio), sc = this.sc;
    const hx = this.x + (j.manoA[0] * this.dir) * sc, hy = this.y + j.manoA[1] * sc;
    const T = 0.8 + i * 0.06, tx = P.x + (i - (n - 1) / 2) * 0.9 + rnd(-0.3, 0.3), ty = P.y - 0.9, gg = 9;
    this.colpi.push({ x: hx, y: hy, vx: (tx - hx) / T, vy: (ty - hy) / T - 0.5 * gg * T, g: gg, r: 0.17, vita: 3.2, rifl: false, scia: [] });
    this.g.sfx('globo');
  }

  /* globi, onde e massi */
  passoColpi(dt) {
    const P = this.g.P, L = this.g.liv, g = this.g;
    const col = this.b.colpo || '255,140,40';
    for (let i = this.colpi.length - 1; i >= 0; i--) {
      const c = this.colpi[i]; c.vita -= dt; c.vy += c.g * dt;
      if (c.mira) { const tx = this.x - c.x, ty = this.y - 1.2 * this.sc - c.y, d = Math.hypot(tx, ty) || 1, v = 13; c.vx += (tx / d * v - c.vx) * Math.min(1, dt * 6); c.vy += (ty / d * v - c.vy) * Math.min(1, dt * 6); }   // respinto alla perfezione: torna dritto al guardiano
      c.x += c.vx * dt; c.y += c.vy * dt;
      c.scia.unshift([c.x, c.y]); if (c.scia.length > 8) c.scia.pop();
      let via = c.vita <= 0 || L.solido(Math.floor(c.x), Math.floor(c.y));
      if (!via && !c.rifl && !P.morto && Math.hypot(P.x - c.x, P.y - 1.0 - c.y) < 0.45 + c.r) {
        const r = P.ferisci(Math.round(this.def.danno * 0.5), c.x, 'colpo');
        if (r === 'parata' || r === 'perfetta') { c.rifl = true; c.mira = r === 'perfetta'; c.vx = -c.vx * (c.mira ? 1.8 : 1.35); c.vy = -Math.abs(c.vy) * 0.25 - 2.5; c.g = c.mira ? 0 : 4; c.vita = Math.max(c.vita, 2); g.scintille(c.x, c.y, 12); }
        else if (r !== 'no') via = true;
      }
      if (!via && c.rifl && !this.morto && this.stato !== 'morente' && Math.abs(c.x - this.x) < this.hw + 0.4 && c.y > this.y - 2.6 * this.sc && c.y < this.y) {
        via = true; this.ferito(1, sgn(c.vx));
      }
      if (via) { for (let k = 0; k < 10; k++) g.part.push({ x: c.x, y: c.y, vx: rnd(-2.5, 2.5), vy: rnd(-3, 1), vita: rnd(0.2, 0.5), max: 0.5, col, r: rnd(0.03, 0.06), g: 8, add: 1 }); this.colpi.splice(i, 1); }
    }
    const A = this.arena;
    for (let i = this.onde.length - 1; i >= 0; i--) {
      const o = this.onde[i]; o.vita -= dt; o.x += o.d * o.v * dt;
      if (Math.random() < dt * 40) g.part.push({ x: o.x + rnd(-0.2, 0.2), y: A.y - rnd(0, 0.5), vx: o.d * rnd(0, 1), vy: rnd(-3, -1), vita: rnd(0.2, 0.45), max: 0.45, col: '255,' + Math.floor(rnd(90, 180)) + ',40', r: rnd(0.04, 0.09), g: 0, add: 1 });
      let via = o.vita <= 0 || o.x < A.x0 + 0.1 || o.x > A.x1 - 0.1;
      if (!via && !P.morto && Math.abs(o.x - P.x) < 0.38 && P.y > A.y - o.h && Math.abs(P.y - A.y) < 1) {
        const r = P.ferisci(Math.round(this.def.danno * 0.55), o.x, 'colpo');
        if (r === 'parata' || r === 'perfetta') { via = true; g.scintille(o.x, A.y - 0.5, 16); }
      }
      if (via) this.onde.splice(i, 1);
    }
    for (let i = this.sassi.length - 1; i >= 0; i--) {
      const s = this.sassi[i];
      if (s.attesa > 0) { s.attesa -= dt; if (Math.random() < dt * 25) g.part.push({ x: s.x + rnd(-0.3, 0.3), y: s.y + 0.2, vx: rnd(-0.2, 0.2), vy: rnd(0.5, 2), vita: 0.5, max: 0.5, col: '150,120,100', r: rnd(0.02, 0.04), g: 6 }); continue; }
      s.vy += 30 * dt; s.y += s.vy * dt;
      if (!P.morto && Math.abs(P.x - s.x) < s.r + P.hw * 0.7 && s.y > P.y - P.hh && s.y - s.r < P.y) { P.ferisci(Math.round(this.def.danno * 0.5), s.x, 'pietra'); g.detriti(s.x, s.y, 8); this.sassi.splice(i, 1); continue; }
      if (s.y >= A.y - s.r) { g.detriti(s.x, A.y - 0.2, 8); g.sfx('crollo'); this.sassi.splice(i, 1); }
    }
  }
  /* la spada di Dante taglia globi e onde */
  taglia(hx, hy, dir) {
    let n = 0;
    for (let i = this.colpi.length - 1; i >= 0; i--) { const c = this.colpi[i]; if (Math.abs(c.x - hx) < 0.95 && Math.abs(c.y - hy) < 0.95) { this.g.scintille(c.x, c.y, 10); this.colpi.splice(i, 1); n++; } }
    const A = this.arena;
    if (A) for (let i = this.onde.length - 1; i >= 0; i--) { const o = this.onde[i]; if (Math.abs(o.x - hx) < 1 && hy > A.y - 1.8) { this.g.scintille(o.x, A.y - 0.5, 16); this.onde.splice(i, 1); n++; } }
    if (n) this.g.sfx('parata');
    return n;
  }

  /* un colpo a segno (spada o globo respinto) */
  ferito(danno, dir) {
    if (this.stato === 'morente' || this.morto) return null;
    this.hp -= danno; this.lampo = 0.12;
    if (!this.attiva) this.avvia();
    if (this.hp <= 0) {
      this.hp = 0; this.vinto = true; this.vai('morente'); this.colpi.length = this.onde.length = this.sassi.length = 0;
      this.g.uccisi.add(this.id); this.g.cb.punti(this.def.punti, this.b.nome, this.x, this.y - 3 * this.sc); this.g.cb.uccisione && this.g.cb.uccisione(this);
      this.g.fermo = Math.max(this.g.fermo, 0.45); this.g.scossa = Math.max(this.g.scossa, 0.5);
      return 'ucciso';
    }
    if (!this.vulnerabile) { this.poise++; this.poiseT = 2.6; }
    if (!this.fase2 && this.hp <= this.hpMax / 2 && this.b.fase2 !== false) { this.fase2 = true; this.vai('fase'); this.combo = 0; this.poise = 0; return 'colpito'; }
    if (this.poise >= (this.fase2 ? 5 : 4) && !this.vulnerabile && !['balzo', 'affondo'].includes(this.stato)) { this.poise = 0; this.vai('stordito'); this.g.sfx('demone'); }
    if (this.stato !== 'balzo' && this.stato !== 'affondo') this.x = clamp(this.x + dir * 0.12, this.x0, this.x1);
    return 'colpito';
  }
  subisci(hx, hy, dir, forza = 1) {
    if (this.morto || this.stato === 'morente' || this.stato === 'fase') return null;
    const cy = this.y - 1.0 * this.sc;
    if (Math.abs(hx - this.x) > 0.8 + this.hw * 0.8 || Math.abs(hy - cy) > 1.25 * this.sc) return null;
    if (this.stato === 'pensa' && sgn(this.g.P.x - this.x) === this.dir && this.attiva && Math.random() < (this.fase2 ? 0.3 : 0.2)) { this.vai('para'); return 'parato'; }
    return this.ferito(forza, dir);
  }

  aggiornaPosa(dt) {
    let obj, k = Math.min(1, dt * 14);
    const arma = this.def.stile.arma, gsp = arma === 'artigli' ? 70 : 60;
    const G = { ...POSE.guardiaDemone, sp: gsp };
    const respiro = Math.sin(this.tt * (this.fase2 ? 4 : 2.4)) * 0.02;
    switch (this.stato) {
      case 'dorme': obj = { ...mix(POSE.fermo, POSE.fermo2, (Math.sin(this.tt * 1.2) + 1) / 2), sp: 30, tes: 8 }; k = Math.min(1, dt * 6); break;
      case 'ruggito': case 'fase': obj = this.t < 0.25 ? POSE.accucciato : { ...POSE.ruggito, tes: POSE.ruggito.tes + Math.sin(this.tt * 30) * 3 }; k = Math.min(1, dt * 16); break;
      case 'pensa': obj = Math.abs(this.vx) > 0.1 ? { ...ciclo(POSE.passo, this.fase), sp: gsp, bA: 60, aA: 84, tor: 14 } : { ...G, h: G.h + respiro }; break;
      case 'carica': obj = { ...POSE.caricaColpo, sp: 205, h: POSE.caricaColpo.h - 0.04 }; k = Math.min(1, dt * 12); break;
      case 'colpo': obj = this.t < 0.08 ? { ...POSE.fendente, sp: 100 } : { ...POSE.fendenteFine, sp: 40 }; k = Math.min(1, dt * (this.t < 0.08 ? 60 : 26)); break;
      case 'preAffondo': obj = { ...POSE.accucciato, tes: -24 + Math.sin(this.tt * 40) * 2 }; k = Math.min(1, dt * 14); break;
      case 'affondo': obj = { ...POSE.affondo, sp: gsp + 30 }; k = Math.min(1, dt * 30); break;
      case 'frena': obj = { ...POSE.fendenteFine, sp: 50 }; k = Math.min(1, dt * 12); break;
      case 'preBalzo': obj = POSE.accucciato; k = Math.min(1, dt * 18); break;
      case 'balzo': obj = { ...(this.vy < 0 ? POSE.saltoSu : POSE.caduta), terra: 1, sp: 200 }; k = Math.min(1, dt * 12); break;
      case 'schianto': obj = this.t < 0.25 ? { ...POSE.atterra, sp: 40 } : mix(POSE.atterra, G, (this.t - 0.25) / 0.3); k = Math.min(1, dt * 30); break;
      case 'preRaffica': obj = { ...POSE.lancio, sp: 200 }; k = Math.min(1, dt * 10); break;
      case 'raffica': obj = Math.floor(this.t / 0.16) % 2 ? { ...POSE.lancio, sp: 200 } : { ...POSE.fendente, sp: 100 }; k = Math.min(1, dt * 24); break;
      case 'barcolla': obj = { ...POSE.colpito, sp: 140, tor: -26 }; k = Math.min(1, dt * 20); break;
      case 'stordito': obj = { ...POSE.stordito, tes: POSE.stordito.tes + Math.sin(this.tt * 3) * 6 }; k = Math.min(1, dt * 10); break;
      case 'para': obj = { ...POSE.parataDemone, sp: 175 }; k = Math.min(1, dt * 40); break;
      case 'morente': obj = this.t < 1.2 ? { ...POSE.stordito, tor: 50 + Math.sin(this.tt * 25) * 4 } : POSE.morto; k = Math.min(1, dt * (this.t < 1.2 ? 8 : 3)); break;
      case 'morto': obj = POSE.morto; k = Math.min(1, dt * 4); break;
      default: obj = G;
    }
    this.posa = insegui(this.posa, obj, k);
    return this.posa;
  }

  /* ---------- disegno: aura (dietro), colpi e mura (davanti) ---------- */
  disegnaDietro(ctx, t) {
    if (this.morto || this.aura < 0.05) return;
    const sc = this.sc, col = this.b.aura || '255,80,40', a = this.aura * (0.32 + Math.sin(t * 5) * 0.06);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(this.x, this.y - 1.3 * sc, 0.2, this.x, this.y - 1.3 * sc, 2.4 * sc);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.fillRect(this.x - 2.5 * sc, this.y - 3.8 * sc, 5 * sc, 4.2 * sc);
    ctx.restore();
  }
  disegnaDavanti(ctx, t, p) {
    const sc = this.sc;
    // avvisi: bagliore negli occhi prima degli attacchi
    const pre = { preAffondo: 0.62, preBalzo: 0.45, preRaffica: 0.6 }[this.stato];
    if (pre && p) {
      const j = giunti(p), u = clamp(this.t / (pre * (this.fase2 ? 0.78 : 1)), 0, 1);
      const hx = this.x + j.testa[0] * this.dir * sc + this.dir * 0.08 * sc, hy = this.y + j.testa[1] * sc - 0.03 * sc;
      if (u > 0.35) stella(ctx, hx, hy, (0.25 + u * 0.7) * sc, this.stato === 'preRaffica' ? '255,230,140' : '255,120,80', Math.min(1, (u - 0.35) * 3), t * 2);
    }
    // stordito: piccole fiamme che girano sopra la testa
    if (this.stato === 'stordito' && p) {
      const j = giunti(p), hx = this.x + j.testa[0] * this.dir * sc, hy = this.y + j.testa[1] * sc - 0.35 * sc;
      for (let i = 0; i < 3; i++) { const a = t * 5 + i * 2.1; stella(ctx, hx + Math.cos(a) * 0.4, hy + Math.sin(a) * 0.12, 0.16, '255,220,140', 0.9, a); }
    }
    const col = this.b.colpo || '255,140,40';
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const c of this.colpi) {
      for (let i = 0; i < c.scia.length; i++) { const q = c.scia[i], a = (1 - i / c.scia.length) * 0.35; ctx.fillStyle = `rgba(${col},${a})`; ctx.beginPath(); ctx.arc(q[0], q[1], c.r * (1 - i / c.scia.length * 0.6), 0, 7); ctx.fill(); }
      const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, c.r * 2.4); g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.3, `rgba(${c.rifl ? '200,230,255' : col},.9)`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, c.r * 2.4, 0, 7); ctx.fill();
    }
    const A = this.arena;
    for (const o of this.onde) {
      const g = ctx.createLinearGradient(0, A.y, 0, A.y - o.h - 0.3); g.addColorStop(0, 'rgba(255,200,120,.95)'); g.addColorStop(0.5, 'rgba(255,90,20,.7)'); g.addColorStop(1, 'rgba(255,40,10,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(o.x - o.d * 0.9, A.y);
      ctx.quadraticCurveTo(o.x - o.d * 0.3, A.y - o.h * 0.5, o.x + o.d * 0.05, A.y - o.h - Math.sin(t * 30) * 0.08);
      ctx.quadraticCurveTo(o.x + o.d * 0.25, A.y - o.h * 0.4, o.x + o.d * 0.35, A.y); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    for (const s of this.sassi) {
      if (s.attesa > 0) continue;
      ctx.fillStyle = '#4a3a32'; ctx.beginPath(); ctx.moveTo(s.x - s.r, s.y); ctx.lineTo(s.x - s.r * 0.4, s.y - s.r); ctx.lineTo(s.x + s.r * 0.7, s.y - s.r * 0.8); ctx.lineTo(s.x + s.r, s.y + s.r * 0.2); ctx.lineTo(s.x, s.y + s.r); ctx.closePath(); ctx.fill();
    }
  }
  /* le mura di fuoco che chiudono l'arena */
  disegnaMura(ctx, t) {
    if (!this.arena || this.chiusa <= 0.01) return;
    const A = this.arena, h = Math.min(A.alto, 8) * this.chiusa;
    for (const x of [A.x0, A.x1]) {
      // inferriata di ferro nero
      ctx.fillStyle = 'rgba(14,8,6,.92)';
      for (let i = -1; i <= 1; i++) { ctx.fillRect(x + i * 0.22 - 0.04, A.y - h, 0.08, h); ctx.beginPath(); ctx.moveTo(x + i * 0.22 - 0.09, A.y - h); ctx.lineTo(x + i * 0.22, A.y - h - 0.3); ctx.lineTo(x + i * 0.22 + 0.09, A.y - h); ctx.fill(); }
      ctx.fillRect(x - 0.32, A.y - h * 0.55, 0.64, 0.07); ctx.fillRect(x - 0.32, A.y - h * 0.15, 0.64, 0.07);
      // fuoco che la avvolge
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 7; k++) {
        const yy = A.y - (k / 7) * h, w = 0.32 + Math.sin(t * 9 + k * 1.7 + x) * 0.08, hh = h / 7 * 1.6;
        const g = ctx.createRadialGradient(x, yy - hh * 0.4, 0, x, yy - hh * 0.4, hh);
        g.addColorStop(0, `rgba(255,${150 + k * 10},60,${0.45 * this.chiusa})`); g.addColorStop(1, 'rgba(255,60,10,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + Math.sin(t * 6 + k) * 0.05, yy - hh * 0.4, w, hh * 0.6, 0, 0, 7); ctx.fill();
      }
      ctx.restore();
      if (Math.random() < 0.35 * this.chiusa) this.g.part.push({ x: x + rnd(-0.25, 0.25), y: A.y - rnd(0, h), vx: rnd(-0.3, 0.3), vy: rnd(-2.5, -0.8), vita: rnd(0.4, 0.9), max: 0.9, col: '255,' + Math.floor(rnd(100, 190)) + ',40', r: rnd(0.02, 0.05), g: 0, add: 1 });
    }
  }
}
