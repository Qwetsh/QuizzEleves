/* LA COMTÉ : Cul-de-Sac, le trou de hobbit sous la colline, porte ronde vert vif au bouton de laiton planté au milieu, fenêtres rondes allumées, jardin fleuri, banc, cheminée qui fume dans l'herbe du toit ;
   la charrette du magicien gris chargée de fusées. Devant la route, Hobbitebourg : trous à portes jaune et bleue, potagers, citrouilles de concours ; le moulin et son pont de pierre en dos d'âne sur l'étang ;
   et au bord du champ de blé, le jardinier s'arrête : un pas de plus, et il n'aura jamais été si loin de chez lui. Son maître, devant, se retourne et l'attend. */
import { PI, TAU, sin, cos, abs, sqrt, bx, barre, perle, lum, acteur, monture, HEROS, hasard } from './communs.js';
import { fumee } from '../../socle/index.js';
import { tdTone, tdMaison, tdBag, tdPotager, tdMoulin, tdPaille } from './maquette.js';
const V1 = '#5fb03e', V2 = '#74c24a', CADRE = '#8a6a48';
/* Un trou de hobbit : butte d'herbe, joues et linteau de gazon autour d'une porte ronde, fenêtres rondes. R = rayon de la porte ; repère : le seuil, la butte vers -z */
export function trou(k, c, { R = .5, s = 1, fen = [-1, 1], fleurs = true } = {}) {
  k.pousse(0, 0, 0, 0, s); const Y = R + .08;
  k.boule('feuille', V1, 2.1, 0, -.4, -1.7, { n: 16, sx: 1.25, sy: .85, sz: .9 }); k.boule('feuille', V2, .88, 0, Y + .62, -.715, { n: 16, sx: 1.48, sy: .434, sz: .809 }); for (const v of [-1, 1]) k.boule('feuille', v > 0 ? V2 : V1, .72, v * 1.18, .22, -.25, { n: 10, sy: .75 });
  k.cyl('bois', '#5a4232', R + .1, R + .1, .1, 24, 0, Y - .05, -.07, { rx: PI / 2 }); k.cyl('lisse', c, R, R, .08, 26, 0, Y - .04, .02, { rx: PI / 2 }); for (let i = -3; i <= 3; i++) { const l = sqrt(Math.max(0, R * R - (i * R / 4) ** 2)); bx(k, 'lisse', tdTone(c, .43), .012, l * 1.9, .01, i * R / 4, Y - l * .95, .065); }
  k.tore('bois', CADRE, R + .05, .055, 0, Y, .05, { n: 28 }); perle(k, 'metal', '#ffcc66', .075, 0, Y, .12); bx(k, 'pierre', '#b9ae9a', R * 2.2, .08, .45, 0, 0, .3);
  for (const v of fen) { k.cyl('bois', CADRE, .24, .24, .07, 16, v * 1.12, .5, .34, { rx: PI / 2 }); lum(k, 1.5, q => q.cyl('lumineux', '#ffd77a', .19, .19, .02, 16, v * 1.12, .5, .4, { rx: PI / 2 })); bx(k, 'bois', CADRE, .02, .38, .02, v * 1.12, .31, .42); bx(k, 'bois', CADRE, .38, .02, .02, v * 1.12, .54, .42); }
  if (fleurs) for (let i = 0; i < 40; i += 2) { const a = i * 2.4, d = .3 + .62 * ((i * .618) % 1), x = cos(a) * d * 2.6, z = -1.7 + sin(a) * d * 1.9, q = 1 - (x / 2.625) ** 2 - ((z + 1.7) / 1.89) ** 2; if ((z > -.75 && abs(x) < 1.1) || q < .04) continue; perle(k, 'lisse', ['#ff5a7a', '#ffd23a', '#ffffff', '#c05aff', '#ff8a3a'][i % 5], .07, x, -.38 + 1.785 * sqrt(q), z); }
  tdMaison(k, R, Y, fen); k.tire();
}
/* Cul-de-Sac ; repère : le seuil de la porte verte */
export function culDeSac(k, T) {
  trou(k, '#2f8a3c', { R: .56 });
  bx(k, 'pierre', '#a8583a', .32, .55, .32, -.95, 1.1, -1.2); bx(k, 'pierre', '#8a8278', .4, .06, .4, -.95, 1.64, -1.2); tdBag(k); const R = T.ici(k); fumee(R, -.95, 1.75, -1.2, { couleur: '#e8e4ea', taille: .5, monte: 1.6, n: 6, opacite: .45, vent: .5 });
  for (let i = 0; i < 13; i++) { const x = -2.3 + i * .38; if (abs(x) < .4) continue; barre(k, 'bois', '#c9a874', [x, 0, 1.45], [x, .5, 1.45], .055); } for (const y of [.22, .42]) for (const v of [-1, 1]) barre(k, 'bois', '#d8b886', [v * .42, y, 1.45], [v * 2.35, y, 1.45], .04);
  k.dans(.38, 0, 1.45, -1.1, 1, () => { for (const x of [-.34, -.04]) barre(k, 'bois', '#e2c494', [x, .03, 0], [x, .45, 0], .04); for (const y of [.12, .38]) bx(k, 'bois', '#e2c494', .36, .04, .03, -.19, y, 0); });
  for (let i = 0; i < 5; i++) k.cyl('pierre', '#c9bda6', .17, .19, .04, 9, .06 * sin(i * 2), 0, .7 + i * .2 + .02 * i);
  bx(k, 'bois', '#9a6a3a', .8, .05, .26, 1.45, .3, .65); for (const v of [-1, 1]) bx(k, 'bois', '#7a5230', .05, .3, .22, 1.45 + v * .33, 0, .65); barre(k, 'bois', '#7a5230', [-1.65, 0, 1.25], [-1.65, .55, 1.25], .05); bx(k, 'lisse', '#c2352f', .2, .16, .26, -1.65, .55, 1.25);
  for (let i = 0; i < 18; i++) { const x = -2.1 + (i % 9) * .22, z = .65 + (i / 9 | 0) * .32 + .06 * sin(i); if (abs(x) < .5) continue; perle(k, 'lisse', ['#ff5a7a', '#ffd23a', '#ffffff', '#ff8a3a', '#b05aff'][i % 5], .04, x, .14, z); perle(k, 'lisse', '#3f8a2a', .045, x, .05, z, { sy: .6 }); }
  /* la charrette du magicien gris, tournée vers le champ de la fête ; il chantonne, son cheval gris remue la tête ; le maître de maison accourt */
  const X = -.3, Z = 2.3, ry = .08; k.dans(X, 0, Z, ry, 1, () => { bx(k, 'bois', '#9a6a3a', .9, .1, 1.3, 0, .42, -.35); for (const v of [-1, 1]) { bx(k, 'bois', '#8a5a30', .06, .28, 1.3, v * .45, .5, -.35); k.cyl('bois', '#6a4422', .083, .083, .15, 10, v * .52, .225, -.5, { rz: PI / 2 }); k.tore('metal', '#4a4048', .3, .025, v * .52, .3, -.5, { ry: PI / 2, n: 16 }); } for (const v of [-1, 1]) barre(k, 'bois', '#8a5a30', [v * .25, .5, .3], [v * .25, .55, 1.3], .05);
    for (let i = 0; i < 6; i++) { const x = -.28 + (i % 3) * .28, z = -.5 - (i / 3 | 0) * .4, c = ['#d8282c', '#2a6ad8', '#e8582a'][i % 3]; barre(k, 'bois', '#e8d8b0', [x, .5, z], [x + .02, 1.3, z - .05], .012, 3); k.cyl('lisse', c, .045, .045, .26, 8, x + .02, 1.25, z - .05); k.cone('lisse', '#fff3d0', .05, .1, 8, x + .02, 1.51, z - .05); } bx(k, 'bois', '#7a4a28', .7, .08, .3, 0, .78, .1); });
  const G = acteur(T, R, { x: X + sin(ry) * .1, y: .6, z: Z + cos(ry) * .1, ry }, { ...HEROS.gandalf[1], assis: true, robe: false }, 'gd'), C = monture(T, R, { x: X + sin(ry) * 1.15, y: 0, z: Z + cos(ry) * 1.15, ry, s: .8 }, { c: '#b9b7bc', crin: '#e8e6ea', selle: null });
  G.corps.scale.setScalar(1.08); const F = acteur(T, R, { x: .45, z: 3.1, ry: -2.2, s: HEROS.frodon[0] }, HEROS.frodon[1], 'gd');
  T.anime(t => { G.corps.rotation.z = .06 * sin(t * 2.2); G.g.rotation.set(-1.2, 0, -.1); G.d.rotation.set(-1.1 + .15 * sin(t * 2.2), 0, .1); C.allure(t * 1.6, .1); F.corps.position.y = .06 * abs(sin(t * 5)); F.g.rotation.set(-2.6 + .3 * sin(t * 7), 0, -.2); F.d.rotation.set(-2.6 - .3 * sin(t * 7), 0, .2); });
}
/* Hobbitebourg devant la route : trois trous à portes de couleur, potager, citrouilles ; repère : le trou du milieu */
export function hobbitebourg(k) {
  k.dans(0, 0, 0, 0, .62, () => trou(k, '#e8b82a', { R: .5, fen: [-1, 1] })); k.dans(-1.75, 0, -.5, .35, .52, () => trou(k, '#2f6ab0', { R: .5, fen: [-1] })); k.dans(1.7, 0, -.35, -.3, .5, () => trou(k, '#b8322a', { R: .5, fen: [1] }));
  for (let i = 0; i < 4; i++) { const x = -.8 + i * .7, s = [.34, .22, .28, .2][i], z = 1.05 + .15 * sin(i * 2); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; k.boule('lisse', j % 2 ? '#f08a1a' : '#e07a12', s * .55, x + cos(a) * s * .45, s * .62, z + sin(a) * s * .45, { n: 9, sy: 1.15 }); } k.cyl('lisse', '#4a6a2a', .03, .04, .12, 6, x, s * 1.15, z); k.boule('feuille', '#4f8a2a', s * .5, x + s * .7, .05, z + .2, { n: 7, sy: .35 }); }
  for (let i = 0; i < 12; i++) k.boule('feuille', i % 2 ? '#7fbf4a' : '#5a9a3a', .12, .5 + (i % 6) * .26, .08, 1.75 + (i / 6 | 0) * .28, { n: 8, sy: .8 }); for (let i = 0; i < 7; i++) barre(k, 'bois', '#c9a874', [.3 + i * .3, 0, 2.2], [.3 + i * .3, .3, 2.2], .04); barre(k, 'bois', '#d8b886', [.3, .22, 2.2], [2.1, .22, 2.2], .035); tdPotager(k);
}
/* Le moulin au bord de l'étang (roue qui tourne) et le pont de pierre en dos d'âne qui l'enjambe ; repère : le seuil du moulin. pont = [x, z] du milieu du pont, dans ce repère */
export function moulin(k, T, [px, pz]) {
  bx(k, 'pierre', '#d8cdb4', 1.1, .9, .9, 0, 0, 0); k.dans(0, .9, 0, 0, 1, () => { k.prisme('bois', '#c9a050', 1.3, .7, 1.1, 0, 0, 0); }); bx(k, 'bois', '#6a4a30', .26, .44, .03, 0, 0, .46); lum(k, 1.5, q => { for (const v of [-1, 1]) bx(q, 'lumineux', '#ffd77a', .16, .16, .02, v * .32, .45, .46); });
  bx(k, 'pierre', '#a8583a', .2, .5, .2, .35, 1.2, -.2); tdMoulin(k); const R = T.ici(k), W = T.piece(R, q => { q.tore('bois', '#7a5232', .5, .04, 0, 0, 0, { ry: PI / 2, n: 20 }); q.tore('bois', '#7a5232', .5, .04, .16, 0, 0, { ry: PI / 2, n: 20 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; bx(q, 'bois', '#8a6040', .2, .03, .14, .08, cos(a) * .5, sin(a) * .5, 0, -a); barre(q, 'bois', '#6a4a30', [.08, 0, 0], [.08, cos(a) * .48, sin(a) * .48], .025, 4); } }, { x: -.66, y: .45, z: .05 });
  T.anime(t => { W.rotation.x = t * .7; });
  /* le pont : un mur de pierre percé d'une arche, en dos d'âne, pavé dessus, parapets bas */
  k.dans(px, 0, pz, PI / 2, 1, () => { const N = 10, L = 2.0, y = u => .5 - u * u, P = []; for (let i = 0; i <= N; i++) { const u = i / N - .5; P.push([u * L, y(u)]); } P.push([L / 2, -.2], [.46, -.2]); for (let j = 1; j < 10; j++) { const a = j / 10 * PI; P.push([cos(a) * .46, -.2 + sin(a) * .5]); } P.push([-.46, -.2], [-L / 2, -.2]);
    k.plaque('pierre', '#c9bea8', P, .72, 0, 0, 0, { ry: PI / 2 }); for (let i = 0; i < N; i++) { const u0 = i / N - .5, u1 = u0 + 1 / N; for (const v of [-1, 1]) barre(k, 'pierre', i % 2 ? '#b3a892' : '#a89d88', [v * .32, y(u0) + .06, u0 * L], [v * .32, y(u1) + .06, u1 * L], .09, 0, .13); } });
}
/* Le bord du champ de blé ; repère : coin du champ côté route */
export function ble(k, T) {
  const r = hasard(41); for (let i = 0; i < 150; i++) { const x = r(-1.6, .2), z = r(-1.3, .5), h = r(.34, .46); barre(k, 'lisse', '#d8b24a', [x, 0, z], [x + .02, h, z], .018, 3); perle(k, 'lisse', i % 3 ? '#e8c45a' : '#f0d070', .03, x + .02, h + .03, z, { sy: 2.2, n: 4 }); }
  k.dans(-.9, 0, -.5, .3, 1, () => { barre(k, 'bois', '#6a4a30', [0, 0, 0], [0, 1.05, 0], .05); barre(k, 'bois', '#6a4a30', [-.32, .78, 0], [.32, .78, 0], .04); bx(k, 'tissu', '#8a5a3a', .32, .3, .14, 0, .58, 0); perle(k, 'tissu', '#e8d8a0', .12, 0, .98, 0); k.cone('tissu', '#6a5a3a', .18, .2, 8, 0, 1.05, 0); }); tdPaille(k);
  const R = T.ici(k), S = acteur(T, R, { x: .4, z: .1, ry: 1.9, s: HEROS.sam[0] }, HEROS.sam[1], 'gd'), F = acteur(T, R, { x: 1.05, z: -.55, ry: -1.9, s: HEROS.frodon[0] }, HEROS.frodon[1], 'gd');
  T.anime(t => { const h = .5 + .5 * sin(t * .8); S.corps.rotation.y = 1.9 + .3 * sin(t * .6); S.g.rotation.set(-.4 - .3 * h, 0, -.15); S.d.rotation.set(-.6 - .4 * h, 0, .15); F.d.rotation.set(-2.2 + .35 * sin(t * 3), 0, .2); F.g.rotation.set(-.2, 0, -.1); });
}
