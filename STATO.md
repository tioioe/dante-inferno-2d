# Dante · Inferno — Il Cammino (2D)

Platform 2D alla Prince of Persia con un po' di spada, giocabile da PC e da telefono in orizzontale.
Avvio: `AVVIA.bat` (server Node sulla porta **8802**, poi apre `http://localhost:8802`).

## Stato al 13/12/2026 (seconda giornata)

L'Inferno è tutto percorribile, dalla porta alle stelle:

1. **Intro** (fa anche da caricamento) e **menu** come prima.
2. **Antinferno** (Canto III) e **Limbo** (Canto IV), come prima.
3. **II · Lussuriosi** (Canto V): Minosse alla porta, la bufera a raffiche (spinge in aria; a terra ci si regge sul bordo, e dietro un muro si è al riparo), l'abisso con le isole, la galleria degli stornelli, il ponte che crolla, Paolo e Francesca.
4. **III · Golosi** (Canto VI): pioggia eterna, grandine che cade dalle nubi, fango che rallenta (niente salto in corsa), pozze di melma, Cerbero a tre teste, Ciacco, galleria sotto il fango.
5. **IV · Avari e prodighi** (Canto VII): Pluto, corsie con massi che rotolano avanti e indietro (si saltano o si aspettano sulle lastre), la sala della Fortuna.
6. **V · Stige** (Canti VII–VIII): palude con isole di roccia, di fango e di pietra che crolla, la torre delle due fiammette, Filippo Argenti, la barca di Flegiàs (scena 3D della barca) fino a Dite.
7. **VI · Eretici** (Canti IX–XI): avelli con getti di fuoco a tempo, Furie, cripta con lame, Farinata.
8. **VII · Violenti** (Canti XII–XVII): Minotauro, guado del Flegetonte di sangue, selva dei suicidi con le Arpie e i tronchi da scalare, sabbione con la pioggia di fuoco.
9. **VIII · Malebolge**: ponti di pietra sulle bolge di pece, Malebranche coi raffi, il ponte rotto della sesta bolgia, le fiamme, il pozzo dei giganti.
10. **IX · Cocito**: ghiaccio che scivola, crepacci, vento gelido contro, ghiaccioli; carta «Giudecca · Lucifero», poi **Lucifero** in 3D e il **finale** come prima.

Ogni cerchio ha 7 lapidi con porta/cancello/masso/ponte, 2–4 manufatti nei vicoli ciechi, bracieri di ripresa, fondale disegnato, nemici propri e frasi di Virgilio.

**Virgilio** cammina con Dante (rifà la sua scia: salti, appigli, radici), parla con un fumetto, dà i consigli.

**Indovinelli da gioco**: domande corte, risposte brevi, il verso recitato contiene la risposta. Sbagliare non uccide: la lapide si richiude 6 secondi e Virgilio dà il consiglio; «Chiedi a Virgilio» (tasto V) toglie una risposta sbagliata. Anche le ali di Lucifero: risposta sbagliata = ala bloccata e consiglio, niente morte.

**Morte veloce**: Dante si rialza in circa 2,3 secondi, i versi scorrono piccoli nell'angolo e il gioco riprende subito.

**Voce**: 79 terzine lette dalla voce neurale italiana Microsoft (it-IT-DiegoNeural, via edge-tts), con l'evidenziazione di ogni verso. Restano le registrazioni umane di Canto I 1-9 e Canti IV-VI 1-27 (Liber Liber, CC BY-NC-SA 4.0). Il nastro ora contiene tutte le terzine delle lapidi in ordine di canto (109 terzine). Se un file manca, la voce del browser sceglie per prima una voce «Natural/Online».

Regole: 99 minuti in tutto, punti per nemici, manufatti e lapidi (200 al primo colpo senza aiuto, 100 altrimenti), meno punti per colpi presi e cadute (mai sotto zero), bonus di 1 punto per ogni secondo avanzato.

## Terza giornata (13/12/2026 sera): animazioni, guardiani, stile, mappe infernali

- **Animazioni**: Dante ha il fendente con slancio e ritorno, la carica e la parata che vibra all'urto; il cappuccio di Dante e il mantello di Virgilio sono stoffa vera (`Nastro` in `figura.js`) che segue corsa e salti; scia della spada, scintillio della lama quando la sguaina, polvere di corsa. Colpi con fermo-immagine (hit-stop), taglio disegnato, sangue nella direzione del colpo, scintille e anello sulla parata. I nemici morti bruciano e si sfanno in braci. Il lampo del colpo ora tinge solo la figura (prima tingeva un rettangolo di sfondo).
- **Guardiani alla Silksong** (`engine/boss.js`): Minosse, Cerbero, Pluto, Filippo Argenti, Minotauro e Malacoda combattono in un'arena chiusa da grate di fuoco, con barra della vita in basso, titolo grande all'ingresso, consiglio di Virgilio. Quattro attacchi con preavviso leggibile (fendente, affondo, balzo con schianto e onde di fuoco, raffica di globi), seconda fase sotto metà vita (più veloce, combo, sassi dal soffitto). Parare un affondo lo stordisce, parare un globo lo rimanda indietro, troppi colpi di fila lo fanno barcollare. Se Dante muore, il guardiano torna intero e l'arena si riapre. Battuto: punti, conteggio dei guardiani, frase di Virgilio.
- **Stile**: pannelli con cornice di ferro e fiamme, menu con fasce di brace, logo che arde, HUD con emblemi, indovinelli con cresta di fuoco, risposte su lastre di pietra con numeri nei rombi, scossa sulla risposta sbagliata.
- **Mappe più infernali** (`render.js`, valori per cerchio nel tema in `storia.js`: `vene`, `quanteVene`, `calore`, `caloreA`, `cenere`, `cascate`, `catene`, `ossa`, `orizzonte`): vene di magma che spaccano la roccia, braci e teschi sul suolo, denti di roccia dalle volte, calore rosso che pulsa dal basso, cenere che cade, cascate di lava e orizzonte rovente nello sfondo (visibili anche nel buio, solo dove c'è aria), catene e gabbie appese. Ogni cerchio ha il suo colore: magenta nella Lussuria, oro nell'Avarizia, quasi niente nel Limbo, gelo azzurro a Cocito.
- **Imbuto 3D** (tasto M): fuoco dal fondo, orli dei cerchi che ardono come lava (azzurri a Cocito), faville che salgono, foschia rossa, pareti di pietra; visto più dall'alto per vedere dentro.

## Quarta giornata (14/12/2026): personaggi, enigmi, Virgilio in coppia, più vie

- **Niente più voce sintetica**: i dialoghi sono in box con ritratto, testo a macchina da scrivere e un suono per chi parla (`engine/dialogo.js`). I file della voce restano su disco ma il gioco non li usa (`SENZA_VOCE` in `audio.js`).
- **Pozioni magiche** al posto dell'acqua: se ne portano fino a tre (tasto Q), si trovano nelle mappe (`w`), passano da una zona all'altra e nel salvataggio.
- **Corsa con SHIFT**, attacchi alla Hollow Knight (in alto, in giù con rimbalzo) e **parata perfetta** (rallenta il tempo, stordisce, contrattacco triplo).
- **Personaggi con dialoghi obbligatori** (`engine/personaggi.js`, testi in `storie/inferno/incontri.js`): Caronte, Omero, Francesca (con Paolo), Ciacco, Flegiàs, il Messo celeste (apre la porta da solo), Farinata, Pier delle Vigne, Brunetto, Ulisse (nella fiamma), Ugolino. Stanno davanti alla loro lapide e fermano Dante finché non hanno parlato. I guardiani minacciano prima dell'arena.
- **Enigmi da videogioco al posto delle domande** (`engine/enigmi.js`): bracieri del sigillo (leve), canali di fuoco (pietre da ruotare), ruote dei simboli (combinazione dall'incisione), campane dei dannati (ripetere i rintocchi), mosaico infranto (gioco del quindici), bilancia di Pluto (nell'Avarizia). Mai punitivi; V = aiuto di Virgilio (il premio scende da 200 a 100); ESC lascia l'enigma com'è e ci si torna. Il tipo cambia per lapide e cerchio, la difficoltà sale coi cerchi. Provati 1080 enigmi in Node: tutti risolvibili con gli aiuti.
- **Virgilio in coppia** (`engine/pedane.js`, tasto G «aspetta qui» / «seguimi»): pedane `q` e grate `J`. Una pedana sola tiene la grata alzata per poco (camminando non si fa in tempo, correndo sì), due pedane sono un sigillo da premere insieme e restano aperte per sempre. Virgilio preme una pedana solo se gli si è detto di aspettare. La grata non si chiude mai addosso a Dante. Se Virgilio resta lontano o di là da una grata, a «seguimi» ricompare accanto a Dante.
- **Più vie** (`storie/inferno/vie.js`, disegnate sopra `livelli.js`): ogni cerchio ha una galleria o un sentiero che aggira una porta, con la sua prova di pedane, una pozione e trappole. Il verificatore ora dice per ogni zona quale lapide si può evitare (`più vie: …`) e controlla che ogni grata si apra.
- **Pozzi di radici**: ci si cammina sopra senza cadere; per scendere si tiene GIÙ.
- **Risposte a scelta nei dialoghi** (`engine/dialogo.js`): una battuta può essere una `domanda` (tasti 1–4 oppure ↑ ↓ e BARRA, o toccando) con tre formulazioni, tre modi di dire la risposta giusta e quattro o cinque risposte sbagliate, ognuna con la sua reazione. A ogni giro escono la giusta e due sbagliate (prima quelle mai viste, mai quella appena scelta), in ordine diverso e con la giusta mai nello stesso posto di prima. Una risposta sbagliata si vede detta da Dante, chi ascolta risponde, **toglie 50 punti** (`PENA_RISPOSTA` in `main.js`, il punteggio non va sotto zero) e la domanda torna riformulata con un'altra combinazione: niente danno, niente morte. Aprire un passaggio parlando vale +200. Il vecchio formato `scelte` è ancora accettato. Una battuta di passaggio di Virgilio non interrompe più una conversazione aperta.
- **I personaggi sono le lapidi** (`custode: true` in `incontri.js`): Caronte, Omero, Francesca, Ciacco, Flegiàs, Farinata, Pier delle Vigne, Brunetto, Ulisse e Ugolino non hanno più un enigma dietro: si passa parlando, con una o due domande. Le risposte giuste sono quelle del poema (il «vuolsi così» di Virgilio, «come l’uom s’etterna», «l’Arbia colorata in rosso»…). Premio 200 punti, 50 in meno per ogni sbaglio (minimo 50). Esaminando la lapide si riapre la conversazione. Una conversazione interrotta (cambio di zona) non dà premio e si può rifare.
- **Lapidi speciali** (`engine/speciali.js`, quali in `storie/inferno/speciali.js`): *serratura* (la chiave la porta un demone, con la chiave che brilla sulla testa; abbattuto la lascia cadere; se il demone è già morto in un salvataggio la chiave aspetta davanti alla lapide), *due mani* (pulsante a terra poco prima: Virgilio ci aspetta con G, Dante preme la lapide; poi Virgilio torna a seguire), *sigillo di sangue* (abbattere i demoni con la runa rossa; il numero sulla lapide dice quanti mancano). Una o due per cerchio, 17 in tutto. Il verificatore le conta aperte solo se si raggiungono il demone, i guardiani o il pulsante.
- **Guardiani che parlano, poi si combatte**: Minosse, Cerbero, Pluto, Argenti, il Minotauro e Malacoda fanno una domanda prima del duello. Con la risposta giusta al primo colpo il guardiano comincia stordito e con un quarto di vita in meno. Dopo una caduta si ripete solo la domanda, senza preambolo.
- **Salti meno punitivi** (`giocatore.js`, `FIS`): un salto sbagliato non uccide più. Pozzo, spuntoni `^`, lava/acqua `~`, abisso e cadute oltre `CADUTA_MORTE` costano `DANNO_SALTO` (20) di energia e 50 punti, e Dante torna sull'ultimo punto sicuro (`segnaSicuro`: piedi ben piantati, non sul bordo, non su pavimenti che crollano, lontano da spuntoni, lava, trappole e grate). Se quel punto non va più bene si torna all'ultima ripresa; si muore davvero solo se l'energia non basta. I pavimenti crollati tornano al loro posto. Virgilio taglia la sua scia e non rifà il salto (`compagno.torna`). Inoltre: 0,13 s per saltare dopo il bordo, salto prenotato 0,15 s prima di atterrare, salto lungo che frena tirando indietro, bordi afferrabili un po' più lontano, caduta media da 4,2 righe in su che toglie 15 invece di 30. Corretto un ciclo infinito di Virgilio quando Dante veniva spostato in aria. Provato in Node (`prova_salti`) e nel browser interno (fossa con spuntoni dell'Antinferno); non giocato a mano.

## Struttura

- `engine/` motore generico: `main.js` regia, `boss.js` (guardiani), `giocatore.js` fisica (ghiaccio `I`, fango `%`), `mondo.js` regole (vento, massi `r`, cadute dal soffitto `g`), `compagno.js` (Virgilio), `dialogo.js` (box e risposte a scelta), `enigmi.js`, `pedane.js`, `speciali.js` (serrature, due mani, sigilli), `render.js`, `nemici.js`, `figura.js`, `livello.js`, `lettura.js`, `audio.js`, `hud.js`, `input.js`, `tre.js`, `intro.js`, `mappa2d.js`.
- `storie/inferno/`: `storia.js` (zone, temi, nemici, manufatti, messaggi), `livelli.js` (mappe disegnate col pennello `K` di `pennelli.js`), `vie.js` (le vie in più), `incontri.js` (personaggi, loro domande e minacce dei guardiani), `speciali.js` (quali lapidi sono serrature, due mani, sigilli), `domande.js` (versi delle lapidi; le domande ora servono solo al finale di Lucifero), `nastro.js`, `voce.js` (indice dell'audio neurale, generato), `scene3d.js`, `sfondi.js`.
- `tools/verifica.mjs` controlla che ogni mappa sia percorribile (lapidi in ordine, manufatti, uscita, posti senza ritorno): `node tools/verifica.mjs [zona] [-v]`.
- `tools/mappa.mjs <zona> [x0] [x1]` stampa la mappa in caratteri.
- Voce: `node tools/elenco_terzine.mjs > tools/terzine_da_leggere.json` e poi `tools/.venv/Scripts/python.exe tools/voce_neurale.py` (rigenera solo ciò che manca; `--rifai` per tutto, `--voce` per cambiare voce).

## Da sapere per le prove

- `?debug` espone `window.__dante` (G, M, STORIA, caricaZona(i), apriQuiz, avviaLucifero…); `?salta` salta l'intro; `?auto` entra da solo; `?timer` fa girare il gioco col timer quando il pannello non disegna; `?prova` usa salvataggi separati, così le prove non toccano la partita vera.
- Controllo di sintassi: `node --input-type=module --check < file.js`.

## Non ancora verificato

- Mai giocato a mano dall'inizio alla fine: i cerchi nuovi sono stati controllati col verificatore di percorso e a pezzi nel browser interno (caricamento, nemici, vento, pioggia, lapidi, passaggi tra zone, barca di Flegiàs, carta di Lucifero), non saltando davvero ogni salto con la tastiera.
- Dialoghi a scelta, personaggi-lapide, lapidi speciali e domande dei guardiani: provati in Node (`prova_speciali`, controllo che ogni domanda abbia una sola risposta giusta) e nel browser interno con i tasti veri su Francesca e Ciacco (nella versione di prima, quando uno sbaglio toglieva energia), Minosse (risposta giusta: 11/14 e stordito), serratura della Gola (chiave presa, lapide aperta), due mani della Gola (G, lapide aperta) e sigillo dell'Antinferno (solo il disegno). Gli altri personaggi e guardiani non li ho fatti parlare uno per uno nel browser.
- Risposte sbagliate che tolgono punti e domande riformulate: controllate in Node (`prova_scelte`: 21 domande con tre formulazioni, tre forme della giusta, almeno quattro sbagliate, nessuna ripetuta; 3 di Lucifero con otto sbagliate) e nel browser interno con i tasti veri su Francesca (due sbagli: 1000 → 950 → 900 punti, energia sempre 100, tre formulazioni diverse, +200 e passaggio aperto), Minosse (sbaglio −50, domanda riformulata con tre risposte nuove; poi giusta ma non al primo colpo, quindi niente stordimento) e Lucifero (sbaglio −50, seconda formulazione, Giuda spostato d'ala, poi tre giuste fino al finale).
- Enigmi, pedane e personaggi: provati in Node (logica) e a pezzi nel browser interno; non giocati a mano con la tastiera dall'inizio alla fine. Le vie in più sono controllate dal verificatore; nel browser ho guardato solo l'Antinferno (sigillo con Virgilio) e il Limbo (grata a tempo).
- Il finale di Lucifero: una risposta sbagliata spegne l'ala, toglie 50 punti, Virgilio dà il consiglio e dopo 2,2 s la domanda torna in un'altra forma (`dd` in `domande.js`) con sei ali nuove, prese da otto risposte sbagliate per faccia.
- Comandi a tocco nuovi (POZIONE, VIRGILIO) non provati su un telefono vero.
- I versi dei Canti VII–XXXIV in `domande.js` sono trascritti a memoria: da controllare su un'edizione (Petrocchi) prima della versione definitiva.
- Bilanciamento (forza del vento, tempi delle trappole, danni) fatto a occhio. Telefono provato solo in emulazione.
- Guardiani: provati nel browser interno forzando gli attacchi (Minosse e Cerbero: arena, onde, sassi, stordimento, morte, Dante che muore nell'arena); mai combattuti a mano con la tastiera. Pluto, Argenti, Minotauro e Malacoda non li ho guardati uno per uno. Danni e vita dei guardiani a occhio.
- I suoni nuovi (ruggito, affondo, onda, globo, vittoria) non li ho ascoltati.
- Le mappe infernali le ho guardate in Lussuria, Avarizia, Eretici, Violenti e Cocito (60 fotogrammi al secondo nel browser interno); su telefono vero no.
