/* LE CRIME DE L'ORIENT-EXPRESS : le train de luxe arrêté net, la locomotive noire enfoncée dans une congère jusqu'aux yeux, et ses deux voitures-lits bleu nuit filetées d'or, toutes fenêtres allumées.
   Dans la neige, le petit détective à tête d'œuf et moustache cirée inspecte les voitures, canne en main ; un employé pelle sans grand espoir. Repère : le milieu de la voie, face à +z ; rend la cheminée. */
import { PI, sin, cos, bx, barre, perle, lum, equipier, melon, bacchantes, canne, NEIGE } from './communs.js';
const BLEU = '#1d2b6e', OR = '#e0b04a', NOIRL = '#1e1c24';
function voiture(k, x) {
  k.dans(x, 0, 0, 0, 1, () => { k.boite('lisse', BLEU, 2.0, .66, .66, 0, .26, 0); k.cyl('lisse', '#d9d4c8', .34, .34, 2.0, 14, 0, -.08, 0, { rz: -PI / 2, sx: .45 }); k.boite('lisse', NEIGE, 1.9, .12, .56, 0, 1.02, 0); for (const v of [-1, 1]) { for (const y of [.36, .82]) bx(k, 'dore', OR, 1.96, .025, .02, 0, y, v * .335); lum(k, 1.25, q => { for (let i = 0; i < 6; i++) bx(q, 'lumineux', '#ffd890', .2, .22, .02, -.72 + i * .29, .5, v * .336); }); perle(k, 'dore', OR, .07, 0, .4, v * .34, { sz: .3 }); for (const a of [-1, 1]) bx(k, 'lisse', '#14182e', .14, .5, .02, a * .9, .3, v * .336); }
    for (const a of [-.7, .7]) { bx(k, 'lisse', '#1a1a20', .5, .12, .5, a, .1, 0); for (const v of [-1, 1]) for (const b of [-.15, .15]) k.cyl('lisse', '#2a2a32', .1, .1, .05, 10, a + b, .1 - .025, v * .27, { rx: PI / 2 }); } });
}
export function orient(k, T) {
  for (const z of [-.28, .28]) bx(k, 'metal', '#9aa0b0', 7.4, .05, .05, 0, .02, z); for (let i = 0; i < 26; i++) bx(k, 'bois', '#4a3a30', .12, .04, .8, -3.6 + i * .28, 0, 0);
  voiture(k, -2.5); voiture(k, -.35);
  /* le tender et la locomotive */
  k.boite('lisse', NOIRL, .8, .55, .62, 1.15, .26, 0); k.boite('lisse', '#2a2a30', .76, .1, .58, 1.15, .8, 0); k.boule('lisse', NEIGE, .34, 1.15, .86, 0, { n: 10, sy: .4, sx: 1.2 });
  k.boite('lisse', NOIRL, .7, .92, .7, 1.95, .26, 0); k.boite('lisse', '#8a1e24', .8, .06, .78, 1.95, 1.18, 0); k.boule('lisse', NEIGE, .4, 1.95, 1.24, 0, { n: 10, sy: .3, sx: 1.1 }); for (const v of [-1, 1]) lum(k, 1.4, q => bx(q, 'lumineux', '#ffcf7a', .3, .26, .02, 1.95, .75, v * .356));
  k.cyl('lisse', NOIRL, .33, .33, 1.3, 16, 2.95, .01, 0, { rz: -PI / 2 }); for (const x of [2.55, 3.1]) k.cyl('dore', OR, .345, .345, .04, 16, x, .64, 0, { rz: -PI / 2 }); k.cyl('lisse', NOIRL, .1, .13, .36, 10, 3.25, .9, 0); k.dome('dore', OR, .14, 2.8, .96, 0, { n: 10 }); bx(k, 'lisse', '#8a1e24', 1.5, .1, .74, 2.95, .22, 0);
  for (const v of [-1, 1]) for (const x of [2.25, 2.85, 3.4]) { k.cyl('lisse', '#b8242c', .25, .25, .06, 16, x, .25 - .03, v * .37, { rx: PI / 2 }); k.cyl('metal', '#c8ccd6', .07, .07, .07, 8, x, .25 - .035, v * .39, { rx: PI / 2 }); } for (const v of [-1, 1]) barre(k, 'metal', '#c8ccd6', [2.2, .25, v * .42], [3.4, .25, v * .42], .04);
  /* la congère : elle avale l'avant de la locomotive */
  for (const [x, y, z, r, sy] of [[3.75, .3, 0, .78, .9], [3.4, .1, .55, .55, .7], [3.3, .15, -.5, .6, .8], [4.3, .1, .3, .6, .6], [2.9, .0, .7, .4, .5], [4.1, .05, -.6, .5, .6], [-3.6, 0, .2, .5, .45], [.4, 0, -.6, .45, .4], [-1.6, 0, .62, .4, .35]]) k.boule('lisse', NEIGE, r, x, y, z, { n: 14, sy, sx: 1.3 });
  /* le détective et l'employé à la pelle */
  equipier(k, -.4, 0, 1.0, -.5, { haut: '#2a2a3a', veste: '#2a2a3a', bas: '#3a3a4a', p: 2, ch: 3, coupe: 'aucun', pieds: '#121118', noeud: '#c8243a', d: [[.18, .48, .08], [.17, .32, .14]], plus: (q, { T: t, md }) => { q.boule('lisse', '#f2cba8', .14, 0, t + .03, 0, { n: 12, sy: 1.18 }); bacchantes(q, t, '#141218'); for (const v of [-1, 1]) q.tore('lisse', '#141218', .025, .008, v * .09, t - .07, .115, { n: 8, arc: PI }); melon(q, t + .03, '#1c1b24'); canne(q, md, .36, '#2a1a14', [0, -1, .25]); perle(q, 'dore', OR, .02, .06, .6, .11); } });
  equipier(k, 1.4, 0, 1.15, .7, { haut: '#5a3a2a', veste: '#5a3a2a', bas: '#2a2a3a', p: 4, ch: 3, coiffe: 'casquette', cc: '#3a2a20', g: [[.15, .5, .14], [.05, .38, .3]], d: [[.17, .55, .1], [.06, .6, .3]], plus: q => { barre(q, 'bois', '#7a5a3a', [.05, .65, .28], [.0, .1, .65], .035); bx(q, 'metal', '#8a8c96', .2, .02, .22, 0, .04, .7, 0, -.5); q.boule('lisse', NEIGE, .1, 0, .09, .72, { n: 8, sy: .6 }); } });
  return [3.25, 1.3, 0];
}
