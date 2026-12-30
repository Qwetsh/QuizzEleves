/* LE VAISSEAU-MÈRE au-dessus de la montagne en table : une ville de lumières à l'envers, cent flèches sur le dos, des couronnes de hublots qui tournent, une colonne de lumière qui descend
   jusqu'au sommet plat où trois visiteurs tout minces saluent. Trois petits éclaireurs jouent à se poursuivre, et une dernière lueur rouge court toujours derrière.
   Repère : le pied de la montagne. */
import { PI, TAU, sin, cos, abs, hasard, bx, barre, perle, lum, nappe, faisceaux, acteur, trajet, THREE, allege, COQUE, COQUEF, CYAN, FUCHSIA, AMBRE } from './communs.js';
export const SOMMET = 5.5, HAUTV = 9.9, NOTES = ['#ff5a7a', '#ffb02e', '#8a6bff', '#38d6ff', '#fff06a'];
const PROFIL = [[4.15, -.5], [3.6, .15], [3.0, .8], [2.45, 1.6], [2.18, 2.5], [2.05, 3.6], [1.95, 4.6], [1.86, 5.25], [1.66, 5.46], [0, SOMMET]], C = '#a9707a', C2 = '#8a5668';
/* Montagne en table : grandes orgues verticales qui s'évasent vers le pied */
export function montagne(k) {
  const n = 21, prof = v => { const q = v * (PROFIL.length - 1), i = Math.min(PROFIL.length - 2, Math.floor(q)), f = q - i; return [0, 1].map(j => PROFIL[i][j] + (PROFIL[i + 1][j] - PROFIL[i][j]) * f); };
  k.add('roche', nappe((u, v) => { const a = u * TAU, [r, y] = prof(v), g = abs(sin(a * n / 2 + .35 * sin(a * 3))) ** .55, h = sin(a * 2 + 1) * .16 * (1 - v) + sin(a * 5) * .07, R = r * (.86 + .15 * g + h * (v < .9 ? 1 : .3)); return [cos(a) * R, y + (v > .72 && v < .95 ? .16 * sin(a * 7) * sin(a * 3) : 0), sin(a) * R]; }, allege() ? 90 : 210, 27), C);
  const r = hasard(9); for (let i = 0; i < 26; i++) { const a = r(0, TAU), d = r(3.0, 4.2); k.roc('roche', i % 2 ? C2 : C, r(.22, .6), cos(a) * d, .06, sin(a) * d, i, { sy: .7 }); }
  /* aire d'accueil au sommet */
  lum(k, 1.5, () => { k.tore('lumineux', CYAN, 1.15, .035, 0, SOMMET + .02, 0, { rx: PI / 2, n: 36 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; perle(k, 'lumineux', i % 2 ? AMBRE : CYAN, .07, cos(a) * 1.4, SOMMET + .05, sin(a) * 1.4); } }); k.cyl('lisse', '#7a5a78', 1.12, 1.2, .06, 30, 0, SOMMET - .03, 0);
}
const COUPE = [[0, -2.35], [.5, -2.3], [.95, -2.0], [1.15, -1.6], [2.0, -1.35], [2.3, -1.05], [3.7, -.72], [5.2, -.24], [5.55, -.05], [5.55, .12], [5.2, .28], [4.1, .52], [3.5, .62], [3.4, .95], [2.5, 1.12], [2.4, 1.5], [1.5, 1.7], [1.35, 2.1], [.6, 2.3], [.4, 2.75], [0, 2.85]];
const hublots = (q, n, R, y, l, h, C, d = 0) => { for (let i = 0; i < n; i++) { const a = (i + d) / n * TAU; bx(q, 'lumineux', C[i % C.length], l, h, .05, sin(a) * R, y, cos(a) * R, a); } };
export function vaisseau(k, T, g) {
  const R = T.ici(k), V = T.noeud(R), n = allege() ? .5 : 1;
  const corps = T.piece(V, q => { q.tour('lisse', COQUE, COUPE, 64); q.tour('lisse', COQUEF, [[5.3, -.2], [5.62, -.02], [5.62, .08], [5.3, .24]], 64); for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; q.pousse(0, 0, 0, a); barre(q, 'lisse', i % 2 ? '#7f8ec2' : COQUEF, [0, .58, 3.7], [0, .3, 5.15], .07); barre(q, 'lisse', COQUEF, [0, -.78, 3.7], [0, -.3, 5.1], .09); q.tire(); }
    hublots(q, 72 * n | 0, 5.6, -.05, .2, .13, [AMBRE, '#ffd98a', FUCHSIA, '#ffd98a', CYAN, '#ffd98a']); hublots(q, 40 * n | 0, 4.45, -.62, .16, .1, [CYAN, FUCHSIA, AMBRE]); hublots(q, 26 * n | 0, 2.25, -1.18, .16, .1, [AMBRE, CYAN]); hublots(q, 14, 1.08, -1.86, .16, .14, [FUCHSIA, AMBRE]); lum(q, 1.9, () => q.boule('lumineux', '#fff0c0', .5, 0, -2.2, 0, { n: 16, sy: .6 })); }, { graine: 3, eclat: 1.7 });
  /* la ville du dessus, qui tourne dans l'autre sens : tourelles, flèches, antennes, lumières au bout */
  const ville = T.piece(V, q => { const r = hasard(21); hublots(q, 54 * n | 0, 3.47, .72, .16, .13, ['#ffd98a', AMBRE, CYAN]); hublots(q, 40 * n | 0, 2.47, 1.22, .15, .15, [FUCHSIA, '#ffd98a', '#ffd98a']); hublots(q, 24 * n | 0, 1.45, 1.8, .14, .16, [CYAN, '#ffd98a']);
    for (let i = 0; i < 64; i++) { const a = i * 2.39996, w = Math.sqrt(i / 64), d = .35 + 3.7 * w, y = d > 3.45 ? .56 : d > 2.45 ? .95 : d > 1.42 ? 1.5 : d > .6 ? 2.1 : 2.5, h = (1.5 - .75 * w) * r(.55, 1.15), x = cos(a) * d, z = sin(a) * d, e = r(.05, .11); q.cyl('lisse', i % 3 ? COQUE : '#8794c6', e * .8, e * 1.15, h * .55, 6, x, y, z); q.cone('lisse', i % 2 ? '#a7b2dc' : COQUEF, e * .55, h * .6, 6, x, y + h * .5, z); if (i % 2) perle(q, 'lumineux', NOTES[i % 5], .055, x, y + h * 1.1, z); } }, { graine: 4, eclat: 1.8 });
  /* les feux du ventre et la couronne pendante */
  const lustre = T.piece(V, q => { for (let i = 0; i < 20; i++) { const a = i / 20 * TAU, d = i % 2 ? 3.1 : 1.75, y = d > 2 ? -.9 : -1.42, h = i % 2 ? .5 : .75; q.cone('lisse', COQUEF, .09, h, 6, cos(a) * d, y - h, sin(a) * d, { rx: PI }); perle(q, 'lumineux', NOTES[i % 5], .075, cos(a) * d, y - h, sin(a) * d); } }, { graine: 5, eclat: 2 });
  /* cinq grands phares sur le devant, qui répondent aux cinq notes */
  const P = NOTES.map((c, i) => { const a = (i - 2) * .3; bosseDe(T, V, a); return T.piece(V, q => q.boule('lumineux', c, .34, 0, 0, 0, { n: 14, sz: .5 }), { x: sin(a) * 5.62, y: .02, z: cos(a) * 5.62, ry: a, eclat: 2.4 }); });
  /* colonne de lumière et pinceaux qui balaient */
  const rais = new THREE.Group(); rais.userData.vif = true; rais.add(faisceaux([[[0, -2.1, 0], [0, SOMMET - HAUTV, 0], 1.25, '#ffe6b0', 1.5, .5], [[0, -2.1, 0], [0, SOMMET - HAUTV, 0], .7, '#fff6dc', 1.1, .3], ...[0, 1, 2, 3].map(i => { const a = i * PI / 2 + .6; return [[cos(a) * 3.1, -.9, sin(a) * 3.1], [cos(a) * 6.2, -9.0, sin(a) * 6.2], 1.0, NOTES[i], 1.1, .12]; })])); V.add(rais);
  /* les visiteurs du sommet : minces, pâles, longs bras */
  const M = [[-.45, .5, .84], [.02, .72, 1.08], [.5, .48, .78]].map(([x, z, s], i) => { const c = T.piece(R, q => visiteurPale(q), { x, y: SOMMET + .03, z, ry: (i - 1) * .25, s }), b = [-1, 1].map(v => T.piece(c, q => { barre(q, 'lisse', '#dfe6d6', [0, 0, 0], [v * .1, -.26, .03], .05, 6); barre(q, 'lisse', '#dfe6d6', [v * .1, -.26, .03], [v * .12, -.52, .1], .042, 6); for (let j = -1; j < 2; j++) barre(q, 'lisse', '#dfe6d6', [v * .12, -.52, .1], [v * .12 + j * .035, -.64, .13], .018); }, { x: v * .1, y: .72 })); return [c, b, i]; });
  /* celui qui est monté les accueillir, mains en visière */
  const B = acteur(T, R, { x: .95, y: SOMMET + .03, z: .95, ry: -2.4, s: .8 }, { haut: '#d2553f', bas: '#3a4a7a', ch: 6, p: 0, g: 'bas' }, 'd');
  /* éclaireurs */
  const voie = trajet([[-6.4, 5.4, 3.4], [-2.6, 3.4, 6.0], [2.6, 3.0, 6.6], [6.6, 4.4, 4.6], [7.6, 7.0, .6], [5.0, 6.6, -4.6], [-2.6, 6.4, -4.8], [-6.8, 6.6, -1.0]]), E = [[FUCHSIA, .62, 0], [CYAN, .54, -.045], [AMBRE, .58, -.09], ['#ff3a3a', .2, -.15]].map(([c, s, d], i) => [T.piece(R, q => { if (i < 3) { q.tour('lisse', '#8794c6', [[0, -.2], [.4, -.14], [.95, 0], [.4, .16], [0, .2]], 22); q.dome('lumineux', c, .36, 0, .12, 0, { n: 12, sy: .8 }); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU; perle(q, 'lumineux', j % 3 ? c : '#fff3d0', .1, cos(a) * .86, -.01, sin(a) * .86); } q.boule('lumineux', '#fff3d0', .22, 0, -.14, 0, { n: 9, sy: .5 }); } else q.boule('lumineux', c, .8, 0, 0, 0, { n: 10 }); }, { s, eclat: 1.9 }), d]);
  T.anime(t => {
    V.position.y = HAUTV + .22 * sin(t * .4); V.rotation.set(.05 + .012 * sin(t * .5), 0, .015 * sin(t * .37)); corps.rotation.y = t * .06; ville.rotation.y = -t * .045; lustre.rotation.y = t * .16; rais.rotation.y = .35 * sin(t * .23);
    const u = t % 10; P.forEach((o, i) => { const d = u - 5.2 - i * .62; o.scale.setScalar(d > 0 && d < .6 ? 1.5 - .5 * d : .5); });
    for (const [c, b, i] of M) { c.rotation.z = .05 * sin(t * 1.1 + i * 2); b[0].rotation.z = i === 1 ? -1.9 + .3 * sin(t * 2.2) : -.35 - .15 * sin(t * 1.3 + i); b[1].rotation.z = i === 1 ? 1.9 - .3 * sin(t * 2.2) : .35 + .15 * sin(t * 1.5 + i); } B.d.rotation.set(0, 0, 2.5 + .35 * sin(t * 5));
    E.forEach(([o, d], i) => { voie(t * .034 + d, o); o.position.y += .2 * sin(t * 2.3 + i); o.rotation.set(0, t * 1.2, .22 * sin(t * 1.7 + i)); });
  });
}
const bosseDe = (T, V, a) => T.piece(V, q => { q.cyl('lisse', COQUEF, .4, .48, .22, 16, 0, 0, -.1, { rx: PI / 2 }); }, { x: sin(a) * 5.5, y: .02, z: cos(a) * 5.5, ry: a });
function visiteurPale(q) { const c = '#dfe6d6'; for (const v of [-1, 1]) { barre(q, 'lisse', c, [v * .04, .4, 0], [v * .05, .02, 0], .06, 6); perle(q, 'lisse', c, .045, v * .05, .02, .03, { sz: 1.5, sy: .5 }); } q.tour('lisse', c, [[.06, .36], [.085, .46], [.1, .66], [.05, .76], [.03, .84]], 10); q.boule('lisse', c, .15, 0, .98, 0, { n: 12, sy: 1.15 }); q.boule('lisse', c, .09, 0, .88, .03, { n: 9 }); for (const v of [-1, 1]) q.boule('lisse', '#16182a', .05, v * .062, .96, .115, { n: 8, sy: 1.3, sz: .5, rz: v * .4 }); }
