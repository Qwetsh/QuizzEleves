/* LE BASSIN D'ARCHIMÈDE (le bois flotte à demi, la glace aux neuf dixièmes sous l'eau, le fer reste au fond) et LA CUVE À ONDES (deux sources, interférences). */
import { L } from './plan.js';
import { THREE, C, Kit, bloc, planRond, tige, habitant, poser, PI, sin, cos } from './communs.js';
const LX = 3.3, LZ = 1.55, Y0 = .5, NIV = 1.72, HV = 1.98; // cuve de verre ; niveau de l'eau
export function archimede(k, H, W) {
  const [x, z, a] = L.archimede; k.pousse(x, H(x, z) + .05, z, a); k.varie = .025; bloc(k, 'brique', C.brique, planRond(LX + .5, LZ + .5, .2), .6, 0, -.2, 0); bloc(k, 'pierre', C.pierre, planRond(LX + .62, LZ + .62, .24), .1, 0, .38, 0); k.boite('lisse', '#2f8fd0', LX, .04, LZ, 0, .47, 0); k.boite('lisse', '#3f9edb', LX - .06, NIV - Y0 - .03, .02, 0, Y0, -LZ / 2 + .04);
  k.boite('verre', '#0d6fc4', LX - .04, NIV - Y0, LZ - .04, 0, Y0, 0); W.plan(k, LX - .04, LZ - .04, 0, NIV, 0, 0); for (const s of [-1, 1]) { k.boite('verre', C.verre, LX, HV - NIV, .03, 0, NIV, s * LZ / 2); k.boite('verre', C.verre, .03, HV - NIV, LZ, s * LX / 2, NIV, 0); for (const t of [-1, 1]) k.boite('metal', C.laiton, .1, HV - Y0 + .06, .1, s * LX / 2, Y0 - .03, t * LZ / 2); k.boite('metal', C.laiton, LX, .07, .08, 0, HV - .03, s * LZ / 2); k.boite('metal', C.laiton, .08, .07, LZ, s * LX / 2, HV - .03, 0); }
  /* le fer au fond : boule, cube, clé */
  k.boule('lisse', '#23262f', .24, .72, Y0 + .25, .3, { n: 20 }); k.boite('lisse', '#2c303c', .32, .32, .32, 1.2, Y0 + .01, .05, .4); k.boite('lisse', '#353a48', .55, .07, .13, -.3, Y0 + .01, .42, .3); k.tore('lisse', '#353a48', .11, .04, .02, Y0 + .05, .33, { rx: PI / 2, n: 16 });
  /* règle de niveau contre la vitre, échelle et plateforme de bois */
  k.boite('lisse', C.blanc, .13, HV - Y0, .02, -LX / 2 + .2, Y0, LZ / 2 + .02); for (let i = 0; i < 13; i++) k.boite('lisse', i % 4 ? C.noir : C.rouge, i % 4 ? .05 : .1, .014, .01, -LX / 2 + (i % 4 ? .165 : .19), Y0 + .06 + i * .11, LZ / 2 + .034);
  k.pousse(0, 0, -LZ / 2 - .62); k.boite('planches', C.bois, 2.7, .08, .72, 0, .98, 0); for (const s of [-1.25, 0, 1.25]) for (const t of [-.3, .3]) k.boite('bois', C.boisF, .1, 1.05, .1, s, -.05, t); for (let i = 0; i < 4; i++) k.boite('planches', C.bois, .26, .06, .62, 1.5 + i * .22, .78 - i * .21, 0); habitant(k, -.7, 1.06, .02, .2, { p: 1, ch: 1, coif: 'couettes', haut: C.jaune, bas: '#4b5d8a', bras: 'devant', s: .9 }); habitant(k, .45, 1.06, .0, -.2, { p: 3, ch: 0, haut: C.rouge, bas: C.acierF, bras: 'parle' }); k.tire(); k.tire();
}
/* Ce qui flotte se balance ensemble, sans quitter sa ligne de flottaison */
export function flotteurs(ile) {
  const [x, z, a] = L.archimede, y = ile.hauteur(x, z) + .05 + NIV, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = a; ile.groupe.add(g);
  const f = [k => { k.boite('bois', '#d99a55', 1.0, .3, .36, 0, -.165, 0); for (const s of [-1, 1]) { k.boite('lisse', '#f0c88c', .012, .24, .3, s * .502, -.135, 0); for (const r of [.05, .1]) k.tore('lisse', '#b5703c', r, .008, s * .51, -.015, 0, { ry: PI / 2, n: 14 }); } }, k => { k.boite('cristal', '#dff6ff', .44, .44, .44, 0, -.396, 0); }].map((q, i) => { const k = new Kit(20 + i); k.varie = .01; q(k); const o = k.groupe(); o.position.set([-.72, .32][i], 0, [-.12, -.3][i]); g.add(o); return o; }); // bois : 0,55 sous l'eau ; glace : 0,9
  return t => f.forEach((o, i) => { o.position.y = .014 * sin(t * 1.1 + i * 2); o.rotation.set(.03 * sin(t * .8 + i), .12 * sin(t * .23 + i * 3) + i * .4, .025 * sin(t * .95 + i * 1.7)); });
}
/* ---------- Cuve à ondes ---------- */
const CL = 2.7, CP = 1.75, YC = .82;
export function ondes(k, H, W) {
  const [x, z] = L.ondes; k.pousse(x, H(x, z) + .05, z); k.varie = .02; for (const s of [-1, 1]) for (const t of [-1, 1]) { k.boite('lisse', C.acierF, .1, YC, .1, s * (CL / 2 - .06), -.05, t * (CP / 2 - .06)); k.boite('metal', C.laiton, .17, .06, .17, s * (CL / 2 - .06), 0, t * (CP / 2 - .06)); }
  for (const t of [-1, 1]) k.boite('lisse', C.acier, CL - .1, .06, .05, 0, .28, t * (CP / 2 - .06)); k.boite('lisse', C.acierF, CL + .06, .05, CP + .06, 0, YC - .09, 0); k.boite('lisse', '#123a7a', CL, .02, CP, 0, YC - .03, 0); for (const t of [-1, 1]) k.boite('metal', C.laiton, CL + .16, .16, .09, 0, YC - .06, t * (CP / 2 + .04)); for (const s of [-1, 1]) k.boite('metal', C.laiton, .09, .16, CP + .16, s * (CL / 2 + .04), YC - .06, 0); W.plan(k, CL, CP, 0, YC + .04, 0, 1);
  for (const s of [-1, 1]) { k.boite('lisse', C.rouge, .09, .62, .09, s * (CL / 2 + .1), YC - .05, 0); k.boule('metal', C.laiton, .07, s * (CL / 2 + .1), YC + .6, 0, { n: 8 }); } tige(k, 'lisse', C.acierC, [-CL / 2 - .1, YC + .5, 0], [CL / 2 + .1, YC + .5, 0], .025, .025, 6);
  habitant(k, 1.05, 0, -1.25, -.3, { p: 2, ch: 4, haut: C.blanc, bas: '#4a5578', bras: 'devant' }); k.tire();
}
export function vibreur(ile) { const [x, z] = L.ondes, k = new Kit(3).fondre({ metal: 'lisse' }); k.boite('lisse', C.rouge, .3, .16, .2, 0, .42, 0); k.boite('lisse', C.laiton, 1.36, .05, .06, 0, .3, 0); for (const s of [-1, 1]) { tige(k, 'lisse', C.laiton, [s * .62, .32, 0], [s * .62, .04, 0], .016, .016, 6); k.boule('lisse', C.rouge, .05, s * .62, .03, 0, { n: 9 }); } const y = ile.hauteur(x, z) + .05 + YC + .04, o = poser(ile.groupe, k.groupe(), x, y, z); return t => { o.position.y = y + .022 * cos(5.6 * t); }; } // même cadence que les ondes
