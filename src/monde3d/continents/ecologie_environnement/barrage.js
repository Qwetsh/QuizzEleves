/* LE BARRAGE-VOÛTE : bombé vers l'amont, l'eau de la retenue l'appuie contre les rives. Conduite forcée, usine, canal de fuite,
   et passe à poissons : des bassins en escalier que les truites remontent un par un. */
import { THREE, eaux, cascade, fumee, allege, mix, lisse, piton } from '../../socle/index.js';
import { Kit, C, PI, sin, cos, max, round, rev, nappe, barre, tige, fenetre, porte, toitVert, panneau, SUD } from './communs.js';
import { BAR, RETENUE, zBar, L } from './plan.js';
import { respire } from '../../socle/respire.js';
const { R, A, crete: Y1, eau: YE } = BAR, CX = BAR.x, CZ = BAR.z + BAR.R, Y0 = -.3, sur = (a, r, y) => [CX + sin(a) * r, y, CZ - cos(a) * r], ep = y => mix(1.15, .4, lisse(Y0, Y1, y) ** .8);
export const VANNES = [-.2, .2], LV = .085; // angles des deux passes d'évacuation des crues, demi-largeur angulaire
export function barrage(k) {
  const n = allege() ? 18 : 40, SE = YE - .12, trou = a => VANNES.some(v => Math.abs(a - v) < LV), c = '#e9e2d0', arc = (a0, a1, r0, y0, r1, y1, m = 'platre', co = c, q = n) => { const nn = max(2, round(q * (a1 - a0) / (2 * A))); k.add(m, nappe((u, v) => { const a = mix(a0, a1, u), y = mix(y0, y1, v); return sur(a, mix(r0, r1, v), y); }, nn, 1), co); };
  /* parement aval (visible), amont et couronnement, entre les passes */
  const H = [Y0, .5, 1.3, 2.1, 2.9, SE]; for (let i = 0; i + 1 < H.length; i++) arc(-A, A, R - ep(H[i]), H[i], R - ep(H[i + 1]), H[i + 1], 'platre', i % 2 ? '#e3dbc6' : c); for (const y of H.slice(1, 5)) arc(-A, A, R - ep(y) - .016, y - .015, R - ep(y) - .016, y + .02, 'lisse', '#c2b89f'); // reprises de bétonnage
  const B = [-A, VANNES[0] - LV, VANNES[0] + LV, VANNES[1] - LV, VANNES[1] + LV, A]; for (const [i, j] of [[0, 1], [2, 3], [4, 5]]) { const a = B[i], b = B[j]; arc(a, b, R - ep(SE), SE, R - ep(Y1), Y1); for (const q of [a, b]) k.add('platre', nappe((u, v) => sur(q, R - ep(SE) * u + .1 * (1 - u), mix(SE, Y1, v)), 1, 1, q === a), '#d5ccb6'); arc(b, a, R + .1, SE - .6, R + .1, Y1); }
  arc(-A - .03, A + .03, R + .14, Y1, R - ep(Y1) - .12, Y1, 'platre', '#d9cfb8'); arc(A + .03, -A - .03, R + .14, Y1 - .13, R + .14, Y1); arc(-A - .03, A + .03, R - ep(Y1) - .12, Y1 - .13, R - ep(Y1) - .12, Y1, 'platre', '#f5efe0'); arc(A, -A, R - ep(Y1) - .12, Y1 - .13, R - ep(Y1), Y1 - .13); // chemin de couronne en encorbellement
  for (const v of VANNES) for (const s of [-1, 1]) { const [x, , z] = sur(v + s * (LV + .012), R - .2, 0); k.boite('platre', '#f5efe0', .16, 1.05, .62, x, SE - .25, z, -v); } // piles
  for (const v of VANNES) { const [x, , z] = sur(v, R - .12, 0); k.boite('metal', C.jaune, .6, .3, .05, x, SE + .28, z, -v); for (const s of [-1, 1]) k.boite('metal', C.grisF, .03, .5, .03, x + s * .2, SE + .3, z, -v); }
  tourneArc(-A, A, allege() ? 12 : 26, (a, i, m) => { for (const r of [R + .08, R - ep(Y1) - .06]) { const p = sur(a, r, Y1); k.boite('metal', C.blanc, .03, .3, .03, ...p, -a); if (i < m) { const a2 = a + 2 * A / m; for (const h of [.15, .29]) barre(k, 'metal', C.blanc, [p[0], Y1 + h, p[2]], [sur(a2, r, 0)[0], Y1 + h, sur(a2, r, 0)[2]], .022); } } });
  for (const a of [-.62, 0, .62]) { const p = sur(a, R - .52, Y1); k.boite('metal', C.grisF, .04, .62, .04, ...p, -a); k.eclat = 1.8; k.boite('lumineux', '#fff0c4', .11, .05, .09, p[0], Y1 + .6, p[2] - .03, -a); }
  /* échelle de niveau, en décimètres rouges et blancs, sur la rive droite */
  { const a = .5; for (let i = 0; i < 9; i++) { const y = 1.55 + i * .22, p = sur(a, R - ep(y) - .035, y); k.boite('lisse', i % 2 ? C.rouge : '#ffffff', .15, .215, .05, ...p, -a, -.12); } }
  /* tour de prise d'eau dans la retenue, et passerelle */
  k.dans(CX - 2.15, 0, zBar(CX - 2.15) - .55, .2, 1, () => { k.boite('platre', c, .8, Y1 - 1.6 + .02, .72, 0, 1.6, 0); k.boite('planches', C.bois, .74, .56, .66, 0, Y1, 0); fenetre(k, 0, Y1 + .16, .3, .26, { z: .33 }); toitVert(k, .74, .66, Y1 + .56, { graine: 4, deb: .1, e: .1 }); });
  /* appuis : gros blocs de béton contre les rives */
  for (const s of [-1, 1]) { const p = sur(s * (A + .02), R - .35, 0); k.boite('platre', '#d9cfb8', .8, Y1 + .55, 1.25, p[0] + s * .22, -.45, p[2] + .1, -s * .5); }
}
const tourneArc = (a, b, n, f) => { for (let i = 0; i <= n; i++) f(mix(a, b, i / n), i, n); };
/* La retenue : nappe d'eau du socle, recadrée pour s'arrêter contre le parement amont */
export async function retenue(ile, couleurs) {
  const g = new THREE.Group(), H = ile.hauteur; await respire(); eaux({ groupe: g, graine: 3, hauteur: H, rivieres: [], lacs: [{ ...RETENUE, rx: RETENUE.rx * 1.02, rz: RETENUE.rz * 1.06 }] }, { ...couleurs, berges: false });
  await respire(); for (const m of g.children) { await respire(); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { await respire(); const x = p.getX(i), z = p.getZ(i), d = x - BAR.x, m1 = Math.abs(d) < 3.75 ? zBar(x) - .06 : -7.05; if (z > m1) p.setZ(i, m1); } p.needsUpdate = true; } ile.groupe.add(g);
}
/* Eau qui déverse par les deux passes : glisse sur le parement puis tombe dans la fosse */
export async function deversoirs(ile, couleurs) { await respire(); for (const v of VANNES) { await respire(); const p = sur(v, R - ep(YE) + .02, YE - .04); cascade(ile.groupe, { x: p[0], y: p[1], z: p[2], dx: -sin(v), dz: cos(v), largeur: .8, hauteur: 6.6, jet: 1.3, brume: false, graine: v > 0 ? 2 : 1, ...couleurs }); fumee(ile.groupe, p[0] - sin(v) * .85, .4, p[2] + cos(v) * .85, { taille: .3, monte: .3, n: 8, opacite: .2, couleur: '#ffffff' }); } } // embruns là où l'eau frappe la fosse
/* Conduite forcée : descend de la rive gauche à l'usine */
export async function conduite(k, H) {
  const P = [[-14.7, 3.1, -8.1], [-14.95, 2.75, -7.3], [-15.1, 1.7, -6.5], [-15.2, .95, -5.9], [-15.2, .75, -5.2]]; await respire(); tige(k, 'metal', C.bleu, P, .25, .25, 18, 14); await respire(); const cv = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)));
  await respire(); for (const t of [.12, .34, .56, .78]) { await respire(); const p = cv.getPoint(t), d = cv.getTangent(t); k.tore('metal', C.blanc, .27, .035, p.x, p.y, p.z, { rx: Math.asin(-d.y), ry: Math.atan2(d.x, d.z), n: 16 }); k.boite('platre', C.beton, .62, p.y - H(p.x, p.z) + .3, .24, p.x, H(p.x, p.z) - .4, p.z); }
  await respire(); k.dans(-14.7, 3.1, -8.3, .1, 1, () => { k.boite('platre', C.beton, .9, .9, .5, 0, -.5, 0); });
}
/* Usine : soubassement de béton, bardage clair, grande baie qui laisse voir l'alternateur, toit planté */
export function usine(k) {
  k.eclat = 1.35; k.boite('platre', C.beton, 3.1, .8, 2.1, 0, -.45, 0); k.boite('planches', C.bois, 2.9, 1.3, 1.9, 0, .35, 0); k.boite('lisse', C.blanc, 3, .1, 2, 0, 1.6, 0); toitVert(k, 2.9, 1.9, 1.7, { graine: 8 });
  const z = .95; k.boite('lisse', C.blanc, 1.72, 1.06, .06, -.35, .42, z); k.boite('lisse', '#26333c', 1.58, .92, .04, -.35, .49, z + .015); // la baie, derrière : l'alternateur
  k.boite('lisse', '#3e5563', 1.5, .1, .03, -.35, .5, z + .03); for (const s of [-1, 1]) k.boite('lisse', C.blanc, .03, .92, .04, -.35 + s * .4 * 1.32, .49, z + .06);
  porte(k, 1, .5, .9, { z, c: C.bleuF, y: .3 }); k.boite('platre', C.beton, .8, .3, .5, 1, -.05, z + .25); k.boite('platre', C.beton, .8, .16, .3, 1, -.05, z + .62);
  for (const Z of [-.45, .35]) { k.boite('lisse', C.blanc, .06, .5, .52, 1.46, .72, Z); k.boite('lumineux', C.lueur, .03, .4, .42, 1.49, .77, Z); k.boite('lisse', C.blanc, .05, .4, .025, 1.495, .77, Z); } for (const Z of [-.45, .35]) { k.boite('lisse', C.blanc, .06, .5, .52, -1.46, .72, Z); k.boite('lumineux', C.lueur, .03, .4, .42, -1.49, .77, Z); }
  k.dans(-.4, 1.82, 0, 0, 1, () => { k.cyl('metal', C.alu, .13, .13, .26, 12, .95, 0, .3); k.cone('metal', C.alu, .19, .1, 12, .95, .3, .3); }); k.pousse(-.35, 2.16, -.2, SUD - L.usine[2], 1, .5); panneau(k, 1.5, .8, 3, 2); k.tire(); k.boite('metal', C.gris, 1.4, .3, .05, -.35, 1.82, -.42); k.boite('metal', C.gris, 1.4, .1, .05, -.35, 1.82, .05);
  /* transformateur derrière sa clôture */
  k.dans(-2.15, 0, .3, 0, 1, () => { k.boite('platre', C.beton, 1, .14, 1.1, 0, -.06, 0); k.boite('lisse', '#6f8f7c', .5, .52, .62, 0, .08, 0); for (let i = 0; i < 5; i++) k.boite('lisse', '#5b7a68', .09, .4, .05, .3, .14, -.24 + i * .12); for (const Z of [-.18, 0, .18]) { for (let i = 0; i < 4; i++) k.cyl('lisse', '#b5653c', .035, .045, .035, 8, 0, .6 + i * .045, Z); k.cyl('metal', C.gris, .012, .012, .1, 5, 0, .78, Z); } });
}
export const alternateur = () => { const g = new THREE.Group(), k = new Kit(14); k.varie = 0; k.cyl('lisse', C.jaune, .33, .33, .05, 24, 0, -.025, 0, { rx: PI / 2 }); k.cyl('lisse', C.blanc, .1, .1, .09, 12, 0, -.045, .01, { rx: PI / 2 }); for (let i = 0; i < 6; i++) k.boite('lisse', C.orange, .07, .2, .06, sin(i * PI / 3) * .21, cos(i * PI / 3) * .21 - .1 + .025, .025, 0, 0, -i * PI / 3); g.add(k.groupe({ ombre: false })); return g; };
/* Passe à poissons : deux volées de bassins. Rend les bassins [x, y de l'eau, z] de l'aval vers l'amont. */
const PAS = .32; // chute entre deux bassins
export const bassins = () => { const B = []; for (let i = 0; i < 5; i++) B.push([-7.75 + i * .68, .42 + i * .32, -4.95]); B.push([-4.5, 2.02, -5.4]); for (let i = 0; i < 5; i++) B.push([-5.03 - i * .62, 2.34 + i * .3, -6.05]); return B; };
export async function passe(k, ev) {
  await respire(); const B = bassins(), mur = '#e6dfcd', W = .62; await respire(); B.forEach(([x, y, z], i) => { const tour = i === 5, l = i < 5 ? .68 : tour ? .74 : .62, p = tour ? 1.75 : W + .14, Z = tour ? -5.48 : z; if (i <= 5) k.boite('platre', '#d3c9b2', l, y + .5, p, x, -.6, Z); else { k.boite('platre', '#d3c9b2', l + .02, .42, p, x, y - .5, Z); k.boite('platre', mur, .2, y + .1, .5, x - .2, -.55, Z); k.boite('platre', mur, .34, .12, .62, x - .2, y - .56, Z); }
    for (const s of [-1, 1]) if (!tour) { k.boite('platre', mur, l + .02, .3, .08, x, y - .14, Z + s * (W / 2 + .03)); } else { k.boite('platre', mur, .08, .3, p, x + .36, y - .14, Z); k.boite('platre', mur, l, .3, .08, x, y - .14, Z + s * (p / 2 - .03)); }
    const x0 = x - (i < 5 ? l / 2 : -l / 2), am = i < 5 ? -1 : 1; ev.plat(k, l - .02, tour ? p - .1 : W, x, y, Z, { vite: .35, ecume: .12 });
    if (tour) { k.boite('platre', mur, .08, .3, .92, x - .34, y - .14, -5.5); ev.pose(k, (u, v) => [x - .37 - .16 * v, y + .02 - PAS * v ** 1.5, -4.95 + (u - .5) * .3], 2, 5, { vite: 1.6, ecume: .75, large: .3, long: .5 }); return; }
    /* cloison à échancrure : le poisson passe par le creux */ const xc = x0; for (const [zz, pp, hh] of [[Z - .23, .16, .12], [Z + .23, .16, .12], [Z, .32, -.02]]) k.boite('platre', mur, .07, .3 + hh, pp, xc, y - .25, zz); const chute = i === 0 ? .3 : .32;
    ev.pose(k, (u, v) => [xc + am * (.02 + .17 * v), y + .035 - chute * v ** 1.5, Z + (u - .5) * .3], 2, 5, { vite: 1.6, ecume: .75, large: .3, long: .5 }); });
  await respire(); { const [x, y, z] = B.at(-1); await respire(); k.boite('platre', '#d3c9b2', .7, y + .5, .8, x - .62, -.6, z - .3); await respire(); ev.plat(k, .62, 1.9, x - .6, y + .03, z - .75, { vite: .35, ecume: .1 }); await respire(); for (const s of [-1, 1]) k.boite('platre', mur, .08, .32, 1.9, x - .6 + s * .34, y - .12, z - .75); await respire(); k.boite('platre', mur, .7, .32, .08, x - .6, y - .12, z + .36); }
  /* entrée du bas : un chenal de plain-pied avec la rivière, d'où montent les poissons */
  await respire(); ev.plat(k, 1.75, .5, -8.92, .135, -4.95, { vite: .5, ecume: .16 }); await respire(); for (const s of [-1, 1]) k.boite('platre', mur, 1.25, .5, .09, -8.68, -.2, -4.95 + s * .3);
  await respire(); for (let i = 0; i < 5; i++) { await respire(); const [x, y, z] = B[i]; k.boite('metal', C.blanc, .025, .46, .025, x, y, z + .37); if (i) { const b = B[i - 1]; barre(k, 'metal', C.blanc, [b[0], b[1] + .44, b[2] + .37], [x, y + .44, z + .37], .025); } }
}
/* Truite : corps fuselé, dos brun-vert, flanc clair, points rouges */
export const truite = () => { const k = new Kit(15); k.varie = 0; rev(k, 'galet', '#8a7d45', [[0, -.17], [.03, -.13], [.047, -.03], [.04, .06], [.018, .13], [0, .15]], 9, 0, 0, 0, { rx: PI / 2, sx: .62, doux: true }); rev(k, 'galet', '#e8d9a8', [[0, -.15], [.028, -.12], [.043, -.03], [.036, .06], [.012, .12]], 9, 0, -.008, 0, { rx: PI / 2, sx: .6, doux: true }); for (const s of [-1, 1]) { k.boule('lisse', '#1c1a16', .007, s * .021, .008, -.125, { n: 5 }); for (const z of [-.05, .0, .05]) k.boule('lisse', '#d8432f', .006, s * .028, .006, z, { n: 4 }); } k.plaque('galet', '#a0743c', [[0, 0], [.07, .055], [.05, 0], [.07, -.055]], .008, 0, 0, .13, { ry: -PI / 2 }); k.plaque('galet', '#8a7d45', [[-.04, 0], [.03, 0], [.02, .045]], .006, 0, .04, 0, { ry: -PI / 2 }); return k.groupe(); };
/* Rochers de la source qui alimente la retenue, flotteurs orange qui gardent les barques loin des vannes */
export async function source(k, H) { await respire(); piton(k, -14.9, 3.3, -11, 1.05, 3.1, { couleur: '#a99c8a', couleur2: '#7c7470', mousse: '#77a83f' }); await respire(); piton(k, -13.7, 3.4, -11.6, .8, 2.3, { couleur: '#b3a691', couleur2: '#7c7470', mousse: '#77a83f' }); await respire(); piton(k, -16.2, 3.5, -10, .8, 1.7, { couleur: '#a99c8a', couleur2: '#7c7470', mousse: '#77a83f' }); }
/* Rivières, fosse, marais et retenue ont la même eau : une seule nappe à dessiner */
export async function uneSeuleEau(g) {
  const L = []; await respire(); g.traverse(m => { if (m.name === 'eau' && m.geometry.attributes.aF?.itemSize === 3) L.push(m); }); const b = new THREE.BufferGeometry(), I = []; let n = 0; await respire(); for (const m of L) { await respire(); for (const i of m.geometry.index.array) I.push(i + n); n += m.geometry.attributes.position.count; }
  await respire(); for (const a of ['position', 'normal', 'aE', 'aF']) { await respire(); const t = L[0].geometry.attributes[a].itemSize, T = new Float32Array(n * t); let o = 0; for (const m of L) { await respire(); T.set(m.geometry.attributes[a].array, o); o += m.geometry.attributes[a].array.length; } b.setAttribute(a, new THREE.BufferAttribute(T, t)); } b.setIndex(I);
  const eau = new THREE.Mesh(b, L[0].material); eau.name = 'eau'; eau.renderOrder = 2; eau.receiveShadow = true; await respire(); for (const m of L) { await respire(); m.removeFromParent(); m.geometry.dispose(); } g.add(eau);
}
export function filetDeau(ile, couleurs) { cascade(ile.groupe, { x: -13.95, y: 5.05, z: -10.75, dx: .8, dz: .6, largeur: .55, hauteur: 1.35, jet: .3, brume: .4, graine: 5, ...couleurs }); }
export async function flotteurs(k) { const P = []; await respire(); for (let i = 0; i <= 12; i++) { await respire(); const a = mix(-.6, .62, i / 12); P.push([CX + sin(a) * 5.55, YE + .02, CZ - cos(a) * 5.75]); } await respire(); P.forEach(p => k.boule('lisse', C.orange, .07, ...p, { n: 8, sx: 1.4 })); await respire(); tige(k, 'lisse', C.blanc, P, .014, .014, 24, 5); }
