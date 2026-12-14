/* ============================================================
   pedane.js — pedane a pressione e grate di ferro: gli enigmi in
   coppia con Virgilio.
   - q  pedana (entità): premuta da Dante o da Virgilio fermo sopra
   - J  grata (gruppo di blocchi): la apre la pedana più vicina
   Una grata con UNA pedana è a tempo: resta aperta finché la pedana
   è premuta e poi ancora per qualche istante (quanto basta a correre
   con SHIFT fino a lei), oppure finché Virgilio ci sta sopra.
   Una grata con DUE o più pedane è un sigillo: si apre per sempre
   quando tutte sono premute insieme (Dante su una, Virgilio sull'altra).
   La grata non si chiude mai addosso a Dante.
   ============================================================ */
import { nota, sfx } from './audio.js';

const A_TERRA = new Set(['fermo', 'corsa', 'atterra']);

export function initPedane(M) {
  const L = M.liv;
  // il collegamento pedana → grata lo fa il livello (lo usa anche tools/verifica.mjs)
  M.pedane = (L.pedane || []).map(e => ({ x: e.x, y: e.y, cx: e.cx, cy: e.cy, premuta: false, k: 0, chi: null, grata: e.grata }));
  const grate = L.gruppi.filter(g => g.tipo === 'grata');
  for (const g of grate) g.pedane = M.pedane.filter(p => p.grata === g);
  for (const g of grate) {
    g.doppia = g.pedane.length >= 2;
    g.bloccata = !!g.aperto;                     // aperta nel salvataggio = sigillo già sciolto
    g.su = g.aperto ? 1 : 0; g.timer = 0;
    // tempo a disposizione: quanto basta per arrivarci DI CORSA dalla pedana più lontana
    // (camminando non si fa in tempo: o si corre con SHIFT, o la pedana la tiene Virgilio).
    // Basta arrivare sotto: la grata non si chiude mai addosso a Dante.
    const d = g.pedane.reduce((m, p) => Math.max(m, p.x < g.x0 ? g.x0 - p.x : p.x - (g.x1 + 1)), 0);
    g.durata = Math.max(0, d - 0.6 - 0.27) / 5.4 * 1.25 + 0.5;
  }
}

function sotto(P, g) {
  const x0 = P.x - P.hw, x1 = P.x + P.hw, y0 = P.y - 1.75, y1 = P.y;
  return x1 > g.x0 && x0 < g.x1 + 1 && y1 > g.y0 && y0 < g.y1 + 1;
}

export function passoPedane(M, dt) {
  if (!M.pedane || !M.pedane.length) return;
  const P = M.P, V = M.guida, L = M.liv;
  for (const p of M.pedane) {
    const sopra = (x, y, aTerra) => aTerra && Math.abs(x - p.x) < 0.6 && Math.abs(y - p.y) < 0.2;
    const dante = !P.morto && sopra(P.x, P.y, P.aTerra);
    // Virgilio la tiene solo se gli si è detto di aspettare (tasto G): seguendo Dante ci passa sopra leggero
    const virgilio = !!V && !!V.aspetta && V.alfa > 0.5 && sopra(V.x, V.y, A_TERRA.has(V.stato));
    const prima = p.premuta;
    p.premuta = dante || virgilio; p.chi = virgilio ? 'virgilio' : dante ? 'dante' : null;
    p.k += ((p.premuta ? 1 : 0) - p.k) * Math.min(1, dt * 14);
    if (p.premuta !== prima) nota(p.premuta ? 160 : 220, 0.08, 'scatto');
  }
  for (const g of L.gruppi) {
    if (g.tipo !== 'grata' || !g.pedane || !g.pedane.length) continue;
    if (!g.bloccata) {
      let aperta;
      if (g.doppia) {
        aperta = g.pedane.every(p => p.premuta);
        if (aperta) { g.bloccata = true; nota(392, 1.4, 'campana'); nota(523, 1.4, 'campana'); M.cb.sigillo && M.cb.sigillo(g); }
      } else {
        if (g.pedane.some(p => p.premuta)) g.timer = g.durata; else g.timer = Math.max(0, g.timer - dt);
        aperta = g.timer > 0;
      }
      if (aperta && !g.aperto) { L.apriGruppo(g); sfx('porta'); }
      else if (!aperta && g.aperto && !sotto(P, g)) { L.chiudiGruppo(g); nota(110, 0.3, 'fuoco'); M.scossa = Math.max(M.scossa, 0.12); }
    }
    g.su += ((g.aperto ? 1 : 0) - g.su) * Math.min(1, dt * (g.aperto ? 7 : 11));
  }
}

/* la grata: sbarre che salgono nella volta; i sigilli hanno due rune */
export function disegnaGrata(ctx, g, t) {
  const x = g.x0, y = g.y0, w = g.x1 - g.x0 + 1, h = g.y1 - g.y0 + 1, su = g.su || 0;
  ctx.save(); ctx.beginPath(); ctx.rect(x - 0.1, y - 0.2, w + 0.2, h + 0.25); ctx.clip();
  ctx.translate(0, -su * h * 0.94);
  ctx.strokeStyle = '#2c2a2e'; ctx.lineWidth = 0.1;
  for (let i = 0; i <= w * 3; i++) {
    const xx = x + 0.17 + i / 3; if (xx > x + w) break;
    ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx, y + h - 0.05); ctx.stroke();
    ctx.fillStyle = '#4a4650'; ctx.beginPath(); ctx.moveTo(xx - 0.07, y + h - 0.16); ctx.lineTo(xx, y + h + 0.06); ctx.lineTo(xx + 0.07, y + h - 0.16); ctx.fill();
  }
  ctx.strokeStyle = '#3a363c'; ctx.lineWidth = 0.08;
  for (let yy = y + 0.5; yy < y + h; yy += 1) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
  // runa (una per ogni pedana): si accende quando la sua pedana è premuta
  const n = g.pedane ? g.pedane.length : 0;
  for (let i = 0; i < n; i++) {
    const p = g.pedane[i], rx = x + w / 2 + (i - (n - 1) / 2) * 0.42, ry = y + Math.min(1.2, h * 0.4);
    const on = g.bloccata || p.premuta;
    ctx.fillStyle = on ? (p.chi === 'virgilio' ? 'rgba(170,200,255,.95)' : 'rgba(255,170,70,.95)') : 'rgba(120,90,60,.6)';
    ctx.beginPath(); ctx.moveTo(rx, ry - 0.16); ctx.lineTo(rx + 0.12, ry); ctx.lineTo(rx, ry + 0.16); ctx.lineTo(rx - 0.12, ry); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // a tempo: la barra che si consuma
  if (!g.doppia && g.timer > 0 && !g.bloccata) {
    ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fillRect(x - 0.1, y - 0.32, w + 0.2, 0.1);
    ctx.fillStyle = `rgba(255,${140 + Math.sin(t * 12) * 40 | 0},60,.9)`; ctx.fillRect(x - 0.1, y - 0.32, (w + 0.2) * g.timer / g.durata, 0.1);
  }
}

/* la pedana: lastra con una runa, che affonda e si accende */
export function disegnaPedana(ctx, p, t) {
  const x = p.x, y = p.y - p.k * 0.05;
  ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x - 0.5, p.y - 0.04, 1.0, 0.06);
  const g = ctx.createLinearGradient(0, y - 0.16, 0, y); g.addColorStop(0, '#7a6a5a'); g.addColorStop(1, '#3a2e26');
  ctx.fillStyle = g; ctx.fillRect(x - 0.44, y - 0.16, 0.88, 0.14);
  const col = p.chi === 'virgilio' ? '170,200,255' : '255,160,60';
  const a = p.premuta ? 0.95 : 0.35 + Math.sin(t * 2.5 + x) * 0.15;
  ctx.strokeStyle = `rgba(${p.premuta ? col : '255,190,120'},${a})`; ctx.lineWidth = 0.035;
  ctx.beginPath(); ctx.moveTo(x - 0.16, y - 0.09); ctx.lineTo(x, y - 0.14); ctx.lineTo(x + 0.16, y - 0.09); ctx.moveTo(x, y - 0.14); ctx.lineTo(x, y - 0.04); ctx.stroke();
  if (p.premuta) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const gl = ctx.createRadialGradient(x, y - 0.1, 0, x, y - 0.1, 0.9); gl.addColorStop(0, `rgba(${col},.4)`); gl.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = gl; ctx.fillRect(x - 0.9, y - 1, 1.8, 1.2); ctx.restore();
  }
}
