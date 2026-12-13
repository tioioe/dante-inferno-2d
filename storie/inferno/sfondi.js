/* ============================================================
   sfondi.js — i luoghi della Commedia disegnati dietro al gioco:
   la porta dell'Inferno con l'iscrizione, la corsa degli ignavi
   dietro l'insegna, l'Acheronte; nel Limbo il «foco» che vince le
   tenebre e il nobile castello dalle sette mura.
   Coordinate: info = { x0, y0, S, W, H, t } (x0,y0 = angolo della vista in blocchi)
   ============================================================ */
const proietta = (info, wx, wy, k = 1, ky = k) => {
  const cx = info.x0 + info.W / info.S / 2, cy = info.y0 + info.H / info.S / 2;
  return [info.W / 2 + (wx - cx) * info.S * k, info.H / 2 + (wy - cy) * info.S * ky];
};

export function sfondoAntinferno(ctx, info) {
  const { S, t } = info;
  // --- la corsa degli ignavi, lontana, dietro l'insegna che gira ---
  {
    const [bx, by] = proietta(info, 30, 14, 0.35, 0.35);
    if (bx > -info.W && bx < info.W * 2) {
      const giro = t * 0.6;
      ctx.save(); ctx.globalAlpha = 0.5;
      for (let i = 0; i < 40; i++) {
        const a = giro + i * 0.16, r = S * 4.2;
        const x = bx + Math.cos(a) * r * 1.8, y = by + Math.sin(a) * r * 0.25;
        ctx.fillStyle = `rgba(150,160,190,${0.18 + (Math.sin(a) + 1) * 0.1})`;
        ctx.beginPath(); ctx.ellipse(x, y, S * 0.1, S * 0.32, Math.cos(a) * 0.3, 0, 7); ctx.fill();
      }
      const a = giro + 6.6, x = bx + Math.cos(a) * S * 4.2 * 1.8, y = by + Math.sin(a) * S * 4.2 * 0.25 - S * 1.2;
      ctx.strokeStyle = '#2a1a10'; ctx.lineWidth = S * 0.04; ctx.beginPath(); ctx.moveTo(x, y + S * 1.2); ctx.lineTo(x, y - S * 0.3); ctx.stroke();
      ctx.fillStyle = 'rgba(200,160,70,.7)'; ctx.beginPath(); ctx.moveTo(x, y - S * 0.3); ctx.quadraticCurveTo(x + S * 0.4, y - S * 0.45 + Math.sin(t * 5) * S * 0.08, x + S * 0.8, y - S * 0.25); ctx.lineTo(x + S * 0.75, y + S * 0.15); ctx.quadraticCurveTo(x + S * 0.4, y + Math.sin(t * 5 + 1) * S * 0.08, x, y + S * 0.1); ctx.fill();
      ctx.restore();
    }
  }
  // --- l'Acheronte: acqua scura fino all'orizzonte, l'altra riva nella nebbia ---
  {
    const [rx, ry] = proietta(info, 101, 28.2, 1, 1);
    if (rx < info.W) {
      const [hx, hy] = proietta(info, 101, 20, 0.6, 0.6);
      const g = ctx.createLinearGradient(0, hy, 0, ry); g.addColorStop(0, '#0d1214'); g.addColorStop(1, '#05080a');
      ctx.fillStyle = g; ctx.fillRect(Math.max(0, rx - S * 4), hy, info.W, ry - hy + S);
      ctx.fillStyle = 'rgba(30,40,44,.6)'; ctx.fillRect(Math.max(0, rx - S * 4), hy - S * 0.8, info.W, S * 0.8);
      // riflessi
      ctx.strokeStyle = 'rgba(140,170,180,.12)'; ctx.lineWidth = 1;
      for (let i = 0; i < 18; i++) { const yy = hy + (ry - hy) * (i / 18); const xx = rx + ((i * 97 + t * 20 * (i % 3 + 1)) % (info.W + 200)) - 100; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + S * (0.5 + (i % 4) * 0.3), yy); ctx.stroke(); }
      // la barca lontana di Caronte
      const [cx, cy] = proietta(info, 140 - (t * 0.3) % 20, 20.4, 0.6, 0.6);
      ctx.fillStyle = 'rgba(10,10,12,.8)'; ctx.beginPath(); ctx.moveTo(cx - S * 0.8, cy); ctx.quadraticCurveTo(cx, cy + S * 0.25, cx + S * 0.8, cy); ctx.lineTo(cx + S * 0.6, cy + S * 0.12); ctx.lineTo(cx - S * 0.6, cy + S * 0.12); ctx.fill();
      ctx.fillRect(cx - S * 0.05, cy - S * 0.7, S * 0.1, S * 0.7);
      ctx.fillStyle = 'rgba(255,90,20,.9)'; ctx.beginPath(); ctx.arc(cx + S * 0.03, cy - S * 0.62, S * 0.03, 0, 7); ctx.fill();
    }
  }
  // --- la porta dell'Inferno: arco monumentale e iscrizione ---
  {
    const [x0, y0] = proietta(info, 5, 5.2), [x1, y1] = proietta(info, 18, 18);
    if (x1 > 0 && x0 < info.W) {
      const w = x1 - x0, h = y1 - y0;
      ctx.save();
      // stipiti e arco
      const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#1a100c'); g.addColorStop(0.5, '#3a2820'); g.addColorStop(1, '#1a100c');
      ctx.fillStyle = g;
      ctx.fillRect(x0, y0 + h * 0.18, w * 0.16, h * 0.82); ctx.fillRect(x1 - w * 0.16, y0 + h * 0.18, w * 0.16, h * 0.82);
      ctx.beginPath(); ctx.moveTo(x0, y0 + h * 0.2); ctx.lineTo(x0, y0); ctx.lineTo(x1, y0); ctx.lineTo(x1, y0 + h * 0.2); ctx.lineTo(x1 - w * 0.16, y0 + h * 0.2);
      ctx.quadraticCurveTo((x0 + x1) / 2, y0 + h * 0.02, x0 + w * 0.16, y0 + h * 0.2); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(200,140,90,.25)'; ctx.lineWidth = Math.max(1, S * 0.04); ctx.strokeRect(x0 + S * 0.1, y0 + S * 0.1, w - S * 0.2, h * 0.14);
      // l'iscrizione «di colore oscuro»
      const fs = Math.max(6, S * 0.2);
      ctx.textAlign = 'center'; ctx.font = `600 ${fs}px Cinzel, serif`;
      const pulsa = 0.55 + Math.sin(t * 1.3) * 0.15;
      ctx.fillStyle = `rgba(190,60,30,${pulsa})`; ctx.shadowColor = '#ff3010'; ctx.shadowBlur = S * 0.15;
      const righe = ['PER ME SI VA NE LA CITTÀ DOLENTE,', 'PER ME SI VA NE L’ETTERNO DOLORE,', 'PER ME SI VA TRA LA PERDUTA GENTE.'];
      righe.forEach((r, i) => ctx.fillText(r, (x0 + x1) / 2, y0 + S * (0.45 + i * 0.28)));
      ctx.font = `700 ${fs * 1.25}px 'Cinzel Decorative', Cinzel, serif`; ctx.fillStyle = `rgba(230,90,40,${pulsa + 0.2})`;
      ctx.fillText('LASCIATE OGNE SPERANZA, VOI CH’INTRATE', (x0 + x1) / 2, y0 + S * 1.45);
      ctx.restore();
    }
  }
}

export function sfondoLimbo(ctx, info) {
  const { S, t } = info;
  // il «foco ch’emisperio di tenebre vincia»: una cupola di luce che si avvicina
  {
    const [fx, fy] = proietta(info, 165, 12, 0.3, 0.3);
    const r = S * 9;
    if (fx + r > 0 && fx - r < info.W) {
      const g = ctx.createRadialGradient(fx, fy, 0, fx, fy, r); g.addColorStop(0, 'rgba(255,235,190,.32)'); g.addColorStop(0.45, 'rgba(255,210,150,.12)'); g.addColorStop(1, 'rgba(255,200,140,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(fx, fy, r, Math.PI, 0); ctx.fill();
    }
  }
  // il nobile castello: sette cerchia di mura, dal più lontano al più vicino
  {
    for (let i = 0; i < 7; i++) {
      const k = 0.22 + i * 0.05, [cx, cy] = proietta(info, 163, 14, k, k), sc = S * (0.55 + i * 0.12);
      if (cx + sc * 12 < 0 || cx - sc * 12 > info.W) continue;
      const a = 0.18 + i * 0.06;
      ctx.fillStyle = `rgba(${18 + i * 5},${16 + i * 4},${14 + i * 3},${Math.min(1, a + 0.3)})`;
      const w = sc * (11 - i * 1.1), h = sc * (2.6 + i * 0.15);
      ctx.fillRect(cx - w / 2, cy - h, w, h);
      for (let m = -w / 2; m < w / 2; m += sc * 0.55) ctx.fillRect(cx + m, cy - h - sc * 0.3, sc * 0.3, sc * 0.3);
      for (const s of [-1, 1]) { ctx.fillRect(cx + s * w / 2 - sc * 0.5, cy - h - sc * 1.2, sc, h + sc * 1.2); }
      if (i === 6) { ctx.fillStyle = 'rgba(255,220,160,.25)'; ctx.fillRect(cx - sc * 0.4, cy - sc * 1.4, sc * 0.8, sc * 1.4); }
    }
  }
}

/* ============================================================
   Cerchi II–IX
   ============================================================ */
const visibile = (info, x, r) => x + r > 0 && x - r < info.W;

/* II — la bufera infernal che «mena li spirti con la sua rapina» */
export function sfondoLussuria(ctx, info) {
  const { S, t, W, H } = info;
  ctx.save();
  // il vortice delle anime: tre fasce che corrono a velocità diverse
  for (let f = 0; f < 3; f++) {
    const k = 0.2 + f * 0.12, n = 60 - f * 12, alfa = 0.12 + f * 0.07;
    const [, by] = proietta(info, 0, 10 + f * 3, k, k);
    for (let i = 0; i < n; i++) {
      const v = (40 + f * 30) * (1 + (i % 3) * 0.3), x = ((i * 173.3 + t * v - info.x0 * S * k) % (W + 300) + W + 300) % (W + 300) - 150;
      const y = by + Math.sin(i * 1.7 + t * 0.9 + x * 0.006) * S * (2.2 - f * 0.4);
      const a = Math.atan2(Math.cos(i * 1.7 + t * 0.9 + x * 0.006) * 0.006 * S * 2, 1);
      ctx.fillStyle = `rgba(${200 + f * 15},${180 + f * 10},${220},${alfa * (0.6 + (i % 4) * 0.15)})`;
      ctx.beginPath(); ctx.ellipse(x, y, S * (0.22 + f * 0.08), S * (0.05 + f * 0.02), a, 0, 7); ctx.fill();
    }
  }
  // gli stornelli e le gru, in lunga riga
  const [gx, gy] = proietta(info, 120 + (t * 2) % 60, 5, 0.15, 0.15);
  ctx.fillStyle = 'rgba(160,150,190,.35)';
  for (let i = 0; i < 14; i++) { const x = gx - i * S * 0.5, y = gy + Math.abs(i - 7) * S * 0.18 + Math.sin(t * 3 + i) * 2; ctx.beginPath(); ctx.moveTo(x - S * 0.12, y); ctx.lineTo(x, y - S * 0.06); ctx.lineTo(x + S * 0.12, y); ctx.lineTo(x, y + S * 0.02); ctx.fill(); }
  // Minosse sul suo seggio, la coda che si avvolge
  const [mx, my] = proietta(info, 22, 13, 0.75, 0.75);
  if (visibile(info, mx, S * 6)) {
    ctx.strokeStyle = 'rgba(30,18,22,.85)'; ctx.lineWidth = S * 0.35; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2 * 2.5, r = S * (2.6 - i * 0.05); const x = mx + Math.cos(a + t * 0.3) * r, y = my - S * 2 + Math.sin(a + t * 0.3) * r * 0.35; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  }
  ctx.restore();
}

/* III — «grandine grossa, acqua tinta e neve», e Cerbero lontano */
export function sfondoGola(ctx, info) {
  const { S, t, W, H } = info;
  ctx.save();
  // nubi basse
  for (let i = 0; i < 8; i++) { const [cx, cy] = proietta(info, i * 28 + 10, 2, 0.25, 0.25); const r = S * 6; if (!visibile(info, cx, r * 1.6)) continue; const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); g.addColorStop(0, 'rgba(60,66,70,.35)'); g.addColorStop(1, 'rgba(40,44,48,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, r * 1.6, r * 0.6, 0, 0, 7); ctx.fill(); }
  // la pianura di fango con le ombre distese
  const [, hy] = proietta(info, 0, 15, 0.45, 0.45);
  ctx.fillStyle = 'rgba(22,20,14,.8)'; ctx.fillRect(0, hy, W, H - hy);
  ctx.fillStyle = 'rgba(70,64,52,.35)';
  for (let i = 0; i < 40; i++) { const x = ((i * 97 - info.x0 * S * 0.45) % (W + 100) + W + 100) % (W + 100) - 50, y = hy + S * (0.3 + (i % 5) * 0.4); ctx.beginPath(); ctx.ellipse(x, y, S * 0.5, S * 0.1, 0, 0, 7); ctx.fill(); }
  // Cerbero: tre teste che latrano verso la pioggia
  const [cx, cy] = proietta(info, 44, 13, 0.6, 0.6);
  if (visibile(info, cx, S * 8)) {
    ctx.fillStyle = 'rgba(16,12,10,.9)';
    ctx.beginPath(); ctx.ellipse(cx, cy - S * 1.6, S * 3.2, S * 1.4, 0, 0, 7); ctx.fill();
    for (const [dx, a] of [[-1.6, -0.5], [0, -0.1], [1.6, 0.35]]) {
      const hx = cx + S * dx * 1.2, hy2 = cy - S * 3.6 + Math.sin(t * 2 + dx) * S * 0.15;
      ctx.beginPath(); ctx.moveTo(cx + S * dx * 0.6, cy - S * 2.4); ctx.lineTo(hx, hy2); ctx.lineWidth = S * 0.8; ctx.strokeStyle = 'rgba(16,12,10,.9)'; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(hx + S * 0.3, hy2, S * 0.7, S * 0.42, a, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,60,20,.85)'; ctx.beginPath(); ctx.arc(hx + S * 0.45, hy2 - S * 0.12, S * 0.07, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(16,12,10,.9)';
    }
  }
  ctx.restore();
}

/* IV — i due mezzi cerchi che si scontrano spingendo pesi, e la Fortuna */
export function sfondoAvarizia(ctx, info) {
  const { S, t, W } = info;
  ctx.save();
  const [, y1] = proietta(info, 0, 9, 0.35, 0.35), [, y2] = proietta(info, 0, 11, 0.45, 0.45);
  for (const [y, v, k, col] of [[y1, 1, 0.35, 'rgba(120,90,40,.35)'], [y2, -1, 0.45, 'rgba(150,110,50,.45)']]) {
    for (let i = 0; i < 18; i++) {
      const x = ((i * 120 + v * t * 18 - info.x0 * S * k) % (W + 240) + W + 240) % (W + 240) - 120;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - S * 0.5, S * 0.5, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(30,22,12,.6)'; ctx.fillRect(x - v * S * 0.75 - S * 0.12, y - S * 1.2, S * 0.24, S * 1.2);
    }
  }
  // la ruota della Fortuna, «ministra e duce»
  const [fx, fy] = proietta(info, 170, 6, 0.4, 0.4), r = S * 4.5;
  if (visibile(info, fx, r)) {
    ctx.translate(fx, fy); ctx.rotate(t * 0.15);
    ctx.strokeStyle = 'rgba(220,180,90,.25)'; ctx.lineWidth = S * 0.18; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    ctx.lineWidth = S * 0.08; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); ctx.stroke(); }
    ctx.fillStyle = 'rgba(255,220,120,.25)'; ctx.beginPath(); ctx.arc(0, 0, S * 0.5, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/* V — la palude Stigia, la torre dei segnali e, in fondo, le mura di Dite rosse di fuoco */
export function sfondoStige(ctx, info) {
  const { S, t, W, H } = info;
  ctx.save();
  const [, hy] = proietta(info, 0, 14, 0.5, 0.5);
  const g = ctx.createLinearGradient(0, hy, 0, H); g.addColorStop(0, 'rgba(20,26,18,.9)'); g.addColorStop(1, 'rgba(6,8,5,.95)');
  ctx.fillStyle = g; ctx.fillRect(0, hy, W, H - hy);
  // teste degli iracondi che affiorano e si percuotono
  ctx.fillStyle = 'rgba(40,46,32,.7)';
  for (let i = 0; i < 26; i++) { const x = ((i * 131 - info.x0 * S * 0.5) % (W + 100) + W + 100) % (W + 100) - 50, y = hy + S * (0.4 + (i % 4) * 0.5) + Math.sin(t * 2 + i) * S * 0.12; ctx.beginPath(); ctx.arc(x, y, S * 0.18, Math.PI, 0); ctx.fill(); }
  // la città di Dite: mura e meschite vermiglie
  const [dx, dy] = proietta(info, 215, 14, 0.35, 0.35);
  if (dx - S * 30 < W) {
    const gl = ctx.createRadialGradient(dx, dy - S * 3, 0, dx, dy - S * 3, S * 14); gl.addColorStop(0, 'rgba(255,70,20,.35)'); gl.addColorStop(1, 'rgba(255,40,10,0)');
    ctx.fillStyle = gl; ctx.fillRect(dx - S * 16, dy - S * 16, S * 32, S * 18);
    ctx.fillStyle = 'rgba(40,10,6,.95)'; ctx.fillRect(dx - S * 14, dy - S * 2.5, S * 28, S * 2.5);
    for (let i = -6; i <= 6; i++) { const h = S * (2 + (i * 7 % 5 + 5) % 5 * 0.6); ctx.fillStyle = `rgba(${150 + (i % 3) * 30},${30 + (i % 2) * 20},10,${0.75 + Math.sin(t * 2 + i) * 0.1})`; ctx.fillRect(dx + i * S * 2 - S * 0.35, dy - S * 2.5 - h, S * 0.7, h); ctx.beginPath(); ctx.arc(dx + i * S * 2, dy - S * 2.5 - h, S * 0.45, Math.PI, 0); ctx.fill(); }
  }
  // la torre con le due fiammette
  const [tx, ty] = proietta(info, 87, 14, 0.7, 0.7);
  if (visibile(info, tx, S * 3)) {
    ctx.fillStyle = 'rgba(20,22,16,.95)'; ctx.fillRect(tx - S * 0.8, ty - S * 9, S * 1.6, S * 9);
    for (const o of [-0.4, 0.4]) { const f = ctx.createRadialGradient(tx + o * S, ty - S * 9.3, 0, tx + o * S, ty - S * 9.3, S * 0.8); f.addColorStop(0, `rgba(255,190,90,${0.8 + Math.sin(t * 9 + o) * 0.2})`); f.addColorStop(1, 'rgba(255,90,20,0)'); ctx.fillStyle = f; ctx.fillRect(tx + o * S - S, ty - S * 10.3, S * 2, S * 2); }
  }
  ctx.restore();
}

/* VI — dentro Dite: torri infuocate e il campo degli avelli aperti */
export function sfondoEresia(ctx, info) {
  const { S, t, W, H } = info;
  ctx.save();
  // torri della città, lontane
  for (let i = 0; i < 14; i++) {
    const [x, y] = proietta(info, i * 16, 13, 0.2, 0.2); if (!visibile(info, x, S * 2)) continue;
    const h = S * (4 + (i * 5 % 7) * 0.7);
    ctx.fillStyle = 'rgba(30,8,6,.9)'; ctx.fillRect(x - S * 0.7, y - h, S * 1.4, h);
    ctx.fillStyle = `rgba(255,${80 + (i % 3) * 30},30,${0.35 + Math.sin(t * 3 + i) * 0.1})`; ctx.fillRect(x - S * 0.2, y - h + S * 0.6, S * 0.4, S * 0.5);
  }
  // file di sepolcri con le fiamme, sempre più vicine
  for (let f = 0; f < 3; f++) {
    const k = 0.35 + f * 0.15, [, y] = proietta(info, 0, 13, k, k);
    for (let i = 0; i < 30; i++) {
      const x = ((i * (90 - f * 15) - info.x0 * S * k) % (W + 120) + W + 120) % (W + 120) - 60, w = S * (0.9 + f * 0.25);
      ctx.fillStyle = `rgba(${40 + f * 10},${22 + f * 4},${18},.9)`; ctx.fillRect(x - w / 2, y - w * 0.45, w, w * 0.45);
      const fl = ctx.createLinearGradient(0, y - w * 0.45, 0, y - w * 1.6); fl.addColorStop(0, 'rgba(255,170,60,.55)'); fl.addColorStop(1, 'rgba(255,60,10,0)');
      ctx.fillStyle = fl; ctx.beginPath(); ctx.moveTo(x - w * 0.35, y - w * 0.45); ctx.quadraticCurveTo(x + Math.sin(t * 6 + i) * w * 0.2, y - w * 1.2, x, y - w * (1.5 + Math.sin(t * 5 + i * 2) * 0.15)); ctx.quadraticCurveTo(x + w * 0.2, y - w * 0.9, x + w * 0.35, y - w * 0.45); ctx.fill();
    }
  }
  ctx.restore();
}

/* VII — il Flegetonte coi centauri, la selva dei pruni, il sabbione sotto il fuoco */
export function sfondoViolenza(ctx, info) {
  const { S, t, W, H } = info;
  ctx.save();
  const cx = info.x0 + W / S / 2;
  // il fiume di sangue con i centauri che corrono sulla riva
  if (cx < 95) {
    const [, y] = proietta(info, 0, 12, 0.5, 0.5);
    ctx.fillStyle = 'rgba(120,10,8,.55)'; ctx.fillRect(0, y, W, S * 1.2);
    ctx.fillStyle = 'rgba(255,80,40,.18)'; ctx.fillRect(0, y, W, S * 0.15);
    for (let i = 0; i < 6; i++) {
      const x = ((i * 260 + t * 70 - info.x0 * S * 0.5) % (W + 300) + W + 300) % (W + 300) - 150, yy = y - S * 0.2, sl = Math.sin(t * 9 + i) * S * 0.12;
      ctx.fillStyle = 'rgba(20,12,10,.85)';
      ctx.beginPath(); ctx.ellipse(x, yy - S * 0.8, S * 0.9, S * 0.35, 0, 0, 7); ctx.fill();
      ctx.fillRect(x + S * 0.6, yy - S * 1.9, S * 0.3, S * 1.1);
      ctx.beginPath(); ctx.arc(x + S * 0.75, yy - S * 2.05, S * 0.17, 0, 7); ctx.fill();
      ctx.fillRect(x - S * 0.7 + sl, yy - S * 0.6, S * 0.12, S * 0.6); ctx.fillRect(x + S * 0.5 - sl, yy - S * 0.6, S * 0.12, S * 0.6);
      ctx.strokeStyle = 'rgba(20,12,10,.85)'; ctx.lineWidth = S * 0.05; ctx.beginPath(); ctx.arc(x + S * 1.1, yy - S * 1.6, S * 0.5, -1.2, 1.2); ctx.stroke();
    }
  }
  // la selva: «non fronda verde, ma di color fosco; non rami schietti, ma nodosi e ’nvolti»
  if (cx > 70 && cx < 145) {
    const ramo = (x, y, l, a, d) => { if (d > 5 || l < S * 0.2) return; const x2 = x + Math.cos(a) * l, y2 = y + Math.sin(a) * l; ctx.lineWidth = Math.max(1, l * 0.12); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); ramo(x2, y2, l * 0.7, a - 0.5 + ((d * 7) % 3) * 0.1, d + 1); ramo(x2, y2, l * 0.62, a + 0.55, d + 1); };
    for (let i = 0; i < 9; i++) {
      const [x, y] = proietta(info, 78 + i * 7, 13, 0.55, 0.55); if (!visibile(info, x, S * 6)) continue;
      ctx.strokeStyle = 'rgba(26,18,16,.9)'; ramo(x, y, S * 2.8, -Math.PI / 2 + (i % 3 - 1) * 0.15, 0);
    }
  }
  // il sabbione: dune lontane che riverberano
  if (cx > 120) {
    const [, y] = proietta(info, 0, 12, 0.4, 0.4);
    const g = ctx.createLinearGradient(0, y - S * 2, 0, y + S * 2); g.addColorStop(0, 'rgba(255,120,40,.0)'); g.addColorStop(0.5, 'rgba(255,110,40,.18)'); g.addColorStop(1, 'rgba(90,40,20,.6)');
    ctx.fillStyle = g; ctx.fillRect(0, y - S * 2, W, S * 4 + H);
  }
  ctx.restore();
}

/* VIII — i ponti di pietra sulle bolge, uno dietro l'altro, e i giganti nel pozzo */
export function sfondoMalebolge(ctx, info) {
  const { S, t, W } = info;
  ctx.save();
  for (let f = 0; f < 3; f++) {
    const k = 0.25 + f * 0.13, [, y] = proietta(info, 0, 11, k, k), passo = S * (10 - f * 2);
    for (let i = -1; i < W / passo + 2; i++) {
      const x = i * passo - ((info.x0 * S * k) % passo);
      ctx.strokeStyle = `rgba(${50 + f * 12},${44 + f * 10},${40 + f * 8},.75)`; ctx.lineWidth = S * (0.3 + f * 0.12);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + passo / 2, y - passo * 0.45, x + passo, y); ctx.stroke();
      ctx.fillStyle = `rgba(255,120,40,${0.06 + f * 0.03})`; ctx.fillRect(x + passo * 0.2, y + S * 0.4, passo * 0.6, S * 0.3);
    }
  }
  // i giganti, come torri intorno al pozzo
  for (let i = 0; i < 4; i++) {
    const [x, y] = proietta(info, 186 + i * 9, 14, 0.5, 0.5); if (!visibile(info, x, S * 4)) continue;
    const h = S * (9 + i % 2 * 1.5);
    ctx.fillStyle = 'rgba(18,14,12,.9)'; ctx.beginPath(); ctx.ellipse(x, y - h * 0.55, S * 1.6, h * 0.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - h * 1.05 + Math.sin(t * 0.7 + i) * S * 0.1, S * 0.8, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/* IX — il lago gelato e, sempre più grande, l'ombra di Lucifero con le ali */
export function sfondoCocito(ctx, info) {
  const { S, t, W, H } = info;
  ctx.save();
  const [, hy] = proietta(info, 0, 13, 0.4, 0.4);
  const g = ctx.createLinearGradient(0, hy - S, 0, H); g.addColorStop(0, 'rgba(150,190,230,.18)'); g.addColorStop(1, 'rgba(40,60,90,.5)');
  ctx.fillStyle = g; ctx.fillRect(0, hy - S, W, H);
  // anime nel ghiaccio «come festuca in vetro»
  ctx.fillStyle = 'rgba(90,120,160,.35)';
  for (let i = 0; i < 30; i++) { const x = ((i * 113 - info.x0 * S * 0.4) % (W + 80) + W + 80) % (W + 80) - 40, y = hy + S * (0.5 + (i % 5) * 0.6); ctx.save(); ctx.translate(x, y); ctx.rotate((i % 7 - 3) * 0.3); ctx.fillRect(-S * 0.06, -S * 0.3, S * 0.12, S * 0.6); ctx.restore(); }
  // Lucifero lontano: si avvicina man mano che si procede
  const vic = Math.min(1, Math.max(0, (info.x0 + W / S / 2) / 200));
  const [lx, ly] = proietta(info, 230, 13, 0.12 + vic * 0.1, 0.3);
  const sc = S * (3 + vic * 4);
  ctx.fillStyle = `rgba(14,16,24,${0.55 + vic * 0.35})`;
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) {
    const b = Math.sin(t * 0.9 + k * 0.6) * 0.15;
    ctx.beginPath(); ctx.moveTo(lx + s * sc * 0.5, ly - sc * (2.2 - k * 0.35));
    ctx.quadraticCurveTo(lx + s * sc * (2.5 + k * 0.4), ly - sc * (3.4 - k * 0.6 + b), lx + s * sc * (4.2 - k * 0.5), ly - sc * (2.4 - k * 0.6 + b));
    ctx.quadraticCurveTo(lx + s * sc * 2.4, ly - sc * (1.6 - k * 0.3), lx + s * sc * 0.5, ly - sc * (1.4 - k * 0.3)); ctx.fill();
  }
  ctx.beginPath(); ctx.ellipse(lx, ly - sc * 1.2, sc * 0.9, sc * 1.3, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(lx, ly - sc * 2.6, sc * 0.55, 0, 7); ctx.fill();
  ctx.restore();
}
