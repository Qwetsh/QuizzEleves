/* LE RELAIS DU FEU, fil rouge de l'île. Six coureurs, de la savane au village : chacun attend en trépignant, reçoit la flamme, court jusqu'au suivant, puis revient en soufflant. Derrière la route, la flamme ne s'arrête jamais ; quand elle arrive, le four des potiers rugit. */
import { THREE, O, PI, sin, cos, abs, max, min, mix, lisse, mobile, vif, une, brandon } from './base.js';
import { zRoute } from './plan.js';
import { scene, pose, pas, peaux, nordique, paysan, paysanne, lucy, acteur } from './gens.js';
export { scene, pose, peaux }; export const brandonEn = brandon;
export const A = -11.2, B = 13.1, N = 6, LEG = 3.3, PAUSE = 2.6, DUREE = N * LEG + PAUSE, voie = x => zRoute(x) - 1.42;
/* avancement 0..1 de l'arrivée au four, pour le rugissement */
export const arrivee = t => { const u = t % DUREE; return lisse(N * LEG - .2, N * LEG + .5, u) * (1 - lisse(DUREE - .7, DUREE, u)); };
const TENUES = [peaux({ i: 1, c: '#6a3a26', ruff: null }), peaux({ i: 0, barbe: 'courte', cv: 'roux' }), peaux({ i: 4, femme: true, coif: 'tresses', ruff: '#fff0d6' }), nordique({ i: 0 }), nordique({ i: 2 }), paysan({ i: 1, coif: 'boucles' })];
export function relais(ile) {
  const G = new THREE.Group(), W = (B - A) / N, C = TENUES.map((o, i) => { const a = acteur({ ...o, tient: brandon, bouche: i % 2 ? 'rit' : 'sourire' }, { s: 1.1 }); G.add(a.g); return [a, i]; });
  const F = vif(G), L = [0, 1, 2].map(i => { const m = mobile(q => { q.eclat = [1.5, 1.8, 2.1][i]; q.add('lumineux', une('vk-flamme', () => new THREE.LatheGeometry([[0, 0], [.62, .22], [.8, .6], [.62, 1.2], [.26, 1.9], [0, 2.4]].map(p => new THREE.Vector2(...p)), 7)), ['#ff5a18', '#ff9226', '#ffd45a'][i], { sx: .2 * (1 - .2 * i), sy: .2 * (1 - .22 * i), sz: .2 * (1 - .2 * i) }); }); m.position.set((i - 1) * .03, 0, [.02, -.03, .05][i]); F.add(m); return [m, i]; });
  const H = x => max(ile.hauteur(x, voie(x)), .02);
  return { groupe: G, maj(t) { const u = t % DUREE, leg = min(N - 1, u / LEG | 0), fin = u > N * LEG; let fx = 0, fz = 0, fy = 0;
    for (const [a, i] of C) { const x0 = A + i * W, x1 = x0 + W - .42, v = u - i * LEG, va = v / (LEG * .96), rv = ((v - LEG) + DUREE) % DUREE, retour = 5.2; let x = x0, ry = PI / 2, p; const m = t * 9 + i;
      if (v >= 0 && v < LEG) { const w = min(1, max(0, va)), e = w * w * (3 - 2 * w) * .4 + w * .6; x = mix(x0, x1, e); p = e > .97 ? pose('montre', { md: [-.06, .36, .28], mg: [.17, .02, .05] }) : { ...pas(m, .2), pen: .22, md: [-.15, .44, .1], mg: [.17, .1, -.14 * cos(m)], h: .34, t: [0, -.15] }; }
      else if (rv < retour) { const w = rv / retour; x = mix(x1, x0, w); ry = -PI / 2; p = { ...pas(t * 5.5 + i, .12), pen: .12, md: [-.17, -.02, .06], t: [.2 * sin(t * 2), .25] }; }
      else { const pres = lisse(-2.2, -.2, v) * (v < 0 ? 1 : 0), b = abs(sin(t * 5 + i)); p = pose('debout', { h: .345 - .012 * b, md: mix2([-.16, .0, .06], [-.08, .36, -.24], pres), mg: [.15, .1, .06], pd: [-.08, .045 + .04 * max(0, sin(t * 5 + i)) * (1 - pres * .5), .05], pg: [.08, .045 + .04 * max(0, -sin(t * 5 + i)) * (1 - pres * .5), -.05], t: [-.9 * pres + .3 * sin(t * .7 + i) * (1 - pres), 0] }); }
      const z = voie(x), y = H(x); a.g.position.set(x, y + (v >= 0 && v < LEG ? .05 * abs(sin(m)) : 0), z); a.g.rotation.y = ry; a.place(p); if (i === leg) { fx = x; fz = z; fy = y; } }
    const s = fin ? 1 - lisse(0, .4, u - N * LEG) : lisse(0, .25, u); F.position.set(fx + .2, fy + 1.22, fz + .17); F.scale.setScalar(max(1e-4, 1.25 * s)); for (const [m, i] of L) { const a = sin(t * (8 + i * 2) + i * 2); m.scale.set(1 - .1 * a, 1 + .22 * a, 1 - .1 * a); m.rotation.z = .35 + .1 * a; } } };
}
const mix2 = (a, b, k) => a.map((q, i) => mix(q, b[i], k));
void O; void cos; void paysanne; void lucy;
