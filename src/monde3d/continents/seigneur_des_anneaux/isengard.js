/* ISENGARD NOYÉE : la tour noire luisante aux quatre cornes au milieu de son anneau de pierre crevé ; l'eau du barrage rompu a tout inondé. Au sommet, le magicien blanc agite les bras, furieux.
   Les arbres qui marchent enjambent les décombres et cognent le rempart ; le plus vieux porte sur ses épaules deux petits hobbits qui applaudissent. Repère : pied de la tour. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, acteur, HEROS, unHobbit, lum } from './communs.js';
import { feuillage } from '../../socle/index.js';
const NO = '#17151b', NO2 = '#2a2830';
export function orthanc(k) {
  /* quatre piliers à arêtes vives serrés en faisceau, noir luisant, qui s'écartent en quatre cornes au sommet */
  const P = [[.34, -.6], [.33, .8], [.29, 2.0], [.25, 3.05], [.3, 3.25], [.18, 3.38]]; for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4; k.pousse(cos(a) * .17, 0, sin(a) * .17, -a); k.tour('metal', i % 2 ? NO : NO2, P, 5, 0, 0, 0, { sx: .8 }); k.tire(); }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + PI / 4, x = cos(a), z = sin(a); k.tube('metal', NO, [[x * .2, 3.2, z * .2], [x * .36, 3.5, z * .36], [x * .42, 3.85, z * .42], [x * .34, 4.15, z * .34]], .09, 10, 5); k.cone('metal', NO2, .06, .26, 5, x * .34, 4.1, z * .34); }
  k.cyl('metal', NO2, .32, .32, .05, 10, 0, 3.33, 0); for (let i = 0; i < 5; i++) { const y = .6 + i * .5; lum(k, 1.4, q => perle(q, 'lumineux', '#ff8a3a', .035, 0, y, .4 - y * .035)); }
  k.cyl('pierre', NO, .9, 1.05, .7, 12, 0, -.6, 0); for (let i = 0; i < 4; i++) bx(k, 'pierre', NO2, .5, .14, .35, cos(i * PI / 2) * 1.0, 0, sin(i * PI / 2) * 1.0, i * PI / 2);
}
/* L'anneau de pierre, crevé côté avant ; r = rayon */
export function rempart(k, r = 2.0) { for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, brise = sin(a) > .55; if (brise && i % 3) continue; const h = brise ? .2 : .55 + .15 * sin(i * 1.9); k.boite('pierre', i % 2 ? '#5e5a54' : '#6a665e', .5, h, .32, cos(a) * r, -.1, sin(a) * r * .86, -a + PI / 2); } for (let i = 0; i < 9; i++) { const a = PI * .25 + i * .18; k.roc('pierre', '#6a665e', .18, cos(a) * r * (1 + .1 * sin(i)), .02, sin(a) * r * .86, i); } }
/* Un arbre qui marche : tronc à jambes-racines, bras-branches, visage d'écorce ; pièce de troupe animée */
const ent = (q, c = '#6a4a32', f = '#4f8a2a', s = 1) => { q.dans(0, 0, 0, 0, s, () => { for (const v of [-1, 1]) barre(q, 'bois', c, [v * .18, 1.0, 0], [v * .3, 0, .1], .16, 6, .1); barre(q, 'bois', c, [0, .9, 0], [0, 2.3, -.05], .3, 8, .22); q.boule('bois', c, .26, 0, 2.35, .02, { n: 10, sy: 1.3 }); for (const v of [-1, 1]) { perle(q, 'lisse', '#f2e8a0', .05, v * .1, 2.45, .24); bx(q, 'bois', '#4a3020', .13, .04, .06, v * .1, 2.52, .22, 0, 0, v * .3); } q.cone('bois', c, .08, .2, 5, 0, 2.3, .26, { rx: 1.4 }); for (let i = 0; i < 6; i++) barre(q, 'bois', '#7a6a4a', [-.12 + i * .05, 2.15, .2], [-.15 + i * .06, 1.85, .22], .02, 3); feuillage(q, f, .55, 0, 2.85, -.1, 1); feuillage(q, f, .4, .3, 2.6, -.2, 3); feuillage(q, f, .4, -.3, 2.65, -.15, 2); }); };
const brasEnt = (q, v, c = '#6a4a32', f = '#4f8a2a') => { barre(q, 'bois', c, [0, 0, 0], [v * .35, -.6, .25], .1, 6, .07); for (let i = 0; i < 3; i++) barre(q, 'bois', c, [v * .35, -.6, .25], [v * (.35 + .12 * (i - 1)), -.85, .4], .03, 4); feuillage(q, f, .2, v * .3, -.4, .15, v + 2, { leger: true }); };
export function ents(T, R) {
  const E = [[-1.6, 1.25, .5, 1.05, '#6a4a32', '#4f8a2a', true], [1.75, .9, -.6, .95, '#7a5a3a', '#5f9a32'], [.3, -1.9, PI, .9, '#5a4030', '#3f7a2a']].map(([x, z, ry, s, c, f, porteur]) => {
    const o = T.piece(R, q => ent(q, c, f), { x, z, ry, s }), B = [-1, 1].map(v => T.piece(o, q => brasEnt(q, v, c, f), { x: v * .3, y: 2.0 })), H = porteur ? ['merry', 'pippin'].map((n, i) => acteur(T, o, { x: (i ? .22 : -.22), y: 1.9, z: -.05, s: .62 }, { ...unHobbit(n), assis: true }, 'gd')) : []; return { o, B, H, x, z, ry, s }; });
  T.anime(t => E.forEach((e, i) => { const w = t * 1.6 + i * 2; e.o.rotation.set(.05 * sin(w), e.ry + .15 * sin(w * .5), .06 * sin(w)); e.o.position.y = .04 * abs(sin(w)); e.B[0].rotation.x = -.5 + .9 * Math.max(0, sin(w)); e.B[1].rotation.x = -.5 + .9 * Math.max(0, -sin(w)); for (const [j, h] of e.H.entries()) { h.g.rotation.set(-2.2 + .4 * sin(t * 8 + j), 0, -.4); h.d.rotation.set(-2.2 - .4 * sin(t * 8 + j), 0, .4); } }));
  /* le magicien blanc en colère sur le toit */
  const S = acteur(T, R, { y: 3.36, z: .05, ry: .25, s: HEROS.saroumane[0] * .8 }, HEROS.saroumane[1], 'gd'); T.anime(t => { S.g.rotation.set(-2.4 + .6 * sin(t * 3), 0, -.3); S.d.rotation.set(-1.5 + .5 * sin(t * 3 + 1.5), 0, .3); S.corps.rotation.y = .25 + .3 * sin(t * .8); });
}
