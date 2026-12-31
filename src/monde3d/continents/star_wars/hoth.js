/* HOTH, LA PLAINE GELÉE : deux quadripodes impériaux géants avancent dans la neige en crachant des tirs rouges ; le premier titube, un câble enroulé autour des pattes
   par le petit glisseur blanc et orange qui lui tourne autour. Devant, la tranchée des rebelles en parka ; derrière, des soldats des neiges. Repère : x vers l'est. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, soldat, trajet, phase } from './communs.js';
const GR = '#a6acb6', GRF = '#7c828e', GRS = '#5c616c';
/* Le quadripode : on le modèle face à +x ; rend { racine, pattes, corps } */
function quadripode(T, parent, { x, z, ry = 0, s = 1.1 }) {
  const R = T.noeud(parent); R.position.set(x, 0, z); R.rotation.y = ry; R.scale.setScalar(s);
  const corps = T.piece(R, q => {
    q.plaque('lisse', GR, [[-.5, 0], [.5, 0], [.57, .42], [.42, .82], [-.42, .82], [-.57, .42]], 2.2, 0, 2.05, 0, { ry: PI / 2 }); for (const v of [-1, 1]) { bx(q, 'lisse', GRF, 1.9, .3, .03, 0, 2.2, v * .54, 0, v * .08); for (let i = 0; i < 5; i++) bx(q, 'lisse', GRS, .03, .3, .03, -.8 + i * .4, 2.2, v * .56); }
    bx(q, 'lisse', GRF, 1.6, .06, .7, -.1, 2.87, 0); for (let i = 0; i < 5; i++) q.cyl('lisse', i % 2 ? GRF : GR, .2, .2, .1, 12, 1.12 + i * .1, 2.35, 0, { rz: PI / 2 });
    q.plaque('lisse', GR, [[0, 0], [.72, .08], [.84, .3], [.72, .54], [.12, .6], [-.04, .34]], .54, 1.55, 2.12, 0); bx(q, 'lisse', '#1c1e24', .04, .06, .3, 2.37, 2.4, 0); for (const v of [-1, 1]) { barre(q, 'lisse', GRS, [2.25, 2.2, v * .12], [2.62, 2.18, v * .12], .05, 6); barre(q, 'lisse', GRS, [2.0, 2.5, v * .3], [2.3, 2.5, v * .3], .035, 6); }
    lum(q, 1.6, () => perle(q, 'lumineux', '#ff5a3a', .025, 2.38, 2.48, 0)); }, {});
  const pattes = [[-.75, -.5], [-.75, .5], [.75, -.5], [.75, .5]].map(([a, b]) => T.piece(R, q => { q.cyl('lisse', GRF, .17, .17, .16, 12, 0, -.08, 0, { rx: PI / 2 }); bx(q, 'lisse', GR, .22, .9, .18, 0, -.98, 0); q.cyl('lisse', GRF, .13, .13, .22, 10, 0, -1.11, 0, { rx: PI / 2 }); bx(q, 'lisse', GR, .17, .78, .16, .03, -1.82, 0); q.cyl('lisse', GRS, .11, .11, .2, 8, .03, -1.9, 0, { rx: PI / 2 }); q.cyl('lisse', GRF, .2, .27, .14, 12, .03, -2.06, 0); }, { x: a, y: 2.06, z: b }));
  return { R, pattes, corps };
}
/* Le glisseur des neiges, nez vers +z */
function glisseur(q) { q.plaque('lisse', '#e9eaee', [[-.36, -.5], [.36, -.5], [.3, .12], [.1, .55], [-.1, .55], [-.3, .12]], .16, 0, 0, 0, { rx: -PI / 2 }); for (const v of [-1, 1]) { q.cyl('lisse', '#d6d8de', .1, .1, .5, 10, v * .32, -.25, -.28, { rx: PI / 2 }); lum(q, 2, () => q.cyl('lumineux', '#ff9a5a', .07, .07, .02, 8, v * .32, -.01, -.54, { rx: PI / 2 })); bx(q, 'lisse', '#e07a2a', .1, .03, .5, v * .2, .08, .0); } bx(q, 'lisse', '#2a3040', .2, .1, .24, 0, .08, .1); barre(q, 'lisse', '#4a4a52', [0, .05, -.45], [0, .05, -.68], .03); }
export function hoth(k, T) {
  const o = T.ici(k), A = quadripode(T, o, { x: -2.2, z: .7 }), B = quadripode(T, o, { x: 2.8, z: -2.0, ry: -.08 });
  /* le câble enroulé autour des pattes du premier */
  const cable = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU * 3.2; cable.push([cos(a) * 1.25, .55 + i / 64 * .7 + .08 * sin(a * 2), sin(a) * .92]); } T.piece(A.R, q => q.tube('lisse', '#3a3c44', cable, .022, 120, 5), {});
  const g1 = T.piece(o, glisseur, {}), g2 = T.piece(o, glisseur, {}), v1 = trajet(Array.from({ length: 8 }, (_, i) => { const a = i / 8 * TAU; return [-2.2 + cos(a) * 2.1, 1.1 + .12 * sin(a * 2), .7 + sin(a) * 1.6]; })), v2 = trajet([[-4.2, 3.6, -1.2], [-.4, 4.4, -3.6], [4.6, 4.2, -3.4], [5.8, 3.4, .4], [1.4, 2.6, 2.0], [-3.4, 3.2, 1.6]]);
  /* les tirs rouges des quadripodes, et les soldats */
  const tirs = [A, B].flatMap(({ R }) => [0, .5].map(d => ({ d, p: T.piece(R, q => lum(q, 2.6, () => barre(q, 'lumineux', '#ff3a2a', [0, 0, 0], [.5, 0, 0], .05, 6)), { x: 2.7, y: 2.2 }) })));
  for (const [x, z, ry] of [[4.6, -.9, -1.2], [4.0, .1, -1.5], [1.2, -.2, -1.3]]) acteur(T, o, { x, z, ry }, soldat({ casque: '#e3e8ee', haut: '#e3e8ee', bas: '#d8dde4', fusil: true, d: 'devant', g: 'devant', encore: q => bx(q, 'lisse', '#9aa0a8', .2, .26, .1, 0, .45, -.16) }));
  /* la tranchée des rebelles : un muret de neige, quatre parkas, une tourelle */
  k.dans(-.6, 0, 3.3, 0, 1, () => { for (let i = 0; i < 7; i++) k.boule('neige', '#eef4fb', .32, -3.0 + i * .78, .05, 0, { sx: 1.5, sy: .55, n: 10 }); k.cyl('metal', '#7a7e86', .1, .12, .4, 8, -1.4, 0, .45); k.pousse(-1.4, .45, .45, -PI / 2, 1, -.3); k.cyl('metal', '#9aa0a8', .22, .22, .12, 12, 0, 0, 0, { rx: PI / 2 }); barre(k, 'metal', '#5a5e66', [-.06, 0, .1], [-.06, 0, .6], .04); barre(k, 'metal', '#5a5e66', [.06, 0, .1], [.06, 0, .6], .04); k.tire(); });
  for (const [x, i] of [[-3.8, 0], [-2.8, 1], [-.6, 2], [.4, 3]]) acteur(T, o, { x, z: 3.75, ry: PI + (i - 1.5) * .15 }, { haut: '#d9cfbc', bas: '#cfc4ae', pieds: '#5a4a3a', p: i, coupe: 'aucun', coiffe: null, g: 'devant', d: 'devant', plus: (q, a) => { q.dome('lisse', '#e6e2d8', .145, 0, a.T + .01, 0, { n: 12 }); bx(q, 'lisse', '#2a2a2e', .2, .04, .03, 0, a.T + .045, .13); bx(q, 'lisse', '#3a3a3e', .05, .06, .34, .1, .55, .16); } });
  T.anime(t => {
    const w = t * 2.1; B.pattes.forEach((p, i) => p.rotation.z = .2 * sin(w + (i === 0 || i === 3 ? 0 : PI))); B.corps.position.y = .04 * Math.abs(sin(w));
    A.R.rotation.x = .07 * sin(t * 1.3); A.R.rotation.z = -.04 + .03 * sin(t * 2.6); A.pattes.forEach((p, i) => p.rotation.z = .05 * sin(t * 2.6 + i)); A.corps.rotation.y = .05 * sin(t * .9);
    v1(phase(t, 4.2), g1); g1.rotation.z = -.55; v2(phase(t, 9), g2); g2.rotation.z = .4 * sin(t * .7);
    for (const { d, p } of tirs) { const u = phase(t, 1.4, d); p.position.x = 2.7 + u * 7; p.scale.setScalar(u < .9 ? 1 : .001); }
  });
}
