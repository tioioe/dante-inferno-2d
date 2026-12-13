/* ============================================================
   util.js — piccole funzioni comuni a tutto il motore
   ============================================================ */
export const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sgn = v => v < 0 ? -1 : 1;
export const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];
export const ease = { io: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, out: t => 1 - (1 - t) * (1 - t), in: t => t * t, back: t => { const c = 1.7; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); } };
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* mescola (Fisher-Yates) e restituisce una copia */
export function mescola(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* rumore deterministico per le texture procedurali */
export function hash(x, y = 0, s = 0) { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; h = h ^ (h >>> 16); return (h >>> 0) / 4294967295; }
export function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* salvataggi in localStorage con prefisso */
// ?prova usa salvataggi separati, così le prove automatiche non toccano la partita vera
const PFX = typeof location !== 'undefined' && new URLSearchParams(location.search).has('prova') ? 'dante2d_prova_' : 'dante2d_';
export const store = {
  get(k, def = null) { try { const v = localStorage.getItem(PFX + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
  set(k, v) { try { localStorage.setItem(PFX + k, JSON.stringify(v)); } catch (e) { } },
  del(k) { try { localStorage.removeItem(PFX + k); } catch (e) { } }
};

/* mm:ss */
export function fmtTempo(s) { s = Math.max(0, Math.ceil(s)); const m = Math.floor(s / 60), r = s % 60; return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0'); }

export const isTouch = () => matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
export const params = new URLSearchParams(typeof location !== 'undefined' ? location.search : '');
export const DEBUG = params.has('debug');
