/* LOUPE : cerclage roulé, verre bombé presque transparent barré de reflets, manche tourné (bois lisse ou corne à pans) avec virole.
   Sous le verre, au choix, une feuille nervurée ; sur le cerclage, au choix, un papillon posé.
   loupe({ metal, metalNom, clair, rayon, cerclage, perles, manche: { matiere, couleur, clair, pans }, verre, opacite, feuille: { couleur, nervure } | null,
           fleur: { petale, coeur } | null, papillon: { aile, bord, corps } | null, gemme })
   Repère : verre face à +z, manche vertical vers le bas, bout du manche en y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .1, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: op, depthWrite: false });
/* feuille en pointe : axe le long de +y, longueur L, demi-largeur l */
const feuille = (L, l, n = 14) => { const g = [], d = []; for (let i = 0; i <= n; i++) { const t = i / n, w = l * Math.sin(Math.PI * t) ** .75 * (1 - .25 * t); g.push([-w, t * L]); d.push([w, t * L]); } return [...d, ...g.slice(1, -1).reverse()]; };
/* ailes de papillon : antérieure (pointue) et postérieure (ronde), côté +x */
const aileAv = s => [[0, 0], [.03 * s, .02 * s], [.1 * s, .07 * s], [.13 * s, .1 * s], [.12 * s, .115 * s], [.07 * s, .1 * s], [.02 * s, .05 * s]].map(([x, y]) => [x, y]);
const aileAr = s => [[0, 0], [.02 * s, .005 * s], [.075 * s, -.015 * s], [.095 * s, -.05 * s], [.08 * s, -.085 * s], [.045 * s, -.09 * s], [.012 * s, -.045 * s]];

export function loupe(P = {}) {
  const o = { metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', rayon: .17, cerclage: .024, perles: 0, manche: { matiere: 'bois', couleur: '#7a4a26', clair: '#a8703e', pans: 18 },
    verre: '#cfe6f4', opacite: .3, feuille: null, fleur: null, papillon: null, gemme: null, ...P };
  const k = new Kit(19); k.varie = .03;
  const R = o.rayon, rr = o.cerclage, Lh = .34, yc = Lh + .06 + R + rr, M = o.metalNom, mc = o.metal, cl = o.clair, Mh = o.manche;
  // cerclage roulé et filet intérieur
  k.tore(M, mc, R, rr, 0, yc, 0, { n: 64 });
  k.tore(M, cl, R - rr * .9, rr * .35, 0, yc, rr * .55, { n: 56 }); k.tore(M, cl, R - rr * .9, rr * .35, 0, yc, -rr * .55, { n: 56 });
  if (o.perles) for (let i = 0; i < o.perles; i++) { const t = i / o.perles * Math.PI * 2; k.boule(M, cl, rr * .42, Math.sin(t) * (R + rr * 1.05), yc + Math.cos(t) * (R + rr * 1.05), 0, { n: 8 }); }
  // verre bombé des deux côtés
  for (const s of [1, -1]) k.dome('verre', o.verre, R - rr * .4, 0, yc, 0, { sy: .14 * s, rx: Math.PI / 2, n: 40 });
  // reflets posés sur le bombé
  const bombe = (x, y) => (R - rr * .4) * .14 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * R))) + .004;
  const trait = (x0, y0, x1, y1, r) => k.tube('lumineux', '#e4f0ff', Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; return [x, yc + y, bombe(x, y)]; }), r, 16, 6);
  trait(-R * .62, R * .05, -R * .18, R * .6, .011); trait(-R * .55, -R * .2, -R * .38, R * .0, .008);
  k.plaque('lumineux', '#ffffff', etoile(.034, .007, 4), .004, R * .42, yc - R * .4, bombe(R * .42, -R * .4));
  if (o.feuille) { // feuille nervurée sous le verre, grossie
    const F = o.feuille; k.pousse(-.02, yc - R * .78, -.012, 0, 1, 0, -.55);
    k.plaque('lisse', F.couleur, feuille(R * 1.6, R * .56), .008, 0, 0, 0, { bord: .002 });
    k.tube('lisse', F.nervure, [[0, -.03, .006], [0, R * .78, .007], [0, R * 1.5, .006]], .006, 12, 5);
    for (let i = 1; i <= 4; i++) { const y = R * 1.6 * i / 5.5, w = R * .56 * Math.sin(Math.PI * i / 5.5) ** .75 * .85; for (const s of [-1, 1]) k.tube('lisse', F.nervure, [[0, y, .006], [s * w * .55, y + w * .35, .006], [s * w, y + w * .6, .005]], .0035, 8, 4); }
    k.tire();
  }
  if (o.fleur) { // petite fleur à cinq pétales près de la feuille
    const Fl = o.fleur, fx = R * .38, fy = yc + R * .35;
    for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + .3; k.boule('lisse', Fl.petale, 1, fx + Math.cos(a) * .033, fy + Math.sin(a) * .033, -.006, { sx: .031, sy: .031, sz: .009, n: 12 }); }
    k.boule('lisse', Fl.coeur, .019, fx, fy, -.002, { n: 10, sz: .6 });
  }
  // virole, col et manche tourné
  k.cyl(M, mc, .03, .036, .05, 20, 0, yc - R - rr - .045, 0);
  k.tore(M, cl, .036, .008, 0, yc - R - rr - .045, 0, { rx: Math.PI / 2, n: 20 });
  if (o.gemme) { k.tore(M, cl, .02, .006, 0, yc - R - rr - .02, .034, { n: 16 }); k.boule('gemme', o.gemme, .017, 0, yc - R - rr - .02, .04, { n: 6, sz: .6 }); }
  const top = yc - R - rr - .045, prof = Mh.profil || [[.005, 0], [.038, .004], [.044, .03], [.04, .07], [.03, .12], [.034, .18], [.03, .24], [.026, top - .06], [.034, top - .035], [.034, top - .008], [.024, top]];
  k.tour(Mh.matiere, Mh.couleur, prof, Mh.pans || 18, 0, 0, 0);
  k.cyl(M, mc, .041, .041, .03, 20, 0, -.012, 0);  k.boule(M, cl, .022, 0, -.014, 0, { n: 12, sy: .7 });   // embout
  if (Mh.bagues) for (const y of Mh.bagues) k.tore(M, mc, .033, .007, 0, y, 0, { rx: Math.PI / 2, n: 18 });
  if (o.papillon) { // papillon posé sur le cerclage, ailes entrouvertes en V
    const B = o.papillon, a0 = .62, px = Math.sin(a0) * (R + rr), py = yc + Math.cos(a0) * (R + rr);
    k.pousse(px, py + .008, .012, 0, B.taille || 1.35, -.3, -a0 * .5);
    for (const s of [-1, 1]) {
      k.pousse(0, 0, 0, s * .32, 1);
      k.plaque('email', B.bord, aileAv(1.12).map(([x, y]) => [s * x, y - .004]), .005, 0, 0, -.002, {}); k.plaque('email', B.aile, aileAv(.92).map(([x, y]) => [s * (x + .01), y + .002]), .005, 0, 0, .002, {});
      k.plaque('email', B.bord, aileAr(1.12).map(([x, y]) => [s * x, y]), .005, 0, 0, -.002, {}); k.plaque('email', B.aile, aileAr(.88).map(([x, y]) => [s * (x + .008), y - .006]), .005, 0, 0, .002, {});
      k.boule('email', B.point || '#f2efe6', .007, s * .085, .075, .006, { n: 8, sz: .4 });
      k.tire();
    }
    k.boule('email', B.corps, 1, 0, -.005, .004, { sx: .012, sy: .055, sz: .012, n: 12 });
    k.boule('email', B.corps, .013, 0, .056, .004, { n: 10 });
    for (const s of [-1, 1]) { k.tube('email', B.corps, [[s * .004, .064, .006], [s * .02, .1, .008], [s * .034, .125, .006]], .0025, 8, 4); k.boule('email', B.corps, .0055, s * .034, .125, .006, { n: 8 }); }
    k.tire();
  }
  const g = monter(k); for (const m of g.children) if (m.name === 'verre') m.material = matVerre(o.opacite);
  return g;
}
