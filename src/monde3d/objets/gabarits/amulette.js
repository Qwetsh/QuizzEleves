/* AMULETTE : médaillon ovale sur chaîne. Cœur au choix : miroir bombé (reflète vraiment la pièce), gemme taillée ou émail.
   amulette({ cadre, clair, coeur: 'miroir' | 'gemme' | 'email', couleur, gemmes, larme, chaine, eclat })
   Repère : médaillon face à +z, centré en (0, 0), chaîne vers le haut. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const ovale = (a, b, n = 64, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [dx + Math.sin(t) * a, dy + Math.cos(t) * b]; });

export function amulette(P = {}) {
  const o = { cadre: '#e2b54a', clair: '#f6dc8a', coeur: 'miroir', couleur: '#dfe9f2', gemmes: '#2fb3c6', larme: true, chaine: true, eclat: true, a: .3, b: .4, ...P };
  const k = new Kit(31), { a, b } = o; k.varie = .03;
  k.plaque('or', o.cadre, ovale(a + .035, b + .035), .05, 0, 0, -.02, { bord: .01 });                       // dos
  k.tube('or', o.cadre, ovale(a + .02, b + .02).map(([x, y]) => [x, y, .03]), .034, 96, 12, true);        // cadre roulé
  k.tube('or', o.clair, ovale(a - .012, b - .012).map(([x, y]) => [x, y, .045]), .012, 96, 8, true);      // filet intérieur
  for (let i = 0; i < 26; i++) { const t = i / 26 * Math.PI * 2; k.boule('or', o.clair, .02, Math.sin(t) * (a + .07), Math.cos(t) * (b + .07), .02, { n: 10 }); }   // grènetis
  if (o.coeur === 'miroir') k.dome('miroir', o.couleur, 1, 0, 0, .02, { sx: a, sy: .07, sz: b, rx: Math.PI / 2, n: 48 });
  else k.dome(o.coeur === 'gemme' ? 'gemme' : 'email', o.couleur, 1, 0, 0, .02, { sx: a, sy: .12, sz: b, rx: Math.PI / 2, n: o.coeur === 'gemme' ? 10 : 40 });
  const serti = (x, y, r, c, sy = 1) => { k.tore('or', o.clair, r * 1.15, r * .28, x, y, .05, { n: 18 }); k.boule('gemme', c, r, x, y, .06, { n: 6, sz: .65, sy }); };
  serti(0, b + .1, .05, o.gemmes); serti(-(a + .085), 0, .035, o.gemmes); serti(a + .085, 0, .035, o.gemmes);
  if (o.larme) { k.tore('or', o.cadre, .028, .009, 0, -(b + .1), .02, { ry: Math.PI / 2, n: 14 }); serti(0, -(b + .19), .045, o.gemmes, 1.45); }
  k.tore('or', o.cadre, .055, .015, 0, b + .19, .0, { ry: Math.PI / 2, n: 20 });                          // bélière
  if (o.chaine) { // chaîne : maillons alternés le long d'une boucle qui remonte derrière le médaillon
    const c = new THREE.CatmullRomCurve3([[0, b + .23, 0], [-.13, b + .3, -.05], [-.2, b + .44, -.1], [-.12, b + .56, -.14], [0, b + .6, -.15], [.12, b + .56, -.14], [.2, b + .44, -.1], [.13, b + .3, -.05]].map(p => new THREE.Vector3(...p)), true), n = 30;
    for (let i = 0; i < n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); k.pousse(p.x, p.y, p.z, Math.atan2(t.x, t.z), 1, -Math.asin(t.y)); k.tore('or', i % 2 ? o.clair : o.cadre, .026, .008, 0, 0, 0, { ...(i % 2 ? { rx: Math.PI / 2 } : { ry: Math.PI / 2 }), n: 12 }); k.tire(); }
  }
  if (o.eclat) { // reflets : deux traits de lumière posés sur le bombé, et une petite étoile
    const bombe = (x, y) => .02 + .07 * Math.sqrt(Math.max(0, 1 - (x / a) ** 2 - (y / b) ** 2)) + .006, trait = (x0, y0, x1, y1, r) => k.tube('lumineux', '#dce9ff', Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; return [x, y, bombe(x, y)]; }), r, 16, 6);
    trait(-a * .72, b * .12, -a * .2, b * .72, .011); trait(-a * .62, -b * .14, -a * .44, b * .06, .008);
    k.plaque('lumineux', '#ffffff', etoile(.05, .009, 4), .004, a * .38, -b * .35, bombe(a * .38, -b * .35));
  }
  const g = new THREE.Group(); g.add(monter(k)); return g;
}
