// Genera storie/inferno/nastro.js: il "nastro" delle terzine recitate in ordine (intro, risurrezioni, lettore L).
// Canti IV, V, VI: testo e clip dal vecchio progetto (Wikisource/Petrocchi, lettura Liber Liber CC BY-NC-SA).
// Canti I (vv. 10-18), II (1-9), III (1-30): testo originale, senza audio (voce sintetica segnaposto).
import fs from 'fs';
const src = process.argv[2], out = process.argv[3];
const vecchie = JSON.parse(fs.readFileSync(src, 'utf8'));
const virg = s => { let n = 0; return s.replace(/"/g, () => (n++ % 2 ? '»' : '«')); };
const T = [];
const add = (c, v1, v, p, a, l) => T.push({ c, n: v1, v, p, a: a || null, l: l || null });
// Canto I — clip unica canto1.mp3 (le prime tre terzine, 43 s)
add(1, 1, ['Nel mezzo del cammin di nostra vita', 'mi ritrovai per una selva oscura,', 'ché la diritta via era smarrita.'], 'A metà del cammino della nostra vita mi ritrovai in una foresta buia, perché avevo smarrito la strada giusta.', { f: 'assets/voce/canto1.mp3', s: 0, e: 18.3 }, [7.75, 11.39, 14.42]);
add(1, 4, ['Ahi quanto a dir qual era è cosa dura', 'esta selva selvaggia e aspra e forte', 'che nel pensier rinova la paura!'], 'Com’è difficile dire com’era questa selva selvaggia, aspra e impenetrabile: a ripensarci, la paura ritorna.', { f: 'assets/voce/canto1.mp3', s: 18.3, e: 28.8 }, [18.68, 21.85, 25.67]);
add(1, 7, ['Tant’è amara che poco è più morte;', 'ma per trattar del ben ch’i’ vi trovai,', 'dirò de l’altre cose ch’i’ v’ho scorte.'], 'È così amara che la morte lo è appena di più; ma per parlare del bene che vi trovai, dirò delle altre cose che vi ho visto.', { f: 'assets/voce/canto1.mp3', s: 28.8, e: 43.0 }, [29.12, 32.14, 37.22]);
add(1, 10, ['Io non so ben ridir com’i’ v’intrai,', 'tant’era pien di sonno a quel punto', 'che la verace via abbandonai.'], 'Non so raccontare bene come vi entrai, tanto ero intorpidito dal sonno nel momento in cui lasciai la strada vera.');
add(1, 13, ['Ma poi ch’i’ fui al piè d’un colle giunto,', 'là dove terminava quella valle', 'che m’avea di paura il cor compunto,'], 'Ma quando giunsi ai piedi di un colle, là dove finiva quella valle che mi aveva trafitto il cuore di paura,');
add(1, 16, ['guardai in alto e vidi le sue spalle', 'vestite già de’ raggi del pianeta', 'che mena dritto altrui per ogne calle.'], 'guardai in alto e vidi la cima del colle già illuminata dai raggi del sole, il pianeta che guida dritto ogni uomo per qualunque strada.');
// Canto II
add(2, 1, ['Lo giorno se n’andava, e l’aere bruno', 'toglieva li animai che sono in terra', 'da le fatiche loro; e io sol uno'], 'Il giorno se ne andava e l’aria che si faceva scura liberava dalle fatiche tutti gli esseri viventi sulla terra; e io solo');
add(2, 4, ['m’apparecchiava a sostener la guerra', 'sì del cammino e sì de la pietate,', 'che ritrarrà la mente che non erra.'], 'mi preparavo ad affrontare la fatica del viaggio e l’angoscia della pietà, che la memoria, senza sbagliare, saprà raccontare.');
add(2, 7, ['O muse, o alto ingegno, or m’aiutate;', 'o mente che scrivesti ciò ch’io vidi,', 'qui si parrà la tua nobilitate.'], 'O Muse, o alto ingegno, aiutatemi ora; o memoria che hai scritto ciò che vidi, qui si vedrà il tuo valore.');
// Canto III — la porta dell'Inferno
add(3, 1, ['Per me si va ne la città dolente,', 'per me si va ne l’etterno dolore,', 'per me si va tra la perduta gente.'], 'Attraverso me si entra nella città del dolore, attraverso me si va nella sofferenza eterna, attraverso me si va fra le anime perdute.');
add(3, 4, ['Giustizia mosse il mio alto fattore;', 'fecemi la divina podestate,', 'la somma sapïenza e ’l primo amore.'], 'Fu la giustizia a muovere il mio sommo creatore: mi fecero la potenza divina, la somma sapienza e il primo amore (Padre, Figlio e Spirito Santo).');
add(3, 7, ['Dinanzi a me non fuor cose create', 'se non etterne, e io etterno duro.', 'Lasciate ogne speranza, voi ch’intrate.'], 'Prima di me non furono create cose se non eterne, e io duro in eterno. Lasciate ogni speranza, voi che entrate.');
add(3, 10, ['Queste parole di colore oscuro', 'vid’ïo scritte al sommo d’una porta;', 'per ch’io: «Maestro, il senso lor m’è duro».'], 'Queste parole, scritte a lettere scure, le vidi in cima a una porta; perciò dissi: «Maestro, il loro significato mi è duro».');
add(3, 13, ['Ed elli a me, come persona accorta:', '«Qui si convien lasciare ogne sospetto;', 'ogne viltà convien che qui sia morta.'], 'E lui, da persona accorta: «Qui bisogna abbandonare ogni esitazione; qui ogni viltà deve morire.');
add(3, 16, ['Noi siam venuti al loco ov’i’ t’ho detto', 'che tu vedrai le genti dolorose', 'c’hanno perduto il ben de l’intelletto».'], 'Siamo arrivati nel luogo dove ti ho detto che vedrai le anime dolenti, che hanno perduto il bene dell’intelletto (la vista di Dio)».');
add(3, 19, ['E poi che la sua mano a la mia puose', 'con lieto volto, ond’io mi confortai,', 'mi mise dentro a le segrete cose.'], 'E dopo aver posto la sua mano sulla mia, con un volto sereno che mi rincuorò, mi condusse dentro le cose nascoste ai vivi.');
add(3, 22, ['Quivi sospiri, pianti e alti guai', 'risonavan per l’aere sanza stelle,', 'per ch’io al cominciar ne lagrimai.'], 'Qui sospiri, pianti e alti lamenti risuonavano nell’aria senza stelle, tanto che all’inizio ne piansi.');
add(3, 25, ['Diverse lingue, orribili favelle,', 'parole di dolore, accenti d’ira,', 'voci alte e fioche, e suon di man con elle'], 'Lingue diverse, pronunce orribili, parole di dolore, grida d’ira, voci acute e rauche, e il battere delle mani insieme a esse');
add(3, 28, ['facevano un tumulto, il qual s’aggira', 'sempre in quell’aura sanza tempo tinta,', 'come la rena quando turbo spira.'], 'facevano un tumulto che si aggira senza fine in quell’aria eternamente buia, come la sabbia quando soffia il turbine.');
// Canti IV, V, VI con le clip registrate
const prossimo = {};
for (const t of vecchie) { prossimo[t.c] = (prossimo[t.c] || 1); add(t.c, prossimo[t.c], t.v.map(virg), virg(t.p), t.a, t.l); prossimo[t.c] += 3; }
const testo = `/* ============================================================
   nastro.js — le terzine recitate IN ORDINE, come un nastro unico.
   L'intro, ogni risurrezione e il lettore (tasto L) le prendono da qui;
   la posizione si salva e alla ricarica si riprende dal punto esatto.
   Quando l'ultima è finita si ricomincia dall'inizio.

   Formato di una terzina:
     c  = canto, n = numero del primo verso
     v  = i tre versi originali (Petrocchi)   p = parafrasi
     a  = { f: file audio, s: inizio, e: fine } in secondi (null = voce sintetica segnaposto)
     l  = secondo (assoluto nel file) in cui comincia ciascun verso, per evidenziarlo

   SEGNAPOSTO: l'utente fornirà testi e audio completi. Per ora:
   Canto I vv.1-9 e Canti IV-VI vv.1-27 con voce registrata (Liber Liber, CC BY-NC-SA 4.0);
   Canto I vv.10-18, Canto II vv.1-9, Canto III vv.1-30 solo testo.
   Generato da tools/crea_nastro.mjs
   ============================================================ */
export const NASTRO = ${JSON.stringify(T, null, 0).replace(/\},\{/g, '},\n{')};
`;
fs.writeFileSync(out, testo);
console.log('terzine:', T.length);
