/* LA GRANDE MOSQUÉE DE TERRE, comme à Djenné : trois tours hérissées de poutres de palmier, piliers pointus, œufs d'autruche au sommet. C'est le jour du crépissage : toute la ville remet une couche de boue fraîche, les maçons debout sur les poutres, les porteurs en file… et un gamin qui a surtout crépi son petit frère. */
import { E, PI, TAU, sin, cos, abs, max, mix, rev, barre, perche, tore, une, mobile, vif, hach, echelle, fonce, tour, boubou, artisan, corbeille, turban, calotte, allege, geo } from './base.js';
import { chevre } from '../livre_aventure/betes.js';
import { scene, quidam, pose, pas } from '../rome_antique/gens.js';
const Z = 1.05, TX = [-2.75, 0, 2.75], HT = [4.3, 5.1, 4.3], y0 = .5;
const demi = (h, H) => mix(.78, .52, h / H); // demi-largeur d'une tour à la hauteur h
const poutre = (f, a, b) => perche(f, E.poutre, a, b, .035, .035, 'lisse', 5);
export function mosquee(k) {
  const f = k.fins, c = E.banco, c2 = E.banco2;
  k.boite('platre', c2, 9.6, .5, 5.0, 0, 0, -.15); k.boite('platre', fonce(c2, .9), 9.9, .16, 5.3, 0, 0, -.15); for (let i = 0; i < 4; i++) k.boite('platre', fonce(c, .95 + .03 * i), 2.6 - .1 * i, .125 * (4 - i), .24, 0, 0, 2.45 + i * .22);
  k.boite('platre', c, 8.4, 2.5, 3.1, 0, y0, -.9); k.boite('platre', c2, 7.9, .1, 2.6, 0, y0 + 2.42, -.9);
  /* piliers engagés et pinacles */
  const pil = (x, z, h, r = .17) => rev(k, 'platre', c, [[r * 1.25, 0], [r, h * .5], [r * .85, h * .84], [r * .45, h * .96], [0, h * 1.02]], 9, x, y0, z, { sz: 1 });
  for (let i = 0; i < 14; i++) { const x = -4.16 + i * .64; if (TX.some(t => abs(t - x) < .72)) continue; pil(x, .66, 3.25); } for (let i = 0; i < 14; i++) pil(-4.16 + i * .64, -2.45, 3.1); for (const v of [-1, 1]) for (let i = 0; i < 5; i++) pil(v * 4.2, .3 - i * .6, 3.1);
  /* fenêtres étroites entre les piliers */
  for (let i = 0; i < 13; i++) { const x = -3.84 + i * .64; if (TX.some(t => abs(t - x) < .85)) continue; f.boite('lisse', E.boisF, .16, .62, .03, x, y0 + 1.15, .665); f.boite('lisse', E.boisF, .2, .5, .03, x, y0 + .05, .665); }
  /* les trois tours */
  TX.forEach((x, i) => { const H = HT[i], r = Math.SQRT2; rev(k, 'platre', c, [[.78 * r, 0], [demi(H * .8, H) * r, H * .8], [.4 * r, H * .87], [.16 * r, H * .97], [0, H]], 4, x, y0, Z, { a0: PI / 4, a1: PI / 4 + TAU, plat: true });
    for (const v of [-1, 1]) for (const w of [-1, 1]) rev(k, 'platre', fonce(c, 1.05), [[.17, 0], [.14, H * .78], [.07, H * .88], [0, H * .92]], 7, x + v * .68, y0, Z + w * .64, { rz: v * .055, rx: -w * .055 });
    for (let j = 0; j < 5; j++) { const h = H * (.3 + j * .115), d = demi(h, H); for (const q of [-.3, 0, .3]) { poutre(f, [x + q, y0 + h, Z - d - .2], [x + q, y0 + h, Z + d + .36]); if (q) poutre(f, [x - d - .32, y0 + h + .05, Z + q], [x + d + .32, y0 + h + .05, Z + q]); } }
    f.boite('lisse', E.boisF, .5, .95, .04, x, y0, Z + .785); f.cyl('lisse', E.boisF, .25, .25, .04, 12, x, y0 + .93, Z + .765, { rx: PI / 2 }); k.boite('platre', fonce(c, 1.06), .72, .09, .12, x, y0 + 1.2, Z + .76); f.boite('lisse', E.bois, .4, .84, .03, x, y0, Z + .8); for (let j = 0; j < 6; j++) f.boule('lisse', E.or, .025, x - .1 + (j % 2) * .2, y0 + .2 + (j >> 1) * .24, Z + .82, { n: 5 });
    f.boule('lisse', '#fffdf4', .15, x, y0 + H + .1, Z, { n: 11, sy: 1.3 }); });
  for (let i = 0; i < 9; i++) poutre(f, [-3.9 + i * .97, y0 + 2.2, .5], [-3.9 + i * .97, y0 + 2.2, 1.0]);
  /* cheminées d'aération sur le toit */
  for (let i = 0; i < 12; i++) f.cyl('lisse', E.tuf, .09, .12, .14, 8, -3.2 + (i % 6) * 1.25, y0 + 2.5, -1.3 - (i / 6 | 0) * .7);
  /* la boue fraîche, plus sombre, qui gagne sur le mur ; les échelles */
  for (const [x0, x1, h] of [[.8, 1.95, 1.9], [-1.95, -.8, .9]]) k.plaque('lisse', '#a85f38', [[x0, 0], [x1, 0], ...Array.from({ length: 8 }, (_, i) => [mix(x1, x0, i / 7), h + .34 * hach(i, x0 * 9 + 20)])], .05, 0, y0, .655);
  echelle(k, [1.45, y0, 1.25], [1.45, y0 + 2.35, .82], .3, 9); echelle(k, [-1.35, y0, 1.25], [-1.35, y0 + 2.5, .85], .3, 9);
}
const truelle = q => { q.cyl('lisse', E.bois, .012, .012, .1, 5, 0, -.03, 0); q.boite('lisse', E.boue, .1, .09, .04, 0, .06, 0); };
export const macons = k => scene(k, [
  ...TX.flatMap((x, i) => { const H = HT[i], n = [0, 1][i % 2], h = H * (.3 + n * .115) + .035, d = demi(h, H); return [[x + (i - 1) * .06, y0 + h, Z + d + .2, PI, artisan({ p: [4, 3, 4][i], c: [E.indigoC, E.or, E.turq][i], c2: E.lin, tete: [turban(E.lin), calotte(E.rouge), turban(E.or)][i], tient: truelle }), t => { const a = t * 2.6 + i * 2; return pose('debout', { md: [-.1 + .13 * cos(a), .3 + .13 * sin(a), .17], mg: [.17, .32, .15], pd: [-.13, .045, 0], pg: [.13, .045, 0], t: [.15 * sin(t * .8 + i), .05] }); }, 1.05]]; }),
  [1.45, y0 + 1.1, 1.25, PI, artisan({ p: 4, c: E.rouge, c2: E.or, tete: corbeille() }), t => { const a = t * 3; return pose('debout', { pd: [-.07, .06 + .1 * max(0, sin(a)), .06], pg: [.07, .06 + .1 * max(0, -sin(a)), .06], md: [-.14, .5, .04], coude: [[-1, .2, .1], null], mg: [.1, .3, .16] }); }, 1.05]
]);
/* Devant : la fosse à boue, la ronde des porteurs, les enfants */
export function fosse(k) { const f = k.fins; k.cyl('lisse', E.bancoF, 1.12, 1.2, .1, 22, 0, -.02, 0, { sz: .66 }); k.cyl('lisse', E.boue, .98, .98, .05, 22, 0, .05, 0, { sz: .64 }); for (let i = 0; i < 9; i++) f.boule('lisse', fonce(E.boue, 1.15), .1 + .06 * hach(i, 1), .8 * cos(i * 2.4) * hach(i, 3), .1, .5 * sin(i * 2.4) * hach(i, 4), { n: 7, sy: .4 }); for (const [x, z] of [[1.55, .3], [1.75, -.15], [-1.5, .45]]) { rev(f, 'lisse', E.paille, [[0, 0], [.12, .01], [.2, .17], [.17, .17], [0, .13]], 10, x, 0, z); f.boule('lisse', E.boue, .15, x, .15, z, { n: 8, sy: .5 }); } for (let i = 0; i < 3; i++) rev(f, 'lisse', i % 2 ? E.tuf : E.banco2, [[0, 0], [.13, .02], [.19, .16], [.1, .29], [.07, .33], [.1, .36], [0, .33]], 11, -1.95 + i * .34, 0, -.1 + .2 * (i % 2)); }
export const porteurs = k => scene(k, [
  ...[0, 1, 2, 3, 4].map(i => [0, 0, 0, 0, i % 2 ? artisan({ p: 4, c: [E.turq, E.or][i >> 1], tete: corbeille(E.paille, E.boue) }) : boubou({ p: [4, 3, 4][i >> 1], c: [E.indigoC, E.rose, E.or][i >> 1], c2: E.lin, robeL: 0, bouche: 'rit', tete: corbeille(E.paille, i === 4 ? null : E.boue) }), (t, g) => { const a = t * .32 + i * TAU / 5, x = .55 + 2.15 * cos(a), z = -.35 + .95 * sin(a); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-2.15 * sin(a), .95 * cos(a)); const m = t * 6 + i; return pas(m, .13, { md: [-.13, .5, .03], coude: [[-1, .2, .1], null], h: .35, t: [0, -.02] }); }, 1.05]),
  /* le petit frère entièrement crépi, et l'artiste */
  [-.28, .06, .12, .4, artisan({ enfant: true, peau: '#9a5733', c: '#8a4a2a', c2: '#7a3f24', cv: '#7a3f24', bouche: 'rit', pieds: '#7a3f24', yeux: 'ronds' }), t => pose('hourra', { h: .34 + .03 * abs(sin(t * 5)), t: [.2 * sin(t * 2), 0] })],
  [-.72, .06, .1, 1.5, artisan({ enfant: true, p: 4, c: E.turq, bouche: 'rit', yeux: 'joie', tient: truelle }), t => pose('montre', { md: [-.02, .28 + .09 * sin(t * 4), .28], mg: [.17, .1, .12] })]
]);
/* ---------- Les manuscrits de Tombouctou : sous le dais, des coffres de livres ; l'astronome montre les étoiles, et la chèvre a faim de savoir ---------- */
const page = (q, x, y, z, rx = 0, i = 0) => { q.pousse(x, y, z, 0, 1, rx); q.boite('lisse', '#fbe7b4', .3, .4, .012, 0, 0, 0); q.boite('lisse', [E.indigo, E.turqF][i % 2], .24, .2, .006, 0, .16, .008); for (let j = 0; j < 7; j++) q.boule('lisse', E.or, .014, -.09 + .18 * hach(j, i + 1), .19 + .14 * hach(j, i + 4), .013, { n: 4 }); for (let j = 0; j < 4; j++) q.boite('lisse', j ? '#8a5a3a' : E.rouge, .22, .012, .005, 0, .03 + j * .03, .008); q.tire(); };
export function ecole(k) {
  const f = k.fins; for (const [x, z, h] of [[-1.15, -.75, 1.75], [1.15, -.75, 1.75], [-1.15, .7, 1.35], [1.15, .7, 1.35]]) k.cyl('lisse', E.boisF, .035, .045, h, 7, x, 0, z); for (let i = 0; i < 8; i++) k.add('tissu', une('em-dais' + i, () => { const g = [], a = -1.25 + i * .3125, b = a + .3125, L = [[-.86, 1.76], [0, 1.47], [.82, 1.34], [.87, 1.12]]; for (let j = 0; j + 1 < L.length; j++) { const [z0, y] = L[j], [z1, y1] = L[j + 1]; g.push(a, y, z0, a, y1, z1, b, y1, z1, a, y, z0, b, y1, z1, b, y, z0); } return geo(g); }), i % 2 ? E.lin : E.indigo);
  f.boite('lisse', E.rouge, 2.3, .03, 1.35, 0, 0, 0); f.boite('lisse', E.or, 2.1, .034, 1.15, 0, 0, 0); f.boite('lisse', E.rougeF, 2.0, .038, 1.05, 0, 0, 0); for (let i = 0; i < 7; i++) f.boite('lisse', i % 2 ? E.or : E.turq, .16, .042, .16, -.84 + i * .28, 0, .0, PI / 4);
  for (const [x, z, c] of [[-.85, -.45, E.rougeF], [.85, -.5, '#7a4a24']]) { k.boite('lisse', c, .56, .3, .36, x, .03, z); for (const v of [-1, 1]) f.boite('lisse', E.or, .05, .31, .37, x + v * .18, .028, z); k.boite('lisse', fonce(c, 1.2), .56, .05, .36, x, .48, z - .24, 0, -1.25); for (let i = 0; i < 5; i++) f.boite('lisse', ['#e9c27a', E.turqF, E.rouge, '#c98a4a', E.indigo][i], .09, .2 + .03 * (i % 2), .26, x - .2 + i * .1, .2, z, 0, 0, .06 * (i % 3 - 1)); }
  k.boite('lisse', E.bois, .7, .04, .34, 0, .26, .22); for (const v of [-1, 1]) k.boite('lisse', E.boisF, .05, .24, .3, v * .28, .03, .22); f.boite('lisse', '#fbe7b4', .26, .015, .2, -.14, .3, .22); f.boite('lisse', '#fbe7b4', .26, .015, .2, .14, .3, .22);
  for (let i = 0; i < 4; i++) f.boite('lisse', ['#c98a4a', E.turqF, E.rouge, '#e9c27a'][i], .3, .06, .22, -.4, .04 + i * .061, .42, .2 * i);
}
export const lecture = k => scene(k, [
  [0, .04, -.12, 0, boubou({ p: 4, c: E.lin, c2: E.turq, barbe: 'courte', cv: 'gris', tete: turban(E.lin, E.turq), tient: q => page(q, 0, -.12, .03, 0, 0) }), t => pose('tailleur', { md: [-.17, .42 + .02 * sin(t * 1.4), .2], coude: [[-1, .1, .1], null], od: { d: [0, 1, .1], n: [0, 0, 1] }, mg: [.12, .18, .24], t: [.25 * sin(t * .7), -.05] })],
  [-.62, .04, .62, 2.6, boubou({ p: 3, enfant: true, c: E.turq, tete: calotte(E.rouge) }), t => pose('tailleur', { md: [-.06, .1, .2], mg: [.06, .1, .2], t: [.1 * sin(t), -.25] })],
  /* le tir à la corde avec la chèvre */
  [.95, .0, .78, 1.5, boubou({ p: 4, c: E.or, c2: E.rouge, robeL: 0, bouche: 'crie', sourcils: .5, tete: calotte(E.indigo) }), t => { const u = .05 * sin(t * 5); return pose('ferme', { pen: -.3, h: .32, pd: [-.1, .045, .12, 0, .2], pg: [.1, .045, .2, 0, .2], md: [-.06, .17, .24 + u], mg: [.06, .17, .24 + u], t: [0, .1] }); }]
], G => { const c = mobile(q => chevre(q, '#f3e8d6'), { ombre: true }), p = mobile(q => { q.boite('lisse', '#fbe7b4', .42, .012, .26, 0, 0, 0); for (let j = 0; j < 5; j++) q.boule('lisse', E.or, .016, -.14 + j * .06, .012, .06 * (j % 2), { n: 4 }); }); c.position.set(1.98, 0, .84); c.rotation.y = -1.6; c.scale.setScalar(.9); p.position.set(1.42, .55, .82); G.add(c, p); return t => { const u = .05 * sin(t * 5); c.position.x = 1.98 + u; c.rotation.x = -.04 - .04 * sin(t * 5); p.position.x = 1.42 + u; p.rotation.z = -.12 + .05 * sin(t * 9); }; });
void tore; void vif; void tour; void quidam; void allege; void barre;
