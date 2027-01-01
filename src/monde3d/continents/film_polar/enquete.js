/* LE FIL ROUGE DE L'ENQUÊTE : de punaise géante en punaise géante, un fil rouge court de scène en scène tout autour de l'île, part d'un coin du grand tableau et revient à l'autre.
   L'inspecteur en imperméable le suit pas à pas, loupe tendue vers le sol ; le cambrioleur rayé file toujours une scène plus loin et, de temps en temps, se retourne pour le narguer en marchant à reculons. */
import { PI, sin, punaise, fil, ATTACHE, inspecteur, cambrioleur, trajet, phase, lisse } from './communs.js';
import { PUNAISES, SENTIER, TABLEAU } from './plan.js';
const TETES = ['#ff3a3a', '#ffd23a', '#3a8aff', '#3fd06a', '#ffffff', '#ff7ab8', '#ff8a2a', '#9a6aff'];
export function enquete(k, T, H, ile) {
  const P = PUNAISES.map(([x, z, s], i) => { const y = H(x, z) - .04; punaise(k, x, y, z, TETES[i % 8], s, .06 * sin(i * 2.7)); ile.reserver(x, z, .35); return [x, y + ATTACHE * s, z]; }), [tx, tz, th] = TABLEAU, bouts = [[tx - 2.55, th + 1.3, tz + .3], [tx + 2.55, th + 1.3, tz + .3]];
  fil(k, bouts[0], P[0], .15); for (let i = 0; i + 1 < P.length; i++) fil(k, P[i], P[i + 1]); fil(k, P.at(-1), bouts[1], .15);
  const C = trajet(SENTIER.map(([x, z]) => [x, 0, z])), lui = inspecteur(T, null, { s: 1.05 }), lautre = cambrioleur(T, null, { s: 1.0 }), D = 230;
  T.anime(t => { const u = phase(t, D), v = u + .045, q = C(u, lui.corps); q.y = H(q.x, q.z); lui.corps.position.y = q.y + .015 * Math.abs(sin(t * 4.4)); lui.marche(t * 4.4, .5); lui.d.rotation.x = -1.05 + .08 * sin(t * 1.3); lui.corps.rotation.x = .1;
    const r = C(v, lautre.corps), dos = lisse(.0, .04, phase(t, 14) - .55) * lisse(.3, .26, phase(t, 14) - .55); lautre.corps.position.y = H(r.x, r.z) + .03 * Math.abs(sin(t * 6)); lautre.corps.rotation.y += PI * dos; lautre.marche(t * 6, .7); lautre.g.rotation.set(dos > .3 ? -2.6 + .4 * sin(t * 14) * dos : -.5 * sin(t * 6), 0, -.3 * dos); lautre.d.rotation.x = -2.6; });
}
