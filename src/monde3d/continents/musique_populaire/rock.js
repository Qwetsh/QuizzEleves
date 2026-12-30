/* LE COIN DU ROCK ET DU METAL : un ampli grand comme une maison, relié par son câble à la guitare-tour ; devant, un trio (guitare en pointe, basse, batterie à deux grosses caisses).
   Repère : pied de l'ampli, +z vers la route. */
import { THREE, M, une, geo, revG, barre, perche, disque, extrude, roundBox, cable, retour, pied, hautParleur, plan, allege, PI, TAU, sin, cos, mix, abs } from './communs.js';
import { perso, musicien } from './corps.js';
import { tenue, batterie, baguette } from './instruments.js';
import { AMPLI, GUITARE, depuis } from './plan.js';
import { respire } from '../../socle/respire.js';
import { moto } from './helico.js';
const l = 3.3, h = 2.55, p = 1.15;
export function ampli(k) {
  k.boite('pierre', '#cdb3c6', l + .7, .16, p + .5, 0, -.08, -.1); for (const u of [-1, 1]) for (const v of [-1, 1]) k.cyl('lisse', M.noir, .14, .12, .14, 10, u * (l / 2 - .3), .06, v * .35 - .1);
  k.add('lisse', extrude('amp-c', () => roundBox(l, h, .16, 4), p, .05), '#8c2338', { y: .18 + h / 2, z: -.1 }); k.add('lisse', extrude('amp-j', () => roundBox(l * .955, h * .94, .12, 4), p + .03), M.or, { y: .18 + h / 2, z: -.1 });
  const f = p / 2 - .08; k.boite('tissu', '#e6cd98', l * .9, h * .66, .05, 0, .34, f); for (let i = 0; i < 26; i++) k.boite('tissu', i % 2 ? '#c9a566' : '#f3dfb2', l * .9, .012, .012, 0, .37 + i * .062, f + .028);
  for (const x of [-.72, .72]) { k.add('tissu', une('mp-hpv', () => new THREE.RingGeometry(.5, .56, 32).toNonIndexed()), '#b98a4a', { x, y: 1.17, z: f + .038 }); disque(k, 'tissu', '#c39f62', .5, x, 1.17, f + .034, {}, 28); disque(k, 'tissu', '#a87f48', .17, x, 1.17, f + .037, {}, 16); }
  /* bandeau de réglages : huit boutons, prise, témoin allumé */
  k.boite('metal', '#e9dff2', l * .9, .36, .06, 0, 2.2, f + .01); for (let i = 0; i < 8; i++) { const x = -.98 + i * .27; k.cyl('lisse', M.noir, .085, .095, .09, 14, x, 2.335, f + .08, { rx: PI / 2 }); k.boite('lisse', M.creme, .016, .07, .012, x + .02 * sin(i * 2), 2.36, f + .13, 0, 0, sin(i * 2.1) * .9); for (let j = 0; j < 5; j++) { const a = PI * (.15 + j * .175); k.boite('lisse', M.prune, .012, .03, .006, x + cos(a) * .125, 2.365 + sin(a) * .125, f + .045, 0, 0, a - PI / 2); } }
  k.boule('lumineux', '#ff8a7a', .055, -1.28, 2.38, f + .06, { n: 9 }); k.tore('metal', M.argent, .07, .022, 1.28, 2.38, f + .05, { n: 14 });
  for (const u of [-1, 1]) for (const y of [.18, .18 + h]) k.boule('metal', M.or, .15, u * (l / 2 - .07), y + (y < 1 ? .07 : -.07), f + .06, { n: 9 }); k.tube('lisse', M.noir, [[-.42, 2.7, -.1], [-.36, 2.88, -.1], [.36, 2.88, -.1], [.42, 2.7, -.1]], .05, 14, 7); for (const u of [-1, 1]) k.boite('metal', M.or, .16, .05, .2, u * .42, 2.7, -.1);
}
export function scene(k) { // petit plancher, trio, assis sur l'ampli : une fan qui bat la mesure
  k.boite('planches', '#a8663a', 3.7, .16, 1.9, 0, -.02, 1.75); for (let i = 0; i < 12; i++) k.boite('lisse', i % 2 ? M.noir : M.or, 3.7 / 12, .1, .03, -1.7 + i * .309, .02, 2.71);
  k.dans(.0, .14, 1.22, 0, 1.3, () => batterie(k, { c: '#5a3bb0', double: true, face: '#8d5ae0' }));
  for (const x of [-1.62, 1.62]) retour(k, x, .14, 2.5, 0, 1.0); k.dans(.0, .14, 2.3, 0, 1.12, () => moto(k));
  perso(k, 1.05, 2.73, .3, .1, { s: .95, assis: true, bassin: [0, .05, 0], peau: 4, coiffe: 'tresses', chev: 2, haut: '#ffc548', bas: '#3c4f86', pd: [-.07, -.12, .2], pg: [.07, -.12, .2], md: [-.17, .62, .06], mg: [.14, .06, .02] });
}
/* Le câble de la guitare-tour : fiche dans la caisse, il descend du socle, serpente dans l'herbe et remonte à l'entrée de l'ampli. Points lus dans le repère de chaque lieu */
export async function branchement(k, H) { const g = (u, y, v) => { const [x, z] = depuis(GUITARE, u, v); return [x, GUITARE[2] + y, z]; }, a = (u, y, v) => { const [x, z] = depuis(AMPLI, u, v); return [x, AMPLI[2] + y, z]; }, s = (P, u, v) => { const [x, z] = depuis(P, u, v); return [x, H(x, z) + .05, z]; };
  await respire(); cable(k, '#3a2a5c', [g(1.36, 1.12, .62), g(1.55, .95, .9), g(1.75, .6, 1.25), g(1.75, .5, 1.7), g(1.62, .27, 2.42), g(1.5, .24, 2.65), s(GUITARE, 1.2, 3.2), s(GUITARE, .3, 3.72), s(GUITARE, -.8, 3.55), s(GUITARE, -1.7, 3.75), s(AMPLI, 2.55, 1.75), s(AMPLI, 2.15, 1.1), a(1.95, .5, .82), a(1.72, 1.5, .82), a(1.42, 2.3, .78), a(1.28, 2.38, .56)], .05, allege() ? 44 : 96);
  await respire(); const p = g(1.28, 1.2, .52), q = g(1.36, 1.12, .62); perche(k, M.or, p, q, .06, .06, 'metal', 8); }
/* à gauche, l'écolier en culotte courte, casquette et cravate, qui sautille sur un pied ; à droite, le haut-de-forme et la crinière qui cache le visage */
export function vie(k) { const g = tenue('metal', { L: .4, c: M.rouge, angle: 30, plaque: null }), b = tenue('electrique', { L: .4, c: '#d98a2e', plaque: '#f6e7c4', angle: 38 }), L = [
  musicien(k, -1.5, .14, 1.75, .3, { s: 1.22, peau: 0, coiffe: 'casquette', couvre: '#7a1f2e', teinte: '#6a3f24', haut: '#7a1f2e', bas: '#7a1f2e', short: true, cheville: '#fbf7ee', chauss: '#17131f', manches: true, md: g.md, mg: g.mg, pd: [-.1, .24, .22], pg: [.1, .03, -.04], genoux: [0, .3, 1], cou: [0, .57, .05], tient: q => { g.tient(q); q.boite('lisse', '#fbf7ee', .07, .12, .02, 0, .44, .084); q.boite('lisse', '#2f3d8a', .028, .15, .02, 0, .4, .092); } }, { danse: .16, vit: 5.2, saut: .05 }),
  musicien(k, 1.5, .14, 1.75, -.3, { s: 1.22, peau: 2, coiffe: 'hautforme', couvre: '#17131f', teinte: '#17131f', haut: '#17131f', bas: '#17131f', chauss: '#17131f', md: b.md, mg: b.mg, pd: [-.15, .03, 0], pg: [.15, .03, .05], cou: [0, .565, .06], tient: b.tient }, { danse: .1, vit: 2.6, ph: 1.4 }) ];
  k.dans(0, .14, 1.22, 0, 1.3, () => { L.push(musicien(k, .02, 0, -.36, 0, { s: 1, peau: 1, coiffe: 'casquette', couvre: '#d23a3a', chev: 3, haut: '#fbf2e2', bas: '#2f2a44', pd: [-.17, .06, .25], pg: [.17, .06, .25], genoux: [0, 1, .4], cou: [0, .57, .03], md: [-.12, .48, .19], mg: [.15, .46, .2] }, { danse: .03, vit: 3.8, saut: .003, battre: { d: [3.8, .4], g: [1.9, .45, 1.2] }, outil: (q, c) => baguette(q, c === 'd' ? [-.12, .48, .17] : [.15, .46, .18], c === 'd' ? [-.2, .52, .36] : [.23, .45, .33]) })); });
  return { groupe: tous(L), maj(t) { for (const m of L) m.maj(t); } }; }
export const tous = L => { const G = new THREE.Group(); for (const m of L) G.add(m.groupe); return G; };
