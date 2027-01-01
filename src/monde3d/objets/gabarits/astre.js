/* ASTRE : étoile ou soleil protecteur, frappé d'un écu (le bouclier, emblème de la série « protection »).
   'etoile' : étoile à cinq branches rebondie comme un coussin, liseré de métal, écu émaillé au cœur, rivets entre les branches.
   'soleil' : disque d'or rayonnant (rayons droits et rayons ondulés alternés), écu-gemme lumineux au centre dans un chaton d'or,
              anneau d'orbite incliné qui porte une petite gemme, étincelles autour.
   astre({ forme, rayon, corps, lisere, metal, metalNom, clair, ecu: { couleur, bord, lueur }, rayons, gemmes, halo, orbite: { couleur, gemme } | null, etincelles })
   Repère : face vers +z, centre en (0, 0, 0), une branche (ou un rayon) vers +y.
   ecu(l, h) : contour d'écu (bouclier à pointe) dans le plan xy, centré, pointe vers -y ; réutilisé par les gabarits voisins (satellite, charge). */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const PI = Math.PI;

/* écu : haut légèrement bombé, flancs droits sur un tiers, puis courbe jusqu'à la pointe */
export const ecu = (l, h, n = 12) => {
  const W = l / 2, H = h / 2, yr = H - h * .36, d = [[0, H + h * .035], [W * .5, H + h * .02], [W * .94, H], [W, H - h * .04], [W, yr]];
  for (let i = 1; i <= n; i++) { const t = i / n, u = 1 - t, cx = W, cy = -H + (yr + H) * .2; d.push([u * u * W + 2 * u * t * cx, u * u * yr + 2 * u * t * cy + t * t * -H]); }
  const g = d.slice(1, -1).map(([x, y]) => [-x, y]).reverse(); return [...d, ...g];
};

/* étoile à cinq branches : distance signée dans le plan (d'après la formule classique, branche vers +y) */
const K1X = .809016994375, K1Y = -.587785252292;
function etoile2(px, py, r, rf) {
  let x = Math.abs(px), y = py, d = Math.max(K1X * x + K1Y * y, 0); x -= 2 * d * K1X; y -= 2 * d * K1Y;
  d = Math.max(-K1X * x + K1Y * y, 0); x += 2 * d * K1X; y -= 2 * d * K1Y;
  x = Math.abs(x); y -= r;
  const bx = rf * -K1Y, by = rf * K1X - 1, h = Math.max(0, Math.min(r, (x * bx + y * by) / (bx * bx + by * by)));
  return Math.hypot(x - bx * h, y - by * h) * Math.sign(y * bx - x * by);
}
/* rayon en flamme le long de +y : base large, pointe qui ondule d'un côté ; longueur L, demi-largeur w, s = sens */
const langue = (L, w, s = 1, n = 12) => { const d = [], g = []; for (let i = 0; i <= n; i++) { const t = i / n, l = w * Math.sin(Math.PI * (.5 + .5 * t)) ** .7, o = s * w * .8 * Math.sin(t * Math.PI * 1.1) * t; d.push([o + l, t * L]); g.push([o - l, t * L]); } return [...d.slice(0, -1), [s * w * .3, L * 1.06], ...g.slice(0, -1).reverse()]; };
/* étincelle à quatre branches */
const scintille = (k, c, r, x, y, z) => k.plaque('lumineux', c, etoile(r, r * .22, 4), r * .12, x, y, z, {});

export function astre(P = {}) {
  const o = { forme: 'etoile', rayon: .26, corps: '#2a62b0', lisere: '#8f8a80', lisereNom: 'acier', metal: '#8f8a80', metalNom: 'acier', clair: '#c8c2b4',
    ecu: { couleur: '#46c4e4', bord: '#8f8a80', lueur: false }, rayons: 12, orbite: null, etincelles: 0, rivets: true, ...P };
  const g = new THREE.Group(), k = new Kit(71); k.varie = .03;
  const M = o.metalNom, mc = o.metal, cl = o.clair, R = o.rayon, E = o.ecu;
  if (o.forme === 'etoile') {
    // coussin étoilé : épais au cœur, bords arrondis ; le liseré (bord) est peint d'une autre couleur que le corps
    const rf = o.creux || .5, t0 = .024, t1 = o.bombe || .05, ro = .02;
    const f = (x, y, z) => {
      const d2 = etoile2(x, y, R, rf) - .012, T = t0 + t1 * pas01(0, R * .42, -d2), a = d2 + ro, b = Math.abs(z) - T + ro;
      return Math.hypot(Math.max(a, 0), Math.max(b, 0)) + Math.min(Math.max(a, b), 0) - ro;
    };
    const C = rgb(o.corps), L = rgb(o.lisere);
    const teinte = (x, y, z, nx, ny, nz) => { const d2 = etoile2(x, y, R, rf) - .012, bord = pas01(-.026, -.018, d2); let c = mele(C, fois(C, 1.18), .4 * bruit3(x * 9, y * 9, z * 9)); c = mele(c, L, bord); return mele(c, fois(c, 1.15), .3 * Math.max(0, ny)); };
    g.add(piece('email', sculpte(f, [-R * 1.02, -R * .86, -.09, R * 1.02, R * 1.04, .09], .0045, { couleur: teinte, ombre: .45 })));
    // écu au cœur, posé sur le bombé, bordé de métal
    const zf = t0 + t1 - .004;
    k.plaque(E.bordNom || M, E.bord, ecu(.15, .17), .016, 0, -.004, zf, { bord: .004 });
    k.plaque(E.lueur ? 'lumineux' : 'email', E.couleur, ecu(.118, .138), .012, 0, -.002, zf + .008, { bord: .003 });
    k.plaque(E.bordNom || M, E.bord, [[-.006, -.045], [.006, -.045], [.006, .05], [-.006, .05]], .006, 0, -.002, zf + .016, {});     // croix de l'écu
    k.plaque(E.bordNom || M, E.bord, [[-.04, .012], [.04, .012], [.04, .024], [-.04, .024]], .006, 0, -.002, zf + .016, {});
    if (o.rivets) for (let i = 0; i < 5; i++) { const a = Math.PI / 2 + Math.PI / 5 + i * Math.PI * 2 / 5, r = R * .42; k.boule(M, cl, .011, Math.cos(a) * r, Math.sin(a) * r, t0 + t1 * .55, { n: 10, sz: .6 }); }
  } else {
    // soleil : rayons alternés derrière, disque bombé, chaton et écu-gemme
    const n = o.rayons, Rd = R * (o.disque || .5);
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2, grand = i % 2 === 0, L = grand ? R * (o.longs || .56) : R * (o.courts || .44), w = grand ? (o.largeLong || .05) : (o.largeCourt || .042);
      k.pousse(Math.sin(a) * Rd * .82, Math.cos(a) * Rd * .82, grand ? -.012 : -.022, 0, 1, 0, -a);
      if (grand) k.plaque(M, mc, [[-w, 0], [w, 0], [w * .16, L], [-w * .16, L]], .022, 0, 0, 0, { bord: .006 });
      else k.plaque(M, cl, langue(L, w, i % 4 === 1 ? 1 : -1), .018, 0, 0, 0, { bord: .005 });
      k.tire();
    }
    k.tour(M, mc, [[0, -.03], [Rd, -.03], [Rd + .012, -.012], [Rd + .01, .01], [Rd * .9, .028], [Rd * .5, .04], [0, .044]], 64, 0, 0, 0, { rx: Math.PI / 2 });   // disque bombé
    k.tore(M, cl, Rd + .004, .012, 0, 0, .004, { n: 64 });
    for (let i = 0; i < 24; i++) { const a = (i + .5) / 24 * Math.PI * 2; k.boule(M, cl, .008, Math.cos(a) * (Rd - .022), Math.sin(a) * (Rd - .022), .034, { n: 8 }); }   // grènetis
    // chaton d'or et écu-gemme qui luit
    const se = E.taille || 1;
    k.plaque(M, cl, ecu(.2 * se, .23 * se), .02, 0, -.006 * se, .046, { bord: .006 });
    k.plaque('gemme', E.couleur, ecu(.165 * se, .19 * se), .03, 0, -.004 * se, .06, { bord: .008 });
    for (const [x, y] of [[-.1, .1], [.1, .1], [0, -.128]]) k.boule(M, cl, .01, x * se, y * se, .058, { n: 8, sz: .7 });   // griffes du chaton
    if (o.halo) k.cyl('lumineux', o.halo, R * .98, R * .98, .004, 64, 0, -.002, -.05, { rx: PI / 2 });   // halo derrière les rayons
    if (o.gemmes) for (let i = 0; i < n; i += 2) { const a = i / n * PI * 2; k.boule('gemme', o.gemmes, .017, Math.sin(a) * (Rd - .002), Math.cos(a) * (Rd - .002), .03, { n: 6, sz: .7 }); k.tore(M, cl, .018, .004, Math.sin(a) * (Rd - .002), Math.cos(a) * (Rd - .002), .027, { n: 14 }); }
    if (o.orbite) { // anneau d'orbite incliné et sa petite planète-gemme
      const O = o.orbite, Ro = R * 1.04;
      k.pousse(0, 0, 0, 0, 1, 1.18, .42);
      k.tore(M, O.couleur || mc, Ro, .008, 0, 0, 0, { n: 96 });
      const a = 2.2; k.boule('gemme', O.gemme, .03, Math.cos(a) * Ro, Math.sin(a) * Ro, 0, { n: 10 }); k.tore(M, cl, .03, .006, Math.cos(a) * Ro, Math.sin(a) * Ro, 0, { n: 16, rx: Math.PI / 2 });
      k.tire();
    }
    if (o.etincelles) { const S = [[R * .98, R * .9, .03, .05], [-R * 1.02, R * .66, .02, .034], [R * 1.05, -R * .62, .01, .03], [-R * .8, -R * 1.0, .02, .026]]; for (const [x, y, z, r] of S.slice(0, o.etincelles)) scintille(k, o.etincelle || '#ffe9a0', r, x, y, z); }
  }
  g.add(monter(k)); return g;
}
