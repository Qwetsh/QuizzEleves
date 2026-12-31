/* LA FLORE, région par région : pommiers à l'ouest, chênes au cœur du pays, sapins sur les pentes des Alpes, rangs de vigne en Bourgogne,
   champ de lavande, cyprès et palmiers sur la côte du sud ; et dans tous les prés, des fleurs bleu-blanc-rouge. */
import { semer, points, modele, fleurs } from '../../socle/index.js';
import { Kit, sin, cos, TAU, allege } from './communs.js';
import { zRoute, BAIE } from './plan.js';
/* Touffe de lavande : un coussin vert hérissé d'épis violets ; un pied de vigne : cep, feuillage et grappes (une seule matière, pour un seul appel) */
const lavande = () => { const k = new Kit(31); k.varie = .1; k.boule('feuille', '#6f8f62', .2, 0, .06, 0, { n: 5, sy: .5, sx: 1.6 }); for (let i = 0; i < 6; i++) { const a = i * 2.4, e = .05 + .13 * Math.sqrt(i / 6); k.boule('feuille', i % 2 ? '#8a5ad0' : '#a67ae6', .055, cos(a) * e * 1.6, .2, sin(a) * e, { n: 4, sy: 2.4 }); } return k.groupe({ ombre: false }); };
const cep = (k, i) => { k.cyl('bois', '#6a4a2e', .03, .035, .42, 5); for (let j = 0; j < 3; j++) k.boule('feuille', j % 2 ? '#4f8a2e' : '#6aa23a', .17, -.15 + j * .15, .42 + .04 * (j % 2), 0, { n: 6, sy: .8, sz: .7 }); k.boule('lisse', '#5a2a6a', .06, .05 * (i % 3 - 1), .3, .1, { n: 5, sy: 1.4 }); };
/* Arbres bâtis dans le kit même de l'île (ils ne coûtent aucun appel de dessin de plus) : le pommier à pommes rouges, le chêne rond, le cyprès en fuseau, le palmier aux palmes tombantes, le pied de vigne */
const pommier = (k, i) => { k.cyl('bois', '#6a4a30', .05, .075, .5, 6); for (const [x, y, z, r] of [[0, .78, 0, .36], [.24, .64, .1, .26], [-.22, .66, -.08, .27], [.04, .6, -.24, .24]]) k.boule('feuille', i % 2 ? '#4f9a34' : '#5aa63a', r, x, y, z, { n: 7 }); for (let j = 0; j < 6; j++) { const a = j * 2.3 + i; k.boule('lisse', '#e0302a', .045, cos(a) * .3, .62 + .14 * sin(j * 1.7), sin(a) * .26, { n: 5 }); } };
const chene = (k, i) => { k.cyl('bois', '#5e4530', .08, .13, .6, 6); k.cyl('bois', '#5e4530', .04, .06, .4, 5, .12, .5, 0, { rz: -.6 }); for (const [x, y, z, r] of [[0, 1.02, 0, .46], [.4, .88, .12, .33], [-.36, .9, -.1, .35], [.08, .84, -.38, .31], [-.12, 1.28, .1, .29]]) k.boule('feuille', i % 2 ? '#3f8a34' : '#4c9c3a', r, x, y, z, { n: 7 }); };
const cypres = k => { k.cyl('bois', '#5a4030', .04, .05, .22, 5); k.boule('feuille', '#2f5e30', .22, 0, 1.0, 0, { n: 7, sy: 3.6 }); k.boule('feuille', '#3a6e36', .16, .05, 1.25, .04, { n: 6, sy: 3.0 }); };
const palmier = (k, i) => { const v = i % 2 ? 1 : -1, P = [[0, 0, 0], [.06 * v, .5, .02], [.18 * v, 1.0, .04], [.3 * v, 1.42, .05]]; k.tube('bois', '#a8814e', P, .055, 6, 6); for (let j = 0; j < 7; j++) { const a = j * TAU / 7 + i; k.boule('feuille', j % 2 ? '#3f9a3a' : '#57b043', .36, P[3][0] + cos(a) * .26, 1.42, P[3][2] + sin(a) * .26, { n: 6, sy: .07, sz: .3, rz: -.5, ry: -a }); } k.boule('bois', '#7a5a34', .08, P[3][0], 1.4, P[3][2], { n: 6 }); };
const dans = (a, b, x) => x > a && x < b ? 1 : 0;
export function flore(ile, k) {
  const H = ile.hauteur, rz = (x, z) => z - zRoute(x);
  /* sapins des Alpes, sous la neige */
  const S = points(ile, { n: allege() ? 60 : 95, ecart: .7, s: [.55, 1.0], graine: 3, pente: 2.4, zone: (x, z) => x > 7.4 && rz(x, z) < -1.8 && H(x, z) > .25 && H(x, z) < 2.2 ? .95 : 0, reserve: true });
  semer(ile, modele('sapin', 0), S, { enfonce: .05 });
  /* pommiers de l'ouest, chênes du centre */
  const pose = (L, f, m = 1) => L.forEach((p, i) => k.dans(p.x, H(p.x, p.z) - .04, p.z, p.ry || i * 1.7, p.s * m, () => f(k, i)));
  pose(points(ile, { n: 9, ecart: 1.4, s: [.75, 1.0], graine: 7, zone: (x, z) => x < -12.5 && Math.abs(rz(x, z)) > 1.7 ? .9 : 0, reserve: true }), pommier);
  pose(points(ile, { n: 12, ecart: 1.5, s: [.85, 1.1], graine: 9, zone: (x, z) => dans(-10, 2.5, x) * (rz(x, z) > 1.8 || rz(x, z) < -1.9 ? .6 : 0), reserve: true }), chene);
  /* la côte du sud : cyprès et palmiers */
  const sud = points(ile, { n: 14, ecart: 1.2, s: [.55, .85], graine: 17, zone: (x, z) => x > 3 && rz(x, z) > 2 && Math.hypot((x - BAIE.x) / BAIE.rx, (z - BAIE.z) / BAIE.rz) > 1.25 ? .8 : 0, reserve: true });
  pose(sud.filter((_, i) => i % 2 === 0), cypres, 1.3); pose(sud.filter((_, i) => i % 2 === 1), palmier, 1.7);
  /* rangs de lavande et de vigne */
  const L = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 14; j++) { const x = 7.0 + j * .36, z = 3.6 + i * .55 + .05 * sin(j); if (ile.libre(x, z, .25) && H(x, z) < .6) L.push({ x, z, s: .9 + .1 * ((i + j) % 3) / 2, ry: 0 }); } semer(ile, lavande(), L, { ombre: false });
  const V = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 13; j++) { const x = 2.5 + i * .4, z = -9.9 + j * .5; if (ile.libre(x, z, .2) && rz(x, z) < -1.6) V.push({ x, z, s: .9, ry: Math.PI / 2 }); } pose(V, cep);
  /* fleurs, en un seul semis : bleuets, marguerites et coquelicots, bleu-blanc-rouge dans tous les prés */
  fleurs(ile, { n: allege() ? 200 : 380, couleurs: ['#3a5aff', '#ffffff', '#e8302a'], zone: (x, z) => x < -12 ? .8 : x > 7.6 && rz(x, z) < -1.6 && H(x, z) < 1.2 ? .9 : x < 3 && rz(x, z) > 1.6 ? .45 : 0, graine: 4, s: [.7, 1.2] });
}
