/* ============================================================
   scene3d.js — le scene 3D proprie dell'Inferno:
   - barca:    Caronte traghetta Dante sull'Acheronte (passaggio della 3ª lapide)
   - imbuto:   la mappa (tasto M): l'imbuto dei nove cerchi, Dante dove si trova
   - lucifero: le tre facce, le sei ali con le risposte (finale interattivo)
   - uscita:   giù per il corpo di Lucifero, il centro della Terra, le stelle
   - purgatorio: l'annuncio della prossima cantica
   ============================================================ */
import { teatro, TEX, tela, caricaTre } from '../../engine/tre.js';
import { clamp, ease, rnd, $ } from '../../engine/util.js';
import { sfx } from '../../engine/audio.js';

/* ---------- Caronte e la barca ---------- */
function caronte(T) {
  const g = new T.Group();
  const veste = new T.MeshStandardMaterial({ color: 0x2a2620, roughness: 1 });
  const pelle = new T.MeshStandardMaterial({ color: 0x9a8a78, roughness: 0.9 });
  const bianco = new T.MeshStandardMaterial({ color: 0xe8e4dc, roughness: 1 });
  const corpo = new T.Mesh(new T.ConeGeometry(0.55, 2.1, 10, 1, true), veste); corpo.position.y = 1.05; g.add(corpo);
  const testa = new T.Mesh(new T.SphereGeometry(0.2, 14, 10), pelle); testa.position.y = 2.25; g.add(testa);
  const barba = new T.Mesh(new T.ConeGeometry(0.17, 0.7, 8), bianco); barba.position.set(0.05, 1.92, 0.12); barba.rotation.x = Math.PI; g.add(barba);
  const capelli = new T.Mesh(new T.SphereGeometry(0.24, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6), bianco); capelli.position.y = 2.3; capelli.rotation.x = -0.4; g.add(capelli);
  const occhio = new T.MeshBasicMaterial({ color: 0xff3010 });
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(0.035, 8, 6), occhio); o.position.set(s * 0.07, 2.28, 0.18); g.add(o); }
  const luceOcchi = new T.PointLight(0xff3010, 2, 3); luceOcchi.position.set(0, 2.3, 0.4); g.add(luceOcchi);
  const remo = new T.Group(); const asta = new T.Mesh(new T.CylinderGeometry(0.04, 0.04, 3.6, 6), new T.MeshStandardMaterial({ color: 0x4a3020 })); asta.position.y = -0.6; remo.add(asta);
  const pala = new T.Mesh(new T.BoxGeometry(0.3, 0.7, 0.05), asta.material); pala.position.y = -2.3; remo.add(pala);
  remo.position.set(0.45, 1.6, 0.2); remo.rotation.z = 0.35; g.add(remo);
  g.userData.remo = remo;
  return g;
}
function barca(T) {
  const sh = new T.Shape(); sh.moveTo(-2.4, 0.5); sh.quadraticCurveTo(-2.2, -0.1, -1.4, -0.35); sh.lineTo(1.4, -0.35); sh.quadraticCurveTo(2.2, -0.1, 2.5, 0.6); sh.lineTo(2.2, 0.45); sh.lineTo(-2.1, 0.4); sh.closePath();
  const geo = new T.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 }); geo.translate(0, 0, -0.6);
  const legno = tela(256, 64, (c, w, h) => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, w, h); c.strokeStyle = '#120a06'; c.lineWidth = 3; for (let y = 8; y < h; y += 12) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } });
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ map: legno, roughness: 0.95 }));
  return m;
}
function acqua(T, colore = 0x0a1418) {
  const geo = new T.PlaneGeometry(120, 120, 80, 80); geo.rotateX(-Math.PI / 2);
  const m = new T.Mesh(geo, new T.MeshStandardMaterial({ color: colore, roughness: 0.25, metalness: 0.6, flatShading: true }));
  const base = geo.attributes.position.array.slice();
  m.userData.onde = t => { const a = geo.attributes.position.array; for (let i = 0; i < a.length; i += 3) a[i + 1] = Math.sin(base[i] * 0.35 + t * 1.1) * 0.12 + Math.cos(base[i + 2] * 0.45 + t * 0.8) * 0.1; geo.attributes.position.needsUpdate = true; geo.computeVertexNormals(); };
  return m;
}
export function scenaBarca(T, { scena, camera }) {
  // «Ed ecco verso noi venir per nave / un vecchio, bianco per antico pelo»
  scena.background = new T.Color(0x0b1218); scena.fog = new T.FogExp2(0x101a22, 0.035);
  scena.add(new T.HemisphereLight(0x6a8090, 0x0a0806, 1.0));
  const luna = new T.DirectionalLight(0x9ab0c0, 0.9); luna.position.set(-6, 9, -12); scena.add(luna);
  // il bagliore rosso dell'altra riva, dove comincia l'Inferno
  const rosso = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xff3010, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
  rosso.scale.set(90, 26, 1); rosso.position.set(6, 3, -70); scena.add(rosso);
  // l'altra riva: profilo di monti scuri
  const sh = new T.Shape(); sh.moveTo(-90, 0); for (let x = -90; x <= 90; x += 6) sh.lineTo(x, 4 + Math.sin(x * 0.13) * 2.5 + Math.sin(x * 0.41) * 1.2 + (Math.abs(x - 6) < 12 ? -2 : 0)); sh.lineTo(90, 0); sh.closePath();
  const monti = new T.Mesh(new T.ShapeGeometry(sh), new T.MeshBasicMaterial({ color: 0x06080a, fog: false })); monti.position.set(0, -0.2, -62); scena.add(monti);
  const fiume = acqua(T, 0x1c3040); scena.add(fiume);
  // la riva di qua, dove aspettano le anime
  const riva = new T.Mesh(new T.BoxGeometry(60, 1, 8), new T.MeshStandardMaterial({ map: TEX.pietra(), roughness: 1, color: 0x6a5a50 })); riva.position.set(0, -0.35, 9.5); scena.add(riva);
  const anima = new T.MeshBasicMaterial({ color: 0x9ab0d0, transparent: true, opacity: 0.16, depthWrite: false });
  const anime = [];
  for (let i = 0; i < 46; i++) {
    const s = Math.random() < 0.5 ? -1 : 1, x = s * rnd(2.8, 16), z = rnd(6.2, 12);
    const g = new T.Group(); const c = new T.Mesh(new T.CapsuleGeometry(0.16, 0.75, 4, 8), anima); c.position.y = 0.6; g.add(c);
    const t = new T.Mesh(new T.SphereGeometry(0.13, 10, 8), anima); t.position.y = 1.18; g.add(t);
    g.position.set(x, 0, z); g.rotation.z = rnd(-0.12, 0.12); scena.add(g); anime.push(g);
  }
  // la barca di traverso, con Caronte a poppa e la lanterna a prua
  const b = barca(T), C = caronte(T); C.position.set(-1.6, 0.3, 0); C.rotation.y = Math.PI / 2; b.add(C);
  const palo = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.6, 6), new T.MeshStandardMaterial({ color: 0x2a1a10 })); palo.position.set(2.1, 1.2, 0); b.add(palo);
  const fiamma = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xffa040, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); fiamma.scale.set(1.3, 1.3, 1); fiamma.position.set(2.1, 2.05, 0); b.add(fiamma);
  const lanterna = new T.PointLight(0xffa050, 14, 14, 1.4); lanterna.position.set(2.1, 2.05, 0.2); b.add(lanterna);
  const nave = new T.Group(); nave.add(b); nave.rotation.y = -0.35; scena.add(nave);
  const lampo = new T.PointLight(0xff2010, 0, 120, 1); lampo.position.set(4, 14, -20); scena.add(lampo);
  camera.position.set(0, 2.4, 11); camera.lookAt(0, 0.9, -8);
  let tuono = false;
  return {
    durata: 7.6,
    update(t, dt) {
      fiume.userData.onde(t);
      const k = ease.out(clamp(t / 4.6, 0, 1));
      nave.position.set(-9 + k * 8.5, 0.12 + Math.sin(t * 1.5) * 0.07, -26 + k * 21);
      nave.rotation.z = Math.sin(t * 1.2) * 0.03; nave.rotation.y = -0.35 + k * 0.2;
      C.userData.remo.rotation.x = Math.sin(t * 2) * 0.5;
      fiamma.scale.setScalar(1.2 + Math.sin(t * 13) * 0.08);
      anime.forEach((a, i) => { a.position.y = Math.sin(t * 1.3 + i) * 0.03; });
      camera.position.y = 2.4 + Math.sin(t * 0.7) * 0.05; camera.lookAt(nave.position.x * 0.6, 0.9, nave.position.z * 0.5 - 3);
      // «la buia campagna tremò sì forte…» e la luce vermiglia: Dante cade come l'uom cui sonno piglia
      if (t > 5.2 && !tuono) { tuono = true; sfx('tuono'); }
      if (t > 5.2) {
        const f = t - 5.2; lampo.intensity = f < 0.2 ? 900 : f < 0.45 ? 80 : f < 0.65 ? 1400 : Math.max(0, 1400 - (f - 0.65) * 1500);
        camera.position.x = Math.sin(t * 50) * 0.1 * Math.max(0, 1.6 - f);
        const r = Math.min(1, lampo.intensity / 1400); scena.fog.color.setRGB(0.06 + r * 0.7, 0.1 * (1 - r), 0.13 * (1 - r)); scena.background.copy(scena.fog.color);
      }
    }
  };
}

/* ---------- l'imbuto (mappa) ---------- */
export async function apriImbuto(contenitore, storia, zonaAttiva) {
  const T = await caricaTre(); if (!T) return null;
  const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block;touch-action:none'; contenitore.innerHTML = ''; contenitore.appendChild(cv);
  const R = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputColorSpace = T.SRGBColorSpace;
  const scena = new T.Scene(); const cam = new T.PerspectiveCamera(38, 1, 0.1, 400);
  // luce dell'abisso: poco cielo, molto fuoco dal basso, foschia rossa che mangia il fondo
  scena.add(new T.HemisphereLight(0xffb080, 0x400806, 0.75));
  const dl = new T.DirectionalLight(0xffd0a8, 0.75); dl.position.set(4, 10, 6); scena.add(dl);
  scena.fog = new T.Fog(0x1a0604, 18, 34);
  const imb = new T.Group(); scena.add(imb);
  const fuocoBasso = new T.PointLight(0xff4a14, 40, 14, 1.6); imb.add(fuocoBasso);
  const fuocoMezzo = new T.PointLight(0xff7a30, 18, 9, 1.4); imb.add(fuocoMezzo);
  const texPietra = TEX.pietra(); texPietra.wrapS = texPietra.wrapT = T.RepeatWrapping; texPietra.repeat.set(6, 1);
  const cerchi = storia.cerchi; const n = cerchi.length;
  const qui = Math.max(0, cerchi.findIndex(c => c.n === zonaAttiva));
  const TH0 = 0.35, TH = Math.PI * 2 - 0.7;                 // spicchio tagliato per vedere dentro
  const etich = [];
  const raggio = i => 5.4 * Math.pow(0.82, i) + 0.35;
  const quota = i => -i * 0.62 - Math.pow(i, 1.35) * 0.08;
  // crosta terrestre
  const crosta = new T.Mesh(new T.RingGeometry(raggio(0), 7.5, 64, 1, TH0, TH), new T.MeshStandardMaterial({ color: 0x2e2a1e, roughness: 1, side: T.DoubleSide })); crosta.rotation.x = -Math.PI / 2; crosta.position.y = 0.02; imb.add(crosta);
  const orli = [];
  for (let i = 0; i < n; i++) {
    const r0 = raggio(i), r1 = raggio(i + 1), y0 = quota(i), y1 = quota(i + 1);
    const stato = i < qui ? 'fatto' : i === qui ? 'qui' : 'dopo';
    const col = stato === 'qui' ? 0xff7030 : stato === 'fatto' ? 0x8a5a38 : 0x3a2c26;
    const mt = new T.MeshStandardMaterial({ color: col, roughness: 0.9, side: T.DoubleSide, emissive: stato === 'qui' ? 0x802000 : 0x000000, emissiveIntensity: 0.6 });
    const ter = new T.Mesh(new T.RingGeometry(r1, r0, 64, 1, TH0, TH), mt); ter.rotation.x = -Math.PI / 2; ter.position.y = y0; imb.add(ter);
    const gelo = i === n - 1;                                // Cocito: il fondo è ghiaccio, non fuoco
    const mw = new T.MeshStandardMaterial({ color: stato === 'dopo' ? 0x3a2620 : 0x6a4030, map: texPietra, roughness: 1, side: T.DoubleSide, emissive: gelo ? 0x0a1830 : 0x300604, emissiveIntensity: 0.8 });
    const parete = new T.Mesh(new T.CylinderGeometry(r1, r1, y0 - y1, 64, 1, true, TH0 + Math.PI / 2, TH), mw); parete.position.y = (y0 + y1) / 2; imb.add(parete);
    // l'orlo di ogni cerchio arde come una crepa di lava (gelido a Cocito)
    const om = new T.MeshBasicMaterial({ color: gelo ? 0x70b8ff : stato === 'qui' ? 0xffa040 : stato === 'fatto' ? 0xd05018 : 0x7a1808, transparent: true, opacity: stato === 'dopo' ? 0.55 : 0.9, blending: T.AdditiveBlending, depthWrite: false });
    const orlo = new T.Mesh(new T.TorusGeometry(r1, 0.025, 6, 96, TH), om); orlo.rotation.x = -Math.PI / 2; orlo.rotation.z = TH0; orlo.position.y = y0 + 0.01; imb.add(orlo);
    orli.push({ m: om, base: om.opacity, fase: i * 0.7 });
    if (stato === 'qui') ter.userData.pulsa = mt;
    etich.push({ p: new T.Vector3(Math.cos(-TH0 - 0.15) * (r0 + r1) / 2, y0 + 0.05, Math.sin(-TH0 - 0.15) * (r0 + r1) / 2), testo: (cerchi[i].n ? cerchi[i].n + ' · ' : '') + cerchi[i].nome, stato });
  }
  // Lucifero sul fondo
  const yF = quota(n);
  const luc = new T.Mesh(new T.ConeGeometry(0.22, 0.7, 8), new T.MeshStandardMaterial({ color: 0x101018, emissive: 0x102040, emissiveIntensity: 0.6 })); luc.position.y = yF + 0.35; imb.add(luc);
  const ghiaccio = new T.Mesh(new T.CircleGeometry(raggio(n), 32), new T.MeshStandardMaterial({ color: 0x9ac0e0, roughness: 0.2, metalness: 0.2 })); ghiaccio.rotation.x = -Math.PI / 2; ghiaccio.position.y = yF; imb.add(ghiaccio);
  etich.push({ p: new T.Vector3(0, yF - 0.35, 0), testo: 'Lucifero · centro della Terra', stato: 'dopo' });
  etich.push({ p: new T.Vector3(-6.6, 0.1, 1.5), testo: 'Gerusalemme', stato: 'fatto' });
  // il bagliore del fuoco che sale dall'abisso e le faville
  fuocoBasso.position.set(0, yF + 1.2, 0); fuocoMezzo.position.set(0, quota(Math.floor(n / 2)), 0);
  const fondo = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xff3010, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false })); fondo.scale.set(9, 6, 1); fondo.position.set(0, yF + 1.6, 0); imb.add(fondo);
  const NF = 240, pf = new Float32Array(NF * 3), vf = new Float32Array(NF);
  const nuova = (k, ovunque) => { const y = ovunque ? yF + Math.random() * (0.4 - yF) : yF + Math.random() * 0.8; const i = clamp(Math.round(-y / 0.75), 0, n); const r = Math.random() * raggio(i) * 0.85, a = Math.random() * Math.PI * 2; pf[k * 3] = Math.cos(a) * r; pf[k * 3 + 1] = y; pf[k * 3 + 2] = Math.sin(a) * r; vf[k] = 0.25 + Math.random() * 0.55; };
  for (let k = 0; k < NF; k++) nuova(k, true);
  const gf = new T.BufferGeometry(); gf.setAttribute('position', new T.BufferAttribute(pf, 3));
  const faville = new T.Points(gf, new T.PointsMaterial({ map: TEX.bagliore(), color: 0xff7a30, size: 0.16, transparent: true, opacity: 0.9, blending: T.AdditiveBlending, depthWrite: false, fog: false })); imb.add(faville);
  // Dante: una fiammella sul cerchio attuale
  const rq = (raggio(qui) + raggio(qui + 1)) / 2;
  const dante = new T.Mesh(new T.SphereGeometry(0.13, 16, 12), new T.MeshBasicMaterial({ color: 0xff4020 })); dante.position.set(Math.cos(-TH0 - 0.6) * rq, quota(qui) + 0.15, Math.sin(-TH0 - 0.6) * rq); imb.add(dante);
  const alone = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xff6030, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); alone.scale.set(1.2, 1.2, 1); dante.add(alone);
  const raggioLuce = new T.Mesh(new T.CylinderGeometry(0.015, 0.015, 3, 6), new T.MeshBasicMaterial({ color: 0xff8040, transparent: true, opacity: 0.6 })); raggioLuce.position.y = 1.5; dante.add(raggioLuce);
  etich.push({ p: dante.position.clone().add(new T.Vector3(0, 0.3, 0)), testo: 'Dante è qui', stato: 'qui', dante: true });
  // etichette HTML
  const strato = document.createElement('div'); strato.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden'; contenitore.appendChild(strato);
  etich.forEach(e => { e.el = document.createElement('div'); e.el.className = 'etich3d' + (e.stato === 'qui' ? ' qui' : e.stato === 'dopo' ? ' chiusa' : '') + (e.dante ? ' dante' : ''); e.el.textContent = e.testo; strato.appendChild(e.el); });
  // rotazione col dito/mouse
  let ang = -0.6, vel = 0.12, trasc = null;
  cv.addEventListener('pointerdown', e => { trasc = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (trasc == null) return; ang += (e.clientX - trasc) * 0.01; trasc = e.clientX; vel = 0; });
  cv.addEventListener('pointerup', () => { trasc = null; vel = 0.12; });
  let vivo = true, t0 = performance.now(), prima = t0;
  const giro = now => {
    if (!vivo) return;
    const dt = (now - prima) / 1000, t = (now - t0) / 1000; prima = now;
    const w = contenitore.clientWidth, h = contenitore.clientHeight;
    if (cv.width !== Math.round(w * R.getPixelRatio()) || cv.height !== Math.round(h * R.getPixelRatio())) { R.setSize(w, h, false); cam.aspect = w / Math.max(1, h); cam.updateProjectionMatrix(); }
    ang += vel * dt; imb.rotation.y = ang;
    // la telecamera si allontana quanto basta perché l'imbuto stia nel riquadro, qualunque forma abbia
    const intro = ease.out(clamp(t / 1.6, 0, 1));
    const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * cam.aspect;
    const dx = 2.6;                                         // l'imbuto un po' a sinistra: a destra stanno i nomi dei cerchi
    const dist = Math.max(6.2 / tv, (8.2 + dx) / th) * (1.12 - intro * 0.12), el = 0.62;      // dall'alto quanto basta a vedere il fuoco sul fondo
    cam.position.set(dx, -3 + Math.sin(el) * dist, Math.cos(el) * dist); cam.lookAt(dx, -3.2, 0);
    scena.fog.near = dist - 2; scena.fog.far = dist + 14;          // la foschia vela solo il fondo, a qualunque distanza
    imb.traverse(o => { if (o.userData.pulsa) o.userData.pulsa.emissiveIntensity = 0.4 + Math.sin(t * 4) * 0.3; });
    for (const o of orli) o.m.opacity = o.base * (0.75 + Math.sin(t * 2.2 + o.fase) * 0.25);
    fuocoBasso.intensity = 36 + Math.sin(t * 3.1) * 6 + Math.sin(t * 7.3) * 3;
    for (let k = 0; k < NF; k++) { pf[k * 3 + 1] += vf[k] * Math.min(dt, 0.05); pf[k * 3] += Math.sin(t * 1.5 + k) * 0.002; if (pf[k * 3 + 1] > 0.6) nuova(k, false); }
    gf.attributes.position.needsUpdate = true;
    dante.position.y = quota(qui) + 0.18 + Math.sin(t * 3) * 0.04;
    R.render(scena, cam);
    const v = new T.Vector3();
    for (const e of etich) { v.copy(e.p).applyMatrix4(imb.matrixWorld).project(cam); const vis = v.z < 1; e.el.style.display = vis ? '' : 'none'; e.el.style.left = ((v.x + 1) / 2 * w) + 'px'; e.el.style.top = ((1 - v.y) / 2 * h) + 'px'; }
    requestAnimationFrame(giro);
  };
  requestAnimationFrame(giro);
  return { chiudi() { vivo = false; R.dispose(); R.forceContextLoss(); scena.traverse(o => { o.geometry && o.geometry.dispose(); o.material && o.material.dispose && o.material.dispose(); }); contenitore.innerHTML = ''; } };
}

/* ---------- Lucifero ---------- */
// un cilindro tra due punti (braccia, dita)
function asta(T, a, b, r0, r1, mat) {
  const d = new T.Vector3().subVectors(b, a), len = d.length();
  const m = new T.Mesh(new T.CylinderGeometry(r1, r0, len, 12), mat);
  m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize());
  return m;
}
function ala(T, mem, osso) {
  // «non avean penne, ma di vispistrello era lor modo»: membrana tesa fra dita ossute
  const dita = [[5.2, 2.8], [7.6, 0.7], [7.1, -2.1], [4.9, -3.9]];
  const sh = new T.Shape(); sh.moveTo(0, 0.4); sh.lineTo(dita[0][0], dita[0][1]);
  for (let i = 1; i < dita.length; i++) { const a = dita[i - 1], b = dita[i]; sh.quadraticCurveTo((a[0] + b[0]) / 2 - 1.1, (a[1] + b[1]) / 2 - 0.2, b[0], b[1]); }
  sh.quadraticCurveTo(2.2, -2.6, 0, -0.6); sh.closePath();
  const g = new T.Group(); g.add(new T.Mesh(new T.ShapeGeometry(sh, 20), mem));
  for (const d of dita) g.add(asta(T, new T.Vector3(0, 0, 0.03), new T.Vector3(d[0], d[1], 0.03), 0.16, 0.05, osso));
  const artiglio = new T.Mesh(new T.ConeGeometry(0.12, 0.5, 6), osso); artiglio.position.set(dita[0][0] + 0.1, dita[0][1] + 0.25, 0.03); artiglio.rotation.z = -0.5; g.add(artiglio);
  g.userData.punta = new T.Vector3(6.6, 0.3, 0);
  return g;
}
// «Oh quanto parve a me gran maraviglia / quand' io vidi tre facce a la sua testa!»
function testaTre(T) {
  const g = new T.Group(), facce = [];
  const cranio = new T.Mesh(new T.SphereGeometry(2.0, 32, 24), new T.MeshStandardMaterial({ color: 0x1c161a, roughness: 0.8 })); cranio.scale.set(1.3, 1.15, 1.0); g.add(cranio);
  const DEF = [{ nome: 'vermiglia', ang: 0, pelle: 0x9a1a10, em: 0xff2a10 }, { nome: 'gialla', ang: 1.05, pelle: 0xc0b080, em: 0xffe090 }, { nome: 'nera', ang: -1.05, pelle: 0x16121a, em: 0x5070ff }];
  const dente = new T.MeshStandardMaterial({ color: 0xd8d0b8, roughness: 0.5 }), buio = new T.MeshBasicMaterial({ color: 0x160202 });
  const dan = new T.MeshStandardMaterial({ color: 0xa88a78, roughness: 0.9 }), occ = new T.MeshBasicMaterial({ color: 0xcfe8ff });
  for (const d of DEF) {
    const f = new T.Group(); f.rotation.y = d.ang;
    const m = new T.MeshStandardMaterial({ color: d.pelle, roughness: 0.6, emissive: d.em, emissiveIntensity: 0.06 });
    const volto = new T.Mesh(new T.SphereGeometry(1.25, 28, 20), m); volto.scale.set(1, 1.3, 0.72); volto.position.set(0, -0.2, 1.5); f.add(volto);
    const arcata = new T.Mesh(new T.BoxGeometry(1.8, 0.3, 0.5), m); arcata.position.set(0, 0.42, 2.25); arcata.rotation.x = 0.3; f.add(arcata);
    for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(0.14, 12, 8), occ); o.position.set(s * 0.42, 0.2, 2.3); f.add(o); }   // sei occhi che piangono
    const naso = new T.Mesh(new T.ConeGeometry(0.17, 0.6, 6), m); naso.position.set(0, -0.2, 2.45); naso.rotation.x = Math.PI / 2 + 0.35; f.add(naso);
    const bocca = new T.Mesh(new T.BoxGeometry(1.05, 0.34, 0.3), buio); bocca.position.set(0, -0.85, 2.15); f.add(bocca);
    for (let k = 0; k < 7; k++) { const dd = new T.Mesh(new T.ConeGeometry(0.06, 0.22, 5), dente); dd.position.set(-0.45 + k * 0.15, -0.72, 2.3); dd.rotation.x = Math.PI; f.add(dd); }
    // il peccatore maciullato: Giuda col capo dentro, Bruto e Cassio col capo di sotto
    if (d.nome === 'vermiglia') { for (const s of [-1, 1]) f.add(asta(T, new T.Vector3(s * 0.15, -0.9, 2.4), new T.Vector3(s * 0.32, -1.9, 3.5), 0.1, 0.08, dan)); }
    else { const c = new T.Mesh(new T.CapsuleGeometry(0.2, 1.0, 4, 8), dan); c.position.set(0, -1.75, 2.25); f.add(c); const capo = new T.Mesh(new T.SphereGeometry(0.17, 10, 8), dan); capo.position.set(0, -2.55, 2.25); f.add(capo); }
    f.userData = { mat: m, bocca, nome: d.nome }; g.add(f); facce.push(f);
  }
  const corno = new T.MeshStandardMaterial({ color: 0x2a2024, roughness: 0.45 });
  for (const [x, rz] of [[-1.4, 0.55], [1.4, -0.55], [-0.55, 0.2], [0.55, -0.2]]) { const c = new T.Mesh(new T.ConeGeometry(0.3, 2.0, 8), corno); c.position.set(x, 2.4, 0.1); c.rotation.z = rz; g.add(c); }
  return { g, facce };
}
/* domande: [{ faccia, d, giusta, sbagliate[5], versi }]; cb: { recita(versi), giusto(), sbagliato() } → true se tutte giuste */
export async function scenaLucifero(domande, cb) {
  let esito = true, fatto = 0;
  const box = $('#lucifero'), dom = $('#ludom');
  box.classList.remove('via');
  const etichette = [];
  await teatro((T, { scena, camera, fine }) => {
    scena.background = new T.Color(0x060a16); scena.fog = new T.FogExp2(0x0a1222, 0.022);
    scena.add(new T.HemisphereLight(0x8098d0, 0x0a0c14, 0.9));
    const ghiaccio = new T.DirectionalLight(0xb0d0ff, 0.9); ghiaccio.position.set(-4, 3, 12); scena.add(ghiaccio);
    const controluce = new T.DirectionalLight(0x6a88ff, 2.2); controluce.position.set(0, 14, -40); scena.add(controluce);
    // Cocito: il lago gelato con le crepe
    const ghT = tela(512, 512, (c, w, h) => { c.fillStyle = '#6a88a6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 50; i++) { c.strokeStyle = `rgba(230,245,255,${rnd(0.1, 0.45)})`; c.lineWidth = rnd(0.5, 2); c.beginPath(); let x = rnd(w), y = rnd(h); c.moveTo(x, y); for (let k = 0; k < 8; k++) { x += rnd(-40, 40); y += rnd(-40, 40); c.lineTo(x, y); } c.stroke(); } });
    ghT.wrapS = ghT.wrapT = T.RepeatWrapping; ghT.repeat.set(8, 8);
    const lago = new T.Mesh(new T.PlaneGeometry(200, 200), new T.MeshStandardMaterial({ map: ghT, roughness: 0.3, metalness: 0.15, color: 0xa8c4e0 })); lago.rotation.x = -Math.PI / 2; scena.add(lago);
    // le anime nel ghiaccio, «come festuca in vetro»
    const ombra = new T.MeshBasicMaterial({ color: 0x30405a, transparent: true, opacity: 0.45 });
    for (let i = 0; i < 40; i++) { const a = new T.Mesh(new T.CapsuleGeometry(0.15, 0.6, 4, 6), ombra); a.position.set(rnd(-24, 24), 0.03, rnd(-12, 4)); a.rotation.set(Math.PI / 2, 0, rnd(6)); scena.add(a); }
    // «Lo 'mperador del doloroso regno / da mezzo 'l petto uscia fuor de la ghiaccia»
    const Lc = new T.Group(); Lc.position.set(0, 0, -16); scena.add(Lc);
    const pelle = new T.MeshStandardMaterial({ color: 0x2c2228, roughness: 0.9 });
    const petto = new T.Mesh(new T.CylinderGeometry(3.6, 4.6, 8, 32, 1, true), pelle); petto.position.y = 3.6; Lc.add(petto);
    const spalle = new T.Mesh(new T.SphereGeometry(1, 32, 16), pelle); spalle.scale.set(6.2, 1.9, 3.6); spalle.position.y = 7.4; Lc.add(spalle);
    const collo = new T.Mesh(new T.CylinderGeometry(1.5, 2.0, 2.4, 16), pelle); collo.position.y = 9.0; Lc.add(collo);
    const testa = testaTre(T); testa.g.position.set(0, 11.5, 0.3); Lc.add(testa.g);
    for (const s of [-1, 1]) {   // le braccia poggiate sul ghiaccio, con gli artigli
      const sp = new T.Vector3(s * 5.4, 7.3, 0.4), go = new T.Vector3(s * 7.6, 3.4, 1.6), ma = new T.Vector3(s * 6.2, 0.4, 3.6);
      Lc.add(asta(T, sp, go, 1.2, 0.95, pelle)); Lc.add(asta(T, go, ma, 0.95, 0.7, pelle));
      for (let k = 0; k < 4; k++) Lc.add(asta(T, ma, new T.Vector3(ma.x + s * (k - 1.5) * 0.5, 0.05, ma.z + 1.1), 0.18, 0.05, pelle));
    }
    // il vello del petto
    const pv = []; for (let i = 0; i < 1800; i++) { const a = rnd(-1.4, 1.4), y = rnd(0.2, 7.2), r = 3.6 + (7.6 - y) / 8 * 1.0; const x = Math.sin(a) * r, z = Math.cos(a) * r; pv.push(x, y, z, x * 1.05, y - rnd(0.2, 0.5), z * 1.05 + 0.05); }
    const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pv, 3)); Lc.add(new T.LineSegments(pg, new T.LineBasicMaterial({ color: 0x4a3c46 })));
    // lastre di ghiaccio intorno al petto
    const lastra = new T.MeshStandardMaterial({ color: 0xc8e0f8, roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 26; i++) { const a = rnd(-1.6, 1.6), r = rnd(4.6, 6.5); const sh = new T.Mesh(new T.ConeGeometry(rnd(0.3, 0.7), rnd(0.8, 2.2), 5), lastra); sh.position.set(Math.sin(a) * r, 0.3, Math.cos(a) * r); sh.rotation.set(rnd(-0.4, 0.4), rnd(6), rnd(-0.4, 0.4)); Lc.add(sh); }
    // sei ali, due sotto ogni faccia: battono e il vento gela Cocito
    const mAla = new T.MeshStandardMaterial({ color: 0x3e2e3c, emissive: 0x0c0614, roughness: 0.55, side: T.DoubleSide, transparent: true, opacity: 0.93 });
    const osso = new T.MeshStandardMaterial({ color: 0x1e161c, roughness: 0.6 });
    const ali = [];
    [[9.4, 0.42, 0.3], [7.6, 0.02, 0.45], [5.8, -0.38, 0.6]].forEach(([y, rz, ry], k) => {
      for (const s of [-1, 1]) {
        const perno = new T.Group(); perno.position.set(s * 2.6, y, -1.2);
        const a = ala(T, mAla, osso); a.scale.set(s, 1, 1); a.rotation.y = s * ry;
        perno.add(a); Lc.add(perno); ali.push({ perno, a, s, rz, fase: k * 0.7 });
      }
    });
    // il vento: neve che vola verso chi guarda
    const N = 600, gp = new T.BufferGeometry(), pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = rnd(-22, 22); pp[i * 3 + 1] = rnd(0, 18); pp[i * 3 + 2] = rnd(-16, 10); }
    gp.setAttribute('position', new T.BufferAttribute(pp, 3)); scena.add(new T.Points(gp, new T.PointsMaterial({ color: 0xe8f4ff, size: 0.07, transparent: true, opacity: 0.8 })));
    const occhio = new T.SpotLight(0xffffff, 0, 60, 0.22, 0.7, 1); occhio.position.set(0, 4, 8); scena.add(occhio); scena.add(occhio.target);
    camera.position.set(0, 2.4, 10); camera.lookAt(0, 8.5, -16);
    const ordine = { vermiglia: 0, gialla: 1, nera: 2 };
    let attiva = null, giro = 0, ultima = null, viste = new Set(), posGiusta = -1;
    const nuovaDomanda = (riprova = false) => {
      etichette.forEach(e => e.remove()); etichette.length = 0;
      if (!riprova) { giro = 0; ultima = null; viste = new Set(); posGiusta = -1; }
      const q = domande[fatto], testi = [q.d, ...(q.dd || [])];
      dom.textContent = testi[giro % testi.length]; if (!riprova) $('#luaiuto').classList.remove('on');
      attiva = testa.facce[ordine[q.faccia] ?? fatto];
      attiva.getWorldPosition(occhio.target.position); occhio.target.position.y -= 0.3; occhio.intensity = 140;
      // sei ali: la giusta e cinque sbagliate (prima quelle non ancora viste, mai quella appena scelta),
      // e la giusta non resta sulla stessa ala del giro prima
      const pool = q.sbagliate.filter(r => r !== ultima), mesc = a => a.sort(() => Math.random() - 0.5);
      const sb = [...mesc(pool.filter(r => !viste.has(r))), ...mesc(pool.filter(r => viste.has(r)))].slice(0, 5);
      sb.forEach(r => viste.add(r));
      const risposte = mesc([q.giusta, ...sb]);
      let kg = risposte.indexOf(q.giusta);
      if (kg === posGiusta) { const j = (kg + 1 + Math.floor(Math.random() * 5)) % 6; [risposte[kg], risposte[j]] = [risposte[j], risposte[kg]]; kg = j; }
      posGiusta = kg;
      risposte.forEach((r, i) => {
        const b = document.createElement('button'); b.className = 'ala3d'; b.innerHTML = `<i>${i + 1}</i><span></span>`; b.querySelector('span').textContent = r; b.dataset.r = r;
        document.body.appendChild(b); etichette.push(b); b.onclick = () => scegli(b, r === q.giusta);
      });
      if (!riprova) cb.recita && cb.recita(q.versi);
    };
    let bloccato = false;
    const scegli = (b, giusta) => {
      if (bloccato) return; bloccato = true;
      if (giusta) { b.classList.add('giusta'); sfx('giusto'); cb.giusto && cb.giusto(); setTimeout(() => { fatto++; bloccato = false; if (fatto >= domande.length) { etichette.forEach(e => e.remove()); fine(); } else nuovaDomanda(); }, 1400); }
      else {
        // niente morte: l'ala sbagliata si spegne e costa punti, Virgilio consiglia,
        // poi la domanda torna in un'altra forma con un'altra combinazione di risposte
        b.classList.add('errata'); b.disabled = true; sfx('sbagliato');
        const tolti = cb.sbagliato ? cb.sbagliato() : 0;
        $('#luaiuto').innerHTML = `<b>Virgilio</b> ${domande[fatto].aiuto || 'Ascolta il verso: la risposta è lì.'}${tolti ? ` <em>−${tolti} punti</em>` : ''}`; $('#luaiuto').classList.add('on');
        ultima = b.dataset.r; giro++;
        setTimeout(() => { bloccato = false; nuovaDomanda(true); }, 2200);
      }
    };
    const tasti = e => { const m = /^(Digit|Numpad)([1-6])$/.exec(e.code); if (m && etichette[+m[2] - 1] && !etichette[+m[2] - 1].disabled) etichette[+m[2] - 1].click(); };
    addEventListener('keydown', tasti);
    setTimeout(nuovaDomanda, 2200);
    const v = new T.Vector3();
    return {
      pulisci() { removeEventListener('keydown', tasti); etichette.forEach(e => e.remove()); $('#luaiuto').classList.remove('on'); },
      update(t, dt) {
        const intro = ease.io(clamp(t / 3.5, 0, 1));
        camera.position.set(Math.sin(t * 0.13) * 0.8, 1.2 + intro * 1.2, 14 - intro * 4); camera.lookAt(0, 8.2, -16);
        for (const w of ali) { const b = Math.sin(t * 1.3 + w.fase); w.perno.rotation.z = w.s * (w.rz + b * 0.2); w.perno.rotation.x = b * 0.08; }
        testa.facce.forEach((f, i) => { f.userData.bocca.scale.y = 1 + Math.max(0, Math.sin(t * 2.6 + i * 2)) * 0.9; f.userData.mat.emissiveIntensity = f === attiva ? 0.32 + Math.sin(t * 4) * 0.1 : 0.05; });
        testa.g.rotation.y = Math.sin(t * 0.4) * 0.06;
        const a = gp.attributes.position.array; for (let i = 0; i < N; i++) { a[i * 3] += dt * Math.sin(t * 0.5 + i) * 2; a[i * 3 + 1] -= dt * 0.8; a[i * 3 + 2] += dt * (5 + (i % 5)); if (a[i * 3 + 2] > 10) { a[i * 3 + 2] = -16; a[i * 3] = rnd(-22, 22); } if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 18; } gp.attributes.position.needsUpdate = true;
        // le risposte seguono le punte delle ali
        const W = innerWidth, H = innerHeight;
        // ogni risposta sulla punta della sua ala, senza che due etichette si coprano
        const pos = etichette.map((e, i) => { const w = ali[i]; v.copy(w.a.userData.punta); w.a.localToWorld(v); v.project(camera); return { e, x: clamp((v.x + 1) / 2 * W, 95, W - 95), y: clamp((1 - v.y) / 2 * H, H * 0.22, H * 0.6) }; });
        for (const lato of [pos.filter(p => p.x < W / 2), pos.filter(p => p.x >= W / 2)]) {
          lato.sort((a, b) => a.y - b.y);
          const passo = Math.max(40, H * 0.085);
          for (let k = 1; k < lato.length; k++) if (lato[k].y - lato[k - 1].y < passo && Math.abs(lato[k].x - lato[k - 1].x) < 180) lato[k].y = lato[k - 1].y + passo;
          const oltre = lato.length ? lato[lato.length - 1].y - H * 0.56 : 0;     // sopra i versi
          if (oltre > 0) lato.forEach(p => { p.y -= oltre; });
        }
        for (const p of pos) { p.e.style.left = p.x + 'px'; p.e.style.top = p.y + 'px'; }
      }
    };
  }, { interattiva: true, dissolvi: 700 });
  box.classList.add('via');
  return esito;
}

/* ---------- giù per il corpo di Lucifero e fuori, a riveder le stelle ---------- */
export function scenaUscita(T, { scena, camera }) {
  scena.background = new T.Color(0x040306); scena.fog = new T.FogExp2(0x06050a, 0.03);
  scena.add(new T.HemisphereLight(0x50607a, 0x0a0606, 0.55));
  const lume = new T.PointLight(0xffc888, 40, 20, 1.3); scena.add(lume);           // la luce che accompagna i due poeti
  // «appigliò sé a le vellute coste; / di vello in vello giù discese poscia»
  const peloT = tela(256, 512, (c, w, h) => { c.fillStyle = '#22161c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3200; i++) { const x = rnd(w), y = rnd(h), l = rnd(10, 30); c.strokeStyle = `rgba(${rnd(70, 140) | 0},${rnd(45, 90) | 0},${rnd(55, 100) | 0},${rnd(0.35, 0.9)})`; c.lineWidth = rnd(0.6, 2); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + rnd(-4, 4), y + l / 2, x + rnd(-7, 7), y + l); c.stroke(); } });
  peloT.wrapS = peloT.wrapT = T.RepeatWrapping; peloT.repeat.set(4, 14);
  const fianco = new T.Mesh(new T.CylinderGeometry(3, 3, 56, 48, 1, true), new T.MeshStandardMaterial({ map: peloT, roughness: 1, color: 0xc8b4bc })); fianco.position.set(0, -22, -4.4); scena.add(fianco);
  const pv = []; for (let i = 0; i < 3000; i++) { const a = rnd(Math.PI * 0.15, Math.PI * 0.85), y = rnd(-50, 6); const x = Math.cos(a) * 3, z = Math.sin(a) * 3 - 4.4; pv.push(x, y, z, x * 1.12 + rnd(-0.1, 0.1), y - rnd(0.3, 0.8), z + 0.35); }
  const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(pv, 3)); scena.add(new T.LineSegments(pg, new T.LineBasicMaterial({ color: 0x5a4650 })));
  // la crosta di ghiaccio, in alto, da cui si scende
  const crosta = new T.Mesh(new T.RingGeometry(3.2, 40, 48), new T.MeshStandardMaterial({ color: 0x8aa8c8, roughness: 0.3, side: T.DoubleSide })); crosta.rotation.x = -Math.PI / 2; crosta.position.y = 6; scena.add(crosta);
  // il centro della Terra, «al qual si traggon d'ogne parte i pesi»
  const centro = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xffd8a0, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, fog: false })); centro.scale.set(14, 14, 1); centro.position.set(0, -36, -1); scena.add(centro);
  // la «natural burella»: un cunicolo di roccia che sale verso l'altro emisfero
  const rocciaT = TEX.pietra(); rocciaT.wrapS = rocciaT.wrapT = T.RepeatWrapping; rocciaT.repeat.set(4, 12);
  const cunicolo = new T.Mesh(new T.CylinderGeometry(4.6, 4.6, 70, 28, 1, true), new T.MeshStandardMaterial({ map: rocciaT, roughness: 1, color: 0x8a7a70, side: T.BackSide })); cunicolo.position.y = 22; scena.add(cunicolo);
  const cielo = new T.PointLight(0x9ab4ff, 0, 60, 1.2); cielo.position.set(0, 60, 0); scena.add(cielo);
  // il pertugio tondo e le stelle
  const sv = []; for (let i = 0; i < 1600; i++) { const a = rnd(Math.PI * 2), r = rnd(3, 70); sv.push(Math.cos(a) * r, rnd(64, 110), Math.sin(a) * r); }
  const stelle = new T.BufferGeometry(); stelle.setAttribute('position', new T.Float32BufferAttribute(sv, 3));
  const st = new T.Points(stelle, new T.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0, fog: false })); scena.add(st);
  const bocca = new T.Mesh(new T.RingGeometry(4.6, 60, 48), new T.MeshStandardMaterial({ map: TEX.pietra(), color: 0x3a3430, side: T.DoubleSide })); bocca.rotation.x = Math.PI / 2; bocca.position.y = 57; scena.add(bocca);
  camera.position.set(0, 9, 3); camera.lookAt(0, 0, -4);
  return {
    durata: 13,
    update(t) {
      let y;
      if (t < 5) {            // si scende lungo il vello, lume in mano
        const k = ease.in(clamp(t / 5, 0, 1)); y = 9 - k * 43;
        camera.up.set(0, 1, 0); camera.position.set(0.4, y, 0.6); camera.lookAt(0, y - 5, -3.4);
      } else if (t < 7.2) {   // il centro della Terra: ci si capovolge
        const k = ease.io((t - 5) / 2.2); y = -34 - k * 2;
        const a = k * Math.PI; camera.up.set(Math.sin(a), Math.cos(a), 0);
        camera.position.set(0.4, y, 0.6); camera.lookAt(0, y - 5 + k * 10, -3.4 + k * 2);
        centro.material.opacity = Math.sin(k * Math.PI) * 0.95;
      } else {                // e si risale verso il pertugio
        const k = ease.io(clamp((t - 7.2) / 5.8, 0, 1)); y = -36 + k * 92;
        camera.up.set(0, 1, 0); camera.position.set(0, y, 0); camera.lookAt(Math.sin(t) * 0.2, y + 10, 0.01);
        cielo.intensity = k * 120; st.material.opacity = clamp((k - 0.55) / 0.35, 0, 1);
      }
      lume.position.set(camera.position.x + 0.6, camera.position.y + 0.3, camera.position.z + 0.6);
    }
  };
}
export function scenaPurgatorio(T, { scena, camera }) {
  scena.background = new T.Color(0x0a1020); scena.fog = new T.Fog(0x1a2238, 30, 140);
  scena.add(new T.HemisphereLight(0x8090c0, 0x101018, 0.8));
  const alba = new T.DirectionalLight(0xffc080, 1.5); alba.position.set(-30, 14, 20); scena.add(alba);
  // «Lo bel pianeta che d'amar conforta / faceva tutto rider l'oriente»: l'alba sull'orizzonte
  const oriente = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xffb070, transparent: true, opacity: 0.8, blending: T.AdditiveBlending, depthWrite: false, fog: false })); oriente.scale.set(140, 40, 1); oriente.position.set(-50, 2, -150); scena.add(oriente);
  const mare = acqua(T, 0x2a4a6a); mare.scale.set(3, 1, 3); scena.add(mare);
  // il monte del Purgatorio, con le cornici
  const monte = new T.Group(); monte.position.set(0, -1, -70); scena.add(monte);
  const roccia = new T.MeshStandardMaterial({ color: 0x8a7e74, roughness: 1, flatShading: true });
  for (let i = 0; i < 9; i++) { const r = 26 - i * 2.7, h = 5; const c = new T.Mesh(new T.CylinderGeometry(r - 1.4, r, h, 28, 1), roccia); c.position.y = i * h + h / 2; monte.add(c); }
  const eden = new T.Mesh(new T.SphereGeometry(3.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshStandardMaterial({ color: 0x3a7a3a })); eden.position.y = 45; monte.add(eden);
  // le quattro stelle
  const quattro = new T.Group(); [[-2, 0], [2, 0.5], [0, 2.5], [0.3, -2]].forEach(([x, y]) => { const s = new T.Sprite(new T.SpriteMaterial({ map: TEX.bagliore(), color: 0xddeeff, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); s.position.set(x, y, 0); s.scale.set(2.4, 2.4, 1); quattro.add(s); }); quattro.position.set(-25, 42, -90); scena.add(quattro);
  const stelle = new T.BufferGeometry(), sv = []; for (let i = 0; i < 1200; i++) sv.push(rnd(-150, 150), rnd(20, 110), rnd(-160, -60)); stelle.setAttribute('position', new T.Float32BufferAttribute(sv, 3)); scena.add(new T.Points(stelle, new T.PointsMaterial({ color: 0xffffff, size: 0.35 })));
  camera.position.set(0, 3, 20); camera.lookAt(0, 18, -70);
  return {
    durata: 11,
    update(t) { mare.userData.onde(t); const k = ease.io(clamp(t / 11, 0, 1)); camera.position.set(Math.sin(t * 0.1) * 3, 3 + k * 4, 20 - k * 18); camera.lookAt(0, 16 + k * 4, -70); alba.intensity = 0.8 + k * 1.6; scena.background.setRGB(0.04 + k * 0.12, 0.06 + k * 0.08, 0.12 + k * 0.05); quattro.children.forEach((s, i) => s.scale.setScalar(2.2 + Math.sin(t * 3 + i) * 0.3)); }
  };
}
