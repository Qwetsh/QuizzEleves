/* LA FÊTE FORAINE DE FIN D'ANNÉE : une grande roue à ampoules tourne au-dessus d'un stand rayé ; devant, la bande danse en ligne, les garçons en blouson de cuir noir, les filles en blouson rose, et au milieu le couple vedette, elle frisée en cuir noir des pieds à la tête.
   Au-dessus de l'île, comme à la toute fin du film, le cabriolet rouge s'est envolé et fait des tours dans le ciel, le couple à bord. Repères : le milieu de la fête ; l'île pour le cabriolet. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, acteur, cabriolet, equipier, notes, coeurs } from './communs.js';
const CUIR = '#17151c', ROSEP = '#ff8ac4';
export function fete(k, T) {
  const n = T.ici(k), C = [-.9, 2.0, -.7], RR = 1.5;
  for (const v of [-1, 1]) for (const s of [-1, 1]) barre(k, 'metal', '#e8e4f0', [C[0] + s * .95, 0, C[2] + v * .42], [C[0], C[1], C[2] + v * .3], .07, 6); barre(k, 'metal', '#c8c4d0', [C[0], C[1], C[2] - .36], [C[0], C[1], C[2] + .36], .09, 8);
  const roue = T.piece(n, q => { for (const v of [-1, 1]) { q.tore('lisse', '#ff6ab0', RR, .045, 0, 0, v * .26, { n: 48 }); q.tore('lisse', '#ffffff', RR * .55, .03, 0, 0, v * .26, { n: 32 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; barre(q, 'lisse', '#f4f0fa', [0, 0, v * .26], [cos(a) * RR, sin(a) * RR, v * .26], .035); perle(q, 'lumineux', i % 2 ? '#ffe9a0' : '#ff8ad0', .055, cos(a + .26) * RR, sin(a + .26) * RR, v * .3); } } }, { x: C[0], y: C[1], z: C[2] });
  const N = 8, G = Array.from({ length: N }, (_, i) => T.piece(n, q => { const c = ['#ff4f6a', '#2fb8e0', '#ffcf2a', '#5fd07a'][i % 4]; barre(q, 'metal', '#d8d4e0', [0, 0, -.22], [0, 0, .22], .03); barre(q, 'metal', '#d8d4e0', [0, 0, 0], [0, -.2, 0], .025); q.boite('lisse', c, .34, .22, .3, 0, -.42, 0); q.cyl('lisse', c, .22, .2, .05, 10, 0, -.2, 0); }));
  T.anime(t => { const r = t * .32; roue.rotation.z = r; G.forEach((g, i) => { const a = r + i / N * TAU; g.position.set(C[0] + cos(a) * RR, C[1] + sin(a) * RR, C[2]); g.rotation.z = .08 * sin(t * 2 + i); }); });
  k.dans(1.25, 0, -.6, -.3, 1, () => { k.boite('bois', '#fff0f4', 1.0, .9, .7, 0, 0, 0); for (let i = 0; i < 5; i++) bx(k, 'tissu', i % 2 ? '#ff4f6a' : '#ffffff', .2, .06, .5, -.4 + i * .2, .9, .55, 0, .5); k.cone('tissu', '#ff4f6a', .75, .45, 4, 0, 1.25, 0, { ry: PI / 4 }); bx(k, 'lisse', '#ffcf2a', .9, .1, .3, 0, .55, .45); });
  /* la bande en ligne ; le couple vedette au milieu */
  const B = [[-1.7, '#f6f4ee', CUIR, '#3a4a7a', 0, 0], [-1.05, ROSEP, ROSEP, '#15131a', 2, 1], [-.35, CUIR, CUIR, CUIR, 2, 2], [.35, CUIR, CUIR, '#2a3a5a', 0, 0], [1.05, ROSEP, ROSEP, '#ff6ab0', 2, 0], [1.7, '#f6f4ee', CUIR, '#3a4a7a', 4, 3]].map(([x, h, v, b, p, ch], i) => [acteur(T, n, { x, z: 1.0 + .12 * abs(x), s: i === 2 || i === 3 ? 1.15 : 1.0 }, { haut: h, veste: v, bas: b, robe: i === 1 || i === 4, p, ch: i === 2 ? 2 : ch, coupe: i === 2 ? 'boucles' : i === 1 || i === 4 ? 'long' : 'court', pieds: i === 2 ? '#d8202a' : '#15131a' }, 'gd'), i]);
  T.anime(t => B.forEach(([a, i]) => { const w = t * 3.6 + (i % 2) * PI, s = sin(w); a.corps.rotation.y = .35 * s; a.corps.position.y = .04 * abs(cos(w)); a.g.rotation.set(-1.3 - .5 * s, 0, -.25); a.d.rotation.set(-1.3 + .5 * s, 0, .25); }));
  notes(T, n, [[-.9, 3.8, -.6], [0, 1.8, 1.2], [1.2, 2.0, 1.0], [-1.4, 1.6, 1.2]], { c: ['#ff8ac4', '#ffffff', '#ffcf2a'] });
}
/* Le cabriolet rouge qui vole en rond au-dessus de l'île, le couple à bord, l'écharpe au vent */
export function envol(T) {
  const v = T.piece(null, q => { cabriolet(q, '#d8202a'); equipier(q, -.18, .2, -.1, 0, { assis: true, s: .85, haut: CUIR, bas: CUIR, p: 0, ch: 3, d: 'leve' }); equipier(q, .18, .2, -.1, 0, { assis: true, s: .85, haut: CUIR, bas: CUIR, p: 2, ch: 2, coupe: 'boucles', g: 'leve' }); });
  coeurs(T, v, [[0, 1.0, -.6], [.2, 1.2, -.9], [-.2, 1.1, -1.2]], { haut: 1.4, duree: 3, s: 1.2 });
  T.anime(t => { const a = t * .16, x = 10.5 * cos(a), z = -2.0 + 6.0 * sin(a); v.position.set(x, 7.6 + .45 * sin(t * .9), z); v.rotation.set(.05 * sin(t * 1.3), Math.atan2(-10.5 * sin(a), 6.0 * cos(a)), -.22); v.scale.setScalar(1.35); });
}
