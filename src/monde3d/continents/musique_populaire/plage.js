/* LA PLAGE DU REGGAE ET DU SKA : murs d'enceintes à damier noir et blanc, groupe de reggae sur son ponton (chant, guitare, basse, orgue, batterie légère), trio de cuivres ska, planches, lagon et sa bouée.
   Aucune couleur ni signe de pays ou de religion : corail, turquoise, citron, crème. Repère : milieu de la plage. */
import { THREE, M, une, geo, revG, barre, perche, disque, extrude, roundBox, enceinte, retour, pied, plan, hautParleur, guirlande, tabouret, nappe, allege, PI, TAU, sin, cos, mix, abs, max, round, mobile, TOUT } from './communs.js';
import { perso, musicien } from './corps.js';
import { tenue, trompette, trombone, saxo, synthe, batterie } from './instruments.js';
import { tous } from './rock.js';
import { respire } from '../../socle/respire.js';
/* Deux piles de caissons avec bandeaux en damier ; entre elles, le sélecteur et ses deux platines */
export function murDeSon(k) { // face à +z
  k.boite('planches', M.boisC, 3.5, .1, 1.0, 0, 0, 0); for (const v of [-1, 1]) { const x = v * 1.22; for (const [y, h, hp, c] of [[.1, .74, [[-.24, .5, .4], [.24, .5, .4]], '#20808a'], [.84, .5, [[-.27, .5, .34], [.27, .5, .34]], '#f2664f'], [1.34, .32, [[-.32, .5, .28], [0, .5, .28], [.32, .5, .28]], '#ffc548']]) enceinte(k, 1.0, h, .62, x, y, -.05, 0, { c, hp }); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) k.boite('lisse', (i + j) % 2 ? '#2b2540' : M.creme, 1.0 / 12, .07, .02, x - .458 + i / 12, 1.66 + j * .07, .16); k.boite('lisse', '#2b2540', 1.0, .14, .35, x, 1.66, -.02); }
  k.boite('bois', '#fbf2e2', 1.2, .55, .46, 0, .1, .1); for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) k.boite('lisse', (i + j) % 2 ? '#2b2540' : M.creme, .1, .1, .02, -.55 + i * .1, .4 + j * .1, .34); for (const v of [-1, 1]) { k.cyl('lisse', '#2b2540', .16, .16, .03, 18, v * .34, .65, .1); k.cyl('lisse', M.rose, .055, .055, .035, 12, v * .34, .65, .1); perche(k, M.argent, [v * .34 + .19, .69, -.02], [v * .34 + .09, .69, .14], .01, .01, 'metal', 4); } k.boite('lisse', M.prune, .16, .06, .3, 0, .65, .1);
  perso(k, 0, .1, -.28, 0, { s: 1.05, peau: 2, coiffe: 'bonnet', couvre: '#f2664f', chev: 3, haut: '#8fdcb4', casque: '#fbf2e2', md: [-.14, .57, .24], mg: [.2, .74, .08] });
}
export const PONTON = [[-1.05, .15], [3.6, 2.15]];
export function ponton(k) { // plancher de bois clair et ce qui n'y bouge pas
  k.boite('planches', '#e2b27a', 3.7, .16, 2.05, 0, .02, 0); for (const u of [-1, 1]) for (const v of [-1, 1]) k.cyl('bois', M.boisF, .08, .08, .5, 8, u * 1.7, -.2, v * .9); for (let i = 0; i < 18; i++) k.boite('lisse', i % 2 ? '#2b2540' : M.creme, 3.7 / 18, .1, .03, -1.75 + i * .2055, .05, 1.03);
  k.dans(.95, .18, -.55, -.12, 1.12, () => batterie(k, { c: '#f2664f', face: M.turq })); k.dans(-1.15, .18, -.55, .3, 1.15, () => synthe(k, { n: 49, l: .6, c: '#ffc548' })); pied(k, -.05, .18, .78, .84, { c: '#8a80a8' }); for (const x of [-.85, .75]) retour(k, x, .18, .86, 0, 1);
}
/* Planches de surf plantées dans le sable */
export async function surf(k, H, planches) {
  await respire(); for (const [x, z, c, ry] of planches) k.dans(x, H(x, z), z, ry, 1, () => { k.pousse(0, .72, 0, 0, 1, -.12); k.add('lisse', extrude('surf', () => { const P = []; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; P.push([sin(a) * .2 * (1 - .28 * max(0, cos(a)) ** 2), -cos(a) * -.78]); } return P; }, .05, .015, 1), c); k.boite('lisse', M.creme, .04, 1.3, .012, 0, -.65, .028); k.tire(); });
}
export function vie(k, P1, P2, B) { // P1 : repère du ponton ; P2 : cuivres ska
  const L = [], g = tenue('electrique', { L: .36, c: '#ffc548', angle: 16 }), b = tenue('basse', { L: .45, c: '#a8562c', angle: 20 }), S = 1.15; P1(() => {
    L.push(musicien(k, -.05, .18, .42, 0, { s: S, peau: 5, coiffe: 'long', chev: 3, haut: '#fbf2e2', bas: '#27b8bd', chante: true, md: [-.05, .56, .19], mg: [.24, .58, .1] }, { danse: .12, vit: 1.35, saut: .008 }));
    L.push(musicien(k, -.85, .18, .32, .25, { s: S, peau: 1, coiffe: 'queue', chev: 1, haut: '#f2664f', robe: true, md: g.md, mg: g.mg, tient: g.tient }, { danse: .1, vit: 1.35, ph: .3 }), musicien(k, .78, .18, .3, -.2, { s: S, peau: 3, coiffe: 'chapeau', couvre: '#ffc548', chev: 5, haut: '#8d5ae0', md: b.md, mg: b.mg, tient: b.tient }, { danse: .1, vit: 1.35, ph: .1 }));
    perso(k, .97, .18, -.96, -.12, { s: 1.12, bassin: [0, .33, 0], pd: [-.05, .06, .25], pg: [.28, .06, .22], genoux: [0, 1, .4], peau: 0, coiffe: 'casquette', couvre: '#27b8bd', haut: '#ffc548', md: [-.05, .46, .24], mg: [.17, .46, .22] }); k.dans(-1.15, .18, -.55, .3, 1.15, () => perso(k, 0, 0, -.27, 0, { peau: 4, coiffe: 'carre', chev: 6, haut: '#ff9fc6', md: [-.14, .4, .2], mg: [.13, .4, .2] })); });
  P2(() => { const cu = (x, z, ry, o, f, ph) => musicien(k, x, 0, z, ry, { s: S, haut: '#fbf2e2', bas: '#2b2540', coiffe: 'chapeau', couvre: '#2b2540', ...o, tient: q => { q.pousse(0, .668, .098, 0, 1, f.rx || 0); f.d(q); q.tire(); q.boite('lisse', '#2b2540', .03, .16, .015, 0, .4, .088); } }, { danse: .14, vit: 2.7, ph, saut: .02 });
    L.push(cu(-.55, .05, .2, { peau: 0, chev: 1, md: [-.03, .635, .24], mg: [.035, .63, .2], cd: [-1, -.3, .1], cg: [1, -.3, .1], pg: [.1, .1, .12] }, { rx: -.2, d: q => trompette(q, M.laiton, .32) }, 0), cu(0, .22, 0, { peau: 3, chev: 3, md: [-.02, .62, .32], mg: [.03, .64, .17], cd: [-1, -.2, .2], cg: [1, -.3, .1], pd: [-.1, .1, .12] }, { rx: -.12, d: q => trombone(q, .08) }, PI), cu(.55, .05, -.2, { peau: 2, chev: 0, md: [-.04, .4, .235], mg: [.035, .54, .235], cd: [-1, -.4, -.2], cg: [1, -.5, 0], pg: [.1, .1, .12] }, { d: q => saxo(q, 1.05) }, 0)); });
  /* une bouée en forme de disque sur le lagon, qui tourne avec l'eau */
  k.dans(B[0], 0, B[1], 0, 1, () => { const b = mobile(k, 0, B[2], 0, q => { q.tore('lisse', '#2b2540', .3, .1, 0, .06, 0, { rx: PI / 2, n: 24 }); for (const r of [.27, .33]) q.tore('lisse', '#6f6390', r, .012, 0, .155, 0, { rx: PI / 2, n: 24 }); q.tore('lisse', '#ff62a8', .2, .05, 0, .09, 0, { rx: PI / 2, n: 20 }); perso(q, 0, -.12, -.12, 0, { s: .85, assis: true, bassin: [0, .2, 0], pd: [-.09, .3, .4], pg: [.09, .3, .4], genoux: [0, 1, .2], peau: 1, coiffe: 'court', chev: 4, haut: '#ffc548', lunettes: '#4c3180', md: [-.3, .28, .1], mg: [.3, .28, .1] }); }, { fondre: TOUT, vif: true }), y0 = b.position.y, r0 = b.rotation.y; L.push({ groupe: b, maj: t => { b.position.y = y0 + .02 * sin(t * 1.1); b.rotation.y = r0 + .5 * sin(t * .17); b.rotation.z = .04 * sin(t * .9); } }); });
  return { groupe: tous(L), maj(t) { for (const m of L) m.maj(t); } };
}
