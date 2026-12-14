/* ============================================================
   speciali.js — le lapidi speciali, al posto dell'enigma:
   - chiave     una serratura di ferro nero: la chiave la porta un
                demone qui vicino (ha la chiave che brilla sulla
                testa). Abbattuto, la lascia cadere; Dante la prende
                e apre la lapide.
   - coppia     due mani di pietra: una sulla lapide, l'altra è un
                pulsante a terra poco prima. Virgilio tiene il pulsante
                (tasto G «aspetta qui»), Dante preme la lapide.
   - guardiani  sigillo di sangue: lo tengono chiuso i demoni segnati
                con la runa rossa. Abbattuti tutti, il sigillo si spezza.
   Le funzioni "pure" (assegnaSpeciali e le scelte di portatore,
   guardiani e pulsante) le usa anche tools/verifica.mjs.
   Definizioni per zona: storie/inferno/speciali.js.
   ============================================================ */
const NEMICI = 'eEo';                 // chi può portare una chiave o fare la guardia (mai i campioni/guardiani 'C')

function liberoPer(L, cx, cy) { return !L.solido(cx, cy) && !L.solido(cx, cy - 1) && L.tile(cx, cy) !== '^' && L.tile(cx, cy) !== '~' && L.tile(cx, cy) !== '|'; }
function pavimento(L, cx, cy) { return L.solido(cx, cy + 1) && L.tile(cx, cy + 1) !== 'J'; }

/* il demone con la chiave: il più vicino prima della lapide (meglio un demone guardiano 'E') */
export function sceltaPortatore(L, l) {
  const c = L.entita.filter(e => NEMICI.includes(e.tipo) && e.x < l.x - 1 && l.x - e.x < 40 && Math.abs(e.y - l.y) < 12);
  c.sort((a, b) => (a.tipo === 'E' ? -6 : 0) + (l.x - a.x) - ((b.tipo === 'E' ? -6 : 0) + (l.x - b.x)));
  return c[0] || null;
}
/* i guardiani del sigillo di sangue: fino a tre, i più vicini prima della lapide */
export function sceltaGuardiani(L, l) {
  return L.entita.filter(e => NEMICI.includes(e.tipo) && e.x < l.x - 1 && l.x - e.x < 26 && Math.abs(e.y - l.y) < 8)
    .sort((a, b) => (l.x - a.x) - (l.x - b.x)).slice(0, 3);
}
/* il pulsante per Virgilio: un posto a terra poco prima della lapide */
export function postoPulsante(L, l, occupati = []) {
  const cy = l.cy;
  for (const dx of [-5, -6, -4, -7, -8, -9]) {
    const cx = l.cx + dx;
    if (!liberoPer(L, cx, cy) || !pavimento(L, cx, cy)) continue;
    if (L.entita.some(e => Math.abs(e.cx - cx) <= 1 && (e.cy === cy || e.cy === cy + 1) && '!/*vrgqwa'.includes(e.tipo))) continue;   // niente trappole né oggetti sotto
    if (occupati.some(o => Math.abs(o.x - (cx + 0.5)) < 1.5 && Math.abs(o.y - (cy + 1)) < 1)) continue;
    if (L.lapidi.some(o => o !== l && Math.abs(o.x - (cx + 0.5)) < 1.5 && Math.abs(o.y - (cy + 1)) < 1)) continue;
    return { x: cx + 0.5, y: cy + 1, cx, cy };
  }
  return null;
}
/* collega le definizioni { indice: 'chiave' | 'coppia' | 'guardiani' } alle lapidi del livello */
export function assegnaSpeciali(L, defs, occupati = []) {
  for (const [i, tipo] of Object.entries(defs || {})) {
    const l = L.lapidi[+i]; if (!l) continue;
    const s = { tipo };
    if (tipo === 'chiave') s.portatore = sceltaPortatore(L, l);
    else if (tipo === 'guardiani') s.guardiani = sceltaGuardiani(L, l);
    else if (tipo === 'coppia') s.pulsante = postoPulsante(L, l, occupati);
    const ok = tipo === 'chiave' ? !!s.portatore : tipo === 'guardiani' ? s.guardiani.length >= 2 : tipo === 'coppia' ? !!s.pulsante : false;
    if (ok) l.speciale = s; else l.specialeMancato = tipo;      // il verificatore lo segnala
  }
}

/* ---------------- nel gioco ---------------- */
export function chiaveId(l) { return 'K' + l.id; }

export function initSpeciali(M, defs) {
  const L = M.liv;
  assegnaSpeciali(L, defs, (M.personaggi || []).map(n => ({ x: n.x, y: n.y })));
  for (const l of L.lapidi) {
    const s = l.speciale; if (!s) continue;
    if (s.tipo === 'chiave') {
      const n = M.nemici.find(q => q.id === s.portatore.id);
      if (n) n.chiave = l;
      else if (!M.presi.has(chiaveId(l)) && !l.risolta) lasciaChiave(M, l, l.x - 1.5, l.y);   // abbattuto in una partita salvata: la chiave aspetta davanti alla lapide
    } else if (s.tipo === 'guardiani') {
      s.vivi = new Set();
      for (const e of s.guardiani) { const n = M.nemici.find(q => q.id === e.id); if (n) { n.guardiano = l; s.vivi.add(n); } }
      s.spezzato = !s.vivi.size;
    } else if (s.tipo === 'coppia') {
      M.pedane.push({ x: s.pulsante.x, y: s.pulsante.y, cx: s.pulsante.cx, cy: s.pulsante.cy, premuta: false, k: 0, chi: null, grata: null, lapide: l });
    }
  }
}
function lasciaChiave(M, l, x, y) {
  // la chiave cade a terra (mai in un pozzo: se sotto non c'è pavimento sicuro, torna dove stava il demone)
  const L = M.liv; let cx = Math.floor(x), cy = Math.floor(y - 0.5), ok = false;
  for (let k = 0; k < 6; k++, cy++) { if (L.solido(cx, cy + 1)) { ok = L.tile(cx, cy) !== '^' && L.tile(cx, cy) !== '~'; break; } if (L.tile(cx, cy) === '^' || L.tile(cx, cy) === '~') break; }
  // se cade nel vuoto (un demone in volo sopra un burrone), ricompare davanti alla lapide
  const px = ok ? cx + 0.5 : l.x - 1.5, py = ok ? cy + 1 : l.y;
  M.oggetti.push({ tipo: 'chiave', id: chiaveId(l), x: px, y: py, l });
  M.luci.push({ x: px, y: py - 0.4, r: 2, col: '255,200,90', f: t => M.presi.has(chiaveId(l)) ? 0 : 0.6 + Math.sin(t * 4) * 0.15 });
}
export function passoSpeciali(M) {
  for (const n of M.nemici) {
    if (!n.morto) continue;
    if (n.chiave && !n.chiaveCaduta) { n.chiaveCaduta = true; lasciaChiave(M, n.chiave, n.x, n.y); M.cb.speciale && M.cb.speciale('chiaveCaduta', n.chiave); }
    if (n.guardiano && !n.guardianoContato) {
      n.guardianoContato = true; const s = n.guardiano.speciale; s.vivi.delete(n);
      if (!s.vivi.size && !s.spezzato) { s.spezzato = true; M.cb.speciale && M.cb.speciale('sigilloSpezzato', n.guardiano); }
      else M.cb.speciale && M.cb.speciale('guardiano', n.guardiano, s.vivi.size);
    }
  }
}
/* la lapide speciale si apre? { ok, msg } */
export function provaSpeciale(M, l) {
  const s = l.speciale; if (!s) return null;
  if (s.tipo === 'chiave') return M.presi.has(chiaveId(l)) ? { ok: true, msg: 'La chiave gira nella serratura.' } : { ok: false, msg: 'Una serratura di ferro nero. La chiave la porta un demone qui vicino: ha la chiave che brilla sulla testa.' };
  if (s.tipo === 'guardiani') return s.spezzato ? { ok: true, msg: 'Il sigillo di sangue è spezzato.' } : { ok: false, msg: `Un sigillo di sangue. Lo tengono chiuso ${s.vivi.size === 1 ? 'un demone' : s.vivi.size + ' demoni'} segnati con la runa rossa: abbattili.` };
  if (s.tipo === 'coppia') {
    const p = M.pedane.find(q => q.lapide === l);
    return p && p.premuta && p.chi === 'virgilio' ? { ok: true, msg: 'Due mani premono insieme: la pietra cede.' } : { ok: false, msg: 'Due mani di pietra: una la premi tu, qui; l’altra è il pulsante a terra poco prima. Servono insieme: lascia Virgilio sul pulsante (G).' };
  }
  return null;
}

/* ---------------- disegno ---------------- */
function chiaveIcona(ctx, x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a;
  ctx.strokeStyle = '#ffd070'; ctx.fillStyle = '#ffd070'; ctx.lineWidth = 0.09; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(-0.22, 0, 0.16, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-0.06, 0); ctx.lineTo(0.38, 0); ctx.moveTo(0.26, 0); ctx.lineTo(0.26, 0.13); ctx.moveTo(0.36, 0); ctx.lineTo(0.36, 0.11); ctx.stroke();
  ctx.restore();
}
function bagliore(ctx, x, y, r, col, a) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`);
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore();
}
export function disegnaSpeciali(ctx, M, t, vista) {
  const dentro = x => x > vista.x0 - 3 && x < vista.x1 + 3;
  // chi porta la chiave e chi fa la guardia
  for (const n of M.nemici) {
    if (n.morto || !dentro(n.x)) continue;
    const sc = (n.def.stile && n.def.stile.scala) || 1, top = n.y - 2.3 * sc - (n.def.vola ? -0.6 : 0);
    if (n.chiave) { bagliore(ctx, n.x, top, 0.8, '255,200,90', 0.45); chiaveIcona(ctx, n.x, top + Math.sin(t * 3) * 0.06, 1.1); }
    if (n.guardiano && !n.guardiano.risolta) {
      bagliore(ctx, n.x, top, 0.7, '255,40,30', 0.4);
      ctx.save(); ctx.translate(n.x, top + Math.sin(t * 3 + n.x) * 0.05); ctx.fillStyle = '#ff3a2a';
      ctx.beginPath(); ctx.moveTo(0, -0.2); ctx.lineTo(0.13, 0); ctx.lineTo(0, 0.2); ctx.lineTo(-0.13, 0); ctx.closePath(); ctx.fill(); ctx.restore();
    }
  }
  // le chiavi a terra
  for (const o of M.oggetti) if (o.tipo === 'chiave' && dentro(o.x)) { bagliore(ctx, o.x, o.y - 0.35, 0.9, '255,200,90', 0.5); chiaveIcona(ctx, o.x, o.y - 0.3 + Math.sin(t * 2.5) * 0.05, 1.2); }
  // il segno sulla lapide
  for (const l of M.liv.lapidi) {
    const s = l.speciale; if (!s || l.risolta || !dentro(l.x)) continue;
    const x = l.x, y = l.y - 0.62;
    ctx.save();
    if (s.tipo === 'chiave') {
      ctx.fillStyle = M.presi.has(chiaveId(l)) ? '#ffd070' : '#1a0e08';
      ctx.beginPath(); ctx.arc(x, y - 0.08, 0.1, 0, 7); ctx.fill(); ctx.fillRect(x - 0.04, y - 0.05, 0.08, 0.2);
      if (M.presi.has(chiaveId(l))) bagliore(ctx, x, y, 0.6, '255,200,90', 0.4);
    } else if (s.tipo === 'guardiani') {
      ctx.fillStyle = s.spezzato ? 'rgba(120,40,30,.5)' : `rgba(255,${40 + Math.sin(t * 4) * 30 | 0},30,.95)`;
      ctx.beginPath(); ctx.moveTo(x, y - 0.24); ctx.quadraticCurveTo(x + 0.16, y + 0.02, x, y + 0.12); ctx.quadraticCurveTo(x - 0.16, y + 0.02, x, y - 0.24); ctx.fill();
      if (!s.spezzato) { ctx.fillStyle = '#ffd8c0'; ctx.font = 'bold 0.22px serif'; ctx.textAlign = 'center'; ctx.fillText(String(s.vivi.size), x, y + 0.42); }
    } else if (s.tipo === 'coppia') {
      const p = M.pedane.find(q => q.lapide === l), on = p && p.premuta && p.chi === 'virgilio';
      for (const d of [-1, 1]) {
        ctx.fillStyle = d < 0 ? (on ? '#c8d8ff' : '#3a2e28') : '#d8a060';
        ctx.beginPath(); ctx.ellipse(x + d * 0.13, y, 0.08, 0.13, d * 0.2, 0, 7); ctx.fill();
      }
      if (on) bagliore(ctx, x, y, 0.6, '170,200,255', 0.45);
    }
    ctx.restore();
  }
}
