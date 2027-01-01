/* PIÈCES COMMUNES de l'île « Le Seigneur des anneaux » : la troupe vient des autres îles de cinéma ; la figurine, le cheval et les costumes sont ceux de la maquette de l'île
   (seigneur_des_anneaux/maquette.js), qui remplacent ici, et seulement ici, l'équipier, le figurant et le cheval des communs du cinéma. Ici la palette de la Terre du Milieu
   et les costumes qu'on reconnaît de loin : chapeau pointu et barbe du magicien gris, robe blanche, cheveux blonds et arc de l'elfe, barbe rousse et hache du nain, pieds nus et poilus des hobbits,
   cape noire en lambeaux sans visage ; et des formes souples (fuseaux) pour les bêtes, les géants de pierre et la créature des marais. */
export * from '../film_western_guerre/communs.js';
export { etoffe, coulees } from '../star_wars/communs.js';
import { THREE, PI, TAU, sin, cos, abs, bx, barre, perle, nappe, lum, mix, allege, seg, Kit as KitCine } from '../film_western_guerre/communs.js';
import { rocher } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
import { etoffe } from '../star_wars/communs.js';
import { PEAUX, RENTRE, tdFigure, tdArm, tdHorse, tdHoof, tdBeard, tdHat, tdCape, tdStaff, tdSword, tdLong, tdPack, tdBow, tdDwarf, tdRing, tdShield, tdWraith, tdBall, tdRod } from './maquette.js';
/* --- Le kit de l'île : celui du cinéma, avec des rochers plus ou moins taillés selon leur taille (les petits restent simples, comme dans la maquette)
   et, en mode allégé, des petites boules à peine facettées. Les figurants de la troupe gardent le kit du cinéma. --- */
const formes = memoire({}), forme = (cle, f) => formes[cle] ||= (g => (g.index ? g.toNonIndexed() : g))(f());
export class Kit extends KitCine {
  boule(m, c, r, x = 0, y = 0, z = 0, t = {}) {
    if (!(allege() && r < .126)) return super.boule(m, c, r, x, y, z, t);
    const n = Math.min(7, seg(t.n || 18)); return this.add(m, forme('bl' + n, () => new THREE.SphereGeometry(1, n, Math.max(4, n * .7 | 0))), c, { ...t, x, y, z, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) });
  }
  roc(m, c, r, x = 0, y = 0, z = 0, g = 1, t = {}) {
    const q = (g | 0) % 9, d = r < .24 ? 1 : r < .5 ? 2 : r < .8 ? 3 : 5; if (d === 5) return super.roc(m, c, r, x, y, z, g, t);
    return this.add(m, forme('roc' + d + '.' + q + (allege() ? 'a' : ''), () => rocher(q, d)), c, { ...t, x, y, z, ry: t.ry ?? g, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? .8), sz: r * (t.sz ?? 1) });
  }
}
/* --- Tronc : celui du socle, mais ses faces regardent vers l'extérieur (l'écorce est vue de face, et la lumière tombe du bon côté) --- */
export function tronc(k, c, pts, r0, r1, { n = 10, cotes = 9, pied = 0, matiere = 'ecorce' } = {}) {
  if (allege()) { n = Math.max(2, Math.round(n * .5)); cotes = Math.min(cotes, 5); }
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), P = [], I = [], u = new THREE.Vector3(), w = new THREE.Vector3(), ref = new THREE.Vector3();
  for (let i = 0; i <= n; i++) { const f = i / n, p = cv.getPoint(f), t = cv.getTangent(f); ref.set(0, 0, 1); if (Math.abs(t.z) > .8) ref.set(1, 0, 0); u.crossVectors(t, ref).normalize(); w.crossVectors(t, u); const h = p.y - pts[0][1]; for (let j = 0; j < cotes; j++) { const a = j / cotes * TAU, ev = pied * Math.exp(-h * 5) * (.55 + .75 * Math.max(0, Math.cos(a * 4 + r0 * 40))), r = mix(r0, r1, f ** .8) * (1 + ev + .08 * Math.sin(a * 3 + f * 9)); P.push(p.x + (u.x * Math.cos(a) + w.x * Math.sin(a)) * r, p.y + (u.y * Math.cos(a) + w.y * Math.sin(a)) * r, p.z + (u.z * Math.cos(a) + w.z * Math.sin(a)) * r); if (i < n) { const A = i * cotes + j, B = i * cotes + (j + 1) % cotes; I.push(A, B, A + cotes, B, B + cotes, A + cotes); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return k.add(matiere, g, c);
}
export const GRISM = '#9897a2', BLANC = '#f3f1ea', SUIE = '#16131a', SUIE2 = '#2a2530', LAVE = '#ff6a18', BRAISE = '#ffb03a', ANNEAU = '#f4c24a', ELFE = '#6f8a52', ROHAN = '#2f6a3a', CENDRE = '#3d3337', PIERREB = '#e9e5da';
export const PEAUH = '#f0c49c', CHEVH = ['#5a3420', '#8a5a2a', '#c08a48', '#6a3e22'];
/* --- Fuseau : un tube souple qui passe par des centres [x, y, z, rayon de côté, rayon en hauteur] (sections ovales), bouts fermés en pointe douce --- */
export function fuseau(k, m, c, P, { n = 10, nu = null, pointe = .35 } = {}) {
  const N = nu || Math.max(6, (P.length - 1) * 4), Q = P.map(p => new THREE.Vector3(p[0], p[1], p[2])), cb = new THREE.CatmullRomCurve3(Q, false, 'centripetal'), V = [], I = [], L = N + 1;
  const tan = new THREE.Vector3(), cot = new THREE.Vector3(), hau = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), avant = new THREE.Vector3(), tour = new THREE.Quaternion();
  for (let i = 0; i <= N; i++) {
    const t = i / N, s = t * (P.length - 1), j = Math.min(P.length - 2, Math.floor(s)), f = s - j, e = f * f * (3 - 2 * f), rl = P[j][3] + (P[j + 1][3] - P[j][3]) * e, rh = (P[j][4] ?? P[j][3]) + ((P[j + 1][4] ?? P[j + 1][3]) - (P[j][4] ?? P[j][3])) * e, b = Math.min(1, t / .08, (1 - t) / .08) ** pointe, o = cb.getPoint(t);
    cb.getTangent(t, tan); /* le repère suit la courbe sans se tordre (transport parallèle) */ if (i) cot.applyQuaternion(tour.setFromUnitVectors(avant, tan)); else cot.copy(Math.abs(tan.x) < .91 ? X : Y); cot.addScaledVector(tan, -cot.dot(tan)).normalize(); avant.copy(tan); hau.crossVectors(tan, cot).normalize();
    for (let a = 0; a <= n; a++) { const w = -a / n * TAU, x = cos(w) * rl * b, y = sin(w) * rh * b; V.push(o.x + cot.x * x + hau.x * y, o.y + cot.y * x + hau.y * y, o.z + cot.z * x + hau.z * y); }
  }
  for (let i = 0; i < N; i++) for (let a = 0; a < n; a++) { const p = i * (n + 1) + a, q = p + n + 1; I.push(p, q, p + 1, p + 1, q, q + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); k.add(m, g.toNonIndexed(), c); return k;
}
/* --- Costumes ; T = hauteur du milieu de la tête --- */
export const barbe = (q, T, c, l = .3, w = .1) => tdBeard(q, T, c, l, w);
/* Le grand chapeau gris : large bord, cône haut et cassé vers l'arrière */
export const chapeauPointu = (q, T, c = '#898998') => tdHat(q, T, c);
export const cape = (q, c, l = .64, w = .2, y = .73) => tdCape(q, c, l, w, y); // y = haut de la cape (les épaules)
export const oreilles = (q, T, c) => { for (const v of [-1, 1]) q.cone('lisse', c, .03, .1, 5, v * .12, T - .01, -.01, { rz: -v * 1.1 }); };
export const piedsHobbit = (q, pe = PEAUH, poil = '#5a3420') => { for (const v of [-1, 1]) { bx(q, 'lisse', pe, .14, .075, .27, v * .072, 0, .07); for (let i = 0; i < 3; i++) perle(q, 'lisse', poil, .035, v * .072 + (i - 1) * .035, .075, .1 + .03 * (i % 2)); } };
export const baton = (q, m, c = '#6a4a30', h = 1.25, bout = null) => tdStaff(q, m, c, h, bout);
export const epee = (q, m, c = '#d6dbe4', l = .5, lame = 'metal') => tdSword(q, m, c, l, lame);
/* Cheveux longs qui tombent dans le dos (elfes, dames) */
export const criniere = (q, T, c, l = .45) => tdLong(q, T, c, l);
const hobbitPlus = (o = {}) => (q, a) => { if (o.capeC) cape(q, o.capeC, .5, .18, .73 + a.h); o.encore?.(q, a); }; // les pieds nus et le col sont dans la figurine (maquette.js)
export const hobbit = (o = {}) => ({ haut: '#8a3a2a', bas: '#6a5236', coupe: 'boucles', peau: PEAUH, chev: CHEVH[0], pieds: o.peau || PEAUH, ...o, plus: hobbitPlus(o) });
export const HOB = { frodon: { haut: '#e9e0c8', veste: '#7a2e22', bas: '#5a4a34', chev: '#2a1a14', capeC: '#6e7a5a' }, sam: { haut: '#e8dcc0', veste: '#7a5a2a', bas: '#6a5a3a', chev: CHEVH[2], peau: '#e9b48a', sac: true }, merry: { haut: '#3a5a7a', bas: '#7a6a4a', chev: CHEVH[1] }, pippin: { haut: '#5a7a2a', bas: '#6a5236', chev: CHEVH[3] } };
const sacSam = (q, { h }) => tdPack(q, h);
export const unHobbit = (n, o = {}) => hobbit({ role: n, ...HOB[n], ...(HOB[n].sac ? { encore: sacSam } : {}), ...o });
/* Les héros : [échelle, options d'équipier] ; les hobbits font les deux tiers des grands */
export const HEROS = {
  gandalf: [1.14, { role: 'gandalf', robe: true, haut: GRISM, bas: GRISM, peau: '#efcaa8', coupe: 'long', chev: '#d6d5da', plus: (q, { T }) => { barbe(q, T, '#dcdbe0', .36); chapeauPointu(q, T); cape(q, '#7d7c88', .7, .22, T - .17); } }],
  blanc: [1.14, { role: 'blanc', robe: true, haut: BLANC, bas: BLANC, peau: '#efcaa8', coupe: 'long', chev: '#ffffff', pieds: '#e8e4dc', plus: (q, { T }) => { barbe(q, T, '#ffffff', .3); cape(q, '#ffffff', .7, .22, T - .17); } }],
  saroumane: [1.12, { role: 'saroumane', robe: true, haut: '#f6f4ee', bas: '#f6f4ee', peau: '#e8c4a4', coupe: 'long', chev: '#f4f4f6', plus: (q, { T }) => { barbe(q, T, '#ffffff', .44, .09); cape(q, '#dcd8d0', .7, .2, T - .17); } }],
  frodon: [.66, unHobbit('frodon')], sam: [.68, unHobbit('sam')], merry: [.66, unHobbit('merry')], pippin: [.65, unHobbit('pippin')],
  aragorn: [1.1, { role: 'aragorn', haut: '#3f4a3a', veste: '#4a3428', bas: '#2e2826', coupe: 'long', chev: '#21160f', pieds: '#2a1e18', plus: (q, { T }) => { tdBeard(q, T, '#36231b', .103, .092); cape(q, '#33402e', .66, .2, T - .17); barre(q, 'metal', '#c9ccd6', [-.15, .5, .06], [-.2, .1, .14], .03); } }],
  legolas: [1.08, { role: 'legolas', haut: ELFE, bas: '#6a5a44', coupe: 'aucun', peau: '#f6dcc4', pieds: '#5a4a34', plus: (q, { T }) => { criniere(q, T, '#f6e09a', .42); oreilles(q, T, '#f6dcc4'); q.cyl('lisse', '#7a4a2a', .05, .05, .42, 8, .1, .45, -.14, { rz: -.4 }); for (let i = 0; i < 4; i++) barre(q, 'lisse', '#e8e0c8', [.2 + .02 * i, .82, -.14], [.25 + .02 * i, .9, -.14], .012); tdBow(q, T); } }],
  gimli: [.86, { role: 'gimli', haut: '#8a3a28', veste: '#9a9aa4', bas: '#5a3a28', coupe: 'long', chev: '#c2502a', p: 3, pieds: '#3a2a20', plus: (q, { T }) => tdDwarf(q, T) }],
  boromir: [1.1, { role: 'boromir', haut: '#7a2626', veste: '#4a3020', bas: '#3a302a', coupe: 'long', chev: '#7a4a2a', pieds: '#2a1e18', plus: (q, { T }) => { tdRing(q, '#79513c', 0, T - .175, 0, .14, .037, 'tissu', 14, .85); tdShield(q, 0, T - .38, -.178, PI, '#632f25', .22); q.cone('lisse', '#f0e6d0', .045, .22, 8, .16, .42, .08, { rz: -1.9 }); } }],
  galadriel: [1.12, { role: 'galadriel', robe: true, haut: '#f8f6f0', bas: '#f8f6f0', peau: '#f8e2d2', coupe: 'aucun', pieds: '#f0ece4', plus: (q, { T }) => { criniere(q, T, '#e0b450', .55); tdRing(q, '#d4ad61', 0, .055, 0, .225, .012, 'lisse', 20); lum(q, 1.6, r => r.tore('lumineux', '#e8f0ff', .14, .008, 0, T + .07, 0, { rx: PI / 2, n: 16 })); } }],
  arwen: [1.08, { role: 'arwen', robe: true, haut: '#4a5a7a', bas: '#4a5a7a', peau: '#f6dcc8', coupe: 'aucun', pieds: '#3a3a4a', plus: (q, { T }) => { criniere(q, T, '#1e1418', .45); cape(q, '#3a4a6a', .66, .22, T - .17); } }],
  eowyn: [1.04, { role: 'eowyn', haut: '#e8e4d8', veste: '#8a8a90', bas: '#5a4a3a', peau: '#f6dcc8', coupe: 'aucun', pieds: '#3a2a20', plus: (q, { T }) => { criniere(q, T, '#f2d88a', .42); tdShield(q, -.21, .55, .05, -PI / 2, '#836439', .23); } }],
};
/* --- LA FIGURINE ET LE CHEVAL DE L'ÎLE : ceux de la maquette, à la place de l'équipier du cinéma, du figurant articulé et du cheval sellé des westerns.
   Mêmes noms, mêmes appels, mêmes options (role = le héros, pour ses traits) ; les autres îles gardent les leurs. --- */
export function equipier(k, x, y, z, ry = 0, o = {}) { k.dans(x, y, z, ry, o.s || 1, () => tdFigure(k, o)); }
export function acteur(T, parent, pos, o = {}, bras = '') {
  const h = o.assis ? -.14 : 0, corps = T.piece(parent, q => equipier(q, 0, 0, 0, 0, { ...o, ...(bras.includes('g') ? { g: RENTRE } : {}), ...(bras.includes('d') ? { d: RENTRE } : {}) }), pos), r = { corps };
  for (const c of bras) { const v = c === 'g' ? -1 : 1, pe = o.peau || PEAUX[(o.p || 0) % 6]; r[c] = T.piece(corps, q => { tdArm(q, o, v, [0, 0, 0], [v * .05, -.19, .01], [v * .05, -.37, .06], pe); o.main?.(q, v, [v * .05, -.38, .06]); }, { x: v * .13, y: .69 + h }); }
  return r;
}
export function cheval(k, o = {}) { tdHorse(k, o); }
export const jambe = (k, c, x, y, z) => tdHoof(k, c, x, y, z); // la troupe a déjà placé la jambe ; z < 0 : jambe arrière
export function monture(T, parent, pos, o = {}, dessus = null) {
  const c = o.c || '#7a4a30', corps = T.piece(parent, q => { cheval(q, o); dessus?.(q); }, pos), J = [[-.15, -.42, 0], [.15, -.42, .7], [-.15, .4, 3.0], [.15, .4, 3.7]].map(([x, z, d]) => [T.piece(corps, q => jambe(q, o.jambes || c, 0, 0, z), { x, y: .86, z }), d]), y0 = pos.y || 0;
  return { corps, allure(w, a = .75) { for (const [j, d] of J) j.rotation.x = a * sin(w + d); corps.position.y = y0 + .09 * a * abs(sin(w * .5 + .4)); corps.rotation.x = -.07 * a * sin(w); } };
}
export function ecuyer(q, o = {}, y = 1.0) { q.dans(0, y, -.04, 0, 1, () => equipier(q, 0, 0, 0, 0, { ...o, assis: true, monte: true })); }
/* --- Le Nazgûl : grand manteau noir évasé aux bords déchirés, capuche vide, gantelets, épée pâle ; debout ou à cheval (repère du cavalier, face à +z). bras = angle d'épaule de l'épée --- */
const dent = u => { const f = (u * 9) % 1; return f < .5 ? f * 2 : 2 - f * 2; };
export function nazgul(q, { y = 0, h = 1.15, epee: e = true, bras = .5, monte = false } = {}) {
  q.dans(0, y, 0, 0, 1, () => {
    const H = h, bas = monte ? .25 : 0;
    etoffe(q, SUIE, (u, v) => { const a = (u - .5) * TAU * .96, r = .12 + .25 * v ** 1.4 + .025 * sin(a * 7) + .018 * sin(a * 3 + v), d = monte ? .14 * v * v : 0; return [sin(a) * r * (monte ? 1.35 : 1), H * .86 - v * (H * .86 - bas) + .13 * v * v * dent(u) - d, -cos(a) * r * .85 - .02]; }, 24, 5);
    q.boule('tissu', SUIE, .17, 0, H * .78, -.02, { n: 10, sy: .6, sx: 1.15 });
    etoffe(q, SUIE2, (u, v) => { const a = (u - .5) * TAU * .78, r = .15 * sin(PI * (.25 + .75 * v)) + .02; return [sin(a) * r, H + .12 - v * .27, -cos(a) * r * 1.05 - .02 + .06 * v]; }, 12, 5);
    tdWraith(q, H, monte); // le visage vide, la capuche, les épaules
    for (const v of [-1, 1]) { const m = v > 0 ? [.24, H * .78 - .3 + bras * .3, .1 + bras * .18] : [-.21, H * .5, .1]; etoffe(q, SUIE, (u, w) => { const a = u * TAU, r = .05 + .045 * w; const P = [v * .16, H * .78, -.02], x = P[0] + (m[0] - P[0]) * w, yy = P[1] + (m[1] - P[1]) * w + .04 * w * dent(u * .5), z = P[2] + (m[2] - P[2]) * w; return [x + cos(a) * r, yy, z + sin(a) * r]; }, 8, 3); tdBall(q, '#636171', ...m, .052, .049, .045); if (v > 0 && e) tdRod(q, '#9f8558', [m[0] - .092, m[1], m[2]], [m[0] + .092, m[1], m[2]], .025); if (v > 0 && e) barre(q, 'metal', '#dfe4ec', [m[0], m[1], m[2]], [m[0] + .05, m[1] + .62 - bras * .4, m[2] + .25 + bras * .35], .04, 5, .015); }
  });
}
/* Cheval noir des Nazgûl (en monture : naseaux rouges, crins hirsutes) */
export const NOIRC = { c: '#141116', crin: '#08070a', selle: null, jambes: '#100d12' };
/* Feu qui danse : quelques flammes en cônes lumineux */
export const flammes = (q, r = .2, n = 5, c = BRAISE, c2 = LAVE) => { for (let i = 0; i < n; i++) { const a = i * 2.4, e = i ? r * .55 : 0; q.cone('lumineux', i % 2 ? c2 : c, r * (i ? .5 : .75), r * (i ? 1.6 : 2.6), 6, cos(a) * e, 0, sin(a) * e, { rz: cos(a) * .2, rx: sin(a) * .2 }); } };
export const vole = (t, R, v, d = 0) => { const a = t * v + d; return [cos(a) * R, sin(a) * R, a]; };
/* La neige des sommets : un drap posé sur le relief au-dessus de l'altitude seuil (son bord s'enfonce dans la pente), en un seul maillage lisse. zone = [x0, x1, z0, z1] */
export function neiges(ile, zones, { pas = .14 } = {}) {
  const V = [], I = []; for (const { zone: [x0, x1, z0, z1], seuil, bruit: b = .35 } of zones) {
    const nx = Math.ceil((x1 - x0) / pas), nz = Math.ceil((z1 - z0) / pas), o = V.length / 3, K = [];
    for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * pas, z = z0 + j * pas, h = ile.hauteur(x, z), s = seuil + b * (sin(x * 3.1 + z * 1.7) * .5 + sin(x * 1.3 - z * 4.1) * .5) + .5 * Math.max(0, ile.pente(x, z) - 1.4); V.push(x, h + Math.max(-.14, Math.min(.03, (h - s) * .3)), z); K.push(h - s); }
    const id = (i, j) => j * (nx + 1) + i; for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = id(i, j), c = id(i + 1, j), d = id(i, j + 1), e = id(i + 1, j + 1); for (const [p, q, r] of [[a, d, c], [c, d, e]]) if (Math.max(K[p], K[q], K[r]) > 0) I.push(o + p, o + q, o + r); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
