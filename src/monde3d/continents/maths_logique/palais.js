/* LE PALAIS DU BOULIER GÉANT (origine : milieu du bâtiment, au niveau de la terrasse ; façade vers +z).
   PRINCIPE DU BOULIER. Six tringles, dix boules par tringle. De bas en haut : unités, dizaines, centaines, milliers, dizaines
   et centaines de mille. Une boule ne compte que si elle est poussée à GAUCHE : elle vaut alors 1, 10, 100… selon sa tringle ; les
   boules rangées à droite ne comptent pas. Le tableau de gauche écrit le chiffre de chaque tringle : de haut en bas, il se lit
   comme le nombre écrit de gauche à droite. Le nombre augmente de 1 à chaque pas. Quand la dixième boule d'une tringle rejoint
   les neuf autres, dix unités sont aussitôt ÉCHANGÉES contre une dizaine : les dix boules repartent, une seule glisse sur la
   tringle du dessus (la retenue). Entre les deux gestes, dix unités et une dizaine valent autant : le total reste juste.
   Départ : 314 150, pour passer par 314 159, les premiers chiffres de π. */
import { THREE, lisse, coul, mat as matiere } from '../../socle/index.js';
import { Kit, C, PI, tore, barre, colonne, fenetre, porte, marches, balustrade, croupe, ecrire } from './communs.js';
export const BOULIER = { tringles: 6, boules: 10, depart: 314150, pas: 3.2, x0: -2.25, x1: 3.3, y0: 3.86, pasY: .7, larg: .43, z: 1.72 };
const B = BOULIER, COULEURS = ['#e8501f', '#ffbe1c', '#19a5b2', '#f58220', '#e6dfcb', '#0f7f9c']; // de haut en bas
export const nombre = t => B.depart + Math.floor(t / B.pas);
/* Combien de boules à gauche sur la tringle r (0 = unités), et le mouvement en cours. Rend une position de 0 (droite) à 1 (gauche) pour la boule j (0 = la plus à gauche). */
function boule(t, r, j) {
  const n = nombre(t), q = (t / B.pas - Math.floor(t / B.pas)) * B.pas, d = v => Math.floor(v / 10 ** r) % 10, a = d(n - 1), b = d(n); if (a === b) return j < b ? 1 : 0;
  const debut = r * .75; // chaque retenue attend la précédente
  if (b === a + 1) return j < a ? 1 : j === a ? lisse(debut, debut + .5, q) : 0; // une boule de plus
  return j < 9 ? 1 - lisse(debut + .65, debut + 1.2, q) : q < debut + .58 ? lisse(debut, debut + .5, q) : 1 - lisse(debut + .65, debut + 1.2, q); // 9 → 10 → échange
}
export function palais(k) {
  k.varie = .035; const F = .75; // hauteur du soubassement
  /* soubassement, marches */
  k.boite('pierre', C.ombre, 10.7, 1.3, 5.3, 0, -1.2, 0); k.boite('pierre', C.pierre, 10.4, F, 5, 0, 0, 0); k.boite('lisse', C.blanc, 10.7, .1, 5.3, 0, F - .08, 0); k.boite('lisse', C.blanc, 10.6, .12, 5.2, 0, .05, 0);
  k.dans(0, -.8, 2.5, 0, 1, () => { marches(k, 3.7, 4.3, F + .86, 2.05, 9, { bas: .5 }); for (const s of [-1, 1]) { k.plaque('pierre', C.pierre, [[0, -.4], [0, F + .82], [-.35, F + .82], [-2, .3], [-2.2, .3], [-2.2, -.4]], .34, s * 2.25, 0, 0, { ry: PI / 2 }); barre(k, 'lisse', C.blanc, [s * 2.25, F + .88, .3], [s * 2.25, .36, 2.02], .11, 4); k.boite('pierre', C.pierre, .56, .95, .56, s * 2.27, -.35, 2.2); k.boite('lisse', C.blanc, .68, .1, .68, s * 2.27, .58, 2.2); k.add('lisse', new THREE.IcosahedronGeometry(.3, 0), s < 0 ? C.jaune : C.orange, { x: s * 2.27, y: .93, z: 2.2, ry: .4 }); } });
  /* rez-de-chaussée : murs, arcades, portique */
  k.boite('platre', C.clair, 7.8, 2, 3.4, 0, F, -.55); k.boite('pierre', C.pierre, 7.95, .42, 3.55, 0, F, -.55); for (const x of [-3.05, -1.75, 1.75, 3.05]) k.dans(x, F + .55, 1.16, 0, 1, () => fenetre(k, .56, 1.05)); k.dans(0, F + .02, 1.17, 0, 1, () => { porte(k, 1.05, 1.62); });
  for (const x of [-3.75, -2.4, -1.05, 1.05, 2.4, 3.75]) colonne(k, x, F, 2.05, 2, .15); for (const s of [-1, 1]) for (const z of [.5, -.8]) k.dans(s * 3.9, F + .55, z, s * PI / 2, 1, () => fenetre(k, .5, 1));
  /* entablement : frise des dix chiffres */
  k.boite('lisse', C.blanc, 8.35, .16, 3.65, 0, F + 1.98, .55); k.boite('lisse', C.petrole, 8.15, .4, 3.5, 0, F + 2.12, .55); k.boite('lisse', C.blanc, 8.55, .1, 3.85, 0, F + 2.5, .55); for (let i = 0; i < 10; i++) { ecrire(k, 'lisse', C.jaune, i, .29, { x: -3.6 + i * .8, y: F + 2.18, z: 2.32, p: .04, e: .17 }); if (i < 9) k.boite('lisse', C.canard, .05, .4, .05, -3.2 + i * .8, F + 2.12, 2.3); }
  /* corps du boulier : mur de fond bleu pétrole, cadre de bois, montants de pierre */
  const Y = F + 2.6, H = 4.95; k.boite('pierre', C.pierre, 7.9, H, 2.5, 0, Y, .1); k.boite('lisse', C.petrole, 6.9, 4.7, .06, .1, Y + .14, 1.36); k.boite('lisse', C.nuit, 5.95, 4.56, .05, .52, Y + .2, 1.41);
  for (const [x, l] of [[-3.72, .34], [-2.55, .2], [3.68, .34]]) { k.boite('bois', C.bois, l, H - .12, .62, x, Y, 1.62); k.boite('metal', C.laiton, l + .05, .09, .66, x, Y + .25, 1.62); k.boite('metal', C.laiton, l + .05, .09, .66, x, Y + H - .5, 1.62); }
  for (const y of [Y, Y + H - .34]) k.boite('bois', C.bois, 7.75, .32, .66, 0, y, 1.62); for (const s of [-1, 1]) for (const y of [Y + .16, Y + H - .18]) k.add('metal', new THREE.OctahedronGeometry(.13), C.laiton, { x: s * 3.7, y, z: 1.97 });
  for (let r = 0; r < B.tringles; r++) { const y = B.y0 + r * B.pasY + .18; k.cyl('metal', C.laiton, .035, .035, 6.1, 8, .56, y - 3.05, B.z, { rz: PI / 2 }); k.boite('lisse', C.nuit, .82, .6, .1, -3.13, y - .3, 1.52); k.boite('metal', C.laitonF, .88, .03, .12, -3.13, y - .345, 1.53); }
  /* façade arrière : deux rangs de fenêtres, bandeau, porte de service */
  for (const x of [-2.8, -1.4, 0, 1.4, 2.8]) for (const [y, h] of [[Y + .75, 1.2], [Y + 2.85, 1.2]]) k.dans(x, y, -1.15, PI, 1, () => fenetre(k, .56, h)); k.boite('lisse', C.blanc, 7.95, .1, .12, 0, Y + 2.35, -1.19); k.boite('lisse', C.jaune, 7.95, .06, .1, 0, Y + 2.45, -1.18);
  for (const x of [-2.8, -1.5, 1.5, 2.8]) k.dans(x, F + .6, -2.25, PI, 1, () => fenetre(k, .5, 1)); k.dans(0, F + .02, -2.26, PI, 1, () => porte(k, .8, 1.35, { bois: C.orange }));
  /* corniche et grand toit */
  k.boite('lisse', C.blanc, 8.3, .14, 3.1, 0, Y + H - .02, .28); k.boite('lisse', C.jaune, 8.1, .13, 2.95, 0, Y + H + .1, .28); k.boite('lisse', C.blanc, 8.5, .1, 3.3, 0, Y + H + .22, .28); for (let i = 0; i < 21; i++) k.boite('lisse', C.blanc, .16, .12, .14, -3.9 + i * .39, Y + H - .14, 1.86); k.dans(0, 0, .28, 0, 1, () => croupe(k, 8.55, 3.3, 1.2, Y + H + .34, { faite: 2.6, epis: .5 }));
  /* fronton central : le signe π dans un disque */
  k.dans(0, Y + H + .3, 1.95, 0, 1, () => { k.plaque('lisse', C.blanc, [[-1.05, 0], [1.05, 0], [0, 1.05]], .3, 0, 0, 0); k.cyl('lisse', C.petrole, .34, .34, .08, 24, 0, .36 - .04, .17, { rx: PI / 2 }); tore(k, 'metal', C.laiton, .34, .035, 0, .36, .21, { n: 24 }); ecrire(k, 'metal', C.laiton, 'π', .36, { y: .19, z: .24, p: .05, e: .17 }); for (const s of [-1, 1]) barre(k, 'tuile', C.canard, [s * 1.18, -.02, .02], [0, 1.16, .02], .09, 4); });
  /* tours d'angle à toit pyramidal */
  for (const s of [-1, 1]) k.dans(s * 4.55, 0, .3, 0, 1, () => {
    k.boite('pierre', C.pierre, 1.5, .6, 1.5, 0, F, 0); k.boite('platre', C.clair, 1.32, 6.4, 1.32, 0, F, 0); for (const X of [-1, 1]) for (const Z of [-1, 1]) k.boite('lisse', C.blanc, .2, 6.4, .2, X * .61, F, Z * .61); for (const y of [F + 2.1, F + 4.3]) { k.boite('lisse', C.blanc, 1.52, .12, 1.52, 0, y, 0); k.boite('lisse', C.jaune, 1.44, .07, 1.44, 0, y + .12, 0); }
    for (const [y, h] of [[F + .75, .95], [F + 2.65, 1.15], [F + 4.75, 1]]) { k.dans(0, y, .67, 0, 1, () => fenetre(k, .36, h)); k.dans(s * .67, y, 0, s * PI / 2, 1, () => fenetre(k, .36, h)); }
    const T = F + 6.3; k.boite('lisse', C.blanc, 1.62, .14, 1.62, 0, T, 0); k.boite('lisse', C.petrole, 1.46, .22, 1.46, 0, T + .14, 0); k.boite('lisse', C.blanc, 1.74, .12, 1.74, 0, T + .34, 0); croupe(k, 1.8, 1.8, 2.1, T + .54, { epis: .7 }); });
  /* balcons du palier, vases */
  for (const s of [-1, 1]) { balustrade(k, s * 5.12, 2.45, s * 2.55, 2.45, F, F); balustrade(k, s * 5.12, 2.45, s * 5.12, 1.25, F, F, { bouts: false }); }
}
/* Parties mobiles : les 60 boules (une seule passe de dessin) et les six chiffres écrits */
export function mecanismeBoulier() {
  const g = new THREE.Group(); g.userData.vif = true; const k = new Kit(3); k.varie = 0; const b = new THREE.SphereGeometry(1, 16, 11), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), h = Math.hypot(y, z) || 1, q = Math.pow(h, .8) / h; p.setXYZ(i, x * .205, y * q * .315, z * q * .315); } b.computeVertexNormals(); k.add('lisse', b, '#ffffff');
  const forme = k.groupe().children[0], n = B.tringles * B.boules, m = new THREE.InstancedMesh(forme.geometry, forme.material, n), M = new THREE.Matrix4(), c = new THREE.Color(); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
  for (let r = 0; r < B.tringles; r++) for (let j = 0; j < B.boules; j++) { c.copy(coul(COULEURS[B.tringles - 1 - r])); if (j > 4) c.multiplyScalar(.8); m.setColorAt(r * 10 + j, c); } g.add(m);
  /* chiffres : les traits de chaque chiffre sont prêts, on recopie ceux qu'il faut */
  const TR = Array.from({ length: 10 }, (_, d) => { const q = new Kit(5); q.varie = 0; ecrire(q, 'lisse', '#fff', d, .46, { p: .05, e: .17 }); return q.lots.lisse; }), max = Math.max(...TR.map(l => l.p.length)), geo = new THREE.BufferGeometry(), P = new Float32Array(max * 6), N = new Float32Array(max * 6), K = new Float32Array(max * 6), cj = coul(C.jaune); for (let i = 0; i < K.length; i += 3) { K[i] = cj.r * 1.35; K[i + 1] = cj.g * 1.35; K[i + 2] = cj.b * 1.35; }
  geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.BufferAttribute(K, 3)); const ch = new THREE.Mesh(geo, matiere('lumineux')); ch.frustumCulled = false; g.add(ch);
  let vu = -1; const aff = v => { if (v === vu) return; vu = v; P.fill(0); for (let r = 0; r < B.tringles; r++) { const l = TR[Math.floor(v / 10 ** r) % 10], o = r * max, y = B.y0 + r * B.pasY + .18 - .23; for (let i = 0; i < l.p.length; i += 3) { P[o + i] = l.p[i] - 3.13; P[o + i + 1] = l.p[i + 1] + y; P[o + i + 2] = l.p[i + 2] + 1.61; } N.set(l.n, o); } geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; };
  const maj = t => { for (let r = 0; r < B.tringles; r++) for (let j = 0; j < B.boules; j++) { const u = boule(t, r, j), xg = B.x0 + j * B.larg + .02, xd = B.x1 - (B.boules - 1 - j) * B.larg; m.setMatrixAt(r * 10 + j, M.makeTranslation(xd + (xg - xd) * u, B.y0 + r * B.pasY + .18, B.z)); } m.instanceMatrix.needsUpdate = true; aff(nombre(t)); }; maj(0);
  return { g, maj, lire: t => Array.from({ length: B.tringles }, (_, r) => Array.from({ length: 10 }, (_, j) => boule(t, r, j)).reduce((a, b) => a + b, 0)) };
}
