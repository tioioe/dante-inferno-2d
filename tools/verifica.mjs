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
import { INCONTRI } from '../storie/inferno/incontri.js';
import { PERSONAGGI, postoPersonaggio } from '../engine/personaggi.js';
import { SPECIALI } from '../storie/inferno/speciali.js';
import { assegnaSpeciali } from '../engine/speciali.js';

const MORTALI = new Set(['^', '~']);
const CADUTA_MAX = 7;          // righe: appendendosi al bordo e lasciandosi andare si sopravvive

function verifica(zona, chiuso = -1) {
  const L = new Livello(zona.mappa);
  // le lapidi speciali (chiave, due mani, sigillo di sangue), coi posti dei personaggi da non occupare
  const occupati = (INCONTRI[zona.id] || []).map(d => postoPersonaggio(L, d)).filter(Boolean);
  assegnaSpeciali(L, SPECIALI[zona.id], occupati);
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
  // un demone si raggiunge se Dante arriva dove sta o dove cade (quelli in volo scendono loro verso Dante)
  const raggiuntoNemico = (vis, e) => {
    if (raggiunto(vis, e)) return true;
    let cy = e.cy; while (cy < L.h - 1 && !L.solido(e.cx, cy + 1)) cy++;
    for (let dx = -2; dx <= 2; dx++) if (vis.has('S' + (e.cx + dx) + ',' + cy)) return true;
    for (const k of vis) if (k[0] === 'S') { const [x, y] = k.slice(1).split(',').map(Number); if (Math.abs(x - e.cx) <= 4 && e.cy <= y && y - e.cy <= 5) return true; }
    return false;
  };
  const raggiunto = (vis, e) => { for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 0; dy++) if (vis.has('S' + (e.cx + dx) + ',' + (e.cy + dy))) return true; return false; };
  const apri = g => { for (const [x, y] of g.celle) t[y][x] = g.tipo === 'ponte' ? 'H' : ' '; g.aperto = true; };
  let vis, giro = 0, ordine = [];
  while (true) {
    vis = bfs(start); giro++;
    let nuove = false;
    // una lapide speciale si apre solo se si arriva anche al demone con la chiave, ai guardiani o al pulsante
    const pronta = l => { const s = l.speciale; if (!s) return true; if (s.tipo === 'chiave') return raggiuntoNemico(vis, s.portatore); if (s.tipo === 'guardiani') return s.guardiani.every(e => raggiuntoNemico(vis, e)); if (s.tipo === 'coppia') return raggiunto(vis, s.pulsante); return true; };
    for (const l of L.lapidi) if (!l.fatto && raggiunto(vis, l) && pronta(l)) { l.fatto = true; ordine.push(l.n + 1); if (l.gruppo && l.n !== chiuso) { apri(l.gruppo); nuove = true; } }
    // grate: si aprono quando tutte le loro pedane sono raggiungibili (Virgilio segue Dante e può tenerne una)
    for (const g of L.gruppi) if (g.tipo === 'grata' && !g.aperto && g.pedane.length && g.pedane.every(p => raggiunto(vis, p))) { apri(g); nuove = true; ordine.push('J' + g.x0); }
    if (!nuove || giro > 20) break;
  }
  const ent = L.entita;
  const uscita = ent.find(e => e.tipo === 'X');
  if (chiuso >= 0) { const fine = uscita || L.lapidi.find((l, i) => l.passaggio === 'barca' || (zona.mappa.lapidi && zona.mappa.lapidi[i] && zona.mappa.lapidi[i].uscita)); return !!fine && raggiunto(vis, fine); }
  const legami = L.lapidi.map(l => `${l.n + 1}@${l.cx}→${l.gruppo ? l.gruppo.tipo + '@' + l.gruppo.x0 : l.passaggio}`).join('  ');
  const res = { legami, zona: zona.id, w: W, h: H, lapidi: L.lapidi.length, ordine, problemi: [], avvisi: [] };
  for (const l of L.lapidi) if (!l.fatto) res.problemi.push(`lapide ${l.n + 1} (${l.cx},${l.cy}) ${l.speciale ? 'speciale (' + l.speciale.tipo + ') non apribile' : 'irraggiungibile'}`);
  for (const l of L.lapidi) if (l.specialeMancato) res.problemi.push(`lapide ${l.n + 1}: speciale «${l.specialeMancato}» senza demone, guardiani o posto per il pulsante`);
  res.speciali = L.lapidi.filter(l => l.speciale).map(l => `${l.n + 1}:${l.speciale.tipo}${l.speciale.portatore ? '(' + l.speciale.portatore.tipo + '@' + l.speciale.portatore.cx + ')' : l.speciale.pulsante ? '(@' + l.speciale.pulsante.cx + ')' : l.speciale.guardiani ? '(' + l.speciale.guardiani.length + ')' : ''}`);
  res.custodi = (INCONTRI[zona.id] || []).filter(d => d.custode).map(d => `${d.lapide + 1}:${d.chi}`);
  for (const g of L.gruppi) if (g.tipo === 'grata') {
    if (!g.pedane.length) res.problemi.push(`grata (${g.x0},${g.y0}) senza pedana`);
    else if (!g.aperto) res.problemi.push(`grata (${g.x0},${g.y0}) mai aperta`);
    if (g.pedane.length > 1 && zona.senzaGuida) res.problemi.push(`sigillo a due pedane (${g.x0},${g.y0}) in una zona senza Virgilio`);
  }
  res.grate = L.gruppi.filter(g => g.tipo === 'grata').map(g => `${g.pedane.length > 1 ? 'sigillo' : 'grata'}@${g.x0},${g.y0}`);
  // più vie: le lapidi la cui porta (o ponte, macigno…) si può aggirare per un'altra strada
  res.aggirabili = L.lapidi.filter(l => l.gruppo && verifica(zona, l.n)).map(l => l.n + 1);
  // gli incontri: ognuno deve avere un posto davanti alla sua lapide, raggiungibile
  for (const d of INCONTRI[zona.id] || []) {
    const L0 = new Livello(zona.mappa), pos = postoPersonaggio(L0, d);
    if (!PERSONAGGI[d.chi]) res.problemi.push(`personaggio ${d.chi} senza modello`);
    else if (!pos) res.problemi.push(`personaggio ${d.chi}: nessun posto davanti alla lapide ${d.lapide + 1}`);
    else if (!raggiunto(vis, { cx: Math.floor(pos.x), cy: pos.y - 1 })) res.problemi.push(`personaggio ${d.chi} irraggiungibile`);
    else res.incontri = (res.incontri || []).concat(d.chi);
  }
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
  if (r.incontri) console.log('     incontri: ' + r.incontri.join(', '));
  if (r.grate && r.grate.length) console.log('     pedane: ' + r.grate.join(', '));
  if (r.speciali && r.speciali.length) console.log('     lapidi speciali: ' + r.speciali.join(', '));
  if (r.custodi && r.custodi.length) console.log('     si aprono parlando: ' + r.custodi.join(', '));
  console.log('     più vie: ' + (r.aggirabili.length ? 'si può evitare la lapide ' + r.aggirabili.join(', ') : 'nessuna lapide si può evitare'));
  for (const p of r.problemi) console.log('     ✗ ' + p);
  for (const a of r.avvisi) console.log('     · ' + a);
}
process.exit(tutto ? 0 : 1);
