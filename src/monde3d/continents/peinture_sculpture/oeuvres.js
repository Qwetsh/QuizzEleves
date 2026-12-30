/* LES TABLEAUX SORTIS DU CADRE : la grande vague en fontaine, le cri sur sa passerelle, les montres molles, le monsieur à la pomme et sa pluie de messieurs,
   le pavillon aux carreaux rouges, jaunes et bleus, la pyramide de boîtes de soupe, la toile couchée au sol sous les coulures. Aucun titre écrit : tout se lit aux formes et aux couleurs. Façades vers +z. */
import { THREE, Kit, PI, TAU, sin, cos, mix, hasard, allege, BLANC, BLANC2, GRIS, OUTREMER, VERMILLON, JAUNE, OR, BOISC, BOISF, ENCRE, bx, tore, boule, barre, ligne, nappe, fuseau, roc, tournee, tache, artiste } from './communs.js';
const courbe = (P, n) => new THREE.CatmullRomCurve3(P.map(([x, y, z = 0]) => new THREE.Vector3(x, y, z))).getPoints(n).map(p => [p.x, p.y, p.z]);

/* --- LA GRANDE VAGUE : elle se dresse à gauche, sa crête retombe en griffes d'écume ; dans le creux, la petite montagne enneigée et une barque --- */
const PRUSSE = '#16346e', MER = '#2f62a4', ECUME = '#f3eee0', EMBRUN = '#a9c4d6';
export function vague(k) {
  k.cyl('pierre', GRIS, 3.5, 3.55, .9, 44, 0, -.62); k.tour('marbre', BLANC, [[3.64, .2], [3.64, .5], [3.27, .5], [3.2, .26]], 44); k.cyl('peinture', PRUSSE, 3.22, 3.22, .1, 40, 0, .28);
  const dos = [[-2.9, 0], [-2.85, 1.0], [-2.55, 2.1], [-1.95, 3.1], [-1.1, 3.85], [-.1, 4.2], [.8, 4.1], [1.45, 3.7], [1.85, 3.1], [1.95, 2.6]], ventre = [[1.55, 2.95], [1.0, 3.3], [.3, 3.3], [-.35, 2.9], [-.75, 2.2], [-.85, 1.4], [-.6, .7], [0, .25], [.9, 0]], Y = .3, Z = -.45, E = 1.3;
  k.plaque('lisse', PRUSSE, courbe([...dos, ...ventre], 70).map(([x, y]) => [x, y]), E, 0, Y, Z, { bord: .12 });
  /* les veines de la vague : des bandes plus claires qui montent du pied à la crête, entre le dos et le creux */
  { const A = courbe(dos, 26), B = courbe([[.9, 0], ...ventre.slice(0, 8).reverse(), [1.75, 2.85]], 26); [[.2, EMBRUN], [.42, MER], [.64, EMBRUN], [.84, MER]].forEach(([q, c]) => k.tube('lisse', c, A.slice(2, 25).map(([x, y], i) => [mix(x, B[i + 2][0], q), Y + mix(y, B[i + 2][1], q), Z + E / 2 + .11]), .08, 40, 5)); }
  /* l'écume : un bourrelet sur la crête, puis les griffes qui pendent du bord */
  const R = hasard(7), crete = courbe(dos.slice(3), 15); crete.forEach(([x, y], i) => { for (const z of [-.55, 0, .55]) k.boule('lisse', ECUME, R(.2, .3) * (.7 + .3 * sin(i / 15 * PI)), x + R(-.06, .06), Y + y + .04, Z + z + R(-.1, .1), { n: 8, sy: .8 }); });
  courbe([dos[9], ...ventre.slice(0, 4)], 8).forEach(([x, y], i) => { for (const z of [-.5, .12, .7]) { const s = R(.8, 1.2) * (1 - i * .05), o = [x, Y + y, Z + z]; k.add('lisse', fuseau([o, [o[0] + .26 * s, o[1] - .1 * s, o[2]], [o[0] + .44 * s, o[1] - .4 * s, o[2] + .03], [o[0] + .4 * s, o[1] - .72 * s, o[2] + .05]], u => .17 * s * (1 - u) ** .7 + .015, { n: 6, rad: 6 }), ECUME); k.boule('lisse', ECUME, .17 * s, o[0], o[1], o[2], { n: 8 }); } });
  for (let i = 0; i < (allege() ? 14 : 30); i++) boule(k, 'lisse', ECUME, R(.04, .1), R(.7, 3.0), Y + R(.9, 3.5), Z + R(-.7, 1.0), {});
  /* deux houles devant, plus basses */
  k.plaque('lisse', MER, courbe([[.9, 0], [1.25, .6], [1.85, 1.1], [2.55, 1.2], [2.95, .85], [2.55, .9], [2.2, .65], [2.05, .3], [2.3, 0]], 30).map(([x, y]) => [x, y]), .8, 0, Y, .95, { bord: .08 }); courbe([[1.3, .7], [1.9, 1.15], [2.55, 1.25], [2.95, .9]], 7).forEach(([x, y]) => { for (const z of [-.25, .25]) k.boule('lisse', ECUME, R(.13, .2), x, Y + y, .95 + z, { n: 8, sy: .8 }); });
  k.plaque('lisse', MER, courbe([[-2.7, 0], [-2.2, .55], [-1.5, .8], [-.8, .5], [-.3, 0]], 20).map(([x, y]) => [x, y]), .7, 0, Y, 1.5, { bord: .08 }); courbe([[-2.2, .6], [-1.5, .85], [-.8, .55]], 5).forEach(([x, y]) => k.boule('lisse', ECUME, R(.12, .18), x, Y + y, 1.5, { n: 8, sy: .8 }));
  /* au loin, vue dans le creux : la montagne et sa calotte de neige ; la barque couchée sur la pente */
  k.cone('lisse', '#5a7096', 1.25, 1.6, 22, .95, Y, -2.1); k.cone('neige', '#f7f5ee', .52, .66, 22, .95, Y + .96, -2.1); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; boule(k, 'neige', '#f7f5ee', .12, .95 + cos(a) * .48, Y + .9, -2.1 + sin(a) * .48, { sy: 1.6 }); }
  k.pousse(.75, Y + .52, .9, 0, 1, 0, -.3); k.boule('lisse', '#e8cc80', 1, 0, 0, 0, { sx: 1.05, sy: .13, sz: .27, n: 14 }); for (let i = 0; i < 6; i++) boule(k, 'lisse', '#27386a', .075, -.6 + i * .24, .13, 0, {}); k.tire();
}

/* --- LE CRI : dans un grand cadre doré, un ciel en vagues orange, le fjord bleu, la passerelle qui sort du tableau ; devant, la silhouette qui hurle (voir crieur) --- */
export const CRI = { l: 3.5, h: 2.6, e: .26, }; // ouverture du cadre, épaisseur de la moulure, hauteur de la passerelle
export function cri(k) {
  const { l, h, e } = CRI, DOR = '#d99a34'; k.boite('marbre', BLANC2, l + 1.5, .16, 1.1, 0, -.06); k.boite('marbre', BLANC, l + 1.1, .14, .8, 0, .1);
  k.dans(0, .24, 0, 0, 1, () => { for (const s of [-1, 1]) { k.boite('lisse', DOR, e, h + 2 * e, .22, s * (l / 2 + e / 2), 0, 0); bx(k, 'metal', OR, .07, h + e * 1.6, .29, s * (l / 2 + e * .5), .06, 0); k.boite('lisse', DOR, l, e, .22, 0, s < 0 ? 0 : h + e, 0); bx(k, 'metal', OR, l + e, .07, .29, 0, (s < 0 ? 0 : h + e) + e / 2 - .035, 0); for (const y of [e / 2, h + e * 1.5]) { k.boule('metal', OR, .22, s * (l / 2 + e / 2), y, 0, { n: 12, sz: .8 }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; boule(k, 'lisse', '#e8b250', .08, s * (l / 2 + e / 2) + cos(a) * .22, y + sin(a) * .22, .07, {}); } } } for (let i = -2; i <= 2; i++) k.boule('metal', OR, .17, i * .17, h + 2 * e + .1 - Math.abs(i) * .05, 0, { n: 8, sx: .45, rz: -i * .35 }); });
  k.pousse(0, .24 + e, -.04); const X = l / 2, onde = (y, i) => x => y + .07 * sin(x * 2.6 + i * 1.9) + .035 * sin(x * 6.1 + i), bande = (c, y0, y1, i, z) => { const P = [], f = onde(y0, i), g = onde(y1, i + 1); for (let j = 0; j <= 22; j++) { const x = -X + j / 22 * l; P.push([x, Math.max(0, f(x))]); } for (let j = 22; j >= 0; j--) { const x = -X + j / 22 * l; P.push([x, Math.min(h, g(x))]); } k.plaque('lisse', c, P, .03, 0, 0, z); };
  bx(k, 'lisse', '#e8641c', l, h, .04, 0, 0, -.09); ['#e6d28a', '#f7a824', '#e4501a', '#f6c032', '#f08a1c', '#d8361a', '#f2a01e'].forEach((c, i) => bande(c, 1.2 + i * .2, i === 6 ? h + .2 : 1.42 + i * .2, i, -.06 + i * .004));
  /* le fjord et ses remous, la rive sombre à droite */
  bande('#27468e', .2, 1.24, 9, -.062); for (const [y, c] of [[.95, '#6f8fd0'], [.72, '#4a6cb6'], [.5, '#8aa6da']]) k.tube('lisse', c, Array.from({ length: 9 }, (_, i) => { const x = -.4 + i / 8 * (X + .3); return [x, y + .1 * sin(x * 3 + y * 9), -.03]; }), .04, 24, 4); k.plaque('lisse', '#1c2748', [[X, 1.3], [X, 0], [.2, 0], [.75, .55], [1.1, .95], [1.45, 1.22]], .03, 0, 0, -.045); k.plaque('lisse', '#2f5a4a', [[X, .5], [X, 0], [.55, 0], [1.0, .3], [1.4, .46]], .03, 0, 0, -.035);
  /* la passerelle peinte : un coin de planches en bas à gauche, trois lisses qui filent vers le fond, deux promeneurs au bout */
  k.plaque('lisse', '#a8562a', [[-X, 1.22], [-X, 0], [.72, 0]], .03, 0, 0, -.03); for (let i = 1; i < 5; i++) barre(k, 'lisse', '#6e3418', [-X, 1.22 - i * .03, -.01], [-X + .1 + i * .42, 0, -.01], .03); for (let i = 0; i < 3; i++) barre(k, 'lisse', i ? '#c8702c' : '#7a3a1c', [-X, 1.3 + i * .13, -.005], [.82 + i * .3, .02, -.005], .06);
  for (const x of [-X + .2, -X + .42]) { bx(k, 'lisse', '#1c1a30', .09, .36, .03, x, 1.3, 0); boule(k, 'lisse', '#1c1a30', .05, x, 1.72, .0, {}); bx(k, 'lisse', '#1c1a30', .1, .07, .04, x, 1.75, 0); } k.tire();
  /* la passerelle sort du cadre : planches et garde-corps en vrai */
  k.pousse(-.15, .24 + e, 0, .2); for (let i = 0; i < 9; i++) bx(k, 'bois', i % 2 ? '#a8562a' : '#93481f', .24, .16, 1.95, -.96 + i * .24, -.16, 1.02); for (const x of [-.9, .9]) bx(k, 'bois', '#6e3418', .12, .5, .12, x, -.62, 1.85); for (const z of [.25, 1.05, 1.9]) bx(k, 'bois', '#7a3a1c', .1, .95, .1, 1.1, 0, z); for (const y of [.42, .68, .93]) barre(k, 'bois', y > .9 ? '#7a3a1c' : '#c8702c', [1.1, y, .1], [1.1, y, 2.0], .08); k.tire();
}
/* La silhouette qui hurle : robe noire en S, crâne pâle en poire, mains aux joues, bouche en O. 1,5 de haut. Elle tremble (voir maj). */
export function crieur() {
  const k = new Kit(71), N = '#1c1a30', P = '#e9dca6', O = '#2a1c2a', dx = u => .08 * sin(u * 5.5), tx = dx(1);
  k.add('tissu', tournee((u, a) => mix(.22, .11, u ** .7) * (1 + .1 * sin(a * 2 + 1)), u => u * 1.05, 10, 14, { dx }), N); k.boule('tissu', N, .16, tx, 1.0, 0, { sx: 1.25, sy: .7, n: 10 });
  k.boule('lisse', P, .165, tx, 1.34, .02, { sx: .92, sy: 1.1, n: 14 }); k.boule('lisse', P, .12, tx, 1.19, .04, { sx: .82, sy: 1.25, n: 12 });
  for (const s of [-1, 1]) { k.boule('lisse', O, .034, tx + s * .06, 1.37, .15, { n: 8 }); barre(k, 'tissu', N, [tx + s * .15, .98, 0], [tx + s * .31, 1.0, .12], .085); barre(k, 'tissu', N, [tx + s * .31, 1.0, .12], [tx + s * .2, 1.14, .1], .075); k.boule('lisse', P, .055, tx + s * .165, 1.22, .09, { sx: .7, sy: 2.3, rz: s * .12, n: 8 }); }
  k.boule('lisse', O, .06, tx, 1.16, .125, { sx: .72, sy: 1.45, sz: .5, n: 10 }); return k.groupe();
}

/* --- LES MONTRES MOLLES --- */
/* une montre de rayon R couchée sur f(a, b) → [x, y, z] (a, b : sa place à plat) ; h = [heures, minutes] */
function molle(k, R, f, h = [2, 10], cadran = '#d3e6ee') {
  const P = (ro, th) => f(cos(th) * ro, sin(th) * ro), c = P(0, 0); k.add('tissu', nappe((u, v) => P(u * R, v * TAU), 6, allege() ? 18 : 30), cadran); k.tube('metal', OR, Array.from({ length: 30 }, (_, i) => P(R, i / 30 * TAU)), R * .08, 44, 6, true);
  for (let i = 0; i < 12; i++) boule(k, 'lisse', ENCRE, R * (i % 3 ? .045 : .07), ...P(R * .78, i / 12 * TAU), {}); for (const [q, len, e] of [[h[0], .5, .11], [h[1], .72, .08]]) { const th = PI / 2 - q / 12 * TAU; ligne(k, 'lisse', ENCRE, [c, P(R * len * .33, th), P(R * len * .66, th), P(R * len, th)], R * e); } boule(k, 'metal', OR, R * .08, ...c, {});
}
/* posée à cheval sur une barre (le long de x) de rayon r : elle pend des deux côtés, plus longue devant */
const cheval = (r, d) => (a, b) => { const s = b + d, q = r * PI / 2, t = Math.abs(s) - q; return t < 0 ? [a, r * cos(s / r), r * sin(s / r)] : [a * (1 - .12 * Math.min(1, t * 2)), -t * 1.25, Math.sign(s) * (r + .03 * sin(a * 7) * Math.min(1, t * 3))]; };
/* à plat sur une table (z < 0), elle passe l'arête et coule le long du flanc */
const coule = (r, d) => (a, b) => { const s = b + d, q = r * PI / 2; return s < 0 ? [a, r, s] : s < q ? [a, r * cos(s / r), r * sin(s / r)] : [a * (1 - .15 * Math.min(1, (s - q) * 2)), -(s - q) * 1.3, r + .03 * sin(a * 7)]; };
export function montres(k) {
  const R = hasard(33); k.cyl('terre', '#b98244', 1.95, 2.0, .3, 34, 0, -.18); k.boite('bois', '#7b4c2e', 1.5, .95, 1.2, -.75, .1, .1); // le sable, le bloc brun
  /* l'arbre mort et sa branche */
  k.add('bois', fuseau([[-1.25, 1.0, -.2], [-1.32, 1.7, -.22], [-1.2, 2.25, -.18], [-1.12, 2.7, -.14]], u => .12 - .07 * u, { n: 8, rad: 7 }), '#8a7a68'); k.add('bois', fuseau([[-1.24, 2.2, -.18], [-.75, 2.42, -.1], [-.1, 2.4, -.02], [.4, 2.3, .04]], u => .075 - .045 * u, { n: 8, rad: 6 }), '#8a7a68');
  k.dans(-.3, 2.36, -.06, .06, 1, () => molle(k, .5, cheval(.07, .16), [6, 0])); k.dans(-.45, 1.05, .7, 0, 1, () => molle(k, .52, coule(.05, .12), [1, 9]));
  /* la montre orange, fermée, où courent les fourmis */
  k.boule('lisse', '#e2761a', .27, -1.15, 1.1, .32, { sy: .24, n: 16 }); tore(k, 'metal', OR, .27, .025, -1.15, 1.1, .32, { rx: PI / 2, n: 20 }); for (let i = 0; i < 14; i++) { const a = R(0, TAU), d = R(0, .2); boule(k, 'lisse', ENCRE, .02, -1.15 + cos(a) * d, 1.17 - d * .12, .32 + sin(a) * d, { sx: 1.5 }); }
  /* la forme pâle endormie au sol, une montre en selle sur son dos */
  k.boule('lisse', '#ecd9c4', .5, .7, .26, .8, { sx: 1.75, sy: .5, sz: .7, ry: .35, n: 16 }); k.boule('lisse', '#ecd9c4', .3, -.05, .2, 1.1, { sx: 1.5, sy: .45, sz: .6, ry: .9, n: 12 }); k.dans(.75, .2, .78, PI / 2 + .35, 1, () => molle(k, .46, cheval(.3, 0), [7, 4]));
  /* au fond : les falaises dorées, un bout de mer plate */
  for (const [x, y, z, r, q] of [[1.2, .45, -1.25, .75, 2], [.45, .3, -1.5, .5, 5], [1.65, .25, -.55, .4, 7]]) roc(k, 'roche', '#e0a640', r, x, y, z, q, 1.1); bx(k, 'lisse', '#5aa8d0', 1.5, .05, .7, -.75, .12, -1.25);
}

/* --- LE MONSIEUR À LA POMME : pardessus sombre, cravate rouge, chapeau melon ; la pomme verte flotte devant son visage (voir pomme). 2,85 de haut. --- */
const NOIR = '#17171d';
function monsieur(k, manteau = '#2b2b38', visage = true) {
  for (const s of [-1, 1]) { k.boule('lisse', NOIR, .13, s * .14, .07, .07, { sz: 1.7, sy: .6, n: 8 }); bx(k, 'tissu', '#22222b', .21, .95, .23, s * .14, .05, 0); barre(k, 'tissu', manteau, [s * .43, 1.93, 0], [s * .47, 1.08, .04], .17); boule(k, 'lisse', '#e7b792', .085, s * .47, 1.0, .04, {}); k.boule('tissu', manteau, .2, s * .34, 1.93, 0, { sy: .8, n: 8 }); }
  k.add('tissu', tournee(u => mix(.46, .37, u), u => .72 + u * 1.3, 4, 16), manteau, { sz: .62 }); bx(k, 'lisse', '#f1ede2', .2, .22, .05, 0, 1.82, .22, 0, -.12); bx(k, 'lisse', VERMILLON, .085, .36, .04, 0, 1.56, .245, 0, -.05); for (const s of [-1, 1]) bx(k, 'tissu', NOIR, .05, .5, .03, s * .13, 1.52, .25, 0, -.04, s * .22);
  k.boule('lisse', '#e7b792', .27, 0, 2.28, 0, { n: 14, sy: 1.08 }); if (visage) for (const s of [-1, 1]) boule(k, 'lisse', '#2b1a26', .028, s * .1, 2.33, .25, {}); k.cyl('lisse', NOIR, .43, .43, .045, 20, 0, 2.42); k.dome('lisse', NOIR, .3, 0, 2.45, 0, { sy: .95, n: 16 }); k.cyl('tissu', '#3a3a46', .305, .305, .07, 18, 0, 2.46);
}
export function melon(k) { bx(k, 'pierre', GRIS, 2.6, .75, .36, 0, 0, -.6); bx(k, 'marbre', BLANC, 2.7, .08, .44, 0, .75, -.6); monsieur(k); }
export function pomme() { const k = new Kit(72); k.boule('lisse', '#86c232', .23, 0, 0, 0, { sy: .92, n: 16 }); k.boule('lisse', '#a4d848', .09, -.08, .08, .17, { sz: .4, n: 8 }); barre(k, 'bois', BOISF, [0, .17, .04], [.02, .27, .06], .03); for (const s of [-1, 1]) k.boule('lisse', '#3f8a2c', .085, s * .1, .22, .1, { sy: .16, sz: .55, rz: s * .4, n: 8 }); return k.groupe(); }
/* Il pleut des messieurs : quatorze petits bonshommes en melon, immobiles dans le ciel, rangés en quinconce */
export function averse() { const k = new Kit(73); for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - (j % 2); i++) k.dans((i - (4 - j % 2) / 2) * 1.5, j * 1.4 + .25 * sin(i * 1.7 + j * 2), -1 + j * .8 + .3 * sin(i * 2.3 + j), .3 * sin(i + j * 2), .43, () => monsieur(k, ['#2b2b38', '#3b3b4a', '#20242f'][(i + j) % 3], false)); return k.groupe(); }

/* --- LE PAVILLON AUX CARREAUX : murs blancs, traits noirs, aplats rouge, jaune et bleu --- */
export function carreaux(k, { l = 1.85, h = 2.9, p = 1.9 } = {}) {
  const BL = '#f2eee2'; k.boite('pierre', GRIS, l + .14, .5, p + .14, 0, -.32); k.boite('lisse', BL, l, h, p, 0, .1); bx(k, 'lisse', NOIR, l + .1, .08, p + .1, 0, h + .1);
  /* une face : aplats [x0, y0, x1, y1, couleur] et traits [x0, y0, x1, y1], en parts de la face */
  const face = (w, A, T) => { for (const [a, b, c, d, col] of A) bx(k, 'lisse', col, (c - a) * w, (d - b) * h, .03, ((a + c) / 2 - .5) * w, .1 + b * h, .012); for (const [a, b, c, d] of [...T, [0, 0, 0, 1], [1, 0, 1, 1], [0, 0, 1, 0]]) bx(k, 'lisse', NOIR, Math.max(.08, (c - a) * w + .08), Math.max(.08, (d - b) * h), .05, ((a + c) / 2 - .5) * w, .1 + b * h - (d === b ? .04 : 0), .02); };
  k.dans(0, 0, p / 2, 0, 1, () => face(l, [[.3, .3, 1, 1, VERMILLON], [0, 0, .3, .3, OUTREMER], [.84, 0, 1, .15, JAUNE]], [[.3, 0, .3, 1], [0, .3, 1, .3], [.84, 0, .84, .3], [.84, .15, 1, .15], [0, .68, .3, .68]]));
  for (const s of [-1, 1]) k.dans(s * l / 2, 0, 0, s * PI / 2, 1, () => face(p, s > 0 ? [[0, .8, .55, 1, JAUNE], [.55, 0, 1, .25, OUTREMER]] : [[0, .55, .55, .8, VERMILLON], [.55, .25, 1, .55, JAUNE]], [[.55, 0, .55, 1], [0, .55, 1, .55], [0, .8, .55, .8], [.55, .25, 1, .25]]));
  k.pousse(0, h + .18, 0, 0, 1, -PI / 2); for (const [a, b, c, d, col] of [[-.5, -.5, 0, .1, JAUNE], [.1, .1, .5, .5, OUTREMER]]) bx(k, 'lisse', col, (c - a) * l, (d - b) * p, .03, (a + c) / 2 * l, b * p, 0); k.tire(); // le toit vu d'en haut
}

/* --- LES BOÎTES DE SOUPE : rouge en haut, blanc en bas, médaille d'or au milieu ; six boîtes en pyramide, celle du sommet ouverte --- */
function conserve(k, x, y, z, ry = 0, r = .5, h = 1.15) {
  k.dans(x, y, z, ry, 1, () => { k.cyl('lisse', '#f3efe4', r, r, h * .5, 24, 0, .04); k.cyl('lisse', '#d4211c', r, r, h * .5 - .04, 24, 0, h * .5 + .04); for (const yy of [0, h - .05]) k.cyl('metal', '#c9ccd6', r + .025, r + .025, .05, 24, 0, yy); k.cyl('metal', OR, .17, .17, .05, 18, 0, h * .5 + .015, r - .01, { rx: PI / 2 }); k.cyl('lisse', '#f3efe4', .11, .11, .06, 14, 0, h * .5 + .01, r - .005, { rx: PI / 2 });
    for (let i = -4; i <= 4; i++) { const a = i * .24; boule(k, 'metal', OR, .035, sin(a) * r, .2, cos(a) * r, { sy: 1.6 }); } });
}
export function soupes(k) {
  k.cyl('marbre', BLANC2, 1.85, 1.95, .3, 34, 0, -.18); const h = 1.17; [[-1.02, 0, 0, .1], [0, 0, .12, -.05], [1.02, 0, 0, .08], [-.52, h, .05, -.1], [.52, h, .05, .12], [0, 2 * h, .08, 0]].forEach(([x, y, z, ry]) => conserve(k, x, .12 + y, z, ry));
  /* le couvercle levé, la cuillère plantée dedans, une coulée de tomate */
  k.dans(0, .12 + 3 * h, .08, 0, 1, () => { k.cyl('metal', '#c9ccd6', .46, .46, .025, 22, -.3, .2, 0, { rz: .9 }); k.cyl('peinture', '#d8401e', .44, .44, .03, 20, 0, -.04); barre(k, 'metal', '#d9dce6', [.1, -.1, .05], [.42, .7, .12], .05); k.boule('metal', '#d9dce6', .11, .45, .78, .13, { sy: 1.4, sx: .5, n: 8 }); k.tour('coulee', '#d8401e', [[0, -.6], [.07, -.55], [.09, -.46], [.06, -.25], [.07, -.02], [0, 0]], 9, .36, -.02, .36, { sz: .6, ry: .78 }); });
  tache(k, '#d8401e', .34, .75, .135, 1.25, 4);
}

/* --- LA TOILE COUCHÉE AU SOL : des coulures noires, blanches, jaunes jetées en tous sens ; le peintre tourne autour, un bâton à la main --- */
export function coulures(k) {
  const R = hasard(57), l = 3.4, p = 2.3, C = ['#17151c', '#17151c', '#f6f2e6', '#e3aa1c', '#17151c', '#f6f2e6', '#c9381e', '#2a54b6'], dans = (v, m) => Math.max(-m, Math.min(m, v));
  bx(k, 'bois', BOISC, l + .12, .05, p + .12, 0, 0); bx(k, 'tissu', '#e9dfc8', l, .04, p, 0, .04);
  for (let i = 0, n = allege() ? 34 : 72; i < n; i++) { const P = []; let a = R(0, TAU), x = R(-l / 2, l / 2) * .85, z = R(-p / 2, p / 2) * .85; for (let j = 0; j < 7; j++) { P.push([x, .085 + .003 * (i % 9), z]); a += R(-1.5, 1.5); const d = R(.3, .8); x = dans(x + cos(a) * d, l / 2 + (i % 9 ? -.06 : .3)); z = dans(z + sin(a) * d, p / 2 + (i % 7 ? -.06 : .25)); } k.tube('lisse', C[i % 8], P, i % 3 ? R(.012, .024) : R(.026, .042), 20, 4); }
  for (let i = 0; i < 60; i++) { const r = R(.025, .09); k.cyl('lisse', C[(i * 3) % 8], r, r, .014, 8, R(-l / 2, l / 2) * .95, .082, R(-p / 2, p / 2) * .95); }
  /* le peintre penché, la boîte d'une main, le bâton de l'autre ; ses pots, ses traces de pas */
  artiste(k, -.35, .08, .25, .9, { s: 1.3, blouse: '#20202a', beret: null, cheveux: '#3a2a22', mains: [[-.24, .5, .22], [.3, .6, .34]] }); k.dans(-.35, .08, .25, .9, 1.3, () => { k.cyl('metal', '#c9ccd6', .08, .08, .15, 10, -.24, .36, .22); k.cyl('lisse', C[3], .07, .07, .02, 10, -.24, .5, .22); barre(k, 'bois', BOISF, [.3, .62, .34], [.5, .4, .62], .025); barre(k, 'lisse', C[0], [.5, .4, .62], [.56, .02, .7], .016); });
  [[-1.5, 1.45, 3], [1.9, .6, 0], [1.75, -1.3, 2], [-2.0, -.4, 6]].forEach(([x, z, c]) => { k.cyl('metal', '#c9ccd6', .15, .15, .26, 12, x, 0, z); k.cyl('peinture', C[c], .135, .135, .02, 12, x, .25, z); tache(k, C[c], .16, x + .25, .012, z + .2, c + 2); }); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) k.boule('lisse', C[0], .06, 1.95 + i * .32, .012, -.2 - i * .12 + s * .1, { sx: 1.7, sy: .12, ry: .35, n: 6 });
}
