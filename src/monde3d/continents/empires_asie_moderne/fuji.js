/* LE MONT FUJI, bleu de nuit à calotte de nacre, avec sa ceinture de nuages roses. Un maître de l'estampe l'a pris pour modèle : assis devant, il le dessine pour la trente-sixième fois. */
import { A, PI, sin, cos, lisse, mont, ombreMont, nuage, perche, mobile, vif, tore, fbm } from './base.js';
import { FUJI, fuji } from './plan.js';
import { scene, pose, edo } from './gens.js';
export function montagne(k, ile, roc) {
  const neige = (x, z) => 2.75 + .75 * Math.sin(Math.atan2(z - FUJI[1], x - FUJI[0]) * 9) + .5 * (fbm(x * 2, z * 2, 2) - .5);
  mont(roc, ile, FUJI[0], FUJI[1], 3.85, fuji, (c, x, y, z) => { const n = lisse(-.14, .14, y - neige(x, z)); c.set('#4f78d0').lerp(NEI, n); if (n < 1) c.lerp(BAS, (1 - n) * lisse(2.2, .2, y) * .75); c.multiplyScalar(.93 + .14 * fbm(x * 5, z * 5, 2)); return c; }, { m: 'lisse' }); ombreMont(k, ile, FUJI[0], FUJI[1], 3.7, fuji);
}
import { THREE } from './base.js'; const NEI = new THREE.Color('#fffaf8'), BAS = new THREE.Color('#4fb0a8');
/* Nuages qui glissent autour du cône */
export function ceinture(k) { const G = new THREE.Group(), L = [[2.35, 1.75, .9, 0], [2.0, 2.15, .75, 2.2], [2.2, 1.9, .8, 4.1]].map(([r, y, s, a], i) => { const g = mobile(q => nuage(q, 0, 0, 0, s, i)); G.add(g); return [g, r, y, a]; }); return { groupe: G, maj(t) { for (const [g, r, y, a] of L) { const q = .9 + .55 * sin(t * .09 + a); g.position.set(FUJI[0] + cos(q + .6) * r, y + .06 * sin(t * .7 + a), FUJI[1] + sin(q + .6) * r); g.rotation.y = -q + .9; } } }; }
export function chevalet(k) { const f = k.fins; k.boite('lisse', A.boisC, .8, .16, .5, .5, 0, 0); f.boite('lisse', A.papier, .6, .012, .4, .5, .165, 0, .05); f.plaque('lisse', '#3f68c8', [[-.2, -.1], [.2, -.1], [.03, .12], [-.03, .12]], .006, .5, .184, .0, { rx: -PI / 2 }); f.plaque('lisse', '#ffffff', [[-.065, .05], [.065, .05], [.03, .12], [-.03, .12]], .01, .5, .186, .0, { rx: -PI / 2 }); for (let i = 0; i < 6; i++) f.boite('lisse', A.papier, .3, .01, .22, -.45 + .12 * sin(i * 2), .0 + i * .011, .35 + .1 * cos(i * 3), i * .7); f.boite('lisse', A.noir, .12, .05, .16, .95, .0, .2); }
export const maitre = k => scene(k, [[.5, 0, .42, PI, edo({ c: '#5a6a8a', c2: A.papier, ob: A.noir, cv: 'blanc', barbe: 'longue', p: 5, tient: q => { q.cyl('lisse', A.boisC, .012, .012, .3, 5, 0, -.08, 0); q.cone('lisse', A.noir, .024, .08, 5, 0, .22, 0); } }), t => pose('agenoux', { pen: .2, md: [-.06 + .06 * sin(t * 2), .06 + .02 * sin(t * 4), .28], od: { d: [.1, -.9, .3] }, t: [0, sin(t * .7) > 0 ? -.45 : .25] })]]);
void perche; void vif; void tore;
