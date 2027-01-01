/* LA FLORE, d'ouest en est : pommiers et chênes ronds de la Comté, sapins sombres autour de Bree et du Mont Venteux, érables d'or et de cuivre à Fondcombe, sapins au pied du Caradhras,
   saules sur l'Anduin, chênes noirs de Fangorn derrière Isengard, sapins effilés et chênes verts de l'Ithilien, arbres morts et calcinés au Mordor. Les mallorns de la Lórien sont modelés à part.
   Peu de modèles, légers, teintés arbre par arbre : la même ramure sert à la Comté (vert tendre), à Fondcombe (or, cuivre) et à Fangorn (vert noir). */
import { THREE, semer as semerSocle, fleurs, gazon, points, feuillage, mat } from '../../socle/index.js';
import { allege, hasard, tronc, Kit } from './communs.js';
import { zRoute, MARAIS, MARE, KHELED, MORGUL } from './plan.js';
import { tdRamure, tdPin, tdBoisMort } from './maquette.js';
const VERT = '#79c450', VERT2 = '#5aa33e', NOIRV = '#3f6a3a', OR = '#f0b83a', CUIVRE = '#e07a2a', OLIVE = '#8ab04a';
/* [x, z, taille, teinte] ; teinte null = sans teinte */
const FEUILLUS = [[-21.2, -1.4, .55, VERT], [-18.3, -.8, .5, VERT], [-14.9, -1.7, .45, VERT2], [-21.4, 2.3, .45, VERT], [-18.4, 8.4, .5, VERT2], [-12.6, 9.0, .45, VERT], [-18.6, -6.6, .85, VERT2], [-20.6, -5.2, .75, VERT], [-14.6, -6.9, .7, VERT2], [-11.3, 9.6, .6, VERT2],
  [-6.9, -3.6, .6, OR], [-3.4, -3.7, .55, CUIVRE], [-7.6, -7.0, .55, CUIVRE], [-4.0, -8.0, .5, OR], [-5.2, -9.6, .55, OR], [-2.9, 3.7, .5, OR], [-6.2, 3.2, .5, CUIVRE], [-4.0, 5.2, .5, OR], [-6.6, 6.4, .5, OR],
  [3.2, 6.0, .55, OR], [4.6, 7.5, .5, OR], [4.9, 5.0, .5, OR], [3.6, 4.2, .42, '#ffd86a'], [5.4, 9.6, .5, OR], [-.35, 10.4, .5, OR], [.9, 12.35, .42, '#ffd86a'], [5.2, 11.7, .45, '#ffd86a'],
  [6.0, -3.9, .6, OLIVE], [8.2, -2.9, .55, OLIVE], [5.8, 4.6, .55, OLIVE], [8.4, 6.0, .5, OLIVE],
  [10.4, -12.2, .7, NOIRV], [12.4, -12.0, .75, NOIRV], [9.6, -11.1, .6, NOIRV], [12.0, 3.9, .7, VERT2], [14.8, 3.6, .6, VERT]];
const SAPINS = [[-12.0, -6.4, .7], [-14.9, -8.7, .6], [-11.6, -9.5, .75], [-8.2, -10.6, .8], [-12.6, -2.7, .55], [-3.9, -7.4, .6], [-2.6, -8.1, .7], [.4, -8.2, .65], [-11.0, 3.3, .6], [-10.4, 6.9, .55], [-13.2, 3.3, .5]];
const CYPRES = [[11.8, 5.6, .6], [14.9, 6.0, .55], [12.4, 7.7, .6], [15.0, 4.4, .5], [11.5, 3.0, .5], [13.8, 8.1, .55]];
const MORTS = [[16.2, 2.3, .6], [17.6, 5.5, .5], [19.4, 5.8, .55], [20.9, 1.7, .5], [15.9, -8.7, .6], [9.2, 4.4, .45], [11.6, 8.7, .45], [9.0, 8.3, .5]];
/* La ramure ronde : tronc court, deux masses de feuilles claires (la teinte de chaque arbre les colore) */
function feuillu() { const k = new Kit(3); tdRamure(k); tronc(k, '#8a6a4e', [[0, -.1, 0], [.05, .9, 0], [-.04, 1.7, .03]], .22, .09, { n: 4, cotes: 6, pied: .5 }); feuillage(k, '#ffffff', 1.0, 0, 2.15, 0, 1, { leger: true }); feuillage(k, '#f4f4ec', .72, .55, 1.65, .25, 3, { leger: true }); return k.groupe(); }
function sapin() { const k = new Kit(4); tdPin(k); return k.groupe(); }
function mort() { const k = new Kit(6), r = hasard(8); tronc(k, '#3a3034', [[0, -.1, 0], [.08, .9, 0], [-.05, 1.6, .05]], .16, .05, { n: 4, cotes: 5 }); for (let i = 0; i < 4; i++) { const a = i * 1.7, y = .7 + i * .25; tronc(k, '#3a3034', [[0, y, 0], [Math.cos(a) * .35, y + .3, Math.sin(a) * .35], [Math.cos(a) * .6, y + .45 + r(0, .2), Math.sin(a) * .6]], .06, .015, { n: 3, cotes: 4 }); } tdBoisMort(k); return k.groupe(); }
/* Semer, mais la teinte propre à chaque arbre ne colore que son feuillage : l'écorce garde sa couleur */
const BLANC = new THREE.Color(1, 1, 1), semer = (ile, g, P, o) => { const L = semerSocle(ile, g, P, o); for (const m of L) if (m.material === mat('ecorce')) { P.forEach((p, i) => { if (p.c) m.setColorAt(i, BLANC); }); if (m.instanceColor) m.instanceColor.needsUpdate = true; } return L; };
const pose = (ile, L, f) => { const P = L.filter(([x, z]) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.6 && ile.libre(x, z, .3)); P.forEach(([x, z]) => ile.reserver(x, z, .4)); return P.map(([x, z, s, c], i) => ({ x, z, s, ry: i * 2.3 + x, ...f?.(c, i) })); };
export function arbres(ile) {
  const r = hasard(12); semer(ile, feuillu(), pose(ile, FEUILLUS, (c) => { const q = r(.9, 1.08); return { c: '#' + [1, 2, 3].map(j => Math.min(255, Math.round(parseInt(c.slice(2 * j - 1, 2 * j + 1), 16) * q)).toString(16).padStart(2, '0')).join('') }; }), { enfonce: .04 });
  const S = [...pose(ile, SAPINS), ...pose(ile, CYPRES.map(([x, z, s]) => [x, z, s * .8])), ...points(ile, { n: allege() ? 6 : 12, zone: (x, z) => x > -4.5 && x < 3.2 && z < -7.4 && ile.hauteur(x, z) < 2.8 ? 1 : 0, s: [.45, .7], ecart: .9, pente: 1.5, graine: 4 })]; semer(ile, sapin(), S, { enfonce: .05 });
  semer(ile, mort(), pose(ile, MORTS), { enfonce: .03 });
}
/* L'herbe d'ouest en est (clairsemée sur l'herbe dorée du Rohan) ; rien sur la cendre ni dans les marais. Un seul gazon par île : il est calculé d'avance en arrière-plan */
export async function herbes(ile) {
  const marais = (x, z) => Math.hypot((x - MARAIS.x) / (MARAIS.rx + 1.2), (z - MARAIS.z) / (MARAIS.rz + 1)) < 1;
  await gazon(ile, { n: allege() ? 2200 : 3400, h: .202, zone: (x, z) => x > 16.2 || marais(x, z) || Math.hypot(x - MORGUL[0], z - MORGUL[1]) < 2.3 || [MARE, KHELED].some(l => Math.hypot((x - l.x) / (l.rx + .4), (z - l.z) / (l.rz + .4)) < 1) ? 0 : x > 8.8 && z < zRoute(x) - .8 ? .3 : 1 });
  fleurs(ile, { n: allege() ? 150 : 270, couleurs: ['#ff5c9a', '#ffd23a'], graine: 6, zone: (x, z) => x < -13.5 ? 1 : x > 11 && x < 15.2 && z > 2.8 ? .5 : x > 2.4 && x < 5.6 && z < -2.6 ? .6 : 0 });
}
