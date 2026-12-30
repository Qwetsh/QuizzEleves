/* LES HÉROS DE ROMAN ET DE THÉÂTRE semés sur l'île. Chacun se reconnaît de loin à sa silhouette et à son accessoire : aucun visage réel, aucun titre écrit.
   - au théâtre : la dame au balcon, le jeune premier qui déclame, le poète au grand nez tapi dessous, et le prince en noir face à son crâne ;
   - les quatre mousquetaires, épées jointes ; le géant ligoté par un peuple minuscule ; le naufragé devant l'empreinte ; le pantin dont le nez s'allonge ;
   - le corbeau et le renard, le lièvre et la tortue ; le détective à la loupe et le chien aux yeux de braise. */
import { THREE, PI, TAU, sin, cos, abs, min, mobile, tuyau, perche, eclat, ecrire, quidam, feutre, bete, goupil, MAT, panache, deuxVisieres, bonnetPeau, tricorne, grandNez, coiffe } from './outils.js';
import { lapin } from './merveilles.js';
const PEAU = '#f0bd98', un = (f, o = {}) => mobile(f, { ombre: true, fondre: MAT, ...o });
/* ------------------------------------------------ LE THÉÂTRE (repère du théâtre) ------------------------------------------------ */
export function troupe(k) {
  k.pousse(0, .54, -1.7);
  /* le balcon, côté jardin */
  k.boite('platre', '#ecdcc2', .9, 1.86, .08, -1.12, 0, .32); k.boite('pierre', '#d9c8ae', .96, .12, .52, -1.12, .98, .58); for (const x of [-1.53, -.71]) { k.cyl('pierre', '#cdbb9f', .05, .06, .98, 8, x, 0, .78); k.boite('pierre', '#cdbb9f', .14, .06, .14, x, .92, .78); }
  eclat(k, 1.5, () => k.plaque('lumineux', '#ffe7a8', [[-.2, 0], [-.2, .5], [-.14, .64], [0, .7], [.14, .64], [.2, .5], [.2, 0]], .02, -1.12, 1.1, .36)); k.plaque('platre', '#b98a5a', [[-.25, 0], [-.25, .52], [-.17, .7], [0, .77], [.17, .7], [.25, .52], [.25, 0]], .02, -1.12, 1.1, .35);
  for (let i = 0; i < 7; i++) k.cyl('pierre', '#f6ead4', .024, .03, .2, 6, -1.54 + i * .14, 1.1, .8); k.boite('pierre', '#f6ead4', .96, .045, .07, -1.12, 1.3, .8); for (const v of [-1, 1]) k.boite('pierre', '#f6ead4', .07, .045, .44, -1.12 + v * .445, 1.3, .58);
  for (let i = 0; i < 12; i++) k.boule('feuille', i % 2 ? '#4f8a34' : '#3f7531', .075 + .02 * sin(i * 3), -1.55 + .05 * sin(i * 2.1), .1 + i * .13, .84 + .03 * cos(i * 1.7), { n: 6 }); for (let i = 0; i < 5; i++) k.boule('lisse', '#e84f6c', .035, -1.52 + .06 * sin(i * 4), .3 + i * .28, .9, { n: 5 });
  quidam(k, -1.1, 1.1, .56, .3, { s: .9, corps: 'f', ch: 4, coif: 'long', humeur: 'ravi', haut: { t: 'robe', c: '#f4a8c8', c2: '#fffaf0' }, pieds: '#f4a8c8', d: 'joue', g: [-.14, .56, .2], incline: .15, hoche: .2 });
  /* le jeune premier, la main sur le cœur */
  quidam(k, -.2, 0, .66, -.95, { s: 1, ch: 1, coif: 'meche', humeur: 'ravi', haut: { t: 'veste', c: '#3f6fb0', dessous: '#fffaf0' }, bas: { c: '#6a4a8a' }, pieds: '#5a3c28', cape: '#c8242c', chapeau: panache('#3f6fb0', '#fffaf0'), d: [.26, .98, .16], g: 'ventre', hoche: -.4, jambes: 'large' });
  /* le poète au grand nez, dans l'ombre du balcon : c'est lui qui souffle les vers */
  quidam(k, -1.1, 0, .84, .55, { s: 1, ch: 3, coif: 'long', moustache: true, humeur: 'malin', haut: { t: 'veste', c: '#2a2630', dessous: '#fffaf0' }, bas: { c: '#2a2630' }, pieds: '#3a2c2a', cape: '#2a2630', chapeau: coiffe(panache('#2a2630', '#fffaf0', '#c8242c'), grandNez(PEAU, 1.25)), jambes: 'accroupi', d: 'bouche', g: 'genou', hoche: -.25, penche: .15,
    dos: q => perche(q, '#cfd6e2', [.14, -.12, .0], [-.32, -.42, -.05], .012, .006, 'metal', 4) });
  /* le prince en noir : être ou ne pas être */
  quidam(k, .92, 0, .6, -.35, { s: 1.04, ch: 4, coif: 'carre', humeur: 'triste', haut: { t: 'pull', c: '#17151c', col: '#fffaf0' }, bas: { c: '#17151c' }, pieds: '#17151c', cape: '#17151c', d: [.3, .9, .22], g: 'hanche', regard: -.5, hoche: -.12, jambes: 'large',
    tient: q => { q.boule('os', '#f6efdc', 1, 0, .1, 0, { n: 10, sx: .085, sy: .09, sz: .095 }); q.boite('os', '#f6efdc', .09, .05, .08, 0, -.01, .02); for (const v of [-1, 1]) q.boule('lisse', '#1c1418', .026, v * .034, .1, .08, { n: 6 }); q.boule('lisse', '#1c1418', .014, 0, .055, .09, { n: 4 }); for (let i = 0; i < 4; i++) q.boite('lisse', '#1c1418', .006, .03, .006, -.03 + i * .02, .0, .062); } });
  k.tire();
}
/* ------------------------------------------------ LES MOUSQUETAIRES ------------------------------------------------ */
export function mousquetaires(k) {
  k.cyl('pierre', '#a99a92', 1.2, 1.3, .16, 18, 0, -.06, 0); k.cyl('pierre', '#cdbb9f', 1.0, 1.05, .2, 18, 0, .1, 0); k.tore('metal', '#f0bf3e', 1.0, .025, 0, .3, 0, { rx: PI / 2, n: 24 });
  const croix = q => { q.boite('lisse', '#fffdf6', .06, .32, .016, 0, -.22, -.012); q.boite('lisse', '#fffdf6', .26, .06, .016, 0, -.08, -.012); for (const [x, y] of [[0, .1], [0, -.22], [.13, -.05], [-.13, -.05]]) q.boule('lisse', '#f0bf3e', .028, x, y, -.014, { n: 4 }); },
    QUI = [{ ch: 1, coif: 'long', moustache: true, pl: '#fffdf6', bas: '#8a2f3a', hc: '#3a3040' }, { ch: 3, coif: 'long', moustache: true, barbe: true, pl: '#e84f6c', bas: '#5a4a3a', hc: '#2a2630', corps: 'g' }, { ch: 4, coif: 'carre', pl: '#fffdf6', bas: '#3a3a4a', hc: '#5a3c28' }, { ch: 0, coif: 'meche', moustache: true, pl: '#ffd05a', bas: '#8a6a44', hc: '#6a4430' }];
  QUI.forEach((o, i) => { const a = i * TAU / 4 + PI / 4, S = 1.16; quidam(k, sin(a) * .62, .3, cos(a) * .62, a + PI, { s: S, corps: o.corps || 'm', ch: o.ch, coif: o.coif, moustache: o.moustache, barbe: o.barbe, humeur: 'rire', haut: { t: 'manteau', c: '#2f55b8', c2: '#f0bf3e' }, bas: { c: o.bas }, pieds: '#6a4430', gants: '#d9b77a', chapeau: panache(o.hc, o.pl), d: [.1, 1.03, .3], g: 'hanche', jambes: i % 2 ? 'large' : 'marche', hoche: -.3, dos: croix, ceinture: '#6a4430',
    tient: q => { const B = [-.1 * S - .02, .78, .62 - .3 * S - .04]; perche(q, '#e6ecf6', [0, -.05, 0], B, .013, .005, 'metal', 5); q.boule('metal', '#f0bf3e', .034, 0, -.07, 0, { n: 6 }); q.cyl('metal', '#f0bf3e', .07, .07, .012, 9, 0, .02, 0, { rx: .25, rz: .12 }); } }); });
  eclat(k, 2.4, () => k.boule('lumineux', '#fff3c8', .05, 0, .3 + 1.03 * 1.16 + .8, 0, { n: 6 }));
}
/* ------------------------------------------------ LE GÉANT LIGOTÉ (tête vers -x) ------------------------------------------------ */
const lilli = (k, x, y, z, ry, c, f) => k.dans(x, y, z, ry, 1, () => { for (const v of [-1, 1]) k.boite('lisse', '#3a3040', .035, .08, .04, v * .025, 0, 0); k.cyl('tissu', c, .035, .055, .13, 7, 0, .07, 0); k.boule('lisse', PEAU, .042, 0, .235, 0, { n: 6 }); k.cone('tissu', '#3a3040', .05, .06, 6, 0, .255, 0); if (f) f(k); });
const arc = k => { k.tore('bois', '#6a4430', .08, .008, .07, .16, .04, { arc: PI, rz: -PI / 2, n: 8 }); perche(k, '#d9b77a', [0, .16, .04], [.16, .17, .04], .006, .006, 'bois', 3); };
export function geant(k) {
  const S = 3.3;
  k.dans(1.62, 0, 0, PI / 2, 1, () => k.penche(0, .43, 0, -PI / 2, 0, 0, () => quidam(k, 0, 0, 0, 0, { s: S, ch: 1, coif: 'queue', humeur: 'oh', nez: 'rond', haut: { t: 'manteau', c: '#3f6fb0', c2: '#f0bf3e' }, bas: { t: 'short', c: '#e8dcc0' }, collants: '#fffaf0', pieds: '#3a2c2a', d: [.22, .42, .0], g: [-.22, .42, .0], ombre: false })));
  /* les cordes et leurs piquets */
  for (const [x, h, l] of [[-.98, .9, .86], [-.62, .88, .9], [-.2, .84, .86], [.25, .74, .62], [.72, .66, .56], [1.2, .58, .5]]) { k.add('lisse', tuyau([[x, .02, -l], [x + .02, h * .86, -l * .55], [x, h, 0], [x - .02, h * .86, l * .55], [x, .02, l]], .018, { n: 12, rad: 5 }), '#f6ead0'); for (const v of [-1, 1]) k.cyl('bois', '#8a5a34', .022, .016, .16, 5, x, -.02, v * l, { rx: v * .35 }); }
  for (const [z, a] of [[-.5, -.5], [.5, .5], [0, 0]]) { k.add('lisse', tuyau([[-1.62, .24, z * .35], [-1.95, .12, z], [-2.2, .02, z * 1.5]], .012, { n: 6, rad: 4 }), '#f6ead0'); k.cyl('bois', '#8a5a34', .022, .016, .16, 5, -2.2, -.02, z * 1.5, { rz: -.35 }); }
  /* le tricorne roulé à terre */
  k.dans(-2.15, .12, 1.05, .6, .34, () => k.penche(0, -.2, 0, .35, 0, .1, () => tricorne()(k)));
  /* le petit peuple : drapeau planté sur la poitrine, archers en rang, échelle contre l'épaule */
  lilli(k, -.62, .9, 0, PI / 2, '#c8242c', q => { perche(q, '#d9b77a', [.05, .08, 0], [.05, .62, 0], .01, .01, 'bois', 4); q.boite('tissu', '#f0bf3e', .22, .14, .01, .17, .47, 0); q.boite('tissu', '#c8242c', .22, .045, .012, .17, .52, 0); });
  lilli(k, -.15, .86, .1, 1, '#3f8a5a'); lilli(k, .1, .82, -.12, 2.4, '#e0a43a'); lilli(k, .78, .68, .0, PI / 2, '#7a4fa8'); lilli(k, -1.78, .78, .02, PI / 2, '#3f6fb0', q => perche(q, '#cfd6e2', [.05, .08, 0], [.05, .42, 0], .008, .004, 'metal', 3));
  for (let i = 0; i < 5; i++) lilli(k, -.9 + i * .3, 0, 1.25 + .05 * sin(i * 2), PI, ['#c8242c', '#3f6fb0'][i % 2], arc); for (let i = 0; i < 4; i++) lilli(k, .9 + i * .28, 0, 1.0 + .06 * cos(i * 2), PI + .2, '#e0a43a', i % 2 ? arc : null);
  k.penche(-.85, 0, .98, -.38, 0, 0, () => { for (const v of [-1, 1]) perche(k, '#a8743c', [v * .07, 0, 0], [v * .07, .82, 0], .012, .012, 'bois', 4); for (let i = 1; i < 8; i++) k.boite('bois', '#a8743c', .15, .014, .014, 0, i * .1, 0); lilli(k, 0, .38, .03, PI, '#7a4fa8'); });
  for (const [x, z] of [[-1.7, -1.1], [-.4, -1.2], [.7, -1.0], [1.5, -.75], [1.9, .3], [-2.4, -.3]]) lilli(k, x, 0, z, Math.atan2(-x, -z), ['#3f8a5a', '#c8242c', '#3f6fb0', '#7a4fa8'][abs(x * 7 | 0) % 4]);
}
/* ------------------------------------------------ LE NAUFRAGÉ ET L'EMPREINTE ------------------------------------------------ */
const pas = (k, x, z, ry, s = 1, g = 1) => k.dans(x, .012, z, ry, s, () => { const c = '#a8834e'; k.boule('lisse', c, 1, 0, 0, 0, { n: 10, sx: .1, sy: .012, sz: .15 }); k.boule('lisse', c, 1, g * .012, 0, -.19, { n: 9, sx: .075, sy: .012, sz: .09 }); for (let i = 0; i < 5; i++) k.boule('lisse', c, 1, g * (.085 - i * .042), 0, .19 - abs(i - 1) * .018, { n: 6, sx: .03 - i * .003, sy: .012, sz: .036 - i * .003 }); });
export function naufrage(k) {
  /* palmier, coffre et tonneau rejetés par la mer, chèvre de l'île */
  k.add('ecorce', tuyau([[-1.5, -.1, -.7], [-1.42, .8, -.72], [-1.2, 1.6, -.7], [-.9, 2.25, -.66]], [.13, .08], { n: 10, rad: 7 }), '#9a7648'); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.add('feuille', tuyau([[-.9, 2.25, -.66], [-.9 + sin(a) * .5, 2.5, -.66 + cos(a) * .5], [-.9 + sin(a) * 1.0, 2.1, -.66 + cos(a) * 1.0]], u => .02 + .13 * sin(PI * min(1, u + .08)), { n: 8, rad: 4 }), i % 2 ? '#4f9a44' : '#3f8a3a'); } for (const [x, z] of [[.1, .08], [-.08, .06], [0, -.1]]) k.boule('lisse', '#6a4430', .085, -.9 + x, 2.14, -.66 + z, { n: 7 });
  k.dans(1.25, 0, -.75, -.5, 1, () => { k.boite('planches', '#8a5a34', .5, .28, .32, 0, 0, 0); k.cyl('planches', '#8a5a34', .16, .16, .5, 8, 0, .2, 0, { rz: PI / 2, sz: 1 }); for (const x of [-.18, .18]) k.boite('metal', '#f0bf3e', .05, .36, .34, x, 0, 0); eclat(k, 1.6, () => k.boule('lumineux', '#ffd05a', .05, 0, .2, .17, { n: 5 })); });
  k.dans(.5, 0, -1.05, 0, .8, () => bete(k, { c: '#f6efe2', c2: '#8a7a6a', L: .7, H: .36, r: .16, cou: [.14, .26], tete: .22, baisse: .5, oreille: .1, queue: 'courte', cornes: '#8a7a6a', barbiche: '#f6efe2', criniere: false }));
  /* le naufragé : peaux de chèvre, haut bonnet, parasol de fourrure, perroquet sur l'épaule */
  quidam(k, -.35, 0, .05, .85, { s: 1.2, ch: 1, coif: 'long', barbe: 'longue', humeur: 'oh', p: 1, haut: { t: 'tshirt', c: '#a37a4c' }, bas: { t: 'short', c: '#8a6238' }, pieds: '#7a5636', chaussettes: '#a37a4c', chapeau: bonnetPeau(), d: [.2, .66, .1], g: [-.2, .5, .3], penche: .12, ceinture: '#5a3c28',
    tient: q => { perche(q, '#8a5a34', [0, -.4, 0], [0, .95, 0], .016, .014, 'bois', 5); q.cone('tissu', '#a37a4c', .5, .22, 9, 0, .92, 0); for (let i = 0; i < 9; i++) q.boule('tissu', '#7a5636', .07, sin(i * TAU / 9) * .48, .93, cos(i * TAU / 9) * .48, { n: 5, sy: 1.3 }); },
    dos: q => { perche(q, '#5a3c28', [.2, .3, -.06], [-.16, -.32, -.08], .016, .02, 'bois', 5); perche(q, '#8f99ab', [.2, .3, -.06], [.3, .5, -.05], .012, .01, 'metal', 4);
      q.boule('lisse', '#3fae52', 1, -.15, .22, .1, { n: 8, sx: .05, sy: .085, sz: .055 }); q.boule('lisse', '#e0453c', .045, -.15, .33, .12, { n: 7 }); q.cone('lisse', '#ffd05a', .022, .05, 5, -.15, .3, .16, { rx: 2 }); q.boule('lisse', '#1c1418', .011, -.12, .345, .15, { n: 4 }); q.boite('lisse', '#3f6fb0', .04, .16, .015, -.15, .02, .06, 0, .3); } });
  pas(k, .62, .62, 1.0, 1.9); pas(k, 1.2, 1.0, 1.15, 1.5, -1); pas(k, 1.8, 1.5, 1.0, 1.5); pas(k, 2.3, 1.85, 1.15, 1.4, -1);
}
/* ------------------------------------------------ LE PANTIN DE BOIS ------------------------------------------------ */
export function atelier(k) {
  k.boite('bois', '#a8743c', 1.0, .07, .5, 0, .46, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', '#8a5a34', .07, .46, .07, a * .42, 0, b * .19); k.boite('metal', '#5d5870', .12, .1, .16, -.4, .53, .2); k.cyl('bois', '#d9b77a', .09, .09, .3, 8, .25, .53, -.05, { rz: PI / 2 }); k.boite('metal', '#cfd6e2', .2, .012, .05, -.05, .535, .12, .4); for (let i = 0; i < 9; i++) k.tore('bois', '#f1d9a8', .03, .008, -.3 + sin(i * 2.3) * .5, .02 + (i % 3 ? 0 : .52), .34 + cos(i * 1.9) * .15, { arc: 4, rx: i, n: 6 });
  for (const [x, z, r] of [[.85, -.2, 0], [.95, .05, .5], [.9, -.08, 1.2]]) k.cyl('ecorce', '#8a5a34', .1, .1, .5, 7, x, z > 0 ? .1 : .1 + r * .1, z, { rx: PI / 2, ry: r });
  quidam(k, -.1, 0, -.42, .2, { s: 1.08, ch: 7, coif: 'couronne', moustache: 'tombe', lunettes: true, nez: 'rond', humeur: 'ravi', haut: { t: 'chemise', c: '#fffaf0' }, bas: { c: '#6a4a8a' }, ceinture: '#a8743c', pieds: '#5a3c28', d: [.22, .8, .2], g: 'devant', tient: q => { perche(q, '#8a5a34', [0, -.1, 0], [0, .12, 0], .014, .014, 'bois', 4); q.cyl('bois', '#d9b77a', .05, .05, .13, 7, 0, .08, 0, { rz: PI / 2 }); }, porte: q => perche(q, '#cfd6e2', [0, 0, 0], [.02, -.02, .16], .01, .014, 'metal', 4) });
}
export function pantin() {
  let P = [0, .7, .1]; const BOIS = '#e3b274', g = un(k => quidam(k, 0, 0, 0, 0, { s: 1.25, enfant: true, peau: BOIS, cv: '#3a2c2a', coif: 'court', nez: 'petit', humeur: 'oh', haut: { t: 'veste', c: '#3f9a5a', dessous: '#fffaf0', col: '#fffaf0' }, bas: { t: 'short', c: '#e0453c' }, chaussettes: '#fffaf0', pieds: '#5a3c28', d: 'ecarte', g: 'ecarte', jambes: 'large', ceinture: '#f0bf3e',
    chapeau: q => { P = q.monde(0, -.08, .9); q.cone('tissu', '#fffaf0', .72, 1.5, 9, 0, .5, -.05, { rx: -.12 }); q.cyl('tissu', '#e0453c', .74, .74, .12, 9, 0, .5, -.05); q.boule('tissu', '#e0453c', .16, 0, 2.0, -.24, { n: 5 }); for (const v of [-1, 1]) q.boule('lisse', '#e8757a', .2, v * .52, -.3, .72, { n: 6, sz: .4 }); } })),
    nez = un(k => { k.penche(0, 0, 0, PI / 2, 0, 0, () => k.cone('lisse', BOIS, .034, 1, 6, 0, 0, 0)); k.boule('lisse', BOIS, .036, 0, 0, 0, { n: 6 }); for (const v of [-1, 1]) k.boule('lisse', '#4f9a44', 1, v * .03, .02, .72, { n: 5, sx: .03, sy: .012, sz: .05 }); }), G = new THREE.Group(); nez.position.set(...P); g.add(nez); G.add(g); G.userData.vif = true;
  return { groupe: G, maj(t) { const u = (t % 9) / 9, l = u < .7 ? u / .7 : 1 - (u - .7) / .3; nez.scale.set(1, 1, .14 + .8 * l * l); g.rotation.z = .05 * sin(t * 2.2); g.position.y = .04 * abs(sin(t * 2.2)); } };
}
/* ------------------------------------------------ LES FABLES ------------------------------------------------ */
export const BEC = [1.17, 2.0, .12];
export function corbeauEtRenard(k) {
  k.add('ecorce', tuyau([[0, -.2, 0], [.05, .7, 0], [-.04, 1.4, 0], [.0, 2.2, -.05]], [.2, .1], { n: 8, rad: 8 }), '#6a4438'); k.add('ecorce', tuyau([[0, 1.3, 0], [.5, 1.5, .08], [1.1, 1.56, .12], [1.6, 1.74, .1]], [.1, .045], { n: 8, rad: 7 }), '#6a4438'); k.add('ecorce', tuyau([[0, 1.75, 0], [-.45, 2.1, -.1], [-.8, 2.5, -.1]], [.08, .04], { n: 6, rad: 6 }), '#6a4438');
  for (const [x, y, z, r, c] of [[.0, 2.85, -.1, .78, '#e8932c'], [-.75, 2.7, -.1, .58, '#d9682a'], [.75, 2.75, -.3, .55, '#f0b93c'], [.05, 3.4, 0, .5, '#f0b93c']]) k.boule('feuille', c, r, x, y, z, { n: 9, sy: .82 });
  /* le corbeau, bec ouvert */
  k.dans(.82, 1.6, .12, PI / 2, 1.25, () => { const N = '#1c1a2a'; k.penche(0, .17, 0, -.5, 0, 0, () => { k.boule('lisse', N, 1, 0, 0, 0, { n: 10, sx: .11, sy: .13, sz: .19 }); for (const v of [-1, 1]) k.boule('lisse', '#2c2a44', 1, v * .1, .01, -.03, { n: 7, sx: .03, sy: .09, sz: .16 }); k.boite('lisse', N, .1, .02, .2, 0, -.04, -.24); }); k.boule('lisse', N, .095, 0, .36, .1, { n: 9 }); for (const v of [-1, 1]) { k.boule('lisse', '#fffdf6', .03, v * .06, .39, .16, { n: 6 }); k.boule('lisse', '#1c1418', .015, v * .066, .39, .185, { n: 4 }); perche(k, '#e0a43a', [v * .05, .08, 0], [v * .05, -.02, .02], .012, .012, 'lisse', 4); } k.penche(0, .37, .17, PI / 2 - .5, 0, 0, () => k.cone('lisse', '#f0bf3e', .045, .16, 5, 0, 0, 0)); k.penche(0, .34, .17, PI / 2 + .35, 0, 0, () => k.cone('lisse', '#e0a43a', .04, .13, 5, 0, 0, 0)); });
  /* le renard, le museau au ciel */
  k.dans(1.25, 0, .5, -.7, 1.5, () => goupil(k, { leve: .75 }));
}
export function fromage() {
  const g = un(k => { k.cyl('lisse', '#ffd05a', .1, .1, .07, 12, 0, -.035, 0); k.cyl('lisse', '#f0b93c', .102, .102, .02, 12, 0, -.01, 0); for (let i = 0; i < 4; i++) k.boule('lisse', '#e0a43a', .02, sin(i * 2.2) * .06, .035, cos(i * 2.2) * .06, { n: 4, sy: .3 }); }), G = new THREE.Group(); G.add(g); G.userData.vif = true;
  return { groupe: G, maj(t) { const u = (t % 6) / 6, f = u < .45 ? 0 : min(1, (u - .45) / .16); g.position.set(.06 * f, -1.2 * f * f, .3 * f); g.rotation.set(0, 0, 1.2 + f * 7); g.visible = u < .9; } };
}
/* Le lièvre qui dort, sûr de gagner */
export function lievre(k) {
  k.roc('roche', '#a99a92', .42, 0, .18, -.3, 4); k.penche(0, .08, .02, -1.0, 0, 0, () => lapin(k, { c: '#c99a64', c2: '#f0c8a8', dort: true, yeux: '#2a2024', oreilles: [.9, -.7], d: [.12, .3, .2], g: [-.12, .3, .2] }));
  for (let i = 0; i < 3; i++) k.penche(.3 + i * .16, .75 + i * .22, .1, 0, 0, -.2, () => eclat(k, 1.5, () => ecrire(k, 'Z', 0, 0, 0, .13 + i * .05, '#fffdf6', { e: .2, m: 'lumineux', p: .012 })));
}
/* La tortue : elle avance, dossard au flanc, sans se presser */
export function tortue() {
  const g = un(k => { k.dome('lisse', '#4f8a44', .32, 0, .12, 0, { n: 12, sy: .72, sz: 1.2 }); k.cyl('lisse', '#d9c48a', .31, .33, .05, 12, 0, .08, 0, { sz: 1.2 }); for (let i = 0; i < 7; i++) { const a = i / 6 * TAU, r = i < 6 ? .19 : 0; k.boule('lisse', '#3a6e36', .085, sin(a) * r, .3 - (i < 6 ? .08 : 0) + .012, cos(a) * r * 1.2, { n: 6, sy: .4 }); }
    k.add('lisse', tuyau([[0, .12, .3], [0, .16, .46], [0, .26, .56]], [.06, .05], { n: 6, rad: 6 }), '#8fbf5a'); k.boule('lisse', '#8fbf5a', .085, 0, .29, .6, { n: 8, sz: 1.2 }); for (const v of [-1, 1]) { k.boule('lisse', '#1c1418', .018, v * .05, .32, .66, { n: 4 }); for (const z of [-1, 1]) k.boule('lisse', '#8fbf5a', 1, v * .27, .05, z * .22, { n: 6, sx: .07, sy: .05, sz: .09 }); k.boite('lisse', '#fffdf6', .012, .16, .18, v * .3, .14, 0, 0, 0, -v * .5); ecrire(k.pousse(v * .306, .2, v * .05, v * PI / 2), '1', 0, 0, 0, .1, '#d8262c', { e: .22 }); k.tire(); } k.cone('lisse', '#8fbf5a', .03, .1, 4, 0, .08, -.44, { rx: -1.9 }); }), G = new THREE.Group(); G.add(g); G.userData.vif = true;
  return { groupe: G, maj(t) { const u = (t % 50) / 50; g.position.z = -1.1 + 2.2 * u; g.rotation.z = .05 * sin(t * 3); g.position.y = .015 * abs(sin(t * 3)); } };
}
/* ------------------------------------------------ LE DÉTECTIVE ET LE CHIEN DE LA LANDE (le chien est en +x) ------------------------------------------------ */
export function limier(k) {
  const pipe = q => { perche(q, '#5a3c28', [.12, -.5, .86], [.32, -.66, 1.5], .05, .06, 'bois', 5); q.cyl('bois', '#3a2418', .2, .17, .34, 8, .34, -.72, 1.56); }, melon = q => { q.dome('tissu', '#2a2630', .95, 0, .3, -.05, { n: 12, sy: .9 }); q.cyl('tissu', '#2a2630', 1.3, 1.3, .07, 14, 0, .28, -.05); };
  quidam(k, 0, 0, 0, 1.05, { s: 1.2, ch: 0, coif: 'court', nez: 'fin', humeur: 'malin', haut: { t: 'manteau', c: '#a07c50', c2: '#7a5c3c' }, cape: '#b08a5c', bas: { c: '#5a4a3a' }, pieds: '#3a2c2a', chapeau: coiffe(deuxVisieres(), pipe), penche: .32, hoche: .12, jambes: 'marche', d: [.2, .58, .36], g: 'dos',
    tient: q => { perche(q, '#3a2418', [0, -.02, 0], [0, -.05, .14], .016, .014, 'bois', 5); q.tore('metal', '#f0bf3e', .13, .016, 0, -.07, .28, { rx: PI / 2, n: 14 }); q.cyl('verre', '#cdeffa', .125, .125, .012, 14, 0, -.076, .28); } });
  quidam(k, -.75, 0, -.25, 1.2, { s: 1.12, corps: 'g', ch: 1, coif: 'raie', moustache: true, humeur: 'oh', haut: { t: 'costume', c: '#6a5a4a', c2: '#fffaf0' }, bas: { c: '#4a4038' }, pieds: '#3a2c2a', chapeau: melon, d: 'bas', g: 'bouche', porte: null, tient: q => { q.boite('lisse', '#3a2418', .26, .17, .12, 0, -.2, 0); q.tore('lisse', '#3a2418', .05, .01, 0, -.02, 0, { arc: PI, n: 6 }); q.boite('metal', '#f0bf3e', .05, .03, .125, 0, -.07, 0); } });
  /* les empreintes qui luisent dans l'herbe */
  eclat(k, 1.9, () => { for (let i = 0; i < 6; i++) k.dans(.55 + i * .3, .03, (i % 2 ? .1 : -.1) - i * .03, -PI / 2, 1, () => { k.boule('lumineux', '#8dff9a', 1, 0, 0, 0, { n: 7, sx: .055, sy: .01, sz: .05 }); for (let j = 0; j < 4; j++) k.boule('lumineux', '#8dff9a', 1, -.06 + j * .04, 0, .07 - abs(j - 1.5) * .015, { n: 5, sx: .02, sy: .01, sz: .024 }); }); });
  /* le chien noir sur son rocher */
  k.roc('roche', '#6a6272', .95, 2.75, .12, -.25, 3, { sy: .55 }); k.roc('roche', '#5a5464', .6, 3.4, .1, .25, 5, { sy: .6 });
  k.dans(2.75, .52, -.25, -PI / 2 + .15, 1.25, () => { bete(k, { c: '#17141c', c2: '#0e0c12', L: 1.25, H: .36, r: .27, haut: .95, cou: [.2, .2], tete: .44, baisse: .3, oreille: .1, queue: 'fouet', lueur: '#8dff9a', museau: '#221e2a', criniere: false, sabot: '#0e0c12' }); for (const v of [-1, 1]) k.boule('lisse', '#17141c', 1, v * .13, .74, .98, { n: 6, sx: .035, sy: .1, sz: .07 }); k.tore('metal', '#8f99ab', .2, .03, 0, .68, .62, { rx: .5, n: 10 }); });
}
