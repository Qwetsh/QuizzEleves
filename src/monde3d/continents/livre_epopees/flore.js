/* LES MARGES DE L'ENLUMINURE : cyprès de miniature persane, arbres à fruits d'or, rinceaux de fleurs semés dans l'herbe, et un lièvre ou deux. */
import { fleurs } from '../../socle/index.js';
import { respire } from '../../socle/respire.js';
import { E, sin, cos, arbre, rev, fonce } from './base.js';
import { rive, zRoute } from './plan.js';
const cypres = (k, x, y, z, h, c) => { rev(k, 'lisse', c, [[.05, .0], [.06, h * .1], [.2, h * .16], [.25, h * .32], [.21, h * .55], [.12, h * .8], [.03, h * .97], [0, h]].map(([r, q]) => [r * h / 1.9, q]), 14, x, y - .05, z); for (let i = 0; i < 22; i++) { const u = .2 + .7 * i / 22, a = i * 2.4, r = (u < .35 ? .25 : .25 * (1 - (u - .35) / .66)) * h / 1.9; k.fins.boule('lisse', i % 2 ? fonce(c, 1.22) : fonce(c, .9), .07 * h / 1.9, x + sin(a) * r * .92, y + u * h, z + cos(a) * r * .92, { n: 6, sy: 2.2 }); } };
export async function flore(ile, k) {
  const H = ile.hauteur; for (const [x, z, h] of [[-19.3, -3.6, 2.0], [-19.9, -2.5, 1.5], [-6.2, -8.9, 2.6], [-1.6, -9.6, 2.9], [-.6, -10.1, 2.3], [4.6, -10.3, 2.7], [5.5, -9.9, 2.1], [11.0, -10.6, 2.2], [-19.0, 3.3, 1.3], [1.0, -11.0, 2.0], [-12.0, -9.8, 2.4]]) if (ile.dedans(x, z) > .04) cypres(k, x, H(x, z), z, h, x > 3 ? '#1f7a55' : '#23855c');
  await respire(); for (const [x, z, h, c, fr, g] of [[-2.3, -7.9, 2.1, '#2f9a5a', E.or, 1], [3.6, -8.9, 1.9, '#3aa860', E.vermillon, 2], [-13.6, 8.7, 0, '', '', 1], [11.2, -7.9, 0, '', '', 2], [.9, 4.7, 1.25, '#3aa860', E.rose, 4]]) if (h && ile.dedans(x, z) > .05) arbre(k, x, H(x, z), z, h, c, fr, g);
  const libre = (x, z) => Math.abs(z - zRoute(x)) > 1.35 && rive(x, z) > .7 && ile.libre(x, z, .15);
  await respire(); fleurs(ile, { n: 290, couleurs: ['#ff5a4a', '#ffd257', '#ffffff', '#ff9ac0', '#8fb0ff'], graine: 4, s: [1.0, 1.6] });
}
