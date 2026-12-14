/* ============================================================
   giocatore.js — Dante: corsa, salti, aggrappo ai bordi, discesa
   dai bordi, pareti scalabili, cadute con danno, spada (guardia,
   fendente, parata), raccolta. Stile Prince of Persia.
   Coordinate: x = centro, y = piedi. Unità = blocchi.
   ============================================================ */
import { clamp, sgn } from './util.js';
import { POSE, mix, ciclo, insegui, giunti } from './figura.js';

/* le mani della posa «appeso»: il corpo oscilla intorno a loro */
const MANI_APPESO = giunti(POSE.appeso).manoA;
const GIRA = new Set(['fermo', 'corsa', 'guardia', 'passoSpada', 'accovacciato', 'atterra']);   // stati in cui la girata si vede
const liscio = u => u * u * (3 - 2 * u);

/* il percorso del corpo quando ci si tira su da un bordo (k 0..1): prima il petto sale fino al bordo,
   poi il ginocchio va sulla pietra, infine ci si alza. hw = mezza larghezza. Serve anche al visore delle pose. */
export function percorsoSale(b, k, hw = FIS.MEZZA) {
  const y0 = b.r + FIS.APPESO, x0 = b.muro - b.d * (hw + 0.04), xm = b.muro + b.d * 0.08, x1 = b.muro + b.d * 0.45;
  if (k < 0.4) return [x0, y0 + (b.r + 0.95 - y0) * liscio(k / 0.4)];
  if (k < 0.68) { const u = (k - 0.4) / 0.28; return [x0 + (xm - x0) * liscio(u), b.r + 0.95 - 0.72 * liscio(u)]; }
  const u = (k - 0.68) / 0.32; return [xm + (x1 - xm) * liscio(u), b.r + 0.23 - 0.23 * liscio(u)];
}
/* il contrario: dal pavimento ci si cala fino ad appendersi */
export function percorsoScende(da, b, k, hw = FIS.MEZZA) {
  const y1 = b.r + FIS.APPESO, x1 = b.muro - b.d * (hw + 0.04), xm = b.muro + b.d * 0.08;
  if (k < 0.3) { const u = liscio(k / 0.3); return [da[0] + (xm - da[0]) * u, da[1] + (b.r + 0.23 - da[1]) * u]; }
  if (k < 0.62) { const u = liscio((k - 0.3) / 0.32); return [xm + (x1 - xm) * u, b.r + 0.23 + 0.72 * u]; }
  return [x1, b.r + 0.95 + (y1 - b.r - 0.95) * liscio((k - 0.62) / 0.38)];
}
/* braccio a due ossa che porta la mano su un punto (angoli assoluti, 0 = giù, 90 = avanti):
   il gomito si piega dalla parte lontana dal bordo */
/* un punto del bordo (b: muro, r, d) nelle coordinate della figura f (piedi = origine) */
function puntoBordo(f, b, dx, dy = 0.03) { const d = f.dir || 1; return [(b.muro + b.d * dx - f.x) * d, b.r + dy - f.y]; }
/* le mani sul bordo mentre ci si tira su, ci si cala o si sta appesi; peso 0..1 */
function maniSulBordo(f, obj, b, peso, spigolo = false) {
  if (peso <= 0) return obj;
  const j = giunti(obj);
  // appesi: le dita sullo spigolo; tirandosi su: i palmi sulla pietra
  const tA = spigolo ? puntoBordo(f, b, -0.02) : puntoBordo(f, b, 0.1), tP = spigolo ? puntoBordo(f, b, 0.05, 0.0) : puntoBordo(f, b, 0.24);
  const A = braccioVerso(j.spalla, tA), P = braccioVerso(j.spalla, tP);
  const m = (x, y) => x + (y - x) * peso;
  return { ...obj, bA: m(obj.bA, A.b), aA: m(obj.aA, A.a), bP: m(obj.bP, P.b), aP: m(obj.aP, P.a) };
}
function braccioVerso(sp, t) {
  const L1 = 0.29, L2 = 0.27, dx = t[0] - sp[0], dy = t[1] - sp[1];
  const d = clamp(Math.hypot(dx, dy), 0.06, L1 + L2 - 0.001), a = Math.atan2(dx, dy);
  const phi = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  let best = null;
  for (const sg of [1, -1]) {
    const ab = a + sg * phi, gx = sp[0] + Math.sin(ab) * L1, gy = sp[1] + Math.cos(ab) * L1;
    const aa = Math.atan2(t[0] - gx, t[1] - gy);
    if (!best || gx < best.gx) best = { gx, b: ab * 180 / Math.PI, a: aa * 180 / Math.PI };
  }
  return best;
}

export const FIS = {
  G: 34, VMAX: 24, CORSA: 5.4, PASSO: 2.5, ACC: 42, DEC: 46, ARIA: 7,     // PASSO: senza il tasto CORRI si cammina
  FRENA: 30,            // corsa invertita: la frenata a piedi puntati dura un attimo (si vede, come in Prince of Persia)
  SALTO_SU: 10.6, SALTO_AVANTI: [3.4, 9.2], SALTO_CORSA: [6.3, 8.8],
  ALTO: 1.7, BASSO: 1.08, MEZZA: 0.27,
  MANI: 2.05,           // altezza delle mani sopra i piedi con le braccia alzate
  APPESO: 1.9,          // piedi sotto il bordo quando si è appesi
  CADUTA_OK: 4.2, CADUTA_MORTE: 6.6,
  PARETE_SU: 2.3, PARETE_GIU: 2.7,
  // salti meno punitivi
  COYOTE: 0.13,         // dopo aver passato il bordo camminando si può ancora saltare per un attimo
  TAMPONE: 0.15,        // il salto premuto poco prima di toccare terra parte appena si atterra
  DANNO_CADUTA: 15,     // caduta media (oltre CADUTA_OK): botta, non morte
  DANNO_SALTO: 20       // salto sbagliato (pozzo, spuntoni, lava, caduta troppo alta): si torna all'ultimo punto sicuro
};

/* i colpi a terra: durata, istante del colpo, finestra per legare il successivo, slancio in avanti, forza */
const COLPI = {
  fendente: { fine: 0.34, colpo: 0.035, lega: 0.13, poi: 'rovescio', slancio: 2.4, durSl: 0.09, forza: 1, tipo: 'lato', y: 1.1 },
  rovescio: { fine: 0.34, colpo: 0.04, lega: 0.14, poi: 'caricaAffondo', slancio: 2.0, durSl: 0.09, forza: 1, tipo: 'rovescio', y: 1.25 },
  affondoD: { fine: 0.44, colpo: 0.05, slancio: 6.2, durSl: 0.12, forza: 2, tipo: 'affondo', y: 1.1, lungo: 1.25 },
  colpoAlto: { fine: 0.32, colpo: 0.05, slancio: 0.6, durSl: 0.08, forza: 1, tipo: 'su', alto: true },
  riposta: { fine: 0.42, colpo: 0.04, slancio: 7.5, durSl: 0.1, forza: 3, tipo: 'riposta', y: 1.1, lungo: 1.35 }
};

export class Giocatore {
  constructor(g) {
    this.g = g;                          // contesto di gioco (liv, input, sfx, eventi, nemici)
    this.x = 0; this.y = 0; this.vx = 0; this.vy = 0; this.dir = 1;
    this.hw = FIS.MEZZA; this.hh = FIS.ALTO;
    this.stato = 'fermo'; this.t = 0; this.aTerra = false;
    this.spada = false; this.energia = 100; this.max = 100;
    this.inv = 0; this.apice = 0; this.fase = 0; this.posa = null; this.passi = 0;
    this.app = null; this.anim = null; this.lampo = 0; this.luce = 0;
    this.colpoFatto = false; this.morto = false; this.causa = ''; this.parato = 0; this.scia = []; this.nastro = null;
    this.combo = 0; this.buf = false; this.rinculo = 0; this.riposta = 0; this.attAria = null;   // combattimento alla Hollow Knight
    this.coyote = 0; this.bufSalto = 0; this.sicuro = null;         // salti meno punitivi
  }
  metti(x, y, dir = 1) { this.x = x; this.y = y; this.vx = this.vy = 0; this.dir = dir; this.stato = 'fermo'; this.t = 0; this.spada = false; this.hh = FIS.ALTO; this.morto = false; this.inv = 0; this.app = null; this.anim = null; this.posa = null; this.aTerra = true; this.coyote = 0; this.bufSalto = 0; }
  vai(s) { if (s !== 'aria') this.attAria = null; this.stato = s; this.t = 0; }

  /* ---------- collisioni ---------- */
  urta(x = this.x, y = this.y, hh = this.hh) { return this.g.liv.urtaRett(x - this.hw, y - hh, x + this.hw, y); }
  muoviX(dx) {
    if (!dx) return false;
    const L = this.g.liv; this.x += dx;
    if (this.urta()) {
      if (dx > 0) this.x = Math.floor(this.x + this.hw) - this.hw - 1e-4; else this.x = Math.floor(this.x - this.hw) + 1 + this.hw + 1e-4;
      // se ancora incastrato (caso raro), torna indietro
      if (this.urta()) this.x -= dx;
      this.vx = 0; return true;
    }
    return false;
  }
  muoviY(dy) {
    if (!dy) return false;
    this.y += dy;
    if (this.urta()) {
      if (dy > 0) this.y = Math.floor(this.y - 1e-6);
      else this.y = Math.floor(this.y - this.hh) + 1 + this.hh + 1e-4;
      if (this.urta()) this.y -= dy;
      this.vy = 0; return true;
    }
    return false;
  }
  aTerraOra() {
    const L = this.g.liv;
    if (L.urtaRett(this.x - this.hw, this.y, this.x + this.hw, this.y + 0.06)) return true;
    // un pozzo di radici largo uno nel pavimento non fa cadere chi ci cammina sopra:
    // per scendere si tiene GIÙ (o ci si lascia cadere da un salto)
    const cx = Math.floor(this.x), ry = Math.floor(this.y + 0.03), H = this.g.input && this.g.input.held;
    return Math.abs(this.y - Math.round(this.y)) < 0.05 && L.scalabile(cx, ry) && L.solido(cx - 1, ry) && L.solido(cx + 1, ry) && !(H && H.down);
  }

  /* ---------- bordo afferrabile davanti ---------- */
  cercaBordo(d) {
    const L = this.g.liv;
    const mani = this.y - FIS.MANI;
    // saltando dritti in su si perdona di più: ci si aggancia anche stando un po' sotto il bordo
    const verticale = this.stato === 'aria' && this.anim === 'su';
    const dmin = verticale ? -0.5 : -0.08, dmax = verticale ? 0.6 : 0.48;
    const fronte = this.x + d * this.hw;
    const colonne = [...new Set([0.05, 0.3, 0.6, -0.25, -0.5].map(k => Math.floor(fronte + d * k)))];
    for (let r = Math.floor(mani - 0.5); r <= Math.floor(mani + 0.7); r++) {
      if (mani < r - 0.5 || mani > r + 0.7) continue;
      for (const fc of colonne) {
        if (!L.solido(fc, r) || L.solido(fc, r - 1)) continue;
        if (L.solido(fc - d, r) || L.solido(fc - d, r - 1)) continue;
        const muro = d > 0 ? fc : fc + 1;
        const dist = d > 0 ? muro - fronte : fronte - muro;
        if (dist > dmax || dist < dmin) continue;
        // spazio per il corpo appeso
        const ax = muro - d * (this.hw + 0.04), ay = r + FIS.APPESO;
        if (L.urtaRett(ax - this.hw, ay - FIS.ALTO, ax + this.hw, ay)) continue;
        return { muro, r, d, fc };
      }
    }
    return null;
  }
  appendi(b) {
    // l'aggancio fa oscillare il corpo: tanto più quanto più veloce si arrivava
    this.oscilla = clamp(Math.abs(this.vx) * 2.2 + Math.max(0, this.vy) * 0.9 + 3, 3, 15);
    this.app = b; this.dir = b.d; this.x = b.muro - b.d * (this.hw + 0.04); this.y = b.r + FIS.APPESO;
    this.vx = this.vy = 0; this.vai('appeso'); this.g.sfx('aggrappa'); this.hh = FIS.ALTO;
  }
  puoSalireSu(b) { const L = this.g.liv; return !L.solido(b.fc, b.r - 1) && !L.solido(b.fc, b.r - 2); }

  /* bordo sotto i piedi: per scendere appendendosi */
  bordoSotto() {
    const L = this.g.liv, cx = Math.floor(this.x), gy = Math.round(this.y);
    if (Math.abs(this.y - gy) > 0.05) return null;
    const lati = [this.dir, -this.dir];
    for (const s of lati) {
      // il blocco su cui si sta e il vuoto accanto
      const tx = s > 0 ? Math.floor(this.x + this.hw - 0.05) : Math.floor(this.x - this.hw + 0.05);
      const vuoto = tx + s;
      if (!L.solido(tx, gy) || L.solido(vuoto, gy) || L.solido(vuoto, gy - 1)) continue;
      const bordoX = s > 0 ? tx + 1 : tx;
      if (Math.abs(bordoX - this.x) > 0.75) continue;
      const ax = bordoX + s * (this.hw + 0.04), ay = gy + FIS.APPESO;
      if (L.urtaRett(ax - this.hw, ay - FIS.ALTO, ax + this.hw, ay)) continue;
      return { muro: bordoX, r: gy, d: -s, fc: tx };
    }
    return null;
  }
  /* parete scalabile nel punto */
  pareteQui(x = this.x, y = this.y) { const L = this.g.liv; return L.scalabile(Math.floor(x), Math.floor(y - 1.0)); }

  /* ---------- danni ---------- */
  ferisci(danno, daX, causa = 'colpo') {
    if (this.morto || this.inv > 0 || this.stato === 'risorge') return 'no';
    const davanti = sgn(daX - this.x) === this.dir;
    // parata: nei primi 0,12 s è PERFETTA (rallentatore, nemico stordito, risposta pronta); dopo è una parata normale che spinge indietro
    if (this.stato === 'parata' && this.t < 0.3 && davanti && causa === 'colpo') {
      const perfetta = this.t < 0.12;
      this.g.sfx(perfetta ? 'perfetta' : 'parata'); this.parato = 0.26; this.t = Math.min(this.t, 0.1);
      if (perfetta) this.riposta = 0.75; else this.vx = -this.dir * 2.6;
      this.g.eventi.parata && this.g.eventi.parata(daX, perfetta);
      return perfetta ? 'perfetta' : 'parata';
    }
    const k = (causa === 'colpo' && !this.spada) ? 1.5 : 1;
    this.energia -= danno * k; this.inv = 0.8; this.lampo = 0.25;
    this.g.eventi.danno && this.g.eventi.danno(danno * k, causa);
    this.g.sfx('ferito');
    if (this.energia <= 0) { this.muori(causa); return 'morto'; }
    if (this.aTerra && !['appeso', 'sale', 'scende', 'parete'].includes(this.stato)) { this.vx = -sgn(daX - this.x) * 3; this.vai('colpito'); }
    return 'ferito';
  }
  /* ---------- salti sbagliati: non si muore, si torna all'ultimo punto sicuro ----------
     L'ultimo punto sicuro è l'ultimo posto dove Dante stava coi piedi ben piantati: non sul bordo,
     non su un pavimento che crolla, non accanto a spuntoni o lava. Un salto finito nel pozzo,
     sugli spuntoni, nella lava o da troppo in alto costa DANNO_SALTO di energia e lo rimette lì.
     Si muore davvero solo se l'energia non basta. */
  segnaSicuro() {
    if (this.morto || !this.aTerra || !['fermo', 'corsa', 'guardia', 'passoSpada'].includes(this.stato)) return;
    const L = this.g.liv, gy = Math.round(this.y);
    if (Math.abs(this.y - gy) > 0.02 || gy < 2 || gy > L.h - 1 || this.x < 1 || this.x > L.w - 1) return;   // fuori dalla mappa non vale
    const pieno = x => { const t = L.tile(x, gy); return L.solido(x, gy) && t !== 'x' && t !== 'J'; };
    if (!pieno(Math.floor(this.x - this.hw - 0.3)) || !pieno(Math.floor(this.x + this.hw + 0.3)) || !pieno(Math.floor(this.x))) return;
    for (let x = Math.floor(this.x) - 2; x <= Math.floor(this.x) + 2; x++) for (let y = gy - 2; y <= gy + 1; y++) { const t = L.tile(x, y); if (t === '^' || t === '~') return; }
    if (this.g.trappolaVicina && this.g.trappolaVicina(this.x, this.y)) return;
    // non sotto una grata (si può richiudere)
    const O = L.orig; if (O) for (let x = Math.floor(this.x - this.hw); x <= Math.floor(this.x + this.hw); x++) for (let y = gy - 2; y < gy; y++) if (O[y] && O[y][x] === 'J') return;
    this.sicuro = { x: this.x, y: gy, dir: this.dir };
  }
  inciampa(causa) {
    if (this.morto) return;
    const L = this.g.liv;
    const valido = S => S && L.solido(Math.floor(S.x), S.y) && !L.urtaRett(S.x - this.hw, S.y - FIS.ALTO, S.x + this.hw, S.y - 0.01);
    // l'ultimo punto sicuro; se nel frattempo non va più bene (una grata, un crollo), l'ultima ripresa
    const r = this.g.ripresa, S = valido(this.sicuro) ? this.sicuro : r && valido({ x: r.x, y: Math.round(r.y), dir: r.dir }) ? { x: r.x, y: Math.round(r.y), dir: r.dir || 1 } : null;
    if (!S || this.energia <= FIS.DANNO_SALTO) { this.muori(causa); return; }
    const da = { x: this.x, y: this.y };
    this.metti(S.x, S.y, S.dir);
    this.energia -= FIS.DANNO_SALTO; this.lampo = 0.35; this.inv = 1.0; this.vai('atterra'); this.anim = 0.35;
    this.g.eventi.danno && this.g.eventi.danno(FIS.DANNO_SALTO, 'caduta');
    this.g.eventi.inciampo && this.g.eventi.inciampo(causa, da);
  }
  muori(causa) {
    if (this.morto) return; this.morto = true; this.energia = 0; this.causa = causa;
    this.spada = false; this.vai('morto'); this.g.sfx('morte'); this.g.eventi.morte && this.g.eventi.morte(causa);
  }

  /* ---------- aggiornamento (passo fisso) ---------- */
  passo(dt) {
    const I = this.g.input, H = I.held, L = this.g.liv;
    this.t += dt; if (this.inv > 0) this.inv -= dt; if (this.lampo > 0) this.lampo -= dt; if (this.luce > 0) this.luce -= dt * 3; if (this.parato > 0) this.parato -= dt; if (this.rinculo > 0) this.rinculo -= dt; if (this.riposta > 0) this.riposta -= dt;
    const asse = (H.right ? 1 : 0) - (H.left ? 1 : 0);
    const s = this.stato;
    if (this.coyote > 0) this.coyote -= dt;
    if (this.bufSalto > 0) this.bufSalto -= dt;
    if (this.g.bloccato || s === 'risorge') { this.fisicaTerra(dt, 0); return; }
    if (s === 'morto') { this.vx *= 0.9; if (!this.aTerra) this.fisicaAria(dt); return; }

    // ---- azioni a terra senza spada ----
    if (['fermo', 'corsa', 'accovacciato', 'atterra'].includes(s)) {
      // da un atterraggio leggero si riparte subito col salto prenotato
      const prenotato = this.bufSalto > 0 || I.peek('up');
      if (s === 'atterra' && this.t < (this.anim || 0.1) && !(prenotato && (this.anim || 0.1) <= 0.2)) { this.fisicaTerra(dt, 0); return; }
      if (I.pressed('spada') && s !== 'accovacciato') { this.vx = 0; this.vai('sguaina'); this.g.sfx('spada'); return; }
      if (I.pressed('pozione') && this.g.eventi.bevi && this.g.eventi.bevi()) return;
      if (I.pressed('azione')) {
        if (this.g.eventi.azione && this.g.eventi.azione()) return;
        // niente da prendere o leggere: la lama esce e colpisce in un solo gesto
        if (s !== 'accovacciato') { this.spada = true; this.combo = 0; this.buf = false; this.colpoFatto = false; this.vai(H.up ? 'colpoAlto' : 'carica'); this.g.sfx('spada'); return; }
      }
      // scendere: bordo vicino → appendersi; parete sotto → scalare
      if (H.down && s !== 'atterra') {
        const fx = Math.floor(this.x + this.dir * 0.6), gy = Math.round(this.y);
        if (L.scalabile(Math.floor(this.x), gy) || L.scalabile(Math.floor(this.x), gy - 1)) { this.x = Math.floor(this.x) + 0.5; this.vai('parete'); this.vx = 0; return; }
        if (I.peek('down') || this.t > 0.12) {
          const b = this.bordoSotto();
          if (b) { I.pressed('down'); this.anim = { da: [this.x, this.y], b }; this.vx = 0; this.dir = b.d; this.vai('scende'); this.g.sfx('sale'); return; }
          if (L.scalabile(fx, gy) && !L.solido(fx, gy)) { this.x = fx + 0.5; this.vai('parete'); this.vx = 0; return; }
        }
        if (s !== 'accovacciato') this.vai('accovacciato');
        this.hh = FIS.BASSO; this.fisicaTerra(dt, 0); return;
      }
      if (s === 'accovacciato') { if (!this.urta(this.x, this.y, FIS.ALTO)) { this.hh = FIS.ALTO; this.vai('fermo'); } else { this.fisicaTerra(dt, 0); return; } }
      // salto / salita (anche quello premuto un attimo prima di atterrare)
      if (I.pressed('up') || this.bufSalto > 0) {
        this.bufSalto = 0;
        if (L.scalabile(Math.floor(this.x), Math.floor(this.y - 0.5)) || L.scalabile(Math.floor(this.x), Math.floor(this.y - 1.5))) { this.x = Math.floor(this.x) + 0.5; this.vai('parete'); this.vx = 0; return; }
        const corre = Math.abs(this.vx) > 3.4;
        if (corre) { this.vx = FIS.SALTO_CORSA[0] * this.dir; this.vy = -FIS.SALTO_CORSA[1]; this.salta('lungo'); return; }
        if (asse) { this.dir = asse; this.anim = 'avanti'; } else this.anim = 'su';
        this.vx = 0; this.vai('slancio'); return;
      }
      // corsa (sul ghiaccio si scivola, nel fango si arranca)
      const suolo = L.tile(Math.floor(this.x), Math.round(this.y));
      const vbase = this.g.input.corre ? (this.g.input.corre() ? FIS.CORSA : FIS.PASSO) : FIS.CORSA;
      const presa = suolo === 'I' ? 0.2 : 1, vmax = suolo === '%' ? Math.min(vbase, FIS.CORSA * 0.48) : vbase;
      this.frena = false; this.arresto = false; this.parte = false;
      if (asse) {
        if (asse !== this.dir && Math.abs(this.vx) > 2) {
          this.vx -= sgn(this.vx) * FIS.FRENA * presa * dt; this.frena = true;      // corsa invertita: si frena puntando i piedi
          if (Math.random() < dt * 30) this.g.eventi.polvere && this.g.eventi.polvere(this.x + this.dir * 0.25, this.y, 1);
        }
        else { this.dir = asse; this.parte = Math.abs(this.vx) < vmax * 0.85; this.vx = clamp(this.vx + asse * FIS.ACC * presa * dt, -vmax, vmax); }
        if (Math.abs(this.vx) > vmax) this.vx = sgn(this.vx) * Math.max(vmax, Math.abs(this.vx) - FIS.DEC * dt);
        if (this.stato !== 'corsa') this.vai('corsa');
      } else {
        this.arresto = Math.abs(this.vx) > 2.6;
        const v = Math.abs(this.vx) - FIS.DEC * presa * dt; this.vx = v > 0 ? sgn(this.vx) * v : 0;
        if (this.vx === 0 && this.stato === 'corsa') this.vai('fermo');
        else if (this.vx === 0 && s === 'atterra' && this.t >= (this.anim || 0.1)) this.vai('fermo');    // finito l'atterraggio si torna in piedi
      }
      this.fisicaTerra(dt, this.vx); return;
    }
    if (s === 'slancio') {
      this.fisicaTerra(dt, 0);
      if (this.t >= 0.1) {
        if (this.anim === 'avanti') { this.vx = FIS.SALTO_AVANTI[0] * this.dir; this.vy = -FIS.SALTO_AVANTI[1]; this.salta('avanti'); }
        else { this.vx = 0; this.vy = -FIS.SALTO_SU; this.salta('su'); }
      }
      return;
    }
    if (s === 'aria') {
      // passato il bordo camminando, per un attimo si salta ancora come da terra
      if (this.coyote > 0 && this.anim === 'caduta' && I.peek('up')) {
        I.pressed('up'); this.coyote = 0;
        if (Math.abs(this.vx) > 3.4) { this.vx = FIS.SALTO_CORSA[0] * this.dir; this.vy = -FIS.SALTO_CORSA[1]; this.salta('lungo'); }
        else if (asse) { this.dir = asse; this.vx = FIS.SALTO_AVANTI[0] * asse; this.vy = -FIS.SALTO_AVANTI[1]; this.salta('avanti'); }
        else { this.vx = 0; this.vy = -FIS.SALTO_SU; this.salta('su'); }
        return;
      }
      // il salto premuto in aria resta prenotato per un attimo: parte appena si tocca terra
      if (I.peek('up')) this.bufSalto = FIS.TAMPONE;
      // colpi in aria: di lato, in alto (↑), in giù (↓) per rimbalzare su nemici e spuntoni
      if (I.pressed('azione') && (!this.attAria || this.attAria.t > 0.28)) { this.attAria = { tipo: H.down ? 'giu' : H.up ? 'su' : 'lato', t: 0, fatto: false }; this.g.sfx('fendente'); }
      if (this.attAria) {
        const A = this.attAria; A.t += dt;
        // la lama colpisce per tutta la durata del gesto (0,035–0,2 s): il colpo in giù «aspetta» ciò che c'è sotto
        if (!A.preso && A.t >= 0.035 && A.t <= 0.2) {
          const h = A.tipo === 'giu' ? [this.x, this.y + 0.5] : A.tipo === 'su' ? [this.x + this.dir * 0.25, this.y - 2.45] : [this.x + this.dir * 1.0, this.y - 1.15];
          const r = this.g.eventi.fendente ? this.g.eventi.fendente(h[0], h[1], this.dir, 1, A.tipo, A.fatto) : null;
          A.fatto = true;
          if (r) A.preso = true;
          if (A.tipo === 'giu' && (r || L.tocca(this.x - 0.45, this.y - 0.2, this.x + 0.45, this.y + 1.25, '^') || L.tocca(this.x - 0.45, this.y - 0.2, this.x + 0.45, this.y + 0.9, '~'))) {
            A.preso = true;
            this.vy = -12.2; this.apice = this.y; this.g.sfx('pogo'); this.g.eventi.rimbalzo && this.g.eventi.rimbalzo(this.x, this.y + 0.2);
            if (this.anim === 'lungo') this.anim = 'su';
          } else if (A.tipo === 'lato' && r && r !== 'parato') this.vx = -this.dir * 3.2;     // il rinculo del colpo
        }
        if (A.t >= 0.34) this.attAria = null;
      }
      // controllo in volo leggero
      if (asse && this.anim !== 'lungo') this.vx = clamp(this.vx + asse * FIS.ARIA * dt, -FIS.CORSA, FIS.CORSA);
      // nel salto lungo non si accelera, ma tirando indietro si frena (per non volare oltre)
      else if (asse && this.anim === 'lungo' && asse !== sgn(this.vx)) { const v = Math.abs(this.vx) - FIS.ARIA * 0.9 * dt; this.vx = v > 0 ? sgn(this.vx) * v : 0; }
      if (asse && asse !== this.dir && this.anim === 'caduta' && Math.abs(this.vx) < 1) this.dir = asse;
      // aggrapparsi alle pareti scalabili
      // (cadendo veloce lungo le radici ci si afferra da soli: un pozzo di radici non è un precipizio)
      if ((H.up || H.down || this.vy > 4) && this.pareteQui() && this.vy > -3) { this.x = Math.floor(this.x) + 0.5; this.vx = this.vy = 0; this.vai('parete'); this.g.sfx('aggrappa'); this.apice = this.y; return; }
      // aggrapparsi ai bordi (non tenendo giù)
      if (!H.down && !this.attAria && (this.vy > -2.5 || H.up || asse === this.dir)) {
        const b = this.cercaBordo(this.dir);
        if (b) { this.appendi(b); return; }
      }
      this.fisicaAria(dt); return;
    }
    if (s === 'appeso') {
      const b = this.app;
      if ((I.pressed('up') || (H.up && this.t > 0.15) || (asse === b.d && this.t > 0.2)) && this.puoSalireSu(b)) { this.anim = { b }; this.vai('sale'); this.g.sfx('sale'); return; }
      if (I.pressed('down') || (asse === -b.d && this.t > 0.1)) { this.x -= b.d * 0.08; this.vy = 0.5; this.salta('caduta'); this.apice = this.y; return; }
      return;
    }
    if (s === 'sale') {
      const b = this.anim.b, T = 0.62, k = clamp(this.t / T, 0, 1);
      [this.x, this.y] = percorsoSale(b, k, this.hw);
      if (k >= 1) { this.x = b.muro + b.d * 0.45; this.y = b.r; this.vai('fermo'); this.aTerra = true; this.apice = this.y; }
      return;
    }
    if (s === 'scende') {
      const { da, b } = this.anim, T = 0.48, k = clamp(this.t / T, 0, 1);
      [this.x, this.y] = percorsoScende(da, b, k, this.hw);
      if (k >= 1) { this.app = b; this.x = b.muro - b.d * (this.hw + 0.04); this.y = b.r + FIS.APPESO; this.vai('appeso'); }
      return;
    }
    if (s === 'parete') {
      const cx = Math.floor(this.x); this.x += (cx + 0.5 - this.x) * Math.min(1, dt * 12);
      let vy = 0;
      if (H.up) vy = -FIS.PARETE_SU; else if (H.down) vy = FIS.PARETE_GIU;
      if (vy) {
        const ny = this.y + vy * dt;
        const ok = L.scalabile(cx, Math.floor(ny - 1.0));
        if (vy < 0 && !ok) {
          vy = 0;
          // in cima: se c'è un bordo da una parte, ci si tira su
          if (I.pressed('up') || H.up) { for (const d of [this.dir, -this.dir]) { const b = { muro: d > 0 ? cx + 1 : cx, r: Math.floor(this.y - FIS.APPESO + 0.5), d, fc: cx + d }; if (L.solido(b.fc, b.r) && !L.solido(b.fc, b.r - 1) && Math.abs(this.y - (b.r + FIS.APPESO)) < 0.7 && this.puoSalireSu(b)) { this.dir = d; this.y = b.r + FIS.APPESO; this.anim = { b }; this.vai('sale'); this.g.sfx('sale'); return; } } }
          // in cima a un pozzo che sbuca a livello del pavimento: si esce di lato
          if (H.up) { const yy = Math.round(this.y); if (Math.abs(this.y - yy) < 0.25) for (const d of [this.dir, -this.dir]) { const nx = cx + 0.5 + d * 0.62; if (!this.urta(nx, yy - 0.002) && L.urtaRett(nx - this.hw, yy, nx + this.hw, yy + 0.06)) { this.dir = d; this.x = nx; this.y = yy; this.vai('fermo'); this.aTerra = true; this.apice = this.y; return; } } }
        }
        if (vy > 0 && !ok && !L.solido(cx, Math.floor(ny))) { this.salta('caduta'); this.apice = this.y; return; }   // finita la parete: si lascia
        if (vy) { this.passi += Math.abs(vy) * dt; if (this.muoviY(vy * dt) && vy > 0) { this.vai('fermo'); this.aTerra = true; this.apice = this.y; return; } }
      }
      this.fase += vy ? Math.abs(vy) * dt * 0.7 : 0;
      // scendere di lato su un pavimento
      if (asse) {
        const nx = this.x + asse * 0.62, yy = Math.abs(this.y - Math.round(this.y)) < 0.25 ? Math.round(this.y) : this.y;   // ci si allinea al pavimento
        if (!this.urta(nx, yy - 0.002) && L.urtaRett(nx - this.hw, yy, nx + this.hw, yy + 0.06)) { this.dir = asse; this.x = nx; this.y = yy; this.vai('fermo'); this.aTerra = true; this.apice = this.y; return; }
      }
      return;
    }
    // ---- spada ----
    if (s === 'sguaina') { if (this.t >= 0.26) { this.spada = true; this.vai('guardia'); } this.fisicaTerra(dt, 0); return; }
    if (s === 'rinfodera') { if (this.t >= 0.26) { this.spada = false; this.vai('fermo'); } this.fisicaTerra(dt, 0); return; }
    if (s === 'guardia' || s === 'passoSpada') {
      const n = this.g.nemicoVicino && this.g.nemicoVicino(this.x, this.y, 4.5);
      if (n && s === 'guardia') this.dir = sgn(n.x - this.x);
      if (!this.aTerra) { this.spada = false; this.salta('caduta'); return; }
      if (I.pressed('spada')) { this.vai('rinfodera'); this.g.sfx('rinfodera'); return; }
      if (I.pressed('pozione') && this.g.eventi.bevi && this.g.eventi.bevi()) return;
      if (I.pressed('azione')) { this.combo = 0; this.buf = false; this.colpoFatto = false; this.vai(this.riposta > 0 ? 'riposta' : H.up ? 'colpoAlto' : 'carica'); if (this.stato === 'riposta') this.g.sfx('affondo'); return; }
      if (I.pressed('up')) { this.vai('parata'); return; }
      if (s === 'guardia' && asse) { if (!n) this.dir = asse; this.anim = { d: asse }; this.vai('passoSpada'); }
      if (s === 'passoSpada') {
        const T = 0.3, v = this.anim.d * 0.62 / T;
        // non cadere giù dai bordi facendo un passo in guardia
        const nx = this.x + v * dt;
        if (L.urtaRett(nx - this.hw * 0.4, this.y, nx + this.hw * 0.4, this.y + 0.06)) this.fisicaTerra(dt, v); else this.fisicaTerra(dt, 0);
        if (this.t >= T) this.vai('guardia');
      } else this.fisicaTerra(dt, 0);
      return;
    }
    // ---- la combo: fendente → rovescio → affondo; ogni colpo si lega al successivo se si preme di nuovo ----
    if (s === 'carica') { this.vx *= Math.pow(0.002, dt); this.fisicaTerra(dt, this.vx); if (this.t >= 0.065) { this.vai('fendente'); this.g.sfx('fendente'); this.luce = 1; } return; }
    if (s === 'caricaAffondo') { this.fisicaTerra(dt, 0); if (this.t >= 0.09) { this.vai('affondoD'); this.g.sfx('affondo'); this.luce = 1; } return; }
    if (COLPI[s]) {
      const C = COLPI[s];
      let v = this.t < C.durSl ? this.dir * C.slancio : this.vx * Math.pow(0.0005, dt);
      if (this.rinculo > 0) v = -this.dir * 2.6;
      // non si scivola giù dai bordi colpendo
      const nx = this.x + v * dt;
      if (!L.urtaRett(nx - this.hw * 0.4, this.y, nx + this.hw * 0.4, this.y + 0.06)) v = 0;
      this.fisicaTerra(dt, v);
      if (!this.colpoFatto && this.t >= C.colpo) {
        this.colpoFatto = true;
        const hx = C.alto ? this.x + this.dir * 0.35 : this.x + this.dir * (C.lungo || 0.95), hy = C.alto ? this.y - 2.35 : this.y - C.y;
        this.g.eventi.fendente && this.g.eventi.fendente(hx, hy, this.dir, C.forza, C.tipo);
      }
      if (I.pressed('azione')) this.buf = true;
      if (C.poi && this.buf && this.t >= C.lega) { this.buf = false; this.combo++; this.colpoFatto = false; this.vai(C.poi); if (C.poi === 'rovescio') { this.g.sfx('fendente'); this.luce = 1; } return; }
      if (this.t >= C.fine) { this.combo = 0; this.buf = false; this.vai('guardia'); }
      return;
    }
    if (s === 'parata') {
      this.vx *= Math.pow(0.01, dt); this.fisicaTerra(dt, this.vx);
      if (I.pressed('azione') && this.t > 0.06) { this.combo = 0; this.colpoFatto = false; this.vai(this.riposta > 0 ? 'riposta' : 'colpoAlto'); if (this.stato === 'riposta') this.g.sfx('affondo'); return; }
      if (this.t >= 0.38) this.vai('guardia'); return;
    }
    if (s === 'colpito') { this.vx *= Math.pow(0.02, dt); this.fisicaTerra(dt, this.vx); if (this.t >= 0.34) this.vai(this.spada ? 'guardia' : 'fermo'); return; }
    if (s === 'raccoglie') { this.fisicaTerra(dt, 0); if (this.t >= 0.5) this.vai('fermo'); return; }
    if (s === 'beve') {
      // la pozione cura mentre la si beve: rosso che risale, scintille intorno
      this.fisicaTerra(dt, 0);
      if (this.cura > 0 && this.t > 0.25) { const d = Math.min(this.cura, dt * 75); this.cura -= d; this.energia = Math.min(this.max, this.energia + d); if (Math.random() < dt * 40) this.g.part && this.g.part.push({ x: this.x + (Math.random() - 0.5) * 0.8, y: this.y - Math.random() * 1.8, vx: 0, vy: -1.2, vita: 0.7, max: 0.7, col: '255,80,110', r: 0.04, g: -0.5, add: 1 }); }
      if (this.t >= 0.95) { this.cura = 0; this.vai('fermo'); }
      return;
    }
    this.fisicaTerra(dt, 0);
  }
  salta(tipo) {
    this.anim = tipo; this.vai('aria'); this.aTerra = false; this.hh = FIS.ALTO; this.apice = this.y;
    this.coyote = 0;
    if (tipo !== 'caduta') this.g.sfx('salto');
  }
  fisicaTerra(dt, vx) {
    this.vx = vx;
    if (vx) {
      const prima = this.x; this.muoviX(vx * dt);
      this.passi += Math.abs(this.x - prima);
      if (this.passi > 0.85) { this.passi = 0; if (this.stato === 'corsa') { this.g.sfx('passo'); if (Math.abs(vx) > 4) this.g.eventi.polvere && this.g.eventi.polvere(this.x - this.dir * 0.15, this.y, 1); } }
      this.fase += (this.x - prima) * this.dir * 0.36;
    }
    // si è finiti nel vuoto?
    if (!this.aTerraOra()) {
      if (this.stato === 'morto') { this.aTerra = false; return; }
      const camminava = ['fermo', 'corsa', 'atterra'].includes(this.stato);
      this.spada = false; this.hh = FIS.ALTO;
      this.vy = 0; this.salta('caduta'); this.apice = this.y;
      // piccolo margine: si mantiene la spinta della corsa, e per un attimo si può ancora saltare
      this.vx = vx * 0.85;
      if (camminava) this.coyote = FIS.COYOTE;
    } else this.aTerra = true;
  }
  fisicaAria(dt) {
    this.vy = Math.min(this.vy + FIS.G * dt, FIS.VMAX);
    this.muoviX(this.vx * dt);
    const giu = this.vy > 0;
    const urto = this.muoviY(this.vy * dt);
    if (this.y < this.apice) this.apice = this.y;
    if (urto && giu) {
      // atterraggio: quanto si è caduti?
      const h = this.y - this.apice;
      this.aTerra = true; this.vy = 0;
      if (this.stato === 'morto') return;
      if (h > FIS.CADUTA_MORTE) { this.g.sfx('atterraPesante'); this.g.eventi.scossa && this.g.eventi.scossa(0.6); this.inciampa('caduta'); return; }
      if (h > FIS.CADUTA_OK) {
        this.g.sfx('atterraPesante'); this.g.eventi.scossa && this.g.eventi.scossa(0.3);
        this.energia -= FIS.DANNO_CADUTA; this.lampo = 0.3; this.g.eventi.danno && this.g.eventi.danno(FIS.DANNO_CADUTA, 'botta');
        if (this.energia <= 0) { this.muori('caduta'); return; }
        this.vx = 0; this.anim = 0.4; this.vai('atterra'); this.g.eventi.polvere && this.g.eventi.polvere(this.x, this.y, 10); return;
      }
      this.g.sfx('atterra'); this.g.eventi.polvere && this.g.eventi.polvere(this.x, this.y, 4);
      const corre = this.anim === 'lungo' && Math.abs(this.vx) > 3;
      if (corre && (this.g.input.held.left || this.g.input.held.right)) { this.vx = this.dir * (this.g.input.corre && !this.g.input.corre() ? FIS.PASSO : FIS.CORSA * 0.85); this.vai('corsa'); }
      else { this.vx = 0; this.anim = h > 1.6 ? 0.16 : 0.07; this.vai('atterra'); }
    }
  }

  /* ---------- posa da disegnare ---------- */
  aggiornaPosa(dt, tempo) {
    const s = this.stato; let obj, k = Math.min(1, dt * 14);
    // la girata: quando cambia il verso la figura si stringe e si volta (stile Prince of Persia)
    if (this._dir == null) this._dir = this.dir;
    if (this.dir !== this._dir) { this._dir = this.dir; if (GIRA.has(s)) this.giroT = 0; }
    this.giroT = (this.giroT ?? 9) + dt;
    const ug = this.giroT / 0.15;
    this.sx = ug < 1 ? (ug < 0.5 ? -Math.max(0.16, 1 - ug * 2) : Math.max(0.16, ug * 2 - 1)) : 1;
    // fermandosi da una corsa veloce il peso resta indietro per un attimo
    if (s === 'corsa') this._vCorsa = Math.abs(this.vx);
    if (s !== this._s) { if (s === 'fermo' && this._s === 'corsa' && (this._vCorsa || 0) > 3) this.arrestoT = 0.24; this._s = s; }
    if (this.arrestoT > 0) this.arrestoT -= dt;
    const vy = this.vy || 0;
    switch (s) {
      case 'fermo': {
        obj = mix(POSE.fermo, POSE.fermo2, (Math.sin(tempo * 1.6) + 1) / 2); k = Math.min(1, dt * 10);
        if (this.arrestoT > 0) { obj = mix(obj, POSE.arresto, this.arrestoT / 0.24); k = Math.min(1, dt * 24); }
        // fermo a lungo: si guarda intorno, alza gli occhi
        else if (this.t > 5) { const u = (this.t - 5) % 8; if (u < 2.6) { const q = Math.sin(u / 2.6 * Math.PI); obj = { ...obj, tes: obj.tes - 16 * q, tor: obj.tor - 3 * q, bP: obj.bP + 10 * q }; } }
        break;
      }
      case 'corsa': {
        // camminata sotto il passo, corsa sopra, e una fusione morbida in mezzo (niente scatti quando si preme o si lascia SHIFT)
        const v = Math.abs(this.vx) / FIS.CORSA, pa = ciclo(POSE.passo, this.fase);
        obj = v < 0.18 ? mix(POSE.fermo, pa, v / 0.18) : v < 0.5 ? pa : v < 0.72 ? mix(pa, ciclo(POSE.corsa, this.fase), (v - 0.5) / 0.22) : ciclo(POSE.corsa, this.fase);
        k = Math.min(1, dt * 20);
        if (this.frena) { obj = mix(obj, POSE.frenata, clamp(Math.abs(this.vx) / 3.5, 0.55, 1)); k = Math.min(1, dt * 22); }
        else if (this.arresto) obj = mix(obj, POSE.arresto, 0.7);
        else if (this.parte && v > 0.3) obj = { ...obj, tor: obj.tor + 10 * clamp(1.2 - v, 0, 1), tes: obj.tes - 4 };    // partenza: il busto avanti
        break;
      }
      case 'accovacciato': obj = POSE.accovacciato; break;
      case 'slancio': obj = POSE.slancio; k = Math.min(1, dt * 30); break;
      case 'aria':
        if (this.attAria) {
          const A = this.attAria, c = A.tipo === 'giu' ? [POSE.ariaGiuCarica, POSE.ariaGiu, POSE.ariaGiu] : A.tipo === 'su' ? [POSE.ariaSuCarica, POSE.ariaSu, POSE.ariaSu] : [POSE.ariaCarica, POSE.ariaColpo, POSE.ariaColpoFine];
          obj = A.t < 0.035 ? c[0] : A.t < 0.1 ? c[1] : mix(c[2], POSE.caduta, clamp((A.t - 0.16) / 0.18, 0, 1));
          if (A.t > 0.16) obj = { ...obj, sp: A.t < 0.3 ? c[2].sp : null };
          k = A.t < 0.1 ? Math.min(1, dt * 60) : Math.min(1, dt * 18); break;
        }
        // le fasi del salto seguono la velocità verticale: stacco, volo, apice, discesa
        if (this.anim === 'lungo') obj = vy < -3 ? mix(POSE.stacco, POSE.saltoLungo, clamp((vy + 8.8) / 5.8, 0, 1)) : vy < 2 ? POSE.saltoLungo : mix(POSE.saltoLungo, POSE.lungoScende, clamp((vy - 2) / 5, 0, 1));
        else if (this.anim === 'avanti') obj = vy < -2.5 ? POSE.saltoAvanti : vy < 3 ? mix(POSE.saltoAvanti, POSE.saltoApice, (vy + 2.5) / 5.5) : mix(POSE.saltoApice, POSE.lungoScende, clamp((vy - 3) / 5, 0, 1));
        else if (this.anim === 'su') obj = vy < -4 ? POSE.saltoSu : vy < 2 ? mix(POSE.saltoSu, POSE.saltoApice, (vy + 4) / 6) : mix(POSE.saltoApice, POSE.caduta, clamp((vy - 2) / 6, 0, 1));
        else {
          obj = POSE.caduta;
          // si cade a lungo: le braccia mulinano
          if (this.t > 0.32 && vy > 8) obj = mix(POSE.caduta, ciclo(POSE.cadutaLunga, tempo * 2.4), clamp((this.t - 0.32) * 4, 0, 1));
        }
        k = Math.min(1, dt * 13); break;
      case 'atterra': {
        const dur = typeof this.anim === 'number' ? this.anim : 0.1, u = clamp(this.t / dur, 0, 1);
        if (dur >= 0.3) obj = u < 0.5 ? POSE.atterraPesante : mix(POSE.atterraPesante, POSE.fermo, (u - 0.5) / 0.5);     // atterraggio pesante: ginocchio e mano a terra
        else obj = u < 0.45 ? POSE.atterra : mix(POSE.atterra, POSE.fermo, (u - 0.45) / 0.55);
        k = Math.min(1, dt * 30); break;
      }
      case 'appeso': {
        // il corpo oscilla intorno alle mani: forte all'aggancio, poi si calma; le gambe seguono in ritardo
        const A = (this.oscilla || 3) * Math.exp(-this.t * 1.7), w = 6.2;
        const th = A * Math.sin(this.t * w) + Math.sin(tempo * 1.3) * 1.1, gam = A * Math.cos(this.t * w) * 0.9;
        obj = { ...POSE.appeso, cA: POSE.appeso.cA + Math.sin(tempo * 2.4) * 4 - gam, cP: POSE.appeso.cP - Math.sin(tempo * 2.4) * 4 - gam, gA: POSE.appeso.gA - gam * 1.4, gP: POSE.appeso.gP - gam * 1.2 };
        // le mani stringono lo spigolo del bordo; il corpo oscilla intorno a loro
        let [hx, hy] = MANI_APPESO;
        if (this.app) { obj = maniSulBordo(this, obj, this.app, 1, true); [hx, hy] = puntoBordo(this, this.app, -0.02); }
        const c = Math.cos(th * Math.PI / 180), sn = Math.sin(th * Math.PI / 180);
        obj.rot = th; obj.ox = hx - (hx * c - hy * sn); obj.oy = hy - (hx * sn + hy * c);
        k = Math.min(1, dt * 25); break;
      }
      case 'sale': {
        // ci si tira su in tre tempi: il petto sale fino al bordo, il ginocchio va sulla pietra, ci si alza;
        // le mani restano piantate sul bordo finché servono
        const u = clamp(this.t / 0.62, 0, 1);
        obj = u < 0.2 ? mix(POSE.appeso, POSE.tirasu, u / 0.2) : u < 0.4 ? mix(POSE.tirasu, POSE.gomiti, (u - 0.2) / 0.2) : u < 0.68 ? mix(POSE.gomiti, POSE.ginocchio, (u - 0.4) / 0.28) : mix(POSE.ginocchio, POSE.fermo, (u - 0.68) / 0.32);
        if (this.anim && this.anim.b) obj = maniSulBordo(this, obj, this.anim.b, u < 0.62 ? 1 : clamp(1 - (u - 0.62) / 0.16, 0, 1));
        k = 1; break;
      }
      case 'scende': {
        const u = clamp(this.t / 0.48, 0, 1);
        obj = u < 0.3 ? mix(POSE.fermo, POSE.ginocchio, u / 0.3) : u < 0.62 ? mix(POSE.ginocchio, POSE.gomiti, (u - 0.3) / 0.32) : u < 0.82 ? mix(POSE.gomiti, POSE.tirasu, (u - 0.62) / 0.2) : mix(POSE.tirasu, POSE.appeso, (u - 0.82) / 0.18);
        if (this.anim && this.anim.b) obj = maniSulBordo(this, obj, this.anim.b, clamp((u - 0.2) / 0.14, 0, 1));
        k = 1; break;
      }
      // la spada: la mano va all'elsa sul fianco, la lama esce in un arco sopra la testa, poi in guardia
      case 'sguaina': { const u = this.t; obj = u < 0.07 ? mix(POSE.fermo, POSE.manoFodero, u / 0.07) : u < 0.17 ? mix(POSE.manoFodero, POSE.estrae, (u - 0.07) / 0.1) : mix(POSE.estrae, POSE.guardia, clamp((u - 0.17) / 0.09, 0, 1)); obj.sp = u < 0.08 ? null : u < 0.17 ? 228 - (u - 0.08) / 0.09 * 70 : obj.sp; k = 1; break; }
      case 'rinfodera': { const u = this.t; obj = u < 0.09 ? mix(POSE.guardia, POSE.estrae, u / 0.09) : u < 0.19 ? mix(POSE.estrae, POSE.manoFodero, (u - 0.09) / 0.1) : mix(POSE.manoFodero, POSE.fermo, clamp((u - 0.19) / 0.07, 0, 1)); obj.sp = u < 0.09 ? obj.sp : u < 0.18 ? 158 + (u - 0.09) / 0.09 * 70 : null; k = 1; break; }
      case 'guardia': obj = { ...POSE.guardia, h: POSE.guardia.h + Math.sin(tempo * 3) * 0.01, sp: POSE.guardia.sp + Math.sin(tempo * 2.2) * 3, aP: POSE.guardia.aP + Math.sin(tempo * 2.2 + 1) * 4 }; k = Math.min(1, dt * 16); break;
      case 'passoSpada': { const u = clamp(this.t / 0.3, 0, 1); const avanti = this.anim.d === this.dir; const base = POSE.guardia; obj = { ...base, cA: base.cA + Math.sin(u * Math.PI) * (avanti ? 16 : -10), cP: base.cP + Math.sin(u * Math.PI) * (avanti ? -6 : 14), gP: base.gP - Math.sin(u * Math.PI) * 20, h: base.h + Math.sin(u * Math.PI) * 0.03 }; k = Math.min(1, dt * 20); break; }
      // carica (anticipo) → fendente rapido → la lama prosegue oltre (follow-through) → ritorno in guardia
      case 'carica': obj = mix(POSE.guardia, POSE.caricaColpo, clamp(this.t / 0.06, 0, 1)); k = Math.min(1, dt * 60); break;
      case 'rovescio': obj = this.t < 0.06 ? POSE.rovescio : this.t < 0.16 ? POSE.rovescioFine : mix(POSE.rovescioFine, POSE.guardia, clamp((this.t - 0.16) / 0.18, 0, 1)); k = this.t < 0.06 ? Math.min(1, dt * 70) : Math.min(1, dt * 26); break;
      case 'caricaAffondo': obj = POSE.caricaAffondo; k = Math.min(1, dt * 40); break;
      case 'affondoD': case 'riposta': obj = this.t < 0.2 ? POSE.affondoDante : mix(POSE.affondoDante, POSE.guardia, clamp((this.t - 0.2) / 0.22, 0, 1)); k = this.t < 0.06 ? Math.min(1, dt * 80) : Math.min(1, dt * 22); break;
      case 'colpoAlto': obj = this.t < 0.04 ? POSE.altoCarica : this.t < 0.16 ? POSE.colpoAlto : mix(POSE.colpoAlto, POSE.guardia, clamp((this.t - 0.16) / 0.16, 0, 1)); k = this.t < 0.04 ? Math.min(1, dt * 60) : Math.min(1, dt * 40); break;
      case 'fendente': obj = this.t < 0.06 ? POSE.fendente : this.t < 0.17 ? POSE.fendenteFine : mix(POSE.fendenteFine, POSE.guardia, clamp((this.t - 0.17) / 0.19, 0, 1)); k = this.t < 0.06 ? Math.min(1, dt * 70) : this.t < 0.17 ? Math.min(1, dt * 34) : Math.min(1, dt * 16); break;
      case 'parata': obj = this.parato > 0 ? { ...POSE.parataColpo, sp: POSE.parataColpo.sp + Math.sin(this.parato * 90) * this.parato * 30 } : POSE.parata; k = Math.min(1, dt * (this.parato > 0 ? 50 : 40)); break;
      case 'colpito': obj = this.spada ? { ...POSE.colpito, sp: 130 } : POSE.colpito; k = Math.min(1, dt * 25); break;
      case 'raccoglie': obj = this.t < 0.25 ? POSE.raccoglie : mix(POSE.raccoglie, POSE.fermo, (this.t - 0.25) / 0.25); k = Math.min(1, dt * 18); break;
      case 'beve': obj = this.t < 0.25 ? mix(POSE.fermo, POSE.beve, this.t / 0.25) : this.t < 0.75 ? POSE.beve : mix(POSE.beve, POSE.fermo, (this.t - 0.75) / 0.2); k = Math.min(1, dt * 18); break;
      case 'morto': obj = POSE.morto; k = Math.min(1, dt * 7); break;
      case 'risorge': obj = this.posaRisorgi || POSE.morto; k = Math.min(1, dt * 6); break;
      default: obj = POSE.fermo;
    }
    if (ug < 1 && !this.spada && GIRA.has(s)) obj = mix(obj, POSE.girata, Math.sin(ug * Math.PI) * 0.8);
    if (this.spada && obj.sp == null && !['sguaina', 'rinfodera'].includes(s)) obj = { ...obj, sp: POSE.guardia.sp };
    this.posa = insegui(this.posa, obj, k);
    return this.posa;
  }
}
