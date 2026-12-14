/* ============================================================
   vie.js — le vie in più di ogni cerchio, disegnate sopra le mappe
   di livelli.js (vedi ritoccaMappa): sentieri alti e bassi che si
   ricongiungono, pedane a pressione (q), grate di ferro (J) e
   sigilli da tenere in due con Virgilio (tasto G: «aspetta qui»).
   Regole:
   - una grata con UNA pedana è a tempo (o la tiene Virgilio)
   - una grata con DUE pedane è un sigillo: Dante su una, Virgilio
     sull'altra, e si apre per sempre
   - nessuna via in più è obbligatoria: sono scorciatoie e tesori
     (pozioni w, manufatti a); tools/verifica.mjs controlla tutto
   r = riga su cui si sta in piedi (il pavimento è la riga sotto).
   ============================================================ */
import { K } from './pennelli.js';

export const VIE = {
  /* ANTINFERNO — il sentiero alto sopra la galleria: un sigillo da
     tenere in due (la prima volta che si usa Virgilio), una pozione,
     e le radici per scendere alla riva senza passare dal demonio. */
  antinferno(p) {
    p.fill(66, 15, 71, 15, '=');               // la cengia sopra la rupe
    p.clear(72, 9, 92, 11);                    // il sentiero alto
    K.metti(p, 11, { 76: 'q', 80: 'q', 89: 'w' });
    p.fill(84, 9, 85, 11, 'J');                // il sigillo
    p.put(87, 9, 'v');
    K.radici(p, 93, 11, 27);                   // giù fino alla riva
  },

  /* LIMBO — le catacombe: dalla grotta sotto le radici si passa sotto il
     ponte fino alla sala bassa del castello. Grata a tempo con la pedana
     vicina: si corre (SHIFT) prima che ricada. */
  limbo(p) {
    p.clear(59, 20, 91, 22);
    K.metti(p, 22, { 64: 'q', 78: '!', 84: 'w' });
    p.fill(70, 20, 71, 22, 'J');
    p.put(75, 20, 'v');
    K.radici(p, 90, 18, 22);
  },

  /* LUSSURIA — sotto il cancello della bufera: la pedana è lassù, accanto
     alla lapide; la grata è quaggiù. Da soli non si fa in tempo:
     Virgilio deve restare sulla pedana. */
  lussuria(p) {
    K.radici(p, 116, 12, 17);
    p.clear(117, 15, 131, 17);
    K.radici(p, 131, 12, 17);
    p.put(119, 12, 'q');
    p.fill(124, 15, 125, 17, 'J');
    K.metti(p, 17, { 128: 'w' });
  },

  /* GOLA — sotto il ponte della palude: un sigillo da tenere in due,
     poi la galleria sbuca nella grotta di sotto. */
  gola(p) {
    K.radici(p, 84, 13, 22);
    p.clear(85, 20, 103, 22);
    K.metti(p, 22, { 87: 'q', 91: 'q', 100: 'w' });
    p.fill(95, 20, 96, 22, 'J');
    p.put(98, 20, 'v');
  },

  /* AVARIZIA — il corridoio basso, dove rotola il masso, prosegue oltre le
     radici: una grata a tempo, e in fondo nuove radici risalgono al
     corridoio alto, dall'altra parte del macigno della lapide III. */
  avarizia(p) {
    p.put(86, 12, 'q');
    p.fill(92, 7, 93, 12, 'J');
    K.radici(p, 105, 4, 12);
  },

  /* STIGE — sotto il macigno: dal fango si scende in una galleria con un
     sigillo da tenere in due. */
  stige(p) {
    K.radici(p, 100, 14, 19);
    p.clear(101, 17, 116, 19);
    K.radici(p, 116, 14, 19);
    K.metti(p, 19, { 103: 'q', 107: 'q', 114: 'w' });
    p.fill(110, 17, 111, 19, 'J');
  },

  /* ERESIA — sotto il ponte delle arche: la pedana è sulla strada, tra le
     colonne; la grata è giù nella galleria. La tiene Virgilio. */
  eresia(p) {
    K.radici(p, 79, 13, 22);
    p.clear(80, 21, 90, 22);
    p.put(72, 13, 'q');
    p.fill(85, 21, 86, 22, 'J');
    K.metti(p, 22, { 82: 'w' });
  },

  /* VIOLENZA — sotto la porta del bosco dei suicidi: sigillo in due, e la
     galleria sbuca nella grotta del manufatto, che ha già le sue radici. */
  violenza(p) {
    p.clear(121, 15, 136, 17);
    K.radici(p, 124, 12, 17);                  // tra la lapide e la porta (non sull'albero di Pier delle Vigne)
    K.metti(p, 17, { 122: 'q', 127: 'q' });
    p.fill(131, 15, 132, 17, 'J');
    p.put(134, 15, 'v');
  },

  /* MALEBOLGE — la galleria sotto le bolge: lunga, con lame e spuntoni,
     e una grata a tempo che si apre correndo. */
  malebolge(p) {
    K.radici(p, 162, 10, 24);
    p.clear(163, 22, 181, 24);
    K.radici(p, 181, 10, 24);
    K.metti(p, 24, { 165: 'q', 175: '!', 179: 'w' });
    p.fill(171, 22, 172, 24, 'J');
    p.put(168, 24, '/');
  },

  /* COCITO — sotto la porta di ghiaccio: un sigillo diviso. Una pedana è
     sulla strada, l'altra giù nella galleria: Virgilio resta sopra,
     Dante scende. */
  cocito(p) {
    p.put(70, 12, 'q');
    K.radici(p, 74, 12, 22);
    p.clear(75, 20, 81, 22);
    K.suolo(p, 75, 81, 22, 'I');
    p.put(77, 22, 'q');
    p.fill(79, 20, 80, 22, 'J');
  },
};
