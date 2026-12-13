/* ============================================================
   livelli.js — le mappe delle zone, disegnate con comandi.
   Legenda in engine/livello.js. Regole di misura (Dante è alto 1,7):
   - salto da fermo: si aggrappa a bordi fino a 3 blocchi più in alto
   - salto in corsa: supera buche larghe 3 (4 aggrappandosi al bordo)
   - caduta: fino a 3 blocchi nessun danno, fino a 6 danno, oltre si muore;
     appendersi al bordo (GIÙ) e lasciarsi cadere toglie quasi 2 blocchi
   - parete scalabile '|': la cella più alta sta UNA riga sopra il pavimento d'arrivo
   Per vedere una mappa in testo: node tools/mappa.mjs antinferno
   ============================================================ */
import { disegnaMappa } from '../../engine/livello.js';

/* ---------------- ANTINFERNO ---------------- */
export const ANTINFERNO = {
  righe: disegnaMappa(124, 34, p => {
    p.fill(0, 0, 123, 33, '#');
    // A — la porta dell'Inferno
    p.clear(2, 5, 12, 17);
    p.fill(10, 5, 13, 14, 'B');                 // architrave della porta
    p.fill(11, 15, 12, 17, 'D');                // battenti
    p.put(4, 17, 'S'); p.put(8, 17, '?'); p.put(3, 17, 't'); p.put(9, 17, 't');
    // B — la piana degli ignavi
    p.clear(13, 6, 47, 17);
    p.clear(21, 18, 22, 21); p.put(21, 21, '^'); p.put(22, 21, '^');      // fossa con spuntoni (larga 2)
    p.fill(28, 15, 39, 15, '=');                 // prima cengia
    p.fill(35, 12, 45, 12, '=');                 // seconda cengia (vicolo cieco con l'insegna)
    p.put(44, 11, 'a'); p.put(41, 11, 'e');
    p.put(41, 18, 'x'); p.put(42, 18, 'x'); p.put(43, 18, 'x'); p.clear(41, 19, 43, 20);   // pavimento che crolla su un fosso
    p.put(26, 15, 'e'); p.put(33, 14, 'e');
    p.put(32, 17, 'w'); p.put(16, 17, 't'); p.put(30, 17, 't'); p.put(18, 17, 'n'); p.put(37, 17, 'n');
    p.put(46, 17, '?');
    // C — il burrone e il ponte
    p.clear(48, 6, 53, 29); p.fill(48, 18, 53, 18, 'P');
    for (let x = 48; x <= 53; x++) p.put(x, 29, '^');
    // D — il demonio, la rupe con le radici, il cunicolo cieco
    p.clear(54, 6, 65, 17);
    p.put(56, 17, 'k'); p.put(60, 17, 'E'); p.put(64, 17, 'w'); p.put(58, 17, 't');
    p.clear(66, 7, 71, 27);                      // la rupe (vuoto fino al fondo)
    for (let y = 17; y <= 27; y++) p.put(66, y, '|');
    p.clear(56, 25, 65, 27);                     // cunicolo cieco a sinistra
    p.put(57, 27, 'a'); p.put(59, 27, 's'); p.put(61, 27, '/');
    p.put(69, 27, 'k'); p.put(70, 27, 't');
    // galleria verso il fiume (soffitto basso)
    p.clear(72, 24, 92, 27);
    p.put(76, 27, '!'); p.put(77, 27, '!'); p.put(78, 24, 'v'); p.put(86, 24, 'v');
    p.put(84, 27, 'E'); p.put(90, 27, 'w'); p.put(81, 27, 't'); p.put(91, 27, 't');
    // E — la riva d'Acheronte
    p.clear(93, 10, 122, 27);
    p.fill(96, 28, 100, 28, '=');                // il pontile
    p.fill(101, 28, 122, 29, '~');               // il fiume
    p.put(99, 27, '?'); p.put(95, 27, 'n'); p.put(94, 27, 't');
  }),
  lapidi: [{}, {}, { tipo: 'barca' }],
  fondo: null
};

/* ---------------- CERCHIO I — LIMBO ---------------- */
export const LIMBO = {
  righe: disegnaMappa(178, 40, p => {
    p.fill(0, 0, 177, 39, '#');
    // la proda: Dante si risveglia sull'orlo della valle
    p.clear(2, 4, 11, 9);
    p.fill(12, 7, 13, 9, 'O');                   // macigno (lapide I)
    p.clear(14, 4, 20, 9);
    p.clear(21, 4, 24, 11);
    p.clear(25, 4, 31, 13);
    p.put(3, 9, 'S'); p.put(9, 9, '?'); p.put(6, 9, 't'); p.put(17, 9, 'n');
    // bivio I: sopra la strada giusta, sotto un corridoio cieco
    p.clear(25, 6, 47, 13);
    for (let y = 13; y <= 22; y++) p.put(32, y, '|');
    p.clear(30, 20, 58, 22); for (let y = 20; y <= 22; y++) p.put(32, y, '|');
    p.put(36, 22, 'w'); p.put(35, 22, 's'); p.put(44, 22, '!'); p.put(50, 22, 'o'); p.put(57, 22, 'a');
    p.put(28, 13, 't'); p.put(40, 13, 'e'); p.put(45, 13, 't'); p.put(46, 13, '?');
    // il burrone col ponte (lapide II)
    p.clear(48, 6, 53, 13); p.fill(48, 14, 53, 14, 'P'); p.clear(48, 15, 53, 17);
    for (let x = 48; x <= 53; x++) p.put(x, 17, '^');
    p.clear(54, 6, 70, 13);
    p.put(56, 13, 'k'); p.put(60, 13, 't'); p.put(63, 13, 'E'); p.put(66, 13, 'a');
    // passaggio basso con la lama
    p.fill(67, 6, 69, 11, '#'); p.put(68, 13, '/');
    p.clear(71, 6, 75, 13); p.put(71, 13, 'w');
    p.fill(73, 14, 75, 14, 'x'); p.clear(73, 15, 75, 16);
    // bivio II: in alto le cenge (vicolo cieco), in basso la rupe
    p.clear(76, 3, 92, 13);
    p.clear(87, 3, 92, 18);
    p.fill(82, 11, 86, 11, '='); p.fill(87, 8, 92, 8, '=');
    p.put(89, 7, 'w'); p.put(91, 7, 'a'); p.put(80, 13, 'k');
    // la valle dei sospiri
    p.clear(87, 13, 111, 18);
    p.fill(98, 13, 99, 15, 'B'); p.fill(98, 16, 99, 18, 'D');
    p.put(94, 18, 't'); p.put(95, 18, '?'); p.put(100, 18, 'n'); p.put(101, 18, 't'); p.put(103, 18, 'k');
    p.put(105, 18, 'e'); p.put(106, 18, '!'); p.put(109, 18, 'w');
    // bivio III: le radici salgono alla strada; sotto, una galleria cieca
    p.clear(112, 9, 140, 13);
    for (let y = 13; y <= 18; y++) p.put(112, y, '|');
    p.clear(113, 16, 135, 18);
    p.put(120, 16, 'v'); p.put(126, 18, 'o'); p.put(130, 18, 's'); p.put(133, 18, 'w'); p.put(134, 18, 'a');
    p.put(115, 13, 'k'); p.put(120, 13, 't');
    p.put(126, 13, '?'); p.fill(129, 11, 130, 13, 'O'); p.fill(129, 9, 130, 10, '#');
    p.put(135, 13, 'C'); p.put(139, 13, '?');
    // il bel fiumicello (ponte, lapide V)
    p.clear(141, 9, 146, 13); p.fill(141, 14, 146, 14, 'P'); p.fill(141, 15, 146, 16, '~');
    // il nobile castello: prato, mura e porte
    p.clear(147, 4, 175, 13);
    for (let x = 147; x <= 175; x++) p.put(x, 13, '_');
    p.fill(152, 4, 153, 10, 'B'); p.fill(152, 11, 153, 13, 'G');
    p.fill(162, 4, 163, 10, 'B'); p.fill(162, 11, 163, 13, 'G');
    p.put(148, 13, 't'); p.put(149, 13, '?'); p.put(156, 13, 'k'); p.put(157, 13, 'w');
    p.put(159, 13, '?'); p.put(160, 13, 'n'); p.put(165, 13, 't');
    p.fill(166, 11, 169, 11, '='); p.fill(170, 8, 173, 8, '='); p.put(172, 7, 'a');
    p.put(174, 13, 'X');
  }),
  fondo: null
};


/* ============================================================
   Pezzi riutilizzabili per i cerchi II–IX.
   r = riga su cui poggiano i piedi (il pavimento è la riga r+1).
   ============================================================ */
const K = {
  /* stanza vuota da x0 a x1, alta `alto` righe sopra il pavimento */
  stanza(p, x0, x1, r, alto = 6) { p.clear(x0, r - alto + 1, x1, r); },
  /* porta (D), cancello (G) o macigno (O) largo 2 che chiude tutta l'altezza */
  varco(p, x, r, alto, tipo = 'D') {
    p.fill(x, r - alto - 1, x + 1, r - 3, tipo === 'O' ? '#' : 'B');
    p.fill(x, r - 2, x + 1, r, tipo);
  },
  /* buca: vuota sotto il pavimento per `prof` righe, in fondo spuntoni o liquido */
  buca(p, x0, x1, r, prof = 7, fondo = '^') {
    p.clear(x0, r + 1, x1, r + prof);
    if (fondo === '~') p.fill(x0, r + prof - 1, x1, r + prof, '~'); else p.fill(x0, r + prof, x1, r + prof, fondo);
  },
  /* ponte (P) su una buca: compare con la risposta giusta */
  ponte(p, x0, x1, r, prof = 7, fondo = '^') { K.buca(p, x0, x1, r, prof, fondo); p.fill(x0, r + 1, x1, r + 1, 'P'); },
  /* radici '|' da una riga in alto (dove si sta in piedi sopra) a una in basso */
  radici(p, x, rSu, rGiu) { for (let y = rSu; y <= rGiu; y++) p.put(x, y, '|'); },
  /* pavimento di un materiale (fango, ghiaccio, lastre) */
  suolo(p, x0, x1, r, c) { p.fill(x0, r + 1, x1, r + 1, c); },
  /* più cose sulla stessa riga: K.metti(p, r, { 12: 't', 15: '?' }) */
  metti(p, r, m) { for (const [x, c] of Object.entries(m)) p.put(+x, r, c); }
};

/* ---------------- CERCHIO II — LUSSURIOSI (Canto V) ----------------
   Minosse giudica all'ingresso; poi la bufera che non resta mai:
   raffiche che spingono a destra e a sinistra, con pause di calma
   in cui saltare. La ruina, i voli degli stornelli, Paolo e Francesca. */
export const LUSSURIA = {
  righe: disegnaMappa(196, 34, p => {
    p.fill(0, 0, 195, 33, '#');
    // il tribunale di Minosse
    K.stanza(p, 2, 30, 12, 7);
    K.varco(p, 13, 12, 7, 'D');
    K.metti(p, 12, { 3: 'S', 5: 't', 10: '?', 16: 'k', 21: 'C', 24: 'n', 26: 'n', 28: 't', 29: 'w' });
    // l'abisso della bufera: isole di roccia sospese
    p.clear(31, 4, 56, 30); p.fill(31, 30, 56, 30, '^');
    p.fill(31, 13, 35, 15); p.fill(38, 13, 42, 15); p.fill(46, 12, 50, 14);
    K.metti(p, 11, { 48: '?' });
    p.fill(51, 12, 56, 12, 'P');
    K.stanza(p, 57, 64, 11, 8);
    // giù per le radici: la grotta cieca col libro
    K.stanza(p, 58, 72, 20, 4);
    K.radici(p, 62, 11, 20);
    K.metti(p, 20, { 59: 'w', 66: 'e', 67: '!', 68: '!', 71: 'a' });
    // la ruina: si sale a gradoni nel vento
    K.stanza(p, 65, 98, 11, 10);
    p.fill(68, 9, 71, 11); p.fill(72, 6, 98, 11);
    K.metti(p, 5, { 80: 't', 84: '?', 92: 'o', 96: 't' });
    K.varco(p, 87, 5, 4, 'O');
    // giù per le radici nella galleria degli stornelli
    p.clear(99, 2, 99, 12); K.radici(p, 99, 6, 12);
    K.stanza(p, 100, 130, 12, 6);
    K.metti(p, 12, { 102: 'k', 106: 't', 110: 'e', 113: '!', 114: '!', 118: 'e', 121: '?', 126: 't', 129: 'w' });
    K.varco(p, 124, 12, 6, 'G');
    // su per le radici: la stanza di Semiramide (vicolo cieco)
    K.stanza(p, 103, 116, 4, 4); K.radici(p, 108, 4, 12);
    K.metti(p, 4, { 105: 'w', 111: 'e', 115: 'a' });
    // il ponte che crolla sopra le punte
    K.stanza(p, 131, 162, 12, 8);
    K.buca(p, 137, 146, 12, 9); p.fill(137, 13, 146, 13, 'x');
    K.metti(p, 12, { 133: 'k', 149: 'n', 152: '?', 160: 'o' });
    K.varco(p, 155, 12, 8, 'D');
    // sopra la galleria: una cengia con lo specchio
    p.fill(137, 8, 146, 8, '='); K.metti(p, 7, { 145: 'a' });
    p.fill(134, 10, 136, 10, '=');
    // Paolo e Francesca
    K.stanza(p, 163, 194, 12, 9);
    K.metti(p, 12, { 165: 't', 168: 'n', 170: 'n', 172: '?', 184: 'k', 186: '?', 193: 'X' });
    K.ponte(p, 175, 181, 12, 10);
    K.varco(p, 189, 12, 9, 'D');
    p.fill(163, 10, 164, 10, '='); p.fill(165, 8, 170, 8, '='); K.metti(p, 7, { 169: 'a' });
  }),
  fondo: null
};

/* acquitrino: liquido sotto la riga r da x0 a x1, con isole [x0, x1, materiale] */
function acquitrino(p, x0, x1, r, isole) {
  p.fill(x0, r + 1, x1, r + 2, '~');
  for (const [a, b, c] of isole) p.fill(a, r + 1, b, r + 1, c || '#');
}

/* ---------------- CERCHIO III — GOLOSI (Canto VI) ----------------
   Pioggia eterna e grandine, fango che rallenta (niente salto in corsa),
   pozze di melma mortali, Cerbero a tre teste, Ciacco. */
export const GOLA = {
  righe: disegnaMappa(192, 36, p => {
    p.fill(0, 0, 191, 35, '#');
    K.stanza(p, 2, 20, 13, 7);
    K.metti(p, 13, { 3: 'S', 5: 't', 11: '?' });
    K.varco(p, 14, 13, 7, 'G');
    // la tana di Cerbero
    K.stanza(p, 16, 60, 13, 8);
    K.suolo(p, 30, 50, 13, '%');
    K.metti(p, 13, { 18: 'w', 20: 'k', 24: 't', 44: 'C', 55: '?' });
    K.metti(p, 6, { 33: 'g', 50: 'g' });
    K.varco(p, 57, 13, 8, 'D');
    K.stanza(p, 22, 32, 3, 3); K.radici(p, 27, 3, 13);
    K.metti(p, 3, { 31: 'a' });
    // il campo delle ombre distese nel fango
    K.stanza(p, 59, 100, 13, 7);
    p.fill(61, 14, 66, 14, '%'); p.fill(67, 14, 67, 15, '~');
    p.fill(73, 14, 75, 15, '~'); p.fill(76, 14, 80, 14, '%'); p.fill(81, 14, 81, 15, '~');
    K.metti(p, 13, { 63: 'n', 70: 'n', 77: 'n', 79: 'o', 84: 't', 86: 'n', 88: '?' });
    K.metti(p, 7, { 70: 'g', 84: 'g' });
    K.ponte(p, 91, 97, 13, 5, '~');
    // il terrapieno: in alto la coppa (vicolo cieco), giù per le radici
    K.stanza(p, 98, 110, 13, 7);
    p.fill(106, 11, 110, 11, '='); K.metti(p, 10, { 109: 'a' });
    // la galleria sotto il fango
    K.stanza(p, 103, 146, 22, 5);
    K.radici(p, 104, 13, 22);
    K.metti(p, 22, { 107: 'k', 110: 'w', 118: '!', 119: '!', 122: 'E', 126: '?', 143: '!', 145: 'a' });
    K.metti(p, 18, { 114: 'v', 136: 'v' });
    K.varco(p, 129, 22, 5, 'G');
    // di nuovo su, sotto la pioggia
    K.stanza(p, 135, 190, 9, 7);
    K.radici(p, 141, 9, 22);
    p.fill(146, 10, 151, 10, '%');
    K.metti(p, 9, { 138: 't', 148: 'o', 152: '?', 162: 'a', 166: '?', 171: 'n', 178: 'k', 182: '?', 189: 'X' });
    K.metti(p, 3, { 145: 'g', 168: 'g', 178: 'g' });
    K.varco(p, 155, 9, 7, 'O');
    p.fill(158, 7, 163, 7, '='); p.put(162, 9, ' '); K.metti(p, 6, { 162: 'a' });
    p.fill(160, 10, 161, 11, '~');
    K.ponte(p, 169, 175, 9, 6, '~');
    K.varco(p, 185, 9, 7, 'D');
  }),
  fondo: null
};

/* ---------------- CERCHIO IV — AVARI E PRODIGHI (Canto VII) ----------------
   «Pape Satàn, pape Satàn aleppe!»: Pluto alla porta. Corridoi dove i massi
   rotolano avanti e indietro («voltando pesi per forza di poppa»): si salta
   sopra o si aspetta nelle nicchie. La sala della Fortuna. */
export const AVARIZIA = {
  righe: disegnaMappa(200, 34, p => {
    p.fill(0, 0, 199, 33, '#');
    K.stanza(p, 2, 26, 12, 7);
    K.metti(p, 12, { 3: 'S', 5: 't', 10: '?', 16: 'k', 20: 'C', 24: 't' });
    K.varco(p, 13, 12, 7, 'D');
    // il mezzo cerchio degli avari: tre corsie, un masso ciascuna
    K.stanza(p, 27, 72, 12, 6);
    p.put(44, 12, '#'); p.put(58, 12, '#');
    p.fill(38, 10, 40, 10, '='); p.fill(51, 10, 53, 10, '='); p.fill(64, 10, 66, 10, '=');
    K.metti(p, 12, { 35: 'r', 50: 'r', 63: 'r', 69: '?' });
    K.metti(p, 9, { 52: 'a' });
    K.varco(p, 71, 12, 6, 'G');
    // l'altro mezzo cerchio, dei prodighi: in basso un vicolo cieco con la borsa
    K.stanza(p, 73, 110, 12, 6);
    p.put(90, 12, '#');
    K.metti(p, 12, { 75: 'w', 82: 'r', 100: 'r', 108: 'a' });
    K.stanza(p, 76, 140, 4, 4);
    K.radici(p, 78, 4, 12);
    K.metti(p, 4, { 80: 'k', 86: 't', 96: '?', 110: 'o', 118: 'r', 124: '?' });
    p.put(114, 4, '#'); p.put(122, 4, '#');
    K.varco(p, 99, 4, 3, 'O');
    K.ponte(p, 127, 133, 4, 8);
    // la sala della Fortuna
    K.stanza(p, 136, 198, 14, 8);
    K.radici(p, 139, 4, 14);
    p.put(156, 14, '#'); p.put(170, 14, '#');
    p.fill(146, 12, 150, 12, '='); K.metti(p, 11, { 149: 'a' });
    K.metti(p, 14, { 142: 'k', 144: 'w', 152: 'E', 162: 'r', 172: '?', 180: '?', 192: '?', 197: 'X' });
    K.varco(p, 175, 14, 8, 'D');
    K.ponte(p, 183, 189, 14, 7);
    K.varco(p, 194, 14, 8, 'G');
  }),
  fondo: null
};

/* ---------------- CERCHIO V — IRACONDI E ACCIDIOSI (Canti VII–VIII) ----------------
   La palude Stigia: isole di roccia e di fango (alcune affondano), gli iracondi
   che si percuotono, la torre dei segnali, Filippo Argenti, la barca di Flegiàs. */
export const STIGE = {
  righe: disegnaMappa(196, 36, p => {
    p.fill(0, 0, 195, 35, '#');
    K.stanza(p, 2, 24, 14, 8);
    K.metti(p, 14, { 3: 'S', 5: 't', 10: '?', 17: 'k', 20: 'w' });
    K.varco(p, 13, 14, 8, 'D');
    // la palude
    K.stanza(p, 25, 80, 14, 9);
    acquitrino(p, 29, 65, 14, [[31, 34], [38, 40, '%'], [42, 45], [49, 52, 'x'], [55, 58], [62, 64, '%']]);
    K.metti(p, 14, { 26: 't', 43: 'n', 57: 'o', 68: 'n', 70: '?' });
    K.varco(p, 73, 14, 9, 'G');
    // la torre delle due fiammette
    K.stanza(p, 75, 120, 14, 9);
    p.clear(80, 1, 92, 5); p.fill(85, 4, 90, 4, '='); K.radici(p, 84, 3, 14);
    K.metti(p, 3, { 87: 't', 89: 'a', 91: 't' });
    p.fill(95, 15, 105, 15, '%');
    K.metti(p, 14, { 100: 'o', 108: '?' });
    K.varco(p, 111, 14, 9, 'O');
    // la seconda palude e Filippo Argenti
    K.stanza(p, 113, 160, 14, 9);
    acquitrino(p, 118, 149, 14, [[121, 123, 'x'], [126, 129], [133, 136, '%'], [138, 141], [145, 147, 'x']]);
    K.metti(p, 14, { 115: 't', 140: 'a', 151: 'k', 154: 'C', 157: '?' });
    K.varco(p, 159, 14, 9, 'D');
    // davanti alle mura di Dite: il pontile di Flegiàs
    K.stanza(p, 161, 194, 14, 9);
    K.metti(p, 14, { 163: 't', 165: '?', 178: '?', 184: 'k', 190: '?' });
    K.ponte(p, 168, 174, 14, 5, '~');
    K.varco(p, 181, 14, 9, 'G');
    p.fill(186, 15, 194, 16, '~'); p.fill(186, 15, 191, 15, '=');
  }),
  lapidi: [{}, {}, {}, {}, {}, {}, { tipo: 'barca' }],
  fondo: null
};

/* ---------------- CERCHIO VI — ERETICI (Canti IX–XI) ----------------
   La porta di Dite aperta dal messo celeste, le Furie, il campo degli
   avelli infuocati («tra gli avelli fiamme erano sparte»), Farinata. */
export const ERESIA = {
  righe: disegnaMappa(196, 36, p => {
    p.fill(0, 0, 195, 35, '#');
    K.stanza(p, 2, 30, 13, 9);
    K.metti(p, 13, { 3: 'S', 6: 't', 10: '?', 16: 'k', 20: 'e', 26: 'e', 29: 't' });
    K.varco(p, 13, 13, 9, 'D');
    // il campo degli avelli
    K.stanza(p, 31, 90, 13, 8);
    for (const x of [34, 42, 50, 58, 66, 74]) p.fill(x, 12, x + 2, 13, 'B');
    for (const x of [39, 47, 55, 63, 71]) p.put(x, 13, '*');
    p.fill(45, 9, 49, 9, '='); K.metti(p, 8, { 48: 'a' });
    K.metti(p, 11, { 59: 'o' });
    K.metti(p, 13, { 78: 't', 80: '?' });
    K.ponte(p, 83, 89, 13, 6);
    // sopra, un vicolo cieco; sotto, la cripta
    K.stanza(p, 90, 100, 13, 8);
    K.metti(p, 13, { 99: 'a' });
    K.stanza(p, 91, 140, 22, 5);
    K.radici(p, 93, 13, 22);
    K.metti(p, 22, { 96: 'k', 98: 'w', 104: '/', 110: '!', 111: '!', 118: 'E', 124: '?' });
    K.varco(p, 127, 22, 5, 'G');
    // l'orlo della ripa, col puzzo dell'abisso
    K.stanza(p, 132, 196 - 2, 12, 8);
    K.radici(p, 138, 12, 22);
    p.fill(153, 11, 154, 12, 'B'); p.fill(155, 8, 159, 8, '='); K.metti(p, 7, { 158: 'a' });
    for (const x of [142, 167, 171]) p.put(x, 12, '*');
    K.metti(p, 12, { 134: 't', 146: '?', 160: '?', 172: 'k', 176: '?', 182: 'o', 186: '?', 192: 'X' });
    K.varco(p, 149, 12, 8, 'O');
    K.ponte(p, 163, 169, 12, 7);
    K.varco(p, 179, 12, 8, 'D');
    K.varco(p, 189, 12, 8, 'G');
  }),
  fondo: null
};

/* ---------------- CERCHIO VII — VIOLENTI (Canti XII–XVII) ----------------
   La ruina e il Minotauro; il Flegetonte di sangue bollente da guadare;
   la selva dei suicidi con le Arpie; il sabbione sotto la pioggia di fuoco. */
export const VIOLENZA = {
  righe: disegnaMappa(210, 38, p => {
    p.fill(0, 0, 209, 37, '#');
    K.stanza(p, 2, 30, 12, 8);
    K.metti(p, 12, { 3: 'S', 5: 't', 9: '?', 16: 'k', 22: 'C', 28: 't' });
    K.varco(p, 12, 12, 8, 'O');
    // il Flegetonte: guado di sassi nel sangue
    K.stanza(p, 31, 80, 12, 8);
    acquitrino(p, 41, 72, 12, [[44, 46], [50, 52, 'x'], [56, 58], [62, 63], [67, 69]]);
    K.metti(p, 12, { 33: 't', 38: 'w', 76: 'E', 77: '?' });
    K.varco(p, 79, 12, 8, 'G');
    // la selva dei suicidi: tronchi da scalare, rami, Arpie
    K.stanza(p, 81, 130, 12, 11);
    K.radici(p, 90, 4, 12); K.radici(p, 104, 3, 12); K.radici(p, 118, 4, 12);
    p.fill(86, 5, 89, 5, '='); p.fill(91, 5, 94, 5, '='); p.fill(100, 4, 103, 4, '='); p.fill(105, 4, 108, 4, '='); p.fill(114, 5, 117, 5, '=');
    K.metti(p, 4, { 87: 'a' });
    K.metti(p, 12, { 84: 'k', 96: '!', 97: '!', 110: '!', 111: '!', 122: '?' });
    K.metti(p, 8, { 98: 'e', 112: 'e' });
    K.varco(p, 125, 12, 10, 'D');
    // il sabbione: falde di fuoco dal cielo
    K.stanza(p, 127, 180, 12, 8);
    K.metti(p, 5, { 135: 'g', 146: 'g', 158: 'g', 168: 'g' });
    K.metti(p, 12, { 130: 'n', 140: 'n', 150: '?', 162: 'E', 166: 'n', 172: '?' });
    K.stanza(p, 137, 146, 17, 4); K.radici(p, 145, 12, 17);
    K.metti(p, 17, { 139: 'a', 141: 'w' });
    K.ponte(p, 153, 159, 12, 7);
    K.varco(p, 175, 12, 8, 'G');
    // l'orlo del burrone, dove sale Gerione
    K.stanza(p, 177, 208, 12, 8);
    K.metti(p, 12, { 182: 'k', 185: '?', 196: '?', 205: 'a', 207: 'X' });
    K.varco(p, 188, 12, 8, 'D');
    K.ponte(p, 199, 203, 12, 8);
  }),
  fondo: null
};

/* ---------------- CERCHIO VIII — MALEBOLGE (Canti XVIII–XXX) ----------------
   Dieci fosse attraversate da ponti di pietra: pece bollente, Malebranche
   coi raffi, il ponte rotto della sesta bolgia (si scende e si risale),
   le fiamme dei consiglieri fraudolenti, il pozzo dei giganti. */
export const MALEBOLGE = {
  righe: disegnaMappa(214, 34, p => {
    p.fill(0, 0, 213, 33, '#');
    K.stanza(p, 2, 211, 10, 7);
    K.metti(p, 10, { 3: 'S', 5: 't', 9: '?', 16: 'k' });
    K.varco(p, 12, 10, 7, 'G');
    // I e II bolgia: ruffiani e lusinghieri
    K.buca(p, 21, 27, 10, 10, '~'); p.fill(21, 11, 27, 11, '=');
    p.fill(31, 8, 34, 8, '='); K.metti(p, 7, { 33: 'a' });
    K.metti(p, 10, { 32: 'E' });
    K.buca(p, 36, 42, 10, 10, '~'); p.fill(36, 11, 42, 11, 'x');
    // III bolgia: simoniaci
    K.metti(p, 10, { 46: 't', 48: '?' });
    K.ponte(p, 51, 57, 10, 10, '~');
    K.metti(p, 10, { 60: '*', 62: 'w', 64: '*' });
    // IV bolgia: indovini
    K.buca(p, 66, 72, 10, 10, '~'); p.fill(66, 11, 72, 11, '=');
    K.metti(p, 10, { 76: 'o' });
    // V bolgia: barattieri nella pece, i Malebranche
    K.buca(p, 80, 90, 10, 10, '~'); p.fill(80, 11, 90, 11, '=');
    K.metti(p, 10, { 84: 'E', 93: 'k', 95: 'C', 98: '?' });
    K.varco(p, 101, 10, 7, 'D');
    // VI bolgia: il ponte è rotto, si scende tra gli ipocriti
    p.clear(105, 11, 115, 19);
    K.radici(p, 105, 10, 19);
    K.metti(p, 19, { 108: 'a', 109: 'n', 110: '?' });
    K.metti(p, 19, { 107: 'o' });
    K.varco(p, 113, 19, 7, 'G');
    K.radici(p, 115, 10, 19);
    // VII bolgia: ladri; VIII: consiglieri fraudolenti nelle fiamme
    K.metti(p, 10, { 118: 'w' });
    K.buca(p, 120, 128, 10, 10, '~'); p.fill(120, 11, 128, 11, '=');
    K.metti(p, 10, { 130: 'o', 132: '?' });
    K.ponte(p, 135, 143, 10, 10, '~');
    p.fill(145, 8, 148, 8, '='); K.metti(p, 7, { 147: 'a' });
    K.metti(p, 10, { 146: '*', 150: '*' });
    // IX bolgia: seminatori di discordia; X: falsari
    K.buca(p, 153, 160, 10, 10, '~'); p.fill(153, 11, 160, 11, 'x');
    K.metti(p, 10, { 163: 'E', 166: '?' });
    K.ponte(p, 169, 176, 10, 10, '~');
    // il pozzo dei giganti
    p.fill(188, 8, 191, 8, '='); K.metti(p, 7, { 190: 'a' });
    K.metti(p, 10, { 178: 't', 180: 'k', 182: 'w', 185: 'o', 195: '?', 205: 't', 210: 'X' });
    K.varco(p, 198, 10, 7, 'D');
  }),
  fondo: null
};

/* ---------------- CERCHIO IX — COCITO (Canti XXXI–XXXIII) ----------------
   Il lago gelato: ghiaccio che scivola, crepacci, il vento gelido delle ali
   di Lucifero contro, ghiaccioli che cadono. Caina, Antenora (Ugolino),
   Tolomea, Giudecca. */
export const COCITO = {
  righe: disegnaMappa(200, 36, p => {
    p.fill(0, 0, 199, 35, '#');
    K.stanza(p, 2, 30, 12, 7);
    K.suolo(p, 18, 30, 12, 'I');
    K.metti(p, 12, { 3: 'S', 6: 't', 10: '?', 17: 'k', 24: 'n', 27: 'n' });
    K.varco(p, 13, 12, 7, 'G');
    // Caina: crepacci nel ghiaccio
    K.stanza(p, 31, 80, 12, 8);
    K.suolo(p, 31, 80, 12, 'I');
    for (const [a, b] of [[38, 40], [47, 48], [56, 58], [66, 67]]) K.buca(p, a, b, 12, 8);
    K.metti(p, 5, { 44: 'v', 62: 'v' });
    K.metti(p, 12, { 34: 'n', 52: 'o', 60: 'n', 72: 'o', 76: '?' });
    K.varco(p, 79, 12, 8, 'D');
    // Antenora: in superficie un vicolo cieco, sotto la galleria di ghiaccio
    K.stanza(p, 81, 100, 12, 8);
    K.suolo(p, 81, 100, 12, 'I');
    K.metti(p, 12, { 90: 'n', 91: 'n', 98: 'a' });
    K.stanza(p, 82, 130, 22, 5);
    K.radici(p, 84, 12, 22);
    K.metti(p, 22, { 88: 'k', 90: 'w', 96: '!', 104: '?', 118: '?', 127: 'a' });
    K.metti(p, 18, { 112: 'v' });
    K.varco(p, 107, 22, 5, 'O');
    K.ponte(p, 120, 124, 22, 6);
    // Tolomea
    K.stanza(p, 126, 170, 12, 8);
    K.radici(p, 129, 12, 22);
    K.suolo(p, 131, 170, 12, 'I');
    p.fill(131, 10, 135, 10, '='); K.metti(p, 9, { 134: 'a' });
    K.metti(p, 5, { 138: 'v', 163: 'v' });
    K.metti(p, 12, { 140: 'o', 146: 'k', 150: '?', 164: 'o' });
    K.ponte(p, 153, 159, 12, 8);
    // Giudecca: le anime tutte coperte dal ghiaccio, e davanti Lucifero
    K.stanza(p, 171, 198, 12, 8);
    K.suolo(p, 171, 198, 12, 'I');
    K.metti(p, 12, { 172: 'n', 175: '?', 184: 'k', 188: '?', 197: 'X' });
    K.varco(p, 178, 12, 8, 'G');
    K.varco(p, 191, 12, 8, 'D');
  }),
  fondo: null
};

/* tutte le mappe per nome (per tools/verifica.mjs) */
export const MAPPE = { antinferno: ANTINFERNO, limbo: LIMBO, lussuria: LUSSURIA, gola: GOLA, avarizia: AVARIZIA, stige: STIGE, eresia: ERESIA, violenza: VIOLENZA, malebolge: MALEBOLGE, cocito: COCITO };
