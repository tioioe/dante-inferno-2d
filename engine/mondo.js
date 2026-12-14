/* ============================================================
   mondo.js — una zona in gioco: livello, Dante, nemici, trappole,
   oggetti (manufatti, acqua), bracieri, particelle e regole
   (punti, cadute, morte, uscita). Non sa nulla dell'interfaccia:
   parla con main.js attraverso le callback in `cb`.
   ============================================================ */
import { Livello } from './livello.js';
import { Giocatore, FIS } from './giocatore.js';
import { Nemico, TIPI_BASE } from './nemici.js';
import { Boss } from './boss.js';
import { PERSONAGGI, postoPersonaggio } from './personaggi.js';
import { initPedane, passoPedane } from './pedane.js';
import { initSpeciali, passoSpeciali } from './speciali.js';
import { Compagno } from './compagno.js';
import { input } from './input.js';
import { sfx } from './audio.js';
import { clamp, rnd, sgn } from './util.js';

export const PUNTI = { perDanno: -3, caduta: -50 };      // caduta: un salto sbagliato (si torna al punto sicuro)
export const POZIONI_MAX = 3;      // un colpo da 10 di energia costa 30 punti

export class Mondo {
  constructor(zona, cb, salvato = null) {
    this.zona = zona; this.cb = cb;
    this.liv = new Livello(zona.mappa);
    this.input = input; this.sfx = sfx;
    this.tempo = 0; this.bloccato = false; this.scossa = 0; this.fermo = 0; this.lento = 0; this.effetti = []; this.boss = null;
    this.trappole = []; this.oggetti = []; this.nemici = []; this.luci = []; this.decori = []; this.part = []; this.massi = [];
    this.presi = new Set(salvato ? salvato.presi : []); this.uccisi = new Set(salvato ? salvato.uccisi : []);
    this.pozioni = 1;                    // le pozioni magiche in borsa (main.js le porta da una zona all'altra)
    this.crolli = new Map();
    const P = this.P = new Giocatore(this);
    const me = this;
    this.eventi = {
      danno(n, causa) { me.cb.punti(causa === 'caduta' ? PUNTI.caduta : Math.round(n * PUNTI.perDanno), causa === 'caduta' ? 'caduta' : 'colpo ricevuto', P.x, P.y - 2); me.scossa = Math.max(me.scossa, 0.25); if (causa !== 'caduta') me.sangue(P.x, P.y - 1.1, 10); me.fermo = Math.max(me.fermo, 0.05); },
      morte(causa) { me.scossa = 0.5; me.cb.morte(causa); },
      // un salto sbagliato: Dante torna all'ultimo punto sicuro (giocatore.js inciampa)
      inciampo(causa, da) {
        me.liv.ripristinaCrolli(); me.crolli.clear();          // i pavimenti crollati tornano: la via resta aperta
        me.effetto({ tipo: 'anello', x: P.x, y: P.y - 0.9, vita: 0.45, max: 0.45, r0: 0.2, r1: 1.6, col: '255,220,170' });
        for (let i = 0; i < 24; i++) me.part.push({ x: P.x + rnd(-0.4, 0.4), y: P.y - rnd(0.1, 1.7), vx: rnd(-1, 1), vy: rnd(-2.5, -0.5), vita: rnd(0.4, 0.9), max: 0.9, col: '255,215,160', r: rnd(0.02, 0.05), g: -1, add: 1 });
        if (me.guida) me.guida.torna(P.x, P.y);
        me.cb.inciampo && me.cb.inciampo(causa, da);
      },
      azione() { return me.azione(); },
      bevi() { return me.bevi(); },
      fendente(hx, hy, dir, forza, tipo, muto) { return me.fendente(hx, hy, dir, forza, tipo, muto); },
      parata(daX, perfetta) {
        // parata riuscita: lampo, anello di luce, scintille e un attimo di fermo-immagine
        const px = P.x + P.dir * 0.62, py = P.y - 1.45;
        me.scintille(px, py, perfetta ? 40 : 26);
        me.effetto({ tipo: 'anello', x: px, y: py, vita: 0.3, max: 0.3, r0: 0.15, r1: 1.4, col: '255,230,170' });
        me.effetto({ tipo: 'lampo', x: px, y: py, vita: 0.14, max: 0.14, r: 1.3, col: '255,240,210' });
        me.fermo = Math.max(me.fermo, 0.1); me.scossa = Math.max(me.scossa, 0.16);
        if (perfetta) {
          // PARATA PERFETTA: raggi bianchi, doppio anello, il tempo rallenta e la risposta è pronta
          me.effetto({ tipo: 'raggi', x: px, y: py, vita: 0.42, max: 0.42, r: 2.6, col: '255,248,230', rot: Math.random() * 6 });
          me.effetto({ tipo: 'anello', x: px, y: py, vita: 0.5, max: 0.5, r0: 0.3, r1: 2.6, col: '255,250,240' });
          me.effetto({ tipo: 'lampo', x: px, y: py, vita: 0.2, max: 0.2, r: 2.0, col: '255,240,215' });
          me.fermo = Math.max(me.fermo, 0.13); me.lento = 0.55; me.scossa = Math.max(me.scossa, 0.3);
          me.cb.perfetta && me.cb.perfetta(px, py);
        }
      },
      rimbalzo(x, y) { me.effetto({ tipo: 'anello', x, y, vita: 0.25, max: 0.25, r0: 0.1, r1: 1.0, col: '255,236,200', piatto: true }); me.scintille(x, y, 10); },
      scossa(v) { me.scossa = Math.max(me.scossa, v); },
      polvere(x, y, n) { me.polvere(x, y, n); }
    };
    // entità del livello
    // i manufatti hanno i nomi in ordine di percorso, da sinistra a destra
    const manuf = (zona.manufatti || []).slice();
    const ordineA = this.liv.entita.filter(e => e.tipo === 'a').sort((a, b) => a.x - b.x || a.y - b.y).map(e => e.id);
    for (const e of this.liv.entita) {
      switch (e.tipo) {
        case '!': this.trappole.push({ tipo: 'spuntoni', cx: e.cx, cy: e.cy, x: e.x, fase: (e.cx * 0.37) % 1, su: 0 }); break;
        case '/': this.trappole.push({ tipo: 'lama', cx: e.cx, cy: e.cy, x: e.x, fase: (e.cx * 0.23) % 1, giu: 0 }); break;
        case '*': this.trappole.push({ tipo: 'fiamma', cx: e.cx, cy: e.cy, x: e.x, fase: (e.cx * 0.31) % 1, on: 0 }); this.luci.push({ x: e.x, y: e.y - 1, r: 3, col: '255,120,40', f: () => 0.3 }); break;
        case 'v': this.trappole.push({ tipo: 'stalattite', cx: e.cx, cy: e.cy, x: e.x, y: e.cy, stato: 'appesa', t: 0, vy: 0 }); break;
        case 'r': this.trappole.push({ tipo: 'macigno', cx: e.cx, cy: e.cy, x: e.x, y: e.y - 0.62, x0: e.x, vx: (e.cx % 2 ? 1 : -1) * 3.1, rot: 0, r: 0.62 }); break;
        case 'g': this.trappole.push({ tipo: 'cade', cx: e.cx, cy: e.cy, x: e.x, prossima: (e.cx * 0.37) % 1 * 1.5, pezzi: [] }); break;
        case 'a': { const d = manuf[ordineA.indexOf(e.id)] || { nome: 'Manufatto', punti: 300 }; if (!this.presi.has(e.id)) this.oggetti.push({ tipo: 'manufatto', id: e.id, x: e.x, y: e.y, def: d }); break; }
        case 'w': if (!this.presi.has(e.id)) this.oggetti.push({ tipo: 'pozione', id: e.id, x: e.x, y: e.y }); this.luci.push({ x: e.x, y: e.y - 0.4, r: 1.8, col: '255,60,90', f: t => this.presi.has(e.id) ? 0 : 0.55 + Math.sin(t * 3 + e.x) * 0.15 }); break;
        case 'k': this.decori.push({ tipo: 'braciere', x: e.x, y: e.y, acceso: false, id: e.id }); break;
        case 't': this.decori.push({ tipo: 'torcia', x: e.x, y: e.y }); this.luci.push({ x: e.x, y: e.y - 1.6, r: 4.2, col: '255,150,60', f: t => 0.85 + Math.sin(t * 11 + e.x) * 0.06 + Math.sin(t * 23) * 0.04 }); break;
        case 's': case 'c': case 'n': this.decori.push({ tipo: { s: 'scheletro', c: 'catene', n: 'anime' }[e.tipo], x: e.x, y: e.y, seme: e.cx * 7 + e.cy }); break;
        case 'X': this.uscita = { x: e.x, y: e.y }; this.luci.push({ x: e.x, y: e.y - 1.5, r: 5, col: '255,210,140', f: t => 0.9 + Math.sin(t * 2) * 0.1 }); break;
        case '?': this.luci.push({ x: e.x, y: e.y - 1, r: 2.6, col: '255,190,110', f: t => e.risolta ? 0.35 : 0.75 + Math.sin(t * 3) * 0.2 }); break;
      }
    }
    // nemici (dopo le trappole, che ne limitano il cammino)
    const mappaTipi = zona.nemici || { e: 'diavoletto', E: 'demone', C: 'campione', o: 'ombra' };
    for (const e of this.liv.entita) {
      if (!'eECo'.includes(e.tipo) || this.uccisi.has(e.id)) continue;
      const tipo = mappaTipi[e.tipo] || 'demone';
      const def = { ...TIPI_BASE[tipo], ...(zona.tipi && zona.tipi[tipo]) };
      this.nemici.push(def.boss ? new Boss(this, e, tipo, def) : new Nemico(this, e, tipo, def));
    }
    // punto di ripresa
    this.ripresa = salvato && salvato.ripresa ? salvato.ripresa : { x: this.liv.partenza.x, y: this.liv.partenza.y, dir: 1 };
    if (salvato) this.liv.ripristina(salvato.liv);
    for (const d of this.decori) if (d.tipo === 'braciere' && salvato && salvato.bracieri && salvato.bracieri.includes(d.id)) d.acceso = true;
    initPedane(this);
    // le anime da ascoltare: stanno davanti alla loro lapide
    const parlati = new Set(salvato && salvato.parlati || []);
    this.personaggi = (zona.personaggi || []).map((d, i) => {
      const pos = postoPersonaggio(this.liv, d), def = PERSONAGGI[d.chi];
      if (!pos || !def) return null;
      const n = { ...pos, d, def, i, dir: -1, parlato: parlati.has(i), dxPrima: null, attesa: false };
      this.luci.push({ x: n.x, y: n.y - 1.3, r: def.luce ? 5 : 3.2, col: def.alone || '255,190,130', f: t => 0.75 + Math.sin(t * 2 + n.x) * 0.08 });
      return n;
    }).filter(Boolean);
    // lapidi speciali: chiave dal demone, due mani con Virgilio, sigillo di sangue
    initSpeciali(this, zona.speciali);
    for (const d of this.decori) if (d.tipo === 'braciere') this.luci.push({ x: d.x, y: d.y - 1.2, r: 4.5, col: '255,140,50', f: t => d.acceso ? 0.9 + Math.sin(t * 9 + d.x) * 0.08 : 0.15 });
    P.metti(this.ripresa.x, this.ripresa.y, this.ripresa.dir);
    this.liv.svela(P.x, P.y - 1, 9);
    // la guida (Virgilio) cammina con Dante
    if (zona.guida !== false) this.guida = new Compagno(this);
  }

  stato() {
    return {
      presi: [...this.presi], uccisi: [...this.uccisi], ripresa: this.ripresa, liv: this.liv.stato(),
      parlati: this.personaggi.filter(n => n.parlato).map(n => n.i),
      bracieri: this.decori.filter(d => d.tipo === 'braciere' && d.acceso).map(d => d.id)
    };
  }
  /* una trappola che scatta vicino a (x, y): lì non è un buon punto dove tornare dopo un salto sbagliato */
  trappolaVicina(x, y) {
    for (const t of this.trappole) {
      const dx = Math.abs(t.x - x);
      if (t.tipo === 'stalattite') { if (dx < 1.6 && t.cy < y && y - t.cy < 10) return true; continue; }
      if (t.tipo === 'macigno') { if (Math.abs(t.y - y) < 2 && Math.abs(t.x0 - x) < 12) return true; continue; }
      if (dx < 2.2 && Math.abs(t.cy - y) < 3) return true;
    }
    return false;
  }
  nemicoVicino(x, y, r) { let b = null, bd = r; for (const n of this.nemici) { if (n.morto) continue; const d = Math.abs(n.x - x); if (d < bd && Math.abs(n.y - (n.def.vola ? y - 1.2 : y)) < 1.6) { bd = d; b = n; } } return b; }

  /* ---------- barra / azione: lapide, oggetti ---------- */
  cosaVicina() {
    const P = this.P;
    if (!this.boss) for (const l of this.liv.lapidi) if (!l.risolta && Math.abs(l.x - P.x) < 1.3 && Math.abs(l.y - P.y) < 1.2) return { tipo: 'lapide', l };   // durante il duello col guardiano le lapidi tacciono
    for (const o of this.oggetti) if (Math.abs(o.x - P.x) < 0.95 && Math.abs(o.y - P.y) < 1.3) return { tipo: o.tipo, o };
    return null;
  }
  azione() {
    const c = this.cosaVicina(); if (!c) return false;
    const P = this.P;
    if (c.tipo === 'lapide') { P.vx = 0; P.dir = sgn(c.l.x - P.x) || P.dir; this.cb.lapide(c.l); return true; }
    const o = c.o; P.vx = 0; P.dir = sgn(o.x - P.x) || P.dir;
    if (o.tipo === 'pozione' && this.pozioni >= POZIONI_MAX) {
      // borsa piena: se serve la si beve qui, altrimenti resta dov'è
      if (P.energia >= P.max - 1) { this.cb.pozione && this.cb.pozione('piena', this.pozioni); return true; }
      this.oggetti.splice(this.oggetti.indexOf(o), 1); this.presi.add(o.id); this.pozioni++; this.bevi(); return true;
    }
    this.oggetti.splice(this.oggetti.indexOf(o), 1); this.presi.add(o.id);
    if (o.tipo === 'chiave') {
      P.vai('raccoglie'); sfx('manufatto');
      for (let i = 0; i < 22; i++) this.part.push({ x: o.x, y: o.y - 0.4, vx: rnd(-1.8, 1.8), vy: rnd(-3.5, -0.8), vita: rnd(0.5, 1.1), max: 1.1, col: '255,210,110', r: rnd(0.02, 0.06), g: 1.5, add: 1 });
      this.cb.speciale && this.cb.speciale('chiavePresa', o.l);
    } else if (o.tipo === 'pozione') {
      P.vai('raccoglie'); sfx('raccogli'); this.pozioni++;
      for (let i = 0; i < 18; i++) this.part.push({ x: o.x, y: o.y - 0.4, vx: rnd(-1.5, 1.5), vy: rnd(-3, -0.8), vita: rnd(0.5, 1), max: 1, col: '255,90,120', r: rnd(0.02, 0.05), g: 1, add: 1 });
      this.cb.pozione && this.cb.pozione('presa', this.pozioni);
    } else {
      P.vai('raccoglie'); sfx('manufatto');
      this.cb.manufatto(o.def, o.x, o.y);
      for (let i = 0; i < 26; i++) this.part.push({ x: o.x, y: o.y - 0.5, vx: rnd(-2, 2), vy: rnd(-4, -1), vita: rnd(0.6, 1.2), max: 1.2, col: '255,220,140', r: rnd(0.03, 0.07), g: 2, add: 1 });
    }
    return true;
  }

  /* gli incontri: chi aspetta parla quando Dante gli è vicino (o, se l'ha scavalcato con un salto, appena tocca terra).
     Non si passa oltre senza ascoltare. */
  incontri() {
    const P = this.P;
    for (const n of this.personaggi) {
      if (n.parlato) continue;
      const dx = P.x - n.x, dy = P.y - n.y;
      n.dir = dx >= 0 ? 1 : -1;
      if (Math.abs(dy) < 4) { if (n.dxPrima != null && Math.sign(dx) !== Math.sign(n.dxPrima) && Math.abs(dx) < 6) n.attesa = true; n.dxPrima = dx; }
      const vicino = Math.abs(dx) < (n.def.raggio || 2.3) && Math.abs(dy) < 2.6;
      if (!(vicino || n.attesa) || P.morto || !P.aTerra || P.stato === 'risorge' || P.stato === 'colpito') continue;
      if (this.boss && this.boss.chiusa > 0) continue;                 // durante il duello si combatte
      n.parlato = true; n.attesa = false;
      P.vx = 0; P.dir = n.x >= P.x ? 1 : -1;
      if (['corsa', 'atterra', 'passoSpada'].includes(P.stato)) P.vai(P.spada ? 'guardia' : 'fermo');
      this.cb.personaggio && this.cb.personaggio(n);
      return;
    }
  }

  /* bere una pozione magica: Dante si ferma, beve, e l'energia risale mentre beve (un colpo lo interrompe) */
  bevi() {
    const P = this.P;
    if (this.pozioni <= 0 || P.morto || P.energia >= P.max || !P.aTerra) return false;
    if (!['fermo', 'corsa', 'atterra', 'guardia', 'passoSpada', 'raccoglie'].includes(P.stato)) return false;
    this.pozioni--; P.spada = false; P.vx = 0; P.vai('beve'); P.cura = 45; sfx('bevi');
    this.cb.pozione && this.cb.pozione('bevuta', this.pozioni);
    return true;
  }

  /* ---------- combattimento ---------- */
  fendente(hx, hy, dir, forza = 1, tipo = 'lato', muto = false) {
    const P = this.P;
    if (!muto) {
    // la falce di luce del colpo (si vede anche a vuoto), come la lama di un cavaliere vuoto
    const fx = tipo === 'su' ? { x: P.x + dir * 0.15, y: P.y - 1.95, a: -Math.PI / 2 } : tipo === 'giu' ? { x: P.x, y: P.y - 0.25, a: Math.PI / 2 } : { x: P.x + dir * 0.5, y: P.y - (tipo === 'rovescio' ? 1.3 : 1.12), a: dir > 0 ? 0 : Math.PI };
    if (tipo === 'affondo' || tipo === 'riposta') this.effetto({ tipo: 'stoccata', x: P.x + dir * 0.5, y: P.y - 1.1, dir, l: tipo === 'riposta' ? 2.4 : 1.8, vita: 0.16, max: 0.16 });
    else this.effetto({ tipo: 'mezzaluna', x: fx.x, y: fx.y, a: fx.a, giro: tipo === 'rovescio' ? -1 : 1, dir, r: tipo === 'su' || tipo === 'giu' ? 1.0 : 1.08, vita: 0.15, max: 0.15 });
    }   // muto: la stessa lama che resta attiva, senza una nuova falce
    let colpito = null;
    for (const n of this.nemici) if (n.taglia && !n.morto && n.taglia(hx, hy, dir)) colpito = 'colpito';     // globi e onde dei guardiani
    for (const n of this.nemici) {
      const r = n.subisci(hx, hy, dir, forza); if (!r) continue;
      colpito = r;
      if (r !== 'parato' && P.aTerra && tipo !== 'su') P.rinculo = 0.07;                 // il rinculo del colpo a segno
      if (tipo === 'riposta' && r !== 'parato') { this.effetto({ tipo: 'raggi', x: n.x, y: n.y - 1.1, vita: 0.24, max: 0.24, r: 1.4, col: '255,200,140', rot: 0.4 }); this.cb.punti(50, 'risposta', n.x, n.y - 2.6); }
      const sc = n.def.stile.scala || 1, cy = n.def.vola ? n.y : n.y - 1.0 * sc, col = n.def.ombra ? '170,200,255' : '120,10,10';
      if (r === 'parato') {
        sfx('parata'); const px = n.x - n.dir * 0.45 * sc, py = n.y - 1.25 * sc;
        this.scintille(px, py, 20); this.effetto({ tipo: 'anello', x: px, y: py, vita: 0.22, max: 0.22, r0: 0.1, r1: 0.9, col: '255,220,160' });
        this.fermo = Math.max(this.fermo, 0.07);
      } else {
        sfx('colpo');
        // il taglio: una linea di luce attraverso il corpo, sangue (o luce) nella direzione del colpo
        this.effetto({ tipo: 'taglio', x: n.x, y: cy, ang: dir > 0 ? 0.6 : Math.PI - 0.6, l: (n.def.vola ? 0.7 : 1.05) * Math.sqrt(sc), vita: 0.17, max: 0.17, col: n.def.ombra ? '200,230,255' : '255,235,200' });
        this.sangue(n.x, cy, n.def.vola ? 6 : 14, col, dir);
        this.scossa = Math.max(this.scossa, r === 'ucciso' ? 0.22 : 0.12);
        this.fermo = Math.max(this.fermo, r === 'ucciso' ? 0.11 : 0.06);
      }
      if (r === 'ucciso' && !(n instanceof Boss)) {      // i guardiani contano da sé (anche quando cadono per un globo respinto)
        this.uccisi.add(n.id); this.cb.punti(n.def.punti, n.def.nome || n.tipo, n.x, n.y - 2); this.cb.uccisione && this.cb.uccisione(n);
        { this.effetto({ tipo: 'anello', x: n.x, y: cy, vita: 0.35, max: 0.35, r0: 0.2, r1: 1.6 * sc, col: '255,150,70' }); for (let i = 0; i < 24; i++) this.part.push({ x: n.x + rnd(-0.3, 0.3) * sc, y: cy + rnd(-0.6, 0.6) * sc, vx: rnd(-1.5, 1.5) + dir, vy: rnd(-3.5, -0.5), vita: rnd(0.5, 1.2), max: 1.2, col: n.def.ombra ? '170,210,255' : '255,' + Math.floor(rnd(80, 170)) + ',40', r: rnd(0.02, 0.05), g: -0.6, add: 1 }); }
      }
      return colpito;
    }
    return colpito;
  }

  /* ---------- particelle ---------- */
  sangue(x, y, n, col = '130,12,10', dir = 0) { for (let i = 0; i < n; i++) this.part.push({ x, y, vx: rnd(-3, 3) + dir * rnd(1, 4), vy: rnd(-4, 0.5), vita: rnd(0.3, 0.7), max: 0.7, col, r: rnd(0.03, 0.065), g: 18 }); }
  scintille(x, y, n = 14) { for (let i = 0; i < n; i++) this.part.push({ x, y, vx: rnd(-6, 6), vy: rnd(-6, 2), vita: rnd(0.15, 0.45), max: 0.45, col: Math.random() < 0.3 ? '255,255,235' : '255,210,120', r: rnd(0.02, 0.045), g: 12, add: 1, scia: Math.random() < 0.5 ? 1 : 0 }); }
  effetto(e) { this.effetti.push(e); if (this.effetti.length > 60) this.effetti.shift(); }
  polvere(x, y, n) { for (let i = 0; i < n; i++) this.part.push({ x: x + rnd(-0.3, 0.3), y: y - 0.05, vx: rnd(-1.5, 1.5), vy: rnd(-0.8, -0.1), vita: rnd(0.4, 0.8), max: 0.8, col: '150,120,100', r: rnd(0.06, 0.12), g: -0.5, fumo: 1 }); }
  detriti(x, y, n, col = '90,70,60') { for (let i = 0; i < n; i++) this.part.push({ x: x + rnd(-0.4, 0.4), y: y + rnd(-0.2, 0.2), vx: rnd(-1.5, 1.5), vy: rnd(-2, 1), vita: rnd(0.6, 1.2), max: 1.2, col, r: rnd(0.05, 0.12), g: 26, sasso: 1 }); }

  /* ---------- aggiornamento ---------- */
  passo(dt) {
    if (this.scossa > 0) this.scossa = Math.max(0, this.scossa - dt);
    // fermo-immagine sui colpi (hit-stop): il mondo si ferma per un istante
    if (this.fermo > 0) { this.fermo -= dt; return false; }
    // dopo la parata perfetta il tempo rallenta per un attimo
    if (this.lento > 0) { this.lento -= dt; dt *= 0.3; }
    this.tempo += dt;
    const P = this.P, L = this.liv;
    for (let i = this.effetti.length - 1; i >= 0; i--) { const e = this.effetti[i]; e.vita -= dt; if (e.vita <= 0) this.effetti.splice(i, 1); }
    P.passo(dt);
    P.segnaSicuro();
    // l'arena del guardiano è chiusa da mura di fuoco
    if (this.boss && this.boss.chiusa > 0.2 && !P.morto) {
      const A = this.boss.arena;
      if (P.x < A.x0 + 0.45 + P.hw) { P.x = A.x0 + 0.45 + P.hw; if (P.vx < 0) P.vx = 0; }
      if (P.x > A.x1 - 0.45 - P.hw) { P.x = A.x1 - 0.45 - P.hw; if (P.vx > 0) P.vx = 0; }
    }
    if (this.guida) this.guida.passo(dt);
    passoPedane(this, dt);
    passoSpeciali(this);
    this.incontri();
    if (this.zona.vento) this.bufera(dt);
    // trappole della griglia: spuntoni fissi, fiume/lava
    if (!P.morto && P.stato !== 'risorge') {
      if (L.tocca(P.x - P.hw * 0.6, P.y - 0.45, P.x + P.hw * 0.6, P.y - 0.02, '^')) { this.sangue(P.x, P.y - 0.5, 16); P.inciampa('spuntoni'); }
      else if (L.tocca(P.x - P.hw, P.y - 0.35, P.x + P.hw, P.y + 0.02, '~')) { const px = P.x, py = P.y; P.inciampa({ lava: 'lava', sangue: 'sangue', pece: 'pece', palude: 'palude', fango: 'palude' }[this.zona.liquido] || 'fiume'); for (let i = 0; i < 20; i++) this.part.push({ x: px + rnd(-0.5, 0.5), y: py, vx: rnd(-2, 2), vy: rnd(-5, -2), vita: rnd(0.4, 0.9), max: 0.9, col: this.zona.liquido === 'lava' ? '255,120,30' : '120,150,170', r: rnd(0.04, 0.08), g: 16 }); }
      else if (P.y > L.h + 2) P.inciampa('abisso');
    }
    // pavimenti che crollano
    if (P.aTerra && !P.morto) {
      const gy = Math.round(P.y);
      for (let x = Math.floor(P.x - P.hw); x <= Math.floor(P.x + P.hw); x++) if (L.tile(x, gy) === 'x' && !this.crolli.has(x + ',' + gy)) { this.crolli.set(x + ',' + gy, { x, y: gy, t: 0 }); sfx('scricchiola'); }
    }
    for (const [k, c] of this.crolli) {
      c.t += dt;
      if (c.t > 0.5 && L.tile(c.x, c.y) === 'x') { L.set(c.x, c.y, ' '); this.massi.push({ x: c.x + 0.5, y: c.y + 0.5, vy: 0, rot: 0 }); sfx('crollo'); this.detriti(c.x + 0.5, c.y + 0.5, 8); }
      if (c.t > 0.5) this.crolli.delete(k);
    }
    for (let i = this.massi.length - 1; i >= 0; i--) { const m = this.massi[i]; m.vy += 30 * dt; m.y += m.vy * dt; m.rot += dt * 2; if (L.solido(Math.floor(m.x), Math.floor(m.y + 0.5)) || m.y > L.h + 2) { this.detriti(m.x, m.y, 10); this.massi.splice(i, 1); } }
    // trappole a tempo
    for (const tr of this.trappole) this.passoTrappola(tr, dt);
    // nemici
    for (const n of this.nemici) n.passo(dt);
    for (let i = this.nemici.length - 1; i >= 0; i--) if (this.nemici[i].morto && this.nemici[i].alfa <= 0) this.nemici.splice(i, 1);
    // bracieri (punti di ripresa)
    for (const d of this.decori) if (d.tipo === 'braciere' && !d.acceso && Math.abs(d.x - P.x) < 1.6 && Math.abs(d.y - P.y) < 1.5 && P.aTerra && !P.morto) {
      d.acceso = true; this.ripresa = { x: d.x, y: d.y, dir: P.dir }; sfx('checkpoint'); this.cb.ripresa && this.cb.ripresa(d);
      for (let i = 0; i < 30; i++) this.part.push({ x: d.x, y: d.y - 1, vx: rnd(-1, 1), vy: rnd(-4, -1), vita: rnd(0.5, 1.2), max: 1.2, col: '255,170,60', r: rnd(0.03, 0.07), g: -1, add: 1 });
    }
    // uscita
    if (this.uscita && !P.morto && Math.abs(P.x - this.uscita.x) < 0.9 && Math.abs(P.y - this.uscita.y) < 1.2) { this.cb.uscita(); }
    // nebbia della mappa
    if (Math.floor(this.tempo * 4) !== Math.floor((this.tempo - dt) * 4)) L.svela(P.x, P.y - 1, 8);
    // particelle
    for (let i = this.part.length - 1; i >= 0; i--) {
      const p = this.part[i]; p.vita -= dt; if (p.vita <= 0) { this.part.splice(i, 1); continue; }
      p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.sasso && L.solido(Math.floor(p.x), Math.floor(p.y))) { p.y -= p.vy * dt; p.vy *= -0.3; p.vx *= 0.6; }
    }
    if (this.part.length > 600) this.part.splice(0, this.part.length - 600);
    // brace che sale nell'aria
    if (Math.random() < dt * (this.zona.brace ?? 6)) this.part.push({ x: P.x + rnd(-12, 12), y: P.y + rnd(1, 4), vx: rnd(-0.3, 0.3), vy: rnd(-1.2, -0.4), vita: rnd(2, 4), max: 4, col: this.zona.coloreBrace || '255,120,40', r: rnd(0.015, 0.035), g: -0.05, add: 1, onda: rnd(6) });
  }
  /* la bufera (Lussuriosi) o il vento delle ali di Lucifero (Cocito): raffiche con pause di calma */
  bufera(dt) {
    const V = this.zona.vento, P = this.P;
    const per = V.periodo || 7, u = (this.tempo / per) % 1, giro = Math.floor(this.tempo / per);
    const dir = V.dir || (giro % 2 ? -1 : 1);
    const k = u < 0.12 ? u / 0.12 : u < 0.5 ? 1 : u < 0.62 ? 1 - (u - 0.5) / 0.12 : 0;
    this.vento = { forza: k * V.forza * dir, k, dir };
    if (k > 0 && !P.morto && ['fermo', 'corsa', 'aria', 'atterra', 'accovacciato', 'guardia', 'passoSpada'].includes(P.stato)) {
      const riparo = this.liv.solido(Math.floor(P.x - dir * 1.2), Math.floor(P.y - 1)) && this.liv.solido(Math.floor(P.x - dir * 1.2), Math.floor(P.y - 2));
      if (!riparo) { const f = this.vento.forza * (P.stato === 'aria' ? 1 : P.stato === 'accovacciato' ? 0.25 : 0.7); const prima = P.x; P.muoviX(f * dt); if (P.x !== prima && P.aTerra && !P.aTerraOra()) P.x = prima; }   // a terra ci si regge sul bordo: il vento conta nei salti
    }
    // le anime travolte e le folate
    if (k > 0.2 && Math.random() < dt * 30 * k) this.part.push({ x: P.x - dir * 13 + rnd(-2, 2), y: P.y + rnd(-9, 2), vx: dir * rnd(10, 16), vy: rnd(-0.6, 0.6), vita: rnd(1.2, 2), max: 2, col: V.colore || '220,225,240', r: rnd(0.01, 0.025), g: 0, scia: 1 });
  }
  passoTrappola(tr, dt) {
    const P = this.P, vicino = Math.abs(tr.x - P.x) < 12;
    const corpo = (x0, y0, x1, y1) => !P.morto && P.x + P.hw > x0 && P.x - P.hw < x1 && P.y > y0 && P.y - P.hh < y1;
    if (tr.tipo === 'spuntoni') {
      const per = 2.6, t = (this.tempo / per + tr.fase) % 1;
      const su = t < 0.55 ? 0 : t < 0.6 ? (t - 0.55) / 0.05 : t < 0.93 ? 1 : 1 - (t - 0.93) / 0.07;
      if (su > 0.5 && tr.su <= 0.5 && vicino) sfx('spuntoni');
      tr.su = su;
      if (su > 0.6 && corpo(tr.cx + 0.1, tr.cy + 0.35, tr.cx + 0.9, tr.cy + 1)) { if (P.ferisci(30, tr.x, 'spuntoni') !== 'no') this.sangue(P.x, P.y - 0.4, 8); }
    } else if (tr.tipo === 'lama') {
      // ghigliottina: scende di colpo, risale piano. Occupa due blocchi sopra il pavimento
      const per = 2.4, t = (this.tempo / per + tr.fase) % 1;
      const giu = t < 0.62 ? 0 : t < 0.68 ? (t - 0.62) / 0.06 : t < 0.78 ? 1 : 1 - (t - 0.78) / 0.22;
      if (giu > 0.05 && tr.giu <= 0.05 && vicino) sfx('lama');
      tr.giu = giu;
      const fondo = tr.cy - 1 + giu * 2;          // bordo inferiore della lama
      if (giu > 0.35 && corpo(tr.cx + 0.3, fondo - 0.6, tr.cx + 0.7, fondo)) { if (P.ferisci(45, tr.x, 'lama') !== 'no') { this.sangue(P.x, P.y - 1, 14); P.vx = -P.dir * 4; } }
    } else if (tr.tipo === 'fiamma') {
      const per = 3.2, t = (this.tempo / per + tr.fase) % 1;
      const on = t < 0.5 ? 0 : t < 0.6 ? -1 : 1;     // -1 = avviso (sbuffi)
      if (on === 1 && tr.on !== 1 && vicino) sfx('fiamma');
      tr.on = on;
      if (on === 1 && corpo(tr.cx + 0.15, tr.cy + 1 - 2.6, tr.cx + 0.85, tr.cy + 1)) P.ferisci(25, tr.x, 'fuoco');
      if (on !== 0 && Math.random() < dt * (on === 1 ? 50 : 8)) this.part.push({ x: tr.x + rnd(-0.2, 0.2), y: tr.cy + 1, vx: rnd(-0.4, 0.4), vy: on === 1 ? rnd(-7, -4) : rnd(-2, -1), vita: rnd(0.25, 0.5), max: 0.5, col: '255,' + Math.floor(rnd(90, 190)) + ',40', r: rnd(0.08, 0.18), g: 0, add: 1 });
    } else if (tr.tipo === 'macigno') {
      // «voltando pesi per forza di poppa»: rotola fino a un muro e torna indietro
      if (Math.abs(tr.x - P.x) > 30) return;
      const L = this.liv, nx = tr.x + tr.vx * dt, fr = nx + Math.sign(tr.vx) * tr.r;
      const muro = L.solido(Math.floor(fr), Math.floor(tr.y)) || !L.solido(Math.floor(fr), Math.floor(tr.y + tr.r + 0.1));
      if (muro) { tr.vx = -tr.vx; if (vicino) { sfx('crollo'); this.scossa = Math.max(this.scossa, 0.15); } this.detriti(tr.x + Math.sign(-tr.vx) * tr.r, tr.y + 0.4, 5); }
      else tr.x = nx;
      tr.rot += tr.vx * dt / tr.r;
      if (!P.morto && Math.abs(P.x - tr.x) < tr.r + P.hw * 0.7 && P.y > tr.y - tr.r + 0.15 && P.y - P.hh < tr.y + tr.r) {
        if (P.ferisci(35, tr.x, 'masso') !== 'no') { this.sangue(P.x, P.y - 1, 10); P.vx = Math.sign(tr.vx) * 5; }
      }
    } else if (tr.tipo === 'cade') {
      // grandine (Golosi) o dilatate falde di fuoco (Sabbione) dal soffitto
      const fuoco = this.zona.caduta === 'fuoco';
      if (Math.abs(tr.x - P.x) < 16) {
        tr.prossima -= dt;
        if (tr.prossima <= 0) { tr.prossima = rnd(0.5, 1.1); tr.pezzi.push({ x: tr.cx + rnd(0.15, 0.85) + Math.round(rnd(-1, 1)), y: tr.cy + 1, vy: rnd(2, 4), rot: rnd(6) }); }
      }
      for (let i = tr.pezzi.length - 1; i >= 0; i--) {
        const g = tr.pezzi[i]; g.vy = Math.min(g.vy + 22 * dt, fuoco ? 7 : 14); g.y += g.vy * dt; g.rot += dt * 4;
        if (fuoco && Math.random() < dt * 20) this.part.push({ x: g.x, y: g.y - 0.2, vx: rnd(-0.3, 0.3), vy: rnd(-1, 0), vita: 0.3, max: 0.3, col: '255,160,50', r: 0.05, g: 0, add: 1 });
        if (!P.morto && Math.abs(P.x - g.x) < P.hw + 0.12 && g.y > P.y - P.hh && g.y < P.y) { P.ferisci(fuoco ? 12 : 10, g.x, fuoco ? 'fuoco' : 'grandine'); tr.pezzi.splice(i, 1); continue; }
        if (this.liv.solido(Math.floor(g.x), Math.floor(g.y + 0.1)) || this.liv.tile(Math.floor(g.x), Math.floor(g.y)) === '~' || g.y > this.liv.h) {
          for (let k = 0; k < 5; k++) this.part.push({ x: g.x, y: Math.floor(g.y + 0.1), vx: rnd(-1.5, 1.5), vy: rnd(-2.5, -0.5), vita: rnd(0.2, 0.45), max: 0.45, col: fuoco ? '255,150,40' : '220,235,255', r: rnd(0.02, 0.05), g: 14, add: fuoco ? 1 : 0 });
          tr.pezzi.splice(i, 1);
        }
      }
    } else if (tr.tipo === 'stalattite') {
      if (tr.stato === 'appesa') { if (Math.abs(P.x - tr.x) < 1.3 && P.y > tr.cy + 1 && P.y - tr.cy < 9 && !P.morto) { tr.stato = 'trema'; tr.t = 0; sfx('scricchiola'); } }
      else if (tr.stato === 'trema') { tr.t += dt; if (tr.t > 0.35) { tr.stato = 'cade'; } }
      else if (tr.stato === 'cade') {
        tr.vy += 34 * dt; tr.y += tr.vy * dt;
        if (corpo(tr.cx + 0.25, tr.y, tr.cx + 0.75, tr.y + 0.9)) { P.ferisci(30, tr.x, 'pietra'); tr.stato = 'rotta'; this.detriti(tr.x, tr.y + 0.5, 10); sfx('crollo'); }
        else if (this.liv.solido(tr.cx, Math.floor(tr.y + 0.9))) { tr.stato = 'rotta'; this.detriti(tr.x, tr.y + 0.6, 12); sfx('crollo'); }
      }
    }
  }
  /* dopo la morte: si riparte dall'ultimo punto di ripresa */
  rinasci() {
    const r = this.ripresa; this.P.metti(r.x, r.y, r.dir); this.P.energia = 0;
    if (this.guida) this.guida.riparti();
    this.liv.ripristinaCrolli(); this.crolli.clear(); this.massi.length = 0;
    for (const tr of this.trappole) if (tr.tipo === 'stalattite' && tr.stato === 'rotta') { tr.stato = 'appesa'; tr.y = tr.cy; tr.vy = 0; }
    // i nemici vivi tornano a casa
    for (const n of this.nemici) { if (n.morto) continue; if (n.ripristina) { n.ripristina(); continue; } n.x = n.casaX; n.y = n.casaY; n.stato = 'ronda'; n.t = 0; n.cool = 1; n.vx = n.vy = 0; }
    this.boss = null; this.effetti.length = 0; this.fermo = 0; this.lento = 0;
  }
}
