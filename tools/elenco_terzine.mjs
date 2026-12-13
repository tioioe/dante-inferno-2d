/* elenco_terzine.mjs — scrive in JSON tutte le terzine che non hanno una registrazione:
   quelle del nastro senza audio, i versi delle lapidi, di Lucifero e dell'uscita.
   Uso: node tools/elenco_terzine.mjs > tools/terzine_da_leggere.json */
import { NASTRO } from '../storie/inferno/nastro.js';
import { DOMANDE, LUCIFERO, USCITA } from '../storie/inferno/domande.js';
const tutte = [...NASTRO];
for (const lista of [...Object.values(DOMANDE), LUCIFERO]) for (const d of lista) if (d.versi && typeof d.versi === 'object') tutte.push(d.versi);
tutte.push(USCITA);
const visti = new Map();
for (const t of tutte) {
  const k = t.c + '.' + t.n;
  if (visti.has(k)) { if (visti.get(k).v.join('|') !== t.v.join('|')) console.error('ATTENZIONE: testi diversi per ' + k); continue; }
  visti.set(k, t);
}
const fuori = [...visti.entries()].filter(([, t]) => !t.a).map(([k, t]) => ({ k, c: t.c, n: t.n, v: t.v }));
console.log(JSON.stringify(fuori, null, 1));
console.error(fuori.length + ' terzine da leggere');
