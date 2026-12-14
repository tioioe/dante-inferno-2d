/* ============================================================
   speciali.js — le lapidi speciali di ogni cerchio (indice della
   lapide in ordine da sinistra → tipo). Al posto dell'enigma:
   - 'chiave'     la chiave la porta un demone poco prima (engine/speciali.js)
   - 'coppia'     due mani: Virgilio tiene il pulsante, Dante preme la lapide
   - 'guardiani'  sigillo di sangue: abbattere i demoni segnati
   Le lapidi custodite da un personaggio (incontri.js) si aprono parlando.
   ============================================================ */
export const SPECIALI = {
  antinferno: { 1: 'guardiani' },
  limbo: { 1: 'chiave', 6: 'coppia' },
  lussuria: { 2: 'coppia', 5: 'chiave' },
  gola: { 3: 'chiave', 5: 'coppia' },
  avarizia: { 0: 'coppia', 4: 'chiave' },
  stige: { 2: 'coppia' },
  eresia: { 2: 'chiave', 4: 'coppia' },
  violenza: { 3: 'coppia', 4: 'chiave' },
  malebolge: { 1: 'chiave', 6: 'coppia' },
  cocito: { 1: 'guardiani', 5: 'chiave' }
};
