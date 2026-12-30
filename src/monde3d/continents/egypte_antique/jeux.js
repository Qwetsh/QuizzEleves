/* À L'ÉCART DU BRUIT. À l'occident, une partie de senet : trente cases, des bâtonnets pour dés, et un scribe qui se prend la tête… car son adversaire est un chat, et le chat gagne (les papyrus satiriques montraient déjà des bêtes jouant au senet).
   Près des greniers, l'âne attend sa charge, un scribe compte les sacs, deux enfants jouent à la balle. */
import { E, PI, sin, cos, abs, max, mix, natte, mobile, rev, tore, hach, plage, boucle, ancre, jarre } from './base.js';
import { homme, femme, pose, scene, T, respiration, quidam } from './gens.js';
import { chat, ane, oie } from './betes.js';
export function senet(k) {
  const f = k.fins; natte(k, 0, .015, 0, 2.9, 1.5, 0, [E.rouge, E.lin, E.lapis, E.lin]); k.boite('lisse', E.bois, 1.15, .1, .5, 0, .24, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl('lisse', E.or, .04, .05, .24, 7, a * .5, .02, b * .18); f.boite('lisse', E.lin, 1.1, .015, .42, 0, .34, 0);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) f.boite('lisse', i > 5 && j === 1 ? [E.or, E.rouge, E.or, E.turq][i - 6] : (i + j) % 2 ? '#d9a860' : '#c08a48', .1, .012, .125, -.495 + i * .11, .35, (j - 1) * .135);
  for (let i = 0; i < 7; i++) { const x = -.385 + ((i * 3) % 9) * .11, z = ((i % 3) - 1) * .135; if (i % 2) f.cone('lisse', E.lapis, .036, .11, 8, x, .36, z); else rev(f, 'lisse', E.cuite, [[.036, 0], [.018, .035], [.03, .07], [0, .08]], 8, x, .36, z); } for (let i = 0; i < 4; i++) f.boite('lisse', i % 2 ? E.noir : E.lin, .03, .02, .24, .12 + i * .07, .035, .55, .5 * i);
  k.pousse(1.02, .02, 0, PI, 1.95); chat(k, 'assis', 'fauve', { collier: E.or }); k.tire(); jarre(k, 1.35, .02, -.5, .8, E.turq, E.or); f.pousse(-1.65, .0, -.5, .5, 1.1); chat(f, 'miche', 'noir'); f.tire();
}
export const joueurs = k => scene(k, [
  [-1.0, .03, .02, PI / 2, homme({ p: 1, coif: 'court', col: [E.lapis, E.or], bouche: 'crie', yeux: 'ronds' }), t => pose('tailleur', { md: [-.12, .47 + .012 * sin(t * 7), .06], mg: [.12, .47 - .012 * sin(t * 7), .06], coude: [[-1, .1, .2], [1, .1, .2]], t: [.12 * sin(t * 1.3), .16 + .08 * sin(t * .8)] })],
  [.1, .0, -1.05, 0, femme({ p: 4, g: E.lapis, lotus: true, bouche: 'rit' }), t => pose('debout', { md: [-.03, .42, .2], mg: [.1, .12, .2], pen: .05 * abs(sin(t * 4)), t: [.25 * sin(t * .7), .2] })]], G => { const q = mobile(m => { for (let i = 0; i < 4; i++) tore(m, 'lisse', '#dba35a', .1 + .015 * i, .038, 0, 0, 0, { arc: .8, rz: i * .7, n: 8, f: 5 }); }); q.position.set(1.32, .1, .22); G.add(q); return t => { q.rotation.y = .5 * sin(t * 1.4); }; });
export function comptage(k) {
  const f = k.fins; k.pousse(.75, 0, .1, .35, .95); ane(k, { charge: E.turq }); k.tire(); for (const [x, z, y, c] of [[-.7, 0, 0, '#e8d3a0'], [-.4, .15, 0, '#dcc288'], [-.55, .02, .24, '#f0dfb4'], [-.95, .25, 0, '#dcc288']]) { k.boule('lisse', c, .17, x, y + .13, z, { n: 10, sy: .85, sx: 1.1 }); f.cone('lisse', c, .07, .13, 7, x, y + .22, z, { rx: PI }); tore(f, 'lisse', E.rouge, .05, .014, x, y + .25, z, { rx: PI / 2, n: 8 }); }
}
export function enfants(k) {
  const A = homme({ p: 2, enfant: true, bouche: 'rit', col: [E.turq] }), B = homme({ p: 3, enfant: true, bouche: 'rit' }), H = t => abs(sin(t * 1.55)); void H;
  return scene(k, [[-.35, 0, -.75, .3, homme({ p: 5, long: true, coif: 'carre', col: true, tient: T.pinceau, porte: q => q.boite('lisse', E.papyrus, .2, .28, .015, 0, 0, .05, 0, -.8), sourcils: .4 }), t => pose('debout', { md: [-.02 + .04 * sin(t * 5), .22, .28], mg: [.09, .16, .24], t: [.35 * (sin(t * .6) > 0 ? 1 : -1), .15] })],
    ...[[2.6, 0], [4.4, 1]].map(([x, i]) => [x, 0, .35, i ? -PI / 2 : PI / 2, i ? B : A, t => { const u = boucle(t, 2.4, i ? 0 : .5), a = plage(u, .3, .72, .12); return pose('debout', { h: .35 + .05 * a, md: [-.12, .16 + .34 * a, .26], mg: [.12, .16 + .34 * a, .26], t: [0, -.3 * a] }); }])], G => { const b = mobile(q => { q.boule('lisse', E.rouge, .11, 0, 0, 0, { n: 12 }); for (const r of [0, PI / 2]) tore(q, 'lisse', E.or, .108, .016, 0, 0, 0, { ry: r, n: 14, f: 4 }); }); G.add(b); return t => { const u = boucle(t, 2.4), v = u < .5 ? u * 2 : 2 - u * 2; b.position.set(mix(2.82, 4.18, v), .52 + 3.0 * v * (1 - v), .35); b.rotation.set(t * 3, 0, t * 4); }; });
}
void cos; void max; void hach; void ancre; void respiration; void quidam; void oie;
