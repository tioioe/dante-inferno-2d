# Dante · Inferno — Il Cammino

Platform 2D d'abilità nello stile di Prince of Persia, ambientato nell'Inferno della Divina Commedia.
Dante attraversa i nove cerchi insieme a Virgilio, che lo segue da solo: si combatte con la spada, si risolvono enigmi incisi sulle lapidi e si affrontano i guardiani dei cerchi. C'è un limite di 99 minuti.

## Avvio

```
AVVIA.bat
```
oppure `node server.cjs`, poi apri http://localhost:8802

Non servono pacchetti npm: tutto gira nel browser (HTML + moduli ES, Canvas 2D, three.js r160 in `lib/`).

## Comandi (tastiera)

| Tasto | Azione |
|---|---|
| Frecce / WASD | muoversi, ↑ para (con la spada) |
| SHIFT | correre |
| BARRA | azione, salto, colpo (combo, ↑/↓ + BARRA per i colpi in alto e in basso) |
| INVIO | sguaina / rinfodera la spada |
| Q | bevi una pozione magica |
| G | Virgilio: «aspetta qui» (anche su una pedana) / «seguimi» |
| V | negli enigmi delle lapidi: chiedi aiuto a Virgilio |
| 1–4 / ↑ ↓ + BARRA | nei dialoghi: scegli la risposta |
| M / L / ESC | mappa, canti, pausa |

Una parata fatta nell'attimo giusto è una **parata perfetta**: il nemico resta stordito e il contrattacco fa più danno.

Le lapidi nascondono **enigmi** da far scattare (bracieri, canali di fuoco, ruote dei simboli, campane, mosaici, la bilancia di Pluto): sbagliare non costa nulla. Una o due lapidi per cerchio sono **serrature dei versi**: chiedono una parola che si trova solo leggendo i canti della zona (tasto L, anche dalla lapide, e con L si torna), da comporre su ruote di lettere. Ogni cerchio ha **più vie**: gallerie e sentieri alti che girano intorno a una porta, chiusi da **grate** che si alzano con le **pedane**. Una pedana sola tiene la grata alzata per poco (si corre), due pedane sono un **sigillo** da premere insieme: Dante su una, Virgilio sull'altra. Certe lapidi le custodisce un'**anima** (Caronte, Francesca, Farinata, Ulisse…): si passa solo parlandole e **scegliendo le risposte giuste**, quelle del poema; una risposta sbagliata non fa male ma toglie 50 punti, e la domanda torna detta in un altro modo, con un'altra combinazione di risposte (così anche le domande dei guardiani e le ali di Lucifero). Altre lapidi sono **serrature** (la chiave la porta un demone), **due mani** da premere insieme a Virgilio o **sigilli di sangue** (si spezzano abbattendo i demoni segnati). Diversi guardiani parlano prima del duello: con la risposta giusta cominciano storditi e più deboli.
I salti non sono punitivi: un salto sbagliato (pozzo, spuntoni, lava, caduta troppo alta) costa un po' di energia e riporta Dante sull'ultimo punto sicuro; si salta anche un attimo dopo il bordo, il salto premuto poco prima di atterrare parte da solo, i bordi si afferrano più facilmente.
Su telefono e tablet ci sono i comandi a tocco.

## Struttura

- `engine/` — motore: mondo e fisica (`mondo.js`, `giocatore.js`), nemici e guardiani (`nemici.js`, `boss.js`), Virgilio (`compagno.js`), pedane e grate (`pedane.js`), enigmi delle lapidi (`enigmi.js`, serratura dei versi in `enigmaCanti.js`), personaggi (`personaggi.js`), disegno (`render.js`, `figura.js`), box dei dialoghi con risposte a scelta (`dialogo.js`), lapidi speciali (`speciali.js`), HUD, audio
- `storie/inferno/` — contenuti: zone, mappe dei livelli (`livelli.js`) e vie in più (`vie.js`), incontri, domande e minacce dei guardiani (`incontri.js`), lapidi speciali (`speciali.js`), indovinelli dei canti (`indovinelli.js`), versi delle lapidi, sfondi, scene 3D
- `tools/` — strumenti: `node tools/verifica.mjs` controlla che ogni livello si possa finire (e quali porte hanno una via alternativa), `node tools/mappa.mjs <zona>` stampa una mappa; `tools/pose.html` (pose e animazioni di Dante e Virgilio) e `tools/tessere.html` (le tessere della mappa per zona) si aprono dal server di prova
- `STATO.md` — appunti sullo stato del lavoro

## Stato

In lavorazione. I versi citati sono di Dante (pubblico dominio); le parafrasi sono originali.

## Crediti e licenze di terzi

- **Testo della Commedia**: Dante Alighieri, pubblico dominio. Parafrasi originali.
- **Registrazioni umane** (`assets/voce/canto1.mp3`, `assets/voce/t4_*`, `t5_*`, `t6_*`): letture dell'Inferno da [Liber Liber](https://www.liberliber.it/), licenza [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.it) (uso non commerciale, stessa licenza).
- **Altre letture** (`assets/voce/n*.mp3`): voce neurale Microsoft it-IT-DiegoNeural, generate con edge-tts. Oggi il gioco non usa più le voci (i versi compaiono nelle box dei dialoghi); i file restano nel progetto.
- **Font**: Cinzel, Cinzel Decorative e IM Fell English, SIL Open Font License (testi in `assets/fonts/`).
- **three.js** r160 (`lib/three.module.js`): licenza MIT, © Three.js Authors.
