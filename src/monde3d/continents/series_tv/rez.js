/* LE REZ-DE-CHAUSSÉE.
   À gauche, « un, deux, trois, soleil » : la poupée géante qui se retourne, les gardes roses au masque noir, les joueurs en survêtement numéroté, la tirelire dorée au plafond.
   À droite, la famille jaune qui court vers son canapé… et le rate. Mêmes repères que appartements.js. */
import { THREE, PI, TAU, sin, cos, abs, mix, lisse, barre, perche, une, eclat, mobile, canape } from './outils.js';
import { quidam } from './gens.js';
import { F, P, cadre, fenetre } from './appartements.js';

/* --- 1. Le jeu : rond, triangle, carré --- */
const ROSE = '#e8357a', VERT = '#1f9488';
const signe = (k, nom, c, x, y, z, R, e, p = .02) => { // le signe tient dans un carré de côté 2R, centré en (x, y)
  const T = { triangle: [[0, R], [-R, -R * .8], [R, -R * .8]], carre: [[-R * .9, R * .9], [-R * .9, -R * .9], [R * .9, -R * .9], [R * .9, R * .9]] }[nom];
  if (!T) k.tore('lisse', c, R * .92, e * .55, x, y, z, { n: 18 }); else T.forEach((a, i) => { const b = T[(i + 1) % T.length]; barre(k, 'lisse', c, [x + a[0], y + a[1], z], [x + b[0], y + b[1], z], p, e); k.boule('lisse', c, e * .5, x + a[0], y + a[1], z, { n: 5, sz: p / e }); }); };
/* cagoule rose, masque noir, un signe blanc */
const masque = nom => q => { q.boule('tissu', ROSE, 1.04, 0, .14, -.1, { n: 12 }); q.boule('lisse', '#17141c', .84, 0, .02, .24, { n: 12, sx: .92 }); signe(q, nom, '#ffffff', 0, .04, 1.085, .3, .09, .05); };
const gardien = (k, x, z, ry, nom) => quidam(k, x, 0, z, ry, { s: P * 1.04, haut: { t: 'combi', c: ROSE }, bas: { c: ROSE }, pieds: '#1c1822', gants: '#1c1822', ceinture: '#1c1822', coif: 'aucun', d: 'dos', g: 'dos', chapeau: masque(nom) });
const joueur = (k, x, z, ry, num, o) => quidam(k, x, 0, z, ry, { s: P, haut: { t: 'pull', c: VERT, c2: '#ffffff', num }, bas: { c: VERT }, pieds: '#f4f4f4', semelle: '#c9ced8', ...o });
export function jeu(k, zf) {
  const f = k.fins || k;
  /* le mur peint : un ciel, trois nuages, un champ de blé */
  k.boite('lisse', '#f0d878', 3.12, .46, .012, 0, 0, F); for (let i = 0; i < 26; i++) f.boite('lisse', i % 2 ? '#e2c25a' : '#f7e39a', .035, .1 + .06 * (i % 3), .012, -1.5 + i * .12, .44, F + .002);
  for (const [x, y, s] of [[-.45, 1.97, .6], [.5, 1.86, .8], [1.12, 1.56, 1]]) for (const [dx, dy, r] of [[0, 0, .15], [.17, -.01, .11], [-.16, -.02, .1], [.05, .07, .11]]) k.boule('lisse', '#ffffff', r * s, x + dx * s, y + dy * s, F, { n: 9, sz: .14 });
  ['rond', 'triangle', 'carre'].forEach((n, i) => signe(k, n, ROSE, -1.1 + i * .47, 1.5, F + .02, .18, .05)); // l'invitation, en grand
  k.boite('lisse', ROSE, .06, .012, 2.7, .56, .004, .08); // la ligne d'arrivée
  /* l'arbre mort */
  const B = '#6a4a36'; k.dans(1.3, 0, -1.15, 0, 1, () => { perche(k, B, [0, 0, 0], [.04, 1.0, 0], .1, .07, 'bois', 7); for (const [a, b, r] of [[[.04, 1.0, 0], [-.3, 1.55, .05], .06], [[.04, 1.0, 0], [.2, 1.7, -.05], .06], [[-.3, 1.55, .05], [-.62, 1.75, .1], .035], [[-.3, 1.55, .05], [-.25, 1.95, 0], .03], [[.2, 1.7, -.05], [.1, 2.05, .05], .03], [[-.1, 1.22, .02], [-.5, 1.3, .12], .03]]) perche(k, B, a, b, r, r * .6, 'bois', 6); });
  /* la tirelire : un cochon de verre plein d'or, pendu au plafond */
  k.dans(.42, 1.6, -.2, -.35, 1, () => { perche(f, '#8a8fa0', [0, .3, 0], [0, .55, 0], .012, .012, 'metal', 5); eclat(k, 1.5, () => { k.boule('lumineux', '#ffc93a', .3, 0, -.05, 0, { n: 12, sy: .82 }); for (let i = 0; i < 7; i++) k.boite('lumineux', i % 2 ? '#ffe27a' : '#ffb21a', .13, .05, .08, .13 * sin(i * 2.2), .08 + .035 * (i % 3), .12 * cos(i * 2.2), i * .9); });
    k.boule('verre', '#fff2c8', .34, 0, 0, 0, { n: 16 }); k.cyl('lisse', '#ff9ab8', .075, .09, .07, 10, 0, -.065, .33, { rx: PI / 2 }); k.boite('lisse', '#2a2030', .16, .012, .035, 0, .335, 0);
    for (const v of [-1, 1]) { f.boule('lisse', '#7a3a52', .016, v * .03, -.03, .37, { n: 5 }); k.cone('lisse', '#ff9ab8', .07, .13, 5, v * .17, .26, .1, { rz: -v * .35 }); f.boule('lisse', '#2a2030', .028, v * .13, .1, .3, { n: 6 }); for (const w of [-1, 1]) k.cyl('lisse', '#ff9ab8', .05, .04, .1, 7, v * .15, -.36, w * .13); } });
  gardien(k, -1.25, -1.05, .3, 'rond'); gardien(k, -.42, -1.15, .05, 'triangle'); gardien(k, 1.32, .55, -1.2, 'carre');
  /* figés en pleine course : le premier qui bouge a perdu */
  joueur(k, -1.2, .62, 1.0, '001', { ch: 7, coif: 'couronne', humeur: 'rire', jambes: 'danse', d: 'haut', g: 'ecarte' });
  joueur(k, -.5, .3, .95, '456', { ch: 3, coif: 'meche', p: 5, humeur: 'oh', jambes: 'court', penche: .16, d: [.2, .78, .2], g: [-.22, .52, -.1] });
  joueur(k, .08, .78, 1.05, '067', { corps: 'f', ch: 3, coif: 'carre', humeur: 'effort', jambes: 'pointe', d: 'ecarte', g: 'ecarte' });
}
export function poupee() { // elle compte face à l'arbre, puis se retourne d'un coup
  const o = mobile(k => quidam(k, 0, 0, 0, 0, { s: 1.6, corps: 'f', peau: '#f6cdb0', cv: '#17141c', coif: 'couettes', humeur: 'neutre', haut: { t: 'robe', c: '#f0821e', manche: '#ffd84a', col: '#ffd84a' }, manches: 'courte', chaussettes: '#ffffff', pieds: '#26202c' })), G = new THREE.Group(); G.add(o); G.userData.vif = true;
  return { groupe: G, maj(t) { const T = t % 9, a = lisse(4.2, 4.5, T) * (1 - lisse(8.2, 8.7, T)); o.rotation.y = mix(PI / 2, -PI / 2, a); } };
}

/* --- 2. La famille jaune --- */
const JAUNE = '#ffd21f', BLEU = '#2f6fd8';
const deuxCheveux = q => { for (const v of [-1, 1]) q.add('lisse', une('arc-h', () => new THREE.TorusGeometry(1, .09, 4, 10, PI)), '#3a2c20', { x: v * .14, y: .88, z: -.1, sx: .3, sy: .34, sz: .3, ry: PI / 2 }); };
const choucroute = q => { q.cyl('lisse', BLEU, .66, .8, 2.5, 12, 0, .3, -.12); q.dome('lisse', BLEU, .66, 0, 2.8, -.12, { n: 12 }); for (let i = 0; i < 12; i++) { const a = i * 2.4; q.boule('lisse', BLEU, .3, sin(a) * .62, .6 + i * .19, cos(a) * .62 - .12, { n: 7 }); } for (let i = 0; i < 7; i++) { const a = -1.2 + i * .4; q.boule('lisse', '#e0302a', .12, sin(a) * .5, -1.0, cos(a) * .42 + .05, { n: 6 }); } };
const creneaux = q => { q.cyl('lisse', JAUNE, .74, .8, .62, 12, 0, .42, -.06); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; q.cone('lisse', JAUNE, .21, .34, 4, sin(a) * .56, 1.02, cos(a) * .56 - .06); } q.cone('lisse', JAUNE, .21, .34, 4, 0, 1.02, -.06); };
const perles = q => { for (let i = 0; i < 9; i++) { const a = -1.4 + i * .35; q.boule('lisse', '#ffffff', .1, sin(a) * .5, -.98, cos(a) * .42 + .05, { n: 6 }); } };
const tetine = q => { q.boule('lisse', '#e0302a', .2, 0, -.5, 1.02, { n: 7 }); q.tore('lisse', '#e0302a', .16, .04, 0, -.62, 1.1, { n: 8 }); for (const v of [-1, 1]) q.cone('lisse', '#4d8fe0', .2, .34, 4, v * .24, 1.2, .1, { rz: v * PI / 2 }); };
export function famille(k, zf) {
  const f = k.fins || k;
  cadre(k, .25, 1.12, .78, .5, '#a8642e', '#9fd8f4', F, -.1, q => { q.boite('lisse', '#3f7fd0', .78, .16, .012, 0, -.25, .04); q.boite('lisse', '#8a4a2a', .3, .06, .012, -.02, -.12, .046); q.plaque('lisse', '#ffffff', [[0, 0], [.17, 0], [0, .26]], .012, 0, -.04, .046); q.plaque('lisse', '#ffe9c8', [[0, 0], [-.11, 0], [0, .2]], .012, -.02, -.04, .046); q.boite('lisse', '#6a3a22', .014, .3, .012, -.01, -.06, .046); }); // le voilier, de travers
  fenetre(k, -.95, .72, .6, .78, '#7fc8ea'); for (const v of [-1, 1]) k.boite('tissu', '#a868d0', .16, 1.0, .06, -.95 + v * .38, .6, F + .07); k.boite('bois', '#8a5638', .9, .04, .08, -.95, 1.62, F + .07);
  k.dans(1.2, 0, -.95, -.3, 1, () => { k.cyl('metal', '#5a4a48', .12, .14, .04, 10, 0, 0, 0); perche(k, '#5a4a48', [0, 0, 0], [0, 1.25, 0], .02); k.cyl('tissu', '#ffd467', .13, .24, .26, 12, 0, 1.2, 0, { ouvert: true }); eclat(k, 1.4, () => k.boule('lumineux', '#ffe6b0', .08, 0, 1.3, 0, { n: 7 })); });
  k.boite('tissu', '#3f9a8a', 2.6, .02, 1.5, .0, .015, .1); k.boite('tissu', '#62b8a6', 2.3, .022, 1.2, .0, .016, .1);
  k.dans(-1.32, 0, 1.15, 2.6, 1, () => { k.boite('bois', '#7a5238', .5, .32, .3, 0, 0, 0); k.boite('lisse', '#8a55a8', .56, .42, .4, 0, .33, 0); k.boite('lisse', '#26202c', .36, .28, .03, -.05, .4, .2); eclat(k, 1.05, () => k.boite('lumineux', '#9adcf0', .3, .22, .02, -.05, .43, .215)); for (const v of [-1, 1]) perche(k, '#c9ced8', [0, .74, 0], [v * .16, 1.0, 0], .01); }); // la vieille télé violette, de dos
  /* la benjamine sur le tapis, et le beignet rose que personne n'a encore vu */
  quidam(k, .72, 0, 1.02, -.5, { enfant: true, s: .86, peau: JAUNE, cv: JAUNE, coif: 'pics', haut: { t: 'pull', c: '#6ab8f0', c2: '#6ab8f0' }, bas: { c: '#6ab8f0' }, pieds: '#6ab8f0', jambes: 'sol', humeur: 'neutre', d: 'genou', g: 'genou', chapeau: tetine });
  k.dans(1.22, 0, .72, 0, 1, () => { k.cyl('bois', '#8a5638', .2, .2, .04, 12, 0, .4, 0); k.cyl('bois', '#8a5638', .04, .07, .4, 8, 0, 0, 0); k.cyl('lisse', '#ffffff', .17, .14, .015, 12, 0, .44, 0); k.tore('lisse', '#e0a055', .1, .05, 0, .5, 0, { rx: PI / 2, n: 14 }); k.tore('lisse', '#ff7ab8', .1, .042, 0, .518, 0, { rx: PI / 2, n: 14 }); for (let i = 0; i < 9; i++) { const a = i * .7; f.boite('lisse', ['#ffffff', '#ffd21f', '#4d8fe0', '#6fd07a'][i % 4], .028, .01, .01, cos(a) * .1, .56, sin(a) * .1, a * 2); } });
}
export function course() { // un canapé timide, une famille d'un seul bloc : la course dure huit secondes, la chute aussi
  const c = mobile(k => canape(k, '#b9683a', 1.5, { c2: '#d28446', pieds: '#7a4a30' })), f = mobile(k => { const J = { jambes: 'court', humeur: 'rire', penche: .16, peau: JAUNE };
    quidam(k, -.05, 0, -.18, .75, { ...J, s: P * 1.06, corps: 'g', coif: 'aucun', cv: '#c9a868', barbe: true, nez: 'rond', haut: { t: 'chemise', c: '#f7f4ec' }, manches: 'courte', bas: { c: '#3f6fc4' }, pieds: '#3a3038', d: 'haut', g: [-.2, .72, .24], chapeau: deuxCheveux });
    quidam(k, -.55, 0, .12, .7, { ...J, s: P, corps: 'f', cv: BLEU, coif: 'court', haut: { t: 'robe', c: '#8fc43f' }, manches: 'nue', pieds: '#e0453c', d: [.26, .82, .1], g: 'haut', chapeau: choucroute });
    quidam(k, .28, 0, .3, .72, { ...J, enfant: true, s: 1.08, cv: JAUNE, coif: 'aucun', haut: { t: 'tshirt', c: '#f0562a' }, bas: { t: 'short', c: '#3f7fd8' }, pieds: '#3f7fd8', d: 'haut', g: 'haut', chapeau: creneaux });
    quidam(k, -.3, 0, .52, .7, { ...J, enfant: true, s: 1.02, corps: 'f', cv: JAUNE, coif: 'pics', haut: { t: 'robe', c: '#e0302a' }, manches: 'nue', pieds: '#e0302a', d: 'haut', g: 'ecarte', chapeau: perles }); });
  const G = new THREE.Group(); G.add(c, f); G.userData.vif = true; c.rotation.y = -.75;
  return { groupe: G, maj(t) { const T = t % 16, e = lisse(4.1, 4.75, T) * (1 - lisse(12.6, 15.2, T)), x = T < 4.2 ? mix(-1.0, -.12, lisse(.4, 4.2, T)) : mix(-.12, .2, lisse(4.2, 4.6, T)), saut = lisse(3.9, 4.35, T) * (1 - lisse(4.35, 4.75, T)), chute = lisse(4.3, 4.8, T) * (1 - lisse(9.6, 10.4, T)), retour = lisse(10.4, 13.4, T); c.position.set(.42 + .52 * e, .02 + .06 * abs(sin(T * 16)) * (T > 4.1 && T < 4.75 ? 1 : 0), -.5 - .28 * e); f.position.set(mix(x, -1.0, retour), .02 + .055 * abs(sin(T * 9)) * (T < 4 || (T > 10.4 && T < 13.4) ? 1 : 0) + .34 * saut + .06 * chute, .5); f.rotation.set(1.32 * chute * .92, 0, -.05 * chute, 'YXZ'); f.position.z = .5 - .42 * chute; } };
}
