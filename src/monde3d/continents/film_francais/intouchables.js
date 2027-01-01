/* LES ALPES (3) : sur l'épaule de la montagne, l'aire d'envol, sa manche à air rayée et un fauteuil roulant électrique resté vide au bord du vide ; son passager est là-haut,
   accroché devant son pilote sous une grande voile orange et blanche, jambes ballantes, et tourne au-dessus des sommets. Repère : le haut de la rampe ; le vide vers +z. */
import { PI, sin, cos, bx, barre, perle, equipier, nappe } from './communs.js';
export function envol(k, T) {
  for (let i = 0; i < 7; i++) bx(k, 'bois', i % 2 ? '#a87a4a' : '#9a6c40', 1.2, .05, .2, 0, -.02 - i * .08, .1 + i * .2, 0, .38); for (const v of [-1, 1]) barre(k, 'bois', '#6a4a2a', [v * .55, -.6, 1.5], [v * .55, 0, .1], .06);
  barre(k, 'metal', '#c8ccd4', [-1.0, 0, -.2], [-1.0, 1.4, -.2], .04); const m = T.piece(T.ici(k), q => { for (let i = 0; i < 4; i++) q.cyl('lisse', i % 2 ? '#f4f2ea' : '#ff5a1a', .1 - i * .018, .118 - i * .018, .16, 10, 0, i * .16, 0, { rz: 0 }); }, { x: -1.0, y: 1.38, z: -.2 }); T.anime(t => { m.rotation.set(PI / 2 - .2 + .1 * sin(t * 3), .6 + .3 * sin(t * .7), 0); });
  /* le fauteuil électrique, vide */
  k.dans(.1, 0, -.5, .2, 1, () => { for (const v of [-1, 1]) { k.tore('lisse', '#1a1a20', .2, .03, v * .24, .2, -.05, { ry: PI / 2, n: 18 }); k.cyl('metal', '#9aa0aa', .12, .12, .04, 12, v * .24, .18, -.05, { rz: PI / 2 }); k.cyl('lisse', '#1a1a20', .07, .07, .04, 10, v * .2, .07, .3, { rz: PI / 2 }); barre(k, 'metal', '#2a2a30', [v * .2, .45, -.18], [v * .2, .9, -.22], .03); barre(k, 'metal', '#2a2a30', [v * .2, .42, .25], [v * .2, .15, .35], .03); } bx(k, 'lisse', '#2a2a34', .44, .08, .42, 0, .38, .02); bx(k, 'lisse', '#2a2a34', .44, .42, .07, 0, .46, -.2); bx(k, 'lisse', '#1a1a20', .3, .14, .2, 0, .2, -.02); bx(k, 'lisse', '#2a2a34', .07, .05, .3, .26, .6, .0); k.cyl('lisse', '#1a1a20', .015, .015, .1, 6, .26, .65, .12); perle(k, 'lisse', '#d8262e', .025, .26, .76, .12); });
}
/* La voile : six caissons orange et blanc, suspentes, deux passagers en sellette */
export function parapente(T, C) {
  const v = T.piece(null, q => { for (let i = 0; i < 6; i++) for (const e of [0, 1]) q.add('lisse', nappe((u, w0) => { const w = e ? 1 - w0 : w0, a = ((i + u) / 6 - .5) * 2.1, R = 1.5 - e * .03; return [R * sin(a), R * cos(a) - R + .06 * sin(w * PI), (w - .5) * .7 * (1 - .25 * Math.abs((i + u) / 3 - 1))]; }, 3, 3), i % 2 ? '#f6f2ea' : '#ff5a1a');
    for (const a of [-1.0, -.5, 0, .5, 1.0]) for (const z of [-.2, .2]) barre(q, 'lisse', '#e8e4dc', [1.5 * sin(a), 1.5 * cos(a) - 1.5, z], [0, -1.55, z * .3], .012);
    for (const [z, p, c] of [[.18, 2, '#2a2a34'], [-.18, 0, '#d8302a']]) { equipier(q, 0, -2.05, z, 0, { assis: true, s: .8, haut: c, bas: '#3a3a50', p, ch: p + 1, g: [[.15, .7, .02], [.08, .95, .0]], d: [[.15, .7, .02], [.08, .95, .0]] }); bx(q, 'lisse', '#2a2a34', .3, .2, .3, 0, -1.95, z - .05); } });
  T.anime(t => { const a = t * .2; v.position.set(C[0] + 2.3 * cos(a), C[1] + .4 * sin(t * .37), C[2] + 1.6 * sin(a)); v.rotation.set(.05 * sin(t * .9), -a, -.2 + .05 * sin(t * 1.3)); });
}
