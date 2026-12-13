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
| M / L / ESC | mappa, canti, pausa |

Una parata fatta nell'attimo giusto è una **parata perfetta**: il nemico resta stordito e il contrattacco fa più danno.
Su telefono e tablet ci sono i comandi a tocco.

## Struttura

- `engine/` — motore: mondo e fisica (`mondo.js`, `giocatore.js`), nemici e guardiani (`nemici.js`, `boss.js`), Virgilio (`compagno.js`), disegno (`render.js`, `figura.js`), box dei dialoghi (`dialogo.js`), HUD, audio
- `storie/inferno/` — contenuti: zone, mappe dei livelli, domande, sfondi, scene 3D
- `tools/` — strumenti: `node tools/verifica.mjs` controlla che ogni livello si possa finire, `node tools/mappa.mjs <zona>` stampa una mappa
- `STATO.md` — appunti sullo stato del lavoro

## Stato

In lavorazione. I versi citati sono di Dante (pubblico dominio); le parafrasi sono originali.
