/* LA COUR DES ALAMBICS : on y tire l'huile essentielle de la lavande. Vapeur et parfum montent dans le chapiteau, passent le col de cygne, se condensent dans le serpentin noyé d'eau froide ;
   dans le vase, l'huile dorée (plus légère) flotte sur l'eau. Derrière : la distillerie. Devant : le champ de lavande. */
import { fumee, semer } from '../../socle/index.js';
import { C, Kit, PI, TAU, sin, cos, corps, fenetre, porte, toit, cheminee, barre, anneau, disque, tore, perso } from './communs.js';
import { piece, PROFIL, goutte } from './verrerie.js';
import { L, route } from './plan.js';
const [X, Z] = L.alambics, RY = .14;
function alambic(k, x, z, s, sens) { // sens : côté du serpentin
  k.dans(x, 0, z, 0, s, () => {
    k.cyl('brique', '#b5644a', .84, .94, .95, 26, 0, -.05); k.cyl('platre', C.creme2, .96, .96, .1, 26, 0, .88); k.plaque('lisse', '#3a2430', [[-.24, 0], [.24, 0], [.24, .24], ...Array.from({ length: 7 }, (_, i) => [cos(i / 6 * PI) * .24, .24 + sin(i / 6 * PI) * .2])], .08, 0, .14, .9); k.plaque('lumineux', '#ff9a3c', [[-.17, 0], [.17, 0], [.17, .2], ...Array.from({ length: 7 }, (_, i) => [cos(i / 6 * PI) * .17, .2 + sin(i / 6 * PI) * .14])], .05, 0, .17, .93); for (let i = 0; i < 3; i++) k.cyl('bois', C.boisF, .05, .05, .42, 7, -.12 + i * .12, .1, 1.05, { rx: PI / 2 });
    k.tour('metal', C.cuivre, [[.6, .9], [.82, 1.02], [.93, 1.32], [.9, 1.62], [.72, 1.92], [.46, 2.08], [.36, 2.14]], 36); for (const [r, y] of [[.95, 1.36], [.47, 2.1]]) anneau(k, 'metal', C.cuivreC, r, .035, y, { n: 32 }); for (let i = 0; i < 18; i++) k.boule('metal', C.cuivreC, .03, cos(i / 18 * TAU) * .955, 1.24, sin(i / 18 * TAU) * .955, { n: 6 }); for (const q of [-1, 1]) tore(k, 'metal', C.laiton, .13, .03, q * .98, 1.5, 0, { ry: 0, n: 12 });
    k.tour('metal', C.cuivre, [[.36, 2.14], [.37, 2.24], [.56, 2.42], [.62, 2.62], [.54, 2.84], [.3, 3.02], [.2, 3.14]], 30); anneau(k, 'metal', C.cuivreC, .38, .035, 2.22, { n: 24 });
    const xs = sens * 2.05; k.tube('metal', C.cuivre, [[0, 3.05, 0], [sens * .02, 3.38, 0], [sens * .32, 3.66, 0], [sens * .8, 3.56, 0], [sens * 1.5, 2.9, 0], [xs - sens * .1, 2.2, 0], [xs, 1.75, 0]], .15, 34, 12); for (const [q, y] of [[.32, 3.66], [1.5, 2.9]]) k.boule('metal', C.cuivreC, .19, sens * q, y, 0, { n: 12 });
    /* cuve du serpentin */
    k.cyl('planches', C.bois, .66, .6, 1.62, 22, xs, 0, 0, { ouvert: true }); k.cyl('planches', C.boisF, .6, .58, 1.6, 20, xs, 0, 0, { ouvert: true, sx: -1 }); for (const y of [.25, .85, 1.42]) anneau(k, 'metal', C.cuivre, .625 + y * .025, .03, y, { x: xs, n: 26 }); disque(k, 'liquide', C.eau, .6, xs, 1.46, 0, 22); const P = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 2.4; P.push([xs + cos(a) * .4, 1.62 - .02 - i * .012, sin(a) * .4]); } k.tube('metal', C.cuivreC, P, .055, 60, 8);
    barre(k, 'metal', C.cuivre, [xs, .72, .55], [xs, .62, .86], .09, 8); k.boite('platre', C.creme2, .7, .22, .6, xs, -.05, 1.0);
    /* vase florentin : l'huile essentielle flotte sur l'eau florale */
    piece(k, PROFIL.flacon(.2, .13, .42), { x: xs, y: .17, z: .92, couches: [['#a9e2ee', .22], ['#f2c02e', .29]], n: 18 }); k.tube('vitre', C.verre, [[xs + .19, .22, .92], [xs + .3, .24, .92], [xs + .31, .42, .92], [xs + .4, .44, .92], [xs + .42, .34, .92]], .025, 14, 6);
  });
}
export function alambics(k, G, sol) {
  const y = sol(X, Z), bouge = []; k.pousse(X, y, Z, RY);
  alambic(k, -.55, 0, .98, 1); alambic(k, -2.75, .55, .66, -1);
  /* distillerie : murs crème, toit d'ardoise, porte cochère, bouquets qui sèchent sous l'auvent */
  k.pousse(-.5, 0, -2.25); corps(k, 5.2, 2.1, 1.8, {}); toit(k, 2.35, 1.35, 5.7, 0, 2.05, 0, PI / 2); porte(k, 0, 0, .9, 1.0, 1.55, { c: C.ardoise }); for (const x of [-1.75, 1.75]) fenetre(k, x, .62, .9, .55, .95, { volets: C.ardoise }); const ch = cheminee(k, 1.7, 2.45, -.35, 1.2);
  for (let i = 0; i < 9; i++) if (i !== 4) { const q = -2.2 + i * .55; barre(k, 'tissu', '#c9a878', [q, 1.98, 1.02], [q, 1.82, 1.02], .02); k.cone('feuille', '#7f9a62', .07, .22, 7, q, 1.62, 1.02); k.cone('feuille', '#8a5fd0', .1, .26, 8, q, 1.42, 1.02, { rz: PI }); } k.tire();
  /* corbeilles de lavande, bidon d'essence */
  for (const [x, z, s] of [[-1.55, 1.35, 1], [-.1, 1.55, .85], [2.6, .9, .9]]) k.dans(x, 0, z, x, s, () => { k.tour('chaume', '#c79a5a', [[.2, 0], [.28, .1], [.3, .3], [.27, .31]], 14); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .055 * Math.sqrt(i); barre(k, 'feuille', '#7f9a62', [cos(a) * r * .8, .2, sin(a) * r * .8], [cos(a) * r * 1.3, .45, sin(a) * r * 1.3], .02); k.cyl('feuille', i % 3 ? '#8a5fd0' : '#a57ee6', .015, .035, .15, 5, cos(a) * r * 1.35, .43, sin(a) * r * 1.35); } });
  perso(k, .35, 0, 1.45, .5, { bras: [1.1, 1.1], cheveux: '#d9b060', peau: '#f0c39a', long: true, tient: q => { for (let i = 0; i < 7; i++) q.cyl('feuille', '#8a5fd0', .012, .03, .16, 5, -.12 + (i % 3) * .04, .05 + (i % 2) * .05, .02 * i); } }); k.tire();
  const monde = (a, b, c) => { const co = cos(RY), si = sin(RY); return [X + a * co + c * si, y + b, Z - a * si + c * co]; };
  for (const [a, s, sens] of [[-.55, .98, 1], [-2.75, .66, -1]]) { const p = monde(a + sens * 2.05 * s, .6 * s, (a < -1 ? .55 : 0) + .9 * s); bouge.push(goutte(Kit, G, p[0], p[1], y + .46 * s, p[2], { c: '#f0d878', r: .04 * s, T: 2.6, ph: a })); }
  const q = monde(-.5 + ch[0], ch[1], -2.25 + ch[2]); fumee(G, ...q, { couleur: '#e6e2f2', taille: .8, monte: 2.6, n: 9 }); { const v = monde(1.46, 1.7, 0); fumee(G, ...v, { couleur: '#ffffff', taille: .38, monte: .9, n: 5, opacite: .2 }); }
  return t => { for (const f of bouge) f(t); };
}
export function lavande(ile, sol) {
  const k = new Kit(21), r = k.r; k.boule('feuille', '#7f9468', .15, 0, .08, 0, { n: 7, sy: .75 }); for (let i = 0; i < 17; i++) { const a = i * 2.4, q = .035 * Math.sqrt(i), x = cos(a) * q, z = sin(a) * q, h = r(.2, .3), u = 1.9; barre(k, 'feuille', '#8a9f70', [x, .08, z], [x * u, h, z * u], .014); k.cyl('feuille', r.de(['#7d4fd0', '#9468e0', '#6b3fc0']), .012, .032, .15, 5, x * u * 1.04, h - .02, z * u * 1.04, { rz: -x * 2, rx: z * 2 }); }
  const P = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) { const x = L.lavande[0] - 1.15 + i * .29 + r(-.03, .03), z = L.lavande[1] - 1.05 + j * .5 + .12 * sin(i * .5); if (z < route(x) - 1.35) P.push({ x, z, s: r(.9, 1.15), ry: r(0, 6) }); } semer(ile, k.groupe(), P); return P;
}

