/* LE CIEL DE LA GALAXIE : les deux soleils de Tatooine qui se couchent à l'ouest, et au-dessus de la forêt d'Endor, l'Étoile de la mort en chantier :
   une lune grise à la grande parabole, dont tout un quartier n'est encore qu'une charpente avec ses lampes de chantier. Repères : ceux de l'île. */
import { THREE, PI, TAU, sin, cos, hasard, bx, barre, perle, lum } from './communs.js';
export const SOLEILS = [[-19.4, 4.4, -12.8, 1.55, '#ffb25a'], [-15.9, 5.7, -13.6, 1.0, '#fff0c0']], ETOILE = [2.4, 10.4, -10.6], RE = 3.1;
export function soleils(k, A) { for (const [x, y, z, r, c] of SOLEILS) { lum(k, 1.9, () => k.boule('lumineux', c, r, x, y, z, { n: 28 })); A.push([x, y, z + .5, r * 3.4, c, .75], [x, y, z + .6, r * 1.7, '#ffffff', .35]); } }
export function etoile(T) {
  const R = RE, g = 1.7, r = hasard(41), D = T.piece(null, q => {
    /* la coque achevée, son sillon d'équateur, ses plaques et ses lumières */
    q.add('lisse', new THREE.SphereGeometry(R, 44, 30, PI + g / 2, TAU - g), '#9aa2ae'); q.boule('lisse', '#3a404c', R * .88, 0, 0, 0, { n: 26 }); q.tore('lisse', '#4f5664', R * 1.0, .07, 0, 0, 0, { rx: PI / 2, arc: TAU - g, rz: -g / 2 - PI / 2, n: 60 });
    for (let i = 0; i < 70; i++) { const a = r(PI + g / 2 + .1, PI + TAU - g / 2 - .1), e = r(-1.3, 1.3), n = [-cos(a) * cos(e), sin(e), sin(a) * cos(e)]; q.pousse(n[0] * R, n[1] * R, n[2] * R, Math.atan2(n[0], n[2]), 1, Math.acos(n[1])); bx(q, 'lisse', i % 3 ? '#b4bac4' : '#7c8492', r(.25, .6), .04, r(.12, .3), 0, -.02, 0); if (i % 4 === 0) lum(q, 2.2, () => perle(q, 'lumineux', '#ffe9b0', .04, .1, .02, .05)); q.tire(); }
    /* la grande parabole, tournée vers nous */
    const n = [sin(-.42) * cos(.55), sin(.55), cos(-.42) * cos(.55)]; q.pousse(n[0] * R * .985, n[1] * R * .985, n[2] * R * .985, Math.atan2(n[0], n[2]), 1, Math.acos(n[1])); q.cyl('lisse', '#6c7482', .86, .86, .06, 28, 0, -.02, 0); q.tore('lisse', '#c2c8d2', .86, .06, 0, .04, 0, { rx: PI / 2, n: 32 }); q.cyl('lisse', '#555c6a', .42, .5, .05, 20, 0, .01, 0); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; barre(q, 'lisse', '#a8afba', [cos(a) * .82, .07, sin(a) * .82], [0, .3, 0], .03); } lum(q, 2.6, () => perle(q, 'lumineux', '#6aff7a', .1, 0, .3, 0)); q.tire();
    /* la charpente du quartier inachevé : méridiens, parallèles, lampes de chantier */
    for (let i = 0; i <= 5; i++) { const a = PI - g / 2 + g * i / 5; q.pousse(0, 0, 0, a + PI / 2); q.tore('lisse', '#a2aab6', R * .99, .075, 0, 0, 0, { arc: PI, rz: -PI / 2, n: 30 }); q.tire(); }
    for (const e of [-1.2, -.85, -.5, -.17, .17, .5, .85, 1.2]) { const rr = R * .99 * cos(e); q.pousse(0, R * .99 * sin(e), 0, PI / 2 + g / 2); q.tore('lisse', '#a2aab6', rr, .06, 0, 0, 0, { rx: PI / 2, arc: g, n: 16 }); q.tire(); }
    lum(q, 2.4, () => { for (let i = 0; i < 26; i++) { const a = PI + r(-g / 2, g / 2), e = r(-1.2, 1.2), d = R * r(.9, .97); perle(q, 'lumineux', i % 3 ? '#ffd27a' : '#9fe0ff', .05, -cos(a) * cos(e) * d, sin(e) * d, sin(a) * cos(e) * d); } });
  }, { x: ETOILE[0], y: ETOILE[1], z: ETOILE[2], ry: -.5, graine: 9, eclat: 1.6 });
  T.anime(t => { D.rotation.y = -.5 + .22 * sin(t * .045); D.position.y = ETOILE[1] + .15 * sin(t * .3); });
}
