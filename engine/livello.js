/* ============================================================
   livello.js — la mappa a blocchi di una zona.
   Un blocco = 1 unità. Coordinate: x verso destra, y verso il BASSO.
   Legenda dei caratteri (vedi anche storie/inferno/livelli.js):
     #  roccia            B  muro di mattoni      =  lastra di pietra
     x  pavimento che crolla                        I  ghiaccio (solido, scivola)
     D  porta (si apre con la domanda)  G  cancello del castello
     O  macigno (sparisce con la domanda)  P  ponte (compare con la domanda)
     |  parete scalabile (radici, appigli)  ^  spuntoni fissi (mortali)
     ~  fiume / lava (mortale)          _  erba (decorazione sul pavimento)
     %  fango (solido, rallenta: niente salto in corsa)
   Entità (il carattere viene tolto dalla griglia):
     S partenza  X uscita  ? lapide con domanda  a manufatto  w pozione magica
     e nemico piccolo (vespa/diavoletto)  E demone guardiano  C campione  o ombra
     k braciere (punto di ripresa)  t torcia  s scheletro  c catene  n anime (decoro)
     ! spuntoni a tempo  / lama  * getto di fuoco  v stalattite che cade
     r masso che rotola avanti e indietro   g dal soffitto cade grandine o fuoco
     q pedana a pressione (Dante o Virgilio)   J grata di ferro (la apre la pedana più vicina)
   ============================================================ */
export const SOLIDI = new Set(['#', 'B', '=', 'x', 'I', 'D', 'G', 'O', 'H', '%', 'J']);   // H = ponte abbassato
const ENTITA = new Set(['S', 'X', '?', 'a', 'w', 'e', 'E', 'C', 'o', 'k', 't', 's', 'c', 'n', '!', '/', '*', 'v', 'r', 'g', 'q']);
const GRUPPI = { D: 'porta', G: 'cancello', O: 'masso', P: 'ponte', J: 'grata' };

/* pennello per disegnare le mappe con comandi invece che a mano */
export function disegnaMappa(w, h, fn) {
  const g = Array.from({ length: h }, () => Array(w).fill(' '));
  const ok = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const p = {
    w, h,
    put(x, y, c) { if (ok(x, y)) g[y][x] = c; },
    fill(x0, y0, x1, y1, c = '#') { for (let y = Math.min(y0, y1); y <= Math.max(y0, y1); y++) for (let x = Math.min(x0, x1); x <= Math.max(x0, x1); x++) p.put(x, y, c); },
    clear(x0, y0, x1, y1) { p.fill(x0, y0, x1, y1, ' '); },
    /* pavimento: piena roccia dalla riga y fino in fondo */
    suolo(x0, x1, y, c = '#') { p.fill(x0, y, x1, h - 1, c); },
    /* soffitto: roccia dalla cima fino alla riga y */
    volta(x0, x1, y, c = '#') { p.fill(x0, 0, x1, y, c); },
    riga(x, y, s) { for (let i = 0; i < s.length; i++) if (s[i] !== '.') p.put(x + i, y, s[i]); },
    get: (x, y) => ok(x, y) ? g[y][x] : '#'
  };
  fn(p);
  return g.map(r => r.join(''));
}

/* ritocca una mappa già disegnata con lo stesso pennello (per aggiungere vie) */
export function ritoccaMappa(righe, fn) {
  const w = Math.max(...righe.map(r => r.length));
  return disegnaMappa(w, righe.length, p => { righe.forEach((r, y) => { for (let x = 0; x < r.length; x++) p.put(x, y, r[x]); }); fn(p); });
}

export class Livello {
  constructor(def) {
    this.def = def;
    const righe = def.righe;
    this.h = righe.length; this.w = Math.max(...righe.map(r => r.length));
    this.t = righe.map(r => (r + ' '.repeat(this.w)).slice(0, this.w).split(''));
    this.orig = this.t.map(r => r.slice());
    this.entita = [];
    this.visto = new Uint8Array(this.w * this.h);
    this.cambiati = [];          // blocchi modificati (per il disegno)
    this.lapidi = [];
    this.gruppi = [];
    let partenza = null;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.t[y][x];
      if (!ENTITA.has(c)) continue;
      this.t[y][x] = ' '; this.orig[y][x] = ' ';
      const e = { tipo: c, x: x + 0.5, y: y + 1, cx: x, cy: y, id: c + x + '_' + y };
      if (c === 'S') partenza = e; else this.entita.push(e);
    }
    this.partenza = partenza || { x: 2.5, y: this.h - 2 };
    // gruppi di porte/macigni/ponti: blocchi uguali collegati
    const preso = new Set();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      const c = this.t[y][x]; if (!GRUPPI[c] || preso.has(x + ',' + y)) continue;
      const celle = [], coda = [[x, y]]; preso.add(x + ',' + y);
      while (coda.length) { const [a, b] = coda.pop(); celle.push([a, b]); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = (a + dx) + ',' + (b + dy); if (!preso.has(k) && this.tile(a + dx, b + dy) === c) { preso.add(k); coda.push([a + dx, b + dy]); } } }
      const xs = celle.map(c => c[0]), ys = celle.map(c => c[1]);
      this.gruppi.push({ tipo: GRUPPI[c], car: c, celle, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), aperto: false });
    }
    // le lapidi in ordine di percorso (da sinistra a destra), ciascuna col suo gruppo più vicino
    const lap = this.entita.filter(e => e.tipo === '?').sort((a, b) => a.x - b.x);
    lap.forEach((e, i) => {
      const over = (def.lapidi && def.lapidi[i]) || {};
      let best = null, bd = 1e9;
      for (const g of this.gruppi) { if (g.lapide || g.tipo === 'grata') continue; const gx = (g.x0 + g.x1) / 2 + 0.5, gy = (g.y0 + g.y1) / 2; const d = Math.abs(gx - e.x) + Math.abs(gy - e.y) * 0.5; if (d < bd) { bd = d; best = g; } }
      if (over.tipo === 'barca' || over.nessunGruppo || bd > 16) best = null;
      if (best) best.lapide = e;
      e.n = i; e.gruppo = best; e.passaggio = over.tipo || (best ? best.tipo : 'barca'); e.risolta = false;
      this.lapidi.push(e);
    });
    // le pedane, ciascuna con la grata più vicina (una grata con due pedane è un sigillo da tenere in due)
    this.pedane = this.entita.filter(e => e.tipo === 'q');
    for (const g of this.gruppi) if (g.tipo === 'grata') g.pedane = [];
    for (const e of this.pedane) {
      let best = null, bd = 22;
      for (const g of this.gruppi) { if (g.tipo !== 'grata') continue; const gx = (g.x0 + g.x1) / 2 + 0.5, gy = (g.y0 + g.y1) / 2; const d = Math.abs(gx - e.x) + Math.abs(gy - e.y) * 0.5; if (d < bd) { bd = d; best = g; } }
      e.grata = best; if (best) best.pedane.push(e);
    }
  }
  tile(x, y) { if (x < 0 || x >= this.w || y >= this.h) return '#'; if (y < 0) return ' '; return this.t[y][x]; }
  solido(x, y) { return SOLIDI.has(this.tile(x, y)); }
  scalabile(x, y) { return this.tile(x, y) === '|'; }
  set(x, y, c) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.t[y][x] = c; this.cambiati.push([x, y]); }
  /* un rettangolo (in unità) tocca roccia? */
  urtaRett(x0, y0, x1, y1) {
    const a = Math.floor(x0), b = Math.floor(x1 - 1e-6), c = Math.floor(y0), d = Math.floor(y1 - 1e-6);
    for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) if (this.solido(x, y)) return true;
    return false;
  }
  /* c'è un carattere dato nel rettangolo? */
  tocca(x0, y0, x1, y1, ch) {
    const a = Math.floor(x0), b = Math.floor(x1 - 1e-6), c = Math.floor(y0), d = Math.floor(y1 - 1e-6);
    for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) if (this.tile(x, y) === ch) return true;
    return false;
  }
  /* apre il passaggio di un gruppo (porta, macigno, ponte) */
  apriGruppo(g) {
    if (!g || g.aperto) return; g.aperto = true;
    for (const [x, y] of g.celle) this.set(x, y, g.tipo === 'ponte' ? 'H' : ' ');
  }
  /* le grate a tempo si richiudono */
  chiudiGruppo(g) {
    if (!g || !g.aperto) return; g.aperto = false;
    for (const [x, y] of g.celle) this.set(x, y, g.car);
  }
  /* svela la mappa intorno a un punto (nebbia della mappa) */
  svela(px, py, r = 7) {
    const x0 = Math.max(0, Math.floor(px - r)), x1 = Math.min(this.w - 1, Math.ceil(px + r));
    const y0 = Math.max(0, Math.floor(py - r)), y1 = Math.min(this.h - 1, Math.ceil(py + r * 0.7));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const dx = x + 0.5 - px, dy = (y + 0.5 - py) / 0.7; if (dx * dx + dy * dy <= r * r) this.visto[y * this.w + x] = 1; }
  }
  /* ripristina i pavimenti crollati (alla ripresa dopo la morte, per non restare chiusi) */
  ripristinaCrolli() {
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.orig[y][x] === 'x' && this.t[y][x] !== 'x') this.set(x, y, 'x');
  }
  /* stato salvabile */
  stato() { return { gruppi: this.gruppi.map(g => g.aperto && (g.tipo !== 'grata' || !!g.bloccata)), lapidi: this.lapidi.map(l => l.risolta), visto: Array.from(this.visto).join('') }; }
  ripristina(s) {
    if (!s) return;
    (s.gruppi || []).forEach((a, i) => { if (a && this.gruppi[i]) this.apriGruppo(this.gruppi[i]); });
    (s.lapidi || []).forEach((r, i) => { if (this.lapidi[i]) this.lapidi[i].risolta = !!r; });
    if (s.visto && s.visto.length === this.visto.length) for (let i = 0; i < this.visto.length; i++) this.visto[i] = s.visto.charCodeAt(i) === 49 ? 1 : 0;
  }
}
