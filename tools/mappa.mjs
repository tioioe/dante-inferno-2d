// Stampa una mappa in testo: node tools/mappa.mjs <zona> [x0] [x1]
import { MAPPE } from '../storie/inferno/livelli.js';
const m = MAPPE[process.argv[2] || 'antinferno'];
if (!m) { console.log('zone: ' + Object.keys(MAPPE).join(', ')); process.exit(1); }
const r = m.righe; const x0 = +(process.argv[3] || 0), x1 = +(process.argv[4] || r[0].length);
console.log('     ' + Array.from({ length: x1 - x0 }, (_, i) => ((x0 + i) % 10 === 0 ? String(((x0 + i) / 10) % 10) : ' ')).join(''));
r.forEach((s, y) => console.log(String(y).padStart(3) + '  ' + s.slice(x0, x1)));
