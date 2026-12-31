/* ARRÊTE-MOI SI TU PEUX : sur le tarmac, devant un petit avion de ligne blanc à liseré bleu, le faux pilote traverse l'aéroport, casquette à galon d'or et sourire aux lèvres,
   escorté en V par six hôtesses en tailleur bleu ciel et petit chapeau rond, valise à la main ; la parade repasse sans fin, et personne ne se doute de rien. Repère : le milieu du tarmac, face à +z. */
import { PI, sin, cos, bx, barre, perle, lum, marcheur, acteur, CHEMISE, phase } from './communs.js';
const BLEU = '#1f3f8a', CIEL = '#86c4ee', MARINE = '#1c2440', OR = '#e8b84a';
const valise = (q, x, y, z, c) => { bx(q, 'lisse', c, .07, .2, .26, x, y, z); barre(q, 'lisse', '#2a2a32', [x, y + .2, z - .05], [x, y + .25, z + .05], .025); };
function avion(k) {
  k.cyl('lisse', '#f4f6fb', .24, .24, 2.2, 16, 0, .38 - 1.1, 0, { rz: -PI / 2 }); k.boule('lisse', '#f4f6fb', .24, 1.1, .38, 0, { n: 14, sx: 1.6 }); k.cone('lisse', '#f4f6fb', .24, .7, 16, -1.45, .38 - .35, 0, { rz: PI / 2 }); bx(k, 'lisse', BLEU, 2.5, .05, .49, -.05, .36, 0);
  for (let i = 0; i < 9; i++) for (const v of [-1, 1]) lum(k, 1.3, q => bx(q, 'lumineux', '#ffe6a8', .07, .07, .02, -.85 + i * .22, .46, v * .235)); bx(k, 'lisse', '#2a2f48', .14, .08, .3, 1.38, .48, 0, 0, 0, -.6);
  k.plaque('lisse', '#e6eaf4', [[.35, -.06], [-.25, -.06], [-.55, -.9], [-.38, -.9]], .05, 0, .26, 0, { rx: PI / 2 }); k.plaque('lisse', '#e6eaf4', [[.35, .06], [-.25, .06], [-.55, .9], [-.38, .9]], .05, 0, .26, 0, { rx: PI / 2 });
  k.plaque('lisse', BLEU, [[-1.25, 0], [-1.7, 0], [-1.85, .52], [-1.68, .52]], .05, 0, .5, -.025); k.plaque('lisse', '#e6eaf4', [[-1.4, -.03], [-1.75, -.03], [-1.85, -.4], [-1.72, -.4]], .04, 0, .5, 0, { rx: PI / 2 }); k.plaque('lisse', '#e6eaf4', [[-1.4, .03], [-1.75, .03], [-1.85, .4], [-1.72, .4]], .04, 0, .5, 0, { rx: PI / 2 });
  for (const v of [-1, 1]) { k.cyl('metal', '#c8ccd8', .08, .07, .3, 10, -.05, .2 - .15, v * .5, { rz: -PI / 2 }); barre(k, 'metal', '#3a3a46', [-.1, .2, v * .3], [-.1, .06, v * .3], .03); k.cyl('lisse', '#16151c', .06, .06, .05, 10, -.1, .06 - .025, v * .3, { rx: PI / 2 }); }
  barre(k, 'metal', '#3a3a46', [.85, .2, 0], [.85, .06, 0], .03); k.cyl('lisse', '#16151c', .05, .05, .04, 10, .85, .05 - .02, 0, { rx: PI / 2 });
}
export function aeroport(k, T) {
  bx(k, 'lisse', '#585c76', 4.8, .03, 1.5, .2, 0, -.75); for (let i = 0; i < 8; i++) bx(k, 'lisse', '#f4f1e6', .3, .035, .05, -1.9 + i * .58, 0, -.75); bx(k, 'lisse', '#c8ccd8', 4.8, .03, .7, .2, 0, .55);
  k.dans(.5, 0, -.8, 0, .95, () => avion(k));
  const R = T.ici(k), F = marcheur(T, R, {}, { haut: CHEMISE, veste: MARINE, bas: MARINE, pieds: '#121118', p: 0, ch: 3, main: (q, v, [x, y, z]) => { if (v > 0) valise(q, x + .03, y - .2, z - .05, '#5a3a28'); },
    plus: (q, { T: t }) => { bx(q, 'lisse', '#121118', .03, .22, .02, 0, .47, .112); for (const v of [-1, 1]) for (let i = 0; i < 3; i++) bx(q, 'lisse', OR, .035, .012, .02, v * .1, .32 + i * .03, .1); q.cyl('lisse', MARINE, .14, .128, .08, 14, 0, t + .1, -.005); q.cyl('lisse', MARINE, .15, .15, .02, 14, 0, t + .18, -.01, { sz: 1.06 }); bx(q, 'lisse', OR, .25, .025, .03, 0, t + .115, .12); bx(q, 'lisse', '#0d0c12', .22, .02, .1, 0, t + .085, .15, 0, .25); perle(q, 'lisse', OR, .03, 0, t + .155, .135, { sz: .4 }); } });
  const H = [[-.6, -.55], [-.6, .55], [-1.2, -.85], [-1.2, .85], [-1.8, -1.1], [-1.8, 1.1]].map(([dx, dz], i) => [acteur(T, R, {}, { haut: CIEL, bas: CIEL, robe: true, p: [2, 4, 0, 5, 1, 3][i], ch: [1, 4, 3, 0, 6, 2][i], coupe: i % 3 ? 'chignon' : 'court', pieds: '#2a3a6a', d: 'bas', plus: (q, { T: t }) => { q.cyl('lisse', CIEL, .085, .09, .07, 12, 0, t + .1, -.02); bx(q, 'lisse', '#ffffff', .04, .04, .02, -.06, .62, .105); valise(q, .2, .1, .06, ['#c8243a', '#2a2a32', '#e8c070'][i % 3]); } }, ''), dx, dz]);
  const taille = x => Math.max(.001, Math.min(1, (x + 2.2) * 3, (2.9 - x) * 3));
  T.anime(t => { const x = -2.2 + phase(t, 13, .45) * 7.1; F.corps.position.set(x, 0, .55); F.corps.rotation.y = PI / 2; F.corps.scale.setScalar(taille(x)); F.marche(t * 5.2, .5); F.g.rotation.z = -.15;
    for (const [a, dx, dz] of H) { a.corps.position.set(x + dx, .02 * Math.abs(sin(t * 5.2 + dz * 3)), .55 + dz * .5); a.corps.rotation.y = PI / 2 + .08 * sin(t * 5.2 + dz); a.corps.scale.setScalar(taille(x + dx)); } });
}
