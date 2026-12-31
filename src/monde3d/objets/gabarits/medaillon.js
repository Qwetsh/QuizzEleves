/* MÉDAILLON À BOÎTIER : boîte ronde tournée, sur cordon ou chaîne.
   medaillon({ type: 'boussole' | 'souvenir', metal, couleur, clair, R, … })
   boussole : cadran d'émail, rose des vents à pointes taillées, aiguille rouge, verre bombé, remontoir ; pierre au pivot.
   souvenir : médaillon à clapet entrouvert (charnière à gauche) : portrait miniature dans la boîte, myosotis dans le couvercle.
   Repère : boîte face à +z, centrée en (0, 0), bélière vers le haut. */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { PI, ovale, chaine, cordon, taille } from './joaillerie.js';

/* rose des vents : chaque pointe en deux facettes, une claire, une sombre (l'arête accroche la lumière) */
function rose(k, m, clair, sombre, R, r, n, a0, z) {
  for (let i = 0; i < n; i++) { const a = a0 + i / n * PI * 2, tx = Math.sin(a) * R, ty = Math.cos(a) * R, g = a - PI / n, d = a + PI / n;
    k.plaque(m, clair, [[0, 0], [Math.sin(g) * r, Math.cos(g) * r], [tx, ty]], .008, 0, 0, z, { bord: .002 });
    k.plaque(m, sombre, [[0, 0], [tx, ty], [Math.sin(d) * r, Math.cos(d) * r]], .008, 0, 0, z, { bord: .002 }); }
}

export function medaillon(P = {}) {
  const o = { type: 'boussole', metal: 'bronze', couleur: '#c9a24a', clair: '#ead2a0', R: .27, cadran: '#2f5f9e', rose: '#ead2a0', aiguille: '#d0202a', pierre: '#57b6d9',
    portrait: '#2b4c86', peau: '#e8b48c', cheveux: '#5a3018', fleur: '#4f8fe8', ouverture: -2.25, attache: 'cordon', lien: '#7a4a26', lienMat: 'cuir', noeud: null, noeudMat: null, echelle: .84, ...P };
  const { R } = o, k = new Kit(81); k.varie = .03;
  if (o.type === 'boussole') {
    k.pousse(0, 0, 0, 0, 1, PI / 2);
    k.tour(o.metal, o.couleur, [[.0005, -.06], [R * .7, -.06], [R * .95, -.045], [R + .02, -.015], [R + .028, .02], [R + .012, .046], [R * .93, .05], [R * .91, .022], [.0005, .022]], 72);
    k.tire();
    k.tore(o.metal, o.clair, R + .022, .01, 0, 0, .0, { n: 72 });                                  // filet sur la tranche
    k.plaque('email', o.cadran, ovale(R * .9, R * .9), .006, 0, 0, .024);
    for (let i = 0; i < 32; i++) { const a = i / 32 * PI * 2, l = i % 4 ? .022 : .04; k.boite('email', o.rose, i % 4 ? .006 : .01, l, .004, Math.sin(a) * (R * .84 - l / 2), Math.cos(a) * (R * .84 - l / 2) - l / 2, .028, 0, 0, -a); }
    rose(k, o.metal, o.couleur, '#8a6420', R * .5, R * .09, 4, PI / 4, .03);                   // pointes de biais, laiton
    rose(k, 'email', o.rose, '#b89a62', R * .74, R * .13, 4, 0, .036);                            // pointes cardinales
    k.pousse(0, 0, .05, 0, 1, 0, -.42);                                                            // aiguille
    k.plaque('email', o.aiguille, [[-.026, 0], [0, R * .66], [.026, 0]], .008, 0, 0, 0, { bord: .002 });
    k.plaque('acier', '#dfe5ec', [[.026, 0], [0, -R * .5], [-.026, 0]], .008, 0, 0, 0, { bord: .002 });
    k.tire();
    k.tore(o.metal, o.clair, .028, .008, 0, 0, .058, { n: 18 }); k.dome('gemme', o.pierre, 1, 0, 0, .056, { sx: .024, sy: .02, sz: .024, rx: PI / 2, n: 12 });
    k.dome('verre', '#eef6ff', 1, 0, 0, .046, { sx: R * .91, sy: .045, sz: R * .91, rx: PI / 2, n: 40 });
    const bombe = (x, y) => .046 + .045 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * .91) ** 2)) + .004;
    k.tube('lumineux', '#e6f0ff', Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = 2.4 + t * .9, x = Math.cos(a) * R * .7, y = Math.sin(a) * R * .7; return [x, y, bombe(x, y)]; }), .008, 16, 6);
    // remontoir et anneau
    k.cyl(o.metal, o.couleur, .04, .044, .05, 18, 0, R + .02, 0); k.cyl(o.metal, o.clair, .048, .048, .014, 18, 0, R + .035, 0); k.dome(o.metal, o.clair, .04, 0, R + .07, 0, { sy: .5, n: 16 });
  } else {
    // boîte : coupelle d'argent, fond de vermeil, portrait miniature sous un filet d'or
    k.pousse(0, 0, 0, 0, 1, PI / 2);
    k.tour(o.metal, o.couleur, [[.0005, -.05], [R * .72, -.05], [R * .97, -.025], [R + .012, .005], [R + .004, .026], [R * .93, .026], [R * .93, .004], [.0005, .004]], 64);
    k.tire();
    k.plaque('or', '#e8bf5a', ovale(R * .93, R * .93), .006, 0, 0, .006);
    k.plaque('email', o.portrait, ovale(R * .6, R * .74), .006, 0, 0, .011);
    k.tube('or', '#f2cf72', ovale(R * .62, R * .76).map(([x, y]) => [x, y, .015]), .01, 64, 8, true);
    k.plaque('email', o.peau, ovale(R * .2, R * .24, 32, 0, R * .2), .006, 0, 0, .016);                                     // visage
    k.plaque('email', o.cheveux, [[-R * .24, R * .22], [-R * .2, R * .42], [0, R * .5], [R * .2, R * .42], [R * .24, R * .22], [R * .14, R * .36], [-R * .14, R * .36]], .006, 0, 0, .019);
    k.plaque('email', o.robe || '#7a2a3a', [[-R * .44, -R * .64], [-R * .36, -R * .22], [-R * .12, -R * .1], [0, -R * .14], [R * .12, -R * .1], [R * .36, -R * .22], [R * .44, -R * .64]], .006, 0, 0, .016);
    k.boule(o.metal, o.clair, .016, R + .016, 0, .015, { n: 10 });                                  // fermoir
    for (const y of [-.06, 0, .06]) k.cyl(o.metal, y ? o.couleur : o.clair, .016, .016, .05, 12, -R - .012, y - .025, .02);   // charnière
    // couvercle entrouvert : tourne autour de la charnière
    k.pousse(-R - .012, 0, .02, o.ouverture, 1);
    k.pousse(R + .012, 0, -.004, 0, 1, -PI / 2);
    k.tour(o.metal, o.couleur, [[.0005, -.05], [R * .72, -.05], [R * .97, -.025], [R + .012, .005], [R + .004, .022], [R * .93, .022], [R * .93, .004], [.0005, .004]], 64);
    k.tire();
    k.pousse(R + .012, 0, -.004, 0, 1);
    k.plaque('email', o.dedans || '#c98a9a', ovale(R * .93, R * .93), .006, 0, 0, -.006);
    for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; k.boule('email', o.fleur, .038, Math.sin(a) * .036, Math.cos(a) * .036 + .02, -.016, { sz: .4, n: 12 }); }
    k.boule('email', '#f4d040', .02, 0, .02, -.022, { sz: .5, n: 10 });
    for (const s of [-1, 1]) k.boule('email', '#4f8a2c', .04, s * .07, -.06, -.014, { sx: .4, sz: .3, rz: s * .7, n: 10 });
    k.tube('email', '#4f8a2c', [[0, -.02, -.014], [.01, -.1, -.014], [.03, -.16, -.014]], .006, 8, 6);
    k.tire(); k.tire();
    serti(k, o, o.pierre, .028, 0, R + .045, .015);
  }
  const haut = R + (o.type === 'boussole' ? .1 : .085);
  k.tore(o.metal, o.couleur, .042, .013, 0, haut, -.005, { ry: PI / 2, n: 20 });
  if (o.attache === 'chaine') chaine(k, o.metal, o.couleur, o.clair, haut + .037, { s: o.echelle });
  else if (o.attache !== 'aucune') cordon(k, o.lienMat, o.lien, haut + .035, { s: o.echelle, noeud: o.noeud, mn: o.noeudMat || o.metal });
  const g = new THREE.Group(); g.add(monter(k)); return g;
}
function serti(k, o, c, r, x, y, z) { k.tore(o.metal, o.clair, r * 1.18, r * .26, x, y, z, { n: 18 }); taille(k, c, r, r * .95, 7, { x, y, z: z + .006, rx: PI / 2 }); }
