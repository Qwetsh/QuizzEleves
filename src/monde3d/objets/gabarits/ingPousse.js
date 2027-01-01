/* JEUNE POUSSE (ingrédient) : une tige tendre jaillit d'une motte de terre bosselée (quelques miettes autour), s'ouvre en deux larges
   feuilles rondes nervurées dressées en V, un bourgeon de deux feuilles fines au cœur, et une vrille qui s'enroule en spirale.
   ingPousse({ feuille, bord, tige, vrille, terre, miettes, vue })
   feuille : la teinte qui domine ; bord : teinte du bord des feuilles (un peu plus sombre).
   Repère : motte posée sur y = 0, pousse dressée vers +y, les deux feuilles ouvertes de part et d'autre de x. */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele } from '../../menus/inventaire/sculpture.js';
import { corne } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { feuille, poserSur, motte, matMat, matFeuille, maille, camera, TAU } from './ingFloreOutils.js';
import { fusion } from '../garnitures.js';

export function ingPousse(P = {}) {
  const o = { feuille: '#88c40e', bord: '#4c8a08', tige: '#74ac16', vrille: '#94cc1c', terre: '#4a2e1a', miettes: 5, vue: { az: 20, el: 24 }, ...P };
  const g = new THREE.Group(), cam = camera(o.vue);
  // ---- motte ----
  g.add(maille(matMat(), motte(.09, .075, { terre: o.terre, graine: 7, pas: .0045 })));
  const k = new Kit(53); k.varie = .05;
  for (let i = 0; i < o.miettes; i++) { const a = .6 + i * 1.3, q = .105 + .02 * (i % 2); k.roc('pierre', i % 2 ? o.terre : '#6a4428', .016 + .006 * (i % 3), Math.cos(a) * q, .01, Math.sin(a) * q, i + 2); }
  // ---- tige : sort de la motte en S, se redresse ----
  const tige = [[0, .07, 0], [.012, .13, .006], [-.01, .2, 0], [0, .27, .004]], top = tige.at(-1);
  corne(k, 'lisse', o.tige, tige, .019, .012, 18, 10, { bouts: true });
  // ---- vrille : part de la tige et s'enroule en spirale ----
  const vr = []; const b = [-.006, .175, .004];
  for (let i = 0; i <= 40; i++) { const t = i / 40, ang = t * TAU * 1.6, rr = .045 * (1 - t) ** .8 + .006; vr.push([b[0] - .05 * Math.min(1, t * 3) - Math.cos(ang) * rr * t + rr * t * .2, b[1] + .03 * t + Math.sin(ang) * rr * t * .9, b[2] + .03 * t]); }
  corne(k, 'lisse', o.vrille, vr, .006, .0035, 60, 6, { bouts: true });
  // ---- feuilles ----
  const C = rgb(o.feuille), B = rgb(o.bord), geos = [];
  for (const s of [-1, 1]) {   // deux grandes feuilles rondes ouvertes en V, la face tournée vers le ciel et l'objectif
    const dir = [s * .82, .6, .1], face = new THREE.Vector3(-s * .5, .75, .25).add(cam.vers.clone().multiplyScalar(.35)).normalize();
    geos.push(poserSur(feuille(.21, { forme: 'ronde', base: mele(C, [1, 1, .7], .12), bord: B, pli: .26, courbe: .1, onde: .02 }), top, dir, face.toArray()));
  }
  for (const s of [-1, 1]) {   // bourgeon : deux petites feuilles fines dressées
    geos.push(poserSur(feuille(.075, { forme: 'laurier', base: mele(C, [1, 1, .7], .2), bord: C, pli: .5, courbe: -.2 }), [top[0], top[1] - .004, top[2]], [s * .2, 1, .05], [-s, .1, .35]));
  }
  g.add(maille(matFeuille(), fusion(geos)));
  g.add(monter(k));
  return g;
}
