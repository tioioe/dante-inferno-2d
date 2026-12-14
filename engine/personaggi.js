/* ============================================================
   personaggi.js — le anime e i custodi che Dante incontra lungo
   il cammino: Caronte, Francesca, Farinata, Ulisse, Ugolino…
   Ognuno ha il suo modello (lo scheletro di figura.js con veste,
   testa e accessori propri, oppure una forma tutta sua: l'albero,
   la fiamma) e una conversazione che va fatta per proseguire.
   - PERSONAGGI[nome]                    il modello
   - disegnaPersonaggio(ctx, n, t, opz)  n = { x, y, dir, def, parla, parlato }
   - ritrattoPersonaggio(c, nome, W, t)  per la box dei dialoghi
   - postoPersonaggio(liv, d)            dove sta nella mappa
   ============================================================ */
import { POSE, disegnaDante, giunti } from './figura.js';

/* ---------- le teste ---------- */
function testaDi(o) {
  return (ctx) => {
    const t = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000;
    // aureola (dietro a tutto)
    if (o.aureola) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = 'rgba(255,230,150,.9)'; ctx.lineWidth = 0.025;
      ctx.beginPath(); ctx.ellipse(-0.04, -0.1, 0.2, 0.2, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,190,.18)'; ctx.fill(); ctx.restore();
    }
    // nuca
    ctx.fillStyle = o.pelleS || o.pelle; ctx.beginPath(); ctx.ellipse(-0.03, -0.02, 0.125, 0.13, 0, 0, 7); ctx.fill();
    // capelli lunghi sulla schiena, mossi dal vento
    if (o.capelli && o.lunghi) {
      const v = Math.sin(t * 2.2) * 0.04 + (o.vento || 0);
      ctx.fillStyle = o.capelli;
      ctx.beginPath(); ctx.moveTo(-0.05, -0.16);
      ctx.quadraticCurveTo(-0.27, -0.1, -0.24 - v, 0.18);
      ctx.quadraticCurveTo(-0.22 - v * 1.6, 0.4, -0.31 - v * 2.2, 0.54);
      ctx.quadraticCurveTo(-0.12, 0.44, -0.06, 0.2);
      ctx.lineTo(0.0, 0.05); ctx.closePath(); ctx.fill();
    }
    // cappuccio (dietro e sopra), come quello di Dante
    if (o.cappuccio) {
      ctx.fillStyle = o.cappuccioS;
      ctx.beginPath(); ctx.moveTo(-0.17, 0.16); ctx.quadraticCurveTo(-0.22, -0.12, -0.04, -0.2); ctx.quadraticCurveTo(0.12, -0.21, 0.14, -0.06); ctx.lineTo(0.05, 0.12); ctx.closePath(); ctx.fill();
      ctx.fillStyle = o.cappuccio;
      ctx.beginPath(); ctx.moveTo(-0.15, 0.13); ctx.quadraticCurveTo(-0.19, -0.11, -0.03, -0.18); ctx.quadraticCurveTo(0.1, -0.19, 0.12, -0.07); ctx.quadraticCurveTo(0.02, -0.08, -0.01, 0.0); ctx.lineTo(0.0, 0.12); ctx.closePath(); ctx.fill();
    } else if (o.capelli) {
      ctx.fillStyle = o.capelli;
      ctx.beginPath(); ctx.moveTo(-0.15, 0.1); ctx.quadraticCurveTo(-0.21, -0.13, -0.03, -0.175); ctx.quadraticCurveTo(0.09, -0.185, 0.12, -0.07); ctx.lineTo(0.03, -0.06); ctx.lineTo(-0.02, 0.12); ctx.closePath(); ctx.fill();
    }
    // viso di profilo
    ctx.fillStyle = o.pelle;
    ctx.beginPath();
    ctx.moveTo(0.0, -0.1); ctx.quadraticCurveTo(0.1, -0.11, 0.11, -0.03);
    if (o.dolce) { ctx.lineTo(0.142, 0.03); ctx.lineTo(0.112, 0.045); } else { ctx.lineTo(0.165, 0.035); ctx.lineTo(0.115, 0.05); }
    ctx.quadraticCurveTo(0.12, 0.085, 0.1, 0.1); ctx.quadraticCurveTo(0.08, 0.135, 0.03, 0.13);
    ctx.lineTo(-0.01, 0.1); ctx.closePath(); ctx.fill();
    if (o.calvo) { ctx.fillStyle = o.pelle; ctx.beginPath(); ctx.ellipse(-0.02, -0.05, 0.12, 0.11, 0, Math.PI, Math.PI * 2); ctx.fill(); }
    // pelle cotta (Brunetto): macchie scure
    if (o.bruciato) { ctx.fillStyle = 'rgba(30,10,4,.28)'; for (const [a, b, rx, ry, r] of [[0.06, -0.07, 0.022, 0.012, 0.4], [-0.07, -0.09, 0.03, 0.014, -0.3], [0.07, 0.06, 0.016, 0.01, 0.8], [-0.04, 0.02, 0.02, 0.011, 0.1]]) { ctx.beginPath(); ctx.ellipse(a, b, rx, ry, r, 0, 7); ctx.fill(); } ctx.strokeStyle = 'rgba(255,120,40,.25)'; ctx.lineWidth = 0.008; ctx.beginPath(); ctx.moveTo(-0.08, -0.12); ctx.lineTo(-0.02, -0.1); ctx.stroke(); }
    // fango sul viso (Ciacco)
    if (o.fango) { ctx.fillStyle = 'rgba(50,36,20,.6)'; ctx.beginPath(); ctx.ellipse(0.04, 0.08, 0.07, 0.04, 0.3, 0, 7); ctx.fill(); }
    // guancia
    ctx.fillStyle = 'rgba(120,60,40,.3)'; ctx.beginPath(); ctx.ellipse(0.03, 0.05, 0.03, 0.04, 0, 0, 7); ctx.fill();
    // occhio
    if (o.occhi === 'fuoco') {
      // «'ntorno a li occhi avea di fiamme rote»
      const f = 0.8 + Math.sin(t * 9) * 0.2;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = `rgba(255,${90 + f * 60 | 0},20,${f})`; ctx.lineWidth = 0.02; ctx.beginPath(); ctx.arc(0.075, -0.015, 0.028, 0, 7); ctx.stroke();
      ctx.fillStyle = 'rgba(255,220,120,.95)'; ctx.beginPath(); ctx.arc(0.075, -0.015, 0.012, 0, 7); ctx.fill();
      ctx.restore();
    } else if (o.cieco) {
      ctx.strokeStyle = '#3a2418'; ctx.lineWidth = 0.012; ctx.beginPath(); ctx.moveTo(0.06, -0.012); ctx.quadraticCurveTo(0.075, -0.004, 0.09, -0.012); ctx.stroke();
    } else {
      ctx.fillStyle = o.iride || '#2a1408'; ctx.beginPath(); ctx.ellipse(0.075, -0.015, 0.014, 0.01, 0, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = o.ciglia || '#4a2a18'; ctx.lineWidth = 0.014; ctx.beginPath(); ctx.moveTo(0.05, -0.045); ctx.lineTo(0.105, o.corrucciato ? -0.03 : -0.04); ctx.stroke();
    if (o.labbra) { ctx.fillStyle = o.labbra; ctx.beginPath(); ctx.ellipse(0.11, 0.085, 0.018, 0.009, 0, 0, 7); ctx.fill(); }
    // barba
    if (o.barba) {
      ctx.fillStyle = o.barba;
      if (o.barbaLunga) { ctx.beginPath(); ctx.moveTo(0.11, 0.06); ctx.quadraticCurveTo(0.13, 0.24, 0.03, 0.3); ctx.quadraticCurveTo(-0.04, 0.22, -0.02, 0.06); ctx.quadraticCurveTo(0.04, 0.1, 0.11, 0.06); ctx.fill(); }
      else { ctx.beginPath(); ctx.moveTo(0.11, 0.06); ctx.quadraticCurveTo(0.12, 0.15, 0.05, 0.16); ctx.quadraticCurveTo(-0.02, 0.14, -0.02, 0.06); ctx.quadraticCurveTo(0.04, 0.09, 0.11, 0.06); ctx.fill(); }
    }
    // corona d'alloro
    if (o.alloro) for (let i = 0; i < 6; i++) {
      const k = i / 5, cx = -0.13 + k * 0.22, cy = -0.12 - Math.sin(k * Math.PI) * 0.04;
      ctx.fillStyle = i % 2 ? '#5a8a3a' : '#9ac860';
      ctx.beginPath(); ctx.ellipse(cx, cy, 0.04, 0.016, (k - 0.5) * 1.2 + (i % 2 ? 0.5 : -0.4), 0, 7); ctx.fill();
    }
  };
}

/* una tavolozza per lo scheletro di figura.js */
const pal = (tunica, tunicaS, tunicaL, pelle, pelleS, x = {}) => ({
  tunica, tunicaS, tunicaL, calze: tunicaS, calzeS: '#1a1210', scarpe: '#2a1a10', pelle, pelleS,
  cuffia: '#ddd', alloro: '#5a8a3a', alloroL: '#9ac860', cintura: '#2a1a10', oro: '#c8a050', ...x
});

/* ---------- i modelli ---------- */
export const PERSONAGGI = {
  Caronte: {
    C: pal('#3a3430', '#1e1a18', '#5a524a', '#b8a898', '#887868', { lunga: true, cintura: '#14100c', testa: testaDi({ pelle: '#b8a898', pelleS: '#887868', capelli: '#dcd8d0', lunghi: true, barba: '#e4e0d8', barbaLunga: true, occhi: 'fuoco', ciglia: '#e4e0d8', corrucciato: true }) }),
    scala: 1.12, barca: true, remo: true, raggio: 3.4, alone: '255,110,40', timbro: 78, titolo: 'Il nocchiero dell’Acheronte'
  },
  Omero: {
    C: pal('#8a8478', '#5a564e', '#b4ae9e', '#d8c0a0', '#a89070', { lunga: true, cintura: '#8a7a5a', testa: testaDi({ pelle: '#d8c0a0', pelleS: '#a89070', capelli: '#ece8e0', barba: '#ece8e0', barbaLunga: true, cieco: true, alloro: true, ciglia: '#ece8e0' }) }),
    spada: true, alone: '255,230,180', timbro: 135, titolo: 'Poeta sovrano'
  },
  Francesca: {
    C: pal('#8a2a4a', '#501428', '#c85a7a', '#f2d4c4', '#c8a090', { lunga: true, cintura: '#d8a850', oro: '#f0c060', testa: testaDi({ pelle: '#f2d4c4', pelleS: '#c8a090', capelli: '#7a2a18', lunghi: true, vento: 0.06, dolce: true, ciglia: '#5a2010', labbra: '#b84a58', iride: '#3a1a10' }) }),
    vola: true, alfa: 0.88, compagno: 'Paolo', alone: '255,120,170', timbro: 300, titolo: 'Da Rimini'
  },
  Paolo: {
    C: pal('#2a4a6a', '#142438', '#5a7a9a', '#e4c4ac', '#b09078', { testa: testaDi({ pelle: '#e4c4ac', pelleS: '#b09078', capelli: '#3a2010', ciglia: '#2a1408' }) }),
    vola: true, alfa: 0.7, timbro: 190
  },
  Ciacco: {
    C: pal('#4a4030', '#2a2418', '#6a5a40', '#c8a888', '#987858', { testa: testaDi({ pelle: '#c8a888', pelleS: '#987858', capelli: '#3a3020', barba: '#3a3020', fango: true, ciglia: '#2a2014' }) }),
    posa: 'giace', fango: true, volto: 1.3, timbro: 118, titolo: 'Il goloso fiorentino'
  },
  Flegiàs: {
    C: pal('#4a1a10', '#260a06', '#7a3020', '#a87858', '#785038', { lunga: true, testa: testaDi({ cappuccio: '#4a1a10', cappuccioS: '#260a06', pelle: '#a87858', pelleS: '#785038', barba: '#2a1a10', occhi: 'fuoco', corrucciato: true }) }),
    scala: 1.1, barca: true, remo: true, raggio: 3.4, alone: '255,90,40', timbro: 88, titolo: 'Il nocchiero dello Stige'
  },
  'Messo celeste': {
    C: pal('#ece6d8', '#aaa294', '#fffcf2', '#f4e4d4', '#c8b4a0', { lunga: true, oro: '#f0d070', cintura: '#d8b050', calze: '#d8d0c0', calzeS: '#b0a898', scarpe: '#d8c8a0', testa: testaDi({ pelle: '#f4e4d4', pelleS: '#c8b4a0', capelli: '#f0d890', aureola: true, dolce: true, ciglia: '#c8a860', iride: '#3a5a8a' }) }),
    vola: true, luce: true, verga: true, alone: '255,240,200', timbro: 255, titolo: 'Da ciel messo'
  },
  Farinata: {
    C: pal('#6a1a14', '#3a0c08', '#9a3a2a', '#d8b090', '#a88060', { testa: testaDi({ cappuccio: '#6a1a14', cappuccioS: '#3a0c08', pelle: '#d8b090', pelleS: '#a88060', ciglia: '#3a2010', corrucciato: true }) }),
    tomba: true, raggio: 3, posa: 'fiero', alone: '255,120,50', timbro: 128, titolo: 'Degli Uberti'
  },
  'Pier delle Vigne': { albero: true, timbro: 105, volto: 1.45, zoom: 1.9, titolo: 'Il pruno che sanguina' },
  Brunetto: {
    C: pal('#5a4a3a', '#2e241a', '#7a6a52', '#7a4a30', '#4a2a18', { testa: testaDi({ pelle: '#7a4a30', pelleS: '#4a2a18', calvo: true, bruciato: true, ciglia: '#1a0a04' }) }),
    fuoco: true, timbro: 150, titolo: 'Ser Brunetto Latini'
  },
  Ulisse: { fiamma: true, raggio: 3, timbro: 112, volto: 1.5, zoom: 2.3, titolo: 'Nella fiamma cornuta' },
  Ugolino: {
    C: pal('#5a6a7a', '#2a3440', '#8a9aaa', '#c8b8b0', '#988880', { testa: testaDi({ pelle: '#c8b8b0', pelleS: '#988880', capelli: '#6a6058', barba: '#6a6058', ciglia: '#4a4038', corrucciato: true }) }),
    ghiaccio: true, posa: 'rode', timbro: 100, volto: 1.5, titolo: 'Il conte'
  }
};

/* ---------- pose ---------- */
function posa(n, t) {
  const D = n.def, p = { ...POSE.fermo };
  const r = Math.sin(t * 1.5 + n.x);
  p.tor += r * 1.2; p.tes += Math.sin(t * 0.9 + n.x) * 2;
  const g = n.parla ? Math.sin(t * 5.5) * 0.5 + 0.5 : 0;
  if (D.vola) { Object.assign(p, { cA: 18, gA: 14, cP: 34, gP: 30, terra: 0 }); p.bA = 40 + g * 18; p.aA = 85 + g * 20; }
  if (D.posa === 'giace') {
    // «elli a seder si levò»: steso nel fango, si tira su per parlare
    Object.assign(p, POSE.inginocchiato);
    const su = n.parla || n.parlato ? 1 : 0;
    p.tor = 52 - su * 42 + r * 2; p.tes = 18 - su * 22; p.bA = 60 - su * 30; p.aA = 30 + g * 40;
  } else if (D.posa === 'fiero') {
    // «com'avesse l'inferno a gran dispitto»
    p.tor = -7 + r; p.tes = -9; p.bP = -24; p.aP = 40; p.bA = 22 + g * 30; p.aA = 60 + g * 40;
  } else if (D.posa === 'rode') {
    // chino sul capo di Ruggieri; si solleva quando parla
    const su = n.parla || n.ritratto ? 1 : 0;
    p.tor = 40 - su * 34 + r * 2; p.tes = 34 - su * 36; p.bA = 70 - su * 40; p.aA = 100; p.bP = 60; p.aP = 100;
  } else if (!D.vola) {
    p.bA = 8 + g * 34; p.aA = 18 + g * 70;
  }
  if (D.remo) { p.bP = 28; p.aP = 160; }
  if (D.verga) { p.bA = 62 + g * 8; p.aA = 100; }
  if (D.spada) { p.bA = 18; p.aA = 64; p.sp = 150; }
  return p;
}

/* ---------- disegno ---------- */
export function disegnaPersonaggio(ctx, n, t, opz = {}) {
  const D = n.def; if (!D) return;
  const x = n.x, y = n.y, d = n.dir || 1;
  if (D.albero) return albero(ctx, x, y, t, n);
  if (D.fiamma) return fiamma(ctx, x, y, t, n);
  const sc = D.scala || 1;
  const bob = D.barca ? Math.sin(t * 1.4 + x) * 0.035 : 0;
  const fy = D.vola ? y - 0.38 - (n.ritratto ? 0 : Math.sin(t * 1.3 + x) * 0.12) : y + bob;
  // alone e fuoco alle spalle
  if (D.alone) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const a = D.luce ? 0.42 : 0.2;
    const g = ctx.createRadialGradient(x, fy - 1.1 * sc, 0, x, fy - 1.1 * sc, (D.luce ? 2.4 : 1.6) * sc);
    g.addColorStop(0, `rgba(${D.alone},${a})`); g.addColorStop(1, `rgba(${D.alone},0)`);
    ctx.fillStyle = g; ctx.fillRect(x - 2.5 * sc, fy - 3.6 * sc, 5 * sc, 5 * sc);
    if (D.luce && !n.ritratto) { ctx.strokeStyle = 'rgba(255,245,210,.16)'; ctx.lineWidth = 0.05; for (let i = 0; i < 10; i++) { const a2 = i / 10 * Math.PI * 2 + t * 0.2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a2) * 0.5, fy - 1.1 + Math.sin(a2) * 0.5); ctx.lineTo(x + Math.cos(a2) * 2.1, fy - 1.1 + Math.sin(a2) * 2.1); ctx.stroke(); } }
    ctx.restore();
  }
  if (D.fuoco && !n.ritratto) pioggiaDiFuoco(ctx, x, y, t);
  if (D.tomba) tomba(ctx, x, y, t, d, false);
  // Paolo dietro a Francesca: «questi, che mai da me non fia diviso»
  if (D.compagno && !n.ritratto) {
    const C2 = PERSONAGGI[D.compagno];
    const p2 = posa({ def: C2, x: x + 3, parla: false }, t); p2.tes += 14;   // a capo chino, piange
    disegnaDante(ctx, x - 0.55 * d, fy + 0.12 + Math.sin(t * 1.3 + x + 0.8) * 0.05, p2, { dir: d, C: C2.C, senzaSpada: true, alfa: C2.alfa, noOmbra: true, flusso: { x: -0.1 * d, y: -0.06 } });
  }
  const p = posa(n, t);
  ctx.save();
  if (sc !== 1) { ctx.translate(x, fy); ctx.scale(sc, sc); ctx.translate(-x, -fy); }
  const j = giunti(p);
  const mano = m => [x + m[0] * d, fy + m[1]];
  // il remo, tenuto con la mano lontana (dietro la figura)
  if (D.remo) {
    const h = mano(j.manoP), dx = 0.18 * d;
    ctx.strokeStyle = '#4a2c18'; ctx.lineWidth = 0.07; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(h[0] + dx * 0.4, h[1] - 0.55); ctx.lineTo(h[0] - dx * 1.6, h[1] + 1.05); ctx.stroke();
    ctx.fillStyle = '#5a3820'; ctx.save(); ctx.translate(h[0] - dx * 1.6, h[1] + 1.05); ctx.rotate(Math.atan2(-dx * 2, 2.05) * -1); ctx.beginPath(); ctx.ellipse(0, 0, 0.09, 0.3, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  disegnaDante(ctx, x, fy, p, { dir: d, C: D.C, senzaSpada: true, alfa: D.alfa, noOmbra: D.vola || D.barca || D.ghiaccio || D.tomba, flusso: D.vola ? { x: -0.14 * d + Math.sin(t * 2) * 0.04, y: -0.08 } : null });
  // la verghetta del Messo: «con una verghetta l'aperse»
  if (D.verga) {
    const h = mano(j.manoA);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = '#f8e8b0'; ctx.lineWidth = 0.035; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(h[0] + 0.62 * d, h[1] - 0.22); ctx.stroke();
    const g = ctx.createRadialGradient(h[0] + 0.62 * d, h[1] - 0.22, 0, h[0] + 0.62 * d, h[1] - 0.22, 0.3);
    g.addColorStop(0, 'rgba(255,250,220,.95)'); g.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h[0] + 0.62 * d, h[1] - 0.22, 0.3, 0, 7); ctx.fill();
    ctx.restore();
  }
  ctx.restore();
  // davanti alla figura
  if (D.barca) barca(ctx, x, y + bob, d);
  if (D.tomba) tomba(ctx, x, y, t, d, true);
  if (D.fango) { ctx.fillStyle = '#2e2216'; ctx.beginPath(); ctx.ellipse(x, y - 0.04, 0.95, 0.2, 0, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(120,96,60,.35)'; ctx.beginPath(); ctx.ellipse(x - 0.2, y - 0.1, 0.5, 0.06, 0, 0, 7); ctx.fill(); }
  if (D.ghiaccio) ghiaccio(ctx, x, y, t, d, n);
}

/* la barca di Caronte e di Flegiàs */
function barca(ctx, x, y, d) {
  ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
  ctx.fillStyle = '#2e1c10';
  ctx.beginPath(); ctx.moveTo(-1.4, -0.48); ctx.lineTo(1.2, -0.48); ctx.quadraticCurveTo(1.55, -0.5, 1.65, -0.92);
  ctx.quadraticCurveTo(1.5, -0.1, 0.9, 0.1); ctx.lineTo(-1.1, 0.1); ctx.quadraticCurveTo(-1.45, -0.1, -1.4, -0.48); ctx.fill();
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(-1.38, -0.46); ctx.lineTo(1.2, -0.46); ctx.quadraticCurveTo(1.55, -0.48, 1.64, -0.9); ctx.stroke();
  ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = 0.02;
  for (const k of [-0.28, -0.1]) { ctx.beginPath(); ctx.moveTo(-1.3, k); ctx.lineTo(1.2, k); ctx.stroke(); }
  ctx.fillStyle = '#8a6a3a'; for (const k of [-0.9, -0.1, 0.7]) { ctx.beginPath(); ctx.arc(k, -0.38, 0.025, 0, 7); ctx.fill(); }
  ctx.restore();
}

/* l'arca infuocata di Farinata: il coperchio sollevato dietro, la pietra e le fiamme davanti */
function tomba(ctx, x, y, t, d, davanti) {
  ctx.save(); ctx.translate(x, y);
  if (!davanti) {
    ctx.save(); ctx.translate(-0.55 * d, -1.0); ctx.rotate(-0.95 * d);
    ctx.fillStyle = '#4a3e38'; ctx.fillRect(-0.75, -0.08, 1.5, 0.16); ctx.restore();
    // bagliore dall'arca
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(0, -1, 0, 0, -1, 1.4); g.addColorStop(0, 'rgba(255,120,30,.35)'); g.addColorStop(1, 'rgba(255,80,20,0)');
    ctx.fillStyle = g; ctx.fillRect(-1.5, -2.4, 3, 2.6);
    ctx.restore(); return;
  }
  const gr = ctx.createLinearGradient(0, -0.98, 0, 0); gr.addColorStop(0, '#6a5a52'); gr.addColorStop(1, '#2e2420');
  ctx.fillStyle = gr; ctx.fillRect(-0.78, -0.98, 1.56, 0.98);
  ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 0.03; ctx.strokeRect(-0.7, -0.88, 1.4, 0.8);
  ctx.fillStyle = 'rgba(255,140,60,.25)'; ctx.fillRect(-0.78, -0.98, 1.56, 0.04);
  // fiamme sul bordo
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 7; i++) {
    const fx = -0.7 + i * 0.233, h = 0.28 + Math.sin(t * 7 + i * 1.7) * 0.1 + (i % 2) * 0.08;
    const g = ctx.createLinearGradient(0, -0.98, 0, -0.98 - h); g.addColorStop(0, 'rgba(255,200,80,.85)'); g.addColorStop(1, 'rgba(255,60,10,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(fx - 0.09, -0.96); ctx.quadraticCurveTo(fx + Math.sin(t * 5 + i) * 0.05, -0.98 - h * 0.6, fx + Math.sin(t * 6 + i) * 0.06, -0.98 - h); ctx.quadraticCurveTo(fx + 0.02, -0.98 - h * 0.4, fx + 0.09, -0.96); ctx.fill();
  }
  ctx.restore();
}

/* Cocito: il ghiaccio fino al petto, e il capo di Ruggieri */
function ghiaccio(ctx, x, y, t, d, n) {
  ctx.save(); ctx.translate(x, y);
  // il capo di Ruggieri che spunta dal ghiaccio, sotto la bocca di Ugolino
  const rx = 0.36 * d, ry = -1.14;
  ctx.fillStyle = '#a89890'; ctx.beginPath(); ctx.arc(rx, ry, 0.135, 0, 7); ctx.fill();
  ctx.fillStyle = '#d8ccc4'; ctx.beginPath(); ctx.arc(rx - 0.02 * d, ry - 0.07, 0.06, 0, 7); ctx.fill();        // la tonsura
  ctx.fillStyle = '#5a1a14'; ctx.beginPath(); ctx.arc(rx - 0.07 * d, ry - 0.04, 0.045, 0, 7); ctx.fill();      // «là 've 'l cervel s'aggiugne con la nuca»
  // il lastrone
  const g = ctx.createLinearGradient(0, -1.12, 0, 0.05); g.addColorStop(0, 'rgba(210,235,255,.82)'); g.addColorStop(1, 'rgba(110,150,200,.92)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-0.9, 0.05); ctx.lineTo(-0.84, -1.0); ctx.lineTo(-0.4, -1.1); ctx.lineTo(0.15, -1.04); ctx.lineTo(0.62, -1.12); ctx.lineTo(0.92, -0.98); ctx.lineTo(0.95, 0.05); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = 0.025; ctx.beginPath(); ctx.moveTo(-0.84, -1.0); ctx.lineTo(-0.4, -1.1); ctx.lineTo(0.15, -1.04); ctx.lineTo(0.62, -1.12); ctx.lineTo(0.92, -0.98); ctx.stroke();
  ctx.strokeStyle = 'rgba(60,100,150,.5)'; ctx.lineWidth = 0.015;
  ctx.beginPath(); ctx.moveTo(-0.5, -0.9); ctx.lineTo(-0.3, -0.5); ctx.lineTo(-0.42, -0.2); ctx.moveTo(0.4, -0.95); ctx.lineTo(0.3, -0.6); ctx.lineTo(0.5, -0.3); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.ellipse(-0.55, -0.7, 0.06, 0.22, 0.2, 0, 7); ctx.fill();
  ctx.restore();
}

/* il sabbione: falde di fuoco che cadono intorno a Brunetto */
function pioggiaDiFuoco(ctx, x, y, t) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 9; k++) {
    const f = (t * 0.55 + k * 0.137) % 1, fx = x + (((k * 0.371) % 1) - 0.5) * 2.6 + Math.sin(t + k) * 0.1, fy = y - 3.4 + f * 3.4;
    ctx.fillStyle = `rgba(255,${120 + k * 10},40,${0.8 * (1 - f * 0.6)})`;
    ctx.beginPath(); ctx.ellipse(fx, fy, 0.05, 0.11, 0.2, 0, 7); ctx.fill();
  }
  ctx.restore();
}

/* Pier delle Vigne: un pruno nodoso, foglie scure, un volto nella corteccia */
function albero(ctx, x, y, t, n) {
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  const sw = Math.sin(t * 0.8 + x) * 0.03;
  // tronco
  ctx.fillStyle = '#2a1a12';
  ctx.beginPath(); ctx.moveTo(-0.38, 0); ctx.quadraticCurveTo(-0.2, -0.8, -0.26, -1.5); ctx.quadraticCurveTo(-0.3, -2.1, -0.1 + sw, -2.5); ctx.lineTo(0.12 + sw, -2.45); ctx.quadraticCurveTo(0.24, -1.9, 0.2, -1.4); ctx.quadraticCurveTo(0.18, -0.6, 0.4, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(90,60,40,.45)'; ctx.lineWidth = 0.025;
  ctx.beginPath(); ctx.moveTo(-0.1, -0.1); ctx.quadraticCurveTo(-0.05, -0.8, -0.12, -1.3); ctx.moveTo(0.15, -0.2); ctx.quadraticCurveTo(0.08, -0.9, 0.1, -1.6); ctx.stroke();
  // rami contorti con le spine: «non rami schietti, ma nodosi e 'nvolti»
  const ramo = (x0, y0, x1, y1, cx, cy) => {
    ctx.strokeStyle = '#2a1a12'; ctx.lineWidth = 0.07; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(cx, cy, x1, y1); ctx.stroke();
    ctx.lineWidth = 0.018; for (let k = 0.2; k < 1; k += 0.2) { const px = (1 - k) * (1 - k) * x0 + 2 * (1 - k) * k * cx + k * k * x1, py = (1 - k) * (1 - k) * y0 + 2 * (1 - k) * k * cy + k * k * y1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 0.08, py - 0.1); ctx.stroke(); }
  };
  ramo(-0.2, -1.6, -1.1, -2.2 + sw, -0.8, -1.5);
  ramo(0.1, -1.8, 0.95, -2.5 + sw, 0.7, -1.7);
  ramo(-0.05, -2.3, -0.6, -3.0 + sw, -0.4, -2.5);
  ramo(0.08, -2.4, 0.5, -3.1 + sw, 0.35, -2.7);
  // foglie scure
  ctx.fillStyle = '#1e2a16';
  for (const [a, b] of [[-1.0, -2.25], [-0.7, -1.95], [0.85, -2.45], [0.6, -2.1], [-0.55, -2.9], [0.45, -3.0], [0.0, -2.75]]) { ctx.beginPath(); ctx.ellipse(a + sw, b, 0.2, 0.1, 0.4, 0, 7); ctx.fill(); }
  // il volto nella corteccia
  ctx.fillStyle = '#0e0604';
  ctx.beginPath(); ctx.ellipse(-0.1, -1.55, 0.05, 0.03, 0.2, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.08, -1.53, 0.05, 0.03, -0.2, 0, 7); ctx.fill();
  const bocca = n.parla ? 0.04 + Math.abs(Math.sin(t * 9)) * 0.05 : 0.02;
  ctx.beginPath(); ctx.ellipse(-0.01, -1.36, 0.07, bocca, 0, 0, 7); ctx.fill();
  // il ramicello spezzato: «uscia insieme parole e sangue»
  if (n.parla || n.parlato) {
    ctx.strokeStyle = '#3a2216'; ctx.lineWidth = 0.05; ctx.beginPath(); ctx.moveTo(0.18, -1.2); ctx.lineTo(0.36, -1.28); ctx.stroke();
    ctx.fillStyle = '#9a0a10'; ctx.beginPath(); ctx.arc(0.37, -1.27, 0.035, 0, 7); ctx.fill();
    for (let k = 0; k < 3; k++) { const f = (t * 0.7 + k / 3) % 1; ctx.beginPath(); ctx.ellipse(0.37, -1.24 + f * 1.2, 0.022, 0.035, 0, 0, 7); ctx.fillStyle = `rgba(150,8,14,${1 - f})`; ctx.fill(); }
  }
  ctx.restore();
}

/* Ulisse e Diomede: la fiamma cornuta, che parla muovendo la punta */
function fiamma(ctx, x, y, t, n) {
  ctx.save(); ctx.translate(x, y); ctx.globalCompositeOperation = 'lighter';
  const parla = n.parla ? 1 : 0;
  const lingua = (ox, h, w, fase) => {
    const sw = Math.sin(t * (3 + parla * 4) + fase) * (0.12 + parla * 0.14);
    for (const [k, col] of [[1, '255,90,20,.55'], [0.72, '255,170,50,.7'], [0.42, '255,240,190,.85']]) {
      ctx.fillStyle = `rgba(${col})`;
      ctx.beginPath(); ctx.moveTo(ox - w * k, -0.05);
      ctx.bezierCurveTo(ox - w * k * 1.2, -h * 0.4 * k, ox + sw - w * 0.3 * k, -h * 0.75, ox + sw * 1.3, -h * (0.35 + 0.65 * k));
      ctx.bezierCurveTo(ox + sw + w * 0.3 * k, -h * 0.7, ox + w * k * 1.2, -h * 0.4 * k, ox + w * k, -0.05);
      ctx.closePath(); ctx.fill();
    }
  };
  const g = ctx.createRadialGradient(0, -1.1, 0, 0, -1.1, 2.4); g.addColorStop(0, 'rgba(255,120,30,.32)'); g.addColorStop(1, 'rgba(255,80,20,0)');
  ctx.fillStyle = g; ctx.fillRect(-2.4, -3.6, 4.8, 3.8);
  lingua(-0.22, 2.05, 0.4, 0);          // Diomede, la punta minore
  lingua(0.18, 2.6, 0.48, 1.7);         // Ulisse: «lo maggior corno de la fiamma antica»
  ctx.globalCompositeOperation = 'source-over';
  // due ombre di volto nel fuoco
  ctx.fillStyle = 'rgba(90,20,0,.45)';
  ctx.beginPath(); ctx.ellipse(0.12, -1.42, 0.05, 0.03, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(0.3, -1.4, 0.05, 0.03, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0.22, -1.2, 0.06, 0.02 + parla * Math.abs(Math.sin(t * 8)) * 0.04, 0, 0, 7); ctx.fill();
  ctx.restore();
}

/* il fumetto sopra chi aspetta di parlare */
export function disegnaRichiamo(ctx, n, t) {
  const D = n.def, alto = D.albero ? 3.3 : D.fiamma ? 3.0 : (D.vola ? 2.45 : 2.05) * (D.scala || 1) + (D.barca ? 0.05 : 0);
  const bx = n.x, by = n.y - alto - 0.35 + Math.sin(t * 3) * 0.06;
  ctx.save();
  ctx.fillStyle = 'rgba(20,8,4,.85)'; ctx.strokeStyle = 'rgba(255,200,120,.9)'; ctx.lineWidth = 0.035;
  ctx.beginPath(); ctx.ellipse(bx, by, 0.36, 0.22, 0, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(bx - 0.08, by + 0.18); ctx.lineTo(bx - 0.02, by + 0.36); ctx.lineTo(bx + 0.1, by + 0.18); ctx.fill();
  ctx.fillStyle = '#ffd890';
  for (let i = 0; i < 3; i++) { const a = 0.5 + 0.5 * Math.sin(t * 5 - i * 0.9); ctx.globalAlpha = 0.4 + a * 0.6; ctx.beginPath(); ctx.arc(bx - 0.14 + i * 0.14, by, 0.04, 0, 7); ctx.fill(); }
  ctx.restore();
}

/* il ritratto nella box dei dialoghi; false se il nome non è un personaggio */
export function ritrattoPersonaggio(c, nome, W, t) {
  const D = PERSONAGGI[nome]; if (!D) return false;
  const sc = D.scala || 1, zoom = D.zoom || 0.95 * sc, volto = D.volto || (D.vola ? 2.0 : 1.62 * sc);
  const k = W / zoom;
  c.setTransform(k, 0, 0, k, W * 0.5, W * 0.56 + volto * k);
  disegnaPersonaggio(c, { x: 0, y: 0, dir: 1, def: D, ritratto: true, parla: false, parlato: true }, t, {});
  return true;
}

/* dove sta: davanti alla lapide indicata, sul suo stesso pavimento */
export function postoPersonaggio(liv, d) {
  const l = liv.lapidi[d.lapide]; if (!l) return null;
  const libero = (cx, cy) => !liv.solido(cx, cy) && !liv.solido(cx, cy - 1) && !liv.solido(cx, cy - 2) && liv.solido(cx, cy + 1) && liv.tile(cx, cy + 1) !== '^';
  for (const dx of d.dx != null ? [d.dx] : [-3, -4, -2, -5, -6, 3, 4]) {
    const cx = l.cx + dx;
    if (libero(cx, l.cy)) return { x: cx + 0.5, y: l.cy + 1, lapide: l };
  }
  return null;
}
