/* ============================================================
   verifica.mjs — controlla che una zona si possa finire.
   Simula (in modo prudente) le mosse di Dante sulla griglia:
   camminare, cadere (anche appendendosi al bordo), salto da fermo
   ai bordi fino a 3 blocchi, salto in corsa sulle buche, radici '|'.
   Le lapidi aprono il loro passaggio quando sono raggiungibili.
   Uso:  node tools/verifica.mjs            (tutte le zone)
         node tools/verifica.mjs limbo      (una zona)
   ============================================================ */
import { Livello, SOLIDI } from '../engine/livello.js';
import * as LIVELLI from '../storie/inferno/livelli.js';

const MORTALI = new Set(['^', '~']);
const CADUTA_MAX = 7;          // righe: appendendosi al bordo e lasciandosi andare si sopravvive

function verifica(zona) {
  const L = new Livello(zona.mappa);
  const W = L.w, H = L.h;
  const t = L.t.map(r => r.slice());
  const tile = (x, y) => (x < 0 || x >= W || y >= H) ? '#' : y < 0 ? ' ' : t[y][x];
  const solido = (x, y) => SOLIDI.has(tile(x, y));
  const mortale = (x, y) => MORTALI.has(tile(x, y));
  const libero = (x, y) => !solido(x, y) && !mortale(x, y);
  const scala = (x, y) => tile(x, y) === '|';
  const inPiedi = (x, y) => x >= 0 && x < W && libero(x, y) && libero(x, y - 1) && solido(x, y + 1);
  const fango = (x, y) => tile(x, y + 1) === '%';

  // caduta da (x,y) (cella libera): dove si arriva?
  function cadi(x, y, out) {
    for (let yy = y; yy < H; yy++) {
      if (!libero(x, yy)) return;                      // mortale o roccia: niente
      if (scala(x, yy)) { out.push(['C', x, yy, 0]); return; }
      if (solido(x, yy + 1)) { const h = yy - y; if (h <= CADUTA_MAX) out.push(['S', x, yy, h]); return; }
    }
  }
  function vicini(n) {
    const [k, x, y] = n, out = [];
    if (k === 'S') {
      for (const d of [-1, 1]) {
        // camminare / cadere giù dal bordo
        if (libero(x + d, y) && libero(x + d, y - 1)) { if (inPiedi(x + d, y)) out.push(['S', x + d, y, 0]); else cadi(x + d, y, out); }
        // radici che partono dal bordo
        if (scala(x + d, y + 1) && libero(x + d, y)) out.push(['C', x + d, y + 1, 0]);
        // salto da fermo: aggrapparsi a un bordo 1-3 blocchi più su
        for (let r = 1; r <= 3; r++) {
          let ok = true; for (let yy = y - 1; yy >= y - r - 1; yy--) if (!libero(x, yy)) ok = false;
          if (ok && inPiedi(x + d, y - r)) { out.push(['S', x + d, y - r, 0]); break; }
          if (!ok) break;
        }
        // salto in corsa sopra una buca (o su una sporgenza poco più alta/bassa)
        const kmax = fango(x, y) ? 2 : 5;
        for (let k = 2; k <= kmax; k++) {
          let ok = true;
          for (let i = 1; i < k; i++) for (let yy = y - 2; yy <= y; yy++) if (!libero(x + d * i, yy)) ok = false;
          if (!ok) break;
          for (let dy = -1; dy <= 4; dy++) {
            if (k === 5 && dy < 2) continue;
            if (dy === -1 && (k > 4 || !libero(x + d * k, y - 3))) continue;
            let giu = true; for (let yy = y - 2; yy < y + dy; yy++) if (!libero(x + d * k, yy)) giu = false;
            if (!giu) continue;
            if (inPiedi(x + d * k, y + dy)) out.push(['S', x + d * k, y + dy, 0]);
          }
        }
      }
      if (scala(x, y) || scala(x, y - 1)) out.push(['C', x, scala(x, y) ? y : y - 1, 0]);
      // salto verticale dritto in un pozzo di radici sopra la testa
      for (let r = 2; r <= 3; r++) if (scala(x, y - r) && libero(x, y - 1)) out.push(['C', x, y - r, 0]);
    } else {
      if (scala(x, y - 1)) out.push(['C', x, y - 1, 0]);
      if (scala(x, y + 1)) out.push(['C', x, y + 1, 0]);
      else if (libero(x, y + 1)) cadi(x, y + 1, out);    // lasciarsi andare in fondo
      if (inPiedi(x, y)) out.push(['S', x, y, 0]);
      for (const d of [-1, 1]) {
        if (inPiedi(x + d, y)) out.push(['S', x + d, y, 0]);
        if (!scala(x, y - 1) && inPiedi(x + d, y - 1)) out.push(['S', x + d, y - 1, 0]);    // in cima si sale sul bordo
      }
    }
    return out;
  }
  const chiave = n => n[0] + n[1] + ',' + n[2];
  function bfs(da) {
    const visti = new Map(); const coda = [da]; visti.set(chiave(da), { n: da, h: 0 });
    while (coda.length) { const n = coda.shift(); for (const m of vicini(n)) { const k = chiave(m); if (!visti.has(k)) { visti.set(k, { n: m, h: m[3] }); coda.push(m); } } }
    return visti;
  }
  const P = L.partenza; const start = ['S', Math.floor(P.x), Math.round(P.y) - 1, 0];
  const raggiunto = (vis, e) => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 0; dy++) if (vis.has('S' + (e.cx + dx) + ',' + (e.cy + dy))) return true; return false; };
  const apri = g => { for (const [x, y] of g.celle) t[y][x] = g.tipo === 'ponte' ? 'H' : ' '; g.aperto = true; };
  let vis, giro = 0, ordine = [];
  while (true) {
    vis = bfs(start); giro++;
    let nuove = false;
    for (const l of L.lapidi) if (!l.fatto && raggiunto(vis, l)) { l.fatto = true; ordine.push(l.n + 1); if (l.gruppo) { apri(l.gruppo); nuove = true; } }
    if (!nuove || giro > 20) break;
  }
  const ent = L.entita;
  const uscita = ent.find(e => e.tipo === 'X');
  const legami = L.lapidi.map(l => `${l.n + 1}@${l.cx}→${l.gruppo ? l.gruppo.tipo + '@' + l.gruppo.x0 : l.passaggio}`).join('  ');
  const res = { legami, zona: zona.id, w: W, h: H, lapidi: L.lapidi.length, ordine, problemi: [], avvisi: [] };
  for (const l of L.lapidi) if (!l.fatto) res.problemi.push(`lapide ${l.n + 1} (${l.cx},${l.cy}) irraggiungibile`);
  for (const e of ent) if (e.tipo === 'a' && !raggiunto(vis, e)) res.problemi.push(`manufatto (${e.cx},${e.cy}) irraggiungibile`);
  for (const e of ent) if (e.tipo === 'w' && !raggiunto(vis, e)) res.avvisi.push(`pozione (${e.cx},${e.cy}) irraggiungibile`);
  for (const e of ent) if (e.tipo === 'k' && !raggiunto(vis, e)) res.avvisi.push(`braciere (${e.cx},${e.cy}) irraggiungibile`);
  const barca = L.lapidi.find((l, i) => l.passaggio === 'barca' || (zona.mappa.lapidi && zona.mappa.lapidi[i] && zona.mappa.lapidi[i].uscita));
  const fine = uscita || barca;
  if (!fine) res.problemi.push('nessuna uscita (X) né lapide di passaggio');
  else if (!raggiunto(vis, fine)) res.problemi.push(`uscita (${fine.cx},${fine.cy}) irraggiungibile`);
  // trappole: posti raggiungibili da cui non si arriva più all'uscita (senza morire)
  if (fine) {
    let chiusi = 0, esempio = null;
    const cache = new Map();
    for (const [k, v] of vis) {
      if (v.n[0] !== 'S') continue;
      const da = bfs(v.n); if (!raggiunto(da, fine)) { chiusi++; if (!esempio) esempio = k; }
      if (chiusi > 40) break;
    }
    if (chiusi) res.problemi.push(`${chiusi} posti senza ritorno, per esempio ${esempio}`);
  }
  // cadute che fanno male
  let male = 0; for (const [, v] of vis) if (v.h > 4) male++;
  if (male) res.avvisi.push(`${male} cadute da più di 4 blocchi (fanno male)`);
  return res;
}

const solo = process.argv[2] && process.argv[2] !== '-v' ? process.argv[2] : null;
let tutto = true;
const zone = Object.entries(LIVELLI.MAPPE).map(([id, mappa]) => ({ id, mappa }));
for (const z of zone) {
  if (solo && z.id !== solo) continue;
  const r = verifica(z);
  const ok = !r.problemi.length;
  if (!ok) tutto = false;
  console.log(`${ok ? 'OK ' : 'NO '} ${r.zona.padEnd(12)} ${r.w}x${r.h}  lapidi ${r.lapidi} (ordine ${r.ordine.join(' ')})`);
  if (process.argv.includes('-v')) console.log('     ' + r.legami);
  for (const p of r.problemi) console.log('     ✗ ' + p);
  for (const a of r.avvisi) console.log('     · ' + a);
}
process.exit(tutto ? 0 : 1);
