/* ============================================================
   figura.js — figure animate a scheletro (Dante e i demoni),
   disegnate a mano sul canvas, niente immagini.
   Unità: blocchi. Origine = punto fra i piedi a terra, y verso il basso.
   Angoli in gradi: arti 0 = giù, +90 = avanti, 180 = su; busto 0 = dritto, + = piegato in avanti.
   Arti "A" = lato verso chi guarda (davanti), "P" = lato lontano (dietro).
   ============================================================ */
import { lerp, clamp } from './util.js';

const R = Math.PI / 180;
export const L = { busto: 0.56, collo: 0.05, testa: 0.135, braccio: 0.29, avamb: 0.27, coscia: 0.42, gamba: 0.42, piede: 0.16 };
const CHIAVI = ['h', 'tor', 'tes', 'bA', 'aA', 'bP', 'aP', 'cA', 'gA', 'cP', 'gP', 'sp', 'rot', 'ox', 'oy'];
const BASE = { h: 0.86, tor: 0, tes: 0, bA: 4, aA: 10, bP: -4, aP: 6, cA: 3, gA: 1, cP: -3, gP: -2, sp: null, rot: 0, ox: 0, oy: 0, terra: 1 };
const P = o => ({ ...BASE, ...o });

/* ---------- libreria di pose ---------- */
export const POSE = {
  fermo: P({}),
  fermo2: P({ tor: 2, bA: 6, aA: 14, bP: -6, aP: 4 }),
  // corsa: 4 chiavi, la 3 e la 4 sono le prime due a lati scambiati
  corsa: [
    P({ h: 0.82, tor: 12, tes: -6, cA: 38, gA: 14, cP: -30, gP: -78, bA: -38, aA: -4, bP: 42, aP: 96 }),
    P({ h: 0.88, tor: 10, tes: -4, cA: 8, gA: -6, cP: 24, gP: -48, bA: -4, aA: 30, bP: 6, aP: 44 })
  ],
  passo: [  // camminata (con la spada sguainata si usa guardia+passo)
    P({ h: 0.85, tor: 4, cA: 22, gA: 8, cP: -18, gP: -30, bA: -16, aA: 0, bP: 16, aP: 30 }),
    P({ h: 0.87, tor: 4, cA: 2, gA: -4, cP: 12, gP: -28, bA: 0, aA: 14, bP: 2, aP: 16 })
  ],
  accovacciato: P({ h: 0.56, tor: 30, tes: -18, cA: 92, gA: -18, cP: 52, gP: -62, bA: 36, aA: 60, bP: 20, aP: 50 }),
  slancio: P({ h: 0.62, tor: 26, tes: -14, cA: 70, gA: -20, cP: 40, gP: -60, bA: -30, aA: 0, bP: -20, aP: 10 }),
  saltoSu: P({ terra: 0, h: 0.9, tor: -4, tes: -14, cA: 10, gA: -6, cP: -8, gP: -20, bA: 170, aA: 176, bP: 160, aP: 170 }),
  saltoLungo: P({ terra: 0, h: 0.86, tor: 16, tes: -8, cA: 70, gA: 10, cP: -40, gP: -88, bA: 120, aA: 150, bP: -50, aP: -20 }),
  caduta: P({ terra: 0, h: 0.9, tor: -6, tes: 8, cA: 20, gA: -20, cP: -10, gP: -40, bA: 130, aA: 160, bP: 110, aP: 150 }),
  atterra: P({ h: 0.6, tor: 26, tes: -10, cA: 80, gA: -16, cP: 46, gP: -58, bA: 40, aA: 70, bP: 30, aP: 60 }),
  appeso: P({ terra: 0, h: 0.86, tor: -2, tes: -10, cA: 6, gA: 2, cP: -6, gP: -12, bA: 176, aA: 178, bP: 172, aP: 178 }),
  tirasu: P({ terra: 0, h: 0.86, tor: 8, tes: -4, cA: 40, gA: -10, cP: -10, gP: -40, bA: 110, aA: 175, bP: 100, aP: 170 }),
  ginocchio: P({ terra: 0, h: 0.86, tor: 48, tes: -10, cA: 100, gA: -20, cP: 30, gP: -70, bA: 30, aA: 80, bP: 20, aP: 70 }),
  guardia: P({ h: 0.8, tor: 6, tes: -4, cA: 26, gA: 6, cP: -24, gP: -14, bA: 58, aA: 84, bP: 100, aP: 150, sp: 64 }),
  caricaColpo: P({ h: 0.8, tor: -4, tes: -6, cA: 22, gA: 4, cP: -26, gP: -16, bA: 160, aA: 176, bP: 60, aP: 110, sp: 205 }),
  fendente: P({ h: 0.76, tor: 20, tes: 0, cA: 40, gA: 14, cP: -30, gP: -20, bA: 86, aA: 96, bP: -30, aP: 10, sp: 102 }),
  // il colpo che prosegue oltre il bersaglio (follow-through): lama in basso davanti, busto chino
  fendenteFine: P({ h: 0.72, tor: 26, tes: 4, cA: 46, gA: 16, cP: -34, gP: -22, bA: 62, aA: 42, bP: -38, aP: 4, sp: 36 }),
  parata: P({ h: 0.8, tor: 0, tes: -8, cA: 20, gA: 4, cP: -24, gP: -14, bA: 96, aA: 150, bP: 70, aP: 120, sp: 178 }),
  // il contraccolpo di una parata riuscita: indietro col busto, lama alta che vibra
  parataColpo: P({ h: 0.78, tor: -12, tes: -14, cA: 14, gA: 2, cP: -30, gP: -20, bA: 104, aA: 156, bP: 60, aP: 100, sp: 188 }),
  // pose dei grandi demoni (boss)
  ruggito: P({ h: 0.84, tor: -22, tes: -26, cA: 22, gA: 6, cP: -26, gP: -16, bA: 140, aA: 168, bP: 120, aP: 150, sp: 170 }),
  stordito: P({ h: 0.5, tor: 40, tes: 22, cA: 88, gA: 0, cP: -8, gP: -88, bA: 20, aA: 10, bP: 10, aP: 0, sp: 20 }),
  accucciato: P({ h: 0.58, tor: 34, tes: -20, cA: 84, gA: -14, cP: 44, gP: -60, bA: -40, aA: -10, bP: -30, aP: 0, sp: 250 }),
  affondo: P({ h: 0.7, tor: 38, tes: -24, cA: 70, gA: 20, cP: -50, gP: -30, bA: 92, aA: 90, bP: -60, aP: -30, sp: 90 }),
  lancio: P({ h: 0.82, tor: -10, tes: -10, cA: 24, gA: 6, cP: -26, gP: -16, bA: 176, aA: 190, bP: 40, aP: 70, sp: 200 }),
  colpito: P({ h: 0.82, tor: -18, tes: 14, cA: 14, gA: 4, cP: -26, gP: -18, bA: 60, aA: 110, bP: -40, aP: -10 }),
  morto: P({ h: 0.2, tor: -82, tes: 10, cA: 72, gA: 80, cP: 86, gP: 90, bA: 120, aA: 100, bP: 150, aP: 130, terra: 0 }),
  inginocchiato: P({ h: 0.5, tor: 14, tes: -6, cA: 86, gA: 0, cP: -10, gP: -90, bA: 30, aA: 60, bP: -10, aP: 10 }),
  raccoglie: P({ h: 0.56, tor: 46, tes: 6, cA: 88, gA: -16, cP: 40, gP: -64, bA: 70, aA: 40, bP: 10, aP: 30 }),
  beve: P({ tor: -6, tes: -24, bA: 120, aA: -30, bP: -6, aP: 8 }),
  saluto: P({ tor: 0, tes: -6, bA: 150, aA: 170, bP: -6, aP: 6 })
};

/* scambia lati A/P (per la seconda metà dei cicli) */
function scambia(p) { return { ...p, bA: p.bP, aA: p.aP, bP: p.bA, aP: p.aA, cA: p.cP, gA: p.gP, cP: p.cA, gP: p.gA }; }
POSE.corsa.push(scambia(POSE.corsa[0]), scambia(POSE.corsa[1]));
POSE.passo.push(scambia(POSE.passo[0]), scambia(POSE.passo[1]));

/* miscela due pose; t in 0..1 */
export function mix(a, b, t) {
  const o = { terra: t < 0.5 ? a.terra : b.terra };
  for (const k of CHIAVI) {
    const va = a[k], vb = b[k];
    if (va == null || vb == null) o[k] = t < 0.5 ? va : vb; else o[k] = va + (vb - va) * t;
  }
  return o;
}
/* ciclo morbido (coseno) su una lista di pose; fase 0..1 */
export function ciclo(lista, fase) {
  const n = lista.length, f = ((fase % 1) + 1) % 1 * n, i = Math.floor(f), t = f - i;
  return mix(lista[i], lista[(i + 1) % n], (1 - Math.cos(t * Math.PI)) / 2);
}
/* insegue una posa obiettivo con morbidezza (per le transizioni) */
export function insegui(cur, obj, k) {
  if (!cur) return { ...obj };
  const o = { terra: obj.terra };
  for (const c of CHIAVI) { const a = cur[c], b = obj[c]; if (a == null || b == null) o[c] = b; else o[c] = a + (b - a) * k; }
  if (obj.sp == null) o.sp = null; else if (cur.sp == null) o.sp = obj.sp;
  return o;
}

/* ---------- cinematica: posizioni dei giunti ---------- */
const dir = a => [Math.sin(a * R), Math.cos(a * R)];      // angolo arto -> vettore (0 = giù)
export function giunti(p, sc = 1) {
  const s = sc;
  const anca = [0, -p.h * s];
  const [tx, ty] = [Math.sin(p.tor * R), -Math.cos(p.tor * R)];
  const collo = [anca[0] + tx * L.busto * s, anca[1] + ty * L.busto * s];
  const spalla = [anca[0] + tx * (L.busto - 0.07) * s, anca[1] + ty * (L.busto - 0.07) * s];
  const ta = p.tor + p.tes;
  const testa = [collo[0] + Math.sin(ta * R) * (L.collo + L.testa) * s, collo[1] - Math.cos(ta * R) * (L.collo + L.testa) * s];
  const arto = (o, a1, a2, l1, l2) => { const d1 = dir(a1), d2 = dir(a2); const m = [o[0] + d1[0] * l1 * s, o[1] + d1[1] * l1 * s]; return [m, [m[0] + d2[0] * l2 * s, m[1] + d2[1] * l2 * s]]; };
  const [gomA, manoA] = arto(spalla, p.bA, p.aA, L.braccio, L.avamb);
  const [gomP, manoP] = arto(spalla, p.bP, p.aP, L.braccio, L.avamb);
  const [ginA, cavA] = arto(anca, p.cA, p.gA, L.coscia, L.gamba);
  const [ginP, cavP] = arto(anca, p.cP, p.gP, L.coscia, L.gamba);
  const piede = (cav, g) => [cav[0] + Math.cos(g * R) * L.piede * s, cav[1] - Math.sin(g * R) * L.piede * s];
  const j = { anca, collo, spalla, testa, gomA, manoA, gomP, manoP, ginA, cavA, ginP, cavP, punA: piede(cavA, p.gA), punP: piede(cavP, p.gP), ta };
  // appoggio: i piedi toccano terra (y=0) senza affondare né galleggiare
  if (p.terra) {
    const basso = Math.max(cavA[1], cavP[1], j.punA[1], j.punP[1]) + 0.035 * s;
    const dy = -basso; for (const k in j) if (Array.isArray(j[k])) j[k] = [j[k][0], j[k][1] + dy];
  }
  return j;
}

/* ---------- disegno ---------- */
function osso(ctx, a, b, w, col) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); }
function arto(ctx, a, b, c, w1, w2, col) {
  // arto rastremato: due tratti con larghezze diverse
  osso(ctx, a, b, w1, col); osso(ctx, b, c, w2, col);
}
function cerchio(ctx, c, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c[0], c[1], r, 0, Math.PI * 2); ctx.fill(); }

const DANTE = {
  tunica: '#a8181c', tunicaS: '#6c0d10', tunicaL: '#d8423a', calze: '#2a1716', calzeS: '#1a0d0c', scarpe: '#3c2316',
  pelle: '#e7b48c', pelleS: '#b98262', cuffia: '#efe6d4', alloro: '#4f8a2c', alloroL: '#86c04a', cintura: '#2a140c', oro: '#e0b04a'
};
/* Virgilio: toga grigio-azzurra da ombra antica, barba bianca, alloro */
export const VIRGILIO = {
  tunica: '#6f7f8e', tunicaS: '#3c4652', tunicaL: '#a4b4c2', calze: '#4a4440', calzeS: '#2e2a28', scarpe: '#5a4430',
  pelle: '#d8c0a8', pelleS: '#a8907a', cuffia: '#ece8e0', alloro: '#5a8a3a', alloroL: '#9ac860', cintura: '#8a7a5a', oro: '#c8c0a8', barba: '#e8e4dc', virgilio: true
};

/* disegna Dante.
   opz: { dir:1|-1, spada:bool (fodero se false), luce: 0..1 bagliore della lama, alfa, lampo:bool (ferito) } */
export function disegnaDante(ctx, x, y, p, opz = {}) {
  const C = opz.C || DANTE, d = opz.dir || 1;
  ctx.save(); ctx.translate(x + (p.ox || 0) * d, y + (p.oy || 0)); ctx.scale(d, 1);
  if (p.rot) ctx.rotate(p.rot * R);
  if (opz.alfa != null) ctx.globalAlpha = opz.alfa;
  // ferito: la figura (e solo lei) si accende di rosso
  if (opz.lampo) ctx.filter = 'sepia(1) saturate(6) hue-rotate(-28deg) brightness(1.25)';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const j = giunti(p);
  // ombra a terra
  if (p.terra && !opz.noOmbra) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse((j.cavA[0] + j.cavP[0]) / 2, 0.02, 0.34, 0.06, 0, 0, Math.PI * 2); ctx.fill(); }

  // --- arti lontani ---
  arto(ctx, j.anca, j.ginP, j.cavP, 0.13, 0.1, C.calzeS); osso(ctx, j.cavP, j.punP, 0.085, C.scarpe);
  arto(ctx, j.spalla, j.gomP, j.manoP, 0.12, 0.1, C.tunicaS); cerchio(ctx, j.manoP, 0.05, C.pelleS);
  // spada nel fodero dietro il fianco
  if (p.sp == null && !opz.senzaSpada) fodero(ctx, j, p);
  // gamba vicina intera sotto la veste (niente buchi quando il ginocchio sale)
  arto(ctx, j.anca, j.ginA, j.cavA, 0.13, 0.1, C.calze);
  // --- veste (lucco): l'orlo segue il moto e il vento ---
  veste(ctx, j, p, C, opz.flusso);
  // --- gamba vicina sopra la veste dove esce ---
  arto(ctx, j.ginA, j.ginA, j.cavA, 0.12, 0.1, C.calze); osso(ctx, j.cavA, j.punA, 0.09, C.scarpe);
  // --- testa ---
  testa(ctx, j, p, C);
  // --- braccio vicino ---
  arto(ctx, j.spalla, j.gomA, j.manoA, 0.13, 0.11, C.tunica);
  osso(ctx, j.gomA, j.manoA, 0.035, 'rgba(255,140,120,.25)');
  cerchio(ctx, j.manoA, 0.055, C.pelle);
  if (p.sp != null) lama(ctx, j.manoA, p.sp, opz.luce || 0);
  ctx.restore();
  return j;
}

function veste(ctx, j, p, C, fl) {
  const tx = Math.sin(p.tor * R), ty = -Math.cos(p.tor * R);
  const nx = -ty, ny = tx;                                   // normale al busto (verso avanti)
  const sp = j.spalla, an = j.anca;
  const w1 = 0.17, w2 = 0.15;
  const sF = [sp[0] + nx * w1, sp[1] + ny * w1], sB = [sp[0] - nx * w1 * 0.95, sp[1] - ny * w1 * 0.95];
  const vF = [an[0] + nx * w2, an[1] + ny * w2], vB = [an[0] - nx * w2, an[1] - ny * w2];
  // orlo: segue le ginocchia, si apre col passo
  const ko = C.lunga ? 0.9 : 0.32;                           // veste lunga fino ai piedi (Francesca, il Messo, Caronte)
  const orlo = (gin, cav) => { const dx = cav[0] - gin[0], dy = cav[1] - gin[1]; return [gin[0] + dx * ko, gin[1] + dy * ko]; };
  const oA = orlo(j.ginA, j.cavA), oP = orlo(j.ginP, j.cavP);
  const fronte = [...(oA[0] > oP[0] ? oA : oP)], retro = [...(oA[0] > oP[0] ? oP : oA)];
  // moto secondario: il panno resta indietro nella corsa, si solleva cadendo
  if (fl) { fronte[0] += fl.x * 0.55; fronte[1] += fl.y * 0.8; retro[0] += fl.x * 1.15; retro[1] += fl.y; }
  const g = ctx.createLinearGradient(sB[0], 0, sF[0] + 0.1, 0); g.addColorStop(0, C.tunicaS); g.addColorStop(0.55, C.tunica); g.addColorStop(1, C.tunicaL);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(sB[0], sB[1]);
  ctx.quadraticCurveTo(sp[0] - nx * 0.02 + tx * 0.08, sp[1] - ny * 0.02 + ty * 0.08, sF[0], sF[1]);
  ctx.lineTo(vF[0], vF[1]);
  ctx.quadraticCurveTo(fronte[0] + 0.1, (vF[1] + fronte[1]) / 2, fronte[0] + 0.06, fronte[1] + 0.03);
  ctx.quadraticCurveTo((fronte[0] + retro[0]) / 2, Math.max(fronte[1], retro[1]) + 0.07, retro[0] - 0.07, retro[1] + 0.02);
  ctx.quadraticCurveTo(retro[0] - 0.12, (vB[1] + retro[1]) / 2, vB[0], vB[1]);
  ctx.closePath(); ctx.fill();
  // pieghe
  ctx.strokeStyle = 'rgba(40,0,0,.45)'; ctx.lineWidth = 0.018;
  ctx.beginPath(); ctx.moveTo(an[0], an[1]); ctx.lineTo((fronte[0] + retro[0]) / 2, Math.max(fronte[1], retro[1]) + 0.02); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(an[0] + nx * 0.07, an[1] + ny * 0.07); ctx.lineTo(fronte[0] - 0.04, fronte[1]); ctx.stroke();
  // cintura
  const cz = [an[0] + tx * 0.08, an[1] + ty * 0.08];
  ctx.strokeStyle = C.cintura; ctx.lineWidth = 0.045;
  ctx.beginPath(); ctx.moveTo(cz[0] - nx * 0.16, cz[1] - ny * 0.16); ctx.lineTo(cz[0] + nx * 0.17, cz[1] + ny * 0.17); ctx.stroke();
  cerchio(ctx, [cz[0] + nx * 0.12, cz[1] + ny * 0.12], 0.028, C.oro);
  // colletto
  ctx.strokeStyle = C.tunicaS; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(sB[0] + nx * 0.06, sB[1] + ny * 0.06); ctx.lineTo(sF[0] - nx * 0.04, sF[1] - ny * 0.04); ctx.stroke();
}

function testa(ctx, j, p, C) {
  const h = j.testa, a = j.ta * R, r = L.testa;
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(a);
  if (C.virgilio) { testaVirgilio(ctx, C); ctx.restore(); return; }
  if (C.testa) { C.testa(ctx, C, p); ctx.restore(); return; }      // i personaggi (personaggi.js) hanno la loro testa
  // cappuccio (dietro e sopra)
  ctx.fillStyle = C.tunicaS;
  ctx.beginPath(); ctx.moveTo(-0.17, 0.16); ctx.quadraticCurveTo(-0.22, -0.12, -0.04, -0.2); ctx.quadraticCurveTo(0.12, -0.21, 0.14, -0.06); ctx.lineTo(0.05, 0.12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.tunica;
  ctx.beginPath(); ctx.moveTo(-0.15, 0.13); ctx.quadraticCurveTo(-0.19, -0.11, -0.03, -0.18); ctx.quadraticCurveTo(0.1, -0.19, 0.12, -0.07); ctx.quadraticCurveTo(0.02, -0.08, -0.01, 0.0); ctx.lineTo(0.0, 0.12); ctx.closePath(); ctx.fill();
  // viso di profilo: fronte, naso aquilino, mento
  ctx.fillStyle = C.pelle;
  ctx.beginPath();
  ctx.moveTo(0.0, -0.1); ctx.quadraticCurveTo(0.1, -0.11, 0.11, -0.03);
  ctx.lineTo(0.165, 0.035); ctx.lineTo(0.115, 0.05);           // naso
  ctx.quadraticCurveTo(0.12, 0.085, 0.1, 0.1); ctx.quadraticCurveTo(0.08, 0.135, 0.03, 0.13);  // bocca e mento
  ctx.lineTo(-0.01, 0.1); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(120,60,40,.35)'; ctx.beginPath(); ctx.ellipse(0.03, 0.05, 0.03, 0.04, 0, 0, Math.PI * 2); ctx.fill();
  // occhio e sopracciglio
  ctx.fillStyle = '#2a1408'; ctx.beginPath(); ctx.ellipse(0.075, -0.015, 0.014, 0.01, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a2a18'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(0.05, -0.045); ctx.lineTo(0.105, -0.04); ctx.stroke();
  // cuffia bianca intorno al viso
  ctx.strokeStyle = C.cuffia; ctx.lineWidth = 0.03;
  ctx.beginPath(); ctx.moveTo(0.005, 0.12); ctx.quadraticCurveTo(-0.03, -0.02, 0.01, -0.1); ctx.quadraticCurveTo(0.06, -0.125, 0.11, -0.07); ctx.stroke();
  // corona d'alloro
  for (let i = 0; i < 6; i++) {
    const t = i / 5, cx = lerp(-0.12, 0.1, t), cy = -0.13 - Math.sin(t * Math.PI) * 0.04;
    ctx.fillStyle = i % 2 ? C.alloro : C.alloroL;
    ctx.beginPath(); ctx.ellipse(cx, cy, 0.04, 0.016, (t - 0.5) * 1.2 + (i % 2 ? 0.5 : -0.4), 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function testaVirgilio(ctx, C) {
  // capelli bianchi dietro
  ctx.fillStyle = C.barba;
  ctx.beginPath(); ctx.moveTo(-0.15, 0.1); ctx.quadraticCurveTo(-0.2, -0.12, -0.03, -0.17); ctx.quadraticCurveTo(0.08, -0.18, 0.11, -0.08); ctx.lineTo(0.02, -0.02); ctx.lineTo(-0.02, 0.12); ctx.closePath(); ctx.fill();
  // viso
  ctx.fillStyle = C.pelle;
  ctx.beginPath();
  ctx.moveTo(0.0, -0.1); ctx.quadraticCurveTo(0.1, -0.11, 0.11, -0.03);
  ctx.lineTo(0.16, 0.03); ctx.lineTo(0.115, 0.045);
  ctx.quadraticCurveTo(0.12, 0.08, 0.1, 0.09); ctx.lineTo(0.0, 0.1); ctx.closePath(); ctx.fill();
  // barba lunga
  ctx.fillStyle = C.barba;
  ctx.beginPath(); ctx.moveTo(0.11, 0.06); ctx.quadraticCurveTo(0.12, 0.2, 0.04, 0.24); ctx.quadraticCurveTo(-0.03, 0.2, -0.02, 0.06); ctx.quadraticCurveTo(0.04, 0.1, 0.11, 0.06); ctx.fill();
  ctx.strokeStyle = 'rgba(140,130,120,.5)'; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(0.06, 0.1); ctx.lineTo(0.05, 0.21); ctx.moveTo(0.02, 0.1); ctx.lineTo(0.02, 0.19); ctx.stroke();
  // occhio e sopracciglio bianco
  ctx.fillStyle = '#22262a'; ctx.beginPath(); ctx.ellipse(0.075, -0.02, 0.013, 0.009, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = C.barba; ctx.lineWidth = 0.016; ctx.beginPath(); ctx.moveTo(0.045, -0.05); ctx.lineTo(0.105, -0.045); ctx.stroke();
  // alloro
  for (let i = 0; i < 6; i++) {
    const t = i / 5, cx = lerp(-0.13, 0.09, t), cy = -0.12 - Math.sin(t * Math.PI) * 0.04;
    ctx.fillStyle = i % 2 ? C.alloro : C.alloroL;
    ctx.beginPath(); ctx.ellipse(cx, cy, 0.04, 0.016, (t - 0.5) * 1.2 + (i % 2 ? 0.5 : -0.4), 0, Math.PI * 2); ctx.fill();
  }
}

function lama(ctx, mano, ang, luce) {
  const d = dir(ang), lx = d[0], ly = d[1];
  const pg = [mano[0] - lx * 0.12, mano[1] - ly * 0.12];                 // pomolo
  const punta = [mano[0] + lx * 0.78, mano[1] + ly * 0.78];
  const nx = -ly, ny = lx;
  // lama
  const g = ctx.createLinearGradient(mano[0], mano[1], punta[0], punta[1]); g.addColorStop(0, '#f4f2ee'); g.addColorStop(1, '#9aa2ac');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(mano[0] + lx * 0.06 + nx * 0.03, mano[1] + ly * 0.06 + ny * 0.03); ctx.lineTo(punta[0], punta[1]); ctx.lineTo(mano[0] + lx * 0.06 - nx * 0.03, mano[1] + ly * 0.06 - ny * 0.03); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(mano[0] + lx * 0.08, mano[1] + ly * 0.08); ctx.lineTo(punta[0] - lx * 0.06, punta[1] - ly * 0.06); ctx.stroke();
  // elsa
  ctx.strokeStyle = '#c89a3a'; ctx.lineWidth = 0.035;
  ctx.beginPath(); ctx.moveTo(mano[0] + lx * 0.05 + nx * 0.1, mano[1] + ly * 0.05 + ny * 0.1); ctx.lineTo(mano[0] + lx * 0.05 - nx * 0.1, mano[1] + ly * 0.05 - ny * 0.1); ctx.stroke();
  ctx.strokeStyle = '#3a2010'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(mano[0], mano[1]); ctx.lineTo(pg[0], pg[1]); ctx.stroke();
  cerchio(ctx, pg, 0.03, '#e0b04a');
  if (luce > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(luce, 0, 1) * 0.7;
    ctx.strokeStyle = '#ffb060'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(mano[0] + lx * 0.1, mano[1] + ly * 0.1); ctx.lineTo(punta[0], punta[1]); ctx.stroke(); ctx.restore();
  }
}
function fodero(ctx, j, p) {
  const a = j.anca, t = p.tor * R;
  ctx.save(); ctx.translate(a[0] - 0.05, a[1] - 0.02); ctx.rotate(t + 2.3);
  ctx.fillStyle = '#2a170e'; ctx.fillRect(-0.03, 0, 0.06, 0.62);
  ctx.fillStyle = '#c89a3a'; ctx.fillRect(-0.035, 0.58, 0.07, 0.05); ctx.fillRect(-0.1, -0.02, 0.2, 0.03);
  ctx.fillStyle = '#3a2010'; ctx.fillRect(-0.02, -0.14, 0.04, 0.13); cerchio(ctx, [0, -0.15], 0.03, '#e0b04a');
  ctx.restore();
}

/* Dante visto di schiena mentre si arrampica su una parete. fase 0..1 */
export function disegnaDanteSchiena(ctx, x, y, fase, opz = {}) {
  const C = opz.C || DANTE;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (opz.alfa != null) ctx.globalAlpha = opz.alfa;
  const s = Math.sin(fase * Math.PI * 2);
  const anca = [0, -0.9], spalle = -1.42;
  // gambe
  const gamba = (lato, alza) => { const gx = lato * 0.11, gy = anca[1]; const gin = [gx + lato * 0.06, gy + 0.4 - alza * 0.2]; const pie = [gx + lato * 0.03, gy + 0.86 - alza * 0.32]; arto(ctx, [gx, gy], gin, pie, 0.13, 0.1, C.calze); osso(ctx, pie, [pie[0], pie[1] + 0.04], 0.1, C.scarpe); };
  gamba(-1, Math.max(0, s)); gamba(1, Math.max(0, -s));
  // veste da dietro
  ctx.fillStyle = C.tunica;
  ctx.beginPath(); ctx.moveTo(-0.2, spalle); ctx.lineTo(0.2, spalle); ctx.lineTo(0.2, -0.95); ctx.quadraticCurveTo(0.26, -0.6, 0.22, -0.45); ctx.lineTo(-0.22, -0.45); ctx.quadraticCurveTo(-0.26, -0.6, -0.2, -0.95); ctx.closePath(); ctx.fill();
  ctx.fillStyle = C.tunicaS; ctx.fillRect(-0.02, spalle + 0.05, 0.04, 0.9);
  ctx.strokeStyle = C.cintura; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(-0.2, -0.98); ctx.lineTo(0.2, -0.98); ctx.stroke();
  // braccia in alto, alternate
  const braccio = (lato, alza) => { const sp = [lato * 0.17, spalle + 0.03]; const gom = [lato * 0.3, spalle - 0.12 - alza * 0.12]; const man = [lato * 0.26, spalle - 0.42 - alza * 0.18]; arto(ctx, sp, gom, man, 0.12, 0.1, C.tunicaS); cerchio(ctx, man, 0.055, C.pelle); };
  braccio(-1, Math.max(0, -s)); braccio(1, Math.max(0, s));
  // spada nel fodero sulla schiena
  if (!C.virgilio) { ctx.save(); ctx.translate(0, -1.1); ctx.rotate(0.6); ctx.fillStyle = '#2a170e'; ctx.fillRect(-0.03, -0.3, 0.06, 0.62); ctx.fillStyle = '#c89a3a'; ctx.fillRect(-0.1, -0.32, 0.2, 0.03); ctx.restore(); }
  // testa: cappuccio (o capelli bianchi) da dietro e alloro
  ctx.fillStyle = C.virgilio ? C.barba : C.tunicaS; ctx.beginPath(); ctx.ellipse(0, spalle - 0.17, 0.15, 0.17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = C.virgilio ? C.cuffia : C.tunica; ctx.beginPath(); ctx.ellipse(0, spalle - 0.19, 0.13, 0.14, 0, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 5; i++) { const t = i / 4; ctx.fillStyle = i % 2 ? C.alloro : C.alloroL; ctx.beginPath(); ctx.ellipse(lerp(-0.12, 0.12, t), spalle - 0.3 - Math.sin(t * Math.PI) * 0.03, 0.04, 0.016, (t - 0.5) * 1.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

/* ---------- demoni e ombre ----------
   stile: { pelle, scuro, occhi, scala, corna, ali, coda, arma:'forcone'|'raffio'|'spada'|'artigli', ombra:bool } */
export function disegnaDemone(ctx, x, y, p, st, opz = {}) {
  const d = opz.dir || 1, sc = st.scala || 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(d * sc, sc);
  if (p.rot) ctx.rotate(p.rot * R);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const al = opz.alfa != null ? opz.alfa : 1;
  ctx.globalAlpha = al * (st.ombra ? 0.72 : 1);
  // alone attorno ai guardiani: si stagliano sul buio
  const alone = () => { if (opz.alone) { ctx.shadowColor = opz.alone; ctx.shadowBlur = opz.aloneBlur || 16; } else ctx.shadowBlur = 0; };
  alone();
  // colpito: lampo bianco; morente: il corpo si carbonizza (filtro solo sulla figura)
  if (opz.lampo) ctx.filter = 'brightness(2.6) saturate(.5)';
  else if (opz.brucia > 0) { const b = Math.min(1, opz.brucia * 1.3); ctx.filter = `sepia(${b}) saturate(${1 + b * 4}) hue-rotate(${-b * 25}deg) brightness(${1 - b * 0.35})`; }
  const j = giunti(p);
  if (p.terra && !st.ombra) { ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 0.02, 0.4, 0.07, 0, 0, Math.PI * 2); ctx.fill(); }
  const t = opz.t || 0;
  // ali (dietro a tutto)
  if (st.ali) ali(ctx, j, st, t, opz.ali || 0);
  // coda
  if (st.coda) { ctx.strokeStyle = st.scuro; ctx.lineWidth = 0.07; ctx.beginPath(); const a = j.anca; ctx.moveTo(a[0] - 0.1, a[1]); ctx.bezierCurveTo(a[0] - 0.5, a[1] + 0.1, a[0] - 0.55 + Math.sin(t * 3) * 0.1, a[1] - 0.5, a[0] - 0.78, a[1] - 0.3 + Math.sin(t * 3) * 0.12); ctx.stroke(); ctx.fillStyle = st.scuro; ctx.beginPath(); const px = a[0] - 0.78, py = a[1] - 0.3 + Math.sin(t * 3) * 0.12; ctx.moveTo(px, py - 0.08); ctx.lineTo(px - 0.13, py); ctx.lineTo(px, py + 0.08); ctx.fill(); }
  const pelle = st.pelle, scuro = st.scuro;
  if (st.ombra) {
    // ombra: veste che sfuma verso il basso, niente gambe
    const g = ctx.createLinearGradient(0, j.spalla[1], 0, 0.1); g.addColorStop(0, pelle); g.addColorStop(1, 'rgba(40,50,70,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(j.spalla[0] - 0.2, j.spalla[1]); ctx.lineTo(j.spalla[0] + 0.2, j.spalla[1]);
    ctx.quadraticCurveTo(0.35, -0.4, 0.2 + Math.sin(t * 4) * 0.08, 0.05); ctx.lineTo(-0.3 + Math.sin(t * 4 + 1) * 0.08, 0.05); ctx.quadraticCurveTo(-0.35, -0.5, j.spalla[0] - 0.2, j.spalla[1]); ctx.fill();
  } else {
    arto(ctx, j.anca, j.ginP, j.cavP, 0.16, 0.12, scuro); zoccolo(ctx, j.cavP, scuro);
  }
  arto(ctx, j.spalla, j.gomP, j.manoP, 0.13, 0.11, scuro); artiglio(ctx, j.manoP, scuro);
  // busto muscoloso
  if (!st.ombra) {
    const tx = Math.sin(p.tor * R), ty = -Math.cos(p.tor * R), nx = -ty, ny = tx;
    ctx.fillStyle = pelle; ctx.beginPath();
    ctx.moveTo(j.spalla[0] - nx * 0.22, j.spalla[1] - ny * 0.22); ctx.lineTo(j.spalla[0] + nx * 0.24, j.spalla[1] + ny * 0.24);
    ctx.quadraticCurveTo(j.anca[0] + nx * 0.25 + tx * 0.25, j.anca[1] + ny * 0.25 + ty * 0.25, j.anca[0] + nx * 0.15, j.anca[1] + ny * 0.15);
    ctx.lineTo(j.anca[0] - nx * 0.16, j.anca[1] - ny * 0.16); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(j.anca[0] + nx * 0.08 + tx * 0.15, j.anca[1] + ny * 0.08 + ty * 0.15); ctx.lineTo(j.anca[0] + nx * 0.12 + tx * 0.38, j.anca[1] + ny * 0.12 + ty * 0.38); ctx.stroke();
    // perizoma
    ctx.fillStyle = '#1a0c08'; ctx.beginPath(); ctx.moveTo(j.anca[0] - nx * 0.17, j.anca[1] - ny * 0.17); ctx.lineTo(j.anca[0] + nx * 0.17, j.anca[1] + ny * 0.17); ctx.lineTo(j.anca[0] + 0.05, j.anca[1] + 0.22); ctx.closePath(); ctx.fill();
    arto(ctx, j.anca, j.ginA, j.cavA, 0.17, 0.13, pelle); zoccolo(ctx, j.cavA, scuro);
  }
  // testa cornuta
  const h = j.testa;
  // Cerbero ha tre teste: due in più, una dietro e una avanti
  const teste = st.teste === 3 ? [[-0.2, 0.05, 0.85, -0.25], [0.17, 0.09, 0.9, 0.3], [0, 0, 1, 0]] : [[0, 0, 1, 0]];
  for (const [ox, oy, ks, rr] of teste) {
  ctx.save(); ctx.translate(h[0] + ox, h[1] + oy); ctx.rotate(j.ta * R + rr); ctx.scale(ks, ks);
  if (st.muso) { ctx.fillStyle = scuro; ctx.beginPath(); ctx.moveTo(0.05, -0.02); ctx.lineTo(0.3, 0.02); ctx.lineTo(0.3, 0.09); ctx.lineTo(0.06, 0.12); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#e8dcc0'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.moveTo(0.1 + k * 0.05, 0.06); ctx.lineTo(0.12 + k * 0.05, 0.1); ctx.lineTo(0.14 + k * 0.05, 0.06); ctx.fill(); } }
  ctx.fillStyle = pelle; ctx.beginPath(); ctx.moveTo(-0.12, 0.1); ctx.quadraticCurveTo(-0.16, -0.14, 0.02, -0.15); ctx.quadraticCurveTo(0.15, -0.13, 0.14, 0.0); ctx.lineTo(0.2, 0.05); ctx.lineTo(0.13, 0.08); ctx.quadraticCurveTo(0.1, 0.15, 0.0, 0.14); ctx.closePath(); ctx.fill();
  if (st.corna) { ctx.fillStyle = '#e8dcc0'; ctx.strokeStyle = '#1a0c08'; ctx.lineWidth = 0.01; for (const [cx, k] of [[-0.06, 0.8], [0.05, 1]]) { ctx.beginPath(); ctx.moveTo(cx - 0.04, -0.12); ctx.quadraticCurveTo(cx - 0.08 * k, -0.32 * k, cx + 0.07 * k, -0.36 * k); ctx.quadraticCurveTo(cx - 0.02, -0.24 * k, cx + 0.04, -0.12); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  // occhi brace
  const oc = st.occhi || '#ffcc30';
  ctx.fillStyle = oc; ctx.shadowColor = oc; ctx.shadowBlur = 8; ctx.beginPath(); ctx.ellipse(0.08, -0.03, 0.03, 0.018, -0.3, 0, Math.PI * 2); ctx.fill(); alone();
  ctx.strokeStyle = '#1a0806'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(0.1, 0.08); ctx.lineTo(0.16, 0.06); ctx.stroke();
  ctx.restore();
  }
  // braccio vicino e arma
  arto(ctx, j.spalla, j.gomA, j.manoA, 0.15, 0.12, pelle);
  if (st.arma && p.sp != null) arma(ctx, j.manoA, p.sp, st.arma, opz.luce || 0);
  artiglio(ctx, j.manoA, pelle);
  ctx.shadowBlur = 0;
  ctx.restore();
  return j;
}
function zoccolo(ctx, c, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(c[0] - 0.06, c[1] - 0.04); ctx.lineTo(c[0] + 0.12, c[1] + 0.03); ctx.lineTo(c[0] - 0.06, c[1] + 0.04); ctx.closePath(); ctx.fill(); }
function artiglio(ctx, c, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(c[0], c[1], 0.06, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#e8dcc0'; ctx.lineWidth = 0.012; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(c[0] + 0.04, c[1] + i * 0.03); ctx.lineTo(c[0] + 0.1, c[1] + i * 0.04 + 0.03); ctx.stroke(); } }
function ali(ctx, j, st, t, apertura) {
  const s = j.spalla, batt = Math.sin(t * (st.volo ? 14 : 2)) * (st.volo ? 0.5 : 0.12) + apertura;
  ctx.fillStyle = st.ala || 'rgba(40,10,10,.92)'; ctx.strokeStyle = st.scuro; ctx.lineWidth = 0.025;
  for (const k of [1, 0.8]) {
    ctx.save(); ctx.translate(s[0] - 0.12, s[1] + 0.02); ctx.rotate(-0.3 - batt * k); ctx.scale(k, k);
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-0.35, -0.55); ctx.lineTo(-0.9, -0.42);
    ctx.quadraticCurveTo(-0.78, -0.22, -0.82, -0.05); ctx.quadraticCurveTo(-0.62, -0.12, -0.58, 0.08); ctx.quadraticCurveTo(-0.4, 0, -0.32, 0.2); ctx.closePath();
    ctx.fill(); ctx.stroke(); ctx.restore();
  }
}
function arma(ctx, mano, ang, tipo, luce) {
  const d = dir(ang), lx = d[0], ly = d[1], nx = -ly, ny = lx;
  if (tipo === 'forcone' || tipo === 'raffio') {
    const a = [mano[0] - lx * 0.55, mano[1] - ly * 0.55], b = [mano[0] + lx * 0.85, mano[1] + ly * 0.85];
    ctx.strokeStyle = '#3a2412'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    ctx.strokeStyle = '#b8b0a0'; ctx.lineWidth = 0.035;
    if (tipo === 'forcone') {
      ctx.beginPath(); ctx.moveTo(b[0] + nx * 0.12, b[1] + ny * 0.12); ctx.lineTo(b[0] - nx * 0.12, b[1] - ny * 0.12); ctx.stroke();
      for (const k of [-0.12, 0, 0.12]) { ctx.beginPath(); ctx.moveTo(b[0] + nx * k, b[1] + ny * k); ctx.lineTo(b[0] + nx * k + lx * 0.24, b[1] + ny * k + ly * 0.24); ctx.stroke(); }
    } else {
      ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + lx * 0.15, b[1] + ly * 0.15); ctx.quadraticCurveTo(b[0] + lx * 0.3 + nx * 0.2, b[1] + ly * 0.3 + ny * 0.2, b[0] + lx * 0.1 + nx * 0.25, b[1] + ly * 0.1 + ny * 0.25); ctx.stroke();
    }
    if (luce > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = luce * 0.8; ctx.strokeStyle = '#ff6020'; ctx.lineWidth = 0.08; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] + lx * 0.24, b[1] + ly * 0.24); ctx.stroke(); ctx.restore(); }
  } else if (tipo === 'spada') {
    lama(ctx, mano, ang, luce);
  } else if (tipo === 'artigli' && luce > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = luce * 0.7; ctx.fillStyle = '#ff7030'; ctx.beginPath(); ctx.arc(mano[0], mano[1], 0.12, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

/* insetto (vespa / moscone) */
export function disegnaInsetto(ctx, x, y, t, st, opz = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale((opz.dir || 1) * (st.scala || 1), st.scala || 1);
  if (opz.alfa != null) ctx.globalAlpha = opz.alfa;
  if (opz.lampo) ctx.filter = 'brightness(3) saturate(.3)';
  const b = Math.sin(t * 60);
  ctx.fillStyle = 'rgba(220,230,255,.45)';
  ctx.beginPath(); ctx.ellipse(-0.02, -0.12, 0.16, 0.06, -0.5 + b * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.05, -0.12, 0.14, 0.05, 0.4 - b * 0.6, 0, Math.PI * 2); ctx.fill();
  // addome a righe
  ctx.fillStyle = st.corpo || '#e0a020'; ctx.beginPath(); ctx.ellipse(-0.12, 0, 0.14, 0.08, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1a1208'; for (let i = 0; i < 3; i++) ctx.fillRect(-0.2 + i * 0.07, -0.07, 0.03, 0.14);
  ctx.beginPath(); ctx.moveTo(-0.26, 0.02); ctx.lineTo(-0.36, 0.05); ctx.lineTo(-0.26, 0.06); ctx.fill();   // pungiglione
  ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.ellipse(0.06, -0.02, 0.07, 0.06, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(0.14, -0.03, 0.05, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ff3010'; ctx.beginPath(); ctx.arc(0.16, -0.045, 0.018, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

/* ============================================================
   moto secondario ed effetti delle armi
   ============================================================ */
/* da coordinate della figura a coordinate del mondo (come disegnaDante/disegnaDemone) */
function mondoDa(x, y, p, d, sc, pt, ox = 0, oy = 0) {
  let px = pt[0], py = pt[1];
  if (p.rot) { const c = Math.cos(p.rot * R), s = Math.sin(p.rot * R); const qx = px * c - py * s, qy = px * s + py * c; px = qx; py = qy; }
  return [x + ox * d + px * d * sc, y + oy + py * sc];
}
/* mano e punta dell'arma nel mondo: servono per la scia del fendente e per i bagliori di avviso */
export function posArma(x, y, p, d, sc = 1, lung = 0.78, demone = false) {
  if (!p || p.sp == null) return null;
  const j = giunti(p), v = dir(p.sp);
  const ox = demone ? 0 : (p.ox || 0), oy = demone ? 0 : (p.oy || 0);
  const m = j.manoA, a = [m[0] + v[0] * lung * 0.32, m[1] + v[1] * lung * 0.32], b = [m[0] + v[0] * lung, m[1] + v[1] * lung];
  return { mano: mondoDa(x, y, p, d, sc, m, ox, oy), mezzo: mondoDa(x, y, p, d, sc, a, ox, oy), punta: mondoDa(x, y, p, d, sc, b, ox, oy) };
}
export function lungArma(tipo) { return tipo === 'forcone' ? 1.05 : tipo === 'raffio' ? 1.0 : tipo === 'spada' ? 0.78 : 0.34; }
/* punto d'attacco del nastro: la coda del cappuccio di Dante o il lembo del mantello di Virgilio */
export function ancoraNastro(x, y, p, d, virgilio) {
  const j = giunti(p), ta = j.ta * R;
  let pt;
  if (virgilio) pt = [j.spalla[0] - 0.13, j.spalla[1] + 0.04];
  else { const lx = -0.15, ly = 0.02; pt = [j.testa[0] + lx * Math.cos(ta) - ly * Math.sin(ta), j.testa[1] + lx * Math.sin(ta) + ly * Math.cos(ta)]; }
  return mondoDa(x, y, p, d, 1, pt, p.ox || 0, p.oy || 0);
}
/* un nastro di stoffa (catena di punti con inerzia, gravità e vento) */
export class Nastro {
  constructor(n, seg, peso = 9, coda = 2.2) { this.n = n; this.seg = seg; this.p = null; this.peso = peso; this.coda = coda; }
  passo(a, dt, dir, vento = 0, t = 0) {
    if (!this.p || Math.hypot(a[0] - this.p[0].x, a[1] - this.p[0].y) > 2) {
      this.p = []; for (let i = 0; i <= this.n; i++) this.p.push({ x: a[0] - dir * i * this.seg * 0.7, y: a[1] + i * this.seg * 0.7, px: a[0] - dir * i * this.seg * 0.7, py: a[1] + i * this.seg * 0.7 });
    }
    if (dt <= 0) return;
    dt = Math.min(dt, 1 / 30);
    const P = this.p; P[0].x = a[0]; P[0].y = a[1]; P[0].px = a[0]; P[0].py = a[1];
    const fx = (vento * 0.9 - dir * this.coda + Math.sin(t * 7.3) * 0.6) * dt * dt, fy = this.peso * dt * dt;
    for (let i = 1; i < P.length; i++) {
      const q = P[i], vx = (q.x - q.px) * 0.94, vy = (q.y - q.py) * 0.94;
      q.px = q.x; q.py = q.y; q.x += vx + fx * (0.5 + i / P.length); q.y += vy + fy;
    }
    for (let k = 0; k < 4; k++) for (let i = 1; i < P.length; i++) {
      const A = P[i - 1], B = P[i], dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1e-4, e = (l - this.seg) / l;
      if (i === 1) { B.x -= dx * e; B.y -= dy * e; } else { A.x += dx * e * 0.5; A.y += dy * e * 0.5; B.x -= dx * e * 0.5; B.y -= dy * e * 0.5; }
    }
  }
  disegna(ctx, w, col, colS, alfa = 1) {
    const P = this.p; if (!P) return;
    const sx = [], dx = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)];
      let nx = -(b.y - a.y), ny = b.x - a.x; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
      const ww = w * (1 - i / P.length * 0.65) * 0.5;
      sx.push([P[i].x + nx * ww, P[i].y + ny * ww]); dx.push([P[i].x - nx * ww, P[i].y - ny * ww]);
    }
    ctx.save(); if (alfa < 1) ctx.globalAlpha = alfa;
    ctx.fillStyle = col; ctx.strokeStyle = colS; ctx.lineWidth = 0.014; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(sx[0][0], sx[0][1]);
    for (let i = 1; i < sx.length; i++) ctx.lineTo(sx[i][0], sx[i][1]);
    const u = P[P.length - 1]; ctx.lineTo(u.x, u.y);
    for (let i = dx.length - 1; i >= 0; i--) ctx.lineTo(dx[i][0], dx[i][1]);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}
/* stella di luce a quattro punte (bagliore della lama, avviso del colpo) */
export function stella(ctx, x, y, r, col = '255,240,210', a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.6); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 0.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = `rgba(${col},${a})`;
  for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, -r * 0.08); ctx.lineTo(r, 0); ctx.lineTo(0, r * 0.08); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
/* la scia luminosa del fendente: una mezzaluna fra il mezzo e la punta della lama */
export function scia(ctx, punti, ora, durata, col, colCore) {
  const v = punti.filter(q => ora - q.t < durata);
  if (v.length < 2) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 1; i < v.length; i++) {
    const a = v[i - 1], b = v[i], k = 1 - (ora - b.t) / durata;
    if (k <= 0) continue;
    ctx.fillStyle = `rgba(${col},${0.55 * k * k})`;
    ctx.beginPath(); ctx.moveTo(a.m[0], a.m[1]); ctx.lineTo(a.p[0], a.p[1]); ctx.lineTo(b.p[0], b.p[1]); ctx.lineTo(b.m[0], b.m[1]); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(${colCore},${0.9 * k})`; ctx.lineWidth = 0.045 * k + 0.01;
    ctx.beginPath(); ctx.moveTo(a.p[0], a.p[1]); ctx.lineTo(b.p[0], b.p[1]); ctx.stroke();
  }
  ctx.restore();
}

/* ---------- pose del combattimento alla Hollow Knight ----------
   combo a tre colpi (fendente → rovescio → affondo), colpo in alto,
   colpi in aria (di lato, in alto, in giù per rimbalzare) e la risposta
   dopo la parata perfetta */
Object.assign(POSE, {
  rovescio: P({ h: 0.78, tor: -8, tes: -12, cA: 34, gA: 10, cP: -30, gP: -20, bA: 140, aA: 160, bP: 40, aP: 70, sp: 165 }),
  rovescioFine: P({ h: 0.8, tor: -12, tes: -16, cA: 30, gA: 8, cP: -28, gP: -18, bA: 166, aA: 178, bP: 50, aP: 90, sp: 204 }),
  caricaAffondo: P({ h: 0.74, tor: -6, tes: -4, cA: 16, gA: 2, cP: -34, gP: -24, bA: 10, aA: 96, bP: 80, aP: 120, sp: 92 }),
  affondoDante: P({ h: 0.68, tor: 28, tes: -14, cA: 66, gA: 20, cP: -48, gP: -26, bA: 88, aA: 90, bP: -56, aP: -24, sp: 91 }),
  altoCarica: P({ h: 0.76, tor: 10, tes: 2, cA: 26, gA: 6, cP: -24, gP: -14, bA: 46, aA: 36, bP: 80, aP: 110, sp: 34 }),
  colpoAlto: P({ h: 0.84, tor: -12, tes: -26, cA: 18, gA: 4, cP: -20, gP: -12, bA: 176, aA: 182, bP: 40, aP: 80, sp: 186 }),
  ariaCarica: P({ terra: 0, h: 0.88, tor: -6, tes: -8, cA: 30, gA: -20, cP: -14, gP: -44, bA: 160, aA: 176, bP: 60, aP: 100, sp: 210 }),
  ariaColpo: P({ terra: 0, h: 0.88, tor: 18, tes: -2, cA: 44, gA: -26, cP: -20, gP: -50, bA: 88, aA: 92, bP: -30, aP: 10, sp: 96 }),
  ariaColpoFine: P({ terra: 0, h: 0.88, tor: 22, tes: 2, cA: 46, gA: -28, cP: -22, gP: -50, bA: 60, aA: 40, bP: -36, aP: 6, sp: 38 }),
  ariaGiuCarica: P({ terra: 0, h: 0.9, tor: -4, tes: -10, cA: 40, gA: -40, cP: 20, gP: -50, bA: 150, aA: 170, bP: 60, aP: 100, sp: 150 }),
  ariaGiu: P({ terra: 0, h: 0.92, tor: 22, tes: 18, cA: 56, gA: -70, cP: 30, gP: -76, bA: 24, aA: 14, bP: -20, aP: 10, sp: 4 }),
  ariaSuCarica: P({ terra: 0, h: 0.9, tor: 12, tes: 4, cA: 34, gA: -30, cP: -10, gP: -40, bA: 46, aA: 36, bP: 80, aP: 110, sp: 30 }),
  ariaSu: P({ terra: 0, h: 0.9, tor: -12, tes: -26, cA: 30, gA: -30, cP: -10, gP: -40, bA: 176, aA: 182, bP: 40, aP: 80, sp: 188 }),
  stordito: P({ h: 0.74, tor: -26, tes: 20, cA: 10, gA: 16, cP: -18, gP: -6, bA: 30, aA: 20, bP: -30, aP: -10, sp: 140 })
});
