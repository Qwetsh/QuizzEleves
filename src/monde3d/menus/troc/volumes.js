/* LES PIÈCES DU TROC : la grande balance, l'étal d'une équipe, un objet peint, les pièces d'or du plateau, le pacte roulé, une lettre pendue.
   Chacune rend un groupe three.js ; rien ici ne connaît la partie. */
import { THREE, Kit, coul, hasard } from '../../socle/index.js';
import { characterById } from '../../../data/characters';
import { corne, toile } from '../../plateau/pieces/formes.js';
import { portrait } from '../../hud/images';
import { allege, clore, dessin, OR } from '../commun/objets.js';

const PI = Math.PI; const BOIS = '#8f5a35'; const SOMBRE = '#4c2d1e'; const CREME = '#f6e5c0';

/* --- la balance : socle, colonne, fléau qui penche, deux plateaux suspendus à trois chaînes --- */
export function balance({ pivot, bras, plat, r }) {
  const G = new THREE.Group(); const L = pivot - 0.05 - plat; const P = Array.from({ length: 3 }, (_, i) => PI / 2 + (i * 2 * PI) / 3 + PI);
  { const k = new Kit(3); k.varie = 0.03; // pied : trois gradins de marbre cerclés d'or, colonne torse
    k.tour('marbre', '#6a4a86', [[0.95, 0], [0.95, 0.16], [0.9, 0.2], [0.001, 0.2]], 40); k.tour('marbre', '#7d5a9c', [[0.68, 0.2], [0.68, 0.36], [0.63, 0.4], [0.001, 0.4]], 36); k.tore('metal', OR, 0.93, 0.035, 0, 0.2, 0, { rx: PI / 2, n: 48 }); k.tore('metal', OR, 0.66, 0.03, 0, 0.4, 0, { rx: PI / 2, n: 40 });
    k.tour('metal', '#e2a83c', [[0.36, 0.4], [0.34, 0.5], [0.2, 0.6], [0.15, 0.78], [0.2, 0.86], [0.2, 0.92], [0.12, 1], [0.1, 1.4], [0.09, pivot - 0.75], [0.12, pivot - 0.68], [0.17, pivot - 0.6], [0.17, pivot - 0.54], [0.09, pivot - 0.46], [0.075, pivot - 0.1], [0.001, pivot - 0.05]], 28);
    const n = 40; for (const d of [0, PI]) corne(k, 'metal', '#ffd978', Array.from({ length: n }, (_, i) => { const a = d + (i / (n - 1)) * PI * 7; return [Math.cos(a) * 0.105, 1.02 + (i / (n - 1)) * (pivot - 1.8), Math.sin(a) * 0.105]; }), 0.02, 0.02, 90, 6);
    for (const s of [-1, 1]) corne(k, 'metal', '#ffd978', [[s * 0.12, pivot - 0.55, 0], [s * 0.34, pivot - 0.62, 0], [s * 0.42, pivot - 0.42, 0], [s * 0.3, pivot - 0.34, 0], [s * 0.27, pivot - 0.45, 0]], 0.035, 0.012, 20, 8, { bouts: true });
    G.add(clore(k)); }
  const fleau = new THREE.Group(); fleau.position.y = pivot; G.add(fleau);
  { const k = new Kit(4); k.varie = 0.02; k.boule('metal', '#ffcf66', 0.17, 0, 0, 0, { n: 24 }); k.tore('metal', OR, 0.2, 0.03, 0, 0, 0.06, { n: 32 }); k.boule('gemme', '#a35bff', 0.095, 0, 0, 0.13, { n: 18 }); k.tour('metal', '#ffd978', [[0.07, 0.14], [0.1, 0.2], [0.04, 0.27], [0.075, 0.34], [0.001, 0.5]], 18);
    for (const s of [-1, 1]) { corne(k, 'metal', '#f0b84a', [[s * 0.1, 0, 0], [s * bras * 0.35, 0.11, 0], [s * bras * 0.75, 0.07, 0], [s * bras, 0, 0]], 0.085, 0.05, 26, 12); corne(k, 'metal', '#ffe08a', [[s * bras, 0, 0], [s * (bras + 0.13), 0.06, 0], [s * (bras + 0.13), 0.2, 0], [s * (bras + 0.02), 0.2, 0]], 0.045, 0.012, 14, 8, { bouts: true }); k.tore('metal', OR, 0.055, 0.016, s * bras, -0.06, 0, { n: 16 }); }
    fleau.add(clore(k)); }
  const plats = [-1, 1].map((s) => { const g = new THREE.Group(); const k = new Kit(6 + s); k.varie = 0.02;
    k.tour('metal', '#e8ae42', [[0.001, -0.16], [r * 0.45, -0.14], [r * 0.85, -0.075], [r, 0.02], [r * 1.035, 0.035], [r * 1.03, 0.06], [r * 0.985, 0.05], [r * 0.9, -0.01], [0.001, -0.02]], 48); k.tour('tissu', s < 0 ? '#4a2f8a' : '#7c2447', [[r * 0.86, -0.012], [r * 0.8, 0.004], [0.001, 0.006]], 40); k.tore('metal', '#ffe08a', r * 1.03, 0.022, 0, 0.05, 0, { rx: PI / 2, n: 60 });
    k.boule('metal', OR, 0.07, 0, -0.2, 0, { n: 14 }); k.boule('gemme', '#ff9a3c', 0.04, 0, -0.27, 0, { n: 10 });
    for (const a of P) { const x = Math.cos(a) * r; const z = Math.sin(a) * r; const n = Math.round(L / 0.115); const pas = Math.atan2(r, L); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n; k.tore('metal', '#d9a648', 0.036, 0.0105, x * (1 - u), 0.06 + (L - 0.12) * u, z * (1 - u), { ry: (i % 2) * 1.571 - a, rz: pas * 0.5, sy: 1.75, n: 8 }); } k.boule('metal', '#ffe08a', 0.045, x, 0.06, z, { n: 10 }); }
    k.boule('metal', '#ffe08a', 0.06, 0, L - 0.04, 0, { n: 12 }); const c = clore(k); allege(c, /tissu/); g.add(c); g.scale.setScalar(1); G.add(g); return g; });
  /** a : angle du fléau (positif : le plateau de droite descend) */
  const maj = (a, t = 0) => { fleau.rotation.z = -a; plats.forEach((g, i) => { const s = i ? 1 : -1; g.position.set(s * bras * Math.cos(a), pivot - 0.05 - L - s * Math.sin(a) * bras, 0); g.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.008 - a * 0.12; }); }; maj(0);
  return { groupe: G, plats, maj, L };
}

/* --- l'étal : comptoir drapé, rayons de bois, auvent rayé à la couleur de l'équipe --- */
export function etal({ y, cols, rangs, pas, haut }, cote, sol = 0) {
  const G = new THREE.Group(); const l = cols * pas + 0.12; const H = rangs * haut + (rangs ? 0.13 : 0); const k = new Kit(50 + cote); k.varie = 0.05; const r = k.r;
  for (let i = 0, n = Math.round(l / 0.42); i < n; i++) k.boite('bois', r.de(['#5e3826', '#553222', '#67402b']), l / n - 0.015, H + 0.16, 0.06, -l / 2 + ((i + 0.5) * l) / n, y - 0.12, -0.42);
  for (const s of [-1, 1]) { k.boite('bois', BOIS, 0.13, H + 0.24, 0.56, s * (l / 2 + 0.04), y - 0.14, -0.16); k.boite('metal', OR, 0.02, H + 0.12, 0.03, s * (l / 2 + 0.04), y - 0.08, 0.13); k.boule('metal', OR, 0.06, s * (l / 2 + 0.04), y + H + 0.17, 0.1, { n: 12 }); }
  for (let j = 0; j < rangs; j++) { k.boite('bois', '#a86f43', l, 0.08, 0.58, 0, y + j * haut - 0.08, -0.14); k.boite('metal', OR, l, 0.022, 0.02, 0, y + j * haut - 0.05, 0.155); }
  k.boite('bois', '#a86f43', l + 0.28, 0.1, 0.72, 0, y + H + 0.02, -0.12); k.boite('metal', OR, l + 0.3, 0.03, 0.03, 0, y + H + 0.055, 0.245);
  const bas = y - 0.14; if (bas - sol > 0.4) { k.boite('bois', '#7a4c30', l + 0.1, bas - sol, 0.5, 0, sol, -0.2); for (let i = 0; i < cols + 1; i++) k.boite('bois', SOMBRE, 0.07, bas - sol, 0.05, -l / 2 + (i * l) / cols, sol, 0.07); k.boite('bois', '#a86f43', l + 0.24, 0.1, 0.74, 0, bas - 0.04, -0.1); }
  G.add(clore(k)); return { groupe: G, l, haut: y + H + 0.12 };
}
/* Le tissu de l'étal : lambrequin à festons, rayé couleur de l'équipe et crème */
export function lambrequin(l, couleur) {
  const c = coul(couleur).clone().lerp(new THREE.Color('#ffffff'), 0.06); const n = Math.round(l / 0.3) * 4; const T = toile(n, 5, (i) => (Math.floor(i / 4) % 2 ? CREME : c), (u, v, t, o) => { const q = (u * n) / 4; const d = 0.2 + 0.08 * Math.abs(Math.sin(q * PI)); o.set((u - 0.5) * l, -v * d, 0.03 * Math.sin(q * PI * 2) * v + 0.05 * v + 0.012 * Math.sin(t * 1.4 + u * 9) * v); });
  return T;
}
/* Dessous d'objet : un disque cerclé à la couleur de la rareté */
export function dessous(places) {
  const k = new Kit(8); k.varie = 0; for (const [x, y, rarete, s] of places) { k.tour('bois', '#3f2519', [[0.3 * s, 0], [0.3 * s, 0.025], [0.001, 0.03]], 24, x, y, 0.02, { sz: 0.55 }); k.eclat = rarete === 'commun' ? 1 : 1.5; k.tore(rarete === 'commun' ? 'metal' : 'lumineux', { rare: '#3f8cff', legendaire: '#ffb02e' }[rarete] || '#b8873f', 0.29 * s, 0.018, x, y + 0.03, 0.02, { rx: PI / 2, sy: 0.55, n: 28 }); k.eclat = 1; } const g = clore(k); allege(g, /./, /lumineux/); return g;
}

/* --- objet du jeu : quelques couches superposées lui donnent une vraie tranche (comme à la boutique). Pied en y = 0, milieu en x = 0 --- */
export function objet(E, cle, l, h) {
  const vif = E.visuel(cle).signe ? 0.95 : 1.42; const g = new THREE.Group(); const m = E.image(cle, 1); const N = 10; const q = new THREE.InstancedMesh(m.geometry, m.material, N); const o = new THREE.Object3D(); m.material.alphaTest = 0.5;
  for (let i = 0; i < N; i++) { o.position.z = (i - N + 1) * 0.0085; o.updateMatrix(); q.setMatrixAt(i, o.matrix); q.setColorAt(i, new THREE.Color().setScalar(i === N - 1 ? 1 : 0.34)); } q.castShadow = true; q.userData.menu = true; q.frustumCulled = false; g.add(q);
  const p = { groupe: g, h, l, eclat(f) { m.material.color.setScalar(vif * f); }, jeter() { q.geometry.dispose(); m.material.dispose(); q.dispose(); } }; const pose = ([a, b, c, d]) => { const s = Math.min(l / (c - a), h / (d - b)); q.scale.set(s, s, s); q.position.set(-((a + c) / 2 - 0.5) * s, ((b + d) / 2 - 0.5) * s + ((d - b) * s) / 2, 0.04); p.h = (d - b) * s; p.l = (c - a) * s; };
  pose([0, 0, 1, 1]); p.eclat(1); E.cadre(cle).then(pose); return p;
}

/* --- pièces posées sur le plateau : six piles, devant les objets ; le nombre suit la somme --- */
const MAX = 42; export const combien = (or) => (or <= 0 ? 0 : or <= 10 ? or : Math.min(MAX, Math.round(10 + (or - 10) / 2.5)));
export function tresor(r) {
  const k = new Kit(2); k.varie = 0; k.tour('metal', '#ffc23c', [[0.001, 0], [0.132, 0], [0.143, 0.012], [0.143, 0.036], [0.132, 0.049], [0.11, 0.042], [0.001, 0.038]], 22); const s = clore(k).children[0]; const m = new THREE.InstancedMesh(s.geometry, s.material, MAX); m.frustumCulled = false; m.castShadow = true; const q = hasard(12); const o = new THREE.Object3D();
  const X = [0, -0.27, 0.27, -0.14, 0.14, -0.42, 0.42]; const D = Array.from({ length: MAX }, (_, i) => { const p = i % 7; const e = p === 3 || p === 4; return [X[p] * (r / 0.9) + q(-0.016, 0.016), Math.floor(i / 7) * 0.05, (e ? 0.36 : 0.56 - Math.abs(X[p]) * 0.3) * (r / 0.9) + q(-0.015, 0.015), q(0, 6)]; });
  let vu = 0; const maj = (but, dt) => { if (vu !== but) { const d = but - vu; vu += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(14, Math.abs(d) * 4)); } m.count = Math.ceil(vu); m.visible = vu > 0; for (let i = 0; i < m.count; i++) { const [x, y, z, a] = D[i]; const u = Math.min(1, vu - i); o.position.set(x, y + (1 - u) * 0.9, z); o.rotation.set((1 - u) * 2, a, 0); o.scale.setScalar(Math.min(1, u * 3)); o.updateMatrix(); m.setMatrixAt(i, o.matrix); } m.instanceMatrix.needsUpdate = true; };
  return { mesh: m, maj };
}

/* --- le pacte : une feuille pendue entre les chaînes, scellée à la cire ; k de 0 (roulée, absente) à 1 (déroulée) --- */
export function pacte() {
  const G = new THREE.Group(); const l = 0.62; const h = 0.5; const t = dessin(320, 260, (x) => { const g = x.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#f8e9c4'); g.addColorStop(1, '#e8cd92'); x.fillStyle = g; x.fillRect(0, 0, 320, 260); x.strokeStyle = '#a5712f'; x.lineWidth = 6; x.strokeRect(14, 14, 292, 232); x.strokeStyle = '#7a532c'; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.moveTo(160, 118); x.bezierCurveTo(120, 60, 70, 60, 52, 44); x.bezierCurveTo(60, 104, 100, 130, 150, 134); x.bezierCurveTo(130, 150, 122, 168, 104, 178); x.bezierCurveTo(150, 182, 184, 168, 196, 138); x.bezierCurveTo(214, 132, 226, 120, 240, 122); x.bezierCurveTo(230, 104, 206, 98, 194, 108); x.bezierCurveTo(196, 74, 214, 58, 236, 40); x.bezierCurveTo(200, 44, 166, 70, 160, 118); x.closePath(); x.fillStyle = '#fffaf0'; x.fill(); x.stroke(); x.fillStyle = '#5d8a3a'; for (let i = 0; i < 4; i++) { x.beginPath(); x.ellipse(250 + i * 9, 122 + i * 9, 9, 4, 0.7 + (i % 2) * 1.2, 0, 7); x.fill(); } });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(l, h).translate(0, -h / 2, 0), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.32 })); f.castShadow = true; G.add(f);
  const rouleau = (y) => { const k = new Kit(3); k.cyl('chaume', '#ecd49a', 0.045, 0.045, l + 0.04, 14, 0, 0, 0, { rz: PI / 2 }); const g = clore(k); g.children.forEach((o) => o.geometry.center()); for (const s of [-1, 1]) { const b = new Kit(5); b.boule('metal', OR, 0.055, 0, 0, 0, { n: 12 }); const q = clore(b); q.position.x = s * (l / 2 + 0.05); g.add(q); } g.position.y = y; G.add(g); return g; }; rouleau(0); const bas = rouleau(-h);
  const c = new Kit(9); c.varie = 0; sceau(c, '#c22f2a', 0.13); const cire = clore(c); cire.position.z = 0.03; G.add(cire); const vu = { k: 0 };
  return { groupe: G, maj(but, dt) { vu.k += (but - vu.k) * (1 - Math.exp(-dt * 7)); const k = vu.k; G.visible = k > 0.02; f.scale.y = Math.max(0.02, k); bas.position.y = -h * k; cire.position.y = -h * k + 0.01; cire.scale.setScalar(Math.max(0.01, Math.min(1, (k - 0.6) * 2.6))); G.scale.setScalar(Math.min(1, 0.4 + k)); } };
}
/** Cachet de cire : galette aux bords irréguliers, creux marqué d'une étoile. Face vers +z. */
export function sceau(k, couleur, r) {
  const n = 30; const q = hasard(7); const P = Array.from({ length: n }, (_, i) => { const a = (i / n) * 2 * PI; const e = r * (1 + 0.07 * Math.sin(a * 3 + 1) + q(-0.025, 0.025)); return [Math.cos(a) * e, Math.sin(a) * e]; });
  k.plaque('cire', couleur, P, r * 0.3, 0, 0, 0, { bord: r * 0.1 }); k.tore('cire', coul(couleur).clone().multiplyScalar(0.72), r * 0.68, r * 0.055, 0, 0, r * 0.17, { n: 36 }); k.plaque('cire', coul(couleur).clone().lerp(new THREE.Color('#fff0d0'), 0.25), Array.from({ length: 10 }, (_, i) => { const a = PI / 2 + (i * PI) / 5; const e = r * (i % 2 ? 0.2 : 0.46); return [Math.cos(a) * e, Math.sin(a) * e]; }), r * 0.12, 0, 0, r * 0.24, { bord: r * 0.03 });
}

/* --- une lettre pendue à la corde par une pince : portrait et nom de l'équipe, cachet à sa couleur. Point d'accroche en (0, 0, 0) --- */
const photo = (url) => new Promise((ok) => { if (!url) { ok(null); return; } const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
const couper = (x, mot, large) => { if (x.measureText(mot).width <= large) return mot; let s = mot; while (s.length > 1 && x.measureText(`${s}…`).width > large) s = s.slice(0, -1); return `${s.trimEnd()}…`; };
export function lettre(team, { l = 1, h = 1.24, envoyee = false } = {}) {
  const G = new THREE.Group(); const W = 400; const Q = Math.round((W * h) / l); const t = dessin(W, Q); const { x } = t.userData; const c = team?.color || '#b08a4a'; const nom = team?.name || '?';
  const peindre = (corps, echarpe) => {
    const g = x.createLinearGradient(0, 0, W * 0.3, Q); g.addColorStop(0, envoyee ? '#f1ead8' : '#fbecc6'); g.addColorStop(1, envoyee ? '#d6c6a4' : '#e6c587'); x.fillStyle = g; x.fillRect(0, 0, W, Q); const r = hasard(nom.length * 7 + 3); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(120,70,20,${r(0.02, 0.07)})`; x.beginPath(); x.arc(r(0, W), r(0, Q), r(4, 34), 0, 7); x.fill(); }
    x.strokeStyle = '#8a5a26'; x.lineWidth = 10; x.strokeRect(5, 5, W - 10, Q - 10); x.lineWidth = 3; x.strokeRect(20, 20, W - 40, Q - 40);
    const R = 90; const cx = W / 2; const cy = 128; x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fillStyle = c; x.fill(); const d = x.createRadialGradient(cx - 30, cy - 40, 10, cx, cy, R); d.addColorStop(0, '#ffffff70'); d.addColorStop(1, '#00000050'); x.fillStyle = d; x.fill(); x.clip();
    if (corps) { x.drawImage(corps, cx - 97, cy - 90, 194, 194); if (echarpe) x.drawImage(echarpe, cx - 97, cy - 90, 194, 194); } else { x.font = "128px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(team?.emoji || '?', cx, cy + 8); } x.restore();
    x.lineWidth = 9; x.strokeStyle = '#c98f35'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); x.lineWidth = 3; x.strokeStyle = '#fff0bf'; x.beginPath(); x.arc(cx, cy, R - 1, 0, 7); x.stroke();
    x.fillStyle = '#4a2410'; x.textAlign = 'center'; x.textBaseline = 'middle'; const mots = nom.split(' '); const large = W - 54; let taille = 70; const lignes = [];
    for (; taille >= 50; taille -= 4) { x.font = `400 ${taille}px 'Lilita 3D',sans-serif`; lignes.length = 0; for (const m of mots) { const s = lignes.length ? `${lignes.at(-1)} ${m}` : m; if (lignes.length && x.measureText(s).width <= large) lignes[lignes.length - 1] = s; else lignes.push(m); } if (lignes.length <= (taille > 56 ? 2 : 3) && lignes.every((s) => x.measureText(s).width <= large)) break; } taille = Math.max(taille, 50); x.font = `400 ${taille}px 'Lilita 3D',sans-serif`; x.lineWidth = 1.6; x.strokeStyle = '#4a2410';
    if (lignes.length > 3) lignes.splice(2, lignes.length, lignes.slice(2).join(' ')); lignes.forEach((s, i) => { const m = couper(x, s, large); const y = 310 + (i - (lignes.length - 1) / 2) * taille; x.fillText(m, W / 2, y); x.strokeText(m, W / 2, y); }); t.needsUpdate = true;
  };
  peindre(); const p = portrait(team?.character); const perso = characterById(team?.character);
  Promise.all([photo(p?.corps || perso?.body), photo(p?.echarpe || perso?.scarf)]).then(([a, b]) => { if (!a) return; let e = null; if (b) { e = document.createElement('canvas'); e.width = a.width; e.height = a.height; const y = e.getContext('2d'); y.drawImage(b, 0, 0, e.width, e.height); y.globalCompositeOperation = 'multiply'; y.fillStyle = c; y.fillRect(0, 0, e.width, e.height); y.globalCompositeOperation = 'destination-in'; y.drawImage(b, 0, 0, e.width, e.height); } peindre(a, e); });
  const g = new THREE.PlaneGeometry(l, h, 10, 14); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = P.getX(i) / (l / 2); const v = (P.getY(i) / h + 0.5); P.setZ(i, 0.05 * u * u * (1 - v * 0.6) + 0.1 * Math.max(0, 0.16 - v) * 6 * (0.6 + 0.4 * u)); P.setY(i, P.getY(i) - h / 2 + 0.05); } g.computeVertexNormals();
  const matiere = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: THREE.DoubleSide, color: envoyee ? '#c9c0b6' : '#dccfb8', emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.06 }); const f = new THREE.Mesh(g, matiere); f.castShadow = f.receiveShadow = true; G.add(f);
  const k = new Kit(4); k.varie = 0.03; for (const s of [-0.24, 0.24]) { k.boite('bois', '#d9a468', 0.075, 0.24, 0.05, s * l, -0.09, 0.045); k.boite('bois', '#c28d52', 0.075, 0.24, 0.05, s * l, -0.09, -0.02); k.tore('metal', '#e6e0ea', 0.05, 0.014, s * l, 0.04, 0.014, { ry: PI / 2, n: 12 }); }
  k.pousse(l * 0.39, -h + 0.1, 0.17, 0, 0.92); for (const e of [-1, 1]) k.plaque('tissu', coul(c).clone().multiplyScalar(0.7), [[-0.045, 0], [0.045, 0], [0.05, -0.27], [0, -0.225], [-0.05, -0.27]], 0.012, e * 0.055, 0, -0.012 + e * 0.006, { rz: e * 0.22, bord: 0.003 }); sceau(k, coul(c).clone().multiplyScalar(0.8), 0.165); k.tire(); G.add(clore(k));
  return { groupe: G, eclat(v) { matiere.emissiveIntensity = 0.06 + v; }, jeter() { t.dispose(); g.dispose(); matiere.dispose(); }, l, h };
}
