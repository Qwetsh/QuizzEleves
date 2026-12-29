/* L'ACADÉMIE (le phare) : un rocher, une tour-horloge coiffée d'un chapeau d'ardoise dont la pointe porte la lune, une bibliothèque en pile de livres géants, la verrière du goûter servie par des théières volantes, l'observatoire.
   Repère : le dessus du rocher est à y = 0, façade vers +z. */
import { THREE, PI, TAU, sin, cos, abs, max, min, mix, lisse, hasard, hach, coul, allege, M, rev, baie, barre, perche, tronc, marches, chapeau, fenetre, porte, lanterne, anneauF, etoile, mobile, sous, nappe, geo, garde } from './base.js';
import { rocher } from '../../socle/index.js';
import { mage, livre, tasse, CLUBS } from './gens.js';
export const TOUR = [-1.5, -1.0], RT = 1.22, CADRAN = 5.0, LIVRES = [3.55, -.7];
export const roc = (k, c, r, x, y, z, g, t = {}) => k.add('roche', garde('hp-roc' + g % 4, () => rocher(g % 4 + 1, allege() ? 1 : 3)), c, { x, y, z, ry: g, sx: r * (t.sx ?? 1), sy: r * (t.sy ?? 1), sz: r * (t.sz ?? 1) });
/* Le rocher : blocs serrés tout autour du plateau, plus hauts devant */
export function rochers(k) {
  const r = hasard(12); for (let i = 0; i < 30; i++) { const a = i / 30 * TAU, x = cos(a) * 6.0, z = sin(a) * 3.65; if (z > 2.4 && abs(x - .3) < 1.5) continue; const q = r(.62, 1.05); roc(k, ['#a79a94', '#8f8590', '#b7a898'][i % 3], q, x, -.95 + r(-.1, .15), z, i, { sy: 1.25 }); if (z > -1 && i % 2) roc(k, '#9b8f8c', q * .6, cos(a) * 6.7, -1.75, sin(a) * 4.25, i + 3, {}); }
  k.cyl('pierre', M.miel2, 5.75, 5.85, .3, 40, 0, -.24, 0, { sz: .6 });
}
/* L'escalier d'honneur et ses deux socles : une gargouille est partie en pause goûter */
export function perron(k) {
  k.pousse(.3, -2.05, 2.95); for (let i = 0; i < 11; i++) k.boite('pierre', i % 2 ? M.miel : M.miel3, 1.9 + i * .07, .2 * (11 - i), .3, 0, 0, i * .27 - .05); for (const v of [-1, 1]) { k.boite('pierre', M.miel2, .3, 2.35, 1.3, v * 1.22, 0, .45); k.boite('pierre', M.miel3, .42, .1, 1.42, v * 1.22, 2.35, .45); k.boite('pierre', M.miel2, .34, 1.35, 1.3, v * 1.34, 0, 1.75); k.boite('pierre', M.miel3, .46, .1, 1.42, v * 1.34, 1.35, 1.75); k.boite('pierre', M.miel, .56, 1.0, .56, v * 1.55, 0, 2.85); k.boite('pierre', M.miel3, .68, .1, .68, v * 1.55, 1.0, 2.85); lanterne(k, v * 1.22, 2.45, 1.0, 1.1); }
  k.tire();
}
/* La gargouille : trapue, petites ailes, grandes oreilles, air bourru */
export function gargouille(k, assise = true, the = false) {
  const g = '#a39cab', g2 = '#867e92'; k.boule('pierre', g, .2, 0, .24, 0, { n: 10, sy: 1.15 }); k.boule('pierre', g, .17, 0, .56, .05, { n: 10, sx: 1.12 }); k.boule('pierre', g2, .09, 0, .5, .19, { n: 8, sx: 1.3, sy: .8 });
  for (const v of [-1, 1]) { k.cone('pierre', g, .075, .24, 6, v * .17, .6, 0, { rz: -v * .9 }); k.cone('pierre', '#efe4cc', .022, .07, 5, v * .05, .5, .25); k.boule('lisse', '#ffd84a', .032, v * .065, .59, .2, { n: 7 }); k.boule('lisse', '#221a22', .015, v * .065, .59, .23, { n: 5 }); barre(k, 'pierre', g2, [v * .02, .625, .215], [v * .12, .66, .17], .035, .03); k.boule('pierre', g, .1, v * .16, .1, .12, { n: 7, sz: 1.5, sy: .8 }); k.cone('pierre', g2, .05, .12, 5, v * .11, .68, 0, { rz: -v * .35 });
    k.plaque('pierre', g2, [[0, 0], [v * .16, .2], [v * .36, .26], [v * .3, .1], [v * .34, -.04], [v * .22, -.02], [v * .18, -.12]], .035, v * .1, .38, -.14, { ry: v * .35 }); perche(k, g, [v * .17, .38, .04], the && v > 0 ? [.2, .4, .24] : [v * .19, .14, .2], .055, .045, 'pierre', 6); }
  if (the) k.dans(.2, .43, .27, 0, 1.6, () => tasse(k));
}
export function pause(k) { // sur le socle de gauche, la fidèle ; au pied de l'autre, celle qui prend son goûter, les pieds dans une bassine
  k.dans(-1.25, -.95, 5.8, .2, 1.1, () => gargouille(k)); k.dans(1.85, -.95, 5.8, 0, 1, () => { k.cyl('bois', M.bois, .012, .012, .3, 5, 0, 0, 0); k.cyl('lisse', '#fff3d6', .15, .15, .025, 14, 0, .4, 0, { rx: PI / 2 }); k.dans(-.03, .345, .03, 0, 2.0, () => tasse(k)); });
  k.dans(2.75, -1.95, 6.0, -.35, 1.1, () => { k.boite('bois', M.boisC, .5, .05, .42, 0, .26, 0); for (const v of [-1, 1]) { barre(k, 'bois', M.bois, [v * .22, 0, .2], [v * .22, .28, -.18], .04); barre(k, 'bois', M.bois, [v * .22, 0, -.2], [v * .22, .28, .18], .04); barre(k, 'bois', M.bois, [v * .22, .28, -.2], [v * .22, .78, -.3], .04); } k.boite('tissu', M.rouge, .44, .4, .03, 0, .38, -.255, 0, -.18); k.dans(0, .3, 0, 0, .98, () => gargouille(k, true, true)); k.cyl('planches', M.boisC, .27, .22, .18, 12, 0, 0, .46); anneauF(k, 'metal', '#5a5668', .255, .014, 0, .13, .46, { rx: PI / 2 }); k.cyl('lisse', '#8fd8e8', .24, .24, .02, 12, 0, .15, .46); });
}
const cordon = (k, r, y, e = .07) => rev(k, 'platre', M.miel3, [[r, y], [r + e, y + .03], [r + e, y + .09], [r, y + .13]], 24);
/* La tour-horloge, un rien penchée, encorbellement et chapeau tordu */
export function tourHorloge(k) {
  k.penche(TOUR[0], 0, TOUR[1], 0, 0, .028, () => {
    rev(k, 'pierre', M.miel, [[RT + .3, 0], [RT + .16, .5], [RT, .9], [RT - .06, 3.4], [RT + .22, 3.85], [RT + .24, 6.3], [RT + .32, 6.42]], 28); cordon(k, RT + .12, .62, .1); cordon(k, RT - .05, 2.1); cordon(k, RT + .22, 3.86, .1); cordon(k, RT + .24, 6.2, .12);
    for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; k.boite('platre', M.miel3, .13, .34, .2, sin(a) * (RT + .1), 3.42, cos(a) * (RT + .1), a, -.5); }
    for (const [a, y, l, h] of [[-.55, 2.5, .34, .42], [.5, 2.5, .34, .42], [1.35, 2.75, .3, .4], [-1.4, 1.3, .3, .42], [1.3, 1.2, .3, .42], [-1.55, 4.7, .42, .6], [1.95, 4.7, .42, .6]]) { const r = y > 3.8 ? RT + .23 : RT - .03; k.dans(sin(a) * r, y, cos(a) * r, a, 1, () => fenetre(k, l, h)); }
    { const z = RT + .2; k.cyl('platre', M.miel3, 1.32, 1.4, .2, 40, 0, CADRAN - .1, z, { rx: PI / 2 }); k.cyl('lisse', '#fff4d8', 1.16, 1.16, .06, 40, 0, CADRAN - .03, z + .12, { rx: PI / 2 }); k.tore('metal', M.or, 1.2, .06, 0, CADRAN, z + .13, { n: 44 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 3 === 0; if (q) etoile(k, 'lisse', M.violet, .13, sin(a) * .97, CADRAN + cos(a) * .97, z + .16, .03, { rz: -a }); else k.boite('lisse', M.nuit, .05, .17, .02, sin(a) * .99, CADRAN + cos(a) * .99 - .085, z + .16, 0, 0, -a); } }
    chapeau(k, M.ardoise, RT + .28, 3.3, 1.15, .1, { y: 6.5, bord: .5, n: 30, nu: 18, tombe: .55 }); rev(k, 'metal', M.or, [[RT + .24, 6.78], [RT + .1, 7.02]], 26);
    for (const v of [-1, 1]) k.dans(v * .62, 7.0, RT * .82, v * .55, .8, () => { k.boite('platre', M.miel, .5, .55, .5, 0, 0, -.12); fenetre(k, .28, .24, 0, .08, .14, { appui: false }); k.prisme('ardoise', M.ardoise2, .72, .42, .72, 0, .53, -.1); });
  });
}
/* La bibliothèque : cinq livres géants empilés de travers, percés de fenêtres ; le bouton de porte est un marque-page */
export function bibliotheque(k) {
  const L = [['#b8433c', 2.7, .98, 2.1, .06], ['#2b7f86', 2.35, .9, 1.95, -.2], ['#e0a23c', 2.55, .82, 1.8, .14], ['#6a4bb0', 2.1, .92, 1.75, -.1], ['#3f7d4b', 2.3, .66, 1.6, .28]]; let y = .02;
  k.boite('pierre', M.miel2, 3.1, .35, 2.5, LIVRES[0], -.3, LIVRES[1]); k.pousse(LIVRES[0], 0, LIVRES[1]);
  L.forEach(([c, l, h, p, ry], i) => { k.dans((i % 2 ? .08 : -.06), y, 0, ry, 1, () => { // tranche vers la gauche et l'avant : le dos bombé regarde le joueur
    const e = .09; k.boite('lisse', c, l, e, p, 0, 0, 0); k.boite('lisse', c, l, e, p, 0, h - e, 0); k.boite('platre', '#f6e7c4', l - .22, h - 2 * e, p - .2, 0, e, -.04); for (let j = 1; j < 5; j++) for (const v of [-1, 1]) k.boite('lisse', '#d9bf8c', .012, .012, p - .24, v * (l / 2 - .108), e + (h - 2 * e) * j / 5, -.04);
    k.add('lisse', garde('hp-dos', () => { const g = new THREE.CylinderGeometry(.5, .5, 1, 14, 1, false, -PI / 2, PI); g.rotateZ(PI / 2); g.rotateX(-PI / 2 + PI / 2); return g; }), c, { y: h / 2, z: p / 2 - .04, sx: l, sy: h, sz: .34 }); for (const v of [-1, 1]) for (const q of [.86, .72]) k.boite('metal', M.or, .05, h * .94, .1, v * l * .5 * q, h * .03, p / 2 + .06);
    if (i === 0) porte(k, .5, .5, .0, .05, p / 2 + .14, { c: '#7a4a2c' }); else for (const v of i % 2 ? [-1, 1] : [-1, 0, 1]) fenetre(k, .3, h * .3, v * l * .24, h * .28, p / 2 + .13); if (i === 0) for (const v of [-1, 1]) fenetre(k, .3, .26, v * .75, .32, p / 2 + .13);
  }); y += h; });
  k.boite('tissu', M.rouge, .22, 1.3, .03, 1.0, y - 2.2, .98, .1); k.dans(.1, y, 0, 0, 1, () => { chapeau(k, M.ardoise2, .82, 1.5, -.35, 0, { bord: .3, y: .5 }); rev(k, 'platre', M.miel, [[.8, 0], [.76, .5]], 18); for (const a of [-.6, .1, .8]) k.dans(sin(a) * .79, .1, cos(a) * .79, a, 1, () => fenetre(k, .26, .16, 0, 0, 0, { croix: false })); }); k.tire(); return y;
}
/* L'observatoire : dôme de cuivre fendu */
export function observatoire(k) {
  k.penche(-4.55, 0, -.35, 0, 0, .05, () => { rev(k, 'pierre', M.miel, [[1.12, 0], [1.0, .5], [.92, 2.5], [1.08, 2.8], [1.08, 3.35]], 24); cordon(k, .98, .5); cordon(k, 1.06, 3.2, .1); for (const [a, y] of [[-.5, 1.4], [.45, 1.4], [0, 2.1], [-1.4, 1.8]]) k.dans(sin(a) * .97, y, cos(a) * .97, a, 1, () => fenetre(k, .32, .4)); k.dans(0, 0, 1.03, 0, 1, () => porte(k, .5, .62, 0, .06, .06, { c: M.sarcelle })); });
}
/* Le corps de logis, derrière la verrière, et les tourelles */
export function logis(k) {
  k.boite('pierre', M.miel, 7.2, 2.5, 2.1, -.5, 0, -1.5); k.boite('platre', M.miel3, 7.35, .12, 2.25, -.5, 2.42, -1.5); k.prisme('ardoise', M.ardoise, 2.7, 1.5, 7.5, -.5, 2.5, -1.5, PI / 2); for (const x of [.6, 1.5]) k.dans(x, 2.6, -.55, 0, 1, () => { k.boite('platre', M.miel, .5, .6, .7, 0, 0, -.2); fenetre(k, .28, .26, 0, .1, .16); k.prisme('ardoise', M.ardoise2, .72, .42, .95, 0, .58, -.15); });
  for (const x of [-3.3, -2.9, 1.1, 1.9]) fenetre(k, .4, .6, x, 1.2, -.44); for (const [x, h] of [[.2, 4.6], [2.05, 4.4]]) { k.boite('pierre', M.miel2, .36, h - 2.6, .36, x, 2.6, -1.9); k.boite('platre', M.miel3, .46, .1, .46, x, h, -1.9); k.cyl('tuile', M.cuivre, .1, .13, .26, 8, x, h + .1, -1.9); }
  const tourelle = (x, z, r, h, c, inc, dx) => k.penche(x, 0, z, 0, 0, inc, () => { rev(k, 'pierre', M.miel, [[r + .1, 0], [r, .5], [r - .04, h - .6], [r + .13, h - .3], [r + .13, h]], 18); cordon(k, r + .1, h - .14, .06); for (const [a, y] of [[-.4, h - 1.3], [.5, h - 2.2], [0, h - .72 + .5 - .2]]) k.dans(sin(a) * (r + (y > h - .6 ? .12 : 0)), y, cos(a) * (r + (y > h - .6 ? .12 : 0)), a, 1, () => fenetre(k, .22, .28, 0, 0, 0, { croix: false })); const [px, py] = chapeau(k, c, r + .15, h * .3 + .7, dx, 0, { y: h + .12, bord: .22, n: 18 }); k.boule('metal', M.or, .08, px, py + .04, 0, { n: 7 }); });
  tourelle(-3.4, -2.2, .62, 5.6, M.ardoise2, .06, -.45); tourelle(1.55, -2.35, .56, 6.6, M.ardoise, -.05, .4); tourelle(5.05, -2.0, .46, 3.8, M.cuivre2, -.07, .3);
}
/* Passerelle couverte entre l'horloge et la bibliothèque : le palier du « quart » */
export function passerelle(k) {
  k.pousse(1.35, 4.62, -.35); k.boite('planches', M.bois, 2.6, .1, .7, .75, 0, 0); for (const v of [-1, 1]) { k.boite('bois', M.boisF, 2.6, .05, .05, .75, .42, v * .33); for (let i = 0; i < 8; i++) k.boite('bois', M.boisF, .04, .4, .04, -.45 + i * .345, .06, v * .33); } for (const x of [-.3, .8, 1.9]) barre(k, 'bois', M.boisF, [x, .02, 0], [x + .25, -.5, -.1], .07); k.tire();
  k.boite('planches', M.boisC, 1.0, .09, .7, 1.05, 4.93, .62); for (const x of [.65, 1.45]) barre(k, 'bois', M.boisF, [x, 4.95, .9], [x, 4.45, .05], .06); // le palier où l'on attend l'aiguille
}
/* La verrière du goûter : soubassement de pierre, arceaux de bronze, tables rondes, apprentis gourmands */
export const VERRIERE = [.35, 1.35, 5.4, 2.3];
export function verriere(k) {
  const [X, Z, L, P] = VERRIERE; k.pousse(X, 0, Z); k.boite('pierre', M.miel2, L + .1, .14, P + .1, 0, -.04, 0); k.boite('planches', M.boisC, L - .1, .04, P - .1, 0, .1, 0);
  for (const v of [-1, 1]) k.boite('pierre', M.miel, L * .5 - .55, .42, .14, v * (L * .25 + .27), .1, P / 2 - .05); for (const v of [-1, 1]) k.boite('pierre', M.miel, .14, .42, P, v * (L / 2 - .05), .1, 0);
  const arc = (y0, r) => Array.from({ length: 9 }, (_, i) => { const a = i / 8 * PI / 2; return [0, y0 + sin(a) * r, cos(a) * P * .95 - P / 2 + .05]; }), n = 9; for (let i = 0; i < n; i++) { const x = -L / 2 + .06 + i * (L - .12) / (n - 1); k.pousse(x, 0, 0); if (i !== 4) k.boite('metal', M.cuivre2, .06, .85, .06, 0, .5, P / 2 - .06); tronc(k, M.cuivre2, arc(1.3, 1.05), .035, .035, { n: 9, cotes: 5, matiere: 'metal' }); k.tire(); }
  for (const [y, z] of [[1.32, P / 2 - .05], [2.02, P * .95 * .72 - P / 2 + .08], [2.33, -P / 2 + .1]]) k.boite('metal', M.cuivre2, L, .06, .06, 0, y, z);
  k.add('verre', garde('hp-verriere', () => { const N = nappe((u, v) => { const a = v * PI / 2; return [(u - .5) * (5.4 - .1), 1.3 + sin(a) * 1.04, cos(a) * 2.3 * .95 - 1.1]; }, 1, 8, true); return N.toNonIndexed(); }), '#bfe4ff'); for (const v of [-1, 1]) k.boite('verre', '#bfe4ff', L * .5 - .6, .82, .02, v * (L * .25 + .27), .5, P / 2 - .05);
  for (const v of [-1, 1]) k.boule('metal', M.or, .09, v * (L / 2 - .06), 2.42, -P / 2 + .1, { n: 8 });
  const E = k.eclat; k.eclat = .85; k.boite('lumineux', '#ffdf9a', L - .4, 1.7, .03, 0, .35, -P / 2 + .12); k.eclat = E; for (let i = 0; i < 7; i++) k.boite('bois', M.bois, .1, 1.9, .06, -L / 2 + .3 + i * (L - .6) / 6, .12, -P / 2 + .15); for (const y of [1.05, 1.5]) { k.boite('bois', M.bois, L - .5, .04, .2, 0, y, -P / 2 + .22); for (let i = 0; i < 17; i++) { const x = -L / 2 + .45 + i * (L - .9) / 16; (i + (y > 1.2 ? 1 : 0)) % 3 ? k.cyl('lisse', ['#e58fb0', M.menthe, '#ffd36a', '#8fb8f0', M.rouge][i % 5], .05, .035, .09, 8, x, y + .04, -P / 2 + .23) : k.boule('lisse', ['#ef8fb4', M.sarcelle, M.ocre][i % 3], .085, x, y + .12, -P / 2 + .23, { n: 9, sy: .85 }); } }
  const T = [[-1.85, .05, M.rouge], [0, -.3, M.sarcelle], [1.85, .05, M.ocre]]; T.forEach(([x, z, c], i) => { k.pousse(x, .13, z); k.cyl('tissu', c, .5, .56, .3, 20, 0, .08, 0); k.cyl('tissu', M.lin, .51, .51, .03, 20, 0, .38, 0); for (let j = 0; j < 5; j++) { const a = j * 1.257 + i; k.dans(sin(a) * .34, .4, cos(a) * .34, a, 1.1, () => tasse(k)); } k.cyl('lisse', '#fff6e8', .16, .05, .03, 12, 0, .43, 0); for (let j = 0; j < 4; j++) k.boule('lisse', ['#e58fb0', '#f2c14e', '#a5714a', '#8fcf9a'][j], .06, sin(j * 1.57) * .07, .49, cos(j * 1.57) * .07, { n: 7 }); k.boule('lisse', M.rouge, .03, 0, .57, 0, { n: 5 }); k.tire(); });
  let j = 0; for (const [x, z] of T) for (const a of [-1.05, 1.05, PI + .55, PI - .55]) { if (j === 5 || j === 9) { j++; continue; } const px = x + sin(a) * .78, pz = z + cos(a) * .74; k.cyl('bois', M.bois, .11, .09, .2, 8, px, .13, pz); mage(k, px, .3, pz, a + PI, { s: .92, p: j * 5 % 6, ch: j * 3 % 7, coif: ['bol', 'nattes', 'pics', 'boucles', 'queue', 'long'][j % 6], c: ['#4a4f9c', '#5a3f7a', '#3d5a8a'][j % 3], echarpe: CLUBS[j % 6], jambes: 'assis', mine: ['rit', 'sourire', 'oh'][j % 3], d: j % 2 ? 'bouche' : 'lit', g: 'lit', tient: j % 2 ? tasse : null, hoche: .08 }); j++; }
  k.tire();
}
/* --- Ce qui bouge --- */
/* L'horloge : la grande aiguille est un escalier. Elle avance d'un cran toutes les 2,6 s ; un élève en retard pend au bout, un autre s'y cramponne à califourchon */
export function aiguilles(k) {
  const p = k.monde(TOUR[0] - .14, CADRAN + .01, TOUR[1] + RT + .5), g = sous(null, ...p), E = [[-.035, 0]], L = 1.95, long = mobile(q => {
    for (const v of [-1, 1]) { q.boite('bois', M.boisF, .05, L + .35, .06, v * .15, -.35, 0); q.boite('bois', M.boisC, .025, L - .2, .025, v * .15, .15, .3); for (let i = 0; i < 6; i++) q.boite('bois', M.boisC, .025, .025, .28, v * .15, .2 + i * .32, .15); } for (let i = 0; i < 12; i++) q.boite('planches', i % 2 ? M.boisC : '#cf9a64', .3, .035, .17, 0, .02 + i * .165, .04); q.cyl('metal', M.or, .2, .2, .12, 16, 0, 0, -.01, { rx: PI / 2 }); etoile(q, 'metal', M.or, .22, 0, L + .02, 0, .06); q.cyl('metal', M.or, .2, .2, .08, 14, 0, -.46, 0, { rx: PI / 2 });
    q.dans(0, .72, .3, 0, 1, () => q.penche(0, 0, 0, .1, 0, 0, () => mage(q, 0, -.08, 0, PI, { s: .95, c: '#5a3f7a', echarpe: [M.ocre, M.nuit], coif: 'pics', ch: 2, jambes: 'balai', d: 'tend', g: 'tend', mine: 'oh' })));
  }), court = mobile(q => { q.boite('metal', M.nuit, .11, .72, .04, 0, -.12, -.06); q.cone('metal', M.nuit, .16, .24, 4, 0, .58, -.06, { sz: .25 }); }, { ombre: false });
  const pendu = mobile(q => { mage(q, 0, -.94, 0, 0, { s: 1.02, c: '#4a4f9c', echarpe: [M.rouge, M.or], coif: 'boucles', ch: 0, p: 2, jambes: 'pendu', d: 'haut', g: 'haut', mine: 'oh', regard: .4, dos: b => { b.boite('lisse', '#a5613a', .19, .2, .09, 0, .36, -.15); b.boite('lisse', '#7a4428', .15, .09, .03, 0, .37, -.205); } }); }, { ombre: false }), bout = sous(long, 0, L - .08, .12, pendu);
  g.add(long, court); return { groupe: g, maj(t) { const d = 2.6, i = Math.floor(t / d), f = t / d - i, q = f < .16 ? 0 : 1, s = f < .16 ? 1 - (1 - f / .16) ** 3 : 1 + .06 * Math.exp(-(f - .16) * 14) * sin((f - .16) * 60) * q, a = -(i - 1 + s) * PI / 6; long.rotation.z = a; court.rotation.z = -(i + s) * PI / 72 - .8; bout.rotation.z = -a + .42 * Math.exp(-f * 2.4) * sin(f * 15); } };
}
/* La lune accrochée au chapeau : une pêcheuse d'étoiles */
export function lune(k, haut) {
  const p = k.monde(...haut), g = sous(null, ...p), corps = mobile(q => { q.cyl('metal', M.or, .012, .012, .42, 5, 0, -.42, 0); const P = [], n = 26, R1 = .92; for (let i = 0; i <= n; i++) { const a = -PI * 1.12 + i / n * PI * 1.24; P.push([cos(a) * R1, sin(a) * R1]); } for (let i = n; i >= 0; i--) { const a = -PI * 1.12 + i / n * PI * 1.24, u = i / n; P.push([cos(a) * R1 * .8 + .0, sin(a) * R1 * .66 + .16]); } q.dans(0, -.52, 0, 0, 1, () => { q.plaque('lisse', '#ffe08a', P, .2, 0, 0, 0, { bord: .05 }); q.boule('lisse', '#7a5230', .03, -.42, -.62, .16, { n: 6 }); q.boule('lisse', '#7a5230', .03, -.16, -.7, .16, { n: 6 }); for (let i = 0; i < 5; i++) { const a = -2.4 + i * .28; q.boule('lisse', '#c9822e', .014, -.3 + cos(a) * .16, -.62 + sin(a) * .13 , .165, { n: 5 }); } });
    q.tube('lisse', M.or, [[0, -.42, 0], [-.5, -.5, 0], [-.88, -.42, 0]], .014, 10, 5); q.tube('lisse', M.or, [[0, -.42, 0], [.5, -.5, 0], [.88, -.42, 0]], .014, 10, 5);
    mage(q, .16, -1.06, .06, .5, { s: .98, c: M.violet, c2: '#ffe7a8', prof: false, coif: 'nattes', ch: 4, chap: ['pointu', M.violet, '#ffe7a8'], jambes: 'assis', d: 'tend', g: 'bas', mine: 'sourire', hoche: .15 }); perche(q, M.bois, [.35, -.5, .36], [1.35, .12, 1.0], .016, .007, 'lisse', 5); }, { ombre: false }), E = [];
  const ligne = mobile(q => { q.cyl('lisse', '#fff6df', .006, .006, 2.3, 4, 0, -2.3, 0); }, { ombre: false }), prise = mobile(q => { const e = q.eclat; q.eclat = 1.6; etoile(q, 'lumineux', '#ffe27a', .2, 0, -.2, 0, .07); q.eclat = e; for (const v of [-1, 1]) q.boule('lisse', '#4a2c1c', .02, v * .055, -.17, .05, { n: 5 }); q.boule('lisse', '#8e3a38', .02, 0, -.24, .045, { n: 5 }); }, { ombre: false }), fil = sous(g, 1.35, .12, 1.0, ligne); const pr = sous(fil, 0, -2.3, 0, prise); g.add(corps);
  return { groupe: g, maj(t) { g.rotation.z = .045 * sin(t * .7); fil.rotation.z = -.09 * sin(t * .7 + .5); fil.rotation.x = .05 * sin(t * .9); pr.rotation.z = .5 * sin(t * 3.2) * (.35 + .65 * max(0, sin(t * .5))); pr.rotation.y = .6 * sin(t * 1.1); } };
}
/* Les théières volantes : elles font le tour des tables et s'inclinent pour servir */
export function theieres(k) {
  const g = [], p = k.monde(VERRIERE[0], 0, VERRIERE[1]), G = sous(null, ...p), forme = c => mobile(q => { q.boule('lisse', c, .13, 0, 0, 0, { n: 11, sy: .85 }); q.boule('lisse', '#fff6e8', .035, 0, .13, 0, { n: 6 }); anneauF(q, 'lisse', '#fff6e8', .075, .016, -.15, .01, 0, { n: 10 }); tronc(q, c, [[.1, -.03, 0], [.18, .02, 0], [.23, .1, 0]], .035, .018, { n: 5, cotes: 6, matiere: 'lisse' }); for (const v of [-1, 1]) q.plaque('lisse', '#ffffff', [[0, 0], [-.05, .12], [-.16, .16], [-.13, .05], [-.17, 0]], .012, -.0, .05, v * .11, { rx: v * .75 }); }, { ombre: false });
  ['#e58fb0', M.menthe, '#ffd36a', '#8fb8f0'].forEach((c, i) => { const o = forme(c); G.add(o); g.push(o); });
  return { groupe: G, maj(t) { g.forEach((o, i) => { const u = t * .28 + i * TAU / 4, sert = max(0, sin(u * 3)) ** 6; o.position.set(cos(u) * 2.05, 1.12 + .1 * sin(t * 1.7 + i * 2) - .12 * sert, sin(u) * .5); o.rotation.set(0, -u - PI / 2, -.55 * sert + .06 * sin(t * 2 + i)); }); } };
}
/* La lunette de l'observatoire : une paupière de cuivre, elle a sommeil */
export function lunette(k) {
  const p = k.monde(-4.68, 3.35, -.35), g = sous(null, ...p), dome = mobile(q => { q.dome('metal', '#5fae98', 1.12, 0, 0, 0, { n: 22 }); for (let i = 0; i < 8; i++) tronc(q, '#3f8a78', Array.from({ length: 6 }, (_, j) => { const b = j / 5 * PI / 2; return [sin(i * PI / 4 + .4) * cos(b) * 1.13, sin(b) * 1.13, cos(i * PI / 4 + .4) * cos(b) * 1.13]; }), .03, .03, { n: 6, cotes: 4, matiere: 'metal' }); q.boule('metal', M.or, .1, 0, 1.18, 0, { n: 8 }); q.boite('lisse', M.nuit, .5, .8, .1, 0, .15, .98, 0, -.3); }), tube = mobile(q => { q.cyl('metal', M.cuivre, .24, .2, 1.3, 16, 0, .3, 0); q.cyl('metal', M.or, .3, .3, .14, 16, 0, 1.55, 0); q.cyl('metal', M.or, .23, .23, .07, 16, 0, .9, 0); q.cyl('lisse', '#fffaf0', .26, .26, .03, 16, 0, 1.68, 0); q.cyl('lisse', '#3c7fc0', .15, .15, .02, 14, 0, 1.7, 0); q.cyl('lisse', '#1c1420', .075, .075, .02, 12, 0, 1.715, 0); q.boule('lisse', '#fff', .025, .06, 1.735, -.05, { n: 5 }); }, { ombre: false }), pau = mobile(q => { q.add('lisse', garde('hp-pau', () => new THREE.SphereGeometry(.31, 14, 6, 0, TAU, 0, PI / 2).toNonIndexed()), M.cuivre2, { rx: 0 }); }, { ombre: false });
  const T = sous(g, 0, .45, .35, tube), P = sous(tube, 0, 1.64, 0, pau); g.add(dome); return { groupe: g, maj(t) { g.rotation.y = .35 * sin(t * .13); T.rotation.x = .85 + .12 * sin(t * .21); const c = t % 9, f = c < 5 ? 0 : c < 7.5 ? lisse(5, 7.2, c) : 1 - lisse(7.5, 7.8, c); P.rotation.x = mix(-2.0, -.25, f); } };
}
/* Les fanions des clubs de l'Académie (tricot, tartes, cerfs-volants, sieste) */
export function fanions(k, V) { [[-4.6, 4.55, -.35, M.rouge, M.or], [-3.65, 7.95, -2.2, M.sarcelle, '#e8eef6'], [2.25, 9.3, -2.35, M.ocre, M.nuit], [5.5, 5.75, -2.0, M.vert, M.lilas]].forEach(([x, y, z, a, b], i) => { k.cyl('metal', M.or, .015, .02, .9, 5, x, y - .1, z); V.fanion(k, x, y + .62, z, 1.0, .34, a, b, i * 1.7); }); }
export function retardataires(k) { mage(k, .98, 4.98, .72, -.5, { s: .95, c: '#3d5a8a', echarpe: [M.sarcelle, '#e8eef6'], coif: 'queue', ch: 3, p: 1, d: 'leve', g: 'hanche', mine: 'fache', tient: q => { q.cyl('metal', M.or, .05, .05, .02, 10, 0, .02, .03, { rx: PI / 2 }); q.cyl('lisse', '#fff6e0', .04, .04, .022, 10, 0, .02, .034, { rx: PI / 2 }); } }); mage(k, 1.35, 4.98, .62, -.75, { s: .92, c: '#4a4f9c', echarpe: [M.vert, M.lilas], coif: 'bol', ch: 1, d: 'joues', g: 'joues', mine: 'oh' }); }
