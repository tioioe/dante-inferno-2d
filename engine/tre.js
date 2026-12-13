/* ============================================================
   tre.js — le scene in 3D (three.js, caricato solo quando serve):
   - passaggi dopo una risposta giusta: porta, cancello, macigno, ponte
     (la storia può aggiungerne altri, es. la barca di Caronte)
   - teatro generico per le scene della storia (imbuto, Lucifero, finale)
   Tutto procedurale: geometrie e texture disegnate al volo.
   ============================================================ */
import { $, clamp, ease, rnd } from './util.js';

let THREE = null, caricamento = null;
export function caricaTre() {
  if (!caricamento) caricamento = import('three').then(m => { THREE = m; return m; }).catch(e => { console.warn('three.js non caricato', e); return null; });
  return caricamento;
}

/* ---------- texture disegnate ---------- */
function tela(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
function rumore(ctx, w, h, a, b, n = 4000) { for (let i = 0; i < n; i++) { ctx.fillStyle = Math.random() < 0.5 ? a : b; ctx.globalAlpha = Math.random() * 0.25; ctx.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 1 + Math.random() * 3); } ctx.globalAlpha = 1; }
export const TEX = {
  pietra: () => tela(256, 256, (c, w, h) => { c.fillStyle = '#4a3a32'; c.fillRect(0, 0, w, h); rumore(c, w, h, '#6a5648', '#221812', 9000); c.strokeStyle = 'rgba(0,0,0,.35)'; for (let i = 0; i < 9; i++) { c.beginPath(); let x = Math.random() * w, y = Math.random() * h; c.moveTo(x, y); for (let k = 0; k < 6; k++) { x += rnd(-30, 30); y += rnd(-30, 30); c.lineTo(x, y); } c.stroke(); } }),
  bronzo: (iscr) => tela(256, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#5a3a18'); g.addColorStop(0.5, '#a0702e'); g.addColorStop(1, '#4a2c10'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    rumore(c, w, h, '#d8a050', '#2a1808', 6000);
    c.strokeStyle = '#2a1608'; c.lineWidth = 8; c.strokeRect(14, 14, w - 28, h - 28);
    for (let i = 0; i < 4; i++) { c.strokeStyle = 'rgba(40,20,8,.9)'; c.lineWidth = 5; c.strokeRect(34, 40 + i * 112, w - 68, 92); c.strokeStyle = 'rgba(255,210,140,.25)'; c.lineWidth = 2; c.strokeRect(38, 44 + i * 112, w - 76, 84); }
    c.fillStyle = '#e8c070'; for (let y = 28; y < h; y += 40) for (const x of [24, w - 24]) { c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
    if (iscr) { c.fillStyle = 'rgba(30,10,4,.8)'; c.font = 'bold 22px Cinzel, serif'; c.textAlign = 'center'; iscr.forEach((r, i) => c.fillText(r, w / 2, 96 + i * 112)); }
  }),
  testo: (righe, colore = '#ff6a30', w = 1024, h = 256, font = 'Cinzel') => tela(w, h, (c) => { c.fillStyle = '#1a0e08'; c.fillRect(0, 0, w, h); c.textAlign = 'center'; c.fillStyle = colore; c.shadowColor = colore; c.shadowBlur = 12; righe.forEach((r, i) => { c.font = `${i === righe.length - 1 ? 700 : 600} ${i === righe.length - 1 ? 46 : 36}px ${font}, serif`; c.fillText(r, w / 2, 62 + i * 58); }); }),
  bagliore: () => tela(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,200,140,.5)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); })
};

/* ---------- teatro: un renderer a schermo intero ---------- */
let R = null;
function renderer() {
  if (R) return R;
  const cv = $('#c3d');
  R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: 'high-performance' });
  R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
  R.outputColorSpace = THREE.SRGBColorSpace;
  const fit = () => { R.setSize(innerWidth, innerHeight, false); };
  fit(); addEventListener('resize', fit);
  return R;
}
/* recita una scena: costruttore(THREE, { scena, camera, renderer }) → { update(t, dt), durata, fine? }
   restituisce una promessa risolta a fine scena (o quando la scena chiama ctx.fine()) */
export async function teatro(costruttore, opz = {}) {
  const T = await caricaTre(); if (!T) return false;
  const r = renderer(); const cv = $('#c3d');
  const scena = new T.Scene(); const camera = new T.PerspectiveCamera(50, innerWidth / innerHeight, 0.05, 300);
  const fitCam = () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); }; addEventListener('resize', fitCam);
  let finito = false, risolvi;
  const ctx = { scena, camera, renderer: r, THREE: T, fine: () => { finito = true; }, cv };
  const prog = costruttore(T, ctx);
  cv.classList.add('on'); cv.style.pointerEvents = opz.interattiva ? 'auto' : 'none';
  cv.style.opacity = 0; cv.style.transition = 'opacity .5s'; requestAnimationFrame(() => cv.style.opacity = 1);
  const t0 = performance.now(); let prima = t0;
  await new Promise(res => {
    risolvi = res;
    const giro = now => {
      const t = (now - t0) / 1000, dt = Math.min(0.05, (now - prima) / 1000); prima = now;
      try { prog.update(t, dt); } catch (e) { console.error(e); finito = true; }
      r.render(scena, camera);
      if (finito || (prog.durata && t >= prog.durata)) return res();
      requestAnimationFrame(giro);
    };
    requestAnimationFrame(giro);
  });
  cv.style.opacity = 0; await new Promise(r2 => setTimeout(r2, opz.dissolvi ?? 450));
  cv.classList.remove('on'); cv.style.pointerEvents = 'none';
  removeEventListener('resize', fitCam);
  prog.pulisci && prog.pulisci();
  scena.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { const m = Array.isArray(o.material) ? o.material : [o.material]; m.forEach(x => { if (x.map) x.map.dispose(); x.dispose(); }); } });
  return true;
}

/* ---------- elementi comuni delle scene di passaggio ---------- */
function ambiente(T, scena, colore = 0xff6a30) {
  scena.background = new T.Color(0x070303); scena.fog = new T.FogExp2(0x0a0404, 0.07);
  scena.add(new T.HemisphereLight(0x806050, 0x100404, 0.6));
  const key = new T.DirectionalLight(0xffd0a0, 1.2); key.position.set(-4, 6, 6); scena.add(key);
  const fuoco = new T.PointLight(colore, 0, 30, 1.6); fuoco.position.set(0, 2.2, -2.5); scena.add(fuoco);
  // pavimento e pareti di caverna
  const tp = TEX.pietra(); tp.wrapS = tp.wrapT = T.RepeatWrapping; tp.repeat.set(6, 6);
  const mp = new T.MeshStandardMaterial({ map: tp, roughness: 0.95, color: 0x8a7060 });
  const pav = new T.Mesh(new T.PlaneGeometry(60, 60), mp); pav.rotation.x = -Math.PI / 2; scena.add(pav);
  const tw = TEX.pietra(); tw.wrapS = tw.wrapT = T.RepeatWrapping; tw.repeat.set(8, 3);
  const muro = new T.Mesh(new T.PlaneGeometry(40, 16), new T.MeshStandardMaterial({ map: tw, roughness: 1, color: 0x6a5048 })); muro.position.set(0, 8, -3.2); scena.add(muro);
  // braci che salgono
  const N = 260, g = new T.BufferGeometry(), p = new Float32Array(N * 3), v = [];
  for (let i = 0; i < N; i++) { p[i * 3] = rnd(-8, 8); p[i * 3 + 1] = rnd(0, 7); p[i * 3 + 2] = rnd(-3, 6); v.push(rnd(0.3, 1)); }
  g.setAttribute('position', new T.BufferAttribute(p, 3));
  const braci = new T.Points(g, new T.PointsMaterial({ color: 0xff9040, size: 0.07, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false }));
  scena.add(braci);
  const aggiorna = (dt, forza = 1) => { const a = g.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3 + 1] += v[i] * dt * forza; a[i * 3] += Math.sin(a[i * 3 + 1] * 2 + i) * dt * 0.2; if (a[i * 3 + 1] > 8) a[i * 3 + 1] = 0; } g.attributes.position.needsUpdate = true; };
  return { fuoco, aggiorna, muro, mp };
}
function arco(T, scena, mp, larg = 3.6, alto = 4.4) {
  const g = new T.Group();
  const pil = (x) => { const m = new T.Mesh(new T.BoxGeometry(0.9, alto, 1.1), mp); m.position.set(x, alto / 2, -2.6); g.add(m); };
  pil(-larg / 2 - 0.45); pil(larg / 2 + 0.45);
  const arcG = new T.Mesh(new T.TorusGeometry(larg / 2 + 0.45, 0.45, 10, 24, Math.PI), mp); arcG.position.set(0, alto, -2.6); g.add(arcG);
  const sopra = new T.Mesh(new T.BoxGeometry(larg + 3, 1.6, 1.2), mp); sopra.position.set(0, alto + larg / 2 + 1, -2.6); g.add(sopra);
  scena.add(g); return g;
}
function camScuote(camera, base, k, t) { camera.position.x = base.x + Math.sin(t * 47) * k * 0.05; camera.position.y = base.y + Math.sin(t * 61) * k * 0.04; }

/* ---------- i passaggi ---------- */
export const PASSAGGI = {
  porta(T, { scena, camera }, opz = {}) {
    const A = ambiente(T, scena, 0xff5020);
    arco(T, scena, A.mp);
    const tb = TEX.bronzo(opz.iscrizione);
    const mb = new T.MeshStandardMaterial({ map: tb, metalness: 0.75, roughness: 0.38, color: 0xffffff });
    const batt = []; for (const s of [-1, 1]) { const perno = new T.Group(); perno.position.set(s * 1.8, 0, -2.45); const b = new T.Mesh(new T.BoxGeometry(1.8, 4.3, 0.22), mb); b.position.set(-s * 0.9, 2.15, 0); perno.add(b); scena.add(perno); batt.push([perno, s]); }
    const dietro = new T.Mesh(new T.PlaneGeometry(3.6, 4.4), new T.MeshBasicMaterial({ color: 0xff6020 })); dietro.position.set(0, 2.2, -2.9); scena.add(dietro);
    const sp = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xff8040, transparent: true, blending: T.AdditiveBlending, depthWrite: false, opacity: 0 })); sp.scale.set(9, 9, 1); sp.position.set(0, 2.2, -2.6); scena.add(sp);
    const base = new T.Vector3(0, 1.7, 8.5); camera.position.copy(base); camera.lookAt(0, 2.1, -2.5);
    return {
      durata: 4.2,
      update(t, dt) {
        const k = clamp((t - 0.7) / 2.2, 0, 1), e = ease.io(k);
        for (const [p, s] of batt) p.rotation.y = s * e * 1.7;
        A.fuoco.intensity = 6 + e * 60; sp.material.opacity = e * 0.9;
        base.z = 8.5 - ease.io(clamp(t / 4.2, 0, 1)) * 5.5; base.y = 1.7 + Math.sin(t * 0.8) * 0.05;
        camera.position.z = base.z; camScuote(camera, base, k > 0 && k < 1 ? 1 : 0, t); camera.lookAt(0, 2.1, -2.5);
        A.aggiorna(dt, 1 + e * 2);
      }
    };
  },
  cancello(T, { scena, camera }) {
    const A = ambiente(T, scena, 0xffd090);
    arco(T, scena, A.mp);
    const ferro = new T.MeshStandardMaterial({ color: 0x3a3a44, metalness: 0.9, roughness: 0.45 });
    const grata = new T.Group();
    for (let i = 0; i < 9; i++) { const b = new T.Mesh(new T.CylinderGeometry(0.06, 0.06, 4.6, 8), ferro); b.position.set(-1.6 + i * 0.4, 2.3, 0); grata.add(b); const p = new T.Mesh(new T.ConeGeometry(0.1, 0.3, 8), ferro); p.position.set(-1.6 + i * 0.4, -0.05, 0); p.rotation.x = Math.PI; grata.add(p); }
    for (let j = 0; j < 5; j++) { const b = new T.Mesh(new T.BoxGeometry(3.5, 0.1, 0.1), ferro); b.position.set(0, 0.5 + j * 0.95, 0); grata.add(b); }
    grata.position.set(0, 0, -2.45); scena.add(grata);
    const prato = new T.Mesh(new T.PlaneGeometry(3.6, 4.4), new T.MeshBasicMaterial({ color: 0xffe6b0 })); prato.position.set(0, 2.2, -2.95); scena.add(prato);
    const base = new T.Vector3(0, 1.6, 8); camera.position.copy(base); camera.lookAt(0, 2.2, -2.5);
    return {
      durata: 3.8,
      update(t, dt) { const k = clamp((t - 0.6) / 2.3, 0, 1), e = ease.io(k); grata.position.y = e * 4.6; A.fuoco.color.setHex(0xffe0a0); A.fuoco.intensity = 5 + e * 45; base.z = 8 - ease.io(clamp(t / 3.8, 0, 1)) * 4.6; camera.position.z = base.z; camScuote(camera, base, k > 0 && k < 1 ? 0.6 : 0, t); camera.lookAt(0, 2.2, -2.5); A.aggiorna(dt); }
    };
  },
  masso(T, { scena, camera }) {
    const A = ambiente(T, scena, 0xff7030);
    arco(T, scena, A.mp, 3.2, 3.8);
    const geo = new T.IcosahedronGeometry(1.9, 3); const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) { const v = new T.Vector3().fromBufferAttribute(pos, i); v.multiplyScalar(1 + (Math.sin(v.x * 3) * Math.cos(v.y * 4) * 0.08) + rnd(-0.03, 0.03)); pos.setXYZ(i, v.x, v.y, v.z); }
    geo.computeVertexNormals();
    const tm = TEX.pietra(); const mm = new T.MeshStandardMaterial({ map: tm, roughness: 1, color: 0xb09080, flatShading: true });
    const masso = new T.Mesh(geo, mm); masso.position.set(0, 1.9, -2.2); scena.add(masso);
    const pezzi = []; for (let i = 0; i < 26; i++) { const m = new T.Mesh(new T.DodecahedronGeometry(rnd(0.15, 0.45), 0), mm); m.visible = false; scena.add(m); pezzi.push({ m, v: new T.Vector3(rnd(-4, 4), rnd(2, 7), rnd(0, 5)), r: new T.Vector3(rnd(-5, 5), rnd(-5, 5), rnd(-5, 5)) }); }
    const luce = new T.Mesh(new T.PlaneGeometry(3.2, 3.8), new T.MeshBasicMaterial({ color: 0xff7030 })); luce.position.set(0, 1.9, -2.9); scena.add(luce);
    const base = new T.Vector3(0, 1.8, 8); camera.position.copy(base); camera.lookAt(0, 1.9, -2.2);
    let rotto = false;
    return {
      durata: 3.8,
      update(t, dt) {
        if (t < 1.3) { masso.rotation.z = Math.sin(t * 40) * 0.02 * t; masso.position.x = Math.sin(t * 30) * 0.03 * t; A.fuoco.intensity = 4 + t * 4; }
        else if (!rotto) { rotto = true; masso.visible = false; pezzi.forEach(p => { p.m.visible = true; p.m.position.set(rnd(-1.2, 1.2), rnd(0.6, 3.2), -2.2 + rnd(-0.5, 0.8)); }); }
        if (rotto) { for (const p of pezzi) { p.v.y -= 14 * dt; p.m.position.addScaledVector(p.v, dt); if (p.m.position.y < 0.2) { p.m.position.y = 0.2; p.v.multiplyScalar(0.4); p.v.y = Math.abs(p.v.y) * 0.3; } p.m.rotation.x += p.r.x * dt; p.m.rotation.y += p.r.y * dt; } A.fuoco.intensity = Math.min(60, A.fuoco.intensity + dt * 60); }
        base.z = 8 - ease.io(clamp(t / 3.8, 0, 1)) * 3.5; camera.position.z = base.z; camScuote(camera, base, t > 1.2 && t < 2 ? 2 : 0, t); camera.lookAt(0, 1.9, -2.2); A.aggiorna(dt, rotto ? 3 : 1);
      }
    };
  },
  ponte(T, { scena, camera }) {
    scena.background = new T.Color(0x060202); scena.fog = new T.FogExp2(0x0a0303, 0.06);
    scena.add(new T.HemisphereLight(0x806050, 0x100404, 0.5));
    const key = new T.DirectionalLight(0xffd0a0, 1); key.position.set(-3, 6, 5); scena.add(key);
    const abisso = new T.PointLight(0xff3010, 30, 25, 1.5); abisso.position.set(0, -6, 0); scena.add(abisso);
    const tp = TEX.pietra(); tp.wrapS = tp.wrapT = T.RepeatWrapping; tp.repeat.set(3, 3);
    const mp = new T.MeshStandardMaterial({ map: tp, roughness: 1, color: 0x8a7060 });
    for (const s of [-1, 1]) { const r = new T.Mesh(new T.BoxGeometry(8, 12, 6), mp); r.position.set(s * 7, -6, 0); scena.add(r); }
    // il ponte: perno sul bordo lontano
    const legno = tela(256, 64, (c, w, h) => { c.fillStyle = '#6a4424'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a180a'; c.lineWidth = 4; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } rumore(c, w, h, '#8a6040', '#2a1408', 2000); });
    const perno = new T.Group(); perno.position.set(3, 0, 0); scena.add(perno);
    const tav = new T.Mesh(new T.BoxGeometry(6, 0.25, 2.4), new T.MeshStandardMaterial({ map: legno, roughness: 0.9 })); tav.position.set(-3, 0, 0); perno.add(tav);
    perno.rotation.z = -Math.PI / 2 * 0.98;
    const catena = new T.MeshStandardMaterial({ color: 0x6a6a70, metalness: 0.9, roughness: 0.4 });
    const anelli = []; for (const z of [-1.1, 1.1]) for (let i = 0; i < 14; i++) { const a = new T.Mesh(new T.TorusGeometry(0.1, 0.03, 6, 10), catena); a.rotation.y = i % 2 ? Math.PI / 2 : 0; scena.add(a); anelli.push({ a, z, i }); }
    const sp = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xff4020, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); sp.scale.set(14, 14, 1); sp.position.set(0, -7, 0); scena.add(sp);
    const base = new T.Vector3(-5.5, 2.6, 7); camera.position.copy(base); camera.lookAt(0, -0.5, 0);
    const fine = new T.Vector3();
    return {
      durata: 4,
      update(t, dt) {
        const k = clamp((t - 0.5) / 2.6, 0, 1), e = k < 1 ? ease.in(k) : 1;
        perno.rotation.z = -Math.PI / 2 * 0.98 * (1 - e) + (k >= 1 ? Math.sin((t - 3.1) * 20) * 0.01 * Math.max(0, 1 - (t - 3.1) * 3) : 0);
        // catene dal muro alla punta del ponte
        fine.set(-6, 0, 0).applyAxisAngle(new T.Vector3(0, 0, 1), perno.rotation.z).add(perno.position);
        for (const c of anelli) { const u = c.i / 13; c.a.position.set(3.2 + (fine.x - 3.2) * u, 4 + (fine.y - 4) * u - Math.sin(u * Math.PI) * 0.4 * (1 - e * 0.5), c.z); }
        abisso.intensity = 30 + Math.sin(t * 3) * 6;
        camScuote(camera, base, k >= 1 && t < 3.4 ? 2 : 0, t); camera.position.z = 7 - t * 0.3; camera.lookAt(0, -0.5, 0);
      }
    };
  }
};
/* recita un passaggio; tipo = 'porta' | 'cancello' | 'masso' | 'ponte' | uno fornito dalla storia */
export async function passaggio(tipo, extra = {}, opz = {}) {
  const T = await caricaTre(); if (!T) return false;
  const fn = (extra && extra[tipo]) || PASSAGGI[tipo] || PASSAGGI.porta;
  return teatro((T2, ctx) => fn(T2, ctx, opz), opz);
}
export { THREE as _THREE, tela };
