/* LES CHASSEURS DE TEMPÊTE : la camionnette rouge s'est arrêtée dans le champ, le gros bidon rayé posé par terre lâche ses dizaines de petits capteurs qui montent en spirale…
   et une vache passe en volant, très calme, en tournant sur elle-même. Repère : le bidon. */
import { PI, sin, cos, bx, barre, perle, equipier, roue, feu, BLANC, ROUGE } from './communs.js';
function vache(q) {
  q.boule('lisse', BLANC, .3, 0, 0, 0, { sx: .75, sy: .7, sz: 1.1 }); for (const [x, y, z, r] of [[.12, .12, .1, .1], [-.15, .05, -.12, .12], [.1, -.05, -.2, .08]]) q.boule('lisse', '#1a1418', r, x * 1.6, y, z, { sx: .5 }); q.boule('lisse', BLANC, .15, 0, .1, .36, { sy: .85 }); bx(q, 'lisse', '#e8a8a8', .16, .08, .08, 0, .02, .48);
  for (const v of [-1, 1]) { q.cone('lisse', '#e8dcc0', .025, .1, 6, v * .08, .22, .36, { rz: -v * .6 }); perle(q, 'lisse', '#1a1418', .022, v * .06, .14, .48); for (const z of [-.18, .18]) { q.cyl('lisse', BLANC, .04, .035, .28, 6, v * .12, -.42, z); bx(q, 'lisse', '#1a1418', .06, .05, .06, v * .12, -.45, z); } }
  q.boule('lisse', '#f2b8c0', .07, 0, -.17, -.05, { sy: .6 }); barre(q, 'lisse', BLANC, [0, .05, -.32], [.05, -.2, -.42], .02, 4);
}
export function ferme(k, T) {
  const n = T.ici(k);
  /* la camionnette rouge, portière ouverte, et les deux chasseurs qui regardent en l'air */
  k.dans(1.4, 0, .6, -.9, 1, () => { k.boite('lisse', '#c8302a', .55, .3, 1.2, 0, .1, 0); k.boite('lisse', '#c8302a', .52, .22, .5, 0, .4, .2); bx(k, 'lisse', '#2a3448', .5, .14, .02, 0, .45, .455); bx(k, 'metal', '#d8dce2', .5, .04, .5, 0, .62, .2); for (const z of [-.38, .38]) for (const v of [-1, 1]) roue(k, v * .28, .13, z, .13, .1); feu(k, -.18, .28, .605, .045); feu(k, .18, .28, .605, .045); bx(k, 'bois', '#8a6a4a', .5, .1, .55, 0, .4, -.3); });
  equipier(k, .5, 0, 1.2, PI - .3, { haut: '#4a6a3a', bas: '#3a4a6a', p: 1, ch: 4, coupe: 'long', g: 'montre', d: 'bouche' }); equipier(k, .95, 0, 1.45, PI - .6, { haut: '#e8e0c8', bas: '#4a3a2a', p: 0, ch: 3, coiffe: 'casquette', cc: '#3a5a8a', g: 'leve', d: 'hanche' });
  /* le bidon rayé et les capteurs qui s'envolent en spirale */
  k.cyl('metal', '#d8dce2', .28, .28, .7, 18, 0, 0, 0); for (const y of [.1, .3, .5]) k.cyl('lisse', ROUGE, .285, .285, .08, 18, 0, y, 0); k.cyl('metal', '#9aa0aa', .29, .29, .04, 18, 0, .7, 0);
  const S = T.piece(n, q => { for (let i = 0; i < 40; i++) { const u = i / 40, a = u * 9 * PI, r = .3 + 1.1 * u; q.plaque('lisse', i % 3 ? '#ff8a2a' : '#f2f2f2', [[0, 0], [.07, .03], [0, .07], [-.07, .03]], .01, cos(a) * r, .7 + u * 3.2, sin(a) * r, { ry: -a, rx: .5 }); } });
  T.anime(t => { S.rotation.y = -t * 1.6; S.scale.set(1, .9 + .1 * sin(t * 1.3), 1); });
  /* la vache qui passe en volant */
  const V = T.piece(n, vache, { s: 1.1 }); T.anime(t => { const a = t * .35; V.position.set(cos(a) * 2.2 - .2, 3.0 + .5 * sin(t * .9), sin(a) * 1.4); V.rotation.set(t * .7, -a, t * .4); });
}
