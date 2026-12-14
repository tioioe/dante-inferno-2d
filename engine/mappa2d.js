/* ============================================================
   mappa2d.js — la pianta della zona esplorata (tasto M):
   solo ciò che Dante ha visto; lapidi, bracieri, uscita, Dante.
   ============================================================ */
import { SOLIDI } from './livello.js';

export function disegnaMappa2d(cv, M, t) {
  const L = M.liv, box = cv.getBoundingClientRect();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const W = Math.max(50, box.width), H = Math.max(50, box.height);
  if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
  const ctx = cv.getContext('2d');
  // si inquadra solo la parte esplorata (con un margine), così la pianta resta leggibile
  let bx0 = L.w, by0 = L.h, bx1 = 0, by1 = 0;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.visto[y * L.w + x]) { if (x < bx0) bx0 = x; if (x > bx1) bx1 = x; if (y < by0) by0 = y; if (y > by1) by1 = y; }
  if (bx1 < bx0) { bx0 = 0; by0 = 0; bx1 = L.w - 1; by1 = L.h - 1; }
  bx0 -= 3; by0 -= 3; bx1 += 4; by1 += 4;
  const bw = Math.max(24, bx1 - bx0), bh = Math.max(14, by1 - by0);
  const s = Math.min(W / bw, H / bh);
  const ox = (W - bw * s) / 2 - bx0 * s, oy = (H - bh * s) / 2 - by0 * s;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = '#0a0504'; ctx.fillRect(0, 0, W, H);
  ctx.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    if (!L.visto[y * L.w + x]) continue;
    const c = L.tile(x, y);
    let col = null;
    if (c === 'J') col = '#6a6a78';                     // grata di ferro
    else if (SOLIDI.has(c)) col = c === 'H' || c === '=' ? '#8a6a44' : c === 'x' ? '#6a4a30' : '#4a3428';
    else if (c === '|') col = '#6a7a3a';
    else if (c === '~') col = '#26404c';
    else if (c === '^') col = '#a02818';
    else col = '#160c09';
    ctx.fillStyle = col; ctx.fillRect(x, y, 1.02, 1.02);
  }
  // bordo del visto, per leggere meglio la forma delle gallerie
  const p = 1 / s;
  for (const d of M.decori) if (d.tipo === 'braciere' && L.visto[Math.floor(d.y - 1) * L.w + Math.floor(d.x)]) { ctx.fillStyle = d.acceso ? '#ff9a40' : '#7a5030'; ctx.beginPath(); ctx.arc(d.x, d.y - 0.6, Math.max(0.45, 3 * p), 0, 7); ctx.fill(); }
  for (const l of L.lapidi) if (L.visto[Math.floor(l.y - 1) * L.w + Math.floor(l.x)]) { ctx.fillStyle = l.risolta ? '#7ad870' : '#ffd890'; ctx.fillRect(l.x - 0.5, l.y - 1.6, 1, 1.6); }
  for (const q of M.pedane || []) if (L.visto[Math.floor(q.y - 1) * L.w + Math.floor(q.x)]) { ctx.fillStyle = q.grata && q.grata.bloccata ? '#7ad870' : '#a8c8ff'; ctx.fillRect(q.x - 0.5, q.y - 0.35, 1, 0.35); }
  // Virgilio
  if (M.guida && M.guida.aspetta) { ctx.fillStyle = '#c8d8ff'; ctx.beginPath(); ctx.arc(M.guida.x, M.guida.y - 0.9, Math.max(0.5, 3 * p), 0, 7); ctx.fill(); }
  if (M.uscita && L.visto[Math.floor(M.uscita.y - 1) * L.w + Math.floor(M.uscita.x)]) { ctx.fillStyle = '#fff0c0'; ctx.beginPath(); ctx.arc(M.uscita.x, M.uscita.y - 1, Math.max(0.7, 4 * p), 0, 7); ctx.fill(); }
  // Dante
  const P = M.P, r = Math.max(0.6, 4 * p) * (1 + Math.sin(t * 6) * 0.25);
  ctx.fillStyle = '#ff3a20'; ctx.shadowColor = '#ff5020'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.arc(P.x, P.y - 0.9, r, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
}
