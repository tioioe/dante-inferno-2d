/* ============================================================
   incontri.js — chi si incontra in ogni cerchio e cosa si dice.
   Ogni incontro sta davanti a una lapide (lapide: indice in ordine
   da sinistra) e parte da solo quando Dante si avvicina: non si
   passa senza averlo ascoltato.
   - custode: true  il personaggio È la serratura di quella lapide:
                    niente enigma, il passaggio si apre parlando.
                    Le sue domande (scelte) vanno risposte bene: una
                    risposta sbagliata non blocca, ma costa punti
                    (200 senza sbagli, 50 in meno per ogni sbaglio) e
                    qualcuno si arrabbia (danno: energia, mai mortale).
   - apre: true     il passaggio si apre da solo (il Messo celeste).
   Le risposte giuste sono quelle che nel poema danno Dante o Virgilio.
   I versi (verso: true) sono di Dante; il resto è parafrasi o
   battuta di gioco.
   ============================================================ */
const v = (chi, testo) => ({ chi, testo, verso: true });
const d = (chi, testo) => ({ chi, testo });
const n = testo => ({ chi: null, testo, verso: true });       // il narratore
/* una domanda: chi la fa, il testo, le risposte [testo, giusta, battute dopo, danno] */
const q = (chi, testo, scelte, ancora) => ({ chi, testo, ancora, scelte: scelte.map(([t, ok, poi = [], danno = 0]) => ({ t, ok, poi, danno })) });

export const INCONTRI = {
  antinferno: [{
    chi: 'Caronte', lapide: 2, custode: true, righe: [
      v('Caronte', 'Guai a voi, anime prave! Non isperate mai veder lo cielo: i’ vegno per menarvi a l’altra riva ne le tenebre etterne, in caldo e ’n gelo.'),
      v('Caronte', 'E tu che se’ costì, anima viva, pàrtiti da cotesti che son morti.'),
      q('Caronte', 'Ebbene? Perché un vivo dovrebbe salire sulla mia barca?', [
        ['Sono morto anch’io: guardami bene.', false, [d('Caronte', 'Le ombre non fanno ombra, e tu sì. Non mentire al nocchiero della livida palude.')]],
        ['Non è per mio volere: risponda la mia guida.', true, [
          v('Virgilio', 'Caron, non ti crucciare: vuolsi così colà dove si puote ciò che si vuole, e più non dimandare.'),
          n('Quinci fuor quete le lanose gote al nocchier de la livida palude, che ’ntorno a li occhi avea di fiamme rote.'),
          d('Caronte', '…Salite. E non toccate l’acqua.')]],
        ['Fatti da parte, vecchio, o passo con la spada.', false, [d('Caronte', 'Batto col remo qualunque s’adagia! E anche chi alza la voce.')], 12]
      ], 'Allora? Parla, anima viva: perché dovrei portarti?')
    ]
  }],
  limbo: [{
    chi: 'Omero', lapide: 3, custode: true, righe: [
      v('Omero', 'Onorate l’altissimo poeta: l’ombra sua torna, ch’era dipartita.'),
      v('Virgilio', 'Mira colui con quella spada in mano, che vien dinanzi ai tre sì come sire: quelli è Omero poeta sovrano.'),
      q('Omero', 'E tu, vivo tra le ombre, che cosa cerchi nel castello degli spiriti magni?', [
        ['La gloria: voglio il mio nome scritto accanto ai vostri.', false, [d('Omero', 'La fama si guadagna cantando, non si chiede alla porta.')]],
        ['Imparare da voi: io seguo il mio maestro.', true, [d('Omero', 'Ben detto. Ma la porta del castello si apre solo a chi ha capito dove si trova.')]],
        ['Un’uscita: questo luogo è triste.', false, [d('Omero', 'Triste? Qui non c’è pianto, solo sospiri. Chi non ascolta non trova uscite.')]]
      ], 'Te lo chiedo ancora: che cosa cerchi qui?'),
      q('Omero', 'Dimmi allora: perché siamo qui, noi che non peccammo?', [
        ['Perché cantaste dèi falsi e bugiardi.', false, [d('Omero', 'Cantammo ciò che vedevamo nel nostro tempo. Non è questa la colpa.')]],
        ['Per un errore: presto ne uscirete.', false, [d('Omero', 'Nessuno esce dal Limbo, fiorentino. Non dire ciò che non sai.')]],
        ['Perché non aveste il battesimo: per questo, e non per altro, siete perduti.', true, [
          v('Virgilio', 'Per tai difetti, non per altro rio, semo perduti, e sol di tanto offesi che sanza speme vivemo in disio.'),
          d('Omero', 'Hai ascoltato bene la tua guida. Entra: sarai sesto tra cotanto senno.'),
          v('Dante', 'Così andammo infino a la lumera, parlando cose che ’l tacere è bello.')]]
      ], 'Pensaci: perché siamo qui?')
    ]
  }],
  lussuria: [{
    chi: 'Francesca', lapide: 3, custode: true, righe: [
      v('Dante', 'O anime affannate, venite a noi parlar, s’altri nol niega!'),
      q('Francesca', 'Di quel che udire e che parlar vi piace, noi udiremo e parleremo a voi, mentre che ’l vento, come fa, ci tace. Che cosa vuoi sapere?', [
        ['Chi ti ha uccisa? Lo farò pagare.', false, [v('Francesca', 'Caina attende chi a vita ci spense.'), d('Francesca', 'La vendetta non spetta a te.')]],
        ['Perché non chiedi perdono? Forse il vento si fermerebbe.', false, [v('Francesca', 'Se fosse amico il re de l’universo, noi pregheremmo lui de la tua pace.'), d('Francesca', 'Ma qui le preghiere non salgono.')]],
        ['Come vi vinse l’amore, se eravate soli e sanza sospetto?', true, [
          v('Francesca', 'Noi leggiavamo un giorno per diletto di Lancialotto come amor lo strinse; soli eravamo e sanza alcun sospetto.'),
          v('Francesca', 'Galeotto fu ’l libro e chi lo scrisse: quel giorno più non vi leggemmo avante.')]]
      ], 'Il vento torna presto. Chiedi, finché tace.'),
      v('Francesca', 'Nessun maggior dolore che ricordarsi del tempo felice ne la miseria.'),
      d('Francesca', 'Hai avuto pietà di noi: il masso che chiude il passo si scosta. Passa tra un soffio e l’altro.'),
      n('E caddi come corpo morto cade.')
    ]
  }],
  gola: [{
    chi: 'Ciacco', lapide: 2, custode: true, righe: [
      v('Ciacco', 'O tu che se’ per questo ’nferno tratto, riconoscimi, se sai: tu fosti, prima ch’io disfatto, fatto.'),
      q('Ciacco', 'Riconoscimi, se sai.', [
        ['Un porco nel fango, ecco cosa sei.', false, [d('Ciacco', 'Anche il fango ha memoria, fiorentino. E ci stai camminando dentro!')], 8],
        ['L’angoscia che hai ti toglie dalla mia mente: dimmi chi sei.', true, [v('Ciacco', 'Voi cittadini mi chiamaste Ciacco: per la dannosa colpa de la gola, come tu vedi, a la pioggia mi fiacco.')]],
        ['Non ho tempo per i golosi.', false, [d('Ciacco', 'Il tempo qui non finisce mai, come la grandine.')]]
      ], 'Guardami meglio, sotto il fango.'),
      q('Ciacco', 'Chiedi, finché la bocca mi resta fuori dalla melma.', [
        ['C’è ancora qualcosa da mangiare, quaggiù?', false, [v('Ciacco', 'Io sono al terzo cerchio, de la piova etterna, maladetta, fredda e greve.')]],
        ['A che verranno i cittadini della città partita?', true, [
          v('Ciacco', 'Dopo lunga tencione verranno al sangue.'),
          v('Ciacco', 'Giusti son due, e non vi sono intesi.'),
          d('Ciacco', 'Hai chiesto della tua città, non della mia pancia. Va’: la porta del cerchio è aperta.')]],
        ['E tu, quando uscirai di qui?', false, [v('Virgilio', 'Più non si desta di qua dal suon de l’angelica tromba.')]]
      ], 'Il fango sale. Chiedi qualcosa che valga la pena.'),
      v('Ciacco', 'Ma quando tu sarai nel dolce mondo, priegoti ch’a la mente altrui mi rechi.')
    ]
  }],
  stige: [{
    chi: 'Flegiàs', lapide: 1, custode: true, righe: [
      v('Flegiàs', 'Or se’ giunta, anima fella!'),
      q('Flegiàs', 'Chi siete voi due, per non tremare davanti al nocchiero dell’ira?', [
        ['Dannati come gli altri: portaci giù.', false, [d('Flegiàs', 'Dannato, tu? La mia barca affonda sotto il tuo peso. I morti non pesano.')]],
        ['Taci, o ti getto nella palude!', false, [d('Flegiàs', 'L’ira è mia, non tua!')], 10],
        ['Non siamo tuoi: siamo solo di passaggio.', true, [
          v('Virgilio', 'Flegiàs, Flegiàs, tu gridi a vòto: più non ci avrai che sol passando il loto.'),
          d('Flegiàs', 'Grrr… Passate, allora. Ma nel fango c’è chi non vi lascerà andare in pace.')]]
      ], 'Rispondi, anima fella!'),
      d('Virgilio', 'Tieni la spada pronta, figliuolo: sulla palude l’ira ha un nome e un volto.')
    ]
  }],
  eresia: [{
    chi: 'Messo celeste', lapide: 1, apre: true, righe: [
      d('Virgilio', 'Pur a noi converrà vincer la punga… Oh quanto tarda a me ch’altri qui giunga!'),
      n('Passava Stige con le piante asciutte.'),
      v('Messo celeste', 'O cacciati del ciel, gente dispetta, onde esta oltracotanza in voi s’alletta?'),
      n('Venne a la porta e con una verghetta l’aperse, che non v’ebbe alcun ritegno.'),
      d('Virgilio', 'La porta di Dite è aperta. Entriamo, e non guardare indietro.')
    ]
  }, {
    chi: 'Farinata', lapide: 3, custode: true, righe: [
      v('Farinata', 'O Tosco che per la città del foco vivo ten vai così parlando onesto, piacciati di restare in questo loco.'),
      v('Virgilio', 'Volgiti! Che fai? Vedi là Farinata che s’è dritto: da la cintola in sù tutto ’l vedrai.'),
      q('Farinata', 'Chi fuor li maggior tui?', [
        ['Non sono affari tuoi, eretico.', false, [d('Farinata', 'Chi non dice il suo sangue non entra nella mia città.')]],
        ['Te lo dico senza nasconderti nulla: i miei sono guelfi.', true, [v('Farinata', 'Fieramente furo avversi a me e a miei primi e a mia parte, sì che per due fiate li dispersi.')]],
        ['Ghibellini, come te.', false, [d('Farinata', 'Menti: la tua parlata ti tradisce. La tua lingua è di parte avversa.')]]
      ], 'Te lo chiedo ancora, Tosco: chi furono i tuoi antenati?'),
      q('Farinata', 'E perché il popolo di Firenze è così crudele coi miei?', [
        ['Perché siete eretici.', false, [d('Farinata', 'Non è l’eresia che Firenze mi rinfaccia.')]],
        ['Per lo strazio e ’l grande scempio che fece l’Arbia colorata in rosso.', true, [
          v('Farinata', 'Ma fu’ io solo, là dove sofferto fu per ciascun di tòrre via Fiorenza, colui che la difesi a viso aperto.'),
          d('Farinata', 'Hai la lingua tagliente di un guelfo. Passa: la mia tomba non ti tratterrà.')]],
        ['Non lo so.', false, [d('Farinata', 'Chi non sa la storia della sua città non dovrebbe giudicarla.')]]
      ], 'Ricordi Montaperti? Perché Firenze mi odia?')
    ]
  }],
  violenza: [{
    chi: 'Pier delle Vigne', lapide: 2, custode: true, righe: [
      v('Virgilio', 'Se tu tronchi qualche fraschetta d’una d’este piante, li pensier c’hai si faran tutti monchi.'),
      n('Allor porsi la mano un poco avante e colsi un ramicel da un gran pruno.'),
      q('Pier delle Vigne', 'Perché mi schiante? Non hai tu spirto di pietade alcuno?', [
        ['Sei solo un albero: posso spezzarti quanto voglio.', false, [v('Pier delle Vigne', 'Uomini fummo, e or siam fatti sterpi: ben dovrebb’esser la tua man più pia.')], 8],
        ['Perdonami: non sapevo che fossi un’anima. Dimmi chi sei.', true, [
          v('Pier delle Vigne', 'Io son colui che tenni ambo le chiavi del cor di Federigo.'),
          v('Pier delle Vigne', 'L’animo mio, per disdegnoso gusto, credendo col morir fuggir disdegno, ingiusto fece me contra me giusto.')]],
        ['Volevo vedere se sanguinavi.', false, [d('Pier delle Vigne', 'Sangue e parole escono insieme da questa ferita. Che crudeltà è la tua?')]]
      ], 'Il ramo sanguina ancora. Rispondimi: perché?'),
      q('Pier delle Vigne', 'Se torni nel mondo, che cosa dirai di me?', [
        ['Che non rompesti mai fede al tuo signore.', true, [
          v('Pier delle Vigne', 'Vi giuro che già mai non ruppi fede al mio segnor, che fu d’onor sì degno.'),
          d('Pier delle Vigne', 'Va’. La selva ti lascia passare.')]],
        ['Che ti uccidesti per viltà.', false, [d('Pier delle Vigne', 'La mia morte è già la mia condanna. Non aggiungerne un’altra.')], 6],
        ['Niente: nessuno ricorda i suicidi.', false, [d('Pier delle Vigne', 'Allora sarò dimenticato due volte. Ti prego, pensaci meglio.')]]
      ], 'Ti prego: che cosa dirai di me, lassù?')
    ]
  }, {
    chi: 'Brunetto', lapide: 5, custode: true, righe: [
      v('Brunetto', 'Qual maraviglia!'),
      v('Dante', 'Siete voi qui, ser Brunetto?'),
      q('Brunetto', 'Figliuol mio, qual fortuna o destino anzi l’ultimo dì qua giù ti mena?', [
        ['Sono morto anch’io, maestro.', false, [d('Brunetto', 'Tu? Hai l’ombra sotto i piedi. Non mentire a chi ti ha insegnato a scrivere.')]],
        ['Mi smarrii in una valle, e questa guida mi riconduce a casa.', true, [v('Brunetto', 'Se tu segui tua stella, non puoi fallire a glorioso porto.')]],
        ['Che ci fate voi, tra questi dannati?', false, [d('Brunetto', 'Non giudicare il fuoco che mi cade addosso, figliuolo. Rispondi a me, piuttosto.')]]
      ], 'Dimmi, figliuolo: perché sei qui da vivo?'),
      q('Brunetto', 'Ricordi che cosa ti ho insegnato, quando eri giovane?', [
        ['A far soldi con la penna.', false, [d('Brunetto', 'Pecunia? No, figliuolo: fama, e fama che non muore.')]],
        ['A obbedire ai potenti.', false, [d('Brunetto', 'I potenti di Firenze ti cacceranno. Ricordalo, piuttosto.')]],
        ['Come l’uomo si fa eterno.', true, [
          v('Brunetto', 'Sieti raccomandato il mio Tesoro, nel qual io vivo ancora, e più non cheggio.'),
          d('Brunetto', 'Va’, la porta è aperta. Corri, e non fermarti allo scoperto: chi di noi si ferma giace cent’anni sotto il fuoco.')]]
      ], 'Pensaci: che cosa ti insegnavo?')
    ]
  }],
  malebolge: [{
    chi: 'Ulisse', lapide: 4, custode: true, righe: [
      v('Virgilio', 'Là dentro si martira Ulisse e Diomede.'),
      q('Virgilio', 'Lascia parlare a me: son greci, e forse sarebbero schivi del tuo detto. Che cosa vuoi chiedere alla fiamma?', [
        ['Del cavallo di Troia: com’era fatto, dentro?', false, [d('Ulisse', 'L’inganno del cavallo è la mia pena: non chiedermi di vantarmene!')], 6],
        ['Dove andò a morire, quando si perse.', true, [
          v('Ulisse', 'Considerate la vostra semenza: fatti non foste a viver come bruti, ma per seguir virtute e canoscenza.'),
          v('Ulisse', 'De’ remi facemmo ali al folle volo.'),
          d('Ulisse', 'Il mare si richiuse sopra di noi. Tu che hai ancora una strada, non sprecarla: il ponte regge chi ha ascoltato fino in fondo.')]],
        ['Se ha trovato il tesoro di Troia.', false, [d('Virgilio', 'Non è l’oro che cerchi, figliuolo. Chiedi della sua fine.')]]
      ], 'Che cosa chiedo alla fiamma cornuta?')
    ]
  }],
  cocito: [{
    chi: 'Ugolino', lapide: 4, custode: true, righe: [
      n('La bocca sollevò dal fiero pasto quel peccator, forbendola a’ capelli del capo ch’elli avea di retro guasto.'),
      v('Ugolino', 'Tu vuo’ ch’io rinovelli disperato dolor che ’l cor mi preme già pur pensando, pria ch’io ne favelli.'),
      q('Ugolino', 'Ma se le mie parole esser dien seme che frutti infamia al traditor ch’i’ rodo, parlare e lagrimar vedrai insieme. Perché mi chiami?', [
        ['Lascialo stare: anche lui ha già la sua pena.', false, [d('Ugolino', 'La sua pena sono io. E tu non sai che cosa fece ai miei figli.')]],
        ['Che sapore ha un arcivescovo?', false, [d('Ugolino', 'Ridi del mio pasto? Qui il gelo ti chiuderà la bocca!')], 6],
        ['Dimmi il perché del tuo odio, e io lo racconterò nel mondo.', true, [
          v('Ugolino', 'Tu dei saper ch’i’ fui conte Ugolino, e questi è l’arcivescovo Ruggieri.'),
          v('Ugolino', 'Poscia, più che ’l dolor, poté ’l digiuno.'),
          d('Ugolino', 'Va’, e racconta. Il ghiaccio ti lascia passare.')]]
      ], 'Perché mi hai chiamato via dal mio pasto?'),
      d('Virgilio', 'Non fermarti, figliuolo: qui il freddo prende anche le lacrime.')
    ]
  }]
};

/* le minacce dei guardiani, prima del duello (nome del tipo → battute).
   Una domanda con la risposta giusta indebolisce il guardiano: comincia
   il duello stordito e con un quarto di vita in meno. */
export const MINACCE = {
  minosse: [
    v('Minosse', 'O tu che vieni al doloroso ospizio, guarda com’entri e di cui tu ti fide; non t’inganni l’ampiezza de l’intrare!'),
    q('Minosse', 'Confessa, anima viva: la mia coda dirà il tuo cerchio.', [
      ['Ho peccato di superbia: giudicami.', false, [d('Minosse', 'Allora la coda ti cinge… e gli artigli fanno il resto!')]],
      ['Il mio andare è voluto in Cielo: non impedirlo.', true, [
        v('Virgilio', 'Perché pur gride? Non impedir lo suo fatale andare: vuolsi così colà dove si puote ciò che si vuole, e più non dimandare.'),
        d('Minosse', '(Le parole del Cielo lo fanno vacillare.) …Il Cielo è lontano. La mia coda è qui!')]],
      ['Non ti devo niente, mostro.', false, [d('Minosse', 'Allora ti giudico con gli artigli!')]]
    ])
  ],
  cerbero: [
    d('Cerbero', 'Grrraaah! (Tre gole latrano insieme sopra i dannati sommersi.)'),
    q('Virgilio', 'Ha fame, figliuolo, tre volte fame. Che cosa gli gettiamo?', [
      ['La mia spada, e basta.', false, [d('Virgilio', 'Allora che sia la spada. Ma attento alle tre bocche!')]],
      ['Una manciata di terra nelle bocche affamate.', true, [n('Lo duca mio distese le sue spanne, prese la terra, e con piene le pugna la gittò dentro a le bramose canne.')]],
      ['Niente: scappiamo.', false, [d('Virgilio', 'Non si scappa da chi ha tre gole: ci ha già fiutati.')]]
    ])
  ],
  pluto: [
    v('Pluto', 'Pape Satàn, pape Satàn aleppe!'),
    q('Virgilio', 'Non ti noccia la tua paura. Che cosa gli rispondi?', [
      ['Taci, maledetto lupo!', true, [v('Virgilio', 'Consuma dentro te con la tua rabbia. Non è sanza cagion l’andare al cupo.')]],
      ['Pape Satàn aleppe!', false, [d('Pluto', 'ALEPPE! ALEPPE!')]],
      ['Prendi il mio oro, e lasciaci passare.', false, [d('Pluto', 'Oro! Tutto l’oro! E anche te!')]]
    ])
  ],
  argenti: [
    v('Dante', 'Chi se’ tu che sì se’ fatto brutto?'),
    v('Filippo Argenti', 'Vedi che son un che piango.'),
    q('Filippo Argenti', '(Allunga le mani fangose verso la barca.)', [
      ['Povero spirito, vieni: ti aiuto a uscire dal fango.', false, [d('Filippo Argenti', 'Vieni giù tu, piuttosto!')], 8],
      ['Con piangere e con lutto, spirito maledetto, rimani: ti conosco, anche se sei lordo tutto.', true, [v('Virgilio', 'Alma sdegnosa, benedetta colei che ’n te s’incinse!')]],
      ['Chi sei? Non ti riconosco.', false, [d('Filippo Argenti', 'Sono Filippo Argenti! E adesso mi riconoscerai!')]]
    ])
  ],
  minotauro: [
    d('Il Minotauro', '(Ci vede, e morde sé stesso come chi l’ira divora da dentro. Poi abbassa le corna.)'),
    q('Virgilio', 'L’ira lo acceca. Che cosa gli gridiamo?', [
      ['Fatti da parte, bestia!', false, [d('Il Minotauro', '(Sbuffa e raspa la roccia.)')]],
      ['Forse credi che qui ci sia il duca d’Atene, che nel mondo ti diede la morte?', true, [n('Qual è quel toro che si slaccia in quella c’ha ricevuto già ’l colpo mortale, che gir non sa, ma qua e là saltella.')]],
      ['Non vogliamo combattere.', false, [d('Il Minotauro', '(Non capisce le parole. Capisce solo la paura.)')]]
    ])
  ],
  malacoda: [
    v('Malacoda', 'Più oltre andar per questo iscoglio non si potrà, però che giace tutto spezzato al fondo l’arco sesto.'),
    q('Malacoda', 'Vi do dieci dei miei come scorta. Accettate?', [
      ['Sì, grazie della scorta.', false, [d('Malacoda', 'Ah! Allora andate con Barbariccia… a fare la fine del lucchese!')]],
      ['No: i tuoi diavoli digrignano i denti e ci minacciano con le ciglia.', true, [d('Virgilio', 'Ben detto: ci ha mentito sul ponte. Non fidarti di chi ha la coda.')]],
      ['Dove porta il ponte?', false, [d('Malacoda', 'Da nessuna parte, sciocco.')]]
    ])
  ]
};
