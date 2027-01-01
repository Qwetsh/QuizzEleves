/* SERINGUE : corps de verre gradué, liquide coloré qui luit (même liquide que la fiole), piston (joint de caoutchouc, tige en croix, appui du pouce),
   ailettes, embout et aiguille d'acier biseautée. En option : cadre de métal à rails, bobines de cuivre et arcs de lumière (seringue « capacitante »),
   cadran monté sur le cadre, gemme sur l'appui du pouce, emblème imprimé sur le verre.
   seringue({ liquide, liquide2, niveau, lueur, verre, opacite, piston, joint, embout, encre, metal, metalNom, clair, cadre, bobines: [y…], bobine, arcs,
              cadran: { fond, encre } | null, gemme, embleme: { type, couleur, couleur2, y, e } | null, course })
   Repère : debout, pointe de l'aiguille en y = 0 (vers le bas), appui du pouce en haut ; graduations et emblème vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { matVerre, matFond, teinteFond, liquideTourne, embleme, disque } from './fiole.js';

const PI = Math.PI;
const ovale = (a, b, n = 40) => Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2; return [Math.cos(t) * a, Math.sin(t) * b]; });

export function seringue(P = {}) {
  const o = { liquide: '#e08a0c', liquide2: null, niveau: .7, lueur: .25, verre: '#eef6ff', opacite: .2, piston: '#ece6da', joint: '#2a2026', embout: '#e8e2d6', encre: '#1c2a48',
    metal: '#c3ccd8', metalNom: 'argent', clair: '#eef2f6', cadre: false, bobines: [], bobine: '#c8742e', arcs: false, cadran: null, gemme: null, embleme: null, course: .3, ...P };
  const k = new Kit(23); k.varie = .015;
  const R = .053, yb = .225, yh = .55, yl = yb + (yh - .03 - yb) * o.niveau, M = o.metalNom, mc = o.metal, cl = o.clair;
  // aiguille biseautée, embout
  k.cyl('acier', '#d8dee8', .0055, .0055, .15, 12, 0, .012, 0); k.cyl('acier', '#d8dee8', .0055, .0008, .012, 12, 0, 0, 0);
  k.cyl('lisse', o.embout, .021, .012, .036, 20, 0, .15, 0); k.cyl('lisse', o.embout, .025, .025, .014, 20, 0, .184, 0);
  // corps de verre, lèvre, ailettes
  k.tour('verre', o.verre, [[.014, .192], [.034, .197], [.05, .212], [R, yb], [R, yh]], 40);
  k.tour('fondVerre', teinteFond(o.verre), [[.014, .192], [.034, .197], [.05, .212], [R, yb], [R, yh]], 40);
  k.tore('verreFort', o.verre, R, .006, 0, yh, 0, { rx: PI / 2, n: 40 });
  k.plaque(o.cadre ? M : 'lisse', o.cadre ? mc : o.piston, ovale(.12, .045), .014, 0, yh + .006, 0, { rx: -PI / 2, bord: .004 });
  // graduations, côté face
  for (let i = 0; i < 10; i++) { const y = yb + .02 + i * .029, l = i % 2 ? .02 : .034; k.boite('email', o.encre, l, .0032, .002, -.03 + l / 2, y, R + .0005); }
  // joint et tige du piston, appui du pouce
  k.tour('lisse', o.joint, [[.0005, yl], [R - .006, yl], [R - .004, yl + .005], [R - .008, yl + .011], [R - .004, yl + .017], [R - .007, yl + .023], [.0005, yl + .023]], 28);
  const top = yl + .023 + o.course;
  for (const [l, p] of [[.07, .012], [.012, .07]]) k.boite(o.cadre ? M : 'lisse', o.cadre ? mc : o.piston, l, top - yl - .023, p, 0, yl + .023, 0);
  k.cyl(o.cadre ? M : 'lisse', o.cadre ? mc : o.piston, .05, .05, .012, 36, 0, top, 0); k.tore(o.cadre ? M : 'lisse', o.cadre ? cl : o.piston, .05, .005, 0, top + .006, 0, { rx: PI / 2, n: 36 });
  if (o.gemme) { k.tore(M, cl, .022, .005, 0, top + .013, 0, { rx: PI / 2, n: 20 }); k.boule('gemme', o.gemme, .02, 0, top + .014, 0, { n: 8, sy: .6 }); }
  // cadre de métal : deux bagues, trois rails, bobines de cuivre, arcs de lumière
  if (o.cadre) {
    for (const y of [yb - .012, yh - .03]) { k.cyl(M, mc, R + .009, R + .009, .028, 36, 0, y, 0); k.tore(M, cl, R + .009, .005, 0, y, 0, { rx: PI / 2, n: 36 }); k.tore(M, cl, R + .009, .005, 0, y + .028, 0, { rx: PI / 2, n: 36 }); }
    for (const a of [PI / 2, PI, -PI / 2]) k.boite(M, mc, .012, yh - .03 - yb, .012, Math.sin(a) * (R + .006), yb + .014, Math.cos(a) * (R + .006), a);
    for (const y of o.bobines) for (let j = 0; j < 3; j++) k.tore('bronze', o.bobine, R + .006, .0058, 0, y + j * .0115, 0, { rx: PI / 2, n: 40 });
    if (o.arcs) { k.eclat = 2.2; const b = o.bobines; for (let i = 0; i + 1 < b.length; i++) { const y0 = b[i] + .03, y1 = b[i + 1] - .006, a = -.75 + i * .5, pts = []; for (let j = 0; j <= 6; j++) { const t = j / 6, q = R + .012 + (j % 2 ? .008 : 0); pts.push([Math.sin(a + (j % 2 ? .12 : -.06)) * q, y0 + (y1 - y0) * t, Math.cos(a + (j % 2 ? .12 : -.06)) * q]); } k.tube('lumineux', o.arcs === true ? '#8ff0ff' : o.arcs, pts, .0035, 24, 5); } k.eclat = 2.5; }
  }
  // cadran monté sur la bague du haut (seringue de temps)
  if (o.cadran) { const C = o.cadran, y = yh - .06; k.pousse(0, y, R + .03); disque(k, M, mc, .04, .016, 0, 0, -.006, 36); k.tore(M, cl, .04, .006, 0, 0, .003, { n: 36 }); embleme(k, { type: 'horloge', couleur: C.encre || '#1c2a48', couleur2: C.fond || '#f4ead2' }, 'email', .034, .008); k.tire(); k.boite(M, mc, .014, .02, .02, 0, y - .01, R + .012); }
  // emblème imprimé sur le verre
  if (o.embleme) { const E = o.embleme, e = E.e ?? .03; k.pousse(.012, E.y ?? (yb + yh) / 2, R + .002); embleme(k, E, E.mat || 'email', e, .003); k.tire(); }
  const g = monter(k);
  for (const m of g.children) { if (m.name === 'verre') { m.material = matVerre(o.opacite); m.castShadow = false; } else if (m.name === 'verreFort') { m.material = matVerre(Math.min(.75, o.opacite * 2.4)); m.castShadow = false; } else if (m.name === 'fondVerre') { m.material = matFond(); m.castShadow = false; } }
  if (o.niveau > 0) g.add(liquideTourne(y => y < .212 ? .028 + (y - .198) * 1.4 : R - .007, .198, yl, { liquide: o.liquide, liquide2: o.liquide2, lueur: o.lueur }));
  return g;
}
