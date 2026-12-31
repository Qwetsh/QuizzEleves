/* LA VILLE QUI SE REPLIE : une rue de Paris sort de l'affiche, se relève et se replie par-dessus elle-même ; ses immeubles à toits de zinc restent plantés sur le trottoir, debout, couchés, puis la tête en bas,
   et on s'y promène comme si de rien n'était. Devant, sur un guéridon, la petite toupie d'argent tourne, tourne, et ne tombe jamais. Repère : le pied de la rue, la rue repliée vers -z. */
import { PI, sin, cos, bx, barre, perle, lum, nappe, acteur, panneau } from './communs.js';
const R = 2.5, L1 = 2.5, LA = PI * R, L3 = 2.1, LT = L1 + LA + L3;
/* Le long de la rue (s) : hauteur, profondeur, angle de la normale */
const at = s => { if (s < L1) return [0, 2.3 - s, 0]; if (s < L1 + LA) { const f = (s - L1) / R; return [R * (1 - cos(f)), -.2 - R * sin(f), f]; } return [2 * R, -.2 + s - L1 - LA, PI]; };
const sur = (s, x, h = 0) => { const [y, z, f] = at(s); return [x, y + h * cos(f), z + h * sin(f)]; };
/* Immeuble haussmannien : façade crème, fenêtres, toit de zinc ; « rue » = côté de la rue (-1 ou 1) */
function immeuble(k, h, rue, c) { k.boite('lisse', c, .74, h, .95); bx(k, 'lisse', '#d8c8a8', .78, .07, .99, 0, h * .28, 0); k.prisme('lisse', '#5f7aa8', .74, .42, .95, 0, h, 0); for (let j = 0; j < Math.floor(h / .32); j++) for (const z of [-.28, 0, .28]) { lum(k, j % 2 ? .5 : .85, q => bx(q, 'lumineux', (j * 3 + z * 7) % 4 > 2 ? '#ffd88a' : '#2c3446', .02, .17, .12, -rue * .375, .14 + j * .32, z)); bx(k, 'metal', '#2a2a32', .05, .02, .16, -rue * .39, .12 + j * .32, z); } }
export function inception(k, T, A) {
  const n = T.ici(k);
  /* la chaussée, les trottoirs, l'épaisseur */
  const bande = (x0, x1, h, c, m = 'lisse', sens = 1) => k.add(m, nappe((u, v) => sur(sens > 0 ? v * LT : (1 - v) * LT, x0 + (x1 - x0) * u, h), 4, 60), c);
  bande(-1.1, 1.1, 0, '#4a4858'); bande(-1.8, -1.1, .05, '#d0c8d8'); bande(1.1, 1.8, .05, '#d0c8d8'); bande(-1.8, 1.8, -.16, '#8a8494', 'lisse', -1); k.add('lisse', nappe((u, v) => sur(v * LT, -1.8, -.16 + .21 * u), 2, 60), '#a39cae'); k.add('lisse', nappe((u, v) => sur((1 - v) * LT, 1.8, -.16 + .21 * u), 2, 60), '#a39cae');
  for (let s = .3; s < LT; s += .55) { const [y, z, f] = at(s); k.dans(0, y, z, 0, 1, () => { k.pousse(0, 0, 0, 0, 1, f); bx(k, 'lisse', '#f4f0e4', .07, .012, .28, 0, 0, 0); k.tire(); }); }
  /* les immeubles plantés sur les trottoirs, quelle que soit la pente */
  const pose = (s, x, f2) => { const [y, z, f] = at(s); k.pousse(x, y + .05 * cos(f), z + .05 * sin(f), 0, 1, f); f2(); k.tire(); };
  [[.55, 1.5], [1.6, 1.75], [L1 + R * PI * .17, 1.3], [L1 + R * PI * .34, 1.55], [L1 + R * PI * .5, 1.2], [L1 + R * PI * .66, 1.5], [L1 + R * PI * .83, 1.15], [L1 + LA + .55, 1.35], [L1 + LA + 1.55, 1.1]].forEach(([s, h], i) => { pose(s, -1.45, () => immeuble(k, h, -1, i % 2 ? '#f0e2c6' : '#e8d6b4')); pose(s + .2, 1.45, () => immeuble(k, h * (.85 + .3 * (i % 3) / 2), 1, i % 2 ? '#ead9bc' : '#f4e8d0')); });
  /* voitures et promeneurs, à l'endroit comme à l'envers */
  for (const [s, x, c] of [[1.0, .5, '#e8c23a'], [L1 + R * PI / 2, -.5, '#c83a3a'], [L1 + LA + 1.0, .5, '#3a6ac8']]) pose(s, x, () => { k.boite('lisse', c, .36, .2, .7, 0, .06); k.boite('lisse', '#2a3040', .3, .16, .38, 0, .24, -.04); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl('lisse', '#18181e', .07, .07, .06, 10, a * .19, .07 - .03, b * .22, { rz: PI / 2 }); });
  for (const [s, x, o] of [[1.85, -.25, { haut: '#2a2a34', bas: '#2a2a34', p: 0, ch: 0, noeud: '#2a2a34' }], [1.7, .25, { haut: '#8a5a3a', bas: '#3a3a4a', p: 2, ch: 1, coupe: 'long' }], [L1 + R * PI / 2 + .2, .6, { haut: '#2a2a34', bas: '#2a2a34', p: 3, ch: 3 }], [L1 + LA + .5, -.6, { haut: '#5a6a8a', bas: '#2a2a34', p: 1, ch: 4 }]]) { const [y, z, f] = at(s), a = acteur(T, n, { x, y: y + .05 * cos(f), z: z + .05 * sin(f), rx: f, ry: s > L1 && s < L1 + LA ? 0 : PI }, { ...o, d: s < L1 ? [[.2, .62, .1], [.12, .9, .18]] : 'bas' }); if (s < L1) T.anime(t => { a.corps.rotation.x = -.18 + .06 * sin(t * .5); }); }
  /* l'affiche d'origine, plus petite, à côté */
  k.dans(-3.4, 0, 1.4, .3, 1, () => panneau(k, 2.0, 1.5, .45, a => { a.fond('#9db2c6').poly('#6a7a90', [[0, 0], [1, 0], [.62, .45], [.38, .45]]); for (let i = 0; i < 6; i++) { a.rect(i % 2 ? '#d8ccb4' : '#c4b89e', i / 6, .62 + .08 * (i % 3), (i + .9) / 6, 1); a.rect('#4a5468', i / 6 + .04, .68 + .08 * (i % 3), (i + .5) / 6, .72 + .08 * (i % 3)); } a.rect('#1e1e26', .47, .1, .53, .36).rond('#e0b090', .5, .4, .03, 10).rond('#2a2026', .5, .42, .03, 10); }, { lampes: 2 }));
  /* le guéridon et la toupie : elle penche, se redresse, mais ne tombe jamais */
  k.cyl('lisse', '#2a2a30', .06, .2, .05, 12, 3.0, 0, 2.3); k.cyl('metal', '#3a3a44', .035, .035, .62, 8, 3.0, .05, 2.3); k.cyl('lisse', '#efe8de', .42, .42, .05, 20, 3.0, .66, 2.3);
  const p = T.piece(n, () => {}, { x: 3.0, y: .71, z: 2.3, s: 1.3 }), q = T.piece(p, r => { r.tour('metal', '#d6dae2', [[0, 0], [.07, .06], [.28, .22], [.34, .3], [.32, .36], [.2, .42], [.08, .46], [.045, .5], [.045, .82], [.065, .84], [0, .86]], 22); r.tore('lisse', '#4a4a58', .335, .018, 0, .3, 0, { rx: PI / 2, n: 24 }); r.cyl('lisse', '#4a4a58', .05, .05, .04, 10, 0, .66, 0); });
  T.anime(t => { q.rotation.y = t * 14; p.rotation.x = .09 * sin(t * 1.3); p.rotation.z = .09 * cos(t * 1.3); }); A.push([3.0, 1.3, 2.3, .8, '#dfe8ff', .35, 0]);
}
