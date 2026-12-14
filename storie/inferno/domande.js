/* ============================================================
   domande.js — le domande delle lapidi, zona per zona.
   SEGNAPOSTO: l'utente fornirà domande, testi e audio definitivi.

   Domande da gioco: corte, con risposte brevi; la risposta si
   sente nel verso che viene recitato. Sbagliare non uccide: la
   lapide si richiude per qualche secondo e Virgilio dà il consiglio.

   Formato:
     d         la domanda
     giuste    3 risposte giuste   (ne viene mostrata UNA, a caso)
     sbagliate 6 risposte sbagliate (ne vengono mostrate DUE, a caso)
     aiuto     il consiglio di Virgilio (tasto V o dopo un errore)
     versi     'canto.verso' di una terzina del nastro, oppure { c, n, v:[...], p }

   I versi dei Canti VII–XXXIV qui sotto sono stati trascritti a memoria
   dal testo della Commedia (pubblico dominio): vanno controllati su
   un'edizione (Petrocchi) prima della versione definitiva.
   ============================================================ */
const T = (c, n, v, p) => ({ c, n, v, p });

export const DOMANDE = {
  antinferno: [
    { d: 'Chi ha creato la porta dell’Inferno?', giuste: ['Dio', 'La divina podestate', 'La somma sapïenza'], sbagliate: ['Lucifero', 'Minosse', 'I giganti', 'Caronte', 'Gli angeli ribelli', 'Virgilio'],
      aiuto: 'L’iscrizione parla di potenza, sapienza e amore: è opera del Cielo.', versi: '3.4' },
    { d: 'Chi corre dietro all’insegna, punto dalle vespe?', giuste: ['Gli ignavi', 'I vili', 'Chi visse senza infamia e senza lode'], sbagliate: ['I golosi', 'I lussuriosi', 'Gli eretici', 'I traditori', 'Gli avari', 'I superbi'],
      aiuto: 'Non scelsero mai, né il bene né il male.',
      versi: T(3, 34, ['Ed elli a me: «Questo misero modo', 'tegnon l’anime triste di coloro', 'che visser sanza ’nfamia e sanza lodo.'], 'E lui a me: «Questa misera condizione è quella delle anime tristi di coloro che vissero senza infamia e senza lode.') },
    { d: 'Chi traghetta le anime oltre l’Acheronte?', giuste: ['Caronte', 'Il vecchio «bianco per antico pelo»', 'Il nocchiero della livida palude'], sbagliate: ['Flegiàs', 'Minosse', 'Cerbero', 'Gerione', 'Pluto', 'Anteo'],
      aiuto: 'Un vecchio bianco di pelo, con una barca e gli occhi di brace.',
      versi: T(3, 82, ['Ed ecco verso noi venir per nave', 'un vecchio, bianco per antico pelo,', 'gridando: «Guai a voi, anime prave!'], 'Ed ecco venire verso di noi su una barca un vecchio, bianco per l’età, che gridava: «Guai a voi, anime malvagie!') }
  ],

  limbo: [
    { d: 'Che cosa sveglia Dante nel Limbo?', giuste: ['Un tuono', 'Un greve truono', 'Un rumore cupo'], sbagliate: ['Una campana', 'La voce di Beatrice', 'Un latrato', 'Un grido', 'Il vento', 'Un canto'],
      aiuto: 'Un rumore forte, come in un temporale.', versi: '4.1' },
    { d: 'Che cosa si sente nel Limbo?', giuste: ['Sospiri', 'Solo sospiri', 'Sospiri senza pianto'], sbagliate: ['Urla', 'Bestemmie', 'Grida di dolore', 'Tuoni', 'Catene', 'Fiamme'],
      aiuto: 'Non c’è pianto: solo un respiro triste che fa tremare l’aria.', versi: '4.25' },
    { d: 'Perché queste anime sono qui?', giuste: ['Non ebbero il battesimo', 'Mancò loro il battesimo', 'Vissero senza la fede in Cristo'], sbagliate: ['Furono golosi', 'Furono violenti', 'Tradirono', 'Rubarono', 'Furono avari', 'Si uccisero'],
      aiuto: 'Non peccarono: mancò loro «la porta de la fede».',
      versi: T(4, 34, ['ch’ei non peccaro; e s’elli hanno mercedi,', 'non basta, perché non ebber battesmo,', 'ch’è porta de la fede che tu credi;'], 'che non peccarono; e se hanno dei meriti, non basta, perché non ebbero il battesimo, che è la porta della fede in cui credi.') },
    { d: 'Chi viene onorato dalle voci del Limbo?', giuste: ['Virgilio', 'L’altissimo poeta', 'La guida di Dante'], sbagliate: ['Dante', 'Omero', 'Beatrice', 'Enea', 'Cesare', 'Aristotele'],
      aiuto: 'L’ombra che era partita ora torna: è la tua guida.',
      versi: T(4, 79, ['Intanto voce fu per me udita:', '«Onorate l’altissimo poeta;', 'l’ombra sua torna, ch’era dipartita».'], 'Intanto udii una voce: «Onorate il sommo poeta; la sua ombra, che era partita, ritorna».') },
    { d: 'Chi è il «poeta sovrano»?', giuste: ['Omero', 'Il poeta dell’Iliade', 'Il primo dei quattro poeti'], sbagliate: ['Lucano', 'Ovidio', 'Orazio', 'Stazio', 'Catullo', 'Esiodo'],
      aiuto: 'Il poeta greco che cantò Achille e Ulisse.',
      versi: T(4, 88, ['quelli è Omero poeta sovrano;', 'l’altro è Orazio satiro che vene;', 'Ovidio è ’l terzo, e l’ultimo Lucano.'], 'quello è Omero, il re dei poeti; l’altro che viene è Orazio, autore di satire; il terzo è Ovidio e l’ultimo Lucano.') },
    { d: 'Quante mura ha il nobile castello?', giuste: ['Sette', 'Sette cerchia', 'Sette alte mura'], sbagliate: ['Tre', 'Nove', 'Cinque', 'Due', 'Dieci', 'Quattro'],
      aiuto: 'Quanti i giorni della settimana.',
      versi: T(4, 106, ['Venimmo al piè d’un nobile castello,', 'sette volte cerchiato d’alte mura,', 'difeso intorno d’un bel fiumicello.'], 'Arrivammo ai piedi di un nobile castello, circondato sette volte da alte mura e difeso tutto intorno da un bel fiumicello.') },
    { d: 'Chi è il «maestro di color che sanno»?', giuste: ['Aristotele', 'Il maestro dei filosofi', 'Il più grande dei filosofi'], sbagliate: ['Platone', 'Socrate', 'Euclide', 'Tolomeo', 'Seneca', 'Cicerone'],
      aiuto: 'Il filosofo greco più studiato nel Medioevo.',
      versi: T(4, 130, ['Poi ch’innalzai un poco più le ciglia,', 'vidi ’l maestro di color che sanno', 'seder tra filosofica famiglia.'], 'Alzando un po’ di più lo sguardo, vidi il maestro dei sapienti, Aristotele, seduto in mezzo alla famiglia dei filosofi.') }
  ],

  lussuria: [
    { d: 'Chi giudica le anime all’ingresso?', giuste: ['Minosse', 'Minòs', 'Il giudice con la coda'], sbagliate: ['Caronte', 'Cerbero', 'Pluto', 'Lucifero', 'Flegiàs', 'Gerione'],
      aiuto: 'Avvolge la coda tante volte quanti sono i cerchi da scendere.',
      versi: T(5, 4, ['Stavvi Minòs orribilmente, e ringhia:', 'essamina le colpe ne l’intrata;', 'giudica e manda secondo ch’avvinghia.'], 'Lì sta Minosse, orribile, e ringhia: esamina le colpe all’ingresso, giudica e manda giù secondo come si avvolge la coda.') },
    { d: 'Che cosa trascina i lussuriosi?', giuste: ['La bufera', 'La bufera infernal', 'Un vento che non si ferma'], sbagliate: ['Il fuoco', 'La pioggia', 'Il fango', 'Il ghiaccio', 'Un fiume', 'La grandine'],
      aiuto: 'Come la passione in vita: li travolge senza pace. Salta nelle pause del vento!',
      versi: T(5, 31, ['La bufera infernal, che mai non resta,', 'mena li spirti con la sua rapina;', 'voltando e percotendo li molesta.'], 'La bufera infernale, che non si ferma mai, trascina gli spiriti con la sua violenza, e li tormenta facendoli girare e sbattere.') },
    { d: 'A quali uccelli somigliano le anime nel vento?', giuste: ['Agli stornelli', 'Agli storni', 'A stormi di uccelli'], sbagliate: ['Ai corvi', 'Alle aquile', 'Ai gabbiani', 'Ai pipistrelli', 'Alle colombe', 'Ai falchi'],
      aiuto: 'Uccelli che d’inverno volano in schiere larghe e piene.',
      versi: T(5, 40, ['E come li stornei ne portan l’ali', 'nel freddo tempo, a schiera larga e piena,', 'così quel fiato li spiriti mali'], 'E come gli storni sono portati dalle loro ali, nella stagione fredda, in stormi larghi e fitti, così quel vento porta gli spiriti malvagi') },
    { d: 'Quale regina guida la schiera?', giuste: ['Semiramide', 'Semiramìs', 'La regina che successe a Nino'], sbagliate: ['Cleopatra', 'Elena', 'Didone', 'Francesca', 'Beatrice', 'Medea'],
      aiuto: 'Sposò Nino e regnò sulla terra del Sultano.',
      versi: T(5, 58, ['Ell’è Semiramìs, di cui si legge', 'che succedette a Nino e fu sua sposa:', 'tenne la terra che ’l Soldan corregge.'], 'Lei è Semiramide, di cui si legge che successe a Nino e fu sua sposa: governò la terra che oggi regge il Sultano.') },
    { d: 'Chi non perdona a nessun amato di amare?', giuste: ['Amore', 'Amor', 'L’Amore'], sbagliate: ['La Fortuna', 'La Morte', 'Il Destino', 'Minosse', 'La Gelosia', 'Il Tempo'],
      aiuto: 'Francesca lo nomina all’inizio di tre terzine di fila.',
      versi: T(5, 103, ['Amor, ch’a nullo amato amar perdona,', 'mi prese del costui piacer sì forte,', 'che, come vedi, ancor non m’abbandona.'], 'L’amore, che non permette a nessuno che sia amato di non ricambiare, mi prese così forte per la bellezza di costui che, come vedi, non mi lascia ancora.') },
    { d: 'Qual è il dolore più grande, secondo Francesca?', giuste: ['Ricordare il tempo felice nella miseria', 'Ricordare la felicità quando si soffre', 'Ripensare ai giorni felici'], sbagliate: ['La bufera', 'La morte', 'Il tradimento', 'La solitudine', 'La fame', 'Il buio'],
      aiuto: '«Nessun maggior dolore…»: è un ricordo.',
      versi: T(5, 121, ['E quella a me: «Nessun maggior dolore', 'che ricordarsi del tempo felice', 'ne la miseria; e ciò sa ’l tuo dottore.'], 'E lei a me: «Non c’è dolore più grande che ricordare il tempo felice quando si è nella miseria; e lo sa bene il tuo maestro.') },
    { d: 'Che cosa fece da «Galeotto» a Paolo e Francesca?', giuste: ['Il libro', 'Un libro letto insieme', 'Il libro di Lancillotto'], sbagliate: ['Una lettera', 'Un anello', 'Un servo', 'Una canzone', 'Un dipinto', 'Un sogno'],
      aiuto: 'Leggevano insieme, e quel giorno non lessero più.',
      versi: T(5, 136, ['la bocca mi basciò tutto tremante.', 'Galeotto fu ’l libro e chi lo scrisse:', 'quel giorno più non vi leggemmo avante».'], 'mi baciò la bocca tutto tremante. Il libro e chi lo scrisse fecero da intermediari, come Galeotto: quel giorno non leggemmo più».') }
  ],

  gola: [
    { d: 'Com’è la pioggia del terzo cerchio?', giuste: ['Eterna e fredda', 'Maledetta e greve', 'Fredda e pesante'], sbagliate: ['Tiepida', 'Di fuoco', 'Di sangue', 'Leggera', 'Rara', 'Dolce'],
      aiuto: 'Non smette mai, ed è fredda e pesante.',
      versi: T(6, 7, ['Io sono al terzo cerchio, de la piova', 'etterna, maladetta, fredda e greve;', 'regola e qualità mai non l’è nova.'], 'Sono nel terzo cerchio, quello della pioggia eterna, maledetta, fredda e pesante: il suo ritmo e la sua natura non cambiano mai.') },
    { d: 'Quante gole ha Cerbero?', giuste: ['Tre', 'Tre gole', 'Tre teste'], sbagliate: ['Una', 'Due', 'Sette', 'Nove', 'Quattro', 'Sei'],
      aiuto: 'Quante le facce di Lucifero.',
      versi: T(6, 13, ['Cerbero, fiera crudele e diversa,', 'con tre gole caninamente latra', 'sovra la gente che quivi è sommersa.'], 'Cerbero, belva crudele e mostruosa, latra come un cane con tre gole sopra le anime che sono immerse qui.') },
    { d: 'Che cosa getta Virgilio nelle bocche di Cerbero?', giuste: ['La terra', 'Pugni di terra', 'Fango'], sbagliate: ['Carne', 'Pane', 'Sassi', 'Una spada', 'Monete', 'Ossa'],
      aiuto: 'La prende da terra a piene mani.',
      versi: T(6, 25, ['E ’l duca mio distese le sue spanne,', 'prese la terra, e con piene le pugna', 'la gittò dentro a le bramose canne.'], 'E la mia guida aprì le mani, prese della terra e, a pugni pieni, la gettò dentro quelle gole affamate.') },
    { d: 'Su che cosa camminano Dante e Virgilio?', giuste: ['Sulle ombre', 'Sulle anime distese', 'Sulle ombre dei golosi'], sbagliate: ['Su un ponte', 'Sull’acqua', 'Sul ghiaccio', 'Sulla sabbia', 'Sulle rocce', 'Su un sentiero'],
      aiuto: 'Le anime giacciono a terra e sembrano corpi, ma sono vuote.',
      versi: T(6, 34, ['Noi passavam su per l’ombre che adona', 'la greve pioggia, e ponavam le piante', 'sovra lor vanità che par persona.'], 'Noi passavamo sopra le ombre abbattute dalla pioggia pesante, e posavamo i piedi sulla loro apparenza vuota che sembra un corpo.') },
    { d: 'Come chiamavano a Firenze il goloso che parla a Dante?', giuste: ['Ciacco', 'Ciacco il fiorentino', 'Ciacco il goloso'], sbagliate: ['Farinata', 'Filippo Argenti', 'Brunetto', 'Ugolino', 'Pier delle Vigne', 'Bocca'],
      aiuto: 'Un soprannome che sa di porco.',
      versi: T(6, 52, ['Voi cittadini mi chiamaste Ciacco:', 'per la dannosa colpa de la gola,', 'come tu vedi, a la pioggia mi fiacco.'], 'Voi fiorentini mi chiamaste Ciacco: per il peccato rovinoso della gola, come vedi, mi consumo sotto la pioggia.') },
    { d: 'Quali sono le tre faville che accendono i cuori?', giuste: ['Superbia, invidia e avarizia', 'Invidia, superbia e avarizia', 'Avarizia, invidia e superbia'], sbagliate: ['Ira, gola e lussuria', 'Paura, viltà e pigrizia', 'Fede, speranza e carità', 'Odio, rancore e vendetta', 'Gola, accidia e ira', 'Fame, sete e sonno'],
      aiuto: 'Tre vizi capitali: c’è anche l’avidità.',
      versi: T(6, 73, ['Giusti son due, e non vi sono intesi;', 'superbia, invidia e avarizia sono', 'le tre faville c’hanno i cuori accesi».'], 'I giusti sono due, e nessuno li ascolta; superbia, invidia e avarizia sono le tre scintille che hanno incendiato i cuori».') },
    { d: 'Fino a quando i golosi non si sveglieranno più?', giuste: ['Fino al Giudizio', 'Fino alla tromba degli angeli', 'Fino alla fine dei tempi'], sbagliate: ['Fino a domani', 'Fino a Pasqua', 'Mai più, per sempre', 'Fino all’alba', 'Fino all’estate', 'Fino alla morte di Dante'],
      aiuto: 'Si sveglieranno al suono della «angelica tromba».',
      versi: T(6, 94, ['E ’l duca disse a me: «Più non si desta', 'di qua dal suon de l’angelica tromba,', 'quando verrà la nimica podesta:'], 'E la guida mi disse: «Non si sveglierà più fino al suono della tromba degli angeli, quando verrà il giudice nemico dei dannati:') }
  ],

  avarizia: [
    { d: 'Chi grida «Pape Satàn, pape Satàn aleppe»?', giuste: ['Pluto', 'Il demonio della ricchezza', 'Il «maladetto lupo»'], sbagliate: ['Minosse', 'Cerbero', 'Caronte', 'Lucifero', 'Flegiàs', 'Malacoda'],
      aiuto: 'Il custode del quarto cerchio, dalla voce chioccia.',
      versi: T(7, 1, ['«Pape Satàn, pape Satàn aleppe!»,', 'cominciò Pluto con la voce chioccia;', 'e quel savio gentil, che tutto seppe,'], '«Pape Satàn, pape Satàn aleppe!», cominciò a gridare Pluto con la voce rauca; e quel saggio gentile, che sapeva tutto,') },
    { d: 'Come chiama Pluto Virgilio per zittirlo?', giuste: ['Maladetto lupo', 'Lupo', 'Lupo maledetto'], sbagliate: ['Cane', 'Serpente', 'Drago', 'Porco', 'Corvo', 'Volpe'],
      aiuto: 'La bestia dell’avidità, quella che Dante incontrò nella selva.',
      versi: T(7, 7, ['Poi si rivolse a quella ’nfiata labbia,', 'e disse: «Taci, maladetto lupo!', 'consuma dentro te con la tua rabbia.'], 'Poi si voltò verso quella faccia gonfia d’ira e disse: «Taci, lupo maledetto! consumati dentro con la tua rabbia.') },
    { d: 'Che cosa spingono avari e prodighi?', giuste: ['Pesi', 'Massi', 'Grandi pesi col petto'], sbagliate: ['Carri', 'Barche', 'Botti', 'Ruote', 'Croci', 'Catene'],
      aiuto: 'Li rotolano col petto, come i massi di questo cerchio: saltali!',
      versi: T(7, 25, ['Qui vid’i’ gente più ch’altrove troppa,', 'e d’una parte e d’altra, con grand’urli,', 'voltando pesi per forza di poppa.'], 'Qui vidi una folla più numerosa che altrove, da una parte e dall’altra, che con grandi urla spingeva pesi con la forza del petto.') },
    { d: 'Che cosa si gridano quando si scontrano?', giuste: ['«Perché tieni?» e «Perché burli?»', 'Perché tieni? Perché butti?', 'Si rinfacciano la colpa'], sbagliate: ['«Pape Satàn!»', '«Aiuto!»', '«Guai a voi!»', '«Taci!»', '«Vendetta!»', 'Niente, stanno zitti'],
      aiuto: 'Gli avari tengono, i prodighi sprecano, cioè «burlano».',
      versi: T(7, 28, ['Percotëansi ’ncontro; e poscia pur lì', 'si rivolgea ciascun, voltando a retro,', 'gridando: «Perché tieni?» e «Perché burli?».'], 'Si scontravano; e poi lì stesso ognuno si voltava, tornando indietro, gridando: «Perché tieni?» e «Perché sprechi?».') },
    { d: 'Chi sono i tonsurati tra gli avari?', giuste: ['Chierici, papi e cardinali', 'Uomini di Chiesa', 'Papi e cardinali'], sbagliate: ['Soldati', 'Mercanti', 'Re', 'Poeti', 'Contadini', 'Banchieri'],
      aiuto: 'Hanno la chierica, il capo rasato.',
      versi: T(7, 46, ['Questi fuor cherci, che non han coperchio', 'piloso al capo, e papi e cardinali,', 'in cui usa avarizia il suo soperchio».'], 'Questi, che non hanno capelli sulla testa, furono chierici, papi e cardinali, nei quali l’avarizia arriva al suo eccesso».') },
    { d: 'A chi sono affidati i beni del mondo?', giuste: ['Alla Fortuna', 'Alla fortuna', 'A una ministra voluta da Dio'], sbagliate: ['A Pluto', 'Al Papa', 'All’imperatore', 'Al caso cieco', 'A Lucifero', 'Ai mercanti'],
      aiuto: 'Gira come una ruota e cambia chi è ricco.',
      versi: T(7, 61, ['Or puoi, figliuol, veder la corta buffa', 'd’i ben che son commessi a la fortuna,', 'per che l’umana gente si rabbuffa;'], 'Ora puoi vedere, figliolo, quanto è breve la beffa dei beni affidati alla fortuna, per i quali gli uomini si azzuffano;') },
    { d: 'In quale palude scende il ruscello?', giuste: ['Lo Stige', 'La palude Stigia', 'Stige'], sbagliate: ['L’Acheronte', 'Il Flegetonte', 'Il Cocito', 'Il Lete', 'L’Arno', 'L’Eunoè'],
      aiuto: 'La palude del quinto cerchio, degli iracondi.',
      versi: T(7, 106, ['In la palude va c’ha nome Stige', 'questo tristo ruscel, quand’è disceso', 'al piè de le maligne piagge grige.'], 'Questo triste ruscello, quando è sceso ai piedi delle maligne pendici grigie, finisce nella palude che si chiama Stige.') }
  ],

  stige: [
    { d: 'Chi c’è nel fango della palude?', giuste: ['Gli iracondi', 'Anime fangose e arrabbiate', 'Gente che si percuote'], sbagliate: ['I golosi', 'Gli avari', 'I lussuriosi', 'Gli ignavi', 'I traditori', 'Gli eretici'],
      aiuto: 'Nude e infangate, con la faccia piena di rabbia.',
      versi: T(7, 109, ['E io, che di mirare stava inteso,', 'vidi genti fangose in quel pantano,', 'ignude tutte, con sembiante offeso.'], 'E io, che guardavo con attenzione, vidi in quel pantano gente coperta di fango, tutta nuda, con l’aspetto furioso.') },
    { d: 'Con che cosa si colpiscono gli iracondi?', giuste: ['Con tutto il corpo', 'Con mani, testa, petto e piedi', 'Anche coi denti'], sbagliate: ['Con le spade', 'Con i bastoni', 'Con le pietre', 'Con le fruste', 'Con le catene', 'Non si colpiscono'],
      aiuto: 'Non solo con le mani: con tutto quello che hanno.',
      versi: T(7, 112, ['Queste si percotean non pur con mano,', 'ma con la testa e col petto e coi piedi,', 'troncandosi co’ denti a brano a brano.'], 'Queste anime si colpivano non solo con le mani, ma con la testa, col petto e coi piedi, strappandosi coi denti pezzo dopo pezzo.') },
    { d: 'Che cosa si vede in cima alla torre?', giuste: ['Due fiammette', 'Fuochi di segnale', 'Due piccole fiamme'], sbagliate: ['Un drago', 'Una bandiera', 'Le Furie', 'Una campana', 'Un angelo', 'Una stella'],
      aiuto: 'Segnali di fuoco, e da lontano un’altra luce risponde.',
      versi: T(8, 4, ['per due fiammette che i vedemmo porre,', 'e un’altra da lungi render cenno,', 'tanto ch’a pena il potea l’occhio tòrre.'], 'per due piccole fiamme che vedemmo accendere lassù, e un’altra che da lontano rispondeva al segnale, così lontana che l’occhio la vedeva appena.') },
    { d: 'Chi è il fiorentino che tutti assalgono?', giuste: ['Filippo Argenti', 'Il «fiorentino spirito bizzarro»', 'Argenti'], sbagliate: ['Ciacco', 'Farinata', 'Brunetto Latini', 'Ugolino', 'Cavalcante', 'Bocca degli Abati'],
      aiuto: 'Tutti gridano il suo nome: «A Filippo…!».',
      versi: T(8, 61, ['Tutti gridavano: «A Filippo Argenti!»;', 'e ’l fiorentino spirito bizzarro', 'in sé medesmo si volvea co’ denti.'], 'Tutti gridavano: «Addosso a Filippo Argenti!»; e lo spirito fiorentino, iroso, mordeva se stesso coi denti.') },
    { d: 'Come si chiama la città che si avvicina?', giuste: ['Dite', 'La città di Dite', 'La città di Lucifero'], sbagliate: ['Firenze', 'Roma', 'Troia', 'Gerusalemme', 'Babilonia', 'Tebe'],
      aiuto: 'Porta il nome che i Romani davano al re dei morti.',
      versi: T(8, 67, ['Lo buon maestro disse: «Omai, figliuolo,', 's’appressa la città c’ha nome Dite,', 'coi gravi cittadin, col grande stuolo».'], 'Il buon maestro disse: «Ormai, figliolo, si avvicina la città che si chiama Dite, con i suoi cittadini colpevoli e la loro grande folla».') },
    { d: 'Di che colore sono le torri di Dite?', giuste: ['Vermiglie', 'Rosse come il fuoco', 'Rosse'], sbagliate: ['Bianche', 'Nere', 'Dorate', 'Verdi', 'Azzurre', 'Grigie'],
      aiuto: 'Sembrano appena uscite dal fuoco.',
      versi: T(8, 70, ['E io: «Maestro, già le sue meschite', 'là entro certe ne la valle cerno,', 'vermiglie come se di foco uscite'], 'E io: «Maestro, già distinguo bene laggiù nella valle le sue torri, rosse come se fossero uscite dal fuoco') },
    { d: 'Chi guida la barca sulla palude?', giuste: ['Flegiàs', 'Flegias', 'Il galeoto della palude'], sbagliate: ['Caronte', 'Minosse', 'Gerione', 'Nesso', 'Anteo', 'Pluto'],
      aiuto: 'Virgilio gli risponde: «tu gridi a vòto».',
      versi: T(8, 19, ['«Flegïàs, Flegïàs, tu gridi a vòto»,', 'disse lo mio segnore, «a questa volta:', 'più non ci avrai che sol passando il loto».'], '«Flegiàs, Flegiàs, questa volta gridi a vuoto», disse il mio signore, «ci avrai con te solo per attraversare il fango».') }
  ],

  eresia: [
    { d: 'Chi apre la porta di Dite?', giuste: ['Il messo del cielo', 'Un angelo', 'Il messo celeste'], sbagliate: ['Virgilio', 'Le Furie', 'Medusa', 'Dante', 'I demoni', 'Caronte'],
      aiuto: 'Arriva pieno di sdegno e la apre con una verghetta.',
      versi: T(9, 88, ['Ahi quanto mi parea pien di disdegno!', 'Venne a la porta e con una verghetta', 'l’aperse, che non v’ebbe alcun ritegno.'], 'Ah, quanto mi sembrava pieno di sdegno! Venne alla porta e la aprì con una bacchetta, senza che nulla potesse resistergli.') },
    { d: 'Che cosa c’è tra le tombe?', giuste: ['Fiamme', 'Fuoco', 'Fiamme sparse'], sbagliate: ['Acqua', 'Ghiaccio', 'Serpenti', 'Fango', 'Fiori', 'Spine'],
      aiuto: 'Rendono le tombe roventi come ferro nella fucina. Passa quando si spengono!',
      versi: T(9, 118, ['ché tra gli avelli fiamme erano sparte,', 'per le quali eran sì del tutto accesi,', 'che ferro più non chiede verun’arte.'], 'perché tra le tombe erano sparse fiamme, che le rendevano così roventi che nessun mestiere chiede un ferro più rovente.') },
    { d: 'Chi giace nelle tombe infuocate?', giuste: ['Gli eretici', 'Gli eresiarche', 'I capi delle sette'], sbagliate: ['I golosi', 'Gli avari', 'I suicidi', 'I ladri', 'I traditori', 'Gli ignavi'],
      aiuto: 'Chi fondò o seguì dottrine contrarie alla fede.',
      versi: T(9, 127, ['E quelli a me: «Qui son li eresiarche', 'con lor seguaci, d’ogne setta, e molto', 'più che non credi son le tombe carche.'], 'E lui a me: «Qui ci sono i capi delle eresie con i loro seguaci, di ogni setta, e le tombe sono piene molto più di quanto credi.') },
    { d: 'Che cosa negavano Epicuro e i suoi seguaci?', giuste: ['L’anima immortale', 'Che l’anima sopravviva', 'La vita dopo la morte'], sbagliate: ['Che Dio esista', 'Che la terra sia tonda', 'Il valore del denaro', 'L’amore', 'La guerra', 'La poesia'],
      aiuto: '«L’anima col corpo morta fanno».',
      versi: T(10, 13, ['Suo cimitero da questa parte hanno', 'con Epicuro tutti suoi seguaci,', 'che l’anima col corpo morta fanno.'], 'Da questa parte hanno il loro cimitero Epicuro e tutti i suoi seguaci, che credono che l’anima muoia insieme al corpo.') },
    { d: 'Chi si alza dalla tomba «da la cintola in sù»?', giuste: ['Farinata', 'Farinata degli Uberti', 'Il capo dei ghibellini'], sbagliate: ['Cavalcante', 'Ciacco', 'Filippo Argenti', 'Brunetto', 'Epicuro', 'Pier delle Vigne'],
      aiuto: 'Virgilio lo indica: «Vedi là…».',
      versi: T(10, 31, ['Ed el mi disse: «Volgiti! Che fai?', 'Vedi là Farinata che s’è dritto:', 'da la cintola in sù tutto ’l vedrai».'], 'E lui mi disse: «Girati! Che fai? Guarda là Farinata che si è alzato: lo vedrai tutto, dalla cintura in su».') },
    { d: 'Come guarda Farinata l’Inferno?', giuste: ['Con disprezzo', 'A testa alta', 'Come se lo disprezzasse'], sbagliate: ['Piangendo', 'In ginocchio', 'Con paura', 'Nascosto', 'Tremando', 'Pregando'],
      aiuto: 'Sembra avere «l’inferno a gran dispitto».',
      versi: T(10, 34, ['Io avea già il mio viso nel suo fitto;', 'ed el s’ergea col petto e con la fronte', 'com’avesse l’inferno a gran dispitto.'], 'Io avevo già fissato lo sguardo nel suo; e lui si ergeva col petto e con la fronte come se disprezzasse profondamente l’Inferno.') },
    { d: 'Di chi è la tomba con la scritta?', giuste: ['Di papa Anastasio', 'Di un papa', 'Di Anastasio'], sbagliate: ['Di Farinata', 'Di Epicuro', 'Di Federico II', 'Di Fotino', 'Di Cavalcante', 'Di Bonifacio VIII'],
      aiuto: 'La scritta dice: «Anastasio papa guardo».',
      versi: T(11, 7, ['d’un grand’avello, ov’io vidi una scritta', 'che dicea: «Anastasio papa guardo,', 'lo qual trasse Fotin de la via dritta».'], 'di una grande tomba, dove vidi una scritta che diceva: «Custodisco papa Anastasio, che Fotino trascinò fuori dalla retta via».') }
  ],

  violenza: [
    { d: 'Chi sta sulla frana all’ingresso?', giuste: ['Il Minotauro', 'L’infamia di Creti', 'Il mostro di Creta'], sbagliate: ['Gerione', 'Cerbero', 'Un centauro', 'Medusa', 'Capaneo', 'Anteo'],
      aiuto: 'Metà uomo e metà toro, nato a Creta.',
      versi: T(12, 11, ['e ’n su la punta de la rotta lacca', 'l’infamïa di Creti era distesa', 'che fu concetta ne la falsa vacca;'], 'e in cima alla frana stava disteso il disonore di Creta, che fu concepito nella finta vacca;') },
    { d: 'In che cosa bollono i violenti contro il prossimo?', giuste: ['Nel sangue', 'Nel fiume di sangue', 'Nel Flegetonte'], sbagliate: ['Nella pece', 'Nel fango', 'Nell’acqua', 'Nell’olio', 'Nel ghiaccio', 'Nella lava'],
      aiuto: 'Versarono quello degli altri: ora ci bollono dentro.',
      versi: T(12, 46, ['Ma ficca li occhi a valle, ché s’approccia', 'la riviera del sangue in la qual bolle', 'qual che per vïolenza in altrui noccia».'], 'Ma guarda giù, perché si avvicina il fiume di sangue in cui bolle chiunque faccia del male agli altri con la violenza».') },
    { d: 'Chi fa il nido nella selva dei suicidi?', giuste: ['Le Arpie', 'Le brutte Arpie', 'Uccelli dal volto umano'], sbagliate: ['I corvi', 'Le Furie', 'I pipistrelli', 'Le aquile', 'I centauri', 'Le streghe'],
      aiuto: 'Cacciarono i Troiani dalle isole Strofadi.',
      versi: T(13, 10, ['Quivi le brutte Arpie lor nidi fanno,', 'che cacciar de le Strofade i Troiani', 'con tristo annunzio di futuro danno.'], 'Qui fanno i loro nidi le orribili Arpie, che cacciarono i Troiani dalle Strofadi con il triste annuncio di sventure future.') },
    { d: 'Che cosa piove sul sabbione?', giuste: ['Fuoco', 'Falde di fuoco', 'Fiocchi di fuoco'], sbagliate: ['Grandine', 'Sangue', 'Neve', 'Sassi', 'Cenere fredda', 'Acqua'],
      aiuto: 'Cade lento, come la neve in montagna senza vento.',
      versi: T(14, 28, ['Sovra tutto ’l sabbion, d’un cader lento,', 'piovean di foco dilatate falde,', 'come di neve in alpe sanza vento.'], 'Su tutto il sabbione, cadendo lentamente, piovevano larghe falde di fuoco, come la neve in montagna quando non c’è vento.') },
    { d: 'Che cosa grida Capaneo?', giuste: ['«Qual io fui vivo, tal son morto»', 'Che da morto è rimasto com’era', 'Che non è cambiato'], sbagliate: ['«Pietà!»', '«Pape Satàn!»', '«Perché mi schiante?»', '«Aiuto, maestro!»', '«Vendetta!»', '«Galeotto fu ’l libro»'],
      aiuto: 'Sfida Dio anche da morto, come in vita.',
      versi: T(14, 49, ['e quel medesmo, che si fu accorto', 'ch’io domandava il mio duca di lui,', 'gridò: «Qual io fui vivo, tal son morto.'], 'e lui stesso, accorgendosi che chiedevo di lui alla mia guida, gridò: «Come fui da vivo, così sono da morto.') },
    { d: 'Chi ritrova Dante sotto la pioggia di fuoco?', giuste: ['Brunetto Latini', 'Ser Brunetto', 'Il suo vecchio maestro'], sbagliate: ['Farinata', 'Ciacco', 'Virgilio', 'Guido Cavalcanti', 'Beatrice', 'Ulisse'],
      aiuto: 'Dante gli chiede stupito: «Siete voi qui, ser…?».',
      versi: T(15, 28, ['la conoscenza süa al mio ’ntelletto;', 'e chinando la mano a la sua faccia,', 'rispuosi: «Siete voi qui, ser Brunetto?».'], 'che io lo riconoscessi; e abbassando la mano verso il suo viso, risposi: «Siete voi qui, ser Brunetto?».') },
    { d: 'Chi è «la fiera con la coda aguzza»?', giuste: ['Gerione', 'La fiera della frode', 'Il mostro dal volto d’uomo giusto'], sbagliate: ['Il Minotauro', 'Cerbero', 'Lucifero', 'Caronte', 'Medusa', 'Anteo'],
      aiuto: 'Ha la faccia d’un uomo giusto e il corpo di serpente: è la frode.',
      versi: T(17, 1, ['«Ecco la fiera con la coda aguzza,', 'che passa i monti e rompe i muri e l’armi!', 'Ecco colei che tutto ’l mondo appuzza!».'], '«Ecco la belva con la coda appuntita, che supera i monti e spezza mura e armi! Ecco colei che appesta il mondo intero!».') }
  ],

  malebolge: [
    { d: 'Di che colore è la pietra di Malebolge?', giuste: ['Ferrigno', 'Color del ferro', 'Grigio ferro'], sbagliate: ['Bianca', 'Rossa', 'Dorata', 'Verde', 'Azzurra', 'Rosa'],
      aiuto: 'Ha il colore di un metallo.',
      versi: T(18, 1, ['Luogo è in inferno detto Malebolge,', 'tutto di pietra di color ferrigno,', 'come la cerchia che dintorno il volge.'], 'C’è un luogo nell’Inferno chiamato Malebolge, tutto di pietra color ferro, come la parete che lo circonda.') },
    { d: 'Che cosa bolle nella quinta bolgia?', giuste: ['La pece', 'Pece tenace', 'Pece bollente'], sbagliate: ['Il sangue', 'L’acqua', 'L’olio', 'Il fango', 'Il piombo', 'Il vino'],
      aiuto: 'La stessa che a Venezia serve a riparare le navi.',
      versi: T(21, 7, ['Quale ne l’arzanà de’ Viniziani', 'bolle l’inverno la tenace pece', 'a rimpalmar i legni lor non sani,'], 'Come nell’arsenale dei Veneziani d’inverno bolle la pece appiccicosa per spalmare le loro navi danneggiate,') },
    { d: 'Con che cosa i Malebranche spingono sotto i dannati?', giuste: ['Con i raffi', 'Con più di cento raffi', 'Con gli uncini'], sbagliate: ['Con le fruste', 'Con le spade', 'Con le catene', 'Con le reti', 'Con le mani', 'Con le lance'],
      aiuto: 'Uncini lunghi, come i cuochi con la carne nel calderone.',
      versi: T(21, 52, ['Poi l’addentar con più di cento raffi,', 'disser: «Coverto convien che qui balli,', 'sì che, se puoi, nascosamente accaffi».'], 'Poi lo afferrarono con più di cento uncini e dissero: «Qui devi ballare sotto la pece, così che, se puoi, rubi di nascosto».') },
    { d: 'Che cosa portano gli ipocriti?', giuste: ['Cappe di piombo', 'Cappe dorate e pesanti', 'Mantelli pesantissimi'], sbagliate: ['Catene', 'Corone', 'Maschere', 'Ali', 'Serpenti', 'Spade'],
      aiuto: 'Belle fuori e pesanti dentro, come la loro finta virtù.',
      versi: T(23, 64, ['Di fuor dorate son, sì ch’elli abbaglia;', 'ma dentro tutte piombo, e gravi tanto,', 'che Federigo le mettea di paglia.'], 'Fuori sono dorate, tanto che abbagliano; ma dentro sono tutte di piombo, così pesanti che quelle di Federico sembravano di paglia.') },
    { d: 'Chi parla a Dante dalla fiamma antica?', giuste: ['Ulisse', 'Ulisse, con Diomede', 'L’eroe dell’ultimo viaggio'], sbagliate: ['Enea', 'Achille', 'Ettore', 'Giasone', 'Ercole', 'Agamennone'],
      aiuto: 'Spinse i compagni oltre le colonne d’Ercole, per virtù e conoscenza.',
      versi: T(26, 118, ['Considerate la vostra semenza:', 'fatti non foste a viver come bruti,', 'ma per seguir virtute e canoscenza».'], 'Pensate alla vostra origine: non foste creati per vivere come bestie, ma per seguire la virtù e la conoscenza».') },
    { d: 'Come si chiama la legge per cui la pena somiglia alla colpa?', giuste: ['Contrappasso', 'Il contrapasso', 'La legge del contrappasso'], sbagliate: ['Vendetta', 'Penitenza', 'Talento', 'Ammenda', 'Fortuna', 'Destino'],
      aiuto: 'La pronuncia Bertran de Born, con la testa in mano.',
      versi: T(28, 139, ['Perch’io parti’ così giunte persone,', 'partito porto il mio cerebro, lasso!,', 'dal suo principio ch’è in questo troncone.', 'Così s’osserva in me lo contrapasso».'], 'Poiché divisi persone così unite, porto il mio cervello separato, ahimè, dalla sua origine che è in questo tronco. Così in me si vede la legge del contrappasso».') },
    { d: 'Chi posa Dante e Virgilio sul fondo dell’Inferno?', giuste: ['Anteo', 'Il gigante Anteo', 'Un gigante'], sbagliate: ['Nembrot', 'Gerione', 'Lucifero', 'Efialte', 'Caronte', 'Flegiàs'],
      aiuto: 'Un gigante senza catene: li cala piano e si rialza come l’albero di una nave.',
      versi: T(31, 142, ['Ma lievemente al fondo che divora', 'Lucifero con Giuda, ci sposò;', 'né, sì chinato, lì fece dimora,', 'e come albero in nave si levò.'], 'Ma ci posò delicatamente sul fondo che inghiotte Lucifero insieme a Giuda; e chinato così non rimase a lungo, ma si rialzò come l’albero di una nave.') }
  ],

  cocito: [
    { d: 'A che cosa somiglia il lago di Cocito?', giuste: ['Al vetro', 'A vetro, non ad acqua', 'A una lastra di vetro'], sbagliate: ['Al fuoco', 'Al sangue', 'Al fango', 'All’oro', 'Alla nebbia', 'Alla sabbia'],
      aiuto: 'Per il gelo non sembra più acqua. Attento: si scivola!',
      versi: T(32, 22, ['Per ch’io mi volsi, e vidimi davante', 'e sotto i piedi un lago che per gelo', 'avea di vetro e non d’acqua sembiante.'], 'Allora mi voltai e vidi davanti a me e sotto i piedi un lago che, per il gelo, sembrava di vetro e non d’acqua.') },
    { d: 'Chi rode il capo dell’arcivescovo Ruggieri?', giuste: ['Il conte Ugolino', 'Ugolino', 'Il conte pisano'], sbagliate: ['Farinata', 'Bocca degli Abati', 'Frate Alberigo', 'Giuda', 'Gano', 'Ciacco'],
      aiuto: 'Si presenta: «Tu dei saper ch’i’ fui conte…».',
      versi: T(33, 13, ['Tu dei saper ch’i’ fui conte Ugolino,', 'e questi è l’arcivescovo Ruggieri:', 'or ti dirò perché i son tal vicino.'], 'Devi sapere che io fui il conte Ugolino, e questo è l’arcivescovo Ruggieri: ora ti dirò perché gli sto così vicino.') },
    { d: 'Che cosa vinse, alla fine, il dolore di Ugolino?', giuste: ['Il digiuno', 'La fame', 'La fame più del dolore'], sbagliate: ['Il sonno', 'La pazzia', 'La paura', 'Il freddo', 'La rabbia', 'La sete'],
      aiuto: 'Era chiuso in una torre, senza cibo.',
      versi: T(33, 73, ['già cieco, a brancolar sovra ciascuno,', 'e due dì li chiamai, poi che fur morti.', 'Poscia, più che ’l dolor, poté ’l digiuno».'], 'ormai cieco, mi misi a cercarli a tentoni, e per due giorni li chiamai dopo che erano morti. Poi, più del dolore, poté la fame».') },
    { d: 'Chi «riprende dattero per figo»?', giuste: ['Frate Alberigo', 'Alberigo', 'Il frate delle frutta'], sbagliate: ['Ugolino', 'Ruggieri', 'Branca Doria', 'Giuda', 'Bruto', 'Bocca degli Abati'],
      aiuto: 'Un frate che diede il segnale del delitto servendo la frutta.',
      versi: T(33, 118, ['Rispuose adunque: «I’ son frate Alberigo;', 'i’ son quel da le frutta del mal orto,', 'che qui riprendo dattero per figo».'], 'Rispose allora: «Sono frate Alberigo; sono quello delle frutta dell’orto malvagio, che qui ricevo un dattero per un fico», cioè una pena più amara della colpa.') },
    { d: 'Che cosa annuncia «Vexilla regis prodeunt inferni»?', giuste: ['Arrivano le insegne del re dell’Inferno', 'Si avvicina Lucifero', 'Avanzano le bandiere di Lucifero'], sbagliate: ['Lasciate ogni speranza', 'Pietà di noi', 'Il re è morto', 'Gloria a Dio', 'Tornate indietro', 'Pace a voi'],
      aiuto: 'Virgilio dice a Dante di guardare avanti: arriva il re.',
      versi: T(34, 1, ['«Vexilla regis prodeunt inferni', 'verso di noi; però dinanzi mira»,', 'disse ’l maestro mio, «se tu ’l discerni».'], '«Avanzano verso di noi le insegne del re dell’Inferno; perciò guarda davanti a te», disse il mio maestro, «se riesci a distinguerlo».') },
    { d: 'Come sono le ombre nella Giudecca?', giuste: ['Sotto il ghiaccio', 'Come festuca in vetro', 'Tutte coperte dal ghiaccio'], sbagliate: ['Libere di camminare', 'Nel fuoco', 'Nel fango', 'Appese ai rami', 'Nella pece', 'In volo'],
      aiuto: 'Si vedono attraverso il ghiaccio, come una pagliuzza nel vetro.',
      versi: T(34, 10, ['Già era, e con paura il metto in metro,', 'là dove l’ombre tutte eran coperte,', 'e trasparien come festuca in vetro.'], 'Ero già, e lo scrivo in versi con paura, là dove le ombre erano tutte coperte dal ghiaccio e trasparivano come una pagliuzza nel vetro.') },
    { d: 'Da dove esce Lucifero dal ghiaccio?', giuste: ['Da metà petto', 'Dal mezzo del petto', 'Col petto fuori'], sbagliate: ['Dalla testa', 'Dai piedi', 'Dalle ginocchia', 'Dalle spalle', 'Non esce', 'Dalle mani'],
      aiuto: '«Lo ’mperador del doloroso regno…» esce dal ghiaccio a metà.',
      versi: T(34, 28, ['Lo ’mperador del doloroso regno', 'da mezzo ’l petto uscia fuor de la ghiaccia;', 'e più con un gigante io mi convegno,'], 'L’imperatore del regno del dolore usciva dal ghiaccio da metà petto in su; e io sono più vicino in grandezza a un gigante') }
  ]
};

/* Lucifero: una domanda per faccia, sei risposte sulle sei ali.
   Una risposta sbagliata toglie punti e la domanda torna in un'altra forma (dd),
   con un'altra combinazione di risposte presa da `sbagliate` (più di cinque). */
export const LUCIFERO = [
  {
    faccia: 'vermiglia', d: 'Chi ha la testa nella bocca della faccia rossa?', aiuto: 'Tradì Cristo per trenta denari: ha la pena più grande.',
    dd: ['Nella bocca vermiglia si dibatte un’anima, col capo dentro e le gambe fuori: chi è?', 'Chi è il traditore che ha la pena più grande, nella bocca rossa?'],
    giusta: 'Giuda', sbagliate: ['Bruto', 'Cassio', 'Caino', 'Ugolino', 'Ruggieri', 'Gano', 'Bocca degli Abati', 'Antenore'],
    versi: T(34, 61, ['«Quell’anima là sù c’ha maggior pena»,', 'disse ’l maestro, «è Giuda Scarïotto,', 'che ’l capo ha dentro e fuor le gambe mena.'], '«Quell’anima lassù che ha la pena più grande», disse il maestro, «è Giuda Iscariota, che ha la testa dentro la bocca e agita fuori le gambe.')
  },
  {
    faccia: 'nera', d: 'Chi pende dalla faccia nera?', aiuto: 'Uno dei due che tradirono Cesare: si storce senza dire parola.',
    dd: ['Dalla bocca nera pende uno che si contorce senza dire parola: chi è?', 'Quale traditore di Cesare pende dal ceffo nero?'],
    giusta: 'Bruto', sbagliate: ['Cassio', 'Giuda', 'Catilina', 'Antenore', 'Tolomeo', 'Caino', 'Mordredo', 'Gano'],
    versi: T(34, 64, ['De li altri due c’hanno il capo di sotto,', 'quel che pende dal nero ceffo è Bruto:', 'vedi come si storce, e non fa motto!;'], 'Degli altri due, che hanno la testa all’ingiù, quello che pende dalla faccia nera è Bruto: guarda come si contorce senza dire una parola!')
  },
  {
    faccia: 'gialla', d: 'Chi pende dalla faccia gialla?', aiuto: 'L’altro traditore di Cesare, robusto di membra.',
    dd: ['Dalla faccia tra bianca e gialla pende un’anima robusta: chi è?', 'Chi è l’altro traditore di Cesare, «che par sì membruto»?'],
    giusta: 'Cassio', sbagliate: ['Bruto', 'Giuda', 'Gano', 'Bocca degli Abati', 'Mordredo', 'Catilina', 'Ruggieri', 'Tolomeo'],
    versi: T(34, 67, ['e l’altro è Cassio, che par sì membruto.', 'Ma la notte risurge, e oramai', 'è da partir, ché tutto avem veduto».'], 'e l’altro è Cassio, che sembra così robusto. Ma la notte sta tornando, ed è ora di partire, perché abbiamo visto tutto».')
  }
];

/* i versi dell'uscita, sopra la scena delle stelle */
export const USCITA = T(34, 136, ['salimmo sù, el primo e io secondo,', 'tanto ch’i’ vidi de le cose belle', 'che porta ’l ciel, per un pertugio tondo.', 'E quindi uscimmo a riveder le stelle.'], 'Salimmo su, lui per primo e io dietro, finché vidi le cose belle che il cielo porta con sé, attraverso un’apertura rotonda. E da lì uscimmo a rivedere le stelle.');
