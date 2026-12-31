/* LE CAMP DES COLLEURS : une palissade de planches couverte d'affiches à moitié arrachées, couche sur couche. Le colleur en bleu de travail, sur son échelle, déroule une affiche neuve
   qui descend le long des planches pendant qu'il la lisse à la brosse ; à côté, la charrette pleine de rouleaux, la marmite de colle qui fume sur son réchaud, et un apprenti qui remue la colle. Repère : le pied de la palissade. */
import { PI, sin, cos, bx, barre, perle, lum, affiche, colleur, appui, seau, rouleau, PAPIER, fumee } from './communs.js';
const VIEILLES = [['#e84a3a', '#f2d23a'], ['#3a7ae8', '#fbf8f2'], ['#2a2a34', '#e8b048'], ['#3ab860', '#f4f0e4'], ['#ff5fae', '#3a2a5a'], ['#f2d23a', '#2a62b8']];
export function colleurs(k, T, A, G, ou) {
  const n = T.ici(k);
  /* la palissade et ses vieilles affiches déchirées */
  for (let i = 0; i < 15; i++) bx(k, 'bois', i % 2 ? '#a8794a' : '#9a6c40', .2, 1.7 + .08 * sin(i * 2.3), .05, -1.4 + i * .2, 0, -.6); for (const y of [.3, 1.3]) bx(k, 'bois', '#7a5430', 3.0, .1, .05, 0, y, -.66);
  VIEILLES.forEach(([c1, c2], i) => k.dans(-1.1 + (i % 3) * .95, .35 + Math.floor(i / 3) * .62, -.565 + i * .002, .05 * sin(i * 3), 1, () => { k.pousse(0, 0, 0, 0, 1, 0, .06 * cos(i * 2)); affiche(k, .8, .56, a => { a.fond(c1).rond(c2, .5 - .2 * cos(i), .5, .22, 12).rect(c2, 0, .82, 1, .9); }, { e: .01, eclat: .8 }); k.tire(); if (i % 2) k.plaque('lisse', PAPIER, [[0, 0], [.2, -.03], [.08, -.22]], .01, .25, .2, .02); }));
  /* l'affiche neuve qui se déroule, le colleur sur l'échelle qui la brosse */
  appui(k, [.8, 0, .25], [.8, 1.55, -.52]); seau(k, 1.4, 0, -.15, { brosse: false });
  const neuve = T.piece(n, q => { q.pousse(0, 0, 0, 0, 1, 0); affiche(q, .9, 1.25, a => { a.fond('#ff2fd0').rond('#fbf8f2', .5, .6, .3, 20).rond('#2a2a34', .5, .6, .2, 20).rond('#f2d23a', .5, .6, .07, 12).rect('#fbf8f2', .1, .1, .9, .2); }, { e: .012, eclat: 1.1 }); q.tire(); }, { x: .55, y: 1.6, z: -.54 });
  T.anime(t => { const u = (t * .15) % 1, d = Math.min(1, u * 2.2); neuve.scale.set(1, Math.max(.02, d), 1); neuve.position.y = 1.6 - .625 * d * 1; neuve.visible = u < .9; });
  const c = colleur(T, n, { x: .78, y: .82, z: .1, ry: PI }, { p: 1, ch: 3 }); T.anime(t => c.colle(t, 2.4));
  /* la charrette de rouleaux */
  k.dans(2.05, 0, .45, -.5, 1, () => { k.boite('bois', '#b8864a', 1.1, .3, .6, 0, .3); for (const v of [-1, 1]) { k.cyl('bois', '#6a4a2a', .3, .3, .06, 14, v * .6, .3, 0, { rz: PI / 2 }); k.tore('bois', '#5a3a20', .3, .035, v * .62, .3, 0, { ry: PI / 2, n: 16 }); } barre(k, 'bois', '#6a4a2a', [.55, .45, .2], [1.2, .3, .25], .05, 5); barre(k, 'bois', '#6a4a2a', [.55, .45, -.2], [1.2, .3, -.25], .05, 5);
    for (let i = 0; i < 9; i++) rouleau(k, -.35 + (i % 3) * .35, .6 + Math.floor(i / 3) * .13, -.15 + .05 * (i % 2), .95, PAPIER, ['#ff5a5a', '#5a8aff', '#ffd23a'][i % 3], PI / 2 + .1 * sin(i)); });
  /* la marmite de colle sur son réchaud, l'apprenti qui touille */
  k.dans(.12, 0, 1.05, 0, 1, () => { for (let i = 0; i < 3; i++) barre(k, 'metal', '#3a3a44', [cos(i * 2.1) * .25, 0, sin(i * 2.1) * .25], [cos(i * 2.1) * .2, .3, sin(i * 2.1) * .2], .03, 4); lum(k, 1.6, q => { q.cone('lumineux', '#ff8a2a', .14, .16, 7, 0, .16, 0); q.cone('lumineux', '#ffd85a', .08, .12, 6, 0, .16, 0); }); k.cyl('metal', '#5a5e6a', .26, .22, .32, 14, 0, .3, 0); k.cyl('lisse', '#f4f0e0', .24, .24, .02, 14, 0, .6, 0); });
  const ap = colleur(T, n, { x: -.42, z: 1.3, ry: 1.3 }, { p: 4, ch: 2, haut: '#e86a3a', cc: '#3a3a8a' }); T.anime(t => { ap.d.rotation.set(-1.1 + .15 * sin(t * 3), .4 * sin(t * 3), -.2); ap.g.rotation.set(-.3, 0, .2); });
  const [X, Y, Z] = ou([.12, .65, 1.05]); fumee(G, X, Y, Z, { couleur: '#f4f0e8', taille: .35, monte: 1.4, n: 7 });
  A.push([.12, .5, 1.05, .6, '#ffa040', .5, 1]);
}
