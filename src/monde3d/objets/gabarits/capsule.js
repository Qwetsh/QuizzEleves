/* CAPSULE ÉNERGÉTIQUE : tube de verre rempli d'un liquide qui luit (bulles, une pièce d'or prise dedans au choix), deux culots de métal tournés ceints d'une bande de rayures
   de danger, tiges de renfort, et des étincelles en zigzag qui crépitent autour quand elle est instable.
   capsule({ metal, metalNom, fonce, liquide, vif, verre, opacite, piece, rayures: [c1, c2], etincelle, etincelles, rayon, long })
   Repère : axe de la capsule vertical (y), centrée en 0 ; la pose l'incline. */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { habiller, eclairs, PI } from './moduleOutils.js';

export function capsule(P = {}) {
  const o = { metal: '#7d838c', metalNom: 'metal', fonce: '#3a3f47', liquide: '#c85a00', vif: '#ffd040', verre: '#eef6ff', rayures: ['#e8b818', '#1c1c20'],
    etincelle: '#1a7ae0', etincelles: 3, rayon: .1, long: .3, opacite: .16, piece: '#e0a400', ...P };
  const k = new Kit(29); k.varie = .02;
  const R = o.rayon, L = o.long, h = L / 2;
  k.cyl('vitre', o.verre, R, R, L, 48, 0, -h, 0, { ouvert: true });
  k.cyl('lueur', o.liquide, R * .8, R * .8, L * .98, 40, 0, -h * .98, 0);
  for (let i = 0; i < 11; i++) { const a = k.r() * PI * 2, y = -h * .85 + k.r() * L * .85, r = .007 + k.r() * .012; k.boule('lueur', o.vif, r, Math.cos(a) * R * .8, y, Math.sin(a) * R * .8, { n: 10 }); }
  if (o.piece) { // une pièce d'or prise dans le liquide, de face
    k.cyl('lueur', o.piece, .042, .042, .01, 28, -.01, -.01, R * .84, { rx: PI / 2, ry: .35 });
    k.tore('email', '#f6d27a', .042, .005, -.01, -.005, R * .84, { ry: .35, n: 28 });
    k.tore('email', '#f6d27a', .028, .0035, -.01 + .006 * Math.sin(.35), -.005, R * .84 + .006 * Math.cos(.35), { ry: .35, n: 24 });
  }
  // culots : collerette, bande de danger, dôme, borne
  for (const s of [1, -1]) {
    k.pousse(0, 0, 0, 0, 1, s < 0 ? PI : 0);
    k.tour(o.metalNom, o.metal, [[R * .86, h - .012], [R * 1.13, h - .006], [R * 1.13, h + .018], [R * 1.04, h + .022], [R * 1.04, h + .072], [R * 1.13, h + .076], [R * 1.13, h + .096], [R * .82, h + .128], [R * .42, h + .142], [.0001, h + .145]], 48);
    const n = 14; for (let i = 0; i < n; i++) k.add('email', new THREE.CylinderGeometry(R * 1.055, R * 1.055, .05, 4, 1, true, i / n * PI * 2, PI * 2 / n), o.rayures[i % 2], { y: h + .047 });
    k.cyl(o.metalNom, o.fonce, .028, .034, .03, 18, 0, h + .135, 0);
    k.cyl(o.metalNom, o.metal, .016, .016, .012, 14, 0, h + .163, 0);
    k.tire();
  }
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + .4; k.cyl(o.metalNom, o.metal, .008, .008, L + .01, 8, Math.cos(a) * R * 1.07, -h - .005, Math.sin(a) * R * 1.07); }
  // étincelles : arcs en zigzag qui s'échappent du verre
  const ZIG = [[1.04, 0, 0], [1.4, .2, .04], [1.55, -.04, .012], [1.95, .14, .06]];   // [rayon (× R), décalage d'angle, hauteur]
  [[.15, h * .3, 1], [3.05, -h * .35, -1], [-.25, -h * .55, .7]].slice(0, o.etincelles).forEach(([a0, y0, sc]) => {
    eclairs(k, 'lueur', o.etincelle, ZIG.map(([q, da, dy]) => { const a = a0 + da * Math.sign(sc), rr = R * (1 + (q - 1) * Math.abs(sc)); return [Math.cos(a) * rr, y0 + dy * Math.abs(sc), Math.sin(a) * rr]; }), .0075);
  });
  return habiller(monter(k), { vitre: o.opacite });
}
