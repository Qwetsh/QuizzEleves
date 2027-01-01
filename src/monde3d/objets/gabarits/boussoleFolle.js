/* BOUSSOLE FOLLE : boussole de poche dressée comme une montre (boîtier poli, couronne sertie, anneau), le cadran tourne à la spirale
   hypnotique, trois aiguilles affolées dont une tordue, des traînées de rotation qui luisent, un verre fêlé, et des traits de tremblement
   de part et d'autre du boîtier.
   boussoleFolle({ metal, metalNom, clair, cadran, spirale, aiguilles: [[couleur, angle, longueur, tordue]], trainee, tremble, gemme, felure, rayon })
   Repère : cadran face à +z, centré en (0, 0, 0) ; couronne et anneau en haut (+y). */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';

const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .1, roughness: .03, clearcoat: 1, transparent: true, opacity: op, depthWrite: false });
const TAU = Math.PI * 2;
/* bande en spirale d'Archimède (de r0 à r1 en `tours` tours), largeur w : contour fermé pour plaque() */
function spirale(r0, r1, tours, w, n = 160) {
  const ext = [], int = [];
  for (let i = 0; i <= n; i++) { const t = i / n, a = t * tours * TAU, r = r0 + (r1 - r0) * t, l = w * (.35 + .65 * t); ext.push([Math.cos(a) * (r + l / 2), Math.sin(a) * (r + l / 2)]); int.push([Math.cos(a) * Math.max(.001, r - l / 2), Math.sin(a) * Math.max(.001, r - l / 2)]); }
  return [...ext, ...int.reverse()];
}

export function boussoleFolle(P = {}) {
  const o = { metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', cadran: '#17121e', spirale: '#f2c21a', gemme: '#8a3ae0', rayon: .22,
    aiguilles: [['#d41e2e', .6, .82, false], ['#2fb8e8', -2.3, .66, false]], trainee: null, tremble: '#3a2a4a', felure: true, ...P };
  const k = new Kit(139); k.varie = .03;
  const R = o.rayon, M = o.metalNom, mc = o.metal, cl = o.clair, e = .07;
  // boîtier : dos bombé, flanc, lunette crantée
  k.pousse(0, 0, 0, 0, 1, Math.PI / 2);   // le profil tourné autour de y, couché pour faire face à +z
  k.tour(M, mc, [[.0005, -e / 2 - .014], [R * .8, -e / 2 - .01], [R * .98, -e / 2 + .006], [R + .01, -e / 2 + .02], [R + .012, e / 2 - .01], [R + .018, e / 2], [R + .006, e / 2 + .012], [R - .014, e / 2 + .01], [R - .02, e / 2 - .004]], 72);
  k.tire();
  for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; k.boule(M, cl, .0085, Math.cos(a) * (R + .012), Math.sin(a) * (R + .012), e / 2 + .002, { n: 6 }); }
  // cadran sombre, spirale hypnotique, graduations
  const zc = e / 2 - .006;
  k.cyl('email', o.cadran, R - .018, R - .018, .006, 64, 0, -.003, zc - .003, { rx: Math.PI / 2 });
  k.plaque('email', o.spirale, spirale(.012, R - .04, 3.2, .036), .004, 0, 0, zc + .002, {});
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, r = R - .03; k.boite(M, cl, .008, i % 3 ? .014 : .026, .004, Math.cos(a) * r, Math.sin(a) * r - (i % 3 ? .007 : .013), zc + .004, 0, 0, a - Math.PI / 2); }
  // traînées de rotation qui luisent
  if (o.trainee) for (const [r, a0, da] of [[R * .7, .9, 1.2], [R * .7, 4.1, 1.2]]) {
    const pts = []; for (let i = 0; i <= 20; i++) { const a = a0 + da * i / 20; pts.push([Math.cos(a) * r, Math.sin(a) * r, zc + .012]); }
    k.tube('lumineux', o.trainee, pts, .0055 * (1 + r / R), 30, 6);
  }
  // aiguilles affolées : losanges plats, une tordue
  const za = zc + .016;
  o.aiguilles.forEach(([c, a, l, tordue], i) => {
    const Lg = R * l, w = .02;
    k.pousse(0, 0, za + i * .005, 0, 1, 0, a - Math.PI / 2);
    if (tordue) { k.plaque('email', c, [[-w * .6, 0], [0, -Lg * .25], [w * .6, 0], [w * .4, Lg * .45], [Lg * .18, Lg * .62], [Lg * .1, Lg * .66], [-w * .3, Lg * .5]], .006, 0, 0, 0, { bord: .0015 }); }
    else k.plaque('email', c, [[-w, 0], [0, -Lg * .3], [w, 0], [0, Lg]], .006, 0, 0, 0, { bord: .0015 });
    k.tire();
  });
  k.cyl(M, cl, .016, .016, .012, 16, 0, -.006, za + .016, { rx: Math.PI / 2 }); k.boule(M, mc, .012, 0, 0, za + .024, { n: 12, sz: .6 });
  // verre bombé, fêlure
  k.dome('verre', '#e4eef8', R - .016, 0, 0, zc + .006, { rx: Math.PI / 2, sy: .16, n: 48 });
  const bombe = (x, y) => zc + .006 + (R - .016) * .16 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / ((R - .016) ** 2))) + .002;
  if (o.felure) { const F = [[-R * .78, R * .42], [-R * .5, R * .3], [-R * .42, R * .46], [-R * .2, R * .26], [-R * .06, R * .34]]; k.tube('lumineux', '#ffffff', F.map(([x, y]) => [x, y, bombe(x, y)]), .0028, 30, 5); k.tube('lumineux', '#ffffff', [[-R * .5, R * .3], [-R * .56, R * .1]].map(([x, y]) => [x, y, bombe(x, y)]), .003, 8, 5); }
  k.tube('lumineux', '#eef6ff', [[R * .3, -R * .55], [R * .55, -R * .25]].map(([x, y]) => [x, y, bombe(x, y)]), .006, 12, 6);
  // couronne sertie et anneau
  k.cyl(M, mc, .03, .034, .036, 20, 0, R + .006, 0);
  for (let i = 0; i < 3; i++) k.tore(M, cl, .033, .005, 0, R + .016 + i * .01, 0, { rx: Math.PI / 2, n: 20 });
  k.cyl(M, mc, .024, .024, .02, 20, 0, R + .042, 0);
  k.boule('gemme', o.gemme, .022, 0, R + .07, 0, { n: 7 });
  k.tore(M, mc, .06, .012, 0, R + .13, 0, { n: 32 });
  // traits de tremblement de part et d'autre
  if (o.tremble) for (const s of [-1, 1]) for (const [dr, h] of [[.05, .28], [.09, .2]]) {
    const pts = []; for (let i = 0; i <= 12; i++) { const t = (i / 12 - .5), a = t * h / (R + dr); pts.push([s * Math.cos(a) * (R + dr), Math.sin(a) * (R + dr), 0]); }
    k.tube('email', o.tremble, pts, .009, 20, 8); k.boule('email', o.tremble, .009, ...pts[0], { n: 8 }); k.boule('email', o.tremble, .009, ...pts.at(-1), { n: 8 });
  }
  const g = monter(k); for (const m of g.children) if (m.name === 'verre') m.material = matVerre(.2);
  return g;
}
