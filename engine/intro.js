/* ============================================================
   intro.js — l'animazione d'apertura (fa anche da caricamento):
   Dante cammina nella selva oscura, esce davanti al colle che
   l'alba comincia a vestire di raggi, poi il buio si fa rosso
   e davanti a lui si alza la porta dell'Inferno.
   La linea del tempo segue il nastro dei versi (k = 0..1).
   ============================================================ */
import { clamp, lerp, ease, rng, hash } from './util.js';
import { disegnaDante, ciclo, mix, POSE } from './figura.js';

export class Intro {
  constructor(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.t = 0; this.k = 0; this.fase = 0; this.x = 0;
    const r = rng(77);
    // tronchi della selva su tre piani
    this.alberi = [0, 1, 2].map(p => Array.from({ length: 70 }, (_, i) => ({ x: i * (2.6 - p * 0.5) + r() * 2, w: (0.25 + r() * 0.5) * (1 + p * 0.6), piega: (r() - 0.5) * 0.25, rami: Math.floor(r() * 4) })));
    this.lucciole = Array.from({ length: 50 }, () => ({ x: r() * 60, y: r() * 8, f: r() * 6 }));
  }
  disegna(dt, k) {
    const cv = this.cv, ctx = this.ctx, dpr = Math.min(devicePixelRatio || 1, 2);
    const W = innerWidth, H = innerHeight;
    if (cv.width !== Math.round(W * dpr) || cv.height !== Math.round(H * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    this.t += dt; this.k += (k - this.k) * Math.min(1, dt * 2);
    const K = this.k, t = this.t;
    const S = H / 8.5;                      // pixel per unità
    // Dante cammina sempre; la camera lo segue con un passo lento
    const vel = 1.15; this.x += vel * dt; this.fase += dt * vel / 1.25;
    const camx = this.x - W / S * 0.38;
    const suolo = 6.9;
    // fasi: selva (0-.55), il colle all'alba (.5-.78), la porta (.74-1)
    const selva = 1 - clamp((K - 0.45) / 0.12, 0, 1);
    const alba = clamp((K - 0.45) / 0.1, 0, 1) * (1 - clamp((K - 0.7) / 0.08, 0, 1));
    const porta = clamp((K - 0.72) / 0.1, 0, 1);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // cielo
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, mixCol([4, 6, 10], mixArr([40, 30, 50], [20, 4, 2], porta), alba + porta));
    g.addColorStop(0.7, mixCol([8, 10, 12], mixArr([150, 80, 50], [60, 10, 4], porta), alba * 0.8 + porta));
    g.addColorStop(1, mixCol([2, 3, 4], [10, 3, 2], porta));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // il colle con l'alba
    if (alba > 0) {
      ctx.globalAlpha = alba;
      const sx = W * 0.68, sy = H * 0.42;
      const sole = ctx.createRadialGradient(sx, sy, 0, sx, sy, H * 0.6); sole.addColorStop(0, 'rgba(255,230,170,.95)'); sole.addColorStop(0.15, 'rgba(255,170,90,.45)'); sole.addColorStop(1, 'rgba(255,120,60,0)');
      ctx.fillStyle = sole; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.moveTo(W * 0.25, H); ctx.quadraticCurveTo(W * 0.62, H * 0.38, W * 0.68, H * 0.47); ctx.quadraticCurveTo(W * 0.8, H * 0.52, W * 1.05, H); ctx.fill();
      // il bordo del colle «vestito de' raggi»
      ctx.strokeStyle = 'rgba(255,200,120,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.56); ctx.quadraticCurveTo(W * 0.62, H * 0.42, W * 0.68, H * 0.47); ctx.quadraticCurveTo(W * 0.75, H * 0.5, W * 0.82, H * 0.58); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // la porta dell'Inferno
    if (porta > 0) this.porta(ctx, W, H, S, porta, t);
    // la selva: tre piani di tronchi
    if (selva > 0) {
      for (let p = 0; p < 3; p++) {
        const k = [0.35, 0.65, 1][p], col = ['#0b0f10', '#070a0a', '#030404'][p];
        ctx.globalAlpha = selva; ctx.fillStyle = col;
        for (const a of this.alberi[p]) {
          const x = (a.x - camx * k) * S; if (x < -80 || x > W + 80) continue;
          const wpx = a.w * S * 0.35;
          ctx.beginPath(); ctx.moveTo(x - wpx, H); ctx.lineTo(x - wpx * 0.6 + a.piega * H, -10); ctx.lineTo(x + wpx * 0.6 + a.piega * H, -10); ctx.lineTo(x + wpx * 1.2, H); ctx.fill();
          for (let r = 0; r < a.rami; r++) { const yy = H * (0.15 + r * 0.17), xx = x + a.piega * H * (1 - yy / H); ctx.lineWidth = wpx * 0.35; ctx.strokeStyle = col; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + (r % 2 ? 1 : -1) * S * 1.4, yy - S * 0.8); ctx.stroke(); }
        }
      }
      // raggi di luna tra i tronchi
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) { const x = ((i * 9.3 - camx * 0.5) % 30 + 30) % 30 * S * 0.9; ctx.fillStyle = `rgba(120,150,170,${0.035 * selva})`; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + S * 0.8, 0); ctx.lineTo(x + S * 3.4, H); ctx.lineTo(x + S * 1.6, H); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    }
    // il terreno
    ctx.fillStyle = mixCol([6, 7, 7], [14, 6, 4], porta); ctx.fillRect(0, suolo * S, W, H - suolo * S);
    ctx.fillStyle = mixCol([20, 24, 20], [60, 24, 14], porta); ctx.fillRect(0, suolo * S, W, 2);
    // Dante
    ctx.setTransform(S * dpr, 0, 0, S * dpr, -camx * S * dpr, 0);
    const posa = K > 0.97 ? mix(ciclo(POSE.passo, this.fase), POSE.fermo, clamp((K - 0.97) / 0.03, 0, 1)) : ciclo(POSE.passo, this.fase);
    // ombra lunga verso chi guarda
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(this.x, suolo + 0.02, 0.5, 0.07, 0, 0, 7); ctx.fill();
    disegnaDante(ctx, this.x, suolo, posa, { dir: 1 });
    // un alone caldo su Dante quando la porta lo illumina
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (porta > 0) { ctx.globalCompositeOperation = 'lighter'; const dx = (this.x - camx) * S; const a = ctx.createRadialGradient(dx, (suolo - 1) * S, 0, dx, (suolo - 1) * S, S * 2.2); a.addColorStop(0, `rgba(255,120,50,${0.18 * porta})`); a.addColorStop(1, 'rgba(255,80,20,0)'); ctx.fillStyle = a; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    // lucciole / braci
    ctx.globalCompositeOperation = 'lighter';
    for (const l of this.lucciole) {
      const x = ((l.x - camx * 0.8) % 60 + 60) % 60 * S * 0.5, y = (l.y + Math.sin(t * 0.7 + l.f) * 0.4) * S * (porta > 0 ? 1 : 0.8);
      const a = (0.4 + Math.sin(t * 2 + l.f * 3) * 0.4) * (selva * 0.6 + porta);
      if (a <= 0.02) continue;
      ctx.fillStyle = porta > 0.5 ? `rgba(255,120,40,${a})` : `rgba(200,240,160,${a * 0.6})`; ctx.beginPath(); ctx.arc(x, porta > 0.5 ? H - ((y + t * 30) % H) : y, porta > 0.5 ? 1.6 : 1.3, 0, 7); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
    // vignetta
    const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.95); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.75)'); ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
  }
  porta(ctx, W, H, S, a, t) {
    // la porta resta ferma nello schermo, a destra: Dante le va incontro
    const cx = W * 0.72, base = 6.9 * S, lw = S * 2.3, lh = S * 3.6;
    ctx.save(); ctx.globalAlpha = a;
    const fuoco = ctx.createRadialGradient(cx, base - lh * 0.45, 0, cx, base - lh * 0.45, lh * 1.6); fuoco.addColorStop(0, 'rgba(255,110,40,.55)'); fuoco.addColorStop(1, 'rgba(255,40,10,0)'); ctx.fillStyle = fuoco; ctx.fillRect(0, 0, W, H);
    // massiccio di roccia
    ctx.fillStyle = '#140806'; ctx.beginPath(); ctx.moveTo(cx - lw * 3.2, base); ctx.lineTo(cx - lw * 2.2, base - lh * 1.9); ctx.lineTo(cx - lw * 0.4, base - lh * 2.3); ctx.lineTo(cx + lw * 1.8, base - lh * 1.8); ctx.lineTo(cx + lw * 3.4, base); ctx.fill();
    // l'arco
    ctx.fillStyle = '#2a1812'; ctx.fillRect(cx - lw * 0.9, base - lh * 1.25, lw * 1.8, lh * 1.25);
    ctx.fillStyle = '#ff6a28'; ctx.beginPath(); ctx.moveTo(cx - lw * 0.6, base); ctx.lineTo(cx - lw * 0.6, base - lh * 0.75); ctx.arc(cx, base - lh * 0.75, lw * 0.6, Math.PI, 0); ctx.lineTo(cx + lw * 0.6, base); ctx.fill();
    const dentro = ctx.createLinearGradient(0, base - lh, 0, base); dentro.addColorStop(0, 'rgba(255,220,140,.8)'); dentro.addColorStop(1, 'rgba(160,30,10,.2)'); ctx.fillStyle = dentro; ctx.fill();
    // l'iscrizione, che si accende lettera per lettera
    const scritta = 'LASCIATE OGNE SPERANZA, VOI CH’INTRATE';
    const n = Math.floor(scritta.length * clamp(a * 1.4 - 0.2, 0, 1));
    ctx.font = `700 ${Math.max(10, S * 0.2)}px Cinzel, serif`; ctx.textAlign = 'center';
    ctx.shadowColor = '#ff5010'; ctx.shadowBlur = 14 + Math.sin(t * 3) * 4; ctx.fillStyle = '#ffb070';
    ctx.fillText(scritta.slice(0, n), cx, base - lh * 1.12);
    ctx.restore();
  }
}
function mixArr(a, b, k) { k = clamp(k, 0, 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)]; }
function mixCol(a, b, k) { const c = mixArr(a, b, k); return `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`; }
