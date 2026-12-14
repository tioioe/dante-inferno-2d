/* ============================================================
   storia.js — la storia "Inferno" per il motore del Cammino.
   Il motore (engine/) non sa nulla di Dante: tutto ciò che è
   Divina Commedia sta in questa cartella. Per una nuova storia
   (Purgatorio, Paradiso, altro) si crea un'altra cartella così.
   ============================================================ */
import { ANTINFERNO, LIMBO, LUSSURIA, GOLA, AVARIZIA, STIGE, ERESIA, VIOLENZA, MALEBOLGE, COCITO } from './livelli.js';
import { DOMANDE, LUCIFERO, USCITA } from './domande.js';
import { NASTRO } from './nastro.js';
import { VOCE } from './voce.js';
import { INCONTRI, MINACCE } from './incontri.js';
import { SPECIALI } from './speciali.js';
import { INDOVINELLI } from './indovinelli.js';
import { sfondoAntinferno, sfondoLimbo, sfondoLussuria, sfondoGola, sfondoAvarizia, sfondoStige, sfondoEresia, sfondoViolenza, sfondoMalebolge, sfondoCocito } from './sfondi.js';
import { scenaBarca, apriImbuto, scenaLucifero, scenaUscita, scenaPurgatorio } from './scene3d.js';

/* il nastro completo: le terzine scelte più tutti i versi delle lapidi, di Lucifero
   e dell'uscita, in ordine di canto; a ogni terzina senza registrazione si dà
   la voce neurale generata da tools/voce_neurale.py (storie/inferno/voce.js) */
function nastroCompleto() {
  const tutte = [...NASTRO];
  for (const lista of [...Object.values(DOMANDE), LUCIFERO]) for (const d of lista) if (d.versi && typeof d.versi === 'object') tutte.push(d.versi);
  tutte.push(USCITA);
  const visti = new Set(), nastro = [];
  for (const t of tutte) {
    const k = t.c + '.' + t.n;
    if (!t.a && VOCE[k]) { t.a = VOCE[k].a; t.l = VOCE[k].l; }
    if (!visti.has(k)) { visti.add(k); nastro.push(t); }
  }
  return nastro.sort((a, b) => a.c - b.c || a.n - b.n);
}

const TEMA_BASE = {
  cielo: ['#0b0506', '#1c0b08'], lontano: '#160a09', medio: '#211009',
  roccia: '#3e2c26', rocciaScura: '#160e0c', rocciaChiara: '#6e5546', bordo: '#8a6248', bordoChiaro: '#b8896a',
  lastra: '#665448', mattone: '#4a2c24', lapide: '#6a5a50', buio: 0.62, buioCol: '8,3,3', luceDante: 5.5,
  braceLontana: 'rgba(255,90,30,.18)', nebbia: null,
  // l'aspetto infernale: vene di magma nella roccia, calore dal basso, cenere, cascate di lava lontane, catene e ossa
  vene: '255,90,30', quanteVene: 0.22, calore: '255,70,20', caloreA: 0.14, cenere: 40, cascate: true, catene: true, ossa: true
};

export const STORIA = {
  id: 'inferno',
  titolo: 'Inferno',
  sottotitolo: 'Il Cammino',
  cantica: 'Prima Cantica',
  minutiMax: 99,
  nastro: nastroCompleto(),
  prossima: { titolo: 'Purgatorio', testo: 'Il secondo regno, dove l’umano spirito si purga' },
  zone: [
    {
      id: 'antinferno', nome: 'Antinferno', etichetta: 'Vestibolo', sotto: 'La porta e gli ignavi', canti: [3], cerchio: 0,
      mappa: ANTINFERNO, domande: DOMANDE.antinferno, liquido: 'acqua', disegnaSfondo: sfondoAntinferno,
      nemici: { e: 'vespa', E: 'demone', C: 'campione', o: 'ombra' },
      tema: { ...TEMA_BASE, cielo: ['#07050a', '#15090a'], seme: 3, quanteVene: 0.16, caloreA: 0.1, buio: 0.6 },
      ambiente: { nota: 49, filtro: 240, vento: 380, ventoVol: 0.16, sospiri: 0.05 },
      brace: 5,
      manufatti: [
        { nome: 'Insegna degli ignavi', icona: 'insegna', punti: 600, desc: 'La bandiera che corre girando «tanto ratta, che d’ogne posa mi parea indegna».' },
        { nome: 'Obolo di Caronte', icona: 'moneta', punti: 500, desc: 'La moneta del traghettatore, perduta da un’anima che non salirà mai sulla barca.' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Qui si convien lasciare ogne sospetto; ogne viltà convien che qui sia morta.', testo: 'Cammina con ← →, corri con SHIFT. Davanti alla lapide premi BARRA: ogni lapide nasconde un meccanismo.', tasti: true },
        { x: 14, chi: 'Virgilio', verso: 'Fama di loro il mondo esser non lassa; misericordia e giustizia li sdegna.', testo: 'Tieni SHIFT per correre. Salta con ↑: correndo salti lontano, da fermo ti aggrappi ai bordi in alto.' },
        { x: 50, chi: 'Virgilio', testo: 'Un demonio ci sbarra il passo. INVIO impugna la spada, BARRA colpisce, ↑ para il colpo.' },
        { x: 63, chi: 'Virgilio', testo: 'La rupe è troppo alta per saltare: sul bordo premi ↓ e scendi lungo le radici.' },
        { x: 94, chi: 'Virgilio', verso: 'Le cose ti fier conte quando noi fermerem li nostri passi su la trista riviera d’Acheronte.', testo: 'Esamina la lapide: bracieri, ruote, campane… ogni sigillo ha il suo meccanismo. Sbagliare non costa nulla.' }
      ],
      dopoBarca: 'limbo'
    },
    {
      id: 'limbo', nome: 'Limbo', etichetta: 'Cerchio I', sotto: 'Gli spiriti magni e il nobile castello', canti: [4], cerchio: 1,
      mappa: LIMBO, domande: DOMANDE.limbo, liquido: 'acqua', disegnaSfondo: sfondoLimbo,
      nemici: { e: 'diavoletto', E: 'demone', C: 'campione', o: 'ombra' },
      tema: { ...TEMA_BASE, cielo: ['#06070a', '#10100e'], lontano: '#0e0f10', medio: '#16140f', roccia: '#3a3430', rocciaChiara: '#6a625a', bordo: '#7a7060', bordoChiaro: '#a89a84', muschio: '#4a6a34', seme: 11, quanteVene: 0.05, calore: '255,200,120', caloreA: 0.06, cascate: false, catene: false, cenere: 14, ossa: false, buio: 0.6, buioCol: '3,4,6', braceLontana: 'rgba(255,220,140,.10)' },
      ambiente: { nota: 55, filtro: 300, vento: 520, ventoVol: 0.1, sospiri: 0.12 },
      brace: 3, coloreBrace: '255,210,150',
      manufatti: [
        { nome: 'Lira di Orfeo', icona: 'lira', punti: 800, desc: '«e vidi Orfeo, Tulïo e Lino»: la lira che commuoveva le pietre.' },
        { nome: 'Spada di Omero', icona: 'spada', punti: 500, desc: '«Mira colui con quella spada in mano, che vien dinanzi ai tre sì come sire».' },
        { nome: 'Corona d’alloro', icona: 'corona', punti: 700, desc: 'La «bella scola» dei poeti fece Dante «sesto tra cotanto senno».' },
        { nome: 'Astrolabio di Tolomeo', icona: 'astrolabio', punti: 800, desc: '«Euclide geomètra e Tolomeo»: il sapere degli antichi sul moto dei cieli.' },
        { nome: 'Pergamena di Aristotele', icona: 'pergamena', punti: 1000, desc: '«’l maestro di color che sanno», seduto tra la filosofica famiglia.' }
      ],
      messaggi: [
        { x: 4, chi: 'Virgilio', verso: 'Or discendiam qua giù nel cieco mondo. Io sarò primo, e tu sarai secondo.', testo: 'Per scendere da un bordo senza farti male premi ↓: ti appendi, poi ↓ ancora per lasciarti cadere.' },
        { x: 30, chi: 'Virgilio', testo: 'Due vie: sopra o sotto le radici. Non tutte le strade hanno un’uscita, ma i vicoli ciechi nascondono tesori.' },
        { x: 84, chi: 'Virgilio', testo: 'Non gettarti nel vuoto: appenditi al bordo e lasciati andare.' },
        { x: 110, chi: 'Virgilio', testo: 'Le radici salgono verso la luce. Laggiù nel buio qualcosa luccica…' },
        { x: 147, chi: 'Virgilio', verso: 'Onorate l’altissimo poeta; l’ombra sua torna, ch’era dipartita.', testo: 'Il nobile castello, sette volte cerchiato d’alte mura.' }
      ]
    },
    {
      id: 'lussuria', nome: 'Lussuriosi', etichetta: 'Cerchio II', sotto: 'Minosse e la bufera infernale', canti: [5], cerchio: 2,
      mappa: LUSSURIA, domande: DOMANDE.lussuria, liquido: 'acqua', disegnaSfondo: sfondoLussuria,
      nemici: { e: 'anima', E: 'demone', C: 'minosse', o: 'ombra' },
      tipi: {
        anima: { vola: true, hp: 1, vel: 3.8, danno: 6, punti: 70, vista: 7, stile: { corpo: '#c8b0e0', scala: 1.1 } },
        minosse: { hp: 14, vel: 2.2, danno: 16, punti: 1500, vista: 9, para: 0.2, carica: 0.55, stile: { pelle: '#443650', scuro: '#16101a', occhi: '#ff5030', scala: 1.7, corna: true, ali: false, coda: true, arma: 'artigli' },
          boss: { nome: 'MINOSSE', titolo: 'Giudice dei dannati', attacchi: ['fendente', 'affondo', 'balzo', 'raffica'], aura: '170,70,220', colpo: '210,140,255', virgilio: 'Minosse ringhia e giudica. Para gli artigli con ↑ e colpisci quando barcolla; le sue spire si respingono parando.', dopo: '«Vuolsi così colà dove si puote ciò che si vuole». Il giudice tace: andiamo.' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#08060c', '#170c16'], lontano: '#120a12', medio: '#1c0f1a', roccia: '#3a2c34', rocciaScura: '#140c10', rocciaChiara: '#6a5460', bordo: '#7a5a6a', bordoChiaro: '#a8869a', seme: 23, vene: '255,80,150', calore: '200,60,170', caloreA: 0.12, coloreCascate: '230,90,180', buio: 0.62, buioCol: '6,3,8', braceLontana: 'rgba(200,120,220,.10)' },
      ambiente: { nota: 46, filtro: 420, vento: 760, ventoVol: 0.3, sospiri: 0.14 },
      vento: { forza: 3.2, periodo: 7 },
      brace: 3, coloreBrace: '230,150,255',
      manufatti: [
        { nome: 'Velo di Didone', icona: 'pergamena', punti: 600, desc: '«colei che s’ancise amorosa, e ruppe fede al cener di Sicheo».' },
        { nome: 'Corona di Semiramide', icona: 'corona', punti: 800, desc: 'La regina che «libito fé licito in sua legge».' },
        { nome: 'Specchio di Elena', icona: 'reliquia', punti: 700, desc: '«Elena vedi, per cui tanto reo tempo si volse».' },
        { nome: 'Il libro di Lancillotto', icona: 'libro', punti: 1000, desc: '«Galeotto fu ’l libro e chi lo scrisse».' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Così discesi del cerchio primaio giù nel secondo, che men loco cinghia.', testo: 'Minosse giudica chi entra. Fai scattare il meccanismo della lapide e la porta si apre.' },
        { x: 25, chi: 'Virgilio', testo: 'Senti la bufera? Quando soffia ti spinge: salta nelle pause, o riparati dietro la roccia.' },
        { x: 58, chi: 'Virgilio', testo: 'Quaggiù il vento non arriva. Riprendi fiato.' },
        { x: 100, chi: 'Virgilio', testo: 'Le anime passano come stornelli. Sopra di noi, la stanza di Semiramide nasconde qualcosa.' },
        { x: 134, chi: 'Virgilio', testo: 'Il ponte si sbriciola sotto i piedi: non fermarti a metà.' },
        { x: 163, chi: 'Virgilio', verso: 'O anime affannate, venite a noi parlar, s’altri nol niega!', testo: 'Paolo e Francesca, che vanno insieme e paiono sì al vento esser leggeri.' }
      ]
    },
    {
      id: 'gola', nome: 'Golosi', etichetta: 'Cerchio III', sotto: 'Cerbero e la piova etterna', canti: [6], cerchio: 3,
      mappa: GOLA, domande: DOMANDE.gola, liquido: 'palude', disegnaSfondo: sfondoGola,
      nemici: { e: 'moscone', E: 'demone', C: 'cerbero', o: 'goloso' },
      tipi: {
        cerbero: { hp: 16, vel: 2.6, danno: 16, punti: 1600, vista: 9, para: 0.2, carica: 0.48, stile: { pelle: '#4a3424', scuro: '#1c120a', occhi: '#ff3010', scala: 1.6, teste: 3, muso: true, corna: false, ali: false, coda: true, arma: 'artigli' },
          boss: { nome: 'CERBERO', titolo: 'Fiera crudele e diversa', attacchi: ['fendente', 'affondo', 'balzo', 'raffica'], aura: '255,70,30', colpo: '170,190,70', virgilio: 'Tre gole e nessuna pazienza. Le onde di fuoco si tagliano con la spada; la bava si respinge parando.', dopo: 'Gli ho gettato la terra nelle bramose canne: ora tace. Passiamo.' } },
        goloso: { hp: 3, vel: 1.6, danno: 12, punti: 150, vista: 6.5, para: 0.1, carica: 0.6, stile: { pelle: '#5a5040', scuro: '#221c12', occhi: '#d0c080', scala: 1.05, arma: 'artigli' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#08090a', '#121412'], lontano: '#101210', medio: '#181a14', roccia: '#363428', rocciaScura: '#12110c', rocciaChiara: '#5e5a46', bordo: '#6a6450', bordoChiaro: '#948c72', muschio: '#4a5a2a', seme: 31, vene: '220,140,50', quanteVene: 0.12, calore: '170,120,60', caloreA: 0.08, cenere: 0, cascate: false, buio: 0.56, buioCol: '3,4,3', braceLontana: 'rgba(180,200,160,.06)' },
      ambiente: { nota: 44, filtro: 260, vento: 300, ventoVol: 0.22, sospiri: 0.1 },
      pioggia: 'pioggia', caduta: 'grandine',
      brace: 2,
      manufatti: [
        { nome: 'Zolla di terra', icona: 'zolla', punti: 500, desc: '«prese la terra, e con piene le pugna la gittò dentro a le bramose canne».' },
        { nome: 'Coppa di Ciacco', icona: 'calice', punti: 700, desc: '«per la dannosa colpa de la gola, come tu vedi, a la pioggia mi fiacco».' },
        { nome: 'Collare di Cerbero', icona: 'catena', punti: 800, desc: 'Il cane «con tre gole caninamente latra sovra la gente che quivi è sommersa».' },
        { nome: 'Chiave della dispensa', icona: 'chiave', punti: 600, desc: 'Le ricchezze del banchetto, perdute nel fango eterno.' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Io sono al terzo cerchio, de la piova etterna, maladetta, fredda e greve.', testo: 'Nel fango si cammina piano e non si salta lontano: prendi la rincorsa sulla pietra.' },
        { x: 18, chi: 'Virgilio', testo: 'Cerbero! Para i suoi morsi e colpisci quando si scopre. Dall’alto cade la grandine: guarda le nubi.' },
        { x: 60, chi: 'Virgilio', testo: 'Le pozze di melma inghiottono. Saltale da terra ferma.' },
        { x: 99, chi: 'Virgilio', testo: 'Giù per le radici si passa sotto il fango. Sopra la lastra, un vicolo cieco con un tesoro.' },
        { x: 138, chi: 'Virgilio', verso: 'Più non si desta di qua dal suon de l’angelica tromba.', testo: 'Ancora pioggia. La scala per il quarto cerchio è vicina.' }
      ]
    },
    {
      id: 'avarizia', nome: 'Avari e prodighi', etichetta: 'Cerchio IV', sotto: 'Pluto e i pesi voltati col petto', canti: [7], cerchio: 4,
      mappa: AVARIZIA, domande: DOMANDE.avarizia, liquido: 'acqua', disegnaSfondo: sfondoAvarizia,
      nemici: { e: 'diavoletto', E: 'demone', C: 'pluto', o: 'avaro' },
      tipi: {
        pluto: { hp: 15, vel: 2.3, danno: 16, punti: 1600, vista: 9, para: 0.2, carica: 0.5, stile: { pelle: '#5a4420', scuro: '#201608', occhi: '#ffd040', scala: 1.65, corna: true, ali: false, coda: true, arma: 'forcone' },
          boss: { nome: 'PLUTO', titolo: 'Il gran nemico', attacchi: ['fendente', 'affondo', 'balzo', 'raffica'], aura: '255,190,60', colpo: '255,214,90', virgilio: '«Pape Satàn, pape Satàn aleppe!» Non temere la sua voce: para le monete e rimandagliele contro.', dopo: '«Taci, maladetto lupo!» E cadde a terra, come vele gonfiate dal vento.' } },
        avaro: { hp: 3, vel: 2.0, danno: 12, punti: 150, vista: 7, para: 0.25, carica: 0.5, stile: { pelle: '#6a5a3a', scuro: '#2a2010', occhi: '#ffd060', scala: 1, arma: 'artigli' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#0a0705', '#1a1006'], lontano: '#140e06', medio: '#20160a', roccia: '#40321e', rocciaScura: '#160e06', rocciaChiara: '#7a6038', bordo: '#8a6a3a', bordoChiaro: '#c09a5a', seme: 41, vene: '255,196,60', quanteVene: 0.3, calore: '255,150,40', caloreA: 0.15, coloreCascate: '255,180,50', buio: 0.6, buioCol: '6,4,1', braceLontana: 'rgba(255,190,60,.14)' },
      ambiente: { nota: 43, filtro: 300, vento: 420, ventoVol: 0.14, sospiri: 0.08 },
      brace: 5, coloreBrace: '255,200,90',
      manufatti: [
        { nome: 'Fiorino d’oro', icona: 'moneta', punti: 600, desc: '«tutto l’oro ch’è sotto la luna e che già fu, di quest’anime stanche non poterebbe farne posare una».' },
        { nome: 'Borsa del prodigo', icona: 'borsa', punti: 700, desc: '«Perché tieni?» e «Perché burli?»: la borsa sprecata e quella stretta al petto.' },
        { nome: 'Ruota della Fortuna', icona: 'astrolabio', punti: 1000, desc: '«volve sua spera e beata si gode».' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Taci, maladetto lupo! consuma dentro te con la tua rabbia.', testo: 'Pluto custodisce il cerchio. Sciogli l’enigma della lapide e non temere.' },
        { x: 27, chi: 'Virgilio', testo: 'I massi rotolano avanti e indietro: saltali, oppure sali sulle lastre e aspetta che passino.' },
        { x: 75, chi: 'Virgilio', testo: 'Le radici salgono: in alto si va avanti, in basso resta solo una borsa dimenticata.' },
        { x: 138, chi: 'Virgilio', verso: 'Vostro saver non ha contasto a lei.', testo: 'La sala della Fortuna, che gira i beni del mondo da una gente all’altra.' }
      ]
    },
    {
      id: 'stige', nome: 'Iracondi e accidiosi', etichetta: 'Cerchio V', sotto: 'La palude Stigia', canti: [7, 8], cerchio: 5,
      mappa: STIGE, domande: DOMANDE.stige, liquido: 'palude', disegnaSfondo: sfondoStige,
      nemici: { e: 'moscone', E: 'demone', C: 'argenti', o: 'iracondo' },
      tipi: {
        argenti: { hp: 11, vel: 3.2, danno: 14, punti: 1200, vista: 9, para: 0.15, carica: 0.36, stile: { pelle: '#4a4a36', scuro: '#1a1a10', occhi: '#ff6030', scala: 1.3, arma: 'artigli' },
          boss: { nome: 'FILIPPO ARGENTI', titolo: 'Il fiorentino spirito bizzarro', attacchi: ['fendente', 'affondo', 'raffica'], velAffondo: 12, aura: '140,170,90', colpo: '130,150,90', virgilio: 'È Filippo Argenti, tutto fango e ira. Para il suo assalto: resterà stordito.', dopo: '«Via costà con li altri cani!» Lo Stige se lo riprende.' } },
        iracondo: { hp: 3, vel: 2.6, danno: 12, punti: 150, vista: 7, para: 0.1, carica: 0.35, stile: { pelle: '#3e3e2c', scuro: '#16160c', occhi: '#ff7040', scala: 0.95, arma: 'artigli' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#050806', '#0c120c'], lontano: '#0a0e0a', medio: '#121810', roccia: '#2e3428', rocciaScura: '#0e120c', rocciaChiara: '#566048', bordo: '#5e6a4e', bordoChiaro: '#88947a', muschio: '#3a5a2a', seme: 53, quanteVene: 0.18, caloreA: 0.12, buio: 0.64, buioCol: '2,5,3', nebbia: 'rgba(40,60,40,.10)', braceLontana: 'rgba(255,90,40,.10)' },
      ambiente: { nota: 41, filtro: 220, vento: 360, ventoVol: 0.14, sospiri: 0.16 },
      brace: 2,
      manufatti: [
        { nome: 'Fiammetta della torre', icona: 'fiamma', punti: 700, desc: '«per due fiammette che i vedemmo porre, e un’altra da lungi render cenno».' },
        { nome: 'Remo di Flegiàs', icona: 'insegna', punti: 800, desc: '«segando se ne va l’antica prora de l’acqua più che non suol con altrui».' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Figliuol, or vedi l’anime di color cui vinse l’ira.', testo: 'La palude Stigia: salta da un’isola all’altra. Le pietre spaccate crollano, il fango non regge la rincorsa.' },
        { x: 76, chi: 'Virgilio', testo: 'Due fiammette in cima alla torre, e da lontano un’altra risponde. Salendo le radici si vede meglio.' },
        { x: 113, chi: 'Virgilio', testo: 'Quello è Filippo Argenti, il fiorentino bizzarro. Guardati dalle sue mani.' },
        { x: 162, chi: 'Virgilio', verso: 'Flegïàs, Flegïàs, tu gridi a vòto.', testo: 'Il pontile. Risolvi l’ultima lapide e la barca ci porterà alle mura di Dite.' }
      ],
      dopoBarca: 'eresia'
    },
    {
      id: 'eresia', nome: 'Eretici', etichetta: 'Cerchio VI', sotto: 'La città di Dite e gli avelli infuocati', canti: [9, 10, 11], cerchio: 6,
      mappa: ERESIA, domande: DOMANDE.eresia, liquido: 'lava', disegnaSfondo: sfondoEresia,
      nemici: { e: 'diavoletto', E: 'furia', C: 'campione', o: 'eretico' },
      tipi: {
        furia: { hp: 4, vel: 2.9, danno: 14, punti: 300, vista: 8, para: 0.3, carica: 0.4, stile: { pelle: '#5a1a2a', scuro: '#200810', occhi: '#ff2040', scala: 1, corna: false, ali: true, coda: false, arma: 'artigli' } },
        eretico: { hp: 3, vel: 1.8, danno: 12, punti: 150, vista: 7, para: 0.2, carica: 0.55, ombra: true, stile: { pelle: 'rgba(230,140,90,.85)', scuro: 'rgba(110,40,20,.9)', occhi: '#ffe0a0', scala: 1, ombra: true, arma: 'artigli' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#0e0404', '#2a0806'], lontano: '#1a0606', medio: '#260c08', roccia: '#46221a', rocciaScura: '#180806', rocciaChiara: '#7a3e2a', bordo: '#9a4a2a', bordoChiaro: '#d0704a', mattone: '#5a2418', seme: 61, quanteVene: 0.4, caloreA: 0.22, cenere: 60, buio: 0.58, buioCol: '10,2,1', braceLontana: 'rgba(255,80,20,.22)' },
      ambiente: { nota: 40, filtro: 320, vento: 500, ventoVol: 0.16, sospiri: 0.08 },
      brace: 7,
      manufatti: [
        { nome: 'Verghetta del messo', icona: 'spada', punti: 800, desc: '«Venne a la porta e con una verghetta l’aperse, che non v’ebbe alcun ritegno».' },
        { nome: 'Coperchio d’avello', icona: 'pergamena', punti: 600, desc: '«Tutti saran serrati quando di Iosafàt qui torneranno».' },
        { nome: 'Stemma degli Uberti', icona: 'insegna', punti: 900, desc: 'Farinata, «com’avesse l’inferno a gran dispitto».' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Venne a la porta e con una verghetta l’aperse, che non v’ebbe alcun ritegno.', testo: 'Il messo del cielo ha aperto Dite. Le Furie gridano dalle torri.' },
        { x: 31, chi: 'Virgilio', testo: 'Tra gli avelli escono fiamme a tempo: aspetta che si abbassino e passa.' },
        { x: 92, chi: 'Virgilio', testo: 'Sotto le tombe, la cripta. Le lame girano: conta il ritmo prima di correre.' },
        { x: 133, chi: 'Virgilio', verso: 'Vedi là Farinata che s’è dritto: da la cintola in sù tutto ’l vedrai.', testo: 'Siamo sull’orlo dell’abisso. Dal fondo sale un puzzo orribile.' }
      ]
    },
    {
      id: 'violenza', nome: 'Violenti', etichetta: 'Cerchio VII', sotto: 'Flegetonte, selva dei suicidi, sabbione', canti: [12, 13, 14, 15, 16, 17], cerchio: 7,
      mappa: VIOLENZA, domande: DOMANDE.violenza, liquido: 'sangue', disegnaSfondo: sfondoViolenza,
      nemici: { e: 'arpia', E: 'demone', C: 'minotauro', o: 'ombra' },
      tipi: {
        arpia: { vola: true, hp: 2, vel: 3.6, danno: 7, punti: 90, vista: 7, stile: { corpo: '#4a3a48', scala: 1.5 } },
        minotauro: { hp: 17, vel: 2.7, danno: 18, punti: 1800, vista: 9, para: 0.2, carica: 0.45, stile: { pelle: '#5e3620', scuro: '#200e06', occhi: '#ff3010', scala: 1.7, corna: true, ali: false, coda: true, muso: true, arma: 'artigli' },
          boss: { nome: 'IL MINOTAURO', titolo: 'L’infamia di Creti', attacchi: ['fendente', 'affondo', 'balzo'], velAffondo: 13, aura: '255,60,20', colpo: '255,120,40', virgilio: 'Quando abbassa le corna, preparati: para la carica con ↑ e resterà stordito.', dopo: '«Corri al varco: mentre ch’e’ ’nfuria, è buon che tu ti cale.»' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#0c0404', '#240a06'], lontano: '#180806', medio: '#240e08', roccia: '#4a2a20', rocciaScura: '#1a0a06', rocciaChiara: '#80503a', bordo: '#9a5a3a', bordoChiaro: '#c88a5a', seme: 71, vene: '255,60,20', quanteVene: 0.38, caloreA: 0.22, cenere: 55, buio: 0.6, buioCol: '8,2,1', braceLontana: 'rgba(255,90,40,.18)' },
      ambiente: { nota: 39, filtro: 280, vento: 460, ventoVol: 0.18, sospiri: 0.1 },
      pioggia: { tipo: 'fuoco', da: 128 }, caduta: 'fuoco',
      brace: 5,
      manufatti: [
        { nome: 'Penna d’Arpia', icona: 'piuma', punti: 700, desc: '«Ali hanno late, e colli e visi umani, piè con artigli».' },
        { nome: 'Il libro del Tesoro', icona: 'libro', punti: 900, desc: '«Sieti raccomandato il mio Tesoro, nel qual io vivo ancora».' },
        { nome: 'La corda di Dante', icona: 'catena', punti: 800, desc: 'Gettata nel burrone per chiamare Gerione, «la fiera con la coda aguzza».' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Era lo loco ov’a scender la riva venimmo, alpestro.', testo: 'La frana. Il Minotauro la custodisce: para e colpisci.' },
        { x: 31, chi: 'Virgilio', testo: 'Il Flegetonte bolle di sangue: salta di sasso in sasso.' },
        { x: 82, chi: 'Virgilio', verso: 'Non fronda verde, ma di color fosco; non rami schietti, ma nodosi e ’nvolti.', testo: 'La selva dei suicidi. Sali sui tronchi: le Arpie volano basse.' },
        { x: 128, chi: 'Virgilio', testo: 'Il sabbione: piove fuoco. Corri tra una falda e l’altra.' },
        { x: 178, chi: 'Virgilio', testo: 'Siamo sull’orlo del burrone. Gerione sale a prenderci.' }
      ]
    },
    {
      id: 'malebolge', nome: 'Malebolge', etichetta: 'Cerchio VIII', sotto: 'Dieci bolge di fraudolenti', canti: [18, 21, 23, 26, 28, 31], cerchio: 8,
      mappa: MALEBOLGE, domande: DOMANDE.malebolge, liquido: 'pece', disegnaSfondo: sfondoMalebolge,
      nemici: { e: 'diavoletto', E: 'malebranca', C: 'malacoda', o: 'ipocrita' },
      tipi: {
        malebranca: { hp: 4, vel: 2.8, danno: 15, punti: 300, vista: 8, para: 0.35, carica: 0.42, stile: { pelle: '#1e1e22', scuro: '#08080a', occhi: '#ffcc20', scala: 1.05, corna: true, ali: true, coda: true, arma: 'raffio' } },
        malacoda: { hp: 17, vel: 2.5, danno: 16, punti: 1800, vista: 9, para: 0.2, carica: 0.45, stile: { pelle: '#3e2630', scuro: '#120a0c', occhi: '#ff8020', scala: 1.55, corna: true, ali: true, coda: true, arma: 'raffio' },
          boss: { nome: 'MALACODA', titolo: 'Capo dei Malebranche', attacchi: ['fendente', 'affondo', 'balzo', 'raffica'], ali: true, aura: '255,110,40', colpo: '255,130,50', virgilio: 'Malacoda mente e colpisce col raffio. Taglia la pece che lancia, para e contrattacca.', dopo: 'Ci aveva mentito sul ponte rotto. Ora non mentirà più: andiamo.' } },
        ipocrita: { hp: 3, vel: 1.4, danno: 12, punti: 150, vista: 6.5, para: 0.4, carica: 0.6, ombra: true, stile: { pelle: 'rgba(210,175,90,.88)', scuro: 'rgba(90,70,30,.92)', occhi: '#ffe080', scala: 1, ombra: true, arma: 'artigli' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#060607', '#121014'], lontano: '#0e0d10', medio: '#171518', roccia: '#3a383a', rocciaScura: '#121114', rocciaChiara: '#68646a', bordo: '#7a7478', bordoChiaro: '#a8a2a8', mattone: '#3a3034', seme: 83, quanteVene: 0.25, caloreA: 0.15, buio: 0.62, buioCol: '3,3,4', braceLontana: 'rgba(255,120,40,.12)' },
      ambiente: { nota: 38, filtro: 260, vento: 400, ventoVol: 0.15, sospiri: 0.12 },
      brace: 4,
      manufatti: [
        { nome: 'Uncino dei Malebranche', icona: 'raffio', punti: 700, desc: '«Poi l’addentar con più di cento raffi».' },
        { nome: 'Cappa di piombo', icona: 'corona', punti: 800, desc: '«Di fuor dorate son, sì ch’elli abbaglia; ma dentro tutte piombo».' },
        { nome: 'Fiamma di Ulisse', icona: 'fiamma', punti: 1000, desc: '«fatti non foste a viver come bruti, ma per seguir virtute e canoscenza».' },
        { nome: 'Corno di Nembrot', icona: 'calice', punti: 800, desc: '«Ma io senti’ sonare un alto corno, tanto ch’avrebbe ogne tuon fatto fioco».' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Luogo è in inferno detto Malebolge, tutto di pietra di color ferrigno.', testo: 'Dieci fosse e ponti di pietra. Sotto bolle la pece: non cadere.' },
        { x: 78, chi: 'Virgilio', testo: 'La quinta bolgia: i Malebranche coi raffi. Non farti agganciare.' },
        { x: 103, chi: 'Virgilio', testo: 'Il ponte della sesta bolgia è crollato: scendiamo tra gli ipocriti con le cappe di piombo.' },
        { x: 133, chi: 'Virgilio', testo: 'Le fiamme dei consiglieri fraudolenti. In quella doppia c’è Ulisse.' },
        { x: 178, chi: 'Virgilio', testo: 'Il pozzo dei giganti. Anteo ci poserà sul fondo.' }
      ]
    },
    {
      id: 'cocito', nome: 'Cocito', etichetta: 'Cerchio IX', sotto: 'Il lago gelato dei traditori', canti: [32, 33, 34], cerchio: 9,
      mappa: COCITO, domande: DOMANDE.cocito, liquido: 'acqua', disegnaSfondo: sfondoCocito,
      nemici: { e: 'moscone', E: 'demone', C: 'campione', o: 'traditore' },
      tipi: {
        traditore: { hp: 3, vel: 1.8, danno: 12, punti: 150, vista: 7, para: 0.3, carica: 0.55, ombra: true, stile: { pelle: 'rgba(180,215,245,.85)', scuro: 'rgba(50,80,120,.9)', occhi: '#e0f4ff', scala: 1, ombra: true, arma: 'artigli' } }
      },
      tema: { ...TEMA_BASE, cielo: ['#04070c', '#0a1220'], lontano: '#0a0f18', medio: '#0e1622', roccia: '#2e3a4a', rocciaScura: '#0e141c', rocciaChiara: '#6a84a0', bordo: '#8aa4c0', bordoChiaro: '#c8dcf0', lastra: '#5a6a7a', lapide: '#6a7a8a', seme: 97, vene: '140,205,255', quanteVene: 0.2, calore: '70,130,255', caloreA: 0.1, cenere: 0, cascate: false, orizzonte: 'rgba(80,140,255,.18)', coloreCenere: '220,235,255', buio: 0.58, buioCol: '2,4,8', luceDante: 6, braceLontana: 'rgba(140,190,255,.10)' },
      ambiente: { nota: 36, filtro: 600, vento: 900, ventoVol: 0.3, sospiri: 0.06 },
      pioggia: 'neve', vento: { forza: 2.2, periodo: 9, dir: -1, colore: '220,235,255' },
      brace: 2, coloreBrace: '160,210,255',
      manufatti: [
        { nome: 'Lacrima gelata', icona: 'cristallo', punti: 700, desc: '«lo pianto stesso lì pianger non lascia».' },
        { nome: 'Il pasto di Ugolino', icona: 'calice', punti: 900, desc: '«Poscia, più che ’l dolor, poté ’l digiuno».' },
        { nome: 'I frutti di frate Alberigo', icona: 'zolla', punti: 800, desc: '«i’ son quel da le frutta del mal orto».' }
      ],
      messaggi: [
        { x: 3, chi: 'Virgilio', verso: 'Vidimi davante e sotto i piedi un lago che per gelo avea di vetro e non d’acqua sembiante.', testo: 'Il ghiaccio scivola: frena prima dei bordi. Il vento delle ali di Lucifero soffia contro.' },
        { x: 31, chi: 'Virgilio', testo: 'Caina. I crepacci sono profondi: corri con SHIFT e salta lungo.' },
        { x: 84, chi: 'Virgilio', verso: 'Tu dei saper ch’i’ fui conte Ugolino, e questi è l’arcivescovo Ruggieri.', testo: 'Antenora. Sotto il ghiaccio si passa più al riparo.' },
        { x: 130, chi: 'Virgilio', testo: 'Tolomea: qui le lacrime gelano sugli occhi.' },
        { x: 171, chi: 'Virgilio', verso: 'Vexilla regis prodeunt inferni verso di noi; però dinanzi mira.', testo: 'La Giudecca. In fondo c’è lui: l’imperatore del doloroso regno.' }
      ],
      carta: { etichetta: 'Cerchio IX · Giudecca', nome: 'Lucifero', sotto: 'Lo ’mperador del doloroso regno', testo: 'Tre facce, sei ali, e in ogni bocca un traditore. Rispondi alle tre domande: poi Virgilio ti porterà fuori, giù per il suo pelo, fino a riveder le stelle.' },
      fine: true
    }
  ],
  lucifero: LUCIFERO,
  // le scene 3D proprie di questa storia
  scene: {
    passaggi: { barca: scenaBarca },          // si aggiungono a porta, cancello, masso, ponte
    imbuto: apriImbuto,                       // la mappa (M)
    lucifero: scenaLucifero,                  // il finale con le domande
    uscita: scenaUscita,                      // giù per il corpo di Lucifero, fino alle stelle
    prossima: scenaPurgatorio                 // l'annuncio della prossima cantica
  },
  // i versi dell'uscita, mostrati sopra la scena delle stelle
  versiUscita: USCITA,
  // i cerchi (mostrati nell'imbuto della mappa)
  cerchi: [
    { n: 0, nome: 'Antinferno', peccato: 'Ignavi', canti: 'III' },
    { n: 1, nome: 'Limbo', peccato: 'Non battezzati', canti: 'IV' },
    { n: 2, nome: 'Lussuriosi', peccato: 'Minosse e la bufera', canti: 'V' },
    { n: 3, nome: 'Golosi', peccato: 'Cerbero e la pioggia', canti: 'VI' },
    { n: 4, nome: 'Avari e prodighi', peccato: 'Pluto', canti: 'VII' },
    { n: 5, nome: 'Iracondi e accidiosi', peccato: 'La palude Stigia', canti: 'VII–VIII' },
    { n: 6, nome: 'Eretici', peccato: 'La città di Dite', canti: 'IX–XI' },
    { n: 7, nome: 'Violenti', peccato: 'Flegetonte, selva, sabbione', canti: 'XII–XVII' },
    { n: 8, nome: 'Malebolge', peccato: 'Fraudolenti', canti: 'XVIII–XXX' },
    { n: 9, nome: 'Cocito', peccato: 'Traditori', canti: 'XXXI–XXXIV' }
  ]
};

// gli incontri e le minacce dei guardiani (storie/inferno/incontri.js)
for (const z of STORIA.zone) {
  z.personaggi = INCONTRI[z.id] || []; z.speciali = SPECIALI[z.id] || {}; z.indovinelli = INDOVINELLI[z.id] || null;
  for (const [k, d] of Object.entries(z.tipi || {})) if (d.boss && MINACCE[k]) d.boss.minaccia = MINACCE[k];
}
