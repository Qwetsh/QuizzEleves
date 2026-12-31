/* LA COMTÉ : Cul-de-Sac, le trou de hobbit creusé sous la colline, avec sa porte ronde vert vif au gros bouton de laiton planté au milieu, ses fenêtres rondes allumées, son jardin fleuri derrière la barrière
   et sa cheminée qui fume dans l'herbe du toit. La charrette du magicien gris arrive au pas, chargée de fusées ; il chantonne sous son chapeau pointu. Plus bas, d'autres trous à portes jaune et bleue, un potager et des citrouilles énormes.
   Repère : le seuil de la porte, la colline vers -z. */
import { PI, TAU, sin, cos, abs, sqrt, bx, barre, perle, lum, acteur, monture, HEROS } from './communs.js';
const V1 = '#5fb03e', V2 = '#74c24a', CADRE = '#8a6a48';
/* Un trou de hobbit : butte d'herbe, joues et linteau de gazon autour d'une porte ronde, fenêtres rondes. R = rayon de la porte */
export function trou(k, c, { R = .5, s = 1, fen = [-1, 1], fleurs = true } = {}) {
  k.pousse(0, 0, 0, 0, s); const Y = R + .08;
  k.boule('mousse', V1, 2.1, 0, -.4, -1.7, { n: 22, sx: 1.25, sy: .85, sz: .9 }); k.boule('mousse', V2, .85, 0, Y + .9, -.3, { n: 16, sx: 1.3, sy: .5, sz: .7 }); for (const v of [-1, 1]) k.boule('mousse', v > 0 ? V2 : V1, .72, v * 1.18, .22, -.25, { n: 14, sy: .75 });
  k.cyl('bois', '#5a4232', R + .1, R + .1, .1, 24, 0, Y - .05, -.07, { rx: PI / 2 }); k.cyl('lisse', c, R, R, .08, 26, 0, Y - .04, .02, { rx: PI / 2 }); for (let i = -3; i <= 3; i++) bx(k, 'lisse', '#1f3a22', .012, Math.sqrt(Math.max(0, R * R - (i * R / 4) ** 2)) * 1.9, .01, i * R / 4, Y - Math.sqrt(Math.max(0, R * R - (i * R / 4) ** 2)) * .95, .065);
  k.tore('bois', CADRE, R + .05, .055, 0, Y, .05, { n: 28 }); perle(k, 'dore', '#f2c24a', .075, 0, Y, .12); k.boite('pierre', '#b9ae9a', R * 2.2, .08, .45, 0, 0, .3);
  for (const v of fen) { k.cyl('bois', CADRE, .24, .24, .07, 16, v * 1.12, .5, .34, { rx: PI / 2 }); lum(k, 1.5, q => q.cyl('lumineux', '#ffd77a', .19, .19, .02, 16, v * 1.12, .5, .4, { rx: PI / 2 })); bx(k, 'bois', CADRE, .02, .38, .02, v * 1.12, .31, .42); bx(k, 'bois', CADRE, .38, .02, .02, v * 1.12, .54, .42); }
  if (fleurs) for (let i = 0; i < 40; i++) { const a = i * 2.4, d = .3 + .62 * ((i * .618) % 1), x = cos(a) * d * 2.6, z = -1.7 + sin(a) * d * 1.9, q = 1 - (x / 2.625) ** 2 - ((z + 1.7) / 1.89) ** 2; if ((z > -.75 && abs(x) < 1.1) || q < .04) continue; perle(k, 'lisse', ['#ff5a7a', '#ffd23a', '#ffffff', '#c05aff', '#ff8a3a'][i % 5], .07, x, -.38 + 1.785 * sqrt(q), z); }
  k.tire();
}
export function culDeSac(k, T) {
  trou(k, '#2f8a3c', { R: .56 });
  /* cheminée qui fume dans l'herbe, barrière, portillon, allée de pierres, banc, boîte aux lettres */
  k.boite('pierre', '#a8583a', .32, .55, .32, -.95, 1.1, -1.2); bx(k, 'pierre', '#8a8278', .4, .06, .4, -.95, 1.64, -1.2);
  for (let i = 0; i < 13; i++) { const x = -2.3 + i * .38; if (abs(x) < .4) continue; barre(k, 'bois', '#c9a874', [x, 0, 1.45], [x, .5, 1.45], .055); } for (const y of [.22, .42]) for (const v of [-1, 1]) barre(k, 'bois', '#d8b886', [v * .42, y, 1.45], [v * 2.35, y, 1.45], .04); k.dans(.38, 0, 1.45, -1.1, 1, () => { for (const x of [-.34, -.04]) barre(k, 'bois', '#e2c494', [x, .03, 0], [x, .45, 0], .04); for (const y of [.12, .38]) bx(k, 'bois', '#e2c494', .36, .04, .03, -.19, y, 0); });
  for (let i = 0; i < 5; i++) k.cyl('pierre', '#c9bda6', .17, .19, .04, 9, .06 * sin(i * 2), 0, .7 + i * .2 + .02 * i);
  bx(k, 'bois', '#9a6a3a', .8, .05, .26, 1.45, .3, .65); for (const v of [-1, 1]) bx(k, 'bois', '#7a5230', .05, .3, .22, 1.45 + v * .33, 0, .65); barre(k, 'bois', '#7a5230', [-1.65, 0, 1.25], [-1.65, .55, 1.25], .05); bx(k, 'lisse', '#c2352f', .2, .16, .26, -1.65, .55, 1.25);
  for (let i = 0; i < 18; i++) { const x = -2.1 + (i % 9) * .22, z = .65 + (i / 9 | 0) * .32 + .06 * sin(i); if (abs(x) < .5) continue; perle(k, 'lisse', ['#ff5a7a', '#ffd23a', '#ffffff', '#ff8a3a', '#b05aff'][i % 5], .065, x, .14, z); perle(k, 'feuille', '#3f8a2a', .09, x, .05, z, { sy: .6 }); }
  /* la charrette du magicien : il chantonne, le cheval gris remue l'oreille, les fusées dépassent des caisses */
  const X = 2.7, Z = 2.55, ry = -PI / 2 - .12; k.dans(X, 0, Z, ry, 1, () => { bx(k, 'bois', '#9a6a3a', .9, .1, 1.3, 0, .42, -.35); for (const v of [-1, 1]) { bx(k, 'bois', '#8a5a30', .06, .28, 1.3, v * .45, .5, -.35); k.cyl('bois', '#6a4422', .3, .3, .06, 14, v * .52, .3 - .03, -.5, { rz: PI / 2 }); k.tore('metal', '#4a4048', .3, .025, v * .52, .3, -.5, { ry: PI / 2, n: 16 }); } for (const v of [-1, 1]) barre(k, 'bois', '#8a5a30', [v * .25, .5, .3], [v * .25, .55, 1.3], .05);
    for (let i = 0; i < 6; i++) { const x = -.28 + (i % 3) * .28, z = -.5 - (i / 3 | 0) * .4, c = ['#d8282c', '#2a6ad8', '#e8582a'][i % 3]; barre(k, 'bois', '#e8d8b0', [x, .5, z], [x + .02, 1.3, z - .05], .012, 3); k.cyl('lisse', c, .045, .045, .26, 8, x + .02, 1.25, z - .05); k.cone('lisse', '#fff3d0', .05, .1, 8, x + .02, 1.51, z - .05); } bx(k, 'bois', '#7a4a28', .7, .08, .3, 0, .78, .1); });
  const R = T.ici(k), G = acteur(T, R, { x: X + sin(ry) * .1, y: .6, z: Z + cos(ry) * .1, ry }, { ...HEROS.gandalf[1], assis: true, robe: false }, 'gd'), C = monture(T, R, { x: X + sin(ry) * 1.15, y: 0, z: Z + cos(ry) * 1.15, ry, s: .8 }, { c: '#b9b7bc', crin: '#e8e6ea', selle: null });
  G.corps.scale.setScalar(1.08); const F = acteur(T, R, { x: .75, z: 2.05, ry: .9, s: HEROS.frodon[0] }, HEROS.frodon[1], 'gd');
  T.anime(t => { G.corps.rotation.z = .06 * sin(t * 2.2); G.g.rotation.set(-1.2, 0, -.1); G.d.rotation.set(-1.1 + .15 * sin(t * 2.2), 0, .1); C.allure(t * 1.6, .18); F.corps.position.y = .06 * abs(sin(t * 5)); F.g.rotation.set(-2.6 + .3 * sin(t * 7), 0, -.2); F.d.rotation.set(-2.6 - .3 * sin(t * 7), 0, .2); });
}
/* Les trous voisins : portes jaune et bleue, potager, citrouilles de concours */
export function trous(k) {
  k.dans(-1.05, 0, -.2, .18, .62, () => trou(k, '#e8b82a', { R: .5, fen: [-1] })); k.dans(1.15, 0, -.45, -.2, .58, () => trou(k, '#2f6ab0', { R: .5, fen: [1] }));
  for (let i = 0; i < 4; i++) { const x = -1.6 + i * .95, s = [.42, .26, .3, .22][i], z = 1.25 + .2 * sin(i * 2); for (let j = 0; j < 7; j++) { const a = j / 7 * TAU; k.boule('lisse', j % 2 ? '#f08a1a' : '#e07a12', s * .55, x + cos(a) * s * .45, s * .62, z + sin(a) * s * .45, { n: 9, sy: 1.15 }); } k.cyl('lisse', '#4a6a2a', .03, .04, .12, 6, x, s * 1.15, z); k.boule('feuille', '#4f8a2a', s * .5, x + s * .7, .05, z + .2, { n: 7, sy: .35 }); }
  for (let i = 0; i < 10; i++) k.boule('feuille', i % 2 ? '#7fbf4a' : '#5a9a3a', .14, -2.1 + (i % 5) * .3, .1, 2.05 + (i / 5 | 0) * .3, { n: 8, sy: .8 });
}
