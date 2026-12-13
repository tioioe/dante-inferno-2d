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

## Struttura

- `engine/` motore generico: `main.js` regia, `boss.js` (guardiani), `giocatore.js` fisica (ghiaccio `I`, fango `%`), `mondo.js` regole (vento, massi `r`, cadute dal soffitto `g`), `compagno.js` (Virgilio), `render.js`, `nemici.js`, `figura.js`, `livello.js`, `lettura.js`, `audio.js`, `hud.js`, `input.js`, `tre.js`, `intro.js`, `mappa2d.js`.
- `storie/inferno/`: `storia.js` (zone, temi, nemici, manufatti, messaggi), `livelli.js` (mappe disegnate col pennello `K`), `domande.js` (domande + consigli + versi), `nastro.js`, `voce.js` (indice dell'audio neurale, generato), `scene3d.js`, `sfondi.js`.
- `tools/verifica.mjs` controlla che ogni mappa sia percorribile (lapidi in ordine, manufatti, uscita, posti senza ritorno): `node tools/verifica.mjs [zona] [-v]`.
- `tools/mappa.mjs <zona> [x0] [x1]` stampa la mappa in caratteri.
- Voce: `node tools/elenco_terzine.mjs > tools/terzine_da_leggere.json` e poi `tools/.venv/Scripts/python.exe tools/voce_neurale.py` (rigenera solo ciò che manca; `--rifai` per tutto, `--voce` per cambiare voce).

## Da sapere per le prove

- `?debug` espone `window.__dante` (G, M, STORIA, caricaZona(i), apriQuiz, avviaLucifero…); `?salta` salta l'intro; `?auto` entra da solo; `?timer` fa girare il gioco col timer quando il pannello non disegna; `?prova` usa salvataggi separati, così le prove non toccano la partita vera.
- Controllo di sintassi: `node --input-type=module --check < file.js`.

## Non ancora verificato

- Mai giocato a mano dall'inizio alla fine: i cerchi nuovi sono stati controllati col verificatore di percorso e a pezzi nel browser interno (caricamento, nemici, vento, pioggia, lapidi, passaggi tra zone, barca di Flegiàs, carta di Lucifero), non saltando davvero ogni salto con la tastiera.
- La voce neurale non l'ho ascoltata: ho controllato che i file ci siano, che si carichino nel gioco e che i tempi dei versi tornino.
- I versi dei Canti VII–XXXIV in `domande.js` sono trascritti a memoria: da controllare su un'edizione (Petrocchi) prima della versione definitiva.
- Bilanciamento (forza del vento, tempi delle trappole, danni) fatto a occhio. Telefono provato solo in emulazione.
- Guardiani: provati nel browser interno forzando gli attacchi (Minosse e Cerbero: arena, onde, sassi, stordimento, morte, Dante che muore nell'arena); mai combattuti a mano con la tastiera. Pluto, Argenti, Minotauro e Malacoda non li ho guardati uno per uno. Danni e vita dei guardiani a occhio.
- I suoni nuovi (ruggito, affondo, onda, globo, vittoria) non li ho ascoltati.
- Le mappe infernali le ho guardate in Lussuria, Avarizia, Eretici, Violenti e Cocito (60 fotogrammi al secondo nel browser interno); su telefono vero no.
