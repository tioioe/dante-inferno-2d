/* ============================================================
   render.js — disegno del mondo su canvas 2D:
   sfondi a strati (parallasse), blocchi in cache a pezzi,
   porte/ponti/lapidi, trappole, oggetti, figure, particelle,
   buio con le luci (torce, bracieri, Dante) e bagliori.
   ============================================================ */
import { clamp, lerp, hash, rng } from './util.js';
import { disegnaPersonaggio, disegnaRichiamo } from './personaggi.js';
import { chiParla } from './dialogo.js';
import { disegnaGrata, disegnaPedana } from './pedane.js';
import { disegnaSpeciali } from './speciali.js';
import { disegnaDante, disegnaDanteSchiena, disegnaDemone, disegnaInsetto, POSE, VIRGILIO, posArma, lungArma, ancoraNastro, Nastro, stella, scia } from './figura.js';

const VISTA_H = 11.5;     // blocchi visibili in verticale
const PEZZO = 8;          // lato di un pezzo di cache, in blocchi

const COLPI_SCIA = new Set(['fendente', 'carica', 'rovescio', 'affondoD', 'colpoAlto', 'riposta']);   // stati in cui la spada lascia la scia

export class Render {
  constructor(canvas) {
    this.cv = canvas; this.ctx = canvas.getContext('2d');
    this.cam = { x: 0, y: 0, tx: 0, ty: 0, look: 0 };
    this.cache = new Map(); this.S = 40; this.dpr = 1;
    this.luce = document.createElement('canvas'); this.lctx = this.luce.getContext('2d');
    this.ridimensiona(); addEventListener('resize', () => this.ridimensiona());
  }
  ridimensiona() {
    const dpr = this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = innerWidth, h = innerHeight;
    this.cv.width = Math.round(w * dpr); this.cv.height = Math.round(h * dpr);
    this.W = w; this.H = h;
    this.S = Math.min(h / VISTA_H, w / 15);
    this.luce.width = Math.ceil(w / 2); this.luce.height = Math.ceil(h / 2);
    this.svuotaCache();
  }
  svuotaCache() { this.cache.clear(); }

  /* prepara i materiali di una zona */
  impostaZona(zona, liv) {
    this.zona = zona; this.liv = liv; this.T = zona.tema; this.svuotaCache();
    this.tex = texRoccia(this.T);
    this.strati = [strato(this.T, 0, liv), strato(this.T, 1, liv)];
    this.cam.x = this.cam.tx; this.cam.y = this.cam.ty;
  }

  /* ---------- telecamera ---------- */
  segui(P, dt, subito = false) {
    const vw = this.W / this.S, vh = this.H / this.S, L = this.liv;
    const avanti = ['corsa', 'aria'].includes(P.stato) ? P.dir * 2.2 : P.dir * 1.2;
    this.cam.look += (avanti - this.cam.look) * Math.min(1, dt * 1.6);
    let tx = P.x + this.cam.look, ty = P.y - 2.2;
    tx = clamp(tx, vw / 2, Math.max(vw / 2, L.w - vw / 2)); ty = clamp(ty, vh / 2, Math.max(vh / 2, L.h - vh / 2 + 0.5));
    if (subito) { this.cam.x = tx; this.cam.y = ty; return; }
    this.cam.x += (tx - this.cam.x) * Math.min(1, dt * 5);
    const dy = ty - this.cam.y; this.cam.y += dy * Math.min(1, dt * (Math.abs(dy) > 2.5 ? 6 : 3));
  }

  /* ---------- disegno di un fotogramma ---------- */
  disegna(M, t, opz = {}) {
    const ctx = this.ctx, S = this.S, dpr = this.dpr, L = this.liv, T = this.T;
    const vw = this.W / S, vh = this.H / S;
    let cx = this.cam.x, cy = this.cam.y;
    if (M.scossa > 0) { cx += (Math.random() - 0.5) * M.scossa * 0.5; cy += (Math.random() - 0.5) * M.scossa * 0.5; }
    const x0 = cx - vw / 2, y0 = cy - vh / 2;
    this.vista = { x0, y0, x1: x0 + vw, y1: y0 + vh };
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    // cielo / fondo
    const g = ctx.createLinearGradient(0, 0, 0, this.H); g.addColorStop(0, T.cielo[0]); g.addColorStop(1, T.cielo[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, this.W, this.H);
    // sfondi lontani
    this.disegnaStrato(this.strati[0], 0.18, x0, y0);
    if (this.zona.disegnaSfondo && S > 0 && isFinite(x0 + y0)) { ctx.save(); try { this.zona.disegnaSfondo(ctx, { x0, y0, S, W: this.W, H: this.H, t, L }); } catch (e) { } ctx.restore(); }
    this.disegnaStrato(this.strati[1], 0.45, x0, y0);
    // da qui in unità di gioco
    ctx.setTransform(S * dpr, 0, 0, S * dpr, -x0 * S * dpr, -y0 * S * dpr);
    this.disegnaMuroDiFondo(x0, y0, vw, vh);
    this.disegnaDecoriDietro(M, t);
    this.disegnaPezzi(x0, y0, vw, vh);
    this.disegnaLiquidi(x0, y0, vw, vh, t);
    this.disegnaGruppi(M, t);
    for (const p of M.pedane || []) if (p.x > this.vista.x0 - 2 && p.x < this.vista.x1 + 2) disegnaPedana(ctx, p, t);
    this.disegnaLapidi(M, t);
    this.disegnaTrappole(M, t);
    this.disegnaOggetti(M, t);
    // figure (durante il fermo-immagine le pose restano immobili)
    this.dtPosa = M.fermo > 0 ? 0 : (this.ultimoDt || 0.016) * (M.lento > 0 ? 0.3 : 1); this.M = M;
    // le anime da ascoltare (dietro ai nemici e a Dante)
    const parla = chiParla();
    for (const n of M.personaggi || []) {
      if (n.x < this.vista.x0 - 4 || n.x > this.vista.x1 + 4) continue;
      n.parla = parla === n.d.chi;
      const tv = performance.now() / 1000;            // si muovono anche quando il mondo è fermo per il dialogo
      disegnaPersonaggio(ctx, n, tv);
      if (!n.parlato && Math.abs(n.x - M.P.x) < 14) disegnaRichiamo(ctx, n, tv);
    }
    for (const n of M.nemici) this.disegnaNemico(n, t);
    disegnaSpeciali(ctx, M, t, this.vista);
    if (M.guida && !opz.nascondiDante) this.disegnaGuida(M.guida, t);
    this.disegnaGiocatore(M.P, t, opz);
    for (const n of M.nemici) if (n.disegnaMura) n.disegnaMura(ctx, t);
    for (const m of M.massi) { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.rot); ctx.fillStyle = T.lastra || '#5a4a40'; ctx.fillRect(-0.5, -0.18, 1, 0.36); ctx.restore(); }
    this.disegnaParticelle(M.part, false);
    // buio e luci
    this.disegnaLuci(M, t, x0, y0);
    this.disegnaLuceSfondo(x0, y0, vw, vh, t);
    ctx.setTransform(S * dpr, 0, 0, S * dpr, -x0 * S * dpr, -y0 * S * dpr);
    this.disegnaParticelle(M.part, true);
    this.disegnaEffetti(M, t);
    this.disegnaBagliori(M, t);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.disegnaCalore(t, x0, y0);
    const pg = this.zona.pioggia;          // 'pioggia' | 'fuoco' | 'neve', oppure { tipo, da }: comincia dalla colonna da
    if (pg) {
      const k = pg.da != null ? Math.min(1, Math.max(0, (x0 + this.W / this.S / 2 - pg.da) / 8)) : 1;
      if (k > 0) { ctx.globalAlpha = k; this.disegnaPioggia(pg.tipo || pg, t, x0, y0, M.vento); ctx.globalAlpha = 1; }
    }
    if (T.nebbia) { ctx.fillStyle = T.nebbia; ctx.fillRect(0, 0, this.W, this.H); }
  }

  disegnaStrato(st, k, x0, y0, soloLuce = false) {
    const ctx = this.ctx, S = this.S;
    const sx = x0 * S * k, sy = (y0 - this.liv.h / 2) * S * k * 0.5;
    const w = st.width * (S / st.S), h = st.height * (S / st.S);
    let ox = -(sx % w); if (ox > 0) ox -= w;
    const oy = this.H - h * 0.92 - sy;
    for (let x = ox; x < this.W; x += w) ctx.drawImage(st, x, oy, w, h);
    if (soloLuce) return;
    if (oy + h < this.H) { ctx.fillStyle = k < 0.3 ? this.T.lontano : this.T.medio; ctx.fillRect(0, oy + h - 1, this.W, this.H - oy - h + 1); }
  }
  /* muro di roccia scura dietro lo spazio aperto delle caverne (dà profondità) */
  disegnaMuroDiFondo(x0, y0, vw, vh) {
    const ctx = this.ctx, L = this.liv, T = this.T;
    if (!T.fondo) return;
    ctx.fillStyle = T.fondo;
    const a = Math.max(0, Math.floor(x0)), b = Math.min(L.w - 1, Math.ceil(x0 + vw));
    const c = Math.max(0, Math.floor(y0)), d = Math.min(L.h - 1, Math.ceil(y0 + vh));
    const zf = L.def.fondo || null;   // [y da cui inizia il muro di fondo] facoltativo
    if (!zf) return;
    for (let y = Math.max(c, zf); y <= d; y++) { ctx.globalAlpha = clamp((y - zf) / 4, 0, 1) * 0.85; ctx.fillRect(a, y, b - a + 1, 1.02); }
    ctx.globalAlpha = 1;
  }

  /* ---------- blocchi in cache ---------- */
  disegnaPezzi(x0, y0, vw, vh) {
    const L = this.liv;
    // i blocchi cambiati invalidano i loro pezzi
    if (L.cambiati.length) { for (const [x, y] of L.cambiati) { for (const dx of [-1, 0, 1]) for (const dy of [-1, 0, 1]) this.cache.delete(Math.floor((x + dx) / PEZZO) + ',' + Math.floor((y + dy) / PEZZO)); } L.cambiati.length = 0; }
    const a = Math.floor(x0 / PEZZO), b = Math.floor((x0 + vw) / PEZZO), c = Math.floor(y0 / PEZZO), d = Math.floor((y0 + vh) / PEZZO);
    for (let py = c; py <= d; py++) for (let px = a; px <= b; px++) {
      const k = px + ',' + py; let cv = this.cache.get(k);
      if (!cv) { cv = this.creaPezzo(px, py); this.cache.set(k, cv); }
      if (cv !== 1) this.ctx.drawImage(cv, px * PEZZO - 0.25, py * PEZZO - 0.25, PEZZO + 0.5, PEZZO + 0.5);
    }
    if (this.cache.size > 160) { let n = 0; for (const k of this.cache.keys()) { if (n++ > 60) break; this.cache.delete(k); } }
  }
  creaPezzo(px, py) {
    const L = this.liv, T = this.T;
    const res = Math.min(72, Math.round(this.S * this.dpr));
    const M = 0.25;    // margine (per rocce che sbordano)
    const cv = document.createElement('canvas'); cv.width = cv.height = Math.round((PEZZO + 2 * M) * res);
    const c = cv.getContext('2d'); c.setTransform(res, 0, 0, res, (M - px * PEZZO) * res, (M - py * PEZZO) * res);
    let vuoto = true;
    for (let y = py * PEZZO - 1; y <= (py + 1) * PEZZO; y++) for (let x = px * PEZZO - 1; x <= (px + 1) * PEZZO; x++) {
      const ch = L.tile(x, y); if (ch === ' ' || ch === undefined || y < 0) continue;
      vuoto = false; disegnaBlocco(c, L, x, y, ch, T, this.tex);
    }
    return vuoto ? 1 : cv;
  }

  /* le cose che ardono nello sfondo si vedono anche nel buio, ma solo dove c'è aria aperta */
  disegnaLuceSfondo(x0, y0, vw, vh, t) {
    const st = this.strati && this.strati[0]; if (!st || !st.luce || !(this.T.buio > 0)) return;
    const ctx = this.ctx, L = this.liv, S = this.S, dpr = this.dpr;
    ctx.save();
    ctx.setTransform(S * dpr, 0, 0, S * dpr, -x0 * S * dpr, -y0 * S * dpr);
    ctx.beginPath();
    const a = Math.floor(x0), b = Math.ceil(x0 + vw), c = Math.floor(y0), d = Math.ceil(y0 + vh);
    for (let y = c; y <= d; y++) { let ini = null; for (let x = a; x <= b + 1; x++) { const aria = x <= b && (y < 0 || y >= L.h || x < 0 || x >= L.w || !L.solido(x, y)); if (aria && ini === null) ini = x; else if (!aria && ini !== null) { ctx.rect(ini, y, x - ini, 1); ini = null; } } }
    ctx.clip();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (this.T.luceSfondo ?? 0.55) * (0.9 + Math.sin(t * 1.3) * 0.1);
    this.disegnaStrato(st.luce, 0.18, x0, y0, true);
    ctx.restore();
  }
  /* il calore dell'abisso che sale dal basso e la cenere che cade */
  disegnaCalore(t, x0, y0) {
    const ctx = this.ctx, T = this.T, W = this.W, H = this.H, S = this.S;
    ctx.save();
    const col = T.calore === undefined ? '255,70,20' : T.calore;
    if (col) {
      const a = (T.caloreA ?? 0.14) * (0.8 + Math.sin(t * 0.9) * 0.12 + Math.sin(t * 2.3) * 0.08);
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(0, H, 0, H * 0.4); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(0.5, `rgba(${col},${a * 0.35})`); g.addColorStop(1, `rgba(${col},0)`);
      ctx.fillStyle = g; ctx.fillRect(0, H * 0.4, W, H * 0.6);
    }
    const n = T.cenere ?? 40;
    if (n > 0) {
      ctx.globalCompositeOperation = 'source-over';
      const ox = -x0 * S * 0.7, oy = -y0 * S * 0.7;
      for (let i = 0; i < n; i++) {
        const sx = ((hash(i, 41) * W * 1.2 + ox + Math.sin(t * 0.7 + i) * 24 + t * 8) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1;
        const sy = ((hash(i, 42) * H + t * (14 + hash(i, 43) * 22) + oy) % H + H) % H, r = 0.8 + hash(i, 44) * 1.8;
        ctx.fillStyle = `rgba(${T.coloreCenere || '170,160,152'},${0.18 + hash(i, 45) * 0.3})`;
        ctx.save(); ctx.translate(sx, sy); ctx.rotate(t * (hash(i, 46) - 0.5) * 3 + i); ctx.fillRect(-r, -r * 0.45, r * 2, r * 0.9); ctx.restore();
      }
    }
    ctx.restore();
  }
  /* pioggia sullo schermo: «piova etterna», «dilatate falde di fuoco», neve di Cocito */
  disegnaPioggia(tipo, t, x0, y0, vento) {
    const ctx = this.ctx, W = this.W, H = this.H, S = this.S, ox = -x0 * S * 0.9, oy = -y0 * S * 0.9;
    const v = vento ? vento.forza : 0;
    ctx.save();
    if (tipo === 'pioggia') {
      ctx.strokeStyle = 'rgba(170,185,200,.28)'; ctx.lineWidth = 1.2; ctx.beginPath();
      for (let i = 0; i < 160; i++) { const sx = ((hash(i, 1) * W * 1.3 + ox - t * 60) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15, sy = ((hash(i, 2) * H + t * 900 + oy) % H + H) % H; ctx.moveTo(sx, sy); ctx.lineTo(sx - 9, sy + 26); }
      ctx.stroke();
      ctx.fillStyle = 'rgba(225,235,245,.55)';
      for (let i = 0; i < 40; i++) { const sx = ((hash(i, 3) * W + ox - t * 40) % W + W) % W, sy = ((hash(i, 4) * H + t * 380 + oy) % H + H) % H; ctx.beginPath(); ctx.arc(sx, sy, 1.6 + hash(i, 5) * 1.6, 0, 7); ctx.fill(); }
    } else if (tipo === 'fuoco') {
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 46; i++) { const sx = ((hash(i, 6) * W + ox + Math.sin(t * 0.8 + i) * 20) % W + W) % W, sy = ((hash(i, 7) * H + t * (60 + hash(i, 8) * 50) + oy) % H + H) % H, r = 2 + hash(i, 9) * 4; const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 3); g.addColorStop(0, 'rgba(255,220,140,.9)'); g.addColorStop(0.35, 'rgba(255,110,30,.5)'); g.addColorStop(1, 'rgba(255,60,0,0)'); ctx.fillStyle = g; ctx.fillRect(sx - r * 3, sy - r * 3, r * 6, r * 6); }
    } else if (tipo === 'neve') {
      ctx.fillStyle = 'rgba(235,245,255,.7)';
      for (let i = 0; i < 120; i++) { const sx = ((hash(i, 10) * W + ox + t * (20 + v * 90) + Math.sin(t + i) * 12) % W + W) % W, sy = ((hash(i, 11) * H + t * (40 + hash(i, 12) * 40) + oy) % H + H) % H; ctx.beginPath(); ctx.arc(sx, sy, 0.8 + hash(i, 13) * 1.6, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }
  disegnaLiquidi(x0, y0, vw, vh, t) {
    const ctx = this.ctx, L = this.liv, lava = this.zona.liquido === 'lava';
    const a = Math.max(0, Math.floor(x0)), b = Math.min(L.w - 1, Math.ceil(x0 + vw)), c = Math.max(0, Math.floor(y0)), d = Math.min(L.h - 1, Math.ceil(y0 + vh));
    for (let y = c; y <= d; y++) for (let x = a; x <= b; x++) {
      if (L.tile(x, y) !== '~') continue;
      const sup = L.tile(x, y - 1) !== '~';
      const o = sup ? 0.18 + Math.sin(t * 2 + x * 0.9) * 0.06 : 0;
      const g = ctx.createLinearGradient(0, y, 0, y + 1);
      if (lava) { g.addColorStop(0, '#ffb040'); g.addColorStop(0.4, '#e04a10'); g.addColorStop(1, '#5a0a04'); }
      else if (this.zona.liquido === 'sangue') { g.addColorStop(0, '#9a1010'); g.addColorStop(1, '#300404'); }
      else if (this.zona.liquido === 'fango' || this.zona.liquido === 'palude') { g.addColorStop(0, '#3a3a22'); g.addColorStop(1, '#10120a'); }
      else if (this.zona.liquido === 'pece') { g.addColorStop(0, '#2a2420'); g.addColorStop(1, '#050403'); }
      else { g.addColorStop(0, '#2a3a40'); g.addColorStop(1, '#0a1014'); }
      ctx.fillStyle = g; ctx.fillRect(x - 0.01, y + o, 1.02, 1.01 - o);
      if (sup) {
        ctx.strokeStyle = lava ? 'rgba(255,230,140,.8)' : this.zona.liquido === 'sangue' ? 'rgba(255,90,70,.6)' : this.zona.liquido === 'pece' ? 'rgba(160,140,110,.5)' : 'rgba(160,200,210,.45)'; ctx.lineWidth = 0.04;
        if (this.zona.liquido === 'pece' && hash(x, Math.floor(t * 0.7)) > 0.8) { ctx.fillStyle = 'rgba(70,60,50,.9)'; ctx.beginPath(); ctx.arc(x + 0.5, y + 0.2, 0.06 + (t * 0.7 % 1) * 0.12, Math.PI, 0); ctx.fill(); }
        ctx.beginPath(); for (let i = 0; i <= 4; i++) { const xx = x + i / 4, yy = y + 0.18 + Math.sin(t * 2 + xx * 3.2) * 0.06; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
        if (lava && hash(x, Math.floor(t * 2)) > 0.85) { ctx.fillStyle = 'rgba(255,220,120,.8)'; ctx.beginPath(); ctx.arc(x + hash(x, 3) , y + 0.25, 0.06, 0, 7); ctx.fill(); }
      }
    }
  }

  /* porte, cancelli, macigni, ponti */
  disegnaGruppi(M, t) {
    const ctx = this.ctx, L = this.liv, v = this.vista;
    for (const g of L.gruppi) {
      if (g.x1 + 2 < v.x0 || g.x0 - 2 > v.x1) continue;
      const x = g.x0, y = g.y0, w = g.x1 - g.x0 + 1, h = g.y1 - g.y0 + 1;
      if (g.tipo === 'porta') {
        if (g.aperto) { // battenti spalancati contro gli stipiti
          ctx.fillStyle = '#4a2e12'; ctx.fillRect(x - 0.08, y, 0.12, h); ctx.fillRect(x + w - 0.04, y, 0.12, h); continue;
        }
        const gr = ctx.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, '#5a3a18'); gr.addColorStop(0.5, '#9a6a30'); gr.addColorStop(1, '#4a2c10');
        ctx.fillStyle = gr; ctx.fillRect(x, y, w, h);
        ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 0.05; ctx.strokeRect(x + 0.06, y + 0.06, w - 0.12, h - 0.12);
        ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
        ctx.fillStyle = '#e0b04a'; for (let yy = y + 0.35; yy < y + h; yy += 0.6) for (const xx of [x + 0.2, x + w - 0.2]) { ctx.beginPath(); ctx.arc(xx, yy, 0.045, 0, 7); ctx.fill(); }
        ctx.strokeStyle = 'rgba(255,190,90,' + (0.35 + Math.sin(t * 2) * 0.15) + ')'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(x + w / 2, y + h * 0.42, 0.18, 0, 7); ctx.stroke();
      } else if (g.tipo === 'cancello') {
        const su = g.aperto ? Math.min(1, (g.tApre || 1)) : 0;
        ctx.save(); ctx.beginPath(); ctx.rect(x - 0.1, y - 0.2, w + 0.2, h + 0.2); ctx.clip();
        ctx.translate(0, -su * h * 0.92);
        ctx.strokeStyle = '#2a2a30'; ctx.lineWidth = 0.09;
        for (let i = 0; i <= w * 3; i++) { const xx = x + 0.17 + i / 3; if (xx > x + w) break; ctx.beginPath(); ctx.moveTo(xx, y); ctx.lineTo(xx, y + h - 0.05); ctx.stroke(); ctx.fillStyle = '#3a3a44'; ctx.beginPath(); ctx.moveTo(xx - 0.07, y + h - 0.15); ctx.lineTo(xx, y + h + 0.05); ctx.lineTo(xx + 0.07, y + h - 0.15); ctx.fill(); }
        for (let yy = y + 0.5; yy < y + h; yy += 1) { ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w, yy); ctx.stroke(); }
        ctx.restore();
      } else if (g.tipo === 'grata') {
        disegnaGrata(ctx, g, t);
      } else if (g.tipo === 'masso') {
        if (g.aperto) continue;
        const cx = x + w / 2, cy = y + h / 2, r = Math.max(w, h) / 2 + 0.1;
        const gr = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r); gr.addColorStop(0, this.T.rocciaChiara); gr.addColorStop(1, this.T.rocciaScura);
        ctx.fillStyle = gr; ctx.beginPath();
        for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, rr = r * (0.88 + hash(i, g.x0) * 0.14); const px = cx + Math.cos(a) * rr * (w / Math.max(w, h)), py = cy + Math.sin(a) * rr * (h / Math.max(w, h)); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(cx - 0.2, cy - r * 0.6); ctx.lineTo(cx + 0.05, cy - 0.1); ctx.lineTo(cx - 0.15, cy + 0.4); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,180,90,' + (0.25 + Math.sin(t * 2.4) * 0.12) + ')'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(cx, cy, 0.25, 0, 7); ctx.stroke();
      } else if (g.tipo === 'ponte' && !g.aperto) {
        // ponte alzato: in piedi sul lato lontano, con le catene
        const lato = g.lapide && g.lapide.x < x ? x + w : x;     // il perno è dalla parte opposta alla lapide
        const dirp = lato === x ? 1 : -1;
        ctx.fillStyle = '#5a3a1e'; ctx.fillRect(lato - (dirp > 0 ? 0 : 0.36), y + 1 - w, 0.36, w);
        ctx.strokeStyle = '#2a180a'; ctx.lineWidth = 0.025; for (let i = 0; i < w; i++) { ctx.beginPath(); ctx.moveTo(lato - (dirp > 0 ? 0 : 0.36), y + 1 - i); ctx.lineTo(lato + (dirp > 0 ? 0.36 : 0), y + 1 - i); ctx.stroke(); }
        ctx.strokeStyle = '#6a6a70'; ctx.lineWidth = 0.035; ctx.setLineDash([0.08, 0.05]);
        ctx.beginPath(); ctx.moveTo(lato + dirp * 0.2, y + 1 - w + 0.1); ctx.lineTo(lato + dirp * 0.15, y + 1 - w - 2); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  }
  disegnaLapidi(M, t) {
    const ctx = this.ctx;
    for (const l of this.liv.lapidi) {
      const x = l.x, y = l.y; if (x < this.vista.x0 - 2 || x > this.vista.x1 + 2) continue;
      ctx.fillStyle = this.T.lapide || '#6a5a50';
      ctx.beginPath(); ctx.moveTo(x - 0.38, y); ctx.lineTo(x - 0.38, y - 0.95); ctx.quadraticCurveTo(x - 0.38, y - 1.3, x, y - 1.32); ctx.quadraticCurveTo(x + 0.38, y - 1.3, x + 0.38, y - 0.95); ctx.lineTo(x + 0.38, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 0.18, y - 1.0, 0.2, 1.0);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(x - 0.5, y - 0.08, 1, 0.08);
      const acc = l.risolta ? 0.25 : 0.7 + Math.sin(t * 3 + x) * 0.25;
      ctx.strokeStyle = `rgba(255,${l.risolta ? 220 : 170},${l.risolta ? 160 : 80},${acc})`; ctx.lineWidth = 0.035;
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 0.22, y - 0.95 + i * 0.18); ctx.lineTo(x + 0.22 - (i === 3 ? 0.15 : 0), y - 0.95 + i * 0.18); ctx.stroke(); }
      if (!l.risolta) { ctx.font = 'bold 0.34px Cinzel, serif'; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(255,200,110,${acc})`; ctx.fillText(romano(l.n + 1), x, y - 1.04); }
    }
  }
  disegnaTrappole(M, t) {
    const ctx = this.ctx;
    for (const tr of M.trappole) {
      if (tr.x < this.vista.x0 - 2 || tr.x > this.vista.x1 + 2) continue;
      const x = tr.cx, y = tr.cy;
      if (tr.tipo === 'spuntoni') {
        ctx.fillStyle = '#2a2420'; ctx.fillRect(x + 0.04, y + 0.9, 0.92, 0.1);
        const h = tr.su * 0.62;
        if (h > 0.01) { ctx.fillStyle = '#c8c0b8'; for (let i = 0; i < 5; i++) { const xx = x + 0.12 + i * 0.19; ctx.beginPath(); ctx.moveTo(xx - 0.07, y + 0.92); ctx.lineTo(xx, y + 0.92 - h); ctx.lineTo(xx + 0.07, y + 0.92); ctx.fill(); } ctx.fillStyle = 'rgba(120,10,10,.6)'; ctx.fillRect(x + 0.1, y + 0.92 - h, 0.8, 0.06); }
        else { ctx.fillStyle = '#9a928a'; for (let i = 0; i < 5; i++) ctx.fillRect(x + 0.09 + i * 0.19, y + 0.88, 0.06, 0.03); }
      } else if (tr.tipo === 'lama') {
        // fessura nel soffitto e lama
        ctx.fillStyle = '#1a1410'; ctx.fillRect(x + 0.32, y - 1.05, 0.36, 0.08);
        const fondo = y - 1 + tr.giu * 2 + 0.02;
        const g = ctx.createLinearGradient(x + 0.3, 0, x + 0.7, 0); g.addColorStop(0, '#8a9098'); g.addColorStop(0.5, '#e8ecf0'); g.addColorStop(1, '#7a8088');
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 0.34, y - 1); ctx.lineTo(x + 0.66, y - 1); ctx.lineTo(x + 0.66, fondo - 0.25); ctx.lineTo(x + 0.34, fondo); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = 'rgba(120,0,0,.6)'; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(x + 0.34, fondo); ctx.lineTo(x + 0.66, fondo - 0.25); ctx.stroke();
        ctx.fillStyle = '#2a2420'; ctx.fillRect(x + 0.2, y + 0.92, 0.6, 0.08);
      } else if (tr.tipo === 'fiamma') {
        ctx.fillStyle = '#2a2018'; ctx.fillRect(x + 0.2, y + 0.86, 0.6, 0.14);
        ctx.fillStyle = tr.on ? '#ff8030' : '#3a1a10'; for (let i = 0; i < 3; i++) ctx.fillRect(x + 0.27 + i * 0.17, y + 0.88, 0.1, 0.04);
        if (tr.on === 1) { const g = ctx.createLinearGradient(0, y + 1, 0, y - 1.6); g.addColorStop(0, 'rgba(255,240,180,.95)'); g.addColorStop(0.3, 'rgba(255,140,40,.8)'); g.addColorStop(1, 'rgba(200,40,10,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x + 0.25, y + 0.9); ctx.quadraticCurveTo(x + 0.1 + Math.sin(t * 20) * 0.08, y - 0.4, x + 0.5, y - 1.6); ctx.quadraticCurveTo(x + 0.9 + Math.sin(t * 17) * 0.08, y - 0.4, x + 0.75, y + 0.9); ctx.fill(); }
      } else if (tr.tipo === 'macigno') {
        ctx.save(); ctx.translate(tr.x, tr.y); ctx.rotate(tr.rot);
        const g = ctx.createRadialGradient(-0.2, -0.25, 0.05, 0, 0, tr.r); g.addColorStop(0, this.T.rocciaChiara); g.addColorStop(0.7, this.T.roccia); g.addColorStop(1, this.T.rocciaScura);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, tr.r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(-tr.r * 0.7, -0.1); ctx.lineTo(0.1, 0.05); ctx.lineTo(tr.r * 0.6, -0.3); ctx.moveTo(0.1, 0.05); ctx.lineTo(0, tr.r * 0.8); ctx.stroke();
        ctx.restore();
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(tr.x, tr.y + tr.r + 0.02, tr.r * 0.8, 0.07, 0, 0, 7); ctx.fill();
      } else if (tr.tipo === 'cade') {
        const fuoco = this.zona.caduta === 'fuoco';
        // la nube (o la crepa rovente) da cui cade
        ctx.fillStyle = fuoco ? 'rgba(255,110,30,.35)' : 'rgba(180,200,220,.18)'; ctx.beginPath(); ctx.ellipse(x + 0.5, y + 1, 1.4, 0.18, 0, 0, 7); ctx.fill();
        for (const g of tr.pezzi) {
          if (fuoco) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, 0.3); gg.addColorStop(0, 'rgba(255,240,180,.95)'); gg.addColorStop(0.4, 'rgba(255,130,30,.8)'); gg.addColorStop(1, 'rgba(200,40,0,0)'); ctx.fillStyle = gg; ctx.beginPath(); ctx.ellipse(g.x, g.y, 0.2, 0.32, 0, 0, 7); ctx.fill(); ctx.restore(); }
          else { ctx.fillStyle = '#e8f2ff'; ctx.beginPath(); ctx.arc(g.x, g.y, 0.11, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(200,220,255,.35)'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(g.x, g.y - 0.1); ctx.lineTo(g.x, g.y - 0.5); ctx.stroke(); }
        }
      } else if (tr.tipo === 'stalattite') {
        if (tr.stato === 'rotta') continue;
        const sh = tr.stato === 'trema' ? Math.sin(t * 80) * 0.04 : 0;
        const yy = tr.stato === 'cade' ? tr.y : y;
        ctx.fillStyle = this.T.rocciaChiara; ctx.beginPath(); ctx.moveTo(x + 0.15 + sh, yy); ctx.lineTo(x + 0.85 + sh, yy); ctx.lineTo(x + 0.5 + sh, yy + 0.95); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.moveTo(x + 0.55 + sh, yy); ctx.lineTo(x + 0.85 + sh, yy); ctx.lineTo(x + 0.5 + sh, yy + 0.95); ctx.closePath(); ctx.fill();
      }
    }
  }
  disegnaDecoriDietro(M, t) {
    const ctx = this.ctx;
    for (const d of M.decori) {
      if (d.x < this.vista.x0 - 3 || d.x > this.vista.x1 + 3) continue;
      if (d.tipo === 'torcia') {
        ctx.fillStyle = '#2a1a10'; ctx.fillRect(d.x - 0.05, d.y - 1.6, 0.1, 0.5); ctx.fillStyle = '#5a4030'; ctx.fillRect(d.x - 0.12, d.y - 1.7, 0.24, 0.1);
        fiamma(ctx, d.x, d.y - 1.72, 0.32, t + d.x);
      } else if (d.tipo === 'braciere') {
        ctx.strokeStyle = '#2a2420'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(d.x - 0.3, d.y); ctx.lineTo(d.x, d.y - 0.7); ctx.lineTo(d.x + 0.3, d.y); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x, d.y - 0.7); ctx.stroke();
        ctx.fillStyle = '#3a3028'; ctx.beginPath(); ctx.moveTo(d.x - 0.4, d.y - 0.9); ctx.lineTo(d.x + 0.4, d.y - 0.9); ctx.lineTo(d.x + 0.25, d.y - 0.65); ctx.lineTo(d.x - 0.25, d.y - 0.65); ctx.closePath(); ctx.fill();
        if (d.acceso) fiamma(ctx, d.x, d.y - 0.9, 0.55, t * 1.1 + d.x); else { ctx.fillStyle = 'rgba(255,90,30,.35)'; ctx.beginPath(); ctx.ellipse(d.x, d.y - 0.92, 0.25, 0.05, 0, 0, 7); ctx.fill(); }
      } else if (d.tipo === 'scheletro') {
        ctx.strokeStyle = '#cfc4ae'; ctx.lineWidth = 0.05;
        ctx.beginPath(); ctx.moveTo(d.x - 0.5, d.y - 0.06); ctx.lineTo(d.x + 0.3, d.y - 0.08); ctx.stroke();
        for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(d.x - 0.2 + i * 0.1, d.y - 0.12, 0.08, Math.PI, 0); ctx.stroke(); }
        ctx.fillStyle = '#d8ccb4'; ctx.beginPath(); ctx.arc(d.x + 0.45, d.y - 0.12, 0.12, 0, 7); ctx.fill(); ctx.fillStyle = '#1a1210'; ctx.beginPath(); ctx.arc(d.x + 0.49, d.y - 0.14, 0.03, 0, 7); ctx.fill();
      } else if (d.tipo === 'catene') {
        ctx.strokeStyle = '#4a4a50'; ctx.lineWidth = 0.035; ctx.setLineDash([0.1, 0.05]);
        const sw = Math.sin(t * 0.8 + d.seme) * 0.08;
        ctx.beginPath(); ctx.moveTo(d.x, d.y - 1); ctx.quadraticCurveTo(d.x + sw, d.y + 0.6, d.x + sw * 2, d.y + 1.6); ctx.stroke(); ctx.setLineDash([]);
      } else if (d.tipo === 'anime') {
        // folla di anime che passano (decoro)
        for (let i = 0; i < 6; i++) {
          const ph = (t * 0.25 + i / 6 + d.seme * 0.1) % 1, xx = d.x - 3 + ph * 6, a = Math.sin(ph * Math.PI) * 0.35;
          ctx.fillStyle = `rgba(170,190,220,${a})`; ctx.beginPath(); ctx.ellipse(xx, d.y - 0.75 - Math.sin(t * 3 + i) * 0.05, 0.17, 0.55, 0, 0, 7); ctx.fill();
          ctx.beginPath(); ctx.arc(xx + 0.05, d.y - 1.42, 0.12, 0, 7); ctx.fill();
        }
      }
    }
    if (M.uscita) { const u = M.uscita, a = 0.55 + Math.sin(t * 2) * 0.15; const g = this.ctx.createRadialGradient(u.x, u.y - 1.4, 0.1, u.x, u.y - 1.4, 2); g.addColorStop(0, `rgba(255,240,200,${a})`); g.addColorStop(1, 'rgba(255,200,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(u.x, u.y - 1.4, 0.9, 1.6, 0, 0, 7); ctx.fill(); }
  }
  disegnaOggetti(M, t) {
    const ctx = this.ctx;
    for (const o of M.oggetti) {
      if (o.x < this.vista.x0 - 2 || o.x > this.vista.x1 + 2) continue;
      const b = Math.sin(t * 2.5 + o.x) * 0.06;
      if (o.tipo === 'chiave') continue;                // le chiavi le disegna speciali.js
      if (o.tipo === 'pozione') pozione(ctx, o.x, o.y - 0.02 + b * 0.5, t);
      else manufatto(ctx, o.x, o.y - 0.45 + b, o.def.icona || 'reliquia', t);
    }
  }
  disegnaNemico(n, t) {
    const ctx = this.ctx;
    if (n.x < this.vista.x0 - 3 || n.x > this.vista.x1 + 3) return;
    const lampo = n.lampo > 0;
    if (n.def.vola) { disegnaInsetto(ctx, n.x, n.y, t + n.tt, n.def.stile, { dir: n.dir, lampo, alfa: n.morto ? Math.max(0, n.alfa) : 1 }); return; }
    const p = n.aggiornaPosa(this.dtPosa);
    const car = n.def.carica || 0.45, sc = n.def.stile.scala || 1;
    const luce = n.stato === 'carica' ? Math.min(1, n.t / car) : n.stato === 'colpo' ? Math.max(0, 1 - n.t * 4) : 0;
    const y = n.def.ombra ? n.y - 0.15 + Math.sin(n.tt * 2) * 0.06 : n.y;
    if (n.disegnaDietro) n.disegnaDietro(ctx, t);
    // la scia dell'arma nel colpo
    const arma = posArma(n.x, y, p, n.dir, sc, lungArma(n.def.stile.arma), true);
    n.scia = n.scia || [];
    if (arma && (n.stato === 'colpo' || n.stato === 'carica')) { n.scia.push({ m: arma.mezzo, p: arma.punta, t }); if (n.scia.length > 14) n.scia.shift(); }
    if (n.scia.length) { scia(ctx, n.scia, t, 0.12, n.def.ombra ? '150,190,255' : '255,90,40', '255,210,170'); if (t - n.scia[n.scia.length - 1].t > 0.2) n.scia.length = 0; }
    disegnaDemone(ctx, n.x, y, p, n.def.stile, { dir: n.dir, t: n.tt, lampo, luce, alfa: Math.max(0, n.alfa), brucia: n.morto && !n.def.vola ? clamp(1 - n.alfa, 0, 1) : 0, alone: n.b && !n.morto ? `rgba(${n.b.aura || '255,80,40'},${0.55 + n.aura * 0.35})` : null, aloneBlur: (10 + n.aura * 10) * this.dpr });
    // avviso del colpo: una stella di luce sulla punta dell'arma, poco prima che cali
    if (n.stato === 'carica' && arma) { const u = n.t / car; if (u > 0.45) stella(ctx, arma.punta[0], arma.punta[1], (0.2 + (u - 0.45) * 0.7) * Math.sqrt(sc), '255,236,200', Math.min(1, (u - 0.45) * 3.5), t * 3); }
    if (n.disegnaDavanti) n.disegnaDavanti(ctx, t, p);
    else if (n.stato === 'stordito') for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.09; stella(ctx, n.x + Math.cos(a) * 0.38 * sc, y - 2.05 * sc + Math.sin(a) * 0.1, 0.16, '255,236,170', 0.9, t * 5 + i); }   // stelline del nemico stordito
  }
  /* la guida: un'ombra antica, appena trasparente, con un alone chiaro */
  disegnaGuida(V, t) {
    const ctx = this.ctx, a = V.alfa * 0.9;
    if (a <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(V.x, V.y - 1, 0, V.x, V.y - 1, 1.5); g.addColorStop(0, `rgba(150,180,220,${0.16 * a})`); g.addColorStop(1, 'rgba(150,180,220,0)');
    ctx.fillStyle = g; ctx.fillRect(V.x - 1.5, V.y - 2.5, 3, 3); ctx.restore();
    if (V.stato === 'parete') { disegnaDanteSchiena(ctx, V.x, V.y, V.fase, { alfa: a, C: VIRGILIO }); return; }
    const p = V.aggiornaPosa(this.dtPosa, t);
    // il lembo del mantello, mosso dal passo e dal vento
    V.nastro = V.nastro || new Nastro(5, 0.12, 16, 0.8);
    const vento = this.M && this.M.vento ? this.M.vento.forza : 0;
    V.nastro.passo(ancoraNastro(V.x, V.y, p, V.dir, true), this.dtPosa, V.dir, vento - (V.vx || 0) * 0.3, t);
    V.nastro.disegna(ctx, 0.2, VIRGILIO.tunicaS, 'rgba(20,24,30,.5)', a);
    disegnaDante(ctx, V.x, V.y, p, { dir: V.dir, alfa: a, C: VIRGILIO, senzaSpada: true, flusso: this.flusso(V.vx || 0, V.vy || 0, V.dir) });
  }
  disegnaGiocatore(P, t, opz) {
    const ctx = this.ctx; if (opz.nascondiDante) return;
    const lampo = P.lampo > 0 && Math.floor(t * 20) % 2 === 0;
    const alfa = P.inv > 0 && !P.morto && P.stato !== 'risorge' ? (Math.floor(t * 14) % 2 ? 0.55 : 1) : 1;
    if (P.stato === 'parete') { disegnaDanteSchiena(ctx, P.x, P.y, P.fase, { alfa }); P.nastro = null; return; }
    const p = P.aggiornaPosa(this.dtPosa, t);
    // la coda del cappuccio (becchetto) che segue la corsa, i salti e il vento
    P.nastro = P.nastro || new Nastro(5, 0.1);
    const vento = this.M && this.M.vento ? this.M.vento.forza : 0;
    P.nastro.passo(ancoraNastro(P.x, P.y, p, P.dir, false), this.dtPosa, P.dir, vento - P.vx * 0.8, t);
    if (!P.morto || P.stato === 'risorge') P.nastro.disegna(ctx, 0.085, '#6c0d10', 'rgba(30,0,0,.6)', alfa);
    // la scia della spada nel fendente
    const arma = posArma(P.x, P.y, p, P.dir, 1, 0.78);
    P.scia = P.scia || [];
    if (arma && (COLPI_SCIA.has(P.stato) || (P.attAria && P.attAria.t < 0.2))) { P.scia.push({ m: arma.mezzo, p: arma.punta, t }); if (P.scia.length > 16) P.scia.shift(); }
    if (P.scia.length) { scia(ctx, P.scia, t, 0.13, '255,200,140', '255,250,235'); if (t - P.scia[P.scia.length - 1].t > 0.2) P.scia.length = 0; }
    disegnaDante(ctx, P.x, P.y, p, { dir: P.dir, lampo, luce: P.luce, alfa, flusso: this.flusso(P.vx, P.stato === 'aria' ? P.vy : 0, P.dir) });
    // la lama sguainata manda un lampo
    if (P.stato === 'sguaina' && arma && P.t > 0.14 && P.t < 0.3) stella(ctx, arma.punta[0], arma.punta[1], 0.45 * Math.sin((P.t - 0.14) / 0.16 * Math.PI), '255,245,225', 1, t * 4);
  }
  /* dove va l'orlo della veste: indietro rispetto al moto, nella direzione del vento */
  flusso(vx, vy, dir) {
    const vento = this.M && this.M.vento ? this.M.vento.forza : 0;
    return { x: clamp((vento * 0.5 - vx) * 0.024, -0.16, 0.16) * dir, y: clamp(-vy * 0.012, -0.1, 0.05) };
  }
  /* effetti di combattimento: tagli, anelli, lampi */
  disegnaEffetti(M, t) {
    if (!M.effetti || !M.effetti.length) return;
    const ctx = this.ctx;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (const e of M.effetti) {
      const k = clamp(e.vita / e.max, 0, 1), u = 1 - k;
      if (e.tipo === 'taglio') {
        const c = Math.cos(e.ang), s = Math.sin(e.ang), l = e.l * (0.55 + u * 0.6);
        ctx.strokeStyle = `rgba(255,120,60,${0.5 * k})`; ctx.lineWidth = 0.16 * k + 0.02;
        ctx.beginPath(); ctx.moveTo(e.x - c * l, e.y - s * l); ctx.lineTo(e.x + c * l, e.y + s * l); ctx.stroke();
        ctx.strokeStyle = `rgba(${e.col},${k})`; ctx.lineWidth = 0.06 * k + 0.008;
        ctx.beginPath(); ctx.moveTo(e.x - c * l, e.y - s * l); ctx.lineTo(e.x + c * l, e.y + s * l); ctx.stroke();
      } else if (e.tipo === 'anello') {
        const r = e.r0 + (e.r1 - e.r0) * (1 - Math.pow(k, 2));
        ctx.strokeStyle = `rgba(${e.col},${0.85 * k})`; ctx.lineWidth = 0.09 * k + 0.01;
        ctx.beginPath(); if (e.piatto) ctx.ellipse(e.x, e.y, r, r * 0.22, 0, 0, 7); else ctx.arc(e.x, e.y, r, 0, 7); ctx.stroke();
      } else if (e.tipo === 'mezzaluna') {
        // la falce di luce del colpo: si apre di scatto e svanisce, più chiara sul filo
        const R = e.r * (0.82 + Math.pow(u, 0.5) * 0.3), th = 1.25, a = e.a;
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(a); if (e.dir < 0 && Math.abs(Math.cos(a)) < 0.5) ctx.scale(-1, 1); if (e.giro < 0) ctx.scale(1, -1);
        const falce = (r, spess, col, al) => {
          ctx.beginPath(); ctx.arc(-r * 0.42, 0, r, -th, th);
          ctx.arc(-r * 0.42 - spess, 0, r * 0.94, th * 0.96, -th * 0.96, true); ctx.closePath();
          ctx.fillStyle = `rgba(${col},${al})`; ctx.fill();
        };
        falce(R * 1.05, 0.3 * k + 0.06, '255,150,80', 0.25 * k);
        falce(R, 0.2 * k + 0.04, '255,236,210', 0.75 * k);
        falce(R * 0.99, 0.07 * k + 0.015, '255,255,255', k);
        ctx.restore();
      } else if (e.tipo === 'stoccata') {
        // l'affondo: una lancia di luce che parte dalla punta della spada
        const l = e.l * (0.5 + Math.pow(u, 0.4) * 0.6), x1 = e.x + e.dir * l;
        const g = ctx.createLinearGradient(e.x, 0, x1, 0); g.addColorStop(0, 'rgba(255,200,140,0)'); g.addColorStop(0.7, `rgba(255,236,210,${0.8 * k})`); g.addColorStop(1, `rgba(255,255,255,${k})`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(e.x, e.y - 0.09 * k); ctx.lineTo(x1, e.y); ctx.lineTo(e.x, e.y + 0.09 * k); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = `rgba(255,170,90,${0.4 * k})`; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(e.x + e.dir * l * 0.2, e.y - 0.22); ctx.lineTo(x1 - e.dir * 0.2, e.y - 0.06); ctx.moveTo(e.x + e.dir * l * 0.25, e.y + 0.2); ctx.lineTo(x1 - e.dir * 0.25, e.y + 0.05); ctx.stroke();
      } else if (e.tipo === 'raggi') {
        // la parata perfetta: raggi bianchi che esplodono dal punto d'urto
        ctx.save(); ctx.translate(e.x, e.y); ctx.rotate(e.rot || 0);
        for (let i = 0; i < 12; i++) {
          const a = i / 12 * Math.PI * 2 + (i % 2) * 0.12, r0 = 0.25 + u * 0.6, r1 = r0 + e.r * (i % 2 ? 0.55 : 1) * (0.4 + u * 0.6);
          ctx.strokeStyle = `rgba(${e.col},${k * (i % 2 ? 0.55 : 0.95)})`; ctx.lineWidth = (i % 2 ? 0.035 : 0.06) * k + 0.01;
          ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.stroke();
        }
        ctx.restore();
      } else if (e.tipo === 'lampo') {
        const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r); g.addColorStop(0, `rgba(${e.col},${0.8 * k})`); g.addColorStop(1, `rgba(${e.col},0)`);
        ctx.fillStyle = g; ctx.fillRect(e.x - e.r, e.y - e.r, e.r * 2, e.r * 2);
      }
    }
    ctx.restore();
  }
  disegnaParticelle(part, add) {
    const ctx = this.ctx;
    if (add) ctx.globalCompositeOperation = 'lighter';
    for (const p of part) {
      if (!!p.add !== add) continue;
      const a = clamp(p.vita / p.max, 0, 1);
      ctx.fillStyle = `rgba(${p.col},${p.fumo ? a * 0.35 : a})`;
      const x = p.x + (p.onda ? Math.sin(p.vita * 2 + p.onda) * 0.3 : 0);
      if (p.sasso) ctx.fillRect(x - p.r, p.y - p.r, p.r * 2, p.r * 2);
      else if (p.scia) { ctx.fillRect(x - Math.abs(p.vx) * 0.06, p.y - p.r, Math.abs(p.vx) * 0.12, p.r * 2); }
      else { ctx.beginPath(); ctx.arc(x, p.y, p.fumo ? p.r * (2 - a) : p.r, 0, 7); ctx.fill(); }
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  /* buio: si "scava" con le luci */
  disegnaLuci(M, t, x0, y0) {
    const T = this.T, l = this.lctx, S = this.S, k = 0.5;
    const w = this.luce.width, h = this.luce.height;
    if (!w || !h || !this.cv.width || !this.cv.height) return;     // finestra nascosta o ridotta a zero
    l.globalCompositeOperation = 'source-over'; l.setTransform(1, 0, 0, 1, 0, 0);
    l.fillStyle = `rgba(${T.buioCol || '6,2,2'},${T.buio})`; l.fillRect(0, 0, w, h);
    l.globalCompositeOperation = 'destination-out';
    const buco = (x, y, r, a) => {
      const sx = (x - x0) * S * k, sy = (y - y0) * S * k, sr = r * S * k;
      if (!isFinite(sx + sy + sr) || sx < -sr || sy < -sr || sx > w + sr || sy > h + sr) return;
      const g = l.createRadialGradient(sx, sy, 0, sx, sy, sr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(0.5, `rgba(0,0,0,${a * 0.55})`); g.addColorStop(1, 'rgba(0,0,0,0)');
      l.fillStyle = g; l.fillRect(sx - sr, sy - sr, sr * 2, sr * 2);
    };
    const P = M.P; buco(P.x, P.y - 1, T.luceDante || 5.5, 0.85);
    if (M.guida) buco(M.guida.x, M.guida.y - 1, 2.4, 0.4 * M.guida.alfa);
    for (const L of M.luci) buco(L.x, L.y, L.r, clamp(L.f(t), 0, 1));
    for (const o of M.oggetti) buco(o.x, o.y - 0.5, o.tipo === 'pozione' ? 1.8 : 2.4, 0.6);
    for (const n of M.personaggi || []) buco(n.x, n.y - 1.3, 3.2, 0.7);
    for (const tr of M.trappole) if (tr.tipo === 'fiamma' && tr.on === 1) buco(tr.x, tr.cy - 0.5, 4, 0.9);
    if (this.zona.liquido === 'lava') for (const lv of this.puntiLava(x0, y0)) buco(lv[0], lv[1], 3, 0.6);
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.drawImage(this.luce, 0, 0, this.cv.width, this.cv.height);
  }
  puntiLava(x0, y0) {
    const L = this.liv, out = []; const vw = this.W / this.S, vh = this.H / this.S;
    for (let y = Math.max(0, Math.floor(y0)); y < Math.min(L.h, y0 + vh + 1); y++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(L.w, x0 + vw + 1); x += 3) if (L.tile(x, y) === '~' && L.tile(x, y - 1) !== '~') out.push([x + 0.5, y]);
    return out;
  }
  disegnaBagliori(M, t) {
    const ctx = this.ctx; ctx.globalCompositeOperation = 'lighter';
    const alone = (x, y, r, col, a) => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); };
    for (const L of M.luci) if (L.x > this.vista.x0 - 4 && L.x < this.vista.x1 + 4) alone(L.x, L.y, L.r * 0.45, L.col, 0.22 * clamp(L.f(t), 0, 1));
    for (const o of M.oggetti) if (o.tipo === 'manufatto') alone(o.x, o.y - 0.45, 0.9, '255,210,120', 0.3 + Math.sin(t * 3) * 0.1);
    ctx.globalCompositeOperation = 'source-over';
  }
}

/* ============ funzioni di disegno dei blocchi ============ */
function texRoccia(T) {
  const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const c = cv.getContext('2d'), img = c.createImageData(N, N);
  const base = hex(T.roccia), scuro = hex(T.rocciaScura), chiaro = hex(T.rocciaChiara);
  const val = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi; const a = hash(xi % s, yi % s, 7), b = hash((xi + 1) % s, yi % s, 7), cc = hash(xi % s, (yi + 1) % s, 7), d = hash((xi + 1) % s, (yi + 1) % s, 7); const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy); return lerp(lerp(a, b, ux), lerp(cc, d, ux), uy); };
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    let n = val(x / 16, y / 16, 8) * 0.55 + val(x / 6, y / 6, Math.round(N / 6)) * 0.3 + hash(x, y, 3) * 0.15;
    // venature
    const ven = Math.abs(Math.sin((x * 0.09 + y * 0.05 + val(x / 20, y / 20, 7) * 4)));
    let col = n < 0.45 ? mixc(scuro, base, n / 0.45) : mixc(base, chiaro, (n - 0.45) / 0.55 * 0.6);
    if (ven < 0.05) col = mixc(col, scuro, 0.6);
    const i = (y * N + x) * 4; img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0); return cv;
}
function hex(h) { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; }
function mixc(a, b, t) { t = clamp(t, 0, 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }

function disegnaBlocco(c, L, x, y, ch, T, tex) {
  const solido = s => L.solido(x + s[0], y + s[1]);
  if (ch === '#' || ch === 'I') {
    const ts = 32, sx = ((x * ts) % 128 + 128) % 128, sy = ((y * ts) % 128 + 128) % 128;
    c.drawImage(tex, sx, sy, ts, ts, x - 0.01, y - 0.01, 1.02, 1.02);
    const su = !L.solido(x, y - 1) && L.tile(x, y - 1) !== '~', giu = !L.solido(x, y + 1), sx_ = !L.solido(x - 1, y), dx_ = !L.solido(x + 1, y);
    if (ch === 'I') { c.fillStyle = 'rgba(160,210,255,.55)'; c.fillRect(x, y, 1, 1); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x + hash(x, y) * 0.6, y); c.lineTo(x + 0.3 + hash(y, x) * 0.6, y + 1); c.stroke(); }
    // bordi: luce dall'alto, ombre sotto e sui lati
    if (su) {
      const g = c.createLinearGradient(0, y, 0, y + 0.35); g.addColorStop(0, T.bordo); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.fillRect(x, y, 1, 0.35);
      c.fillStyle = T.bordoChiaro || T.bordo; c.fillRect(x, y, 1, 0.06);
      // sassi e ciuffi irregolari sul bordo
      for (let i = 0; i < 3; i++) { const h = hash(x, y, i); if (h > 0.55) { c.fillStyle = T.rocciaChiara; c.beginPath(); c.ellipse(x + 0.15 + i * 0.33, y - 0.02, 0.08 + h * 0.06, 0.05, 0, Math.PI, 0); c.fill(); } }
      if (T.muschio) for (let i = 0; i < 5; i++) { const h = hash(x, y, i + 9); if (h > 0.4) { c.strokeStyle = T.muschio; c.lineWidth = 0.025; c.beginPath(); const xx = x + i * 0.2 + 0.05; c.moveTo(xx, y + 0.02); c.lineTo(xx + (h - 0.7) * 0.15, y - 0.08 - h * 0.12); c.stroke(); } }
    }
    if (giu) {
      const g = c.createLinearGradient(0, y + 0.6, 0, y + 1); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.55)'); c.fillStyle = g; c.fillRect(x, y + 0.6, 1, 0.4);
      // denti di roccia che pendono dalle volte
      for (let i = 0; i < 2; i++) {
        const h = hash(x, y, 5 + i); if (h < 0.42) continue;
        const cx = x + 0.18 + i * 0.5 + (hash(x, y, 7 + i) - 0.5) * 0.15, l = 0.2 + (h - 0.42) * 1.1, w = 0.09 + h * 0.08;
        c.fillStyle = T.rocciaScura; c.beginPath(); c.moveTo(cx - w, y + 0.97); c.quadraticCurveTo(cx - w * 0.3, y + 1 + l * 0.5, cx, y + 1 + l); c.quadraticCurveTo(cx + w * 0.2, y + 1 + l * 0.45, cx + w, y + 0.97); c.closePath(); c.fill();
        c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 0.015; c.beginPath(); c.moveTo(cx - w * 0.6, y + 1); c.lineTo(cx - 0.01, y + 0.98 + l * 0.9); c.stroke();
        if (h > 0.85 && (T.quanteVene ?? 0.22) > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.fillStyle = `rgba(${T.vene || '255,90,30'},.8)`; c.beginPath(); c.arc(cx, y + 1 + l - 0.02, 0.03, 0, 7); c.fill(); c.restore(); }
      }
    }
    if (sx_) { const g = c.createLinearGradient(x, 0, x + 0.25, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x, y, 0.25, 1); }
    if (dx_) { const g = c.createLinearGradient(x + 1, 0, x + 0.75, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x + 0.75, y, 0.25, 1); }
    // profondità: più scuro dentro la roccia
    let pr = 0; for (const s of [[0, -1], [0, -2], [-1, 0], [1, 0], [0, 1]]) if (solido(s)) pr++;
    if (pr >= 5) { c.fillStyle = 'rgba(0,0,0,.28)'; c.fillRect(x, y, 1, 1); }
    // vene di magma (di gelo a Cocito) che spaccano la roccia
    const qv = T.quanteVene ?? 0.22;
    if (qv > 0 && hash(x, y, 21) < (pr >= 5 ? qv * 0.45 : qv)) vena(c, x, y, T.vene || '255,90,30', pr >= 5 ? 0.6 : 1);
    if (su) {
      // braci e ossa sul suolo
      if (hash(x, y, 33) > 0.9 && qv > 0) { c.save(); c.globalCompositeOperation = 'lighter'; const xx = x + 0.2 + hash(x, y, 34) * 0.6, g2 = c.createRadialGradient(xx, y + 0.02, 0, xx, y + 0.02, 0.22); g2.addColorStop(0, `rgba(${T.vene || '255,90,30'},.75)`); g2.addColorStop(1, `rgba(${T.vene || '255,90,30'},0)`); c.fillStyle = g2; c.fillRect(xx - 0.22, y - 0.2, 0.44, 0.4); c.restore(); }
      if (T.ossa !== false && hash(x, y, 31) > 0.93) teschio(c, x + 0.25 + hash(x, y, 32) * 0.5, y + 0.02, hash(x, y, 35) > 0.5 ? 1 : -1);
    }
  } else if (ch === '%') {
    // fango: bruno lucido con bolle
    const g = c.createLinearGradient(0, y, 0, y + 1); g.addColorStop(0, '#4a3c24'); g.addColorStop(0.25, '#2e2414'); g.addColorStop(1, '#16100a');
    c.fillStyle = g; c.fillRect(x - 0.01, y, 1.02, 1.01);
    if (!L.solido(x, y - 1)) { c.fillStyle = '#5e4c30'; c.fillRect(x, y, 1, 0.07); for (let i = 0; i < 3; i++) { const h = hash(x, y, i); if (h > 0.5) { c.fillStyle = 'rgba(120,100,70,.6)'; c.beginPath(); c.arc(x + 0.2 + i * 0.3, y + 0.03, 0.05 + h * 0.04, Math.PI, 0); c.fill(); } } }
  } else if (ch === 'B') {
    c.fillStyle = T.mattone || '#4a3028'; c.fillRect(x, y, 1, 1);
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 0.04;
    for (let r = 0; r < 2; r++) { const yy = y + r * 0.5; c.beginPath(); c.moveTo(x, yy); c.lineTo(x + 1, yy); c.stroke(); const off = ((y * 2 + r) % 2) * 0.5; for (let xx = x + off; xx < x + 1; xx += 1) { c.beginPath(); c.moveTo(xx, yy); c.lineTo(xx, yy + 0.5); c.stroke(); } }
    c.fillStyle = 'rgba(255,220,180,.06)'; c.fillRect(x, y, 1, 0.08);
    if (!L.solido(x, y - 1)) { c.fillStyle = T.bordo; c.fillRect(x, y, 1, 0.08); }
  } else if (ch === '=' || ch === 'x') {
    c.fillStyle = T.lastra || '#6a5a4e'; c.fillRect(x, y, 1, 1);
    c.fillStyle = 'rgba(255,240,220,.12)'; c.fillRect(x, y, 1, 0.1);
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, y + 0.88, 1, 0.12); c.fillRect(x + 0.96, y, 0.04, 1);
    if (ch === 'x') { c.strokeStyle = 'rgba(0,0,0,.7)'; c.lineWidth = 0.035; c.beginPath(); c.moveTo(x + 0.2, y); c.lineTo(x + 0.4, y + 0.4); c.lineTo(x + 0.3, y + 1); c.moveTo(x + 0.4, y + 0.4); c.lineTo(x + 0.8, y + 0.55); c.stroke(); }
    if (L.solido(x, y + 1)) { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(x, y, 1, 1); }
  } else if (ch === 'H') {
    // ponte abbassato: assi di legno e corde
    c.fillStyle = '#6a4424'; c.fillRect(x, y, 1, 0.42);
    c.strokeStyle = '#2a180a'; c.lineWidth = 0.03; for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(x + i * 0.34, y); c.lineTo(x + i * 0.34, y + 0.42); c.stroke(); }
    c.fillStyle = 'rgba(255,220,160,.15)'; c.fillRect(x, y, 1, 0.06);
    c.strokeStyle = '#8a7050'; c.lineWidth = 0.03; c.beginPath(); c.moveTo(x, y - 0.6); c.quadraticCurveTo(x + 0.5, y - 0.45, x + 1, y - 0.6); c.stroke();
  } else if (ch === '|') {
    // parete scalabile: radici e appigli
    for (let i = 0; i < 3; i++) {
      const xx = x + 0.2 + i * 0.3 + (hash(x, y, i) - 0.5) * 0.1;
      c.strokeStyle = i === 1 ? '#5a3a20' : '#3a2412'; c.lineWidth = 0.07;
      c.beginPath(); c.moveTo(xx, y); c.quadraticCurveTo(xx + (hash(x, y, i + 4) - 0.5) * 0.3, y + 0.5, xx, y + 1.01); c.stroke();
    }
    c.fillStyle = '#7a5a38'; for (let i = 0; i < 2; i++) { c.beginPath(); c.ellipse(x + 0.25 + hash(y, x, i) * 0.5, y + 0.25 + i * 0.5, 0.09, 0.05, 0, 0, 7); c.fill(); }
    if (T.muschio) { c.fillStyle = T.muschio; c.beginPath(); c.ellipse(x + 0.5 + (hash(x, y, 8) - 0.5) * 0.5, y + 0.6, 0.12, 0.05, 0.5, 0, 7); c.fill(); }
  } else if (ch === '^') {
    c.fillStyle = '#3a3430'; c.fillRect(x, y + 0.9, 1, 0.1);
    c.fillStyle = '#b8b0a6'; for (let i = 0; i < 5; i++) { const xx = x + 0.1 + i * 0.2; c.beginPath(); c.moveTo(xx - 0.08, y + 0.92); c.lineTo(xx, y + 0.3 + hash(x, i) * 0.15); c.lineTo(xx + 0.08, y + 0.92); c.fill(); }
    c.fillStyle = 'rgba(110,10,10,.55)'; c.fillRect(x + 0.05, y + 0.32, 0.9, 0.05);
  } else if (ch === '_') {
    for (let i = 0; i < 7; i++) { const h = hash(x, y, i); c.strokeStyle = h > 0.5 ? '#5a8a3a' : '#3e6a2a'; c.lineWidth = 0.03; c.beginPath(); const xx = x + i / 7 + 0.05; c.moveTo(xx, y + 1); c.quadraticCurveTo(xx + 0.03, y + 0.8, xx + (h - 0.5) * 0.2, y + 0.55 + h * 0.2); c.stroke(); }
  }
}

/* una crepa incandescente: tre passate (alone, corpo, anima chiara) */
function vena(c, x, y, col, k) {
  const pts = []; const a = hash(x, y, 23), b = hash(x, y, 24);
  let px = x + a, py = y; const vert = a > 0.5;
  if (!vert) { px = x; py = y + 0.15 + b * 0.7; }
  pts.push([px, py]);
  for (let i = 1; i <= 4; i++) {
    const u = i / 4;
    if (vert) pts.push([x + clamp(a + (hash(x, y, 25 + i) - 0.5) * 0.5, 0.05, 0.95), y + u]);
    else pts.push([x + u, y + clamp(0.15 + b * 0.7 + (hash(x, y, 25 + i) - 0.5) * 0.45, 0.05, 0.95)]);
  }
  const linea = () => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); };
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  c.strokeStyle = 'rgba(10,2,1,.7)'; c.lineWidth = 0.07; linea(); c.stroke();
  c.globalCompositeOperation = 'lighter';
  c.strokeStyle = `rgba(${col},${0.16 * k})`; c.lineWidth = 0.2; linea(); c.stroke();
  c.strokeStyle = `rgba(${col},${0.55 * k})`; c.lineWidth = 0.045; linea(); c.stroke();
  c.strokeStyle = `rgba(255,236,190,${0.55 * k})`; c.lineWidth = 0.014; linea(); c.stroke();
  // una diramazione
  if (hash(x, y, 30) > 0.5) { const m = pts[2]; c.strokeStyle = `rgba(${col},${0.4 * k})`; c.lineWidth = 0.025; c.beginPath(); c.moveTo(m[0], m[1]); c.lineTo(m[0] + (hash(x, y, 36) - 0.5) * 0.5, m[1] + (hash(x, y, 37) - 0.5) * 0.5); c.stroke(); }
  c.restore();
}
/* un teschio mezzo sepolto nel suolo */
function teschio(c, x, y, d) {
  c.save(); c.translate(x, y); c.scale(d, 1);
  c.fillStyle = '#cfc2a8'; c.beginPath(); c.arc(0, -0.07, 0.1, Math.PI * 0.95, Math.PI * 2.05); c.lineTo(0.08, 0.0); c.lineTo(-0.06, 0.0); c.closePath(); c.fill();
  c.fillStyle = '#1a0e0a'; c.beginPath(); c.ellipse(0.035, -0.07, 0.025, 0.03, 0, 0, 7); c.fill(); c.beginPath(); c.ellipse(-0.035, -0.07, 0.02, 0.028, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-0.06, -0.015, 0.14, 0.02);
  c.strokeStyle = '#b8aa90'; c.lineWidth = 0.022; c.beginPath(); c.moveTo(0.14, -0.01); c.lineTo(0.34, -0.04); c.stroke();
  c.restore();
}
/* sfondi a strati: rilievi lontani generati una volta */
function strato(T, n, liv) {
  const S = 24, w = 64 * S, h = 24 * S;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.S = S;
  const c = cv.getContext('2d'); const r = rng(1234 + n * 77 + (T.seme || 0));
  const col = n === 0 ? T.lontano : T.medio;
  // gemello luminoso: ciò che arde e si vede anche attraverso il buio (cascate, orizzonte, fuochi)
  const lu = cv.luce = document.createElement('canvas'); lu.width = w; lu.height = h; lu.S = S; const cl = lu.getContext('2d');
  // cascate di lava che precipitano dalle volte lontane (dietro le guglie)
  if (n === 0 && T.cascate !== false) for (let i = 0; i < 5; i++) {
    const x = r() * w, bw = S * (0.25 + r() * 0.5), fondo = h * (0.75 + r() * 0.2);
    const g = c.createLinearGradient(0, 0, 0, fondo); const lc = T.coloreCascate || '255,110,30';
    g.addColorStop(0, `rgba(${lc},0)`); g.addColorStop(0.25, `rgba(${lc},.32)`); g.addColorStop(1, `rgba(${lc},.55)`);
    c.fillStyle = g; c.fillRect(x, S * 0.4, bw, fondo - S * 0.4);
    const g2 = c.createRadialGradient(x + bw / 2, fondo, 0, x + bw / 2, fondo, S * 3); g2.addColorStop(0, `rgba(${lc},.45)`); g2.addColorStop(1, `rgba(${lc},0)`);
    c.fillStyle = g2; c.fillRect(x - S * 3, fondo - S * 3, S * 6 + bw, S * 6);
    cl.fillStyle = g; cl.fillRect(x, S * 0.4, bw, fondo - S * 0.4); cl.fillStyle = 'rgba(255,230,170,.35)'; cl.fillRect(x + bw * 0.35, S * 0.6, bw * 0.3, fondo - S * 0.6);
    cl.fillStyle = g2; cl.fillRect(x - S * 3, fondo - S * 3, S * 6 + bw, S * 6);
  }
  c.fillStyle = col;
  // profilo di rocce/guglie
  c.beginPath(); c.moveTo(0, h);
  let y = h * (0.45 + r() * 0.2);
  for (let x = 0; x <= w; x += S * (0.6 + r() * 1.2)) {
    y = clamp(y + (r() - 0.5) * S * (n ? 3 : 2), h * 0.15, h * 0.8);
    const guglia = r() > (n ? 0.82 : 0.88);
    if (guglia) { c.lineTo(x, y); c.lineTo(x + S * 0.5, y - S * (3 + r() * 5)); c.lineTo(x + S, y); }
    else c.lineTo(x, y);
  }
  c.lineTo(w, h); c.closePath(); c.fill();
  // stalattiti dall'alto
  c.beginPath(); c.moveTo(0, 0);
  for (let x = 0; x <= w; x += S * (0.8 + r() * 1.5)) { const l = S * (0.5 + r() * (n ? 4 : 3)); c.lineTo(x, S * 0.5); c.lineTo(x + S * 0.4, l); c.lineTo(x + S * 0.8, S * 0.5); }
  c.lineTo(w, 0); c.closePath(); c.fill();
  // il fondo dell'abisso arde all'orizzonte
  if (n === 0 && T.orizzonte !== false) { const g = c.createLinearGradient(0, h * 0.55, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, T.orizzonte || 'rgba(255,60,15,.28)'); c.fillStyle = g; c.fillRect(0, h * 0.55, w, h * 0.45); cl.fillStyle = g; cl.fillRect(0, h * 0.55, w, h * 0.45); }
  // catene e gabbie appese alle volte (strato vicino)
  if (n === 1 && T.catene !== false) for (let i = 0; i < 9; i++) {
    const x = r() * w, l = S * (1.5 + r() * 6);
    c.strokeStyle = col; c.lineWidth = S * 0.09; c.setLineDash([S * 0.2, S * 0.09]);
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, l); c.stroke(); c.setLineDash([]);
    if (r() > 0.45) {
      const gw = S * (0.7 + r() * 0.5), gh = S * (1.1 + r() * 0.6); c.lineWidth = S * 0.08;
      c.beginPath(); c.ellipse(x, l + S * 0.15, gw / 2, S * 0.18, 0, Math.PI, 0); c.stroke();
      for (let k = 0; k <= 4; k++) { const bx = x - gw / 2 + gw * k / 4; c.beginPath(); c.moveTo(bx, l + S * 0.15); c.lineTo(x - gw / 2 * 0.8 + gw * 0.8 * k / 4, l + gh); c.stroke(); }
      c.beginPath(); c.ellipse(x, l + gh, gw * 0.4, S * 0.12, 0, 0, Math.PI * 2); c.stroke();
    }
  }
  // bagliori lontani (fuochi, crepe di brace)
  if (T.braceLontana) for (let i = 0; i < 10; i++) { const x = r() * w, yy = h * (0.5 + r() * 0.4); const g = c.createRadialGradient(x, yy, 0, x, yy, S * (2 + r() * 3)); g.addColorStop(0, T.braceLontana); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - S * 5, yy - S * 5, S * 10, S * 10); cl.fillStyle = g; cl.fillRect(x - S * 5, yy - S * 5, S * 10, S * 10); }
  return cv;
}

function fiamma(ctx, x, y, s, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const k = 1 - i * 0.3, w = Math.sin(t * 9 + i) * 0.04;
    const g = ctx.createRadialGradient(x, y - s * 0.4 * k, 0, x, y - s * 0.4 * k, s * k);
    g.addColorStop(0, i === 2 ? 'rgba(255,250,210,.9)' : 'rgba(255,170,60,.7)'); g.addColorStop(1, 'rgba(255,60,10,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - s * 0.35 * k, y); ctx.quadraticCurveTo(x - s * 0.4 * k + w, y - s * 0.7 * k, x + w * 2, y - s * 1.5 * k); ctx.quadraticCurveTo(x + s * 0.4 * k + w, y - s * 0.7 * k, x + s * 0.35 * k, y); ctx.fill();
  }
  ctx.restore();
}
/* la pozione magica: ampolla tonda col liquido cremisi che pulsa, bolle e un alone */
export function pozione(ctx, x, y, t = 0) {
  const p = 0.5 + Math.sin(t * 3 + x) * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y - 0.3, 0, x, y - 0.3, 0.75);
  g.addColorStop(0, `rgba(255,60,100,${0.35 + p * 0.2})`); g.addColorStop(1, 'rgba(255,40,80,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 0.3, 0.75, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
  // vetro
  ctx.fillStyle = 'rgba(255,220,230,.22)'; ctx.beginPath(); ctx.arc(x, y - 0.24, 0.24, 0, 7); ctx.fill();
  ctx.fillRect(x - 0.075, y - 0.62, 0.15, 0.2);
  // liquido: metà inferiore che ondeggia
  ctx.save(); ctx.beginPath(); ctx.arc(x, y - 0.24, 0.21, 0, 7); ctx.clip();
  const liv = y - 0.27 + Math.sin(t * 4 + x) * 0.02;
  const gl = ctx.createLinearGradient(0, liv, 0, y);
  gl.addColorStop(0, '#ff5a8a'); gl.addColorStop(1, '#a0103a');
  ctx.fillStyle = gl; ctx.beginPath(); ctx.moveTo(x - 0.3, liv);
  for (let k = 0; k <= 6; k++) ctx.lineTo(x - 0.3 + k * 0.1, liv + Math.sin(t * 5 + k) * 0.015);
  ctx.lineTo(x + 0.3, y + 0.1); ctx.lineTo(x - 0.3, y + 0.1); ctx.fill();
  // bolle
  ctx.fillStyle = 'rgba(255,200,220,.7)';
  for (let k = 0; k < 3; k++) { const f = (t * 0.6 + k / 3) % 1; ctx.beginPath(); ctx.arc(x + Math.sin(k * 2.1 + t) * 0.09, y - 0.06 - f * 0.18, 0.022 * (1 - f * 0.5), 0, 7); ctx.fill(); }
  ctx.restore();
  // collo, tappo e sigillo
  ctx.strokeStyle = 'rgba(255,230,240,.55)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.arc(x, y - 0.24, 0.235, 0, 7); ctx.stroke();
  ctx.fillStyle = '#6a3a22'; ctx.fillRect(x - 0.085, y - 0.71, 0.17, 0.1);
  ctx.fillStyle = '#d8a850'; ctx.fillRect(x - 0.1, y - 0.63, 0.2, 0.035);
  ctx.fillStyle = 'rgba(255,255,255,.65)'; ctx.beginPath(); ctx.ellipse(x - 0.1, y - 0.31, 0.035, 0.075, 0.4, 0, 7); ctx.fill();
  ctx.restore();
}
/* icone dei manufatti, disegnate a mano */
export function manufatto(ctx, x, y, icona, t) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  const oro = '#e8c060', oroS = '#9a7020';
  switch (icona) {
    case 'moneta': ctx.fillStyle = oro; ctx.beginPath(); ctx.arc(0, 0, 0.2, 0, 7); ctx.fill(); ctx.strokeStyle = oroS; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.arc(0, 0, 0.15, 0, 7); ctx.stroke(); ctx.fillStyle = oroS; ctx.font = 'bold 0.2px serif'; ctx.textAlign = 'center'; ctx.fillText('C', 0, 0.07); break;
    case 'insegna': ctx.strokeStyle = '#5a3a20'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.15, 0.4); ctx.lineTo(-0.15, -0.4); ctx.stroke(); ctx.fillStyle = '#c8a040'; const w = Math.sin(t * 4) * 0.04; ctx.beginPath(); ctx.moveTo(-0.13, -0.38); ctx.quadraticCurveTo(0.1, -0.42 + w, 0.32, -0.36); ctx.lineTo(0.3, -0.02); ctx.quadraticCurveTo(0.1, -0.06 - w, -0.13, -0.02); ctx.fill(); break;
    case 'remo': ctx.strokeStyle = '#6a4424'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(-0.35, 0.3); ctx.lineTo(0.2, -0.2); ctx.stroke(); ctx.fillStyle = '#6a4424'; ctx.beginPath(); ctx.ellipse(0.28, -0.28, 0.16, 0.07, -0.75, 0, 7); ctx.fill(); break;
    case 'lira': ctx.strokeStyle = oro; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.18, 0.25); ctx.quadraticCurveTo(-0.32, -0.1, -0.15, -0.35); ctx.moveTo(0.18, 0.25); ctx.quadraticCurveTo(0.32, -0.1, 0.15, -0.35); ctx.moveTo(-0.2, -0.25); ctx.lineTo(0.2, -0.25); ctx.moveTo(-0.2, 0.25); ctx.lineTo(0.2, 0.25); ctx.stroke(); ctx.lineWidth = 0.012; ctx.strokeStyle = '#fff0c0'; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(i * 0.07, -0.25); ctx.lineTo(i * 0.07, 0.25); ctx.stroke(); } break;
    case 'corona': for (let i = 0; i < 9; i++) { const a = Math.PI * (0.1 + i * 0.1); ctx.fillStyle = i % 2 ? '#4f8a2c' : '#86c04a'; ctx.beginPath(); ctx.ellipse(Math.cos(a) * -0.25, Math.sin(a) * -0.2 + 0.05, 0.08, 0.035, a, 0, 7); ctx.fill(); } break;
    case 'spada': ctx.strokeStyle = '#e8ecf0'; ctx.lineWidth = 0.06; ctx.beginPath(); ctx.moveTo(-0.3, 0.3); ctx.lineTo(0.3, -0.3); ctx.stroke(); ctx.strokeStyle = oro; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.28, 0.12); ctx.lineTo(-0.12, 0.28); ctx.stroke(); break;
    case 'astrolabio': ctx.strokeStyle = oro; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.arc(0, 0, 0.24, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 0.14, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-0.24, 0); ctx.lineTo(0.24, 0); ctx.moveTo(0, -0.24); ctx.lineTo(0, 0.24); ctx.stroke(); ctx.save(); ctx.rotate(t); ctx.strokeStyle = '#fff0c0'; ctx.beginPath(); ctx.moveTo(-0.2, -0.05); ctx.lineTo(0.2, 0.05); ctx.stroke(); ctx.restore(); break;
    case 'pergamena': ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-0.22, -0.2, 0.44, 0.36); ctx.fillStyle = '#c8b080'; ctx.beginPath(); ctx.arc(-0.22, -0.02, 0.06, 0, 7); ctx.arc(0.22, -0.02, 0.06, 0, 7); ctx.fill(); ctx.strokeStyle = '#6a4a2a'; ctx.lineWidth = 0.015; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-0.14, -0.12 + i * 0.07); ctx.lineTo(0.14, -0.12 + i * 0.07); ctx.stroke(); } break;
    case 'compasso': ctx.strokeStyle = oro; ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(0, -0.3); ctx.lineTo(-0.2, 0.3); ctx.moveTo(0, -0.3); ctx.lineTo(0.2, 0.3); ctx.moveTo(-0.12, 0.05); ctx.quadraticCurveTo(0, 0.12, 0.12, 0.05); ctx.stroke(); ctx.fillStyle = oro; ctx.beginPath(); ctx.arc(0, -0.3, 0.05, 0, 7); ctx.fill(); break;
    case 'libro': ctx.fillStyle = '#6a1a14'; ctx.fillRect(-0.24, -0.18, 0.48, 0.36); ctx.fillStyle = '#e8d8b0'; ctx.fillRect(-0.2, -0.14, 0.4, 0.04); ctx.strokeStyle = oro; ctx.lineWidth = 0.02; ctx.strokeRect(-0.18, -0.1, 0.36, 0.24); break;
    case 'calice': ctx.fillStyle = oro; ctx.beginPath(); ctx.moveTo(-0.2, -0.3); ctx.quadraticCurveTo(-0.2, 0, 0, 0.04); ctx.quadraticCurveTo(0.2, 0, 0.2, -0.3); ctx.fill(); ctx.fillRect(-0.03, 0.02, 0.06, 0.2); ctx.fillRect(-0.14, 0.2, 0.28, 0.05); break;
    case 'chiave': ctx.strokeStyle = oro; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.arc(-0.18, 0, 0.1, 0, 7); ctx.moveTo(-0.08, 0); ctx.lineTo(0.3, 0); ctx.lineTo(0.3, 0.1); ctx.moveTo(0.2, 0); ctx.lineTo(0.2, 0.08); ctx.stroke(); break;
    case 'borsa': ctx.fillStyle = '#7a4a22'; ctx.beginPath(); ctx.moveTo(-0.12, -0.16); ctx.quadraticCurveTo(-0.3, 0.05, -0.2, 0.26); ctx.lineTo(0.2, 0.26); ctx.quadraticCurveTo(0.3, 0.05, 0.12, -0.16); ctx.closePath(); ctx.fill(); ctx.strokeStyle = oro; ctx.lineWidth = 0.03; ctx.beginPath(); ctx.moveTo(-0.14, -0.14); ctx.lineTo(0.14, -0.14); ctx.stroke(); ctx.fillStyle = oro; ctx.beginPath(); ctx.arc(0, 0.08, 0.07, 0, 7); ctx.fill(); ctx.fillStyle = oroS; ctx.fillRect(-0.02, 0.04, 0.04, 0.08); break;
    case 'piuma': ctx.strokeStyle = '#3a3238'; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.moveTo(-0.22, 0.3); ctx.quadraticCurveTo(0, 0, 0.2, -0.32); ctx.stroke(); ctx.fillStyle = '#5a4a58'; ctx.beginPath(); ctx.moveTo(-0.14, 0.18); ctx.quadraticCurveTo(-0.22, -0.1, 0.2, -0.32); ctx.quadraticCurveTo(0.16, 0.04, -0.14, 0.18); ctx.fill(); break;
    case 'raffio': ctx.strokeStyle = '#8a8a90'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-0.28, 0.3); ctx.lineTo(0.12, -0.2); ctx.stroke(); ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = 0.04; ctx.beginPath(); ctx.moveTo(0.12, -0.2); ctx.quadraticCurveTo(0.3, -0.36, 0.3, -0.12); ctx.lineTo(0.22, -0.06); ctx.stroke(); break;
    case 'fiamma': { const f = Math.sin(t * 8) * 0.03; const g = ctx.createRadialGradient(0, 0.05, 0, 0, 0, 0.32); g.addColorStop(0, '#fff4c0'); g.addColorStop(0.5, '#ff9a30'); g.addColorStop(1, 'rgba(255,60,10,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(-0.16, 0.22); ctx.quadraticCurveTo(-0.22, -0.05, f, -0.36); ctx.quadraticCurveTo(0.22, -0.05, 0.16, 0.22); ctx.quadraticCurveTo(0, 0.3, -0.16, 0.22); ctx.fill(); break; }
    case 'cristallo': ctx.fillStyle = 'rgba(190,225,255,.85)'; ctx.strokeStyle = '#f0faff'; ctx.lineWidth = 0.015; for (const [dx, h, a] of [[-0.12, 0.34, -0.25], [0.02, 0.46, 0], [0.14, 0.3, 0.3]]) { ctx.save(); ctx.translate(dx, 0.24); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-0.06, 0); ctx.lineTo(-0.06, -h + 0.08); ctx.lineTo(0, -h); ctx.lineTo(0.06, -h + 0.08); ctx.lineTo(0.06, 0); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } break;
    case 'catena': ctx.strokeStyle = '#a8a4a0'; ctx.lineWidth = 0.035; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(-0.24 + i * 0.16, -0.12 + i * 0.1, 0.09, 0.05, 0.6 + (i % 2) * 0.9, 0, 7); ctx.stroke(); } ctx.fillStyle = oro; ctx.beginPath(); ctx.arc(0.26, 0.22, 0.06, 0, 7); ctx.fill(); break;
    case 'zolla': ctx.fillStyle = '#4a3624'; ctx.beginPath(); ctx.ellipse(0, 0.08, 0.26, 0.16, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#6a4e34'; ctx.beginPath(); ctx.ellipse(-0.06, 0.02, 0.14, 0.08, -0.3, 0, 7); ctx.fill(); ctx.strokeStyle = '#4f8a2c'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(0.05, -0.04); ctx.lineTo(0.08, -0.22); ctx.moveTo(0.1, -0.04); ctx.lineTo(0.18, -0.18); ctx.stroke(); break;
    default: // reliquia: gemma in castone d'oro
      ctx.fillStyle = oro; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, r = i % 2 ? 0.18 : 0.26; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r) : ctx.moveTo(r, 0); } ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#c02020'; ctx.beginPath(); ctx.arc(0, 0, 0.1, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(-0.03, -0.03, 0.03, 0, 7); ctx.fill();
  }
  // scintillio
  const s = (Math.sin(t * 3) + 1) / 2;
  ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgba(255,240,200,${0.3 + s * 0.5})`;
  ctx.beginPath(); ctx.moveTo(0.22, -0.32 - s * 0.05); ctx.lineTo(0.25, -0.25); ctx.lineTo(0.32, -0.22); ctx.lineTo(0.25, -0.19); ctx.lineTo(0.22, -0.12); ctx.lineTo(0.19, -0.19); ctx.lineTo(0.12, -0.22); ctx.lineTo(0.19, -0.25); ctx.closePath(); ctx.fill();
  ctx.restore();
}
export function romano(n) { return ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'][n] || String(n); }
