/* LA TÊTE OLMÈQUE : vingt tonnes de basalte, un casque, des lèvres boudeuses. On la fait rouler sur des rondins ; l'équipe tire, l'oiseau commande, et un gamin lui fait la grimace : il perd, elle n'a pas ri depuis trois mille ans. */
import { E, PI, TAU, sin, cos, abs, max, rev, barre, perche, tore, mobile, vif, hach, fonce, caillou, corde, artisan, unku, huipil, plume1, sculpteur, tour } from './outils_olmeque.js';
import { scene, pose } from '../rome_antique/gens.js';
import { perroquet } from '../livre_aventure/betes.js';
export function tete(k) {
  const f = k.fins; for (let i = 0; i < 5; i++) { k.cyl('lisse', i % 2 ? E.bois : '#8a5a38', .11, .11, 1.9, 10, 0, -.84, -.55 + i * .3, { rz: PI / 2, y: 0 }); } for (const v of [-1, 1]) k.boite('lisse', E.boisF, .2, .14, 1.7, v * .5, .2, .05);
  sculpteur(k, .32);
}
export const tireurs = k => scene(k, [
  [-.35, 0, 1.75, PI + .15, artisan({ am: 1, p: 2, c: E.rouge, c2: E.or, bouche: 'crie', sueur: 1 }), t => tire(t, 0)], [.45, 0, 1.95, PI - .15, artisan({ am: 1, p: 3, c: E.turq, c2: E.or, bouche: 'serre', sourcils: .6, sueur: 1, tete: plume1(E.rouge, E.lin) }), t => tire(t, .4)],
  [-1.35, 0, .95, 2.1, artisan({ am: 1, p: 3, enfant: true, c: E.or, c2: E.rouge, bouche: 'moue', sourcils: .9, yeux: 'plisses' }), t => pose('tete', { md: [-.15, .4 + .03 * sin(t * 6), .03], mg: [.15, .4 + .03 * sin(t * 6), .03], pen: .1, t: [.12 * sin(t * 3), -.15, .2 * sin(t * 1.5)] })],
  [1.3, 0, .75, -2.0, huipil({ p: 2, c: E.lin, c2: E.rose, bouche: 'rit' }), t => pose('hanches', { t: [.1 * sin(t), -.1 + .08 * sin(t * 5)] })]
], G => { const p = vif(G); p.add(mobile(q => perroquet(q, '#2fb14a', '#ffd23f'))); p.position.set(.1, 2.06, 0); p.scale.setScalar(1.15); return t => { p.rotation.set(0, .5 * sin(t * 1.1), .1 * sin(t * 4)); p.position.y = 2.05 + .03 * abs(sin(t * 4)); }; });
export function cordes(k) { const f = k.fins; for (const [x, z] of [[-.35, 1.52], [.45, 1.72]]) { k.tube('lisse', E.paille, [[x * 1.2, .34, .88], [x * 1.05, .33, (z + .88) / 2], [x, .46, z + .02]], .02, 8, 5); tore(f, 'lisse', E.paille, .05, .02, x * 1.2, .34, .88, { n: 8, f: 4 }); }; }
const tire = (t, ph) => { const u = .5 + .5 * sin(t * 1.8 + ph); return pose('ferme', { h: .31, pen: -.28 - .1 * u, pd: [-.1, .045, .14, 0, .2], pg: [.1, .045, .24, 0, .2], md: [-.05, .18, .24 - .05 * u], mg: [.05, .2, .2 - .05 * u], t: [0, .1] }); };
void TAU; void cos; void abs; void max; void rev; void barre; void tore; void hach; void fonce; void caillou; void corde; void unku; void tour;
