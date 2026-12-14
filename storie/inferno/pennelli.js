/* ============================================================
   pennelli.js — scorciatoie per disegnare le mappe (livelli.js, vie.js).
   r = riga del pavimento su cui si sta in piedi.
   ============================================================ */
export const K = {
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
