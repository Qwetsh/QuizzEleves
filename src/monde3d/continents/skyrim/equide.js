/* LE CHEVAL NORDIQUE : un vrai cheval trapu, sculpté d'une seule peau d'après l'anatomie (omoplate, bras, genou, canon, boulet, paturon ; croupe, cuisse, grasset, jambe, jarret), avec un squelette dedans : il bouge sans couture et ne coûte qu'un seul maillage.
   Repère : +x vers l'avant, +y vers le dos, sabots à y = 0, garrot à 1. equide({ teinte, habiller }) → { groupe, os, jambe(i, dx, dy, bascule), d } ; habiller(q) ajoute crins et harnais : q.peau | q.sur(os) sont des Kits dont les formes suivent la peau ou un os. */
import { THREE, Kit, PI, sin, cos, abs, max, min, hypot, mix, lisse, borne, coul, allege } from './outils.js';
import { sculpter, ell, seg3, chaine, boule, champ, poser } from '../corps_humain_sante/sculpt.js';
import { matUnique } from '../../socle/index.js';
import { memoire } from '../../socle/memoire.js';
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), DEUX = [-1, 1];
/* La tête a son propre repère : u le long du chanfrein depuis la nuque, b vers le front, z de côté */
const NUQUE = [.655, 1.315], DU = [.64, -.768], DB = [.768, .64], TT = 1.1;
export const surTete = (u, b, z = 0) => [NUQUE[0] + (DU[0] * u + DB[0] * b) * TT, NUQUE[1] + (DU[1] * u + DB[1] * b) * TT, z * TT];
export const dansTete = (x, y) => { x -= NUQUE[0]; y -= NUQUE[1]; return [(x * DU[0] + y * DU[1]) / TT, (x * DB[0] + y * DB[1]) / TT]; };
const T = (u, b, z, r) => [...surTete(u, b, z), r * TT], R = (u, b, z, r, o) => boule(...surTete(u, b, z), r * TT, o), S = (a, b, r, s, o) => seg3(surTete(...a), surTete(...b), r * TT, s * TT, o);
/* --- Squelette --- */
export const JAMBES = [1, -1, 1, -1].map((v, i) => { const av = i < 2; return { av, v, hanche: av ? [.355, .76] : [-.34, .8], genou: av ? [.337, .335] : [-.478, .388], boulet: av ? [.33, .125] : [-.446, .125], pied: av ? [.365, 0] : [-.405, 0], z: v * (av ? .118 : .115) }; });
const OS = { corps: [null, 0, .8, 0], cou: ['corps', .33, .92, 0], tete: ['cou', .66, 1.26, 0], oreilleG: ['tete', ...surTete(.0, .02, .045)], oreilleD: ['tete', ...surTete(.0, .02, -.045)], queue1: ['corps', -.53, .93, 0], queue2: ['queue1', -.66, .68, 0] };
JAMBES.forEach((j, i) => { OS['cuisse' + i] = ['corps', ...j.hanche, j.z]; OS['canon' + i] = ['cuisse' + i, ...j.genou, j.z]; OS['sabot' + i] = ['canon' + i, ...j.boulet, j.z]; });
const NOMS = Object.keys(OS), N = Object.fromEntries(NOMS.map((n, i) => [n, i]));
/* De quel os dépend un point de la peau ? Quatre au plus, fondus aux articulations */
function suivre(x, y, z) {
  const W = [], v = z > 0 ? 1 : -1, c = abs(z); let reste = 1; const prend = (o, w) => { if (w > .004) { W.push([N[o], reste * w]); reste *= 1 - w; } };
  if (x > .14 && y > .74) { const s = (x - .33) * .7 + (y - .92) * .714, wc = lisse(-.13, .15, s) * lisse(.14, .3, x); if (wc > 0) { const wt = lisse(-.05, .05, (x - .7) * .9 + (y - 1.23) * .43) * wc; prend('tete', wt); prend('cou', (wc - wt) / max(1e-4, 1 - wt)); } }
  if (y < .84 && x < .56 && x > -.7) { const av = x > 0, i = (av ? 0 : 2) + (v > 0 ? 0 : 1), h = av ? lisse(.76, .56, y) * lisse(.13, .27, x) * mix(lisse(.0, .07, c), 1, lisse(.6, .5, y)) : lisse(.86, .6, y) * lisse(-.12, -.27, x) * mix(lisse(.0, .06, c), 1, lisse(.62, .52, y)), g = av ? lisse(.375, .3, y) : lisse(.43, .35, y - .25 * min(0, x + .478)), s = lisse(.148, .105, y); prend('sabot' + i, h * g * s); prend('canon' + i, h * g * (1 - s) / max(1e-4, 1 - h * g * s)); prend('cuisse' + i, h * (1 - g) / max(1e-4, 1 - h * g)); }
  prend('corps', 1); W.sort((a, b) => b[1] - a[1]); W.length = min(4, W.length); const t = W.reduce((s, w) => s + w[1], 0); for (const w of W) w[1] /= t; return W;
}
/* --- Muscles --- */
function formes() {
  const F = [ell(.09, .765, 0, .38, .24, .195, { k: .1 }), ell(-.14, .785, 0, .3, .2, .19, { k: .1 }), ell(.33, .765, 0, .18, .225, .16, { k: .08 }), ell(-.36, .83, 0, .205, .172, .175, { k: .1 }), seg3([.04, .94, 0], [.29, .955, 0], .05, .058, { k: .09 }), seg3([-.02, .93, 0], [-.4, .935, 0], .05, .06, { k: .08 })];
  /* encolure : crête, masse, gorge */
  F.push(...chaine([[.2, .945, 0, .066], [.34, 1.08, 0, .062], [.49, 1.225, 0, .055], [.625, 1.315, 0, .046]], { k: .09 }), ...chaine([[.3, .87, 0, .135], [.44, 1.03, 0, .1], [.56, 1.16, 0, .083], [.655, 1.255, 0, .072]], { k: .09 }), ...chaine([[.44, .79, 0, .105], [.535, .95, 0, .075], [.625, 1.09, 0, .058], [.69, 1.17, 0, .052]], { k: .08 }));
  for (const v of DEUX) {
    /* poitrail, omoplate, bras, avant-bras */
    F.push(ell(.455, .72, v * .072, .075, .11, .07, { k: .045 }), seg3([.265, .93, v * .098], [.42, .75, v * .135], .062, .08, { k: .05 }), ell(.285, .69, v * .14, .1, .1, .058, { rz: .55, k: .05 }), ...chaine([[.34, .66, v * .135, .088], [.337, .5, v * .124, .058], [.337, .37, v * .118, .041]], { k: .045 }), ell(.355, .55, v * .143, .045, .11, .042, { k: .035 }));
    F.push(ell(.342, .335, v * .118, .043, .05, .042, { k: .028 }), seg3([.338, .31, v * .118], [.332, .15, v * .118], .03, .028, { k: .02 }), seg3([.31, .31, v * .118], [.304, .14, v * .118], .017, .02, { k: .022 }), boule(.328, .125, v * .118, .039, { k: .026 }), seg3([.33, .115, v * .118], [.362, .06, v * .118], .032, .038, { k: .02 }));
    /* croupe, cuisse, fesse, grasset, jambe, jarret */
    F.push(boule(-.26, .915, v * .13, .038, { k: .07 }), ell(-.35, .75, v * .115, .15, .2, .082, { rz: .12, k: .06 }), ell(-.475, .755, v * .08, .08, .155, .072, { k: .05 }), boule(-.225, .615, v * .135, .068, { k: .06 }), seg3([-.3, .615, v * .125], [-.463, .425, v * .115], .088, .044, { k: .05 }), seg3([-.45, .58, v * .115], [-.512, .43, v * .115], .035, .019, { k: .035 }));
    F.push(ell(-.478, .385, v * .115, .042, .054, .038, { k: .025 }), boule(-.514, .425, v * .115, .021, { k: .02 }), seg3([-.472, .35, v * .115], [-.449, .15, v * .115], .032, .03, { k: .02 }), seg3([-.502, .37, v * .115], [-.476, .14, v * .115], .018, .02, { k: .022 }), boule(-.448, .125, v * .115, .04, { k: .026 }), seg3([-.444, .115, v * .115], [-.408, .06, v * .115], .033, .039, { k: .02 }));
  }
  /* creux qui dessinent les muscles */
  F.push(seg3([.545, .74, 0], [.52, .62, 0], .014, .014, { op: '-', k: .035 }));
  for (const v of DEUX) F.push(seg3([.3, 1.0, v * .155], [.5, .82, v * .178], .02, .022, { op: '-', k: .05 }), seg3([.2, .9, v * .222], [.19, .63, v * .222], .024, .024, { op: '-', k: .05 }), seg3([.27, .8, v * .222], [.4, .66, v * .222], .012, .012, { op: '-', k: .03 }), seg3([-.155, .6, v * .205], [-.185, .72, v * .222], .012, .012, { op: '-', k: .05 }), seg3([-.455, .92, v * .19], [-.41, .64, v * .212], .012, .014, { op: '-', k: .035 }), seg3([-.25, .8, v * .222], [-.33, .66, v * .216], .01, .01, { op: '-', k: .03 }), seg3([.5, .87, v * .122], [.65, 1.12, v * .097], .008, .006, { op: '-', k: .04 }));
  /* tête : crâne, front, joue ronde, chanfrein, mufle, menton, arcades */
  F.push(R(.05, -.05, 0, .066, { k: .05 }), R(.12, -.045, 0, .068, { k: .05 }), ...chaine([T(.15, -.035, 0, .05), T(.27, -.03, 0, .034), T(.385, -.036, 0, .034)], { k: .04 }), ...chaine([T(.15, -.085, 0, .058), T(.27, -.075, 0, .044), T(.37, -.068, 0, .041)], { k: .04 }), ...chaine([T(.17, -.13, 0, .034), T(.28, -.112, 0, .028), T(.375, -.1, 0, .028)], { k: .035 }), R(.4, -.055, 0, .046, { k: .03 }), R(.425, -.07, 0, .036, { k: .025 }), R(.405, -.115, 0, .024, { k: .02 }));
  for (const v of DEUX) F.push(ell(...surTete(.13, -.115, v * .038), .086, .086, .034, { k: .03 }), S([.115, -.012, v * .042], [.165, -.03, v * .058], .024, .022, { k: .025 }), S([.19, -.06, v * .046], [.31, -.062, v * .034], .013, .01, { k: .02 }), S([.33, -.03, v * .02], [.41, -.035, v * .026], .02, .022, { k: .02 }), R(.423, -.03, v * .042, .013, { op: '-', k: .014 }), R(.16, -.052, v * .078, .013, { op: '-', k: .02 }));
  return F;
}
let FORMES, D; export const surface = () => (FORMES ||= formes(), D ||= champ(FORMES)); // la distance à la peau nue : sangles et tapis s'y posent
export const naseau = [.423, -.03], oeil = [.158, -.036, .07];
/* --- Formes souples pour crins et cuirs --- */
/* Mèche : lentille effilée le long de P, large de l dans la direction dir, épaisse de e ; claire au bout */
export function meche(k, P, l, e, c1, c2, dir = [1, 0, 0], n = 6, bout = 0) {
  if (allege()) n = max(3, n - 2); const cu = new THREE.CatmullRomCurve3(P.map(p => V3(...p))), p = [], c = [], I = [], a = coul(c1), b = coul(c2), q = new THREE.Color(), d = V3(...dir), w = V3(), m = V3();
  for (let i = 0; i <= n; i++) { const u = i / n, o = cu.getPoint(u), t = cu.getTangent(u), s = (.62 + .38 * sin(PI * min(1, u * 1.25 + .1))) * (1 - (1 - bout) * u ** 3.2); w.copy(d).addScaledVector(t, -t.dot(d)).normalize(); m.crossVectors(t, w); for (let j = 0; j < 4; j++) { const g = j % 2 ? m : w, r = (j < 2 ? 1 : -1) * (j % 2 ? e : l * .5) * s; p.push(o.x + g.x * r, o.y + g.y * r, o.z + g.z * r); q.copy(a).lerp(b, u).multiplyScalar(j % 2 ? 1.08 : .74); c.push(q.r, q.g, q.b); } if (i < n) for (let j = 0; j < 4; j++) { const x = i * 4 + j, y = i * 4 + (j + 1) % 4; I.push(x, y, x + 4, y, y + 4, x + 4); } }
  if (bout) { const j = p.length / 3 - 4; I.push(j, j + 1, j + 2, j, j + 2, j + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(I); g.computeVertexNormals(); return poser(k, 'lisse', g, {});
}
/* Pose un point sur la peau (à e du poil) ; s'arrête dès qu'il y est */
export function projeter(d, [x, y, z], e = 0) { const h = .01; for (let i = 0; i < 6; i++) { const v = d(x, y, z) - e; if (abs(v) < 4e-4) break; const a = d(x + h, y, z) - d(x - h, y, z), b = d(x, y + h, z) - d(x, y - h, z), c = d(x, y, z + h) - d(x, y, z - h), l = hypot(a, b, c) || 1; x -= a / l * v; y -= b / l * v; z -= c / l * v; } return [x, y, z]; }
/* Ligne du haut de l'encolure, du garrot (0) à la nuque (1) : les crins y poussent */
export const crete = u => { const P = [[.2, 1.06], [.34, 1.2], [.49, 1.34], [.62, 1.42]], i = min(2, u * 3 | 0), f = u * 3 - i; return projeter(surface(), [mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f), 0], 0); };
/* Courroie posée sur la peau : large de l, épaisse de h ; ferme = boucle */
export function courroie(k, c, P, l = .03, h = .008, { n = 0, ferme = false, e = .002 } = {}) {
  const d = surface(), cu = new THREE.CatmullRomCurve3(P.map(p => V3(...projeter(d, p, e))), ferme), L = cu.getLength(); n ||= max(4, Math.round(L / (allege() ? .1 : .055))); const Q = cu.getSpacedPoints(n).map(p => V3(...projeter(d, p.toArray(), e))), p = [], I = [], t = V3(), m = V3(), w = V3(), z = .01, col = coul(c), C = []; if (ferme) { Q.length = n; }
  const m0 = ferme ? n : n + 1; for (let i = 0; i < m0; i++) { const o = Q[i], a = Q[ferme ? (i + m0 - 1) % m0 : max(0, i - 1)], b = Q[ferme ? (i + 1) % m0 : min(m0 - 1, i + 1)]; t.subVectors(b, a).normalize(); m.set(d(o.x + z, o.y, o.z) - d(o.x - z, o.y, o.z), d(o.x, o.y + z, o.z) - d(o.x, o.y - z, o.z), d(o.x, o.y, o.z + z) - d(o.x, o.y, o.z - z)).normalize(); w.crossVectors(t, m).normalize(); for (const [s, q, f] of [[-.5, -.004, .6], [-.42, h, 1.1], [.42, h, 1.1], [.5, -.004, .6]]) { p.push(o.x + w.x * s * l + m.x * q, o.y + w.y * s * l + m.y * q, o.z + w.z * s * l + m.z * q); C.push(col.r * f, col.g * f, col.b * f); } }
  for (let i = 0; i < (ferme ? m0 : m0 - 1); i++) for (let j = 0; j < 3; j++) { const x = i * 4 + j, y = ((i + 1) % m0) * 4 + j; I.push(x, x + 1, y, y, x + 1, y + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return poser(k, 'lisse', g, {});
}
/* Étoffe ou cuir moulé sur le dos : f(u, v) → { x, a, e, c } (a = angle depuis le haut, e = hauteur au-dessus du poil, c = couleur) */
export function etoffe(k, f, nu, nv, yc = .8) {
  if (allege()) { nu = max(3, Math.round(nu * .6)); nv = max(4, Math.round(nv * .6)); } const d = surface(), p = [], C = [], I = [];
  for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const { x, a, e, c } = f(i / nu, j / nv); let lo = 0, hi = .5; for (let q = 0; q < 10; q++) { const r = (lo + hi) / 2; d(x, yc + r * cos(a), r * sin(a)) < 0 ? lo = r : hi = r; } const r = hi + e; p.push(x, yc + r * cos(a), r * sin(a)); const q = coul(c); C.push(q.r, q.g, q.b); if (i < nu && j < nv) { const o = i * (nv + 1) + j, m = o + nv + 1; I.push(o, o + 1, m, m, o + 1, m + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return poser(k, 'lisse', g, {});
}
/* Oreille en cornet, ouverte vers l'avant et le dehors */
function oreille(k, v, c, dedans, l = .135) {
  const a = V3(...surTete(-.005, -.005, v * .04)), haut = V3(-DU[0] * .82 + DB[0] * .42, -DU[1] * .82 + DB[1] * .42, v * .16).normalize(), av = V3(DB[0], DB[1], v * .75); av.addScaledVector(haut, -av.dot(haut)).normalize(); const w = V3().crossVectors(haut, av), nu = 6, nv = 6;
  for (const [s, col] of [[1, c], [.8, dedans]]) { const p = [], C = [], I = [], q = coul(col); for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = i / nu, r = s * .036 * (.62 + .75 * sin(PI * u ** .8 * .62 + .25)) * (1 - u ** 4) , t = mix(-2.35, 2.35, j / nv), x = -cos(t) * r * .75, y = sin(t) * r, o = a.clone().addScaledVector(haut, u * l).addScaledVector(av, x + .012 * sin(u * PI)).addScaledVector(w, y); p.push(o.x, o.y, o.z); const f = s < 1 ? .55 + .5 * u : u > .8 ? .55 : 1; C.push(q.r * f, q.g * f, q.b * f); if (i < nu && j < nv) { const e = i * (nv + 1) + j, m = e + nv + 1; s < 1 ? I.push(e, e + 1, m, m, e + 1, m + 1) : I.push(e, m, e + 1, e + 1, m, m + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); poser(k, 'lisse', g, {}); }
}
const MEM = memoire({}), matiere = () => MEM.poil ||= matUnique('lisse', { roughness: .74 });
/* Mors, montants, frontal, muserolle, sous-gorge : la bride de tout cheval. m = métal */
export function bride(q, c, m = '#e2b34a') {
  const k = q.sur('tete'), an = (u, b, r, z, n = 8) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * PI; return surTete(u, b + r * cos(a), z * sin(a)); }); courroie(k, c, an(.29, -.065, .075, .07), .026, .007, { ferme: true, n: 18 });
  for (const v of DEUX) { courroie(k, c, [surTete(.015, .02, v * .045), surTete(.09, -.05, v * .08), surTete(.19, -.085, v * .08), surTete(.3, -.075, v * .06), surTete(.35, -.085, v * .05)], .02, .007); courroie(k, c, [surTete(.02, .02, v * .05), surTete(.06, -.1, v * .08), surTete(.1, -.2, v * .045)], .014, .006); const B = surTete(.35, -.088, v * .052), F = surTete(.085, -.035, v * .084); k.tore('lisse', m, .022, .006, ...B, { n: 10, rx: 0, ry: v * .3 }); k.boule('lisse', m, .016, ...F, { n: 7, sz: .6 }); }
  courroie(k, c, [surTete(.085, -.035, -.08), surTete(.085, .02, -.04), surTete(.085, .03, 0), surTete(.085, .02, .04), surTete(.085, -.035, .08)], .02, .007);
}
/* Fanons : les longs poils qui couvrent les sabots des chevaux du Nord */
export function fanons(q, c1, c2, l = 1) { const k = q.peau; for (const j of JAMBES) for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .3 * j.v, x = cos(a), z = sin(a), e = (x < 0 ? 1.15 : .85) * (.92 + .16 * ((i * 7) % 3) / 2), cx = mix(j.boulet[0], j.pied[0], .5); meche(k, [[j.boulet[0] + x * .026, .215 - .02 * (x > 0), j.z + z * .026], [j.boulet[0] + x * .05 * e, .15, j.z + z * .048 * e], [cx + x * .078 * e * l, .075, j.z + z * .074 * e * l], [cx + x * .088 * e * l, .022, j.z + z * .084 * e * l]], .066, .018, c1, c2, [-z, 0, x], 4); } }
/* Le corps nu, sculpté une seule fois pour tous les chevaux ; sa « couleur » retient seulement les creux (rouge), la robe se peint ensuite */
export const corpsNu = () => MEM['nu' + allege()] ||= (() => { const d = surface(), c = new THREE.Color(); return sculpter({ min: [-.62, .02, -.27], max: [1.03, 1.42, .27], pas: .0355, F: FORMES, leger: 1.7, teinte: (x, y, z, n) => c.setRGB(borne((.05 - d(x + n[0] * .05, y + n[1] * .05, z + n[2] * .05)) / .05), 0, 0) }); })();
/* --- Le cheval entier --- */
export function equide({ teinte, oreilles = '#8a6a48', dedans = '#3a2620', yeux = '#1a0f0a', paupiere = '#2a1c16', sabot = '#2b2422', liseret = '#5a4a40', ombre = true, habiller = null }) {
  const d = surface(), P = [], Nn = [], C = [], I = [], SI = [], SW = [], c0 = new THREE.Color();
  const verse = (L, w) => { const n0 = P.length / 3, n = L.p.length / 3; for (let i = 0; i < L.p.length; i++) { P.push(L.p[i]); Nn.push(L.n[i]); C.push(L.c[i]); } for (let i = 0; i < n; i++) { const W = w(L.p[i * 3], L.p[i * 3 + 1], L.p[i * 3 + 2]); for (let q = 0; q < 4; q++) { SI.push(W[q]?.[0] || 0); SW.push(W[q]?.[1] || 0); } } if (L.i) for (const i of L.i) I.push(n0 + i); else for (let i = 0; i < n; i++) I.push(n0 + i); };
  const g = corpsNu(), p = g.attributes.position.array, nm = g.attributes.normal.array, cr = g.attributes.color.array, c = new Float32Array(p.length), n = [0, 0, 0];
  for (let i = 0; i < p.length; i += 3) { const x = p[i], y = p[i + 1], [u, b] = dansTete(x, y); n[0] = nm[i]; n[1] = nm[i + 1]; n[2] = nm[i + 2]; c0.copy(teinte(x, y, p[i + 2], n, x > .6 && y > .9 ? u : -1, b)).multiplyScalar(1 - .42 * cr[i]).toArray(c, i); }
  verse({ p, n: nm, c, i: g.index.array }, suivre);
  const K = {}, q = { peau: (K.peau ||= new Kit(3)), sur: o => K[o] ||= new Kit(4), d }; for (const k of Object.values(K)) k.varie = 0; const tete = q.sur('tete'); tete.varie = 0;
  for (const v of DEUX) { /* yeux, paupières, oreilles, commissure des lèvres */
    const [u, b, z] = oeil, E = surTete(u, b, v * z); tete.boule('lisse', yeux, .026, E[0], E[1], v * .069, { n: 10 }); tete.boule('lisse', yeux, .02, ...surTete(naseau[0] - .004, naseau[1] - .004, v * .034), { n: 7, sx: .62, sy: 1.05, sz: .5, rz: .7 }); tete.boule('lisse', '#fff6e4', .006, E[0] + .005, E[1] + .013, v * .0895, { n: 6 }); meche(tete, [surTete(u - .03, b - .006, v * .068), surTete(u - .004, b + .021, v * .078), surTete(u + .03, b - .002, v * .066)], .016, .007, paupiere, paupiere, [0, 0, 1], 5);
    oreille(q.sur(v > 0 ? 'oreilleG' : 'oreilleD'), v, oreilles, dedans); meche(tete, [surTete(.428, -.094, v * .012), surTete(.395, -.092, v * .037), surTete(.35, -.093, v * .042)], .009, .005, paupiere, paupiere, [DB[0], DB[1], 0], 4);
  }
  JAMBES.forEach((j, i) => { const k = q.sur('sabot' + i); k.varie = 0; k.cyl('lisse', sabot, .047, .066, .075, 12, j.pied[0] - .004, 0, j.z, { rz: .0 }); k.cyl('lisse', liseret, .05, .053, .014, 12, j.pied[0] - .004, .068, j.z); });
  habiller?.(q); for (const [n, k] of Object.entries(K)) for (const L of Object.values(k.lots)) verse(L, n === 'peau' ? suivre : n === 'renes' ? q.renes : n.startsWith('queue') ? (x, y) => { const w = lisse(.82, .5, y); return [[N.queue2, w], [N.queue1, 1 - w]]; } : () => [[N[n], 1]]);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); G.setIndex(I);
  const os = {}; for (const n of NOMS) { const b = os[n] = new THREE.Bone(), [p, x, y, z] = OS[n]; b.position.set(x, y, z); if (p) { const a = OS[p]; b.position.sub(V3(a[1], a[2], a[3])); os[p].add(b); } }
  const groupe = new THREE.Group(), sq = new THREE.Skeleton(NOMS.map(n => os[n])), monte = (geo, om) => { const m = new THREE.SkinnedMesh(geo, matiere()); m.name = 'lisse'; m.castShadow = om; m.receiveShadow = !om; m.boundingSphere = new THREE.Sphere(V3(.15, .7, 0), 1.35); m.bind(sq, new THREE.Matrix4()); groupe.add(m); return m; }; groupe.add(os.corps); groupe.userData.vif = true; groupe.updateMatrixWorld(true); sq.calculateInverses(); monte(G, false);
  /* l'ombre : quelques formes simples cachées sous la peau, sur le même squelette */
  if (ombre) { P.length = Nn.length = C.length = I.length = SI.length = SW.length = 0; const k = new Kit(1), c = '#3a2c24'; k.varie = 0; k.boule('lisse', c, .16, .0, .8, 0, { n: 6, sx: 2.6 }); k.boule('lisse', c, .11, .36, .78, 0, { n: 6, sy: 1.5 }); const t = (a, b, r, s = r) => { const A = V3(...a), B = V3(...b), l = A.distanceTo(B), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), B.clone().sub(A).normalize()), 'YXZ'); k.add('lisse', new THREE.CylinderGeometry(s, r, l, 5, 2, true), c, { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, z: (a[2] + b[2]) / 2, rx: e.x, ry: e.y, rz: e.z }); };
    t([.36, .92, 0], [.62, 1.24, 0], .1, .06); t(surTete(.02, -.06), surTete(.4, -.06), .055, .032); for (const j of JAMBES) { t([...j.hanche, j.z], [...j.genou, j.z], .06, .027); t([...j.genou, j.z], [...j.boulet, j.z], .026, .022); t([...j.boulet, j.z], [j.pied[0], .02, j.z], .024, .04); } verse(k.lots.lisse, suivre);
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); o.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); o.setIndex(I); monte(o, true); }
  /* Pose d'une jambe : déplacement du sabot (dx, dy) depuis l'aplomb ; le genou plie vers l'avant, le jarret vers l'arrière */
  const M = JAMBES.map(j => { const a = [j.genou[0] - j.hanche[0], j.genou[1] - j.hanche[1]], b = [j.boulet[0] - j.genou[0], j.boulet[1] - j.genou[1]]; return { la: hypot(...a), lb: hypot(...b), aa: Math.atan2(a[1], a[0]), ab: Math.atan2(b[1], b[0]), x: j.boulet[0] - j.hanche[0], y: j.boulet[1] - j.hanche[1] }; });
  const jambe = (i, dx = 0, dy = 0, bascule = 0) => { const m = M[i], s = JAMBES[i].av ? 1 : -1; let x = m.x + dx, y = m.y + dy, l = hypot(x, y); const lm = (m.la + m.lb) * .9995; if (l > lm) { x *= lm / l; y *= lm / l; l = lm; } if (l < .24) { x *= .24 / l; y *= .24 / l; l = .24; }
    const w = Math.acos(borne((m.la ** 2 + l * l - m.lb ** 2) / (2 * m.la * l), -1, 1)), t = Math.atan2(y, x) + s * w, kx = cos(t) * m.la, ky = sin(t) * m.la, a = t - m.aa, b = Math.atan2(y - ky, x - kx) - m.ab; os['cuisse' + i].rotation.z = a; os['canon' + i].rotation.z = b - a; os['sabot' + i].rotation.z = bascule - b; };
  return { groupe, os, jambe, triangles: G.index.count / 3 };
}
