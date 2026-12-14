/* ============================================================
   indovinelli.js — le lapidi che si aprono leggendo i canti.
   La lapide chiede una parola: la risposta non si indovina, si
   trova nei versi del libro dei canti (tasto L), poi si compone
   sulle ruote di lettere della serratura.
   - lapidi: quali lapidi della zona sono di questo tipo (indice
     da sinistra; mai quelle dei personaggi o le speciali)
   - lista: gli indovinelli possibili; ne esce uno per lapide.
       rif    'canto.verso' della terzina dove sta la risposta
              (deve essere nel libro dei canti di quella zona)
       parola la risposta, come è scritta nel verso
       d      la domanda; senza d la lapide mostra il verso con
              la parola mancante («il verso mancante»)
   I versi sono di Dante; le domande sono mie.
   ============================================================ */
export const INDOVINELLI = {
  antinferno: { lapidi: [0], lista: [
    { rif: '3.7', parola: 'speranza' },
    { rif: '3.10', parola: 'oscuro', d: 'Di che colore sono le parole scritte in cima alla porta?' },
    { rif: '3.22', parola: 'stelle', d: 'Com’è l’aria dove risuonano sospiri e pianti? «Sanza…» che cosa?' },
    { rif: '3.82', parola: 'pelo', d: 'Il vecchio che viene per nave è bianco «per antico…»?' }
  ] },
  limbo: { lapidi: [2, 5], lista: [
    { rif: '4.130', parola: 'sanno' },
    { rif: '4.34', parola: 'fede', d: 'Il battesimo è la porta di che cosa?' },
    { rif: '4.106', parola: 'sette', d: 'Quante volte è cerchiato d’alte mura il nobile castello?' },
    { rif: '4.13', parola: 'cieco', d: 'Come chiama Virgilio il mondo in cui scendono? «Il… mondo»' }
  ] },
  lussuria: { lapidi: [1, 4], lista: [
    { rif: '5.136', parola: 'libro' },
    { rif: '5.31', parola: 'bufera', d: 'Che cosa trascina gli spiriti e non si ferma mai?' },
    { rif: '5.40', parola: 'stornei', d: 'A quali uccelli somigliano le anime portate dal vento?' },
    { rif: '5.10', parola: 'coda', d: 'Con che cosa si cinge Minosse per dire il cerchio?' }
  ] },
  gola: { lapidi: [1, 4], lista: [
    { rif: '6.25', parola: 'terra', d: 'Che cosa getta Virgilio nelle bramose canne di Cerbero?' },
    { rif: '6.73', parola: 'avarizia' },
    { rif: '6.13', parola: 'gole', d: 'Cerbero latra con tre… che cosa?' },
    { rif: '6.16', parola: 'vermigli', d: 'Di che colore sono gli occhi di Cerbero?' }
  ] },
  avarizia: { lapidi: [2, 6], lista: [
    { rif: '7.7', parola: 'lupo' },
    { rif: '7.25', parola: 'pesi', d: 'Che cosa voltano gli avari «per forza di poppa»?' },
    { rif: '7.106', parola: 'stige', d: 'Come si chiama la palude dove va il tristo ruscello?' },
    { rif: '7.1', parola: 'chioccia', d: 'Com’è la voce di Pluto?' }
  ] },
  stige: { lapidi: [3, 5], lista: [
    { rif: '8.67', parola: 'dite', d: 'Come si chiama la città che s’appressa?' },
    { rif: '8.61', parola: 'argenti' },
    { rif: '8.4', parola: 'fiammette', d: 'Che cosa vedono porre in cima alla torre, come un segnale?' },
    { rif: '8.70', parola: 'vermiglie', d: 'Di che colore sono le meschite della città?' }
  ] },
  eresia: { lapidi: [0, 5], lista: [
    { rif: '9.88', parola: 'verghetta', d: 'Con che cosa il Messo del cielo apre la porta di Dite?' },
    { rif: '10.13', parola: 'epicuro', d: 'Chi ha qui il suo cimitero, con tutti i suoi seguaci?' },
    { rif: '10.31', parola: 'farinata' },
    { rif: '11.7', parola: 'anastasio', d: 'Quale papa è chiuso nel grande avello con la scritta?' }
  ] },
  violenza: { lapidi: [1, 6], lista: [
    { rif: '14.28', parola: 'neve', d: 'Il fuoco cade sul sabbione come che cosa, «in alpe sanza vento»?' },
    { rif: '13.10', parola: 'arpie', d: 'Chi fa i nidi nella selva dei suicidi?' },
    { rif: '17.1', parola: 'aguzza' },
    { rif: '12.46', parola: 'sangue', d: 'Di che cosa è fatta la riviera dove bollono i violenti?' }
  ] },
  malebolge: { lapidi: [2, 5], lista: [
    { rif: '18.1', parola: 'ferrigno', d: 'Di che colore è la pietra di Malebolge?' },
    { rif: '21.7', parola: 'pece', d: 'Che cosa bolle d’inverno nell’arsenale dei Veneziani?' },
    { rif: '23.64', parola: 'piombo', d: 'Di che cosa sono fatte, dentro, le cappe dorate degli ipocriti?' },
    { rif: '26.118', parola: 'bruti' }
  ] },
  cocito: { lapidi: [2, 6], lista: [
    { rif: '32.22', parola: 'vetro', d: 'A che cosa somiglia il lago ghiacciato, invece che all’acqua?' },
    { rif: '33.73', parola: 'digiuno' },
    { rif: '33.13', parola: 'ruggieri', d: 'Come si chiama l’arcivescovo che Ugolino rode?' },
    { rif: '34.1', parola: 'inferni', d: 'Come finisce il verso latino che apre l’ultimo canto? «Vexilla regis prodeunt…»' }
  ] }
};
