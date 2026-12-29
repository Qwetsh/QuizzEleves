/* Outils communs de l'île « Informatique et numérique » : couleurs, pistes de cuivre, composants-maisons, voyants, courants, petites troupes.
   Modelage repris des îles « Villes et monuments » et « Jeux de société » ; aucune matière ni aucun programme de carte graphique nouveaux.
   VOYANTS : toutes les lumières qui changent dans un lieu tiennent dans un maillage ; allumer une lampe = réécrire la couleur de ses sommets. */
import { THREE, nombre, Kit as KitJeux, une as uneAutre, geo, ancre, revG, perche, barre, trait, coul, allege, hasard, hach, lisse, borne, mix, PI, TAU, sin, cos, hypot, atan2, min, max, abs, round } from '../jeux_de_societe/communs.js';
export * from '../jeux_de_societe/communs.js';
export { mat, semer, modele, fumee, cascade } from '../../socle/index.js';
export const T = {
  vert: '#0f9a72', vert2: '#0b7f63', vert3: '#35bd92', masque: '#27ad84', cuivre: '#f08a48', cuivre2: '#c96a34', or: '#ffcb52', noir: '#39404f', noir2: '#272d3a', noir3: '#4d5668', creme: '#f6ecd2', beige: '#e6d7b2', beige2: '#c9b68c', beige3: '#a08d68',
  turq: '#1fd0c4', turq2: '#0f9aa0', ambre: '#ffb02e', ambre2: '#e88a1c', blanc: '#f7faf2', alu: '#d5dce4', alu2: '#a9b4c1', fibre: '#ecdca4', rouge: '#e8493c', bleu: '#2f7fe0', violet: '#8a5be0', brique: '#d0714c', eteint: '#26433f', nuit: '#12303a'
};
export const une = (cle, f) => uneAutre('in-' + cle, f); // réserve de formes commune aux îles : nos noms ont leur préfixe
export class Kit extends KitJeux { constructor(g) { super(g); this.varie = .03; this.eclat = 1.35; } }
export const ici = (k, [x, z, y, ry = 0], f, s = 1) => k.dans(x, y, z, ry, s, () => f(k));
/* Pose un lieu animé : son groupe reçoit la place courante du kit */
export const placer = (k, [x, z, y, ry = 0], f, s = 1) => { let r; k.dans(x, y, z, ry, s, () => { r = f(k); }); return r; };
/* Kit pour un objet mobile : une seule matière, donc un seul appel */
export const mobile = (g = 3) => new Kit(g).fondre({ platre: 'lisse', bois: 'lisse', metal: 'lisse', tissu: 'lisse', verre: 'lisse', feuille: 'lisse' });
export const vif = g => { g.userData.vif = true; g.traverse(o => { o.userData.vif = true; }); return g; };
/* Groupe mobile fait d'un kit et posé au repère courant */
export const mobileIci = (k, f, g = 3, o = {}) => { const q = mobile(g), a = ancre(k); f(q); a.add(q.groupe(o)); return vif(a); };
/* ---------- n exemplaires d'un même objet qui bougent chacun de leur côté : un appel par matière ---------- */
const O = new THREE.Object3D(), RIEN = new THREE.Matrix4().makeScale(0, 0, 0);
export function troupe(k, n, f, { ombre = true, g = 5, teintes = null } = {}) {
  const q = mobile(g); f(q); const G = ancre(k), M = q.groupe({ ombre }).children.map(m => { const o = new THREE.InstancedMesh(m.geometry, m.material, n), c = new THREE.Color(); for (let i = 0; i < n; i++) { o.setMatrixAt(i, RIEN); o.setColorAt(i, c.set(teintes ? teintes[i % teintes.length] : '#ffffff')); } o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); o.castShadow = m.castShadow; o.receiveShadow = m.receiveShadow; o.frustumCulled = false; G.add(o); return o; }); vif(G);
  return { groupe: G, n, pose(i, x, y, z, ry = 0, s = 1, rx = 0, rz = 0) { O.position.set(x, y, z); O.rotation.set(rx, ry, rz, 'YXZ'); O.scale.setScalar(s); O.updateMatrix(); for (const m of M) { m.setMatrixAt(i, O.matrix); m.instanceMatrix.needsUpdate = true; } }, etire(i, x, y, z, sx, sy, sz, ry = 0) { O.position.set(x, y, z); O.rotation.set(0, ry, 0); O.scale.set(sx, sy, sz); O.updateMatrix(); for (const m of M) { m.setMatrixAt(i, O.matrix); m.instanceMatrix.needsUpdate = true; } }, cache(i) { for (const m of M) { m.setMatrixAt(i, RIEN); m.instanceMatrix.needsUpdate = true; } } };
}
/* ---------- Voyants ---------- */
const kv = new THREE.Color();
export class Voyants {
  constructor() { this.k = new Kit(1); this.k.varie = 0; this.k.eclat = 1; this.R = []; this.E = []; }
  lampe(f) { const d = this.k.lots.lumineux?.c.length || 0; f(this.k); this.R.push([d, this.k.lots.lumineux.c.length]); return this.R.length - 1; } // les gris de la forme gardent son modelé
  fini(k) { const G = ancre(k), m = this.k.groupe({ ombre: false }).children[0]; this.base = Float32Array.from(m.geometry.attributes.color.array); this.a = m.geometry.attributes.color; this.p = m.geometry.attributes.position; this.P = Float32Array.from(this.p.array); this.p.setUsage(THREE.DynamicDrawUsage); this.vu = []; this.a.setUsage(THREE.DynamicDrawUsage); G.add(m); this.groupe = vif(G); return this; }
  montre(i, oui) { if (this.vu[i] === oui) return; this.vu[i] = oui; const [d, f] = this.R[i], a = this.p.array, b = this.P; for (let j = d; j < f; j++) a[j] = oui ? b[j] : b[d + (j - d) % 3]; this.p.needsUpdate = true; } // cacher : tous les sommets au même point
  regle(i, c, e = 1) { const v = c + e; if (this.E[i] === v) return; this.E[i] = v; kv.copy(coul(c)); const [d, f] = this.R[i], a = this.a.array, b = this.base; for (let j = d; j < f; j += 3) { a[j] = b[j] * kv.r * e; a[j + 1] = b[j + 1] * kv.g * e; a[j + 2] = b[j + 2] * kv.b * e; } this.a.needsUpdate = true; }
}
/* Un chiffre à sept segments (0,56 × 1) : rend n → allume */
const SEG = { a: [0, .94, 1], b: [.23, .72, 0], c: [.23, .28, 0], d: [0, .06, 1], e: [-.23, .28, 0], f: [-.23, .72, 0], g: [0, .5, 1] };
export const SEPT = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
export function sept(v, x, y, z, h, on = '#ffc24a', off = '#4a3a28', e = 1.5) {
  const ids = Object.entries(SEG).map(([n, [a, b, plat]]) => [n, v.lampe(k => { const l = plat ? .37 : .1, u = plat ? .1 : .34; k.plaque('lumineux', '#ffffff', plat ? [[-l / 2, 0], [-l / 2 + .05, u / 2], [l / 2 - .05, u / 2], [l / 2, 0], [l / 2 - .05, -u / 2], [-l / 2 + .05, -u / 2]] : [[0, -u / 2], [-l / 2, -u / 2 + .05], [-l / 2, u / 2 - .05], [0, u / 2], [l / 2, u / 2 - .05], [l / 2, -u / 2 + .05]], .02, x + a * h, y + b * h, z, { sx: h, sy: h, sz: 1 }); })]);
  return n => { const s = n === null ? '' : SEPT[n]; for (const [c, i] of ids) s.includes(c) ? v.regle(i, on, e) : v.regle(i, off, 1); };
}
/* Un bit 0 / 1 : les deux chiffres sont dessinés, un seul se voit. fond = couleur du support */
const zeroG = () => une('zero', () => geo(trait(Array.from({ length: 17 }, (_, i) => { const t = PI / 2 + i / 16 * TAU; return [cos(t) * .23, sin(t) * .4]; }), .15, []))), unG = () => une('un', () => geo(trait([[-.2, .24], [.04, .42], [.04, -.43]], .15, [])));
export const zero = (k, c, h, x, y, z, { m = 'lisse', ...t } = {}) => k.add(m, zeroG(), c, { ...t, x, y, z, sx: h, sy: h, sz: h }), un = (k, c, h, x, y, z, { m = 'lisse', ...t } = {}) => k.add(m, unG(), c, { ...t, x, y, z, sx: h, sy: h, sz: h });
export function bit(v, x, y, z, h, fond, on = '#ffffff', e = 1, t = {}) { const a = v.lampe(k => zero(k, '#ffffff', h, x, y, z, { m: 'lumineux', ...t })), b = v.lampe(k => un(k, '#ffffff', h, x, y, z + .002, { m: 'lumineux', ...t })); return n => { v.regle(a, on, e); v.regle(b, on, e); v.montre(a, n === 0); v.montre(b, n === 1); }; }
/* ---------- Pistes de cuivre : rubans à onglets, posés sur la carte. L = [[x, z], …] ---------- */
export function decale(L, d) { const n = L.length; return L.map((p, i) => { const a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = hypot(...u), lv = hypot(...v), U = lu ? [u[0] / lu, u[1] / lu] : [v[0] / lv, v[1] / lv], V = lv ? [v[0] / lv, v[1] / lv] : U, nx = -(U[1] + V[1]), nz = U[0] + V[0], l = hypot(nx, nz) || 1, k = d / max(.4, (nx * -U[1] + nz * U[0]) / l); return [p[0] + nx / l * k, p[1] + nz / l * k]; }); }
export function piste(k, m, c, L, w, y, e = .035) {
  const A = decale(L, -w / 2), B = decale(L, w / 2), P = [], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...a, ...c, ...d), h = y + e;
  for (let i = 0; i + 1 < L.length; i++) { const [a, b, c, d] = [A[i], B[i], B[i + 1], A[i + 1]], v = (p, y) => [p[0], y, p[1]]; q(v(a, h), v(b, h), v(c, h), v(d, h)); if (e > .02) { q(v(b, y), v(c, y), v(c, h), v(b, h)); q(v(d, y), v(a, y), v(a, h), v(d, h)); } }
  return k.add(m, geo(P), c);
}
export const bus = (k, m, c, L, n, pas, w, y, e) => { for (let i = 0; i < n; i++) piste(k, m, c, decale(L, (i - (n - 1) / 2) * pas), w, y, e); };
/* Trou métallisé : la piste y plonge et ressort de l'autre côté de la route */
export const via = (k, x, y, z, r = .16) => { k.cyl('metal', T.or, r, r * 1.06, .05, 16, x, y, z); k.cyl('lisse', T.noir2, r * .5, r * .5, .054, 12, x, y, z); };
/* Trait blanc de sérigraphie : contour d'un composant, coin coupé et point de repère */
export function serigraphie(k, x, z, l, p, y, ry = 0, { w = .07, coin = .35, c = T.blanc, repere = true } = {}) { k.dans(x, y, z, ry, 1, () => { const X = l / 2, Z = p / 2, L = [[-X, Z - coin], [-X, -Z], [X, -Z], [X, Z], [-X + coin, Z], [-X, Z - coin], [-X, Z - coin - .01]]; piste(k, 'lisse', c, L, w, .004, .008); if (repere) k.cyl('lisse', c, .1, .1, .014, 10, -X - .22, 0, Z - .1); }); }
/* ---------- Composants : la ville ---------- */
const patteG = () => une('patte', () => { const q = new KitJeux(1); q.varie = 0; q.boite('m', '#fff', .1, .07, .2, 0, .24, .08); q.boite('m', '#fff', .1, .3, .06, 0, 0, .19); q.boite('m', '#fff', .1, .05, .22, 0, 0, .29); return geo(q.lots.m.p, q.lots.m.n); });
export const patte = (k, x, y, z, ry, s = 1, c = T.or) => k.add('metal', patteG(), c, { x, y, z, ry, sx: s, sy: s, sz: s });
/* Rangée de pattes sur un côté : centre (x, z), direction du dehors ry */
export const pattes = (k, n, l, x, y, z, ry, s = 1, c = T.or) => { for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * l / n; patte(k, x + cos(ry) * u, y, z - sin(ry) * u, ry, s, c); } };
/* Puce : boîtier noir satiné, encoche et point ; cotes = côtés à pattes (0 avant, 1 droite, 2 arrière, 3 gauche) */
export function puce(k, x, y, z, l, h, p, { n = 5, cotes = [0, 2], ry = 0, s = 1, c = T.noir, point = true } = {}) { k.dans(x, y, z, ry, 1, () => { k.boite('lisse', c, l, h, p, 0, .1 * s, 0); for (const q of cotes) { const L = q % 2 ? p : l, D = q % 2 ? l / 2 : p / 2, a = q * PI / 2; pattes(k, q % 2 ? max(1, round(n * p / l)) : n, L * .94, sin(a) * D, .0, cos(a) * D, a, s); } if (point) k.cyl('lisse', T.creme, .055 * s + .02, .055 * s + .02, .012, 10, -l / 2 + .2 * s, h + .1 * s, p / 2 - .2 * s); }); }
/* Condensateur-tour : gaine, bande claire, dessus d'aluminium marqué d'une croix ; feux = étages de fenêtres, porte devant */
export function condo(k, x, y, z, r, h, c = T.noir, { feux = 0, porte = false, ry = 0, bande = T.creme, n = 22 } = {}) {
  k.dans(x, y, z, ry, 1, () => { k.cyl('lisse', T.noir2, r * 1.08, r * 1.1, .1, n, 0, 0, 0); k.add('lisse', revG([[r * .93, .08], [r, .13], [r, .2], [r * .93, .24], [r * .93, .27], [r, .32], [r, h - .09], [r * .93, h - .02], [r * .84, h]], n), c); k.cyl('metal', T.alu, r * .84, r * .84, .03, n, 0, h - .02, 0); for (const a of [.78, -.78]) k.boite('lisse', T.alu2, r * 1.3, .012, .03, 0, h + .008, 0, a);
    k.add('lisse', une('bande' + r.toFixed(2) + h.toFixed(2), () => { const P = [], A = .3; for (let i = 0; i < 3; i++) { const a = PI + 1.0 + (i / 3 - .5) * A * 2, b = PI + 1.0 + ((i + 1) / 3 - .5) * A * 2, R = r + .008, p = (t, u) => [sin(t) * R, u, cos(t) * R]; P.push(...p(a, .34), ...p(b, .34), ...p(b, h - .12), ...p(a, .34), ...p(b, h - .12), ...p(a, h - .12)); } return geo(P); }), bande);
    if (porte) { k.boite('lisse', T.creme, .34, .56, .06, 0, .1, r - .005); k.boite('lisse', T.turq2, .24, .48, .06, 0, .1, r + .015); k.boule('metal', T.or, .025, .07, .32, r + .055, { n: 5 }); }
    for (let e = 0; e < feux; e++) for (const a of [-.95, -.32, .32, .95]) { const q = .85 + e * (h - 1.1) / max(1, feux); if (q > h - .3) continue; const on = hach(e, a * 9, x) > .3; k.boite('lisse', T.creme, .23, .3, .03, sin(a) * r, q - .03, cos(a) * r, a); k.boite(on ? 'lumineux' : 'lisse', on ? '#ffc870' : '#58b7c4', .16, .23, .03, sin(a) * (r + .012), q, cos(a) * (r + .012), a); } });
}
/* Bobine : tore de ferrite et fil de cuivre */
export function bobine(k, x, y, z, R = .5, r = .2, { c = T.noir3, debout = false, ry = 0, n = 20 } = {}) { if (allege()) n = 12; k.dans(x, y, z, ry, 1, () => k.penche(0, debout ? R + r : r * 1.25, 0, debout ? 0 : PI / 2, 0, 0, () => { k.add('lisse', new THREE.TorusGeometry(R, r, 8, 28), c); const g = une('spire', () => new THREE.TorusGeometry(1, .22, 5, 12).toNonIndexed()); for (let i = 0; i < n; i++) { const a = i / n * TAU; k.add('metal', g, T.cuivre, { x: cos(a) * R, y: sin(a) * R, rx: PI / 2, ry: 0, rz: 0, sx: r * 1.16, sy: r * 1.16, sz: r * 1.16, ...tour(a) }); } })); }
const tour = a => { const e = new THREE.Euler().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3(cos(a), sin(a), 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(sin(a), -cos(a), 0)), 'YXZ'); return { rx: e.x, ry: e.y, rz: e.z }; };
/* Quartz : boîtier ovale de métal */
export const quartz = (k, x, y, z, l = .9, ry = 0) => k.dans(x, y, z, ry, 1, () => { const g = (a, e) => une('qz' + a + e, () => { const P = []; for (const [s, d] of [[1, -90], [-1, 90]]) for (let i = 0; i <= 8; i++) { const t = (d + i * 22.5) * PI / 180; P.push([s * .28 + cos(t) * a, sin(t) * a]); } return new THREE.ExtrudeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(...p))), { depth: e, bevelEnabled: false }).rotateX(-PI / 2); }); k.add('metal', g(.22, .06), T.alu2, { sx: l, sy: l, sz: l }); k.add('metal', g(.18, .3), T.alu, { sx: l, sy: l, sz: l }); });
/* Résistance : couleurs normalisées de ses quatre anneaux (deux chiffres, multiplicateur, tolérance 5 % = or) */
const ANNEAUX = { noir: ['#1c1a20', 0], brun: ['#7a4526', 1], rouge: ['#d8322e', 2], orange: ['#f0802a', 3], jaune: ['#f8cf35', 4], vert: ['#2f9e4a', 5], bleu: ['#2467c9', 6], violet: ['#8a45b8', 7], gris: ['#9a9aa2', 8], blanc: ['#f6f2ea', 9] };
export const RESISTANCES = { 220: ['rouge', 'rouge', 'brun'], 330: ['orange', 'orange', 'brun'], 1000: ['brun', 'noir', 'rouge'], 4700: ['jaune', 'violet', 'rouge'], 10000: ['brun', 'noir', 'orange'] };
export const valeur = ([a, b, m]) => (ANNEAUX[a][1] * 10 + ANNEAUX[b][1]) * 10 ** ANNEAUX[m][1];
export function resistance(k, x, y, z, ohms = 330, l = 1.1, ry = 0) { k.dans(x, y, z, ry, l, () => { const h = .24; k.pousse(0, h, 0, 0, 1, 0, PI / 2); k.add('lisse', une('resi', () => revG([[0, -.36], [.1, -.36], [.145, -.32], [.15, -.24], [.12, -.17], [.12, .17], [.15, .24], [.145, .32], [.1, .36], [0, .36]], 12)), T.beige); RESISTANCES[ohms].concat('or').forEach((c, i) => { const u = [.25, .1, -.03, -.25][i], r = i === 0 || i === 3 ? .154 : .126; k.cyl(c === 'or' ? 'metal' : 'lisse', c === 'or' ? T.or : ANNEAUX[c][0], r, r, .06, 12, 0, u - .03, 0); }); k.tire(); for (const s of [-1, 1]) { perche(k, T.alu, [s * .35, h, 0], [s * .5, h, 0], .022); perche(k, T.alu, [s * .5, h, 0], [s * .5, -.02, 0], .022); } }); }
/* Petits composants de surface : [x, z, ry, couleur] */
export const cms = (k, x, y, z, ry = 0, c = T.beige3, s = 1) => k.dans(x, y, z, ry, s, () => { k.boite('lisse', c, .26, .13, .22, 0, 0, 0); for (const q of [-1, 1]) k.boite('metal', T.alu, .08, .135, .225, q * .16, 0, 0); });
/* Lampadaire : une diode sur ses deux pattes */
export function del(k, x, y, z, h = 1.45, c = '#ffb84a') { k.dans(x, y, z, 0, 1, () => { k.cyl('metal', T.or, .15, .17, .05, 12, 0, 0, 0); for (const s of [-1, 1]) perche(k, T.alu, [s * .045, .03, 0], [s * .045, h, 0], .018); k.cyl('lisse', c, .15, .15, .05, 12, 0, h, 0); const e = k.eclat; k.eclat = 1.15; k.cyl('lumineux', c, .115, .12, .16, 12, 0, h + .05, 0); k.dome('lumineux', coul(c).clone().lerp(coul('#ffffff'), .35), .115, 0, h + .21, 0, { n: 10 }); k.eclat = e; }); }
/* ---------- Petits robots à roulettes (0,8 de haut) : porteurs, gardiens, techniciens ---------- */
export function robot(k, x, y, z, ry = 0, { s = 1, c = T.creme, c2 = T.turq, yeux = '#7ffcf0', bras = 'porte', casque = null } = {}) {
  k.dans(x, y, z, ry, s, () => { for (const q of [-1, 1]) { k.cyl('lisse', T.noir2, .1, .1, .07, 10, q * .15, .065, 0, { rz: PI / 2 }); k.cyl('lisse', c2, .045, .045, .075, 8, q * .15, .0625, 0, { rz: PI / 2 }); } k.boite('lisse', T.noir3, .22, .07, .22, 0, .09, 0); k.add('lisse', une('corps', () => revG([[0, 0], [.13, 0], [.17, .05], [.18, .16], [.15, .26], [.07, .3], [0, .3]], 14)), c, { y: .14 }); k.cyl('lisse', c2, .183, .183, .035, 14, 0, .22, 0); k.cyl('metal', T.alu2, .035, .035, .08, 6, 0, .42, 0); k.boite('lisse', c, .34, .25, .26, 0, .48, 0); k.boite('lisse', T.nuit, .27, .16, .02, 0, .525, .13); for (const q of [-1, 1]) k.boule('lumineux', yeux, .032, q * .065, .61, .14, { n: 6, sz: .4 }); k.cyl('metal', T.alu2, .01, .01, .1, 5, .08, .73, 0); k.boule('lisse', c2, .03, .08, .84, 0, { n: 6 });
    const B = { porte: [[.2, .38, .08], [.13, .4, .24]], bas: [[.21, .3, .02], [.2, .18, .06]], leve: [[.24, .45, .04], [.25, .64, .08]], tend: [[.2, .4, .1], [.18, .44, .28]] }[bras]; for (const q of [-1, 1]) { perche(k, T.alu2, [q * .16, .37, 0], [q * B[0][0], B[0][1], B[0][2]], .024, .022, 'metal', 5); perche(k, T.alu2, [q * B[0][0], B[0][1], B[0][2]], [q * B[1][0], B[1][1], B[1][2]], .022, .02, 'metal', 5); k.boule('lisse', c2, .035, q * B[1][0], B[1][1], B[1][2], { n: 6 }); } if (casque) k.dome('lisse', casque, .19, 0, .72, 0, { n: 10, sy: .6 }); });
}
/* Enveloppe (0,62 × 0,42), face à +z, au centre ; numéro du paquet */
export function enveloppe(k, x, y, z, { n = null, c = T.blanc, c2 = T.turq2, s = 1, ry = 0, rx = 0 } = {}) { k.pousse(x, y, z, ry, s, rx); k.boite('lisse', c, .62, .42, .07, 0, -.21, 0); for (const f of [1, -1]) k.add('lisse', une('rabat', () => geo([-.29, .19, 0, 0, -.02, 0, .29, .19, 0].concat([-.29, .19, .002, 0, -.05, .002, -.29, .16, .002]))), '#d9e6e0', { z: .042 * f, ry: f > 0 ? 0 : PI }); piste3(k, c2, [[-.29, .19], [0, -.03], [.29, .19]], .03, .045); piste3(k, c2, [[.29, .19], [0, -.03], [-.29, .19]], .03, -.045); if (n !== null) { k.cyl('lisse', c2, .12, .12, .02, 14, 0, -.09, .04, { rx: PI / 2 }); chiffre(k, T.blanc, n, .17, 0, -.08, .062); k.cyl('lisse', c2, .12, .12, .02, 14, 0, -.09, -.04, { rx: PI / 2 }); chiffre(k, T.blanc, n, .17, 0, -.08, -.062, { ry: PI }); } k.tire(); }
export const chiffre = (k, c, t, h, x, y, z, o = {}) => nombre(k, c, t, h, x, y, z, o);
/* Trait dans le plan vertical (x, y), face à +z ou -z */
export const piste3 = (k, c, L, w, z, m = 'lisse') => k.add(m, geo(trait(L, w, [])), c, { z, ...(z < 0 ? { ry: PI } : {}) });
/* ---------- Chemins : points à pas constant ---------- */
export function chemin(L) { const S = [0]; for (let i = 1; i < L.length; i++) S.push(S[i - 1] + hypot(...L[i].map((v, j) => v - L[i - 1][j]))); const n = S.at(-1); return { long: n, a(d) { d = borne(d, 0, n); let i = 1; while (i < S.length - 1 && S[i] < d) i++; const t = (d - S[i - 1]) / (S[i] - S[i - 1] || 1), p = L[i - 1], q = L[i]; return { p: p.map((v, j) => mix(v, q[j], t)), d: q.map((v, j) => v - p[j]) }; } }; }
export const doux = t => t * t * (3 - 2 * t), phase = (t, a, b) => doux(borne((t - a) / (b - a)));
/* ---------- Courants : étincelles qui courent le long des pistes, toutes dans un seul maillage. L = [{ pts: [[x, y, z], …], ecart, v }] ---------- */
export function courants(k, L, c = '#ffe08a') {
  const Q = L.map(l => ({ ecart: 1.7, v: 1.5, ...l, ch: chemin(l.pts) })), n = Q.map(l => max(1, round(l.ch.long / l.ecart))), N = n.reduce((a, b) => a + b, 0), R = troupe(k, N, q => { q.eclat = 1.5; q.boule('lumineux', c, .1, 0, 0, 0, { n: 8, sz: 2.1, sy: .7 }); }, { ombre: false });
  return { groupe: R.groupe, maj(t) { let i = 0; Q.forEach((l, j) => { for (let q = 0; q < n[j]; q++, i++) { const d = (((t * l.v + q * l.ch.long / n[j]) % l.ch.long) + l.ch.long) % l.ch.long, { p, d: u } = l.ch.a(d), s = borne(min(d, l.ch.long - d) / .25, .05, 1); R.pose(i, p[0], p[1], p[2], atan2(u[0], u[2]), s, atan2(-u[1], hypot(u[0], u[2]))); } }); } };
}
/* Panneau incliné vers la caméra : f dessine dans le plan (x, y) d'une plaque l × h, penchée de a */
export const pupitre = (k, c, l, h, x, y, z, a, f, { ry = 0, e = .1, pied = null } = {}) => k.dans(x, y, z, ry, 1, () => { if (pied) for (const s of [-1, 1]) k.boite('lisse', pied, .12, h * .5 * cos(a) + .1, .12, s * l * .36, 0, -.16 - h * .25 * sin(a)); k.penche(0, h / 2 * cos(a), 0, -a, 0, 0, () => { k.boite('lisse', c, l, h, e, 0, -h / 2, -e / 2); f?.(k); }); });
