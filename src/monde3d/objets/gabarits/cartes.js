/* CARTES DE DÉFI : un éventail de cartes à jouer tenues par le bas (coins arrondis, liseré de métal, dos à losanges) ; chaque carte porte une figure
   en relief au centre et en petit aux coins : 'question' (point d'interrogation), 'crane' (le gage), 'piece' (la récompense), 'etoile'.
   cartes({ cartes: [{ figure, couleur }], fond, dos, liser, liserNom, ecart, largeur, hauteur })
   Les cartes s'ouvrent de gauche à droite ; la carte du milieu passe devant. Repère : pivot de l'éventail en (0, 0), faces vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { pointQuestion } from './lettre.js';

const rectRond = (w, h, r, n = 6) => { const p = []; for (const [cx, cy, a0] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, Math.PI / 2], [-w / 2 + r, -h / 2 + r, Math.PI], [w / 2 - r, -h / 2 + r, Math.PI * 1.5]]) for (let i = 0; i <= n; i++) { const a = a0 + i / n * Math.PI / 2; p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return p; };

/* figure centrée à l'origine du repère courant, taille s, face vers +z */
function figure(k, nom, c, s, z, o) {
  if (nom === 'question') { const q = pointQuestion(); k.tube('email', c, q.map(([x, y]) => [x * s, y * s + s * .1, z]), s * .1, 30, 8); k.boule('email', c, s * .12, 0, -.58 * s + s * .1, z, { n: 12, sz: .7 }); }
  else if (nom === 'crane') {
    k.boule('os', c, s * .5, 0, s * .12, z, { sz: .2, n: 20 });
    k.boite('os', c, s * .5, s * .3, s * .12, 0, -s * .38, z - s * .03);
    for (const sx of [-1, 1]) k.boule('email', '#141018', s * .14, sx * s * .2, s * .06, z + s * .08, { sz: .3, n: 12 });
    k.plaque('email', '#141018', [[0, s * .05], [-s * .06, -s * .1], [s * .06, -s * .1]], s * .04, 0, -s * .1, z + s * .09);
    for (let i = -1; i <= 1; i++) k.boite('email', '#141018', s * .035, s * .16, s * .02, i * s * .12, -s * .36, z + s * .04);
  }
  else if (nom === 'piece') { k.cyl('or', o.or, s * .48, s * .48, s * .1, 32, 0, -s * .05, z, { rx: Math.PI / 2 }); k.tore('or', o.clair, s * .42, s * .04, 0, 0, z + s * .06, { n: 32 }); k.plaque('or', o.clair, etoile(s * .24, s * .1, 5), s * .04, 0, 0, z + s * .07); }
  else if (nom === 'etoile') k.plaque('email', c, etoile(s * .5, s * .22, 5), s * .1, 0, 0, z, { bord: s * .02 });
}

export function cartes(P = {}) {
  const o = { cartes: [{ figure: 'crane', couleur: '#d8d0bc' }, { figure: 'question', couleur: '#c41c1c' }, { figure: 'piece' }], fond: '#d4c8ae', dos: '#7a1420', liser: '#c3ccd8', liserNom: 'argent',
    or: '#e0ae48', clair: '#f6dc8a', ecart: .5, largeur: .24, hauteur: .34, ...P };
  const W = o.largeur, H = o.hauteur, e = .008, n = o.cartes.length, k = new Kit(127); k.varie = .02;
  const ordre = o.cartes.map((c, i) => [c, i]).sort((a, b) => Math.abs(b[1] - (n - 1) / 2) - Math.abs(a[1] - (n - 1) / 2));   // les bords d'abord, le milieu devant
  for (const [C, i] of ordre) {
    const a = ((n - 1) / 2 - i) * o.ecart, z = (n - 1) / 2 - Math.abs(i - (n - 1) / 2), dz = -.05 * ((n - 1) / 2 - z) - .01 * i, cote = Math.abs(i - (n - 1) / 2) > .1;
    k.pousse(0, 0, dz, 0, 1, 0, a); k.pousse(0, H * .5 + .1, 0);
    k.plaque('papier', o.fond, rectRond(W, H, .022), e, 0, 0, 0, { bord: .0015 });                                       // la carte
    k.plaque('lisse', o.dos, rectRond(W - .012, H - .012, .018), .002, 0, 0, -e / 2 - .001);                              // le dos
    for (let u = -2; u <= 2; u++) for (let v = -3; v <= 3; v++) if ((u + v) % 2 === 0) k.plaque('lisse', fois3(o.dos, 1.7), [[0, .016], [.012, 0], [0, -.016], [-.012, 0]], .002, u * W * .17, v * H * .13, -e / 2 - .002);
    const cadre = rectRond(W - .028, H - .028, .014).map(([x, y]) => [x, y, e / 2 + .002]);                                   // liser
    k.tube(o.liserNom, o.liser, cadre, .0035, 120, 5, true);
    k.pousse(cote ? -Math.sign(a) * W * .1 : 0, cote ? H * .2 : 0, 0); figure(k, C.figure, C.couleur || '#c41c1c', W * (cote ? .42 : .5), e / 2 + .006, o); k.tire();   // figure (plus haut sur les cartes de côté, pour qu'on la voie), et aux coins
    for (const [sx, sy] of [[-1, 1], [1, -1]]) { k.pousse(sx * (W / 2 - .036), sy * (H / 2 - .045), 0, 0, 1, 0, sy < 0 ? Math.PI : 0); figure(k, C.figure, C.couleur || '#c41c1c', W * .12, e / 2 + .003, o); k.tire(); }
    k.tire(); k.tire();
  }
  return monter(k);
}
const fois3 = (c, f) => new THREE.Color(c).multiplyScalar(f);
