/* ============================================================
   main.js — regia del gioco: schermate, tempo, punti, salvataggi,
   domande delle lapidi, morte e risurrezione coi versi, mappa,
   lettore dei canti, impostazioni, finale.
   La storia si sceglie con ?storia=nome (cartella in storie/),
   per ora c'è "inferno".
   ============================================================ */
import { $, $$, store, clamp, ease, fmtTempo, isTouch, mescola, pick, params, DEBUG } from './util.js';
import { input, initTouch } from './input.js';
import { sbloccaAudio, applicaVolumi, salvaVolumi, vol, sfx, ambiente, aggiornaAmbiente, voce } from './audio.js';
import { Render } from './render.js';
import { Mondo } from './mondo.js';
import { initHud, hud, romano, cantiDi } from './hud.js';
import { initLettura, ascolta, recita, trovaTerzina, terzineDelCanto, nascondiVersi, aggiornaLettura, progresso, ferma } from './lettura.js';
import { passaggio, teatro, caricaTre } from './tre.js';
import { mix, POSE } from './figura.js';
import { Intro } from './intro.js';
import { disegnaMappa2d } from './mappa2d.js';
import { creaEnigma, LW, LH } from './enigmi.js';
import { scegliIndovinello } from './enigmaCanti.js';
import { provaSpeciale } from './speciali.js';
import { initDialogo, dici as boxDici, parla, avanti as boxAvanti, aggiornaDialogo, inCorso as dialogoInCorso, zitto, inScelta, muoviScelta, esito as esitoDialogo } from './dialogo.js';

// prova senza schermo visibile (?timer): i fotogrammi arrivano da un timer invece che dallo schermo
if (params.has('timer')) window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 16);

const nomeStoria = (params.get('storia') || 'inferno').replace(/[^a-z0-9_-]/gi, '');
const { STORIA } = await import(`../storie/${nomeStoria}/storia.js`);

/* ---------- stato ---------- */
const STEP = 1 / 120;
const G = { modo: 'avvio', inPartita: false, tempo: 0, punti: 0, zonaI: 0, morti: 0, uccisioni: 0, visti: new Set(), manufatti: [], lucifero: false, pannello: null };
let M = null, R = null, intro = null, imbuto = null, Q = null;
const TEMPO = new Set(['gioco', 'quiz', 'passaggio', 'morte', 'mappa', 'lettore', 'carta', 'lucifero', 'risorgeL']);   // il tempo scorre
const MONDO = new Set(['gioco', 'morte']);                                                                            // il mondo si muove
const VISIBILE = new Set(['gioco', 'quiz', 'morte', 'mappa', 'lettore', 'pausa', 'carta', 'dialogo']);                          // il mondo si vede
const CAUSE = {
  spuntoni: 'Trafitto dagli spuntoni', lama: 'Tranciato dalla lama', fuoco: 'Arso dalle fiamme', pietra: 'Schiacciato da una pietra',
  caduta: 'Una caduta troppo alta', abisso: 'Inghiottito dall’abisso', fiume: 'Travolto dalle acque', lava: 'Bruciato dalla lava',
  colpo: 'Abbattuto da un demonio', risposta: 'La risposta era sbagliata', gelo: 'Il gelo di Cocito ti ha preso',
  sangue: 'Bollito nel Flegetonte', pece: 'Inghiottito dalla pece bollente', palude: 'Affondato nella palude Stigia', masso: 'Travolto da un masso', grandine: 'Colpito dalla grandine', vento: 'Travolto dalla bufera'
};
const chiave = () => 'partita_' + STORIA.id;
const mostra = (id, si) => { const e = $('#' + id); if (e) e.classList.toggle('via', !si); };
const tocco = () => { const o = store.get('touch', 'auto'); return o === 'si' || (o === 'auto' && isTouch()); };
const attendi = ms => new Promise(r => setTimeout(r, ms));

/* ---------- avvio ---------- */
initHud(); initLettura(STORIA.nastro);
// i ritratti dei guardiani nelle box dei dialoghi: nome → stile del demone
{ const stili = {}; for (const z of STORIA.zone) for (const d of Object.values(z.tipi || {})) if (d.boss) stili[d.boss.nome.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase())] = d.stile;
  initDialogo({ tasti: s => hud.tasti(s), stili }); }
R = new Render($('#gioco'));
intro = new Intro($('#gioco'));
initTouch($('#touch'));
document.title = `Dante · ${STORIA.titolo} — ${STORIA.sottotitolo}`;
$$('.logo b').forEach(b => b.textContent = STORIA.titolo.toUpperCase());

function cambiaModo(m) {
  G.modo = m; input.azzera();
  hud.mostra(['gioco', 'quiz', 'morte', 'pausa', 'dialogo'].includes(m) && !!M);
  if (m !== 'gioco') hud.prompt('');
  aggiornaTouch();
}
function aggiornaTouch() {
  const t = tocco(); document.body.classList.toggle('touch', t);
  mostra('touch', t && ['gioco', 'morte'].includes(G.modo));
  mostra('ruota', t && innerHeight > innerWidth * 1.05);
}
addEventListener('resize', aggiornaTouch);
aggiornaTouch();

let entrato = false;
function entra() {
  if (entrato) return; entrato = true;
  sbloccaAudio(); applicaVolumi();
  if (tocco()) { try { const p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); p && p.then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock('landscape').catch(() => { })).catch(() => { }); } catch (e) { } }
  mostra('avvio', false);
  if (params.has('salta')) { apriMenu(); return; }
  avviaIntro();
}
$('#entra').addEventListener('click', entra);
input.qualsiasi(entra);

/* ---------- intro (fa anche da caricamento) ---------- */
async function avviaIntro() {
  cambiaModo('intro'); mostra('intro', true); mostra('salta', false);
  ambiente({ nota: 46, filtro: 200, vento: 300, ventoVol: 0.14, sospiri: 0 });
  const bar = $('#carica .bar i'), lab = $('#carica span');
  const compiti = [
    document.fonts ? document.fonts.ready : Promise.resolve(),
    caricaTre(),
    attendi(50).then(() => { const z = STORIA.zone[0]; const m = new Mondo(z, cbVuote()); R.impostaZona(z, m.liv); }),
    attendi(2500)                                 // un minimo di respiro prima di poter saltare
  ];
  let fatti = 0;
  compiti.forEach(p => p.then(() => { fatti++; bar.style.width = (fatti / compiti.length * 100) + '%'; }, () => { fatti++; }));
  const pronto = Promise.allSettled(compiti).then(() => { lab.textContent = 'L’Inferno è pronto'; mostra('salta', true); G.puoSaltare = true; });
  const salto = new Promise(r => { G.saltaIntro = r; $('#salta').onclick = r; });
  await Promise.race([ascolta(3, { alto: true }), salto]);
  await pronto;
  G.saltaIntro = null; G.puoSaltare = false;
  ferma(); nascondiVersi(); mostra('intro', false);
  apriMenu();
}
function cbVuote() { const f = () => { }; return { punti: f, morte: f, lapide: f, pozione: f, manufatto: f, uccisione: f, ripresa: f, uscita: f }; }

/* ---------- menu ---------- */
function apriMenu() {
  if (G.inPartita) salva();
  G.inPartita = false; M = null;
  ferma(); voce.stop(); nascondiVersi();
  ['quiz', 'morte', 'mappa', 'lettore', 'pausa', 'carta', 'fine', 'lucifero'].forEach(id => mostra(id, false));
  G.tornaQuiz = null; Q = null;
  cambiaModo('menu');
  ambiente({ nota: 46, filtro: 220, vento: 320, ventoVol: 0.14, sospiri: 0.03 });
  const s = store.get(chiave());
  $('[data-menu=continua]').classList.toggle('via', !s);
  const nuova = $('[data-menu=nuova]'); nuova.textContent = 'Nuova partita'; nuova.dataset.conferma = '';
  $('#menunota').textContent = s ? `Cammino salvato: ${s.lucifero ? 'davanti a Lucifero' : STORIA.zone[s.zonaI].nome} · ${fmtTempo(s.tempo)} rimasti · ${s.punti.toLocaleString('it-IT')} punti` : `Hai ${STORIA.minutiMax} minuti per attraversare tutto l’${STORIA.titolo}.`;
  mostra('menu', true);
  selVoce($('#menu .voci'), 0);
}
$$('[data-menu]').forEach(b => b.addEventListener('click', () => {
  sfx('click');
  const v = b.dataset.menu;
  if (v === 'continua') { const s = store.get(chiave()); if (s) iniziaPartita(s); }
  else if (v === 'nuova') {
    if (store.get(chiave()) && !b.dataset.conferma) { b.dataset.conferma = '1'; b.textContent = 'Sicuro? Il cammino salvato si perde'; return; }
    store.del(chiave()); iniziaPartita(null);
  }
  else apriPannello(v, () => selVoce($('#menu .voci'), 0));
}));

/* ---------- partita ---------- */
function iniziaPartita(s) {
  mostra('menu', false);
  G.tempo = s ? s.tempo : STORIA.minutiMax * 60; G.punti = s ? s.punti : 0;
  G.morti = s ? s.morti || 0 : 0; G.uccisioni = s ? s.uccisioni || 0 : 0;
  G.visti = new Set(s ? s.visti || [] : []); G.manufatti = s ? s.manufatti || [] : [];
  G.lucifero = !!(s && s.lucifero); G.inPartita = true; G.pozioni = s && s.pozioni != null ? s.pozioni : 1;
  if (G.lucifero) { avviaLucifero(); return; }
  let zi = s ? s.zonaI : 0;
  if (!s && DEBUG && params.get('zona')) zi = Math.max(0, STORIA.zone.findIndex(z => z.id === params.get('zona')));
  caricaZona(zi, s ? s.mondo : null, s ? s.energia : 100);
  cambiaModo('gioco');
  salva();
}
function caricaZona(i, stato = null, energia = 100) {
  zitto(); if (M && M.boss) hud.bossVia(false);          // niente dialoghi o barre rimasti dalla zona di prima
  G.zonaI = i; const z = STORIA.zone[i];
  M = new Mondo(z, cb, stato); M.P.energia = clamp(energia, 1, M.P.max); M.pozioni = G.pozioni ?? 1;
  R.impostaZona(z, M.liv); R.segui(M.P, 0, true);
  hud.zona(z, STORIA); ambiente(z.ambiente);
  G.uscendo = false; G.msgDa = performance.now() + 5200;     // Virgilio parla dopo il titolo della zona
  setTimeout(() => hud.banner(`${STORIA.titolo} · ${z.etichetta}`, z.nome, `${cantiDi(z.canti)} — ${z.sotto}`, 4.5), 400);
}
function salva() {
  if (!G.inPartita) return;
  const P = M && M.P;
  store.set(chiave(), {
    v: 1, zonaI: G.zonaI, mondo: M ? M.stato() : null,
    energia: P ? (P.morto || P.stato === 'risorge' ? P.max : Math.max(1, P.energia)) : 100,
    punti: G.punti, tempo: G.tempo, morti: G.morti, uccisioni: G.uccisioni,
    visti: [...G.visti], manufatti: G.manufatti, lucifero: G.lucifero, pozioni: M ? M.pozioni : G.pozioni
  });
}
addEventListener('visibilitychange', () => { if (document.hidden) { salva(); if (G.modo === 'gioco') apriPausa(); } });
addEventListener('pagehide', salva);

/* ---------- il mondo parla con la regia ---------- */
function schermo(x, y) { const v = R.vista || { x0: 0, y0: 0 }; return { x: (x - v.x0) * R.S, y: (y - v.y0) * R.S }; }
function volante(n, x, y, cls) { const p = schermo(x, y); hud.volante((n > 0 ? '+' : '') + n.toLocaleString('it-IT'), p.x, p.y, cls || (n > 0 ? 'p' : 'm')); }
const cb = {
  punti(n, motivo, x, y) { G.punti = Math.max(0, G.punti + n); volante(n, x, y); },
  morte(causa) { setTimeout(() => morte(causa), 900); },
  lapide(l) {
    // una lapide custodita da un personaggio si apre parlandogli, non con un enigma
    const n = (M.personaggi || []).find(p => p.lapide === l && (p.d.custode || p.d.apre));
    if (n) { M.P.vx = 0; parlaCon(n); return; }
    if (apriSpeciale(l)) return;
    apriQuiz(l);
  },
  pozione(cosa, n) {
    G.pozioni = n; const p = schermo(M.P.x, M.P.y - 2.3);
    if (cosa === 'presa') { hud.volante('Pozione magica', p.x, p.y, 'h'); if (!G.vistoPozione) { G.vistoPozione = true; dici('Una pozione magica: conservala. Quando sei ferito, premi [pozione] per berla.', 6); } }
    else if (cosa === 'bevuta') hud.volante('+45 energia', p.x, p.y, 'h');
    else if (cosa === 'piena') hud.volante(`Borsa piena (${n})`, p.x, p.y, 'h');
  },
  manufatto(def, x, y) {
    G.punti += def.punti; G.manufatti.push(def.nome); volante(def.punti, x, y - 1.5);
    hud.toast(def.nome, `+${def.punti} punti · ${def.desc || ''}`, def.icona); salva();
  },
  uccisione() { G.uccisioni++; },
  /* un'anima o un custode: la conversazione ferma il gioco; alcune aprono il passaggio (il Messo celeste) */
  personaggio(n) { parlaCon(n); },
  speciale(ev, l, quanti) {
    if (ev === 'chiaveCaduta') { const p = schermo(M.P.x, M.P.y - 2.6); hud.volante('Ha lasciato cadere una chiave!', p.x, p.y, 'p'); sfx('tic'); }
    else if (ev === 'chiavePresa') hud.toast('Chiave di ferro nero', `Apre la serratura della lapide ${romano(l.n + 1)}`, null, '#ffd070');
    else if (ev === 'guardiano') { const p = schermo(M.P.x, M.P.y - 2.6); hud.volante(`Sigillo di sangue: ancora ${quanti}`, p.x, p.y, 'm'); }
    else if (ev === 'sigilloSpezzato') {
      hud.toast('Il sigillo di sangue si spezza', `La lapide ${romano(l.n + 1)} è libera: torna a esaminarla`, null, '#ff5a3a'); sfx('porta');
    }
  },
  // un salto sbagliato: niente morte, si torna all'ultimo punto sicuro con un po' di energia in meno
  inciampo(causa) {
    if (!G.visti.has('inciampo')) { G.visti.add('inciampo'); setTimeout(() => { if (G.modo === 'gioco') dici('Piano, figliuolo: un passo falso costa fatica, non la vita. Riprova il salto.', 4.5); }, 500); }
  },
  perfetta(x, y) { G.punti += 100; const p = schermo(x, y - 0.8); hud.volante('Parata perfetta! +100', p.x, p.y, 'p'); },
  /* i guardiani dei cerchi: titolo d'ingresso, barra, consiglio di Virgilio, vittoria */
  boss(ev, b) {
    if (ev === 'inizio') {
      hud.boss(b); hud.titoloBoss(b.b.titolo, b.b.nome);
      // il guardiano minaccia, Virgilio consiglia: poi si combatte
      // la seconda volta (dopo una caduta) niente preamboli: solo la domanda, se c'è
      const chiave = G.zonaI + ':' + b.id, giaSentito = (G.minacciati ||= new Set()).has(chiave);
      G.minacciati.add(chiave);
      const tutte = [...(b.b.minaccia || []), ...(b.b.virgilio ? [{ chi: 'Virgilio', testo: b.b.virgilio }] : [])];
      const righe = giaSentito ? tutte.filter(r => r.scelte || r.domanda) : tutte;
      setTimeout(async () => {
        if (!(M && M.boss === b && righe.length && G.modo === 'gioco')) return;
        const ok = await conversa(righe);
        // la risposta giusta scuote il guardiano: comincia stordito e con un quarto di vita in meno
        if (ok && M && M.boss === b && righe.some(r => r.scelte || r.domanda) && esitoDialogo().sbagli === 0 && !b.indebolito) {
          b.indebolito = true; b.hp = Math.ceil(b.hpMax * 0.75); b.vai('stordito');
          const p = schermo(b.x, b.y - 3 * b.sc); hud.volante('Le parole giuste lo scuotono!', p.x, p.y, 'p');
        }
      }, 1100);
    } else if (ev === 'vinto') {
      hud.bossVia(true); G.guardiani = (G.guardiani || 0) + 1;
      hud.toast(`${b.b.nome} è vinto`, `+${b.def.punti} punti · la via è libera`, null, '#ff7a30');
      setTimeout(() => { if (b.b.dopo) dici(b.b.dopo, 5); }, 1400); salva();
    } else hud.bossVia(false);
  },
  ripresa() { hud.toast('Braciere acceso', 'Se cadi, risorgerai qui', null, '#ff9a40'); salva(); },
  uscita() { if (G.uscendo || G.modo !== 'gioco') return; G.uscendo = true; fineZona(); }
};

/* ---------- morte e risurrezione ---------- */
async function morte(causa) {
  if (!G.inPartita || !M || G.modo === 'morte' || !M.P.morto) return;
  if (G.modo !== 'gioco') return;
  G.morti++;
  cambiaModo('morte');
  $('#mcausa').textContent = CAUSE[causa] || 'Dante è caduto';
  $('#mfill').style.width = '0%'; mostra('morte', true);
  M.rinasci(); M.P.vai('risorge'); M.P.posaRisorgi = POSE.morto; M.P.posa = { ...POSE.morto };
  R.segui(M.P, 0, true);
  sfx('risorgi');
  G.risurrezione = true; G.risT0 = performance.now();
  zitto();
}
const RISORGE_MS = 2300;
function fineRisurrezione() {
  G.risurrezione = false;
  const P = M.P; P.energia = P.max; P.vai('fermo'); P.posaRisorgi = null; P.inv = 1.2;
  mostra('morte', false);
  cambiaModo('gioco'); salva();
  dici(pick(['Rialzati, e vinci l’ambascia con l’animo.', 'Non temer: nessun ci può tòrre il passo.', 'Su, figliuolo: la via è lunga.', 'Vien dietro a me, e lascia dir le genti.']), 3.5);
}
function aggiornaRisurrezione() {
  const k = clamp((performance.now() - G.risT0) / RISORGE_MS, 0, 1), P = M.P;
  if (k >= 1) { fineRisurrezione(); return; }
  P.energia = k * P.max;
  P.posaRisorgi = k < 0.55 ? mix(POSE.morto, POSE.inginocchiato, ease.io(k / 0.55)) : mix(POSE.inginocchiato, POSE.fermo, ease.io(clamp((k - 0.62) / 0.38, 0, 1)));
  $('#mfill').style.width = (k * 100).toFixed(1) + '%';
}

/* ---------- le lapidi: enigmi da far scattare (engine/enigmi.js), mai punitivi ---------- */
const CICLO_ENIGMI = ['leve', 'canali', 'ruote', 'sequenza', 'mosaico', 'canali', 'leve'];
const EMBLEMI = ['croce', 'corona', 'serpe', 'teschio', 'corona', 'luna', 'fiamma', 'spada', 'occhio', 'luna'];
function tipoEnigma(z, zi, n) {
  if (z.enigmi && z.enigmi[n]) return z.enigmi[n];
  if (z.indovinelli && z.indovinelli.lapidi.includes(n)) return 'canto';       // la risposta è nei canti (tasto L)
  if (z.id === 'avarizia' && (n === 1 || n === 5)) return 'bilancia';
  return CICLO_ENIGMI[(n + zi * 2) % CICLO_ENIGMI.length];
}
const tela = $('#qtela');
/* tasto G: Virgilio aspetta dove sei (anche su una pedana) oppure torna a seguirti */
function comandaGuida() {
  const V = M.guida;
  if (!V) { volante('Sei solo, qui.', M.P.x, M.P.y - 2.4); return; }
  const r = V.comanda();
  if (r === 'aria') return;
  const p = (M.pedane || []).find(p => Math.abs(p.x - M.P.x) < 0.6 && Math.abs(p.y - M.P.y) < 0.3);
  const asp = r === 'aspetta';
  parla([{ chi: 'Dante', testo: asp ? (p ? 'Maestro, resta su questa pietra.' : 'Maestro, aspettami qui.') : 'Maestro, vieni con me.', durata: 1.3 },
         { chi: 'Virgilio', testo: asp ? (p ? 'La terrò io: va’.' : 'Qui ti aspetto.') : 'Eccomi.', durata: 1.5 }]);
  G.guidaUsata = true;
}
function apriQuiz(l) {
  const z = STORIA.zone[G.zonaI], d = (z.domande || [])[l.n];
  ferma();
  if (!l.enigma) {
    const liv = G.zonaI / 9 * 0.8 + l.n / 7 * 0.25, seme = (G.zonaI + 1) * 7919 + l.n * 131 + 17;
    let tipo = tipoEnigma(z, G.zonaI, l.n);
    const opz = { emblema: EMBLEMI[G.zonaI % EMBLEMI.length] };
    if (tipo === 'canto') {
      opz.indovinello = scegliIndovinello(z.indovinelli, l.n, m => (z.domande || [])[m] && trovaTerzina(z.domande[m].versi), G.zonaI * 3);
      opz.terzina = opz.indovinello && trovaTerzina(opz.indovinello.rif);
      if (!opz.terzina) tipo = CICLO_ENIGMI[(l.n + G.zonaI * 2) % CICLO_ENIGMI.length];
    }
    l.enigma = creaEnigma(tipo, liv, seme, opz);
  }
  const E = l.enigma, tz = d && trovaTerzina(d.versi), libro = !!E.canto;
  cambiaModo('quiz');
  $('#qlap').textContent = 'LAPIDE ' + romano(l.n + 1);
  // la serratura dei versi: al posto dell'incisione, dove cercare la risposta
  $('#qverso').textContent = libro ? `LA RISPOSTA È NEL CANTO ${romano(E.canto)}` : tz ? `CANTO ${romano(tz.c)} · VV. ${tz.n}–${tz.n + tz.v.length - 1}` : '';
  $('#qdom').textContent = E.nome();
  $('#qincisione').textContent = !libro && tz ? `«${tz.v.join(' ')}»` : '';
  $('#qcanti').classList.toggle('via', !libro);
  $('#qspiega').innerHTML = hud.tasti(E.spiega());
  $('#qaiuto').textContent = ''; $('#qaiuto').classList.remove('on');
  $('#qchiedi').classList.toggle('via', !M.guida);
  Q = { l, E, aiutato: !!l.enigmaAiuto, chiuso: false };
  mostra('quiz', true); sfx('pagina');
  dimensionaTela();
}
function dimensionaTela() {
  const r = tela.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
  tela.width = Math.max(1, Math.round(r.width * dpr)); tela.height = Math.max(1, Math.round(r.height * dpr));
}
addEventListener('resize', () => { if (Q) dimensionaTela(); });
function aggiornaEnigma(dt) {
  if (!Q) return;
  const E = Q.E; E.aggiorna(dt);
  const c = tela.getContext('2d'); if (!tela.width) return;
  c.setTransform(tela.width / LW, 0, 0, tela.height / LH, 0, 0);
  E.disegna(c, performance.now() / 1000);
  if (E.risolto && !Q.chiuso) { Q.chiuso = true; setTimeout(fineEnigma, 1300); }
}
async function fineEnigma() {
  if (!Q) return;
  const { l, aiutato } = Q;
  mostra('quiz', false); Q = null;
  if (!G.inPartita) return;
  const premio = aiutato ? 100 : 200;
  G.punti += premio; volante(premio, l.x, l.y - 2.5);
  l.enigma = null;
  await risolviLapide(l);
}
/* allontanarsi: l'enigma resta com'era, si può tornare quando si vuole */
function lasciaEnigma() {
  if (!Q || Q.chiuso) return;
  mostra('quiz', false); Q = null; cambiaModo('gioco');
}
/* Virgilio aiuta: indica la mossa o la fa lui (il premio scende a 100, una volta sola) */
function chiediAiuto() {
  if (!Q || Q.chiuso || !M.guida) return;
  const msg = Q.E.aiuto(); if (!msg) return;
  Q.aiutato = true; Q.l.enigmaAiuto = true; sfx('tic');
  $('#qaiuto').innerHTML = `<b>Virgilio</b> ${hud.tasti(msg)}`; $('#qaiuto').classList.add('on');
}
$('#qchiedi').addEventListener('click', chiediAiuto);
/* dalla lapide al libro dei canti e ritorno: l'enigma resta com'era */
function dalQuizAiCanti() {
  if (!Q || Q.chiuso) return;
  const l = Q.l, canto = Q.E.canto;
  mostra('quiz', false); Q = null;
  G.tornaQuiz = l;
  apriLettore({ daQuiz: true, canto });
}
$('#qcanti').addEventListener('click', dalQuizAiCanti);
$('#qlascia').addEventListener('click', lasciaEnigma);
tela.addEventListener('pointerdown', e => {
  if (!Q) return; e.preventDefault();
  const r = tela.getBoundingClientRect();
  Q.E.clic((e.clientX - r.left) / r.width * LW, (e.clientY - r.top) / r.height * LH);
});
addEventListener('keydown', e => {
  if (G.modo !== 'quiz' || !Q) return;
  if (e.code === 'KeyV') { e.preventDefault(); chiediAiuto(); }
});
async function risolviLapide(l) {
  cambiaModo('passaggio');
  const tipo = l.passaggio || 'porta';
  if (tipo === 'masso') setTimeout(() => sfx('crollo'), 1300); else if (tipo !== 'barca') sfx('porta');
  if (tipo === 'ponte') setTimeout(() => sfx('crollo'), 3100);
  await passaggio(tipo, STORIA.scene && STORIA.scene.passaggi, {});
  if (!G.inPartita) return;
  l.risolta = true;
  if (l.gruppo) M.liv.apriGruppo(l.gruppo);
  M.ripresa = { x: l.x, y: l.y, dir: 1 };          // si riparte dall'ultima lapide risolta
  if (tipo === 'barca') {
    const z = STORIA.zone[G.zonaI], prossima = STORIA.zone.findIndex(q => q.id === z.dopoBarca);
    if (prossima >= 0) caricaZona(prossima, null, M.P.energia);
  } else hud.toast(`Lapide ${romano(l.n + 1)} risolta`, 'Il passaggio è aperto');
  cambiaModo('gioco'); salva();
}

/* ---------- fine di una zona ---------- */
async function fineZona() {
  const z = STORIA.zone[G.zonaI];
  if (!z.fine) { caricaZona(G.zonaI + 1, null, M.P.energia); cambiaModo('gioco'); salva(); return; }
  cambiaModo('carta');
  const c = z.carta || STORIA.inCostruzione || { etichetta: '', nome: 'Avanti', sotto: '', testo: '' };
  await carta(c.etichetta, c.nome, c.sotto, c.testo);
  if (!G.inPartita) return;
  avviaLucifero();
}
function carta(et, nome, sotto, testo, attesa = 1400) {
  return new Promise(r => {
    $('#cetich').textContent = et; $('#cnome').textContent = nome; $('#csotto').textContent = sotto; $('#ctesto').textContent = testo;
    mostra('carta', true); mostra('cvai', false);
    const vai = () => { G.cartaVai = null; mostra('carta', false); r(); };
    setTimeout(() => { mostra('cvai', true); G.cartaVai = vai; }, attesa);
    $('#cvai').onclick = vai;
  });
}

/* ---------- Lucifero e il finale ---------- */
async function avviaLucifero() {
  if (G.modo === 'lucifero') return;            // la scena è già aperta
  ferma(); nascondiVersi(); zitto();
  G.lucifero = true; M = null; salva();
  cambiaModo('lucifero'); hud.mostra(false);
  ambiente({ nota: 41, filtro: 180, vento: 700, ventoVol: 0.26, sospiri: 0.04 });
  const ok = await STORIA.scene.lucifero(STORIA.lucifero, {
    recita: v => { const tz = trovaTerzina(v); if (tz) recita(tz); },
    giusto() { G.punti += 300; },
    sbagliato() { const tolti = Math.min(PENA_RISPOSTA, G.punti); G.punti -= tolti; return PENA_RISPOSTA; }   // si toglie dal punteggio, poi la domanda torna in un'altra forma
  });
  voce.stop(); nascondiVersi();
  if (!G.inPartita) return;
  if (G.tempo <= 0) { tempoScaduto(); return; }
  if (!ok) {
    G.morti++; cambiaModo('risorgeL');
    $('#mcausa').textContent = CAUSE.gelo; $('#mfill').style.width = '0%'; mostra('morte', true);
    sfx('risorgi');
    const finita = await ascolta(3);
    mostra('morte', false); nascondiVersi();
    if (!finita || !G.inPartita) return;
    if (G.tempo <= 0) { tempoScaduto(); return; }
    return avviaLucifero();
  }
  await finale();
}
async function finale() {
  cambiaModo('finale');
  G.fineTempo = G.tempo; G.inPartita = false;        // il cammino è compiuto: il tempo si ferma
  store.del(chiave());
  ambiente({ nota: 36, filtro: 160, vento: 260, ventoVol: 0.1 });
  await teatro(STORIA.scene.uscita, {});
  ambiente({ nota: 55, filtro: 500, vento: 400, ventoVol: 0.05 });
  const b = $('#banner'); b.classList.add('sopra');
  const versi = STORIA.versiUscita ? recita(STORIA.versiUscita) : Promise.resolve();
  setTimeout(() => hud.banner('Prossimamente', STORIA.prossima.titolo.toUpperCase(), STORIA.prossima.testo, 9), 9000);
  await Promise.all([teatro(STORIA.scene.prossima, {}), versi]);
  nascondiVersi(); b.classList.remove('sopra');
  await carta('La seconda cantica', STORIA.prossima.titolo, 'Prossimamente', 'Il cammino continua: la montagna dell’espiazione, le sette cornici, il Paradiso terrestre in cima. Arriverà nella prossima versione del gioco.', 1800);
  schermataFine(true);
}
function tempoScaduto() {
  G.tempo = 0;
  ferma(); voce.stop(); nascondiVersi();
  if (imbuto) { imbuto.chiudi(); imbuto = null; }
  ['quiz', 'morte', 'mappa', 'lettore', 'pausa', 'carta', 'lucifero'].forEach(id => mostra(id, false));
  sfx('tuono');
  schermataFine(false);
}
function schermataFine(vinto) {
  const resto = Math.max(0, vinto ? G.fineTempo : 0);
  const usato = STORIA.minutiMax * 60 - resto;
  const bonus = vinto ? Math.round(resto) : 0;          // un punto per ogni secondo avanzato
  const tot = G.punti + bonus;
  const tutti = STORIA.zone.flatMap(z => z.manufatti || []);
  $('#ftit').textContent = vinto ? `Fine dell’${STORIA.titolo}` : 'Il tempo è finito';
  $('#fcorpo').innerHTML = `
    <p>${vinto ? 'Sei uscito a riveder le stelle.' : `Il cammino si ferma: ${STORIA.minutiMax} minuti sono passati.`}</p>
    <div class="tot">${tot.toLocaleString('it-IT')}</div>
    <table>
      <tr><td>Punti del cammino</td><td>${G.punti.toLocaleString('it-IT')}</td></tr>
      ${vinto ? `<tr><td>Tempo avanzato (${fmtTempo(resto)}, un punto al secondo)</td><td>+${bonus.toLocaleString('it-IT')}</td></tr>` : ''}
      <tr><td>Tempo impiegato</td><td>${fmtTempo(usato)}</td></tr>
      <tr><td>Nemici abbattuti</td><td>${G.uccisioni}</td></tr>
      <tr><td>Morti e risurrezioni</td><td>${G.morti}</td></tr>
    </table>
    <div class="mf">${tutti.map(m => `<span class="${G.manufatti.includes(m.nome) ? '' : 'no'}">${m.nome}</span>`).join('')}</div>`;
  const cl = store.get('classifica_' + STORIA.id, []);
  cl.push({ punti: tot, tempo: usato, esito: vinto ? 'completo' : (G.lucifero ? 'Lucifero' : STORIA.zone[G.zonaI].nome), data: new Date().toLocaleDateString('it-IT') });
  cl.sort((a, b) => b.punti - a.punti || a.tempo - b.tempo); store.set('classifica_' + STORIA.id, cl.slice(0, 10));
  G.inPartita = false; store.del(chiave()); M = null;
  cambiaModo('fine'); mostra('fine', true);
}
$('#fmenu').addEventListener('click', () => { mostra('fine', false); apriMenu(); });

/* ---------- pausa ---------- */
function apriPausa() { if (G.modo !== 'gioco' || (M && M.P.morto)) return; cambiaModo('pausa'); mostra('pausa', true); selVoce($('#pausa .voci'), 0); }
function riprendi() { mostra('pausa', false); cambiaModo('gioco'); }
$$('[data-pausa]').forEach(b => b.addEventListener('click', () => {
  sfx('click');
  const v = b.dataset.pausa;
  if (v === 'riprendi') riprendi();
  else if (v === 'menu') { mostra('pausa', false); apriMenu(); }
  else { mostra('pausa', false); apriPannello(v, () => { mostra('pausa', true); selVoce($('#pausa .voci'), 0); }); }
}));

/* ---------- mappa ---------- */
function apriMappa() {
  if (G.modo !== 'gioco' || !M || M.P.morto) return;
  cambiaModo('mappa'); mostra('mappa', true); sfx('pagina');
  const z = STORIA.zone[G.zonaI];
  $('#mtit').textContent = `L’IMBUTO · ${STORIA.titolo.toUpperCase()}`;
  $('#msub').textContent = `${z.etichetta} · ${z.nome} — ${cantiDi(z.canti)}`;
  if (STORIA.scene && STORIA.scene.imbuto) STORIA.scene.imbuto($('#m3d'), STORIA, z.cerchio).then(o => { if (G.modo === 'mappa') imbuto = o; else if (o) o.chiudi(); });
}
function chiudiMappa() { if (imbuto) imbuto.chiudi(); imbuto = null; mostra('mappa', false); cambiaModo('gioco'); }

/* ---------- lettore dei canti ---------- */
let LISTA = [];
function apriLettore({ daQuiz = false, canto = 0 } = {}) {
  if (!M || M.P.morto || (G.modo !== 'gioco' && !daQuiz)) return;
  if (!daQuiz) G.tornaQuiz = null;
  ferma(); nascondiVersi();
  cambiaModo('lettore'); sfx('pagina');
  const z = STORIA.zone[G.zonaI];
  $('#ltit').textContent = `${cantiDi(z.canti)} · ${z.nome}`;
  // le terzine del nastro e quelle scritte nelle domande della zona, in ordine di verso
  const mappa = new Map();
  for (const c of z.canti) for (const t of terzineDelCanto(c)) mappa.set(t.c + '.' + t.n, t);
  for (const d of z.domande || []) { const t = trovaTerzina(d.versi); if (t && z.canti.includes(t.c)) mappa.set(t.c + '.' + t.n, t); }
  LISTA = [...mappa.values()].sort((a, b) => a.c - b.c || a.n - b.n);
  const corpo = $('#lcorpo'); corpo.innerHTML = '';
  LISTA.forEach((t, i) => {
    const r = document.createElement('div'); r.className = 'lterz';
    r.innerHTML = `<div class="ln">${romano(t.c)}, ${t.n}<i>▸</i></div><div class="lv"></div><div class="lp"></div>`;
    r.querySelector('.lv').innerHTML = t.v.map(v => `<span></span>`).join('<br>');
    r.querySelectorAll('.lv span').forEach((s, k) => s.textContent = t.v[k]);
    r.querySelector('.lp').textContent = t.p || '';
    r.addEventListener('click', () => leggi(i, false));
    corpo.appendChild(r);
  });
  if (!LISTA.length) corpo.innerHTML = '<p>I versi di questa zona arriveranno presto.</p>';
  $('#lettore .chiudi').textContent = daQuiz ? 'Torna alla lapide (L)' : 'Chiudi (L)';
  mostra('lettore', true);
  // dalla lapide: il libro si apre all'inizio del canto dove cercare
  const k = canto ? LISTA.findIndex(t => t.c === canto) : -1;
  if (k > 0) corpo.children[k].scrollIntoView({ block: 'start' }); else corpo.scrollTop = 0;
}
function leggi(i, tutto) {
  const righe = [...$('#lcorpo').children]; righe.forEach(r => r.classList.remove('on'));
  const tz = LISTA[i], r = righe[i]; if (!tz || !r) return;
  r.classList.add('on'); r.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  const sp = r.querySelectorAll('.lv span');
  voce.play(tz, {
    onVerso: v => sp.forEach((s, k) => s.classList.toggle('on', k === v)),
    onFine: () => { sp.forEach(s => s.classList.remove('on')); if (tutto && G.modo === 'lettore') setTimeout(() => G.modo === 'lettore' && leggi(i + 1, true), 700); }
  });
}
$('#ltutto').addEventListener('click', () => leggi(0, true));
function chiudiLettore() {
  voce.stop(); mostra('lettore', false); cambiaModo('gioco');
  const l = G.tornaQuiz; G.tornaQuiz = null;
  if (l && M && G.inPartita && !l.risolta) apriQuiz(l);
}

/* ---------- pannelli: comandi, impostazioni, classifica ---------- */
let dopoPannello = null;
function apriPannello(id, dopo) {
  if (G.pannello) chiudiPannello();
  G.pannello = id; dopoPannello = dopo || null;
  if (id === 'impostazioni') aggiornaImpostazioni();
  if (id === 'comandi') aggiornaComandi();
  if (id === 'classifica') riempiClassifica();
  mostra(id, true);
}
function chiudiPannello() {
  const id = G.pannello; if (!id) return;
  input._cattura = null;
  mostra(id, false); G.pannello = null;
  const d = dopoPannello; dopoPannello = null; d && d();
}
$$('.chiudi').forEach(b => b.addEventListener('click', () => {
  sfx('click');
  const id = b.closest('[id]').id;
  if (id === 'lettore') chiudiLettore(); else if (id === 'mappa') chiudiMappa(); else chiudiPannello();
}));
function aggiornaComandi() {
  const t = input.tasti, n = c => input.nomeTasto(c);
  $$('#comandi .k[data-k]').forEach(k => {
    const v = k.dataset.k;
    k.textContent = v === 'move' ? (t.schema === 'wasd' ? 'W A S D' : '← → ↑ ↓') : n(t[v]);
  });
}
function aggiornaImpostazioni() {
  const P = $('#impostazioni');
  $$('[data-schema]', P).forEach(b => b.classList.toggle('sel', input.tasti.schema === b.dataset.schema));
  $$('[data-tasto]', P).forEach(b => { b.textContent = input.nomeTasto(input.tasti[b.dataset.tasto]); b.classList.remove('attesa'); });
  $$('[data-vol]', P).forEach(r => r.value = vol[r.dataset.vol]);
  const t = store.get('touch', 'auto'); $$('[data-touch]', P).forEach(b => b.classList.toggle('sel', b.dataset.touch === t));
  $('#notatasti').textContent = 'Clicca su un tasto e premi quello nuovo.';
}
$$('#impostazioni [data-schema]').forEach(b => b.addEventListener('click', () => {
  const sch = b.dataset.schema, movimento = sch === 'wasd' ? ['KeyA', 'KeyD', 'KeyW', 'KeyS'] : ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
  // se un tasto d'azione finisce tra quelli del movimento, torna al suo valore di partenza
  const DEF = { azione: 'Space', spada: 'Enter', mappa: 'KeyM', canti: 'KeyL', corri: 'ShiftLeft', pozione: 'KeyQ', guida: 'KeyG' };
  for (const k of Object.keys(DEF)) if (movimento.includes(input.tasti[k])) input.tasti[k] = DEF[k];
  input.tasti.schema = sch; input.salvaTasti(); sfx('click'); aggiornaImpostazioni();
}));
$$('#impostazioni [data-tasto]').forEach(b => b.addEventListener('click', () => {
  const az = b.dataset.tasto;
  $$('#impostazioni [data-tasto]').forEach(x => x.classList.remove('attesa'));
  b.classList.add('attesa'); b.textContent = '…'; $('#notatasti').textContent = 'Premi il nuovo tasto (ESC per annullare).';
  input.cattura(code => {
    const movimento = input.tasti.schema === 'wasd' ? ['KeyA', 'KeyD', 'KeyW', 'KeyS'] : ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];
    if (code === 'Escape') { aggiornaImpostazioni(); return; }
    if (movimento.includes(code) || code === 'KeyP') { aggiornaImpostazioni(); $('#notatasti').textContent = 'Quel tasto è già usato per il movimento o la pausa.'; return; }
    const vecchio = input.tasti[az];
    for (const k of ['azione', 'spada', 'mappa', 'canti', 'corri', 'pozione', 'guida']) if (k !== az && input.tasti[k] === code) input.tasti[k] = vecchio;   // scambio
    input.tasti[az] = code; input.salvaTasti(); sfx('click'); aggiornaImpostazioni(); aggiornaComandi();
  });
}));
$$('#impostazioni [data-vol]').forEach(r => r.addEventListener('input', () => { vol[r.dataset.vol] = +r.value; applicaVolumi(); salvaVolumi(); }));
$$('#impostazioni [data-touch]').forEach(b => b.addEventListener('click', () => { store.set('touch', b.dataset.touch); aggiornaImpostazioni(); aggiornaTouch(); sfx('click'); }));
function riempiClassifica() {
  const cl = store.get('classifica_' + STORIA.id, []);
  $('#classlista').innerHTML = cl.length ? cl.map(c => `<li><b>${c.punti.toLocaleString('it-IT')}</b> punti · ${fmtTempo(c.tempo)} · ${c.esito} · <small>${c.data}</small></li>`).join('') : '<p>Nessun cammino ancora compiuto.</p>';
}

/* ---------- bottoni dell'HUD ---------- */
$$('[data-ui]').forEach(b => b.addEventListener('click', e => {
  e.stopPropagation(); sfx('click');
  const v = b.dataset.ui;
  if (v === 'pausa') { if (G.modo === 'gioco') apriPausa(); else if (G.modo === 'pausa') riprendi(); }
  if (v === 'mappa') { if (G.modo === 'gioco') apriMappa(); else if (G.modo === 'mappa') chiudiMappa(); }
  if (v === 'canti') { if (G.modo === 'gioco') apriLettore(); else if (G.modo === 'lettore') chiudiLettore(); else if (G.modo === 'quiz') dalQuizAiCanti(); }
}));

/* ---------- menu da tastiera ---------- */
function selVoce(box, i) {
  const v = $$('button', box).filter(b => !b.classList.contains('via'));
  if (!v.length) return; box._sel = (i + v.length) % v.length;
  v.forEach((b, k) => b.classList.toggle('sel', k === box._sel));
}
function navVoci(box) {
  if (input.pressed('down')) { selVoce(box, (box._sel || 0) + 1); sfx('tic'); }
  else if (input.pressed('up')) { selVoce(box, (box._sel || 0) - 1); sfx('tic'); }
  else if (input.pressed('azione') || input.pressed('spada')) { const v = $$('button', box).filter(b => !b.classList.contains('via')); v[box._sel || 0] && v[box._sel || 0].click(); }
}
function gestisciTasti() {
  const I = input;
  if (G.pannello) { if (I.pressed('pausa')) chiudiPannello(); return; }
  switch (G.modo) {
    case 'intro': if (G.puoSaltare && G.saltaIntro && (I.pressed('azione') || I.pressed('spada') || I.pressed('pausa'))) G.saltaIntro(); break;
    case 'menu': navVoci($('#menu .voci')); break;
    case 'gioco':
      if (!M || M.P.morto) break;
      if (I.pressed('pausa')) apriPausa();
      else if (I.pressed('mappa')) apriMappa();
      else if (I.pressed('canti')) apriLettore();
      else if (I.pressed('guida')) comandaGuida();
      break;
    case 'pausa': if (I.pressed('pausa')) riprendi(); else navVoci($('#pausa .voci')); break;
    case 'mappa': if (I.pressed('mappa') || I.pressed('pausa')) chiudiMappa(); break;
    case 'lettore': if (I.pressed('canti') || I.pressed('pausa')) chiudiLettore(); break;
    case 'quiz':
      if (I.pressed('pausa')) lasciaEnigma();
      else if (I.pressed('canti')) dalQuizAiCanti();
      else if (Q) for (const a of ['left', 'right', 'up', 'down', 'azione', 'spada']) if (I.pressed(a)) Q.E.tasto(a);
      break;
    case 'carta': if ((I.pressed('azione') || I.pressed('spada')) && G.cartaVai) G.cartaVai(); break;
    case 'dialogo':
      if (inScelta()) { if (I.pressed('up')) muoviScelta(-1); else if (I.pressed('down')) muoviScelta(1); else if (I.pressed('azione') || I.pressed('spada')) boxAvanti(); }
      else if (I.pressed('azione') || I.pressed('spada') || I.pressed('down')) boxAvanti();
      break;
    case 'fine': if (I.pressed('azione') || I.pressed('spada')) $('#fmenu').click(); break;
  }
}

/* ---------- il giro principale ---------- */
let prima = performance.now(), acc = 0, tSalva = 0, tGlob = 0, neroFatto = false;
let rafId = 0;
function giro(now) {
  rafId = 0; rafId = requestAnimationFrame(giro);
  const dt = Math.min(0.1, Math.max(0, (now - prima) / 1000)); prima = now; tGlob += dt;
  aggiornaLettura(); aggiornaAmbiente(); aggiornaDialogo(dt); aggiornaEnigma(dt);
  if (G.inPartita && TEMPO.has(G.modo)) {
    G.tempo -= dt;
    if (G.tempo <= 0 && G.modo !== 'lucifero') { tempoScaduto(); return; }
  }
  gestisciTasti();
  let passi = 0;
  if (M && MONDO.has(G.modo)) {
    acc += dt;
    // durante il fermo-immagine il mondo non avanza: i tasti premuti restano in coda
    let n = 0;
    while (acc >= STEP && n < 24) { if (M.passo(STEP) !== false) passi++; acc -= STEP; n++; }
    if (n >= 24) acc = 0;
  }
  if (G.modo === 'morte' && M && G.risurrezione) aggiornaRisurrezione();
  if (G.modo === 'risorgeL') $('#mfill').style.width = (progresso() * 100).toFixed(1) + '%';
  // disegno
  if (['avvio', 'intro', 'menu'].includes(G.modo) || (G.modo === 'fine' && !M)) { intro.disegna(dt, G.modo === 'intro' ? progresso() : G.modo === 'avvio' ? 0 : 1); neroFatto = false; }
  else if (M && VISIBILE.has(G.modo)) {
    R.ultimoDt = dt; R.segui(M.P, dt); R.disegna(M, M.tempo, {});
    hud.aggiorna(M.P, G, M);
    if (G.modo === 'gioco') suggerimenti();
    neroFatto = false;
  } else if (!neroFatto) { const c = $('#gioco').getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#000'; c.fillRect(0, 0, c.canvas.width, c.canvas.height); neroFatto = true; }
  if (G.modo === 'mappa' && M) disegnaMappa2d($('#m2d'), M, tGlob);
  if (G.inPartita && M && (tSalva += dt) > 3) { tSalva = 0; salva(); }
  if (passi > 0 || !MONDO.has(G.modo)) input.fineFrame();
}
function testoLapide(l) {
  const n = (M.personaggi || []).find(p => p.lapide === l && (p.d.custode || p.d.apre));
  if (n) return `Parla con ${n.d.chi}`;
  if (l.speciale) return { chiave: M.presi.has('K' + l.id) ? 'Apri con la chiave' : 'Esamina la serratura', coppia: 'Premi la mano di pietra', guardiani: l.speciale.spezzato ? 'Apri la lapide' : 'Esamina il sigillo' }[l.speciale.tipo];
  return l.enigma ? 'Riprendi l’enigma' : 'Esamina la lapide';
}
function suggerimenti() {
  const P = M.P;
  const c = !P.morto && !P.spada && P.aTerra ? M.cosaVicina() : null;
  const k = `<kbd>${tocco() ? 'AZIONE' : input.nomeTasto(input.tasti.azione)}</kbd>`;
  hud.prompt(!c ? '' : `${k} ${c.tipo === 'lapide' ? testoLapide(c.l) : c.tipo === 'pozione' ? 'Prendi la pozione' : c.tipo === 'chiave' ? 'Prendi la chiave' : 'Raccogli: ' + c.o.def.nome}`);
  // le pedane: chi ci sta sopra può lasciarci Virgilio (tasto G)
  const kg = `<kbd>${tocco() ? 'VIRGILIO' : input.nomeTasto(input.tasti.guida)}</kbd>`;
  const ped = !c && M.guida && !P.morto && P.aTerra && (M.pedane || []).find(q => Math.abs(q.x - P.x) < 0.6 && Math.abs(q.y - P.y) < 0.3);
  if (ped && !(ped.grata && ped.grata.bloccata)) hud.prompt(M.guida.aspetta ? `${kg} Virgilio, seguimi` : `${kg} Virgilio, aspetta su questa pedana`);
  else if (!c && M.guida && M.guida.aspetta && Math.abs(M.guida.x - P.x) > 10) hud.prompt(`${kg} Richiama Virgilio`);
  if (ped && !G.visti.has('pedana') && M.guida && !dialogoInCorso()) {
    G.visti.add('pedana');
    dici(ped.lapide ? 'Un pulsante, e una mano sulla lapide: vanno premuti insieme. Lasciami qui sopra.' : ped.grata && ped.grata.doppia ? 'Due pietre, un sigillo: vanno premute insieme. Io ne tengo una, se me lo chiedi.' : 'Questa pietra alza la grata, ma ricade presto. Corri, o lasciami qui a tenerla.', 5);
  }
  const z = M.zona;
  (z.messaggi || []).forEach((m, i) => {
    const id = z.id + ':' + i;
    if (!G.visti.has(id) && P.x >= m.x && !P.morto && performance.now() > (G.msgDa || 0)) {
      G.visti.add(id);
      // Virgilio parla nella box: prima il verso, poi la spiegazione
      const chi = m.chi || 'Virgilio', righe = [];
      if (m.verso) righe.push({ chi, testo: m.verso, verso: true });
      if (m.testo) righe.push({ chi, testo: m.testo });
      if (righe.length) parla(righe);
    }
  });
  // consigli che dipendono dalla situazione, una volta per zona
  const una = (k, f) => { const id = z.id + ':c:' + k; if (!G.visti.has(id) && f()) { G.visti.add(id); return true; } return false; };
  if (M.guida && performance.now() > (G.msgDa || 0) && !dialogoInCorso()) {
    if (una('pozione', () => P.energia < 35 && M.pozioni > 0)) dici('Sei ferito: bevi una pozione magica con [pozione].', 5);
    else if (una('cercaPozione', () => P.energia < 35 && !M.pozioni && M.oggetti.some(o => o.tipo === 'pozione'))) dici('Sei stremato e senza pozioni: ce n’è una qui vicino, cercala.', 5);
    else if (una('lapide', () => c && c.tipo === 'lapide')) dici('Se la risposta ti sfugge, chiedimi un consiglio.', 5);
  }
}
/* ---------- i dialoghi: Virgilio (e gli altri) parlano nella box in basso ---------- */
function dici(testo, durata) { return boxDici('Virgilio', testo, durata ? { durata } : {}); }
/* una conversazione che ferma il gioco: si va avanti con BARRA / INVIO o toccando la box */
/* le lapidi speciali (engine/speciali.js): serratura, due mani, sigillo di sangue */
const NOMI_SPECIALI = { chiave: 'Serratura', coppia: 'Due mani', guardiani: 'Sigillo di sangue' };
function apriSpeciale(l) {
  const r = provaSpeciale(M, l); if (!r) return false;
  M.P.vx = 0;
  if (r.ok) {
    G.punti += 150; const p = schermo(l.x, l.y - 2.4); hud.volante('+150', p.x, p.y, 'p');
    parla([{ chi: 'Lapide', testo: r.msg, durata: 1.6 }]);
    if (l.speciale.tipo === 'coppia' && M.guida && M.guida.aspetta) M.guida.comanda();   // fatto: Virgilio lascia il pulsante e torna a seguire
    risolviLapide(l);
  } else {
    conversa([{ chi: 'Lapide', testo: r.msg, sotto: NOMI_SPECIALI[l.speciale.tipo].toUpperCase() }]);
    if (l.speciale.tipo === 'coppia' && M.guida && !G.visti.has('coppia')) { G.visti.add('coppia'); setTimeout(() => { if (G.modo === 'gioco') dici('Io terrò il pulsante: portami lì e dimmi di aspettare.', 4.5); }, 400); }
  }
  return true;
}
/* parlare con un personaggio: se custodisce una lapide, la conversazione la apre */
async function parlaCon(n) {
  if (n.inCorso || G.modo !== 'gioco') return;
  n.inCorso = true; n.parlato = true;
  G.msgDa = performance.now() + 9000;              // Virgilio non interrompe
  const W = M, ok = await conversa(n.d.righe);
  n.inCorso = false;
  // interrotta (cambio di zona, morte, nuova partita): niente premio, si potrà riparlare
  if (!ok || M !== W || !G.inPartita) { if (M === W) n.parlato = false; return; }
  const sbagli = esitoDialogo().sbagli, custode = !!n.d.custode && n.lapide && !n.lapide.risolta;
  const premio = custode ? 200 : 50;                 // gli sbagli hanno già tolto i loro punti, uno per uno
  G.punti += premio;
  if (custode) { const p = schermo(n.x, n.y - 2.8); hud.volante(sbagli ? `+${premio}` : `Parole giuste! +${premio}`, p.x, p.y, 'p'); }
  salva();
  if ((custode || n.d.apre) && n.lapide && !n.lapide.risolta) risolviLapide(n.lapide);
}
/* una risposta sbagliata non fa male: toglie punti (la domanda torna riformulata, vedi dialogo.js) */
const PENA_RISPOSTA = 50;
function penaRisposta() {
  if (!M) return;
  const tolti = Math.min(PENA_RISPOSTA, G.punti); G.punti -= tolti;
  sfx('sbagliato');
  const p = schermo(M.P.x, M.P.y - 2.4); hud.volante(`Risposta sbagliata −${PENA_RISPOSTA} punti`, p.x, p.y, 'm');
}
async function conversa(righe) {
  if (G.modo !== 'gioco') return parla(righe);
  cambiaModo('dialogo');
  const ok = await parla(righe, { blocca: true, punisci: penaRisposta });
  if (G.modo === 'dialogo') cambiaModo('gioco');
  return ok;
}
requestAnimationFrame(giro);

/* per le prove dalla console: ?debug */
if (DEBUG) window.__dante = { G, STORIA, get M() { return M; }, R, avviaLucifero, finale, caricaZona, iniziaPartita, tempoScaduto, apriQuiz, dici, conversa };
/* ?debug&auto: entra subito e riprende (o comincia) il cammino, per le prove automatiche */
if (DEBUG && params.has('auto')) setTimeout(() => { entra(); iniziaPartita(store.get(chiave())); }, 100);
