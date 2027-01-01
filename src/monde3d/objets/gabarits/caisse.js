/* CAISSE DE MARCHANDISE : caisse de planches clouées (cadre et écharpe en diagonale sur chaque face), coins de métal rivetés,
   étiquette « fragile » (verre à pied fêlé sur papier cerclé de rouge), couvercle mal fermé qui laisse voir la paille et des pièces ;
   un dé posé dessus.
   caisse({ bois, cadre, metal, metalNom, etiquette, encre, taille, couvercle, paille, pieces, piece, clair, de: { corps, point, rx, ry, rz } })
   couvercle : soulèvement du couvercle (radians, charnière côté gauche) ; de : false pour s'en passer.
   Repère : posée sur y = 0, étiquette vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { poserPiece } from './sacArgent.js';
import { poserDe } from './artefactDestin.js';

export function caisse(P = {}) {
  const o = { bois: '#8a5a2c', cadre: '#6e4420', fond: '#2a160a', metal: '#cdd4de', metalNom: 'metal', etiquette: '#eadfc4', encre: '#b8141e', taille: .36, couvercle: .2,
    paille: '#d8b048', pieces: 5, piece: '#e0ae48', clair: '#f6dc8a', de: { corps: '#f2efe6', point: '#b8141e', rx: .08, ry: .55, rz: -.05 }, ...P };
  const S = o.taille, A = S / 2, ep = .018, e2 = ep * .7, k = new Kit(113); k.varie = .07;
  k.boite('bois', o.fond, S - .02, S - .03, S - .02, 0, .004, 0);                 // âme sombre (les jours entre les planches)
  // une face : planches horizontales, cadre, écharpe, clous ; repère local : u vers la droite, v vers le haut, z sortant
  const face = (x, z, ry, haut = S, larg = S) => {
    k.pousse(x, 0, z, ry);
    const n = 4, h = (haut - .012) / n;
    for (let i = 0; i < n; i++) k.boite('bois', o.bois, larg - .006, h - .006, ep, 0, .006 + i * h, -ep / 2);
    const c = .05;
    k.boite('bois', o.cadre, c, haut, e2, -larg / 2 + c / 2, 0, e2 / 2); k.boite('bois', o.cadre, c, haut, e2, larg / 2 - c / 2, 0, e2 / 2);
    k.boite('bois', o.cadre, larg - 2 * c, c, e2, 0, 0, e2 / 2); k.boite('bois', o.cadre, larg - 2 * c, c, e2, 0, haut - c, e2 / 2);
    const dl = Math.hypot(larg - 2 * c, haut - 2 * c), da = Math.atan2(haut - 2 * c, larg - 2 * c);
    k.boite('bois', o.cadre, dl, c * .9, e2, 0, haut / 2 - c * .45, e2 / 2, 0, 0, da);
    for (const [u, v] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) k.boule('metal', '#3a3c42', .006, u * (larg / 2 - c / 2), c / 2 + v * (haut - c), e2 + .002, { n: 8, sy: .6 });
    k.tire();
  };
  face(0, A, 0); face(A, 0, Math.PI / 2); face(0, -A, Math.PI); face(-A, 0, -Math.PI / 2);
  // coins de métal rivetés
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const y of [0, S - .066]) {
    k.boite(o.metalNom, o.metal, .074, .066, .074, sx * (A - .023), y, sz * (A - .023));
    for (const [dx, dz] of [[1, 0], [0, 1]]) k.boule(o.metalNom, '#eef2f6', .008, sx * (A - .023) + dx * sx * .038, y + .033, sz * (A - .023) + dz * sz * .038, { n: 8 });
  }
  // étiquette « fragile » : papier, liseré rouge, verre à pied fêlé
  k.pousse(-.005, S * .5, A + e2 + .004, 0, 1, 0, .06);
  k.boite('papier', o.etiquette, .16, .13, .004, 0, -.065, 0);
  for (const [w, h, x, y] of [[.15, .01, 0, .052], [.15, .01, 0, -.062], [.01, .124, -.07, -.062], [.01, .124, .07, -.062]]) k.boite('email', o.encre, w, h, .003, x, y, .003);
  const coupe = [...Array.from({ length: 11 }, (_, i) => { const a = Math.PI + i / 10 * Math.PI; return [Math.cos(a) * .028, .018 + Math.sin(a) * .03]; }), [.03, .045], [-.03, .045]];
  k.plaque('email', o.encre, coupe, .003, 0, 0, .004);
  k.plaque('email', o.encre, [[-.004, -.012], [.004, -.012], [.004, -.034], [.018, -.04], [.018, -.046], [-.018, -.046], [-.018, -.04], [-.004, -.034]], .003, 0, 0, .004);
  k.plaque('papier', o.etiquette, [[-.004, .045], [.004, .045], [.01, .03], [-.002, .022], [.006, .006], [-.006, .018], [.002, .028], [-.01, .04]], .002, 0, 0, .0062);   // fêlure
  k.tire();
  // couvercle mal fermé : soulevé côté droit, la paille et des pièces dépassent
  k.pousse(-A, S, 0, 0, 1, 0, o.couvercle);
  k.pousse(A, 0, A, 0, 1, -Math.PI / 2, 0); face(0, 0, 0, S, S); k.tire();
  for (const sz of [-1, 1]) for (const x of [.023, S - .023]) k.boite(o.metalNom, o.metal, .074, .034, .074, x, -.012, sz * (A - .023));
  k.tire();
  const rnd = k.r;
  for (let i = 0; i < 26; i++) { const z = rnd(-A * .85, A * .85), x = rnd(-A * .2, A * .85), y = S + rnd(-.01, .02) + (x + A) * Math.sin(o.couvercle) * .45;
    k.tube('bois', o.paille, [[x, y - .02, z], [x + rnd(.01, .06), y + rnd(0, .03), z + rnd(-.04, .04)], [x + rnd(.06, .11), y + rnd(-.02, .05), z + rnd(-.07, .07)]], .0035, 8, 5); }
  for (let i = 0; i < o.pieces; i++) { const z = (i / Math.max(1, o.pieces - 1) - .5) * S * .7, x = A * .7 + rnd(-.03, .03), y = S + (x + A) * Math.sin(o.couvercle) * .42 - .01;
    poserPiece(k, x, y, z, { r: .034, rx: rnd(-.4, .4), rz: -.9 + rnd(-.3, .3), ry: rnd(-.3, .3), or: o.piece, clair: o.clair }); }
  // le dé, posé de travers sur le couvercle
  if (o.de) { const D = o.de, sd = S * .3, tz = Math.sin(o.couvercle);
    poserDe(k, -A * .3, S + (A * .7) * tz + sd * .5 * Math.cos(o.couvercle) + e2, A * .2, { taille: sd, corps: D.corps, point: D.point, rx: D.rx || 0, ry: D.ry || 0, rz: (D.rz || 0) + o.couvercle }); }
  return new THREE.Group().add(monter(k));
}
