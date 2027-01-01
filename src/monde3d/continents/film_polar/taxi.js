/* TAXI DRIVER : le taxi jaune à damier garé le long du trottoir, une plaque d'égout qui fume, et sur le trottoir le chauffeur à crête iroquoise et veste militaire, planté devant un grand miroir sur pied.
   « C'est à moi que tu parles ? » : il pointe le doigt sur son reflet… qui le pointe toujours un peu avant lui. Repère : le trottoir, face à +z ; rend la position de la plaque d'égout. */
import { PI, sin, bx, barre, perle, lum, auto, acteur, TAXI } from './communs.js';
const VESTE = '#5d6a3a', IRO = '#4a2a1c';
const travis = { haut: VESTE, veste: '#4b5730', bas: '#3a4a6a', pieds: '#2a1e18', p: 0, coupe: 'aucun', plus: (q, { T }) => { for (let i = 0; i < 7; i++) perle(q, 'lisse', IRO, .055, 0, T + .12 - .012 * Math.abs(i - 3), .1 - i * .036, { sx: .6, sy: 1.25 }); for (const v of [-1, 1]) { bx(q, 'lisse', '#3d4826', .07, .07, .03, v * .07, .62, .105); perle(q, 'lisse', '#c9b45a', .012, v * .07, .66, .12); } bx(q, 'lisse', '#3d4826', .3, .03, .2, 0, .42, 0, 0, 0, 0); } };
export function taxi(k, T) {
  k.dans(-.8, 0, -.5, 0, 1, () => auto(k, TAXI, { taxi: true }));
  /* bordure du trottoir, borne d'incendie, poubelle, plaque d'égout */
  bx(k, 'pierre', '#8d8ea8', 3.6, .08, .12, -.3, 0, .1); k.dans(-2.2, 0, .6, 0, 1, () => { k.cyl('lisse', '#d8312a', .08, .1, .36, 10, 0, 0, 0); k.dome('lisse', '#d8312a', .085, 0, .36, 0, { n: 10 }); for (const v of [-1, 1]) k.cyl('lisse', '#d8312a', .035, .035, .1, 8, v * .1, .25, 0, { rz: PI / 2 }); perle(k, 'lisse', '#e8c04a', .03, 0, .46, 0); });
  k.dans(-1.55, 0, .75, 0, 1, () => { k.cyl('metal', '#8a8c9a', .15, .13, .42, 12, 0, 0, 0); k.cyl('metal', '#6a6c7a', .17, .17, .04, 12, 0, .42, 0); for (let i = 0; i < 4; i++) perle(k, 'lisse', ['#e8e0c8', '#c9d0a0', '#a0a8b8', '#e0b080'][i], .06, -.06 + i * .04, .48, .03 * sin(i * 2)); });
  k.cyl('metal', '#4a4c58', .3, .3, .02, 16, .8, .005, -1.35); for (let i = 0; i < 4; i++) bx(k, 'metal', '#2a2c36', .5, .025, .03, .8, .02, -1.35 - .18 + i * .12);
  /* le miroir sur pied et la crête iroquoise, devant et derrière la glace */
  k.dans(1.7, 0, .5, 0, 1, () => { for (const v of [-1, 1]) { barre(k, 'bois', '#5a3a28', [v * .38, 0, .25], [v * .38, 1.0, 0], .05); barre(k, 'bois', '#5a3a28', [v * .38, 0, -.25], [v * .38, 1.0, 0], .05); } k.tube('dore', '#c99a4a', Array.from({ length: 24 }, (_, i) => [Math.cos(i / 24 * 6.2832) * .4, .9 + Math.sin(i / 24 * 6.2832) * .64, 0]), .04, 32, 6, true); k.cyl('verre', '#cfe0ff', .39, .39, .01, 24, 0, .895, 0, { rx: PI / 2, sz: 1.6 }); });
  const R = T.ici(k), lui = acteur(T, R, { x: 1.7, z: 1.15, ry: PI }, travis, 'd'), reflet = acteur(T, R, { x: 1.7, z: -.25, ry: 0, s: .98 }, { ...travis, haut: '#4f5a35', veste: '#424c2b' }, 'g');
  T.anime(t => { const u = (t % 5) / 5, f = u < .5 ? Math.min(1, u * 8) : Math.max(0, 1 - (u - .5) * 8), g = Math.min(1, Math.max(0, (u + .06 < .5 ? (u + .06) * 8 : 1 - (u + .06 - .5) * 8))); lui.d.rotation.set(-1.45 * f - .1, 0, -.1 * f); reflet.g.rotation.set(-1.45 * g - .1, 0, .1 * g); lui.corps.rotation.z = .05 * f * sin(t * 9); reflet.corps.rotation.z = -.05 * g * sin(t * 9); });
  return [.8, .05, -1.35];
}
