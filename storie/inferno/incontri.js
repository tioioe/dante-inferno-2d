/* ============================================================
   incontri.js — chi si incontra in ogni cerchio e cosa si dice.
   Ogni incontro sta davanti a una lapide (lapide: indice in ordine
   da sinistra) e parte da solo quando Dante si avvicina: non si
   passa senza averlo ascoltato.
   - custode: true  il personaggio È la serratura di quella lapide:
                    niente enigma, il passaggio si apre parlando
                    e rispondendo bene alle sue domande (+200).
   - apre: true     il passaggio si apre da solo (il Messo celeste).
   Le domande (engine/dialogo.js): una risposta sbagliata non fa male,
   toglie 50 punti, e la domanda torna detta in un altro modo con
   un'altra combinazione di risposte (la giusta, in un'altra forma,
   e due sbagliate prese fra quelle non ancora viste).
   Le risposte giuste sono quelle che nel poema danno Dante o Virgilio.
   I versi (verso: true) sono di Dante; il resto è parafrasi o
   battuta di gioco.
   ============================================================ */
const v = (chi, testo) => ({ chi, testo, verso: true });
const d = (chi, testo) => ({ chi, testo });
const n = testo => ({ chi: null, testo, verso: true });       // il narratore
/* una domanda: chi la fa, le formulazioni, [risposte giuste, battute dopo], [[sbagliata, battute dopo], …] */
const q = (chi, testi, [giuste, poi], sbagliate) => ({
  chi, domanda: { testi, giusta: { t: giuste, poi }, sbagliate: sbagliate.map(([t, ...poi]) => ({ t, poi })) }
});

export const INCONTRI = {
  antinferno: [{
    chi: 'Caronte', lapide: 2, custode: true, righe: [
      v('Caronte', 'Guai a voi, anime prave! Non isperate mai veder lo cielo: i’ vegno per menarvi a l’altra riva ne le tenebre etterne, in caldo e ’n gelo.'),
      v('Caronte', 'E tu che se’ costì, anima viva, pàrtiti da cotesti che son morti.'),
      q('Caronte', [
        'Ebbene? Perché un vivo dovrebbe salire sulla mia barca?',
        'Allora? Parla, anima viva: perché dovrei portarti di là?',
        'Te lo chiedo in un altro modo: con quale diritto un vivo attraversa l’Acheronte?'
      ], [[
        'Non è per mio volere: risponda la mia guida.',
        'Lo vuole chi può ciò che vuole: lascia parlare il mio maestro.',
        'Non lo chiedo io: è voluto dall’alto, e la mia guida te lo dirà.'
      ], [
        v('Virgilio', 'Caron, non ti crucciare: vuolsi così colà dove si puote ciò che si vuole, e più non dimandare.'),
        n('Quinci fuor quete le lanose gote al nocchier de la livida palude, che ’ntorno a li occhi avea di fiamme rote.'),
        d('Caronte', '…Salite. E non toccate l’acqua.')
      ]], [
        ['Sono morto anch’io: guardami bene.', d('Caronte', 'Le ombre non fanno ombra, e tu sì. Non mentire al nocchiero della livida palude.')],
        ['Fatti da parte, vecchio, o passo con la spada.', d('Caronte', 'Batto col remo qualunque s’adagia! E anche chi alza la voce.')],
        ['Ti pago: ho una moneta d’argento.', d('Caronte', 'Non traghetto i vivi per denaro. L’argento, qui, non compra niente.')],
        ['Passerò a nuoto, se non mi porti.', d('Caronte', 'Nell’Acheronte? Prova, e resterai con loro per sempre.')],
        ['Sono un poeta: i poeti passano ovunque.', d('Caronte', 'Qui passano solo le anime prave. I tuoi versi non muovono il mio remo.')]
      ])
    ]
  }],
  limbo: [{
    chi: 'Omero', lapide: 3, custode: true, righe: [
      v('Omero', 'Onorate l’altissimo poeta: l’ombra sua torna, ch’era dipartita.'),
      v('Virgilio', 'Mira colui con quella spada in mano, che vien dinanzi ai tre sì come sire: quelli è Omero poeta sovrano.'),
      q('Omero', [
        'E tu, vivo tra le ombre, che cosa cerchi nel castello degli spiriti magni?',
        'Te lo chiedo ancora: che cosa sei venuto a cercare qui?',
        'Dimmelo in altre parole, fiorentino: perché sei arrivato fino al nobile castello?'
      ], [[
        'Imparare da voi: io seguo il mio maestro.',
        'Vengo per ascoltare voi, dietro alla mia guida.',
        'Cerco di imparare: il mio maestro mi conduce.'
      ], [
        d('Omero', 'Ben detto. Ma la porta del castello si apre solo a chi ha capito dove si trova.')
      ]], [
        ['La gloria: voglio il mio nome scritto accanto ai vostri.', d('Omero', 'La fama si guadagna cantando, non si chiede alla porta.')],
        ['Un’uscita: questo luogo è triste.', d('Omero', 'Triste? Qui non c’è pianto, solo sospiri. Chi non ascolta non trova uscite.')],
        ['La tua spada: ne porti una in mano.', d('Omero', 'Questa spada è un segno, non un’arma da prestare.')],
        ['Niente: passavo di qui per caso.', d('Omero', 'Nessuno passa per caso dal Limbo, e tanto meno un vivo.')]
      ]),
      q('Omero', [
        'Dimmi allora: perché siamo qui, noi che non peccammo?',
        'Pensaci bene: qual è la nostra colpa?',
        'Dillo con parole tue: perché le anime del Limbo sono perdute?'
      ], [[
        'Perché non aveste il battesimo: per questo, e non per altro, siete perduti.',
        'Vi mancò il battesimo: per questo solo difetto siete qui.',
        'Non per un peccato: solo perché non foste battezzati.'
      ], [
        v('Virgilio', 'Per tai difetti, non per altro rio, semo perduti, e sol di tanto offesi che sanza speme vivemo in disio.'),
        d('Omero', 'Hai ascoltato bene la tua guida. Entra: sarai sesto tra cotanto senno.'),
        v('Dante', 'Così andammo infino a la lumera, parlando cose che ’l tacere è bello.')
      ]], [
        ['Perché cantaste dèi falsi e bugiardi.', d('Omero', 'Cantammo ciò che vedevamo nel nostro tempo. Non è questa la colpa.')],
        ['Per un errore: presto ne uscirete.', d('Omero', 'Nessuno esce dal Limbo, fiorentino. Non dire ciò che non sai.')],
        ['Perché foste superbi del vostro ingegno.', d('Omero', 'L’ingegno è un dono, non una colpa. Cerca ancora.')],
        ['Perché combatteste guerre crudeli.', d('Omero', 'Chi fece guerre crudeli sta più giù. Qui la ragione è un’altra.')]
      ])
    ]
  }],
  lussuria: [{
    chi: 'Francesca', lapide: 3, custode: true, righe: [
      v('Dante', 'O anime affannate, venite a noi parlar, s’altri nol niega!'),
      q('Francesca', [
        'Di quel che udire e che parlar vi piace, noi udiremo e parleremo a voi, mentre che ’l vento, come fa, ci tace. Che cosa vuoi sapere?',
        'Il vento torna presto. Chiedi, finché tace.',
        'Ancora un soffio di quiete: che cosa vuoi sapere di noi due?'
      ], [[
        'Come vi vinse l’amore, se eravate soli e sanza sospetto?',
        'Dimmi come amore vi fece conoscere i dubbiosi desideri.',
        'Raccontami il primo momento: come capiste di amarvi?'
      ], [
        v('Francesca', 'Noi leggiavamo un giorno per diletto di Lancialotto come amor lo strinse; soli eravamo e sanza alcun sospetto.'),
        v('Francesca', 'Galeotto fu ’l libro e chi lo scrisse: quel giorno più non vi leggemmo avante.')
      ]], [
        ['Chi ti ha uccisa? Lo farò pagare.', v('Francesca', 'Caina attende chi a vita ci spense.'), d('Francesca', 'La vendetta non spetta a te.')],
        ['Perché non chiedi perdono? Forse il vento si fermerebbe.', v('Francesca', 'Se fosse amico il re de l’universo, noi pregheremmo lui de la tua pace.'), d('Francesca', 'Ma qui le preghiere non salgono.')],
        ['Perché Paolo non parla mai?', d('Francesca', 'Lui piange, e io parlo per tutti e due. Non è questo che volevi sapere.')],
        ['Ti penti di averlo amato?', v('Francesca', 'Amor, ch’a nullo amato amar perdona, mi prese del costui piacer sì forte, che, come vedi, ancor non m’abbandona.')]
      ]),
      v('Francesca', 'Nessun maggior dolore che ricordarsi del tempo felice ne la miseria.'),
      d('Francesca', 'Hai avuto pietà di noi: il masso che chiude il passo si scosta. Passa tra un soffio e l’altro.'),
      n('E caddi come corpo morto cade.')
    ]
  }],
  gola: [{
    chi: 'Ciacco', lapide: 2, custode: true, righe: [
      v('Ciacco', 'O tu che se’ per questo ’nferno tratto, riconoscimi, se sai: tu fosti, prima ch’io disfatto, fatto.'),
      q('Ciacco', [
        'Riconoscimi, se sai.',
        'Guardami meglio, sotto il fango.',
        'Non mi riconosci? Eppure mi hai visto tante volte, a Firenze.'
      ], [[
        'L’angoscia che hai ti toglie dalla mia mente: dimmi chi sei.',
        'Il dolore ti ha cambiato: non ti riconosco. Dimmi il tuo nome.',
        'La pena ti trasfigura: chi sei?'
      ], [
        v('Ciacco', 'Voi cittadini mi chiamaste Ciacco: per la dannosa colpa de la gola, come tu vedi, a la pioggia mi fiacco.')
      ]], [
        ['Un porco nel fango, ecco cosa sei.', d('Ciacco', 'Anche il fango ha memoria, fiorentino. E ci stai camminando dentro!')],
        ['Non ho tempo per i golosi.', d('Ciacco', 'Il tempo qui non finisce mai, come la grandine.')],
        ['Sei Filippo Argenti!', d('Ciacco', 'Argenti? Quello sta più giù, nel fango dell’ira. Guardami meglio.')],
        ['Non ti conosco e non voglio conoscerti.', d('Ciacco', 'Eppure ti ricorderai di me, quando tornerai a Firenze.')]
      ]),
      q('Ciacco', [
        'Chiedi, finché la bocca mi resta fuori dalla melma.',
        'Il fango sale. Chiedi qualcosa che valga la pena.',
        'Ho ancora fiato per una risposta: che cosa vuoi sapere?'
      ], [[
        'A che verranno i cittadini della città partita?',
        'Che ne sarà di Firenze, divisa in due parti?',
        'Dimmi il futuro della nostra città divisa.'
      ], [
        v('Ciacco', 'Dopo lunga tencione verranno al sangue.'),
        v('Ciacco', 'Giusti son due, e non vi sono intesi.'),
        d('Ciacco', 'Hai chiesto della tua città, non della mia pancia. Va’: la porta del cerchio è aperta.')
      ]], [
        ['C’è ancora qualcosa da mangiare, quaggiù?', v('Ciacco', 'Io sono al terzo cerchio, de la piova etterna, maladetta, fredda e greve.')],
        ['E tu, quando uscirai di qui?', v('Virgilio', 'Più non si desta di qua dal suon de l’angelica tromba.')],
        ['Che tempo farà domani, lassù?', d('Ciacco', 'Qui piove sempre. Del cielo di sopra non so più niente.')],
        ['Perché Cerbero non ti morde?', d('Ciacco', 'Ci morde, ci graffia, ci squarta. Chiedi d’altro.')]
      ]),
      v('Ciacco', 'Ma quando tu sarai nel dolce mondo, priegoti ch’a la mente altrui mi rechi.')
    ]
  }],
  stige: [{
    chi: 'Flegiàs', lapide: 1, custode: true, righe: [
      v('Flegiàs', 'Or se’ giunta, anima fella!'),
      q('Flegiàs', [
        'Chi siete voi due, per non tremare davanti al nocchiero dell’ira?',
        'Rispondi, anima fella!',
        'Te lo chiedo di nuovo: che cosa venite a fare sulla mia palude?'
      ], [[
        'Non siamo tuoi: siamo solo di passaggio.',
        'Non veniamo per restare: solo per passare.',
        'Non ci avrai: attraversiamo e basta.'
      ], [
        v('Virgilio', 'Flegiàs, Flegiàs, tu gridi a vòto: più non ci avrai che sol passando il loto.'),
        d('Flegiàs', 'Grrr… Passate, allora. Ma nel fango c’è chi non vi lascerà andare in pace.')
      ]], [
        ['Dannati come gli altri: portaci giù.', d('Flegiàs', 'Dannato, tu? La mia barca affonda sotto il tuo peso. I morti non pesano.')],
        ['Taci, o ti getto nella palude!', d('Flegiàs', 'L’ira è mia, non tua!')],
        ['Siamo messaggeri di Dite.', d('Flegiàs', 'Dite non manda i vivi. Menti male.')],
        ['Cerchiamo Filippo Argenti.', d('Flegiàs', 'Lo troverete da soli, nel fango. Non è una risposta.')]
      ]),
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
      q('Farinata', [
        'Chi fuor li maggior tui?',
        'Te lo chiedo ancora, Tosco: chi furono i tuoi antenati?',
        'Dimmelo chiaro: di che parte era la tua gente?'
      ], [[
        'Te lo dico senza nasconderti nulla: i miei sono guelfi.',
        'Guelfi, e non lo nascondo.',
        'La mia famiglia è di parte guelfa.'
      ], [
        v('Farinata', 'Fieramente furo avversi a me e a miei primi e a mia parte, sì che per due fiate li dispersi.')
      ]], [
        ['Non sono affari tuoi, eretico.', d('Farinata', 'Chi non dice il suo sangue non entra nella mia città.')],
        ['Ghibellini, come te.', d('Farinata', 'Menti: la tua parlata ti tradisce. La tua lingua è di parte avversa.')],
        ['Nessuna parte: non mi occupo di politica.', d('Farinata', 'A Firenze tutti hanno una parte. Anche chi dice di no.')],
        ['Contadini del Mugello.', d('Farinata', 'Non ti chiedo dove zappavano, ma da che parte stavano.')]
      ]),
      q('Farinata', [
        'E perché il popolo di Firenze è così crudele coi miei?',
        'Ricordi Montaperti? Perché Firenze mi odia?',
        'Dimmi la ragione delle leggi di Firenze contro gli Uberti.'
      ], [[
        'Per lo strazio e ’l grande scempio che fece l’Arbia colorata in rosso.',
        'Per la strage di Montaperti, quando l’Arbia si tinse di rosso.',
        'Per il sangue di Montaperti, che fece rosso il fiume Arbia.'
      ], [
        v('Farinata', 'Ma fu’ io solo, là dove sofferto fu per ciascun di tòrre via Fiorenza, colui che la difesi a viso aperto.'),
        d('Farinata', 'Hai la lingua tagliente di un guelfo. Passa: la mia tomba non ti tratterrà.')
      ]], [
        ['Perché siete eretici.', d('Farinata', 'Non è l’eresia che Firenze mi rinfaccia.')],
        ['Non lo so.', d('Farinata', 'Chi non sa la storia della sua città non dovrebbe giudicarla.')],
        ['Perché eravate troppo ricchi.', d('Farinata', 'Molti erano ricchi. Pensa al sangue, non all’oro.')],
        ['Per invidia delle vostre torri.', d('Farinata', 'Le torri si abbattono. Il rancore viene da una battaglia.')]
      ])
    ]
  }],
  violenza: [{
    chi: 'Pier delle Vigne', lapide: 2, custode: true, righe: [
      v('Virgilio', 'Se tu tronchi qualche fraschetta d’una d’este piante, li pensier c’hai si faran tutti monchi.'),
      n('Allor porsi la mano un poco avante e colsi un ramicel da un gran pruno.'),
      q('Pier delle Vigne', [
        'Perché mi schiante? Non hai tu spirto di pietade alcuno?',
        'Il ramo sanguina ancora. Rispondimi: perché?',
        'Perché hai spezzato un ramo di me?'
      ], [[
        'Perdonami: non sapevo che fossi un’anima. Dimmi chi sei.',
        'Non sapevo che l’albero fossi tu: perdonami, e dimmi il tuo nome.',
        'È stato un errore, e me ne pento: chi sei?'
      ], [
        v('Pier delle Vigne', 'Io son colui che tenni ambo le chiavi del cor di Federigo.'),
        v('Pier delle Vigne', 'L’animo mio, per disdegnoso gusto, credendo col morir fuggir disdegno, ingiusto fece me contra me giusto.')
      ]], [
        ['Sei solo un albero: posso spezzarti quanto voglio.', v('Pier delle Vigne', 'Uomini fummo, e or siam fatti sterpi: ben dovrebb’esser la tua man più pia.')],
        ['Volevo vedere se sanguinavi.', d('Pier delle Vigne', 'Sangue e parole escono insieme da questa ferita. Che crudeltà è la tua?')],
        ['Mi serviva un bastone.', d('Pier delle Vigne', 'Un bastone fatto della mia carne? Pensa a ciò che dici.')],
        ['Me l’ha detto la mia guida.', d('Virgilio', 'L’ho fatto perché tu credessi. Ma chiedigli perdono tu, figliuolo.')]
      ]),
      q('Pier delle Vigne', [
        'Se torni nel mondo, che cosa dirai di me?',
        'Ti prego: che cosa dirai di me, lassù?',
        'Lassù mi credono un traditore. Tu che cosa racconterai?'
      ], [[
        'Che non rompesti mai fede al tuo signore.',
        'Che fosti fedele a Federico fino all’ultimo.',
        'Che l’invidia ti calunniò, ma tu restasti fedele.'
      ], [
        v('Pier delle Vigne', 'Vi giuro che già mai non ruppi fede al mio segnor, che fu d’onor sì degno.'),
        d('Pier delle Vigne', 'Va’. La selva ti lascia passare.')
      ]], [
        ['Che ti uccidesti per viltà.', d('Pier delle Vigne', 'La mia morte è già la mia condanna. Non aggiungerne un’altra.')],
        ['Niente: nessuno ricorda i suicidi.', d('Pier delle Vigne', 'Allora sarò dimenticato due volte. Ti prego, pensaci meglio.')],
        ['Che tradisti l’imperatore.', d('Pier delle Vigne', 'È proprio questa menzogna che mi ha portato qui.')],
        ['Che sei diventato un bell’albero.', d('Pier delle Vigne', 'Ridi di un’anima chiusa nel legno? Pensaci meglio.')]
      ])
    ]
  }, {
    chi: 'Brunetto', lapide: 5, custode: true, righe: [
      v('Brunetto', 'Qual maraviglia!'),
      v('Dante', 'Siete voi qui, ser Brunetto?'),
      q('Brunetto', [
        'Figliuol mio, qual fortuna o destino anzi l’ultimo dì qua giù ti mena?',
        'Dimmi, figliuolo: perché sei qui da vivo?',
        'Non mi hai risposto: chi ti porta quaggiù prima del tempo?'
      ], [[
        'Mi smarrii in una valle, e questa guida mi riconduce a casa.',
        'Mi persi in una selva, e il maestro mi riporta sulla via.',
        'Ero smarrito: questa guida mi conduce, per riportarmi a casa.'
      ], [
        v('Brunetto', 'Se tu segui tua stella, non puoi fallire a glorioso porto.')
      ]], [
        ['Sono morto anch’io, maestro.', d('Brunetto', 'Tu? Hai l’ombra sotto i piedi. Non mentire a chi ti ha insegnato a scrivere.')],
        ['Che ci fate voi, tra questi dannati?', d('Brunetto', 'Non giudicare il fuoco che mi cade addosso, figliuolo. Rispondi a me, piuttosto.')],
        ['Sono venuto a cercarvi.', d('Brunetto', 'Per me? Nessuno scende all’Inferno per un vecchio maestro. Dimmi il vero.')],
        ['Per caso: ho sbagliato strada.', d('Brunetto', 'Il caso non porta i vivi fin qui. C’è qualcuno con te, lo vedo.')]
      ]),
      q('Brunetto', [
        'Ricordi che cosa ti ho insegnato, quando eri giovane?',
        'Pensaci: che cosa ti insegnavo?',
        'Quale lezione ti ho lasciato, nel mondo?'
      ], [[
        'Come l’uomo si fa eterno.',
        'Come l’uomo si eterna, con le opere e la fama.',
        'A vivere per sempre nelle opere che si lasciano.'
      ], [
        v('Brunetto', 'Sieti raccomandato il mio Tesoro, nel qual io vivo ancora, e più non cheggio.'),
        d('Brunetto', 'Va’, la porta è aperta. Corri, e non fermarti allo scoperto: chi di noi si ferma giace cent’anni sotto il fuoco.')
      ]], [
        ['A far soldi con la penna.', d('Brunetto', 'Pecunia? No, figliuolo: fama, e fama che non muore.')],
        ['A obbedire ai potenti.', d('Brunetto', 'I potenti di Firenze ti cacceranno. Ricordalo, piuttosto.')],
        ['A scrivere in latino.', d('Brunetto', 'La lingua conta poco: conta ciò che resta di te.')],
        ['A non fidarmi di nessuno.', d('Brunetto', 'Fidati della tua stella, piuttosto. Ricorda meglio.')]
      ])
    ]
  }],
  malebolge: [{
    chi: 'Ulisse', lapide: 4, custode: true, righe: [
      v('Virgilio', 'Là dentro si martira Ulisse e Diomede.'),
      q('Virgilio', [
        'Lascia parlare a me: son greci, e forse sarebbero schivi del tuo detto. Che cosa vuoi chiedere alla fiamma?',
        'Che cosa chiedo alla fiamma cornuta?',
        'La fiamma trema: scegli bene che cosa domandarle.'
      ], [[
        'Dove andò a morire, quando si perse.',
        'Come finì il suo ultimo viaggio.',
        'Dove lo portò il folle volo, alla fine.'
      ], [
        v('Ulisse', 'Considerate la vostra semenza: fatti non foste a viver come bruti, ma per seguir virtute e canoscenza.'),
        v('Ulisse', 'De’ remi facemmo ali al folle volo.'),
        d('Ulisse', 'Il mare si richiuse sopra di noi. Tu che hai ancora una strada, non sprecarla: il ponte regge chi ha ascoltato fino in fondo.')
      ]], [
        ['Del cavallo di Troia: com’era fatto, dentro?', d('Ulisse', 'L’inganno del cavallo è la mia pena: non chiedermi di vantarmene!')],
        ['Se ha trovato il tesoro di Troia.', d('Virgilio', 'Non è l’oro che cerchi, figliuolo. Chiedi della sua fine.')],
        ['Come si chiama sua moglie.', d('Virgilio', 'Penelope lo aspettò, ma non è lei che lo ha perduto. Chiedi d’altro.')],
        ['Perché brucia insieme a Diomede.', d('Virgilio', 'Questo lo so io, e te l’ho detto. Chiedi ciò che non sai.')]
      ])
    ]
  }],
  cocito: [{
    chi: 'Ugolino', lapide: 4, custode: true, righe: [
      n('La bocca sollevò dal fiero pasto quel peccator, forbendola a’ capelli del capo ch’elli avea di retro guasto.'),
      v('Ugolino', 'Tu vuo’ ch’io rinovelli disperato dolor che ’l cor mi preme già pur pensando, pria ch’io ne favelli.'),
      q('Ugolino', [
        'Ma se le mie parole esser dien seme che frutti infamia al traditor ch’i’ rodo, parlare e lagrimar vedrai insieme. Perché mi chiami?',
        'Perché mi hai chiamato via dal mio pasto?',
        'Dimmi che cosa vuoi da me, prima che il gelo ci chiuda la bocca.'
      ], [[
        'Dimmi il perché del tuo odio, e io lo racconterò nel mondo.',
        'Raccontami la tua storia: la porterò su, fra i vivi.',
        'Voglio sapere che cosa ti fece, per dirlo nel mondo.'
      ], [
        v('Ugolino', 'Tu dei saper ch’i’ fui conte Ugolino, e questi è l’arcivescovo Ruggieri.'),
        v('Ugolino', 'Poscia, più che ’l dolor, poté ’l digiuno.'),
        d('Ugolino', 'Va’, e racconta. Il ghiaccio ti lascia passare.')
      ]], [
        ['Lascialo stare: anche lui ha già la sua pena.', d('Ugolino', 'La sua pena sono io. E tu non sai che cosa fece ai miei figli.')],
        ['Che sapore ha un arcivescovo?', d('Ugolino', 'Ridi del mio pasto? Qui il gelo ti chiuderà la bocca!')],
        ['Niente: mi sono sbagliato.', d('Ugolino', 'Nessuno sbaglia, in fondo all’Inferno. Che cosa vuoi?')],
        ['Sei tu il traditore di Pisa?', d('Ugolino', 'Pisa mi chiamò traditore. Ma ascolta chi tradì me.')]
      ]),
      d('Virgilio', 'Non fermarti, figliuolo: qui il freddo prende anche le lacrime.')
    ]
  }]
};

/* le minacce dei guardiani, prima del duello (nome del tipo → battute).
   La risposta giusta al primo colpo indebolisce il guardiano: comincia
   il duello stordito e con un quarto di vita in meno. Sbagliare toglie
   punti e la domanda torna in un'altra forma. */
export const MINACCE = {
  minosse: [
    v('Minosse', 'O tu che vieni al doloroso ospizio, guarda com’entri e di cui tu ti fide; non t’inganni l’ampiezza de l’intrare!'),
    q('Minosse', [
      'Confessa, anima viva: la mia coda dirà il tuo cerchio.',
      'Parla! Perché un vivo entra nel doloroso ospizio?',
      'Te lo chiedo ancora: con che diritto passi davanti al giudice?'
    ], [[
      'Il mio andare è voluto in Cielo: non impedirlo.',
      'Non vengo per essere giudicato: così si vuole lassù.',
      'È voluto dove si può ciò che si vuole: lasciami andare.'
    ], [
      v('Virgilio', 'Perché pur gride? Non impedir lo suo fatale andare: vuolsi così colà dove si puote ciò che si vuole, e più non dimandare.'),
      d('Minosse', '(Le parole del Cielo lo fanno vacillare.) …Il Cielo è lontano. La mia coda è qui!')
    ]], [
      ['Ho peccato di superbia: giudicami.', d('Minosse', 'Allora la coda ti cinge… e gli artigli fanno il resto!')],
      ['Non ti devo niente, mostro.', d('Minosse', 'Allora ti giudico con gli artigli!')],
      ['Sono morto ieri, a Firenze.', d('Minosse', 'Morto? Il tuo cuore batte. Il giudice non si inganna!')],
      ['Lasciami passare e ti loderò nei miei versi.', d('Minosse', 'I versi non piegano la mia coda!')]
    ])
  ],
  cerbero: [
    d('Cerbero', 'Grrraaah! (Tre gole latrano insieme sopra i dannati sommersi.)'),
    q('Virgilio', [
      'Ha fame, figliuolo, tre volte fame. Che cosa gli gettiamo?',
      'Tre gole aperte: che cosa le chiude?',
      'Pensa in fretta: come si quieta la bestia?'
    ], [[
      'Una manciata di terra nelle bocche affamate.',
      'Terra: due pugni di fango nelle tre gole.',
      'Gli gettiamo la terra: la ingoierà e tacerà.'
    ], [
      n('Lo duca mio distese le sue spanne, prese la terra, e con piene le pugna la gittò dentro a le bramose canne.')
    ]], [
      ['La mia spada, e basta.', d('Virgilio', 'Allora che sia la spada. Ma attento alle tre bocche!')],
      ['Niente: scappiamo.', d('Virgilio', 'Non si scappa da chi ha tre gole: ci ha già fiutati.')],
      ['Una pozione: forse si addormenta.', d('Virgilio', 'Le pozioni servono a te, non a lui. Guarda che cosa c’è per terra.')],
      ['Una delle anime: ne ha tante intorno.', d('Virgilio', 'Le anime le graffia già. Non è carne quello che lo quieta.')]
    ])
  ],
  pluto: [
    v('Pluto', 'Pape Satàn, pape Satàn aleppe!'),
    q('Virgilio', [
      'Non ti noccia la tua paura. Che cosa gli rispondi?',
      'Grida parole senza senso: come lo zittisci?',
      'Pluto si gonfia di rabbia: che cosa gli dici?'
    ], [[
      'Taci, maledetto lupo!',
      'Taci, lupo maledetto: consumati dentro la tua rabbia.',
      'Zitto, lupo! Il nostro andare è voluto.'
    ], [
      v('Virgilio', 'Consuma dentro te con la tua rabbia. Non è sanza cagion l’andare al cupo.')
    ]], [
      ['Pape Satàn aleppe!', d('Pluto', 'ALEPPE! ALEPPE!')],
      ['Prendi il mio oro, e lasciaci passare.', d('Pluto', 'Oro! Tutto l’oro! E anche te!')],
      ['Che cosa vuol dire «Pape Satàn»?', d('Virgilio', 'Non perdere tempo con le sue parole: zittiscilo.')],
      ['Scusa, non volevamo disturbare.', d('Pluto', 'Disturbare? Il tesoro è mio! MIO!')]
    ])
  ],
  argenti: [
    v('Dante', 'Chi se’ tu che sì se’ fatto brutto?'),
    v('Filippo Argenti', 'Vedi che son un che piango.'),
    q('Filippo Argenti', [
      '(Allunga le mani fangose verso la barca.)',
      '(Si aggrappa al bordo e tira: la barca si inclina.)',
      '(Ti fissa con odio, sputando fango.)'
    ], [[
      'Con piangere e con lutto, spirito maledetto, rimani: ti conosco, anche se sei lordo tutto.',
      'Resta nel tuo fango, spirito maledetto: ti riconosco.',
      'Piangi pure, ma resta giù: so chi sei, Filippo Argenti.'
    ], [
      v('Virgilio', 'Alma sdegnosa, benedetta colei che ’n te s’incinse!')
    ]], [
      ['Povero spirito, vieni: ti aiuto a uscire dal fango.', d('Filippo Argenti', 'Vieni giù tu, piuttosto!')],
      ['Chi sei? Non ti riconosco.', d('Filippo Argenti', 'Sono Filippo Argenti! E adesso mi riconoscerai!')],
      ['Ti do la mia mano.', d('Filippo Argenti', 'Bene! Ti tiro giù con me!')],
      ['Rema più forte, Flegiàs!', d('Filippo Argenti', 'Non scapperete! Vi tiro giù!')]
    ])
  ],
  minotauro: [
    d('Il Minotauro', '(Ci vede, e morde sé stesso come chi l’ira divora da dentro. Poi abbassa le corna.)'),
    q('Virgilio', [
      'L’ira lo acceca. Che cosa gli gridiamo?',
      'Abbassa le corna per caricare: che cosa gli dici?',
      'Pensa a chi lo vinse nel mondo: che cosa gli gridi?'
    ], [[
      'Forse credi che qui ci sia il duca d’Atene, che nel mondo ti diede la morte?',
      'Non sono il duca d’Atene: ma ricordi chi ti uccise?',
      'Teseo non è qui: ma pensa a come ti vinse!'
    ], [
      n('Qual è quel toro che si slaccia in quella c’ha ricevuto già ’l colpo mortale, che gir non sa, ma qua e là saltella.')
    ]], [
      ['Fatti da parte, bestia!', d('Il Minotauro', '(Sbuffa e raspa la roccia.)')],
      ['Non vogliamo combattere.', d('Il Minotauro', '(Non capisce le parole. Capisce solo la paura.)')],
      ['Dov’è il labirinto?', d('Il Minotauro', '(Ruggisce: il labirinto lo ricorda, e con rabbia.)')],
      ['Ti porto da tua madre.', d('Il Minotauro', '(Lo fa infuriare ancora di più.)')]
    ])
  ],
  malacoda: [
    v('Malacoda', 'Più oltre andar per questo iscoglio non si potrà, però che giace tutto spezzato al fondo l’arco sesto.'),
    q('Malacoda', [
      'Vi do dieci dei miei come scorta. Accettate?',
      'Allora? Barbariccia e i suoi vi accompagnano volentieri…',
      'Ultima offerta: la mia scorta fino al ponte. Sì o no?'
    ], [[
      'No: i tuoi diavoli digrignano i denti e ci minacciano con le ciglia.',
      'No, grazie: andiamo da soli. Non mi fido della tua scorta.',
      'Rifiutiamo: chi ha la coda mente.'
    ], [
      d('Virgilio', 'Ben detto: ci ha mentito sul ponte. Non fidarti di chi ha la coda.')
    ]], [
      ['Sì, grazie della scorta.', d('Malacoda', 'Ah! Allora andate con Barbariccia… a fare la fine del lucchese!')],
      ['Dove porta il ponte?', d('Malacoda', 'Da nessuna parte, sciocco.')],
      ['Quanto costa la scorta?', d('Malacoda', 'Niente… solo un pezzo di te!')],
      ['Possiamo passare dal ponte rotto?', d('Malacoda', 'Rotto da secoli! Da secoli! Ah ah!')]
    ])
  ]
};
