/* LE JARDIN DES MERVEILLES, autour du labyrinthe : les cartes à jouer repeignent les roses blanches en rouge, la reine rouge trône au cœur, un flamant pour maillet ;
   le lapin blanc en gilet court, montre en main, vers son terrier ; on prend le thé sous un chapeau trop grand ; et sur sa branche un chat rayé s'efface en ne laissant que son sourire. */
import { THREE, PI, TAU, sin, cos, abs, mobile, tuyau, perche, eclat, quidam, couronne, chapelier, coiffe, MAT } from './outils.js';
const un = (f, o = {}) => mobile(f, { ombre: true, fondre: MAT, ...o });
const coeur = (s, pique = false) => Array.from({ length: 22 }, (_, i) => { const t = i / 22 * TAU, v = pique ? -1 : 1; return [s * sin(t) ** 3, v * s * (13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) / 16]; });
const signe = (k, s, pique, x, y, z, c) => { k.plaque('lisse', c, coeur(s, pique), .012, x, y, z); if (pique) k.plaque('lisse', c, [[-s * .5, -s * 1.25], [0, -s * .3], [s * .5, -s * 1.25]], .012, x, y, z); };
/* --- Un lapin dressé sur ses pattes : o = { c, c2, gilet, noeud, yeux, d, g, tient, porte, paille } --- */
export function lapin(k, o = {}) {
  const { c = '#fffdf6', c2 = '#ffb3c4', gilet = null, noeud = null, yeux = '#d8262c', d = [.2, .36, .16], g = [-.2, .36, .16], oreilles = [.25, -.25] } = o;
  for (const v of [-1, 1]) { k.boule('lisse', c, 1, v * .09, .04, .06, { n: 8, sx: .065, sy: .045, sz: .15 }); k.boule('lisse', c, 1, v * .11, .16, -.02, { n: 8, sx: .085, sy: .12, sz: .11 }); }
  k.boule('lisse', c, 1, 0, .32, 0, { n: 12, sx: .18, sy: .24, sz: .165 }); k.boule('lisse', c, .07, 0, .16, -.16, { n: 7 });
  if (gilet) { k.boule('tissu', gilet, 1, 0, .34, .004, { n: 12, sx: .19, sy: .15, sz: .176 }); for (let i = 0; i < 3; i++) k.boule('metal', '#f0bf3e', .018, 0, .28 + i * .06, .178 - abs(i - 1) * .012, { n: 5 }); }
  if (noeud) for (const v of [-1, 1]) k.cone('tissu', noeud, .05, .1, 5, v * .055, .51, .13, { rz: v * PI / 2 });
  k.boule('lisse', c, 1, 0, .66, .02, { n: 12, sx: .16, sy: .15, sz: .155 }); k.boule('lisse', c, 1, 0, .62, .13, { n: 9, sx: .1, sy: .075, sz: .08 }); k.boule('lisse', '#f08aa0', .022, 0, .65, .205, { n: 5 }); for (const v of [-1, 1]) { if (o.dort) k.boite('lisse', '#3a2c2a', .06, .012, .012, v * .075, .7, .145, 0, 0, v * .25); else { k.boule('lisse', '#ffffff', .042, v * .075, .71, .125, { n: 7 }); k.boule('lisse', yeux, .024, v * .078, .71, .158, { n: 6 }); } k.boite('lisse', '#fffdf6', .022, .04, .012, v * .014, .575, .2); }
  oreilles.forEach((a, i) => { const v = i ? -1 : 1; k.penche(v * .07, .78, 0, -.1, 0, -a, () => { k.boule('lisse', c, 1, 0, .2, 0, { n: 8, sx: .05, sy: .22, sz: .028 }); k.boule('lisse', c2, 1, 0, .2, .016, { n: 6, sx: .028, sy: .17, sz: .018 }); }); });
  if (o.paille) for (let i = 0; i < 7; i++) perche(k, '#e8c95a', [0, .8, 0], [sin(i * 1.9) * .13, .9 + .05 * cos(i * 2.7), cos(i * 1.9) * .1], .008, .006, 'lisse', 3);
  for (const [v, M, f] of [[1, d, o.tient], [-1, g, o.porte]]) { const E = [v * .15, .44, .02]; perche(k, gilet && o.manche ? o.manche : c, E, M, .045, .034, 'lisse', 6); k.boule('lisse', c, .045, ...M, { n: 6 }); if (f) k.dans(M[0], M[1], M[2], 0, 1, () => f(k)); }
}
const tasse = (k, c = '#fffaf0', c2 = '#6fb4ea') => { k.cyl('lisse', c, .05, .034, .055, 9, 0, 0, 0); k.cyl('lisse', '#8a5a34', .042, .042, .006, 9, 0, .05, 0); k.cyl('lisse', c2, .051, .047, .014, 9, 0, .03, 0); k.tore('lisse', c, .024, .008, .055, .03, 0, { n: 7 }); };
const theiere = (k, c, c2 = '#f0bf3e', s = 1) => k.dans(0, 0, 0, 0, s, () => { k.tour('lisse', c, [[.07, 0], [.13, .04], [.15, .11], [.12, .18], [.06, .2]], 12); k.boule('lisse', c2, .028, 0, .225, 0, { n: 6 }); k.add('lisse', tuyau([[.1, .07, 0], [.2, .1, 0], [.24, .2, 0]], [.035, .018], { n: 6, rad: 6 }), c); k.tore('lisse', c, .06, .014, -.15, .11, 0, { n: 8 }); k.tore('lisse', c2, .151, .01, 0, .11, 0, { rx: PI / 2, n: 12 }); });
const chaise = (k, c, x, z, ry, h = .34, dos = .5) => k.dans(x, 0, z, ry, 1, () => { k.boite('bois', c, .36, .05, .36, 0, h - .05, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', c, .045, h - .05, .045, a * .15, 0, b * .15); k.boite('bois', c, .36, dos, .045, 0, h, -.16); });
/* --- Le thé : la longue table, le chapelier au chapeau trop grand, le lièvre ébouriffé, le loir dans sa théière, la fillette en robe bleue --- */
export function the(k) {
  const L = 2.3, P = .78, H = .44;
  k.boite('bois', '#8a5a34', L - .1, .05, P - .08, 0, H - .05, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('bois', '#6a4430', .07, H - .05, .07, a * (L / 2 - .2), 0, b * (P / 2 - .14)); k.boite('tissu', '#fffaf0', L, .025, P, 0, H, 0);
  for (let i = 0; i < 9; i++) { const x = -L / 2 + (i + .5) * L / 9; for (const v of [-1, 1]) k.plaque('tissu', i % 2 ? '#f48fb1' : '#8fd0e8', [[-L / 18, 0], [L / 18, 0], [L / 18, -.2], [0, -.28], [-L / 18, -.2]], .012, x, H + .01, v * (P / 2 + .004)); }
  const Y = H + .025;
  k.dans(-.72, Y, .12, .5, 1, () => theiere(k, '#f48fb1')); k.dans(.82, Y, -.08, 2.4, 1, () => theiere(k, '#8fd0e8', '#f0bf3e', .9)); k.dans(-.2, Y, -.2, .3, 1, () => { for (let i = 0; i < 5; i++) k.penche(.03 * sin(i * 2.1), i * .052, .02 * cos(i * 1.7), .1 * sin(i * 3), i, .12 * cos(i * 2), () => tasse(k, '#fffaf0', ['#f48fb1', '#8fd0e8', '#f0bf3e'][i % 3])); });
  for (const [x, z] of [[-1.0, -.16], [-.48, .22], [.28, .24], [1.0, .2], [.5, -.24]]) k.dans(x, Y, z, x * 3, 1, () => { k.cyl('lisse', '#fffaf0', .075, .05, .012, 10); k.dans(0, .012, 0, 0, 1, () => tasse(k)); });
  /* le gâteau du non-anniversaire */
  k.dans(.12, Y, -.02, 0, 1, () => { k.cyl('lisse', '#fffaf0', .2, .16, .02, 14); k.cyl('lisse', '#f7d9a8', .16, .16, .1, 14, 0, .02); k.cyl('lisse', '#f48fb1', .165, .165, .03, 14, 0, .12); k.cyl('lisse', '#fffaf0', .1, .1, .08, 12, 0, .15); k.cyl('lisse', '#8fd0e8', .105, .105, .025, 12, 0, .23); for (let i = 0; i < 6; i++) k.boule('lisse', '#d8262c', .024, sin(i * TAU / 6) * .13, .16, cos(i * TAU / 6) * .13, { n: 5 }); k.cyl('lisse', '#fffaf0', .012, .012, .1, 5, 0, .25); eclat(k, 2.2, () => k.boule('lumineux', '#ffd05a', .022, 0, .37, 0, { n: 5, sy: 1.5 })); });
  /* la grosse théière du loir, couvercle soulevé */
  k.dans(.56, Y, .08, -.4, 1, () => { theiere(k, '#b79ae8', '#f0bf3e', 1.5); k.boule('lisse', '#b9a898', .085, 0, .34, .02, { n: 9 }); for (const v of [-1, 1]) { k.boule('lisse', '#b9a898', .04, v * .07, .41, 0, { n: 6, sz: .4 }); k.boule('lisse', '#f0a8b4', .024, v * .07, .41, .012, { n: 5, sz: .4 }); k.boite('lisse', '#3a2c2a', .035, .008, .01, v * .035, .35, .096, 0, 0, v * .3); } k.boule('lisse', '#f08aa0', .016, 0, .325, .1, { n: 5 }); k.penche(-.02, .46, -.08, -.6, 0, .2, () => { k.cyl('lisse', '#b79ae8', .1, .12, .03, 12); k.boule('lisse', '#f0bf3e', .04, 0, .05, 0, { n: 6 }); }); });
  /* les convives */
  quidam(k, -.55, 0, -.72, .12, { s: 1.16, ch: 2, coif: 'fou', nez: 'long', humeur: 'rire', haut: { t: 'costume', c: '#7a4fa8', c2: '#f0bf3e' }, bas: { c: '#3f8a5a' }, pieds: '#5a3c28', chapeau: coiffe(chapelier(), q => { for (const v of [-1, 1]) q.cone('tissu', '#e84f6c', .5, .9, 5, v * .5, -1.25, .8, { rz: v * PI / 2 }); q.boule('tissu', '#e84f6c', .22, 0, -1.25, .82, { n: 6 }); }), d: [.3, 1.02, .1], g: [-.16, .66, .3],
    tient: q => q.penche(0, .02, 0, 0, 0, 1.1, () => theiere(q, '#ffd05a', '#e84f6c', .8)), porte: q => q.dans(0, .02, 0, 0, 1.2, () => tasse(q)) });
  k.dans(.78, 0, -.62, -.25, 1.34, () => lapin(k, { c: '#b9824e', c2: '#f0c8a8', gilet: '#3f8a5a', noeud: '#f0bf3e', yeux: '#2a2024', paille: true, oreilles: [.75, -.2], d: [.26, .66, .1], g: [-.2, .5, .2], tient: q => q.penche(0, .03, 0, 0, 0, -.7, () => tasse(q, '#fffaf0', '#f48fb1')), porte: q => q.dans(0, .03, 0, 0, 1, () => { q.cyl('lisse', '#fffaf0', .07, .05, .01, 9); q.boule('lisse', '#e8b05a', .04, 0, .03, 0, { n: 6, sy: .6 }); }) }));
  chaise(k, '#c24256', -1.52, .05, PI / 2, .36, .62); chaise(k, '#3f8a5a', 1.5, -.05, -PI / 2, .34, .9);
  quidam(k, -1.5, .36, .05, PI / 2, { s: 1.22, enfant: true, corps: 'f', ch: 4, coif: 'long', humeur: 'oh', haut: { t: 'robe', c: '#5aa8ea' }, ceinture: '#ffffff', collants: '#ffffff', pieds: '#1c1a24', jambes: 'assis', d: 'devant', g: 'genou', tient: q => q.dans(0, .02, 0, 0, 1.1, () => tasse(q)),
    chapeau: q => { q.tore('tissu', '#1c1a24', 1.0, .09, 0, .1, -.02, { arc: PI, n: 12 }); for (const v of [-1, 1]) q.cone('tissu', '#1c1a24', .2, .4, 4, v * .22, 1.08, 0, { rz: v * PI / 2 }); }, dos: q => { for (const v of [-1, 1]) q.cone('tissu', '#ffffff', .07, .16, 4, v * .09, -.2, -.03, { rz: v * PI / 2 }); q.boite('tissu', '#ffffff', .05, .2, .02, .03, -.42, -.03, 0, 0, .2); } });
}
/* --- Une carte à jouer sur pattes : o = { pique, n, d, g, tient, porte, peur } --- */
function carte(k, o = {}) {
  const { pique = false, d = [.26, .36, .08], g = [-.26, .36, .08] } = o, c = pique ? '#1c1a24' : '#d8262c';
  for (const v of [-1, 1]) { perche(k, '#1c1a24', [v * .08, .24, 0], [v * .09, .03, 0], .02, .018, 'lisse', 5); k.boite('lisse', '#1c1a24', .06, .03, .12, v * .09, 0, .02); }
  k.boite('lisse', '#fffdf6', .4, .56, .03, 0, .22, 0); k.boite('lisse', c, .42, .02, .034, 0, .22, 0); k.boite('lisse', c, .42, .02, .034, 0, .76, 0);
  for (const f of [1, -1]) k.penche(0, 0, 0, 0, f > 0 ? 0 : PI, 0, () => { signe(k, .1, pique, 0, .5, .016, c); for (const [x, y] of [[-.14, .7], [.14, .32]]) signe(k, .036, pique, x, y, .016, c); });
  k.boule('lisse', '#f0bd98', .085, 0, .87, 0, { n: 9 }); for (const v of [-1, 1]) k.boule('lisse', '#1c1418', .014, v * .03, .885, .078, { n: 4 }); k.boule('lisse', '#1c1418', .02, 0, .84, .08, { n: 5, sy: o.peur ? 1.3 : .4 }); k.cone('tissu', c, .09, .1, 4, 0, .94, 0, { ry: PI / 4 });
  for (const [v, M, f] of [[1, d, o.tient], [-1, g, o.porte]]) { perche(k, '#fffdf6', [v * .2, .6, 0], M, .022, .02, 'lisse', 5); k.boule('lisse', '#f0bd98', .03, ...M, { n: 5 }); if (f) k.dans(M[0], M[1], M[2], 0, 1, () => f(k)); }
}
const pinceau = k => { perche(k, '#d9b77a', [0, -.12, 0], [.04, .22, .02], .012, .012, 'bois', 4); k.boule('lisse', '#d8262c', .035, .045, .25, .022, { n: 5, sy: 1.5 }); };
const pot = k => { k.cyl('metal', '#bcc5d3', .08, .07, .13, 9, 0, -.17, 0); k.cyl('lisse', '#d8262c', .072, .072, .01, 9, 0, -.045, 0); k.tore('metal', '#8f99ab', .08, .006, 0, -.04, 0, { arc: PI, n: 8 }); k.boite('lisse', '#d8262c', .03, .1, .006, .05, -.14, .07); };
/* Les jardiniers, au pied de l'arche (repère de l'arche : z vers le visiteur) */
export function jardiniers(k) {
  k.dans(-.82, 0, .42, PI - .75, 1.15, () => carte(k, { pique: true, d: [.3, .8, .16], g: [-.24, .34, .1], tient: pinceau, porte: pot }));
  k.dans(.84, 0, .5, .35, 1.15, () => carte(k, { peur: true, d: [.24, .4, .1], g: [-.3, .74, .1], tient: pot, porte: pinceau }));
  k.dans(.25, 0, .95, -.3, 1.05, () => carte(k, { pique: true, peur: true, d: [.3, .72, .05], g: [-.3, .72, .05] }));
  for (const [x, z] of [[-.4, .5], [.42, .78], [-.15, .7]]) k.cyl('lisse', '#d8262c', .09 - x * .05, .1, .008, 8, x, .012, z);
}
/* La reine rouge, au cœur du labyrinthe : sceptre au cœur, flamant sous le bras */
export function reine(k) {
  quidam(k, 0, 0, 0, .15, { s: 1.4, corps: 'g', femme: true, ch: 3, coif: 'chignon', humeur: 'fache', nez: 'rond', haut: { t: 'robe', c: '#c8242c', c2: '#f0bf3e' }, cape: '#1c1a24', pieds: '#1c1a24', chapeau: couronne('#f0bf3e'), d: [.3, .95, .2], g: [-.16, .52, .14],
    tient: q => { perche(q, '#f0bf3e', [0, -.25, 0], [0, .3, 0], .018, .018, 'metal', 5); q.plaque('lisse', '#d8262c', coeur(.13), .05, 0, .42, -.025); },
    porte: q => { q.boule('lisse', '#ff8fb4', 1, -.06, .0, .0, { n: 9, sx: .1, sy: .12, sz: .17 }); q.add('lisse', tuyau([[-.06, .02, .14], [-.07, -.1, .3], [-.06, -.4, .34], [-.06, -.62, .3]], [.035, .026], { n: 9, rad: 6 }), '#ff8fb4'); q.boule('lisse', '#ff8fb4', .05, -.06, -.64, .3, { n: 6 }); q.cone('lisse', '#1c1a24', .03, .1, 5, -.06, -.7, .36, { rx: 2.2 }); for (const v of [-1, 1]) perche(q, '#f08aa0', [-.06 + v * .03, .0, -.12], [-.06 + v * .05, .12, -.48], .012, .01, 'lisse', 4); },
    dos: q => q.plaque('lisse', '#f0bf3e', coeur(.07), .012, 0, .0, -.105, { ry: PI }) });
}
/* Le lapin blanc : il bondit sur place, la grosse montre au poing */
export function lapinBlanc() {
  const g = un(k => k.dans(0, 0, 0, 0, 1.3, () => lapin(k, { gilet: '#c8242c', noeud: '#3f6fb0', d: [.24, .6, .2], g: [-.2, .34, .12], tient: q => { q.cyl('metal', '#f0bf3e', .11, .11, .03, 14, .02, .06, .03, { rx: PI / 2 }); q.cyl('lisse', '#fffdf6', .09, .09, .034, 14, .02, .06, .034, { rx: PI / 2 }); q.boite('lisse', '#1c1a24', .012, .07, .01, .02, .06, .055); q.boite('lisse', '#1c1a24', .05, .012, .01, .045, .06, .055); q.boule('metal', '#f0bf3e', .025, .02, .185, .03, { n: 5 }); q.add('metal', tuyau([[.02, .2, .03], [-.1, .0, .05], [-.2, -.22, .0]], .008, { n: 6, rad: 4 }), '#f0bf3e'); } })));
  const G = new THREE.Group(); G.add(g); G.userData.vif = true;
  return { groupe: G, maj(t) { const a = t * 3.2, h = abs(sin(a)); g.position.y = .28 * h; g.position.z = .5 * sin(a * .25); g.rotation.x = .16 * cos(a) * (sin(a) > 0 ? 1 : -1); g.rotation.z = .06 * sin(a * .5); } };
}
/* L'arbre du chat, son terrier au pied (repère : la branche part vers +x) */
export function arbreChat(k) {
  k.add('ecorce', tuyau([[0, -.2, 0], [.05, .7, 0], [-.04, 1.4, 0], [.02, 2.1, -.05]], [.2, .1], { n: 8, rad: 8 }), '#6a4438'); k.add('ecorce', tuyau([[0, 1.25, 0], [.5, 1.5, .08], [1.1, 1.52, .12], [1.55, 1.7, .1]], [.1, .045], { n: 8, rad: 7 }), '#6a4438'); k.add('ecorce', tuyau([[0, 1.7, 0], [-.45, 2.05, -.1], [-.8, 2.5, -.1]], [.08, .04], { n: 6, rad: 6 }), '#6a4438');
  for (const [x, y, z, r, c] of [[.05, 2.75, -.1, .8, '#8c52dd'], [-.75, 2.7, -.1, .6, '#a86ff0'], [.8, 2.6, -.25, .62, '#a86ff0'], [.1, 3.3, 0, .55, '#c79aff'], [1.5, 2.05, .05, .36, '#8c52dd']]) k.boule('feuille', c, r, x, y, z, { n: 9, sy: .82 });
  /* le terrier entre les racines */
  for (const a of [-1, 1]) k.add('ecorce', tuyau([[a * .1, .3, .12], [a * .3, .12, .4], [a * .42, -.05, .68]], [.09, .04], { n: 6, rad: 6 }), '#6a4438'); k.boule('terre', '#8a6a48', 1, 0, 0, .45, { n: 9, sx: .36, sy: .12, sz: .32 }); k.boule('lisse', '#17121a', 1, 0, .1, .42, { n: 9, sx: .2, sy: .17, sz: .16 });
}
export const BRANCHE = [.88, 1.6, .12];
export function chat() {
  const R = '#f08ad0', V = '#8a3fb0', corps = un(k => { k.boule('lisse', R, 1, .1, .2, 0, { n: 12, sx: .42, sy: .2, sz: .2 }); for (let i = 0; i < 5; i++) k.tore('lisse', V, .2 * Math.sqrt(1 - ((i - 2) * .16 / .42) ** 2) + .004, .03, .1 + (i - 2) * .16, .2, 0, { ry: PI / 2, n: 12 });
    k.boule('lisse', R, .23, -.3, .34, .16, { n: 12, sy: .9 }); for (const v of [-1, 1]) { k.cone('lisse', R, .08, .16, 4, -.3 + v * .15, .5, .14, { rz: -v * .3 }); k.boule('lisse', R, 1, -.3 + v * .2, .1, .2, { n: 7, sx: .07, sy: .06, sz: .12 }); } k.boule('lisse', '#f6c0e6', .06, -.3, .3, .37, { n: 6 }); k.boule('lisse', V, .025, -.3, .33, .42, { n: 5 });
    k.add('lisse', tuyau([[.48, .18, 0], [.7, .1, .06], [.74, -.3, .1], [.6, -.6, .1], [.72, -.72, .1]], [.07, .05], { n: 12, rad: 7 }), R); for (let i = 0; i < 4; i++) k.tore('lisse', V, .07, .022, .735 - (i > 1 ? (i - 1) * .06 : 0), -.05 - i * .16, .09, { rx: PI / 2, n: 8 }); }),
    sourire = mobile(k => eclat(k, 2.4, () => { const P = []; for (let i = 0; i <= 12; i++) { const a = PI + i / 12 * PI; P.push([.2 * cos(a), .13 * sin(a) + .06]); } for (let i = 12; i >= 0; i--) { const a = PI + i / 12 * PI; P.push([.2 * cos(a), .05 * sin(a) + .06]); } k.plaque('lumineux', '#fffdf0', P, .02, -.3, .26, .375); for (const v of [-1, 1]) { k.boule('lumineux', '#f6e14a', .05, -.3 + v * .09, .42, .34, { n: 7, sy: 1.2 }); k.boule('lisse', '#1c1418', .02, -.3 + v * .09, .42, .385, { n: 5, sy: 1.8 }); } }), { fondre: {} }), G = new THREE.Group(); G.add(corps, sourire); G.userData.vif = true;
  return { groupe: G, maj(t) { const u = (t % 11) / 11; corps.visible = u < .62 || (u > .66 && u < .68) || (u > .96 && u < .975); corps.rotation.z = .03 * sin(t * 1.3); sourire.position.y = .012 * sin(t * 2); } };
}
