/* ============================================================
   audio.js — effetti sintetizzati (nessun file), ambiente per zona
   e la VOCE dei versi: clip registrate quando ci sono, altrimenti
   sintesi vocale italiana del browser (segnaposto), altrimenti muta a tempo.
   ============================================================ */
import { store, clamp, rnd } from './util.js';

export const vol = { master: 0.9, effetti: 0.8, voce: 1, ambiente: 0.55, sintetica: true, ...store.get('volumi', {}) };
export const salvaVolumi = () => store.set('volumi', vol);

let ctx = null, out = null, busFx = null, busAmb = null, noiseBuf = null;
export function audioCtx() { return ctx; }
export function sbloccaAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    out = ctx.createGain(); out.gain.value = vol.master; out.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.connect(out);
    busFx = ctx.createGain(); busFx.gain.value = vol.effetti; busFx.connect(comp);
    busAmb = ctx.createGain(); busAmb.gain.value = vol.ambiente; busAmb.connect(comp);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
}
export function applicaVolumi() {
  if (!ctx) return; out.gain.value = vol.master; busFx.gain.value = vol.effetti; busAmb.gain.value = vol.ambiente;
  voce.applicaVolume();
}

/* ---------- mattoncini ---------- */
function env(g, t, a, d, peak = 1, sus = 0) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(Math.max(sus, 0.0001), t + a + d); }
function tono(f, dur, { tipo = 'sine', vol = 0.3, a = 0.005, f2 = null, dest = busFx, dt = 0 } = {}) {
  if (!ctx) return; const t = ctx.currentTime + dt;
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  env(g, t, a, dur, vol); o.connect(g); g.connect(dest); o.start(t); o.stop(t + a + dur + 0.05);
}
function rumore(dur, { vol = 0.3, f = 1200, q = 1, tipo = 'bandpass', f2 = null, a = 0.005, dest = busFx, dt = 0 } = {}) {
  if (!ctx) return; const t = ctx.currentTime + dt;
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.playbackRate.value = 0.8 + Math.random() * 0.4;
  const fl = ctx.createBiquadFilter(); fl.type = tipo; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = ctx.createGain(); env(g, t, a, dur, vol);
  s.connect(fl); fl.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + a + dur + 0.05);
}

/* ---------- effetti ---------- */
const SFX = {
  passo: () => rumore(0.07, { vol: 0.09, f: 380 + rnd(140), q: 1.4 }),
  salto: () => { rumore(0.12, { vol: 0.12, f: 700, f2: 1400, q: 0.8 }); },
  atterra: () => { rumore(0.12, { vol: 0.22, f: 260, q: 1 }); tono(70, 0.1, { vol: 0.2, tipo: 'sine', f2: 45 }); },
  atterraPesante: () => { rumore(0.25, { vol: 0.4, f: 200, q: 0.8 }); tono(60, 0.25, { vol: 0.4, f2: 30 }); },
  aggrappa: () => { rumore(0.06, { vol: 0.18, f: 1800, q: 2 }); tono(220, 0.05, { vol: 0.05, tipo: 'triangle' }); },
  sale: () => { rumore(0.3, { vol: 0.12, f: 500, f2: 900, q: 1 }); },
  spada: () => { rumore(0.25, { vol: 0.16, f: 5200, f2: 2600, q: 6 }); tono(1900, 0.2, { vol: 0.05, tipo: 'triangle', f2: 2400 }); },
  rinfodera: () => { rumore(0.2, { vol: 0.12, f: 3000, f2: 1600, q: 4 }); },
  fendente: () => { rumore(0.18, { vol: 0.22, f: 900, f2: 3200, q: 1.2, a: 0.02 }); },
  colpo: () => { rumore(0.12, { vol: 0.35, f: 600, q: 0.9 }); tono(110, 0.15, { vol: 0.3, tipo: 'square', f2: 55 }); },
  // parata perfetta: un rintocco limpido e lungo, con un fruscio che si chiude
  perfetta: () => { tono(2093, 0.9, { vol: 0.2, tipo: 'sine' }); tono(3136, 0.7, { vol: 0.1, tipo: 'sine', dt: 0.01 }); tono(1046, 0.5, { vol: 0.14, tipo: 'triangle', f2: 1040 }); rumore(0.12, { vol: 0.35, f: 5000, q: 1.5 }); rumore(0.5, { vol: 0.12, f: 1200, f2: 300, a: 0.05 }); },
  pogo: () => { tono(520, 0.16, { vol: 0.16, tipo: 'triangle', f2: 900 }); rumore(0.06, { vol: 0.2, f: 2600, q: 2 }); },
  parata: () => { tono(1600, 0.35, { vol: 0.18, tipo: 'triangle', f2: 1500 }); tono(2380, 0.3, { vol: 0.1, tipo: 'sine' }); rumore(0.08, { vol: 0.3, f: 4000, q: 2 }); },
  ferito: () => { tono(180, 0.22, { vol: 0.25, tipo: 'sawtooth', f2: 90 }); rumore(0.1, { vol: 0.25, f: 500 }); },
  morte: () => { tono(140, 1.4, { vol: 0.3, tipo: 'sawtooth', f2: 40 }); rumore(0.9, { vol: 0.2, f: 300, f2: 80 }); },
  raccogli: () => { [784, 988, 1319].forEach((f, i) => tono(f, 0.25, { vol: 0.12, tipo: 'triangle', dt: i * 0.07 })); },
  manufatto: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, 0.5, { vol: 0.1, tipo: 'triangle', dt: i * 0.09 })); },
  bevi: () => { for (let i = 0; i < 4; i++) rumore(0.08, { vol: 0.14, f: 600 + i * 90, q: 5, dt: i * 0.13 }); },
  crollo: () => { rumore(0.5, { vol: 0.35, f: 300, f2: 90, q: 0.7 }); },
  scricchiola: () => { rumore(0.3, { vol: 0.12, f: 1400, q: 3 }); },
  lama: () => { rumore(0.2, { vol: 0.2, f: 2200, f2: 600, q: 2 }); tono(300, 0.1, { vol: 0.08, tipo: 'square', f2: 120 }); },
  spuntoni: () => { rumore(0.12, { vol: 0.2, f: 2600, q: 3 }); tono(900, 0.06, { vol: 0.06, tipo: 'square' }); },
  fiamma: () => { rumore(0.6, { vol: 0.18, f: 500, f2: 1600, q: 0.6 }); },
  porta: () => { rumore(2.2, { vol: 0.35, f: 120, f2: 60, q: 0.6, a: 0.3 }); tono(48, 2.0, { vol: 0.25, tipo: 'sawtooth', a: 0.4 }); },
  giusto: () => { [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.9, { vol: 0.12, tipo: 'sine', dt: i * 0.12 })); },
  sbagliato: () => { tono(220, 0.8, { vol: 0.25, tipo: 'sawtooth', f2: 110 }); tono(233, 0.8, { vol: 0.2, tipo: 'sawtooth', f2: 116 }); },
  vespa: () => { tono(180 + rnd(60), 0.3, { vol: 0.04, tipo: 'sawtooth', f2: 240 }); },
  demone: () => { rumore(0.5, { vol: 0.2, f: 220, q: 2, f2: 140 }); tono(70, 0.5, { vol: 0.15, tipo: 'sawtooth', f2: 50 }); },
  tic: () => tono(1200, 0.05, { vol: 0.08, tipo: 'square' }),
  click: () => tono(900, 0.04, { vol: 0.06, tipo: 'triangle' }),
  pagina: () => rumore(0.25, { vol: 0.1, f: 3000, q: 0.6, f2: 1500 }),
  checkpoint: () => { [392, 523, 659].forEach((f, i) => tono(f, 1.2, { vol: 0.08, tipo: 'sine', dt: i * 0.15 })); rumore(0.8, { vol: 0.1, f: 700, f2: 1800 }); },
  risorgi: () => { [262, 330, 392, 523].forEach((f, i) => tono(f, 2.4, { vol: 0.07, tipo: 'sine', a: 0.5, dt: i * 0.4 })); },
  ruggito: () => { rumore(1.4, { vol: 0.45, f: 180, f2: 90, q: 1.5, a: 0.08 }); tono(55, 1.3, { vol: 0.35, tipo: 'sawtooth', f2: 38, a: 0.06 }); tono(82, 1.1, { vol: 0.18, tipo: 'sawtooth', f2: 60, a: 0.1 }); },
  affondo: () => { rumore(0.45, { vol: 0.3, f: 400, f2: 1600, q: 0.8, a: 0.03 }); tono(90, 0.4, { vol: 0.2, tipo: 'sawtooth', f2: 60 }); },
  onda: () => { rumore(0.9, { vol: 0.35, f: 240, f2: 600, q: 0.6 }); tono(45, 0.8, { vol: 0.3, f2: 30 }); },
  globo: () => { rumore(0.35, { vol: 0.18, f: 800, f2: 300, q: 1.2 }); },
  vittoria: () => { [196, 247, 294, 392, 494].forEach((f, i) => tono(f, 2.2, { vol: 0.09, tipo: 'triangle', a: 0.05, dt: i * 0.12 })); },
  tuono: () => { rumore(2.5, { vol: 0.5, f: 160, f2: 40, q: 0.5, a: 0.02 }); tono(38, 2, { vol: 0.35, f2: 25 }); }
};
/* una nota per gli enigmi (campane, scatti, sigilli) */
export function nota(f, dur = 0.6, tipo = 'campana') {
  if (!ctx) return;
  try {
    if (tipo === 'campana') { tono(f, dur, { vol: 0.16, tipo: 'sine' }); tono(f * 2.76, dur * 0.5, { vol: 0.05, tipo: 'sine' }); tono(f * 5.4, dur * 0.25, { vol: 0.025, tipo: 'sine' }); }
    else if (tipo === 'scatto') { tono(f, 0.06, { vol: 0.09, tipo: 'square', f2: f * 0.6 }); }
    else if (tipo === 'fuoco') { tono(f, dur, { vol: 0.08, tipo: 'sawtooth', f2: f * 1.5 }); }
    else tono(f, dur, { vol: 0.1, tipo });
  } catch (e) { }
}
/* la «voce» delle box dei dialoghi: una sillaba sintetica, niente parole */
export function blip(f) { if (!ctx) return; try { tono(f, 0.055, { vol: 0.045, tipo: 'triangle', f2: f * 0.92 }); tono(f * 2, 0.03, { vol: 0.012, tipo: 'sine' }); } catch (e) { } }
export function sfx(n) { if (!ctx) return; const f = SFX[n]; if (f) try { f(); } catch (e) { } }

/* ---------- ambiente: drone + vento + (a scelta) sospiri ---------- */
let amb = null;
export function ambiente(cfg) {
  if (!ctx) return;
  if (amb) { const old = amb; old.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.6); setTimeout(() => old.nodes.forEach(n => { try { n.stop(); } catch (e) { } }), 3000); amb = null; }
  if (!cfg) return;
  const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(busAmb); g.gain.setTargetAtTime(1, ctx.currentTime, 1.5);
  const nodes = [];
  // drone: due seghe dissonanti molto filtrate
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = cfg.filtro || 260; lp.connect(g);
  for (const [f, v] of [[cfg.nota || 55, 0.06], [(cfg.nota || 55) * 1.498, 0.03], [(cfg.nota || 55) * 0.5, 0.05]]) {
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = rnd(-8, 8);
    const gg = ctx.createGain(); gg.gain.value = v; o.connect(gg); gg.connect(lp); o.start(); nodes.push(o);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05 + rnd(0.1); const lg = ctx.createGain(); lg.gain.value = 6; lfo.connect(lg); lg.connect(o.detune); lfo.start(); nodes.push(lfo);
  }
  // vento
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = cfg.vento || 400; bp.Q.value = 0.7;
  const wg = ctx.createGain(); wg.gain.value = cfg.ventoVol ?? 0.12; s.connect(bp); bp.connect(wg); wg.connect(g); s.start(); nodes.push(s);
  const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08; const lg = ctx.createGain(); lg.gain.value = (cfg.vento || 400) * 0.5; lfo.connect(lg); lg.connect(bp.frequency); lfo.start(); nodes.push(lfo);
  amb = { g, nodes, cfg, prossimo: ctx.currentTime + 3 };
}
export function aggiornaAmbiente() {
  if (!ctx || !amb || !amb.cfg.sospiri) return;
  if (ctx.currentTime < amb.prossimo) return;
  amb.prossimo = ctx.currentTime + rnd(2.5, 6);
  // sospiro: rumore formante che sale e scende
  const t = ctx.currentTime, d = rnd(1.2, 2.2);
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 9; f.frequency.setValueAtTime(rnd(500, 800), t); f.frequency.linearRampToValueAtTime(rnd(300, 450), t + d);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(amb.cfg.sospiri, t + d * 0.35); g.gain.linearRampToValueAtTime(0.0001, t + d);
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  s.connect(f); if (pan) { pan.pan.value = rnd(-0.8, 0.8); f.connect(pan); pan.connect(g); } else f.connect(g);
  g.connect(amb.g); s.start(t, rnd(1)); s.stop(t + d + 0.1);
}

/* ============================================================
   VOCE dei versi
   Una terzina: { v:[3 versi], p:'parafrasi', a:{f,s,e}|null, l:[inizio di ogni verso, secondi assoluti nel file] }
   play(terzina, {da, onVerso, onFine}) — da = secondi già ascoltati della terzina (per riprendere)
   ============================================================ */
let vociIt = null;
function voceItaliana() {
  if (!('speechSynthesis' in window)) return null;
  if (vociIt === null || !vociIt.length) vociIt = speechSynthesis.getVoices().filter(v => /^it/i.test(v.lang));
  if (!vociIt.length) return null;
  // preferisci le voci "naturali"/online, poi Google, poi le altre
  const pref = [/diego.*(natural|online)/i, /(natural|online)/i, /google/i, /diego|giuseppe|benigno|calogero|isabella/i];
  for (const r of pref) { const v = vociIt.find(x => r.test(x.name)); if (v) return v; }
  return vociIt[0];
}
if ('speechSynthesis' in window) speechSynthesis.onvoiceschanged = () => { vociIt = null; };

const SENZA_VOCE = true;
export const voce = {
  cur: null,
  get attiva() { return !!this.cur; },
  applicaVolume() { if (this.cur && this.cur.el) this.cur.el.volume = clamp(vol.voce * vol.master, 0, 1); },
  stop() {
    const c = this.cur; this.cur = null; if (!c) return;
    if (c.el) { try { c.el.pause(); } catch (e) { } }
    if (c.tts) { try { speechSynthesis.cancel(); } catch (e) { } }
  },
  /* tempo trascorso dentro la terzina corrente */
  get t() { const c = this.cur; if (!c) return 0; if (c.el) return Math.max(0, c.el.currentTime - c.s); return (performance.now() - c.t0) / 1000; },
  durata(tz) { return tz.a && !SENZA_VOCE ? (tz.a.e - tz.a.s) : stimaDurata(tz); },
  play(tz, { da = 0, onVerso = null, onFine = null } = {}) {
    this.stop();
    const c = { tz, onVerso, onFine, verso: -1, fine: false };
    this.cur = c;
    // niente voce (registrata o sintetica): i versi si scrivono nella box dei dialoghi col loro tempo
    if (SENZA_VOCE) { avviaMuto(c, da); return c; }
    if (tz.a && tz.a.f) {
      const el = new Audio(tz.a.f); el.preload = 'auto'; c.el = el; c.s = tz.a.s || 0; c.e = tz.a.e;
      el.volume = clamp(vol.voce * vol.master, 0, 1);
      const parti = () => { try { el.currentTime = c.s + da; } catch (e) { } el.play().catch(() => { c.bloccato = true; c.el = null; avviaMuto(c, da); }); };
      if (el.readyState >= 1) parti(); else el.addEventListener('loadedmetadata', parti, { once: true });
      el.addEventListener('error', () => { if (this.cur === c && c.el) { c.el = null; avviaSintesi(c, da); } }, { once: true });
      c.t0 = performance.now() - da * 1000;
    } else avviaSintesi(c, da);
    return c;
  },
  /* da chiamare ogni fotogramma */
  update() {
    const c = this.cur; if (!c || c.fine) return;
    const t = this.t;
    if (c.el) {
      const l = c.tz.l || [];
      let v = 0; for (let i = 0; i < l.length; i++) if (c.el.currentTime >= l[i] - 0.1) v = i;
      if (v !== c.verso) { c.verso = v; c.onVerso && c.onVerso(v); }
      if (c.el.currentTime >= c.e - 0.02 || c.el.ended) this._fine(c);
    } else if (c.muto) {
      const d = c.durate; let acc = 0, v = 0; for (let i = 0; i < d.length; i++) { if (t >= acc) v = i; acc += d[i]; }
      if (v !== c.verso) { c.verso = v; c.onVerso && c.onVerso(v); }
      if (t >= c.totale) this._fine(c);
    }
  },
  _fine(c) { if (c.fine) return; c.fine = true; if (c.el) try { c.el.pause(); } catch (e) { } if (this.cur === c) this.cur = null; c.onFine && c.onFine(); }
};

function stimaDurata(tz) { return tz.v.reduce((s, x) => s + 0.9 + x.length * 0.075, 0) + 1.2; }

function avviaMuto(c, da) {
  c.muto = true; c.durate = c.tz.v.map(x => 0.9 + x.length * 0.075); c.durate[c.durate.length - 1] += 1.2;
  c.totale = c.durate.reduce((a, b) => a + b, 0); c.t0 = performance.now() - da * 1000;
}
function avviaSintesi(c, da) {
  avviaMuto(c, da);                  // il tempo e i versi seguono comunque l'orologio
  const v = vol.sintetica && vol.voce > 0 ? voceItaliana() : null;
  if (!v) return;
  c.tts = true;
  // riparti dal verso in cui ci si era fermati
  let acc = 0, primo = 0; for (let i = 0; i < c.durate.length; i++) { if (da >= acc + c.durate[i] * 0.7) primo = i + 1; acc += c.durate[i]; }
  try {
    speechSynthesis.cancel();
    for (let i = Math.min(primo, c.tz.v.length - 1); i < c.tz.v.length; i++) {
      const u = new SpeechSynthesisUtterance(c.tz.v[i].replace(/[«»]/g, ''));
      u.voice = v; u.lang = v.lang; u.rate = 0.86; u.pitch = 0.92; u.volume = clamp(vol.voce * vol.master, 0, 1);
      speechSynthesis.speak(u);
    }
  } catch (e) { }
}
