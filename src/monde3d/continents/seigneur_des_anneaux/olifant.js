/* L'ITHILIEN ET L'OLIFANT : dans les fougères et les chênes verts, le mûmak passe au pas, énorme : pattes en colonnes un peu évasées aux genoux pliants, dos bombé au garrot, grandes oreilles qui battent,
   trompe qui s'enroule, QUATRE défenses (deux grandes recourbées vers le haut, deux petites en dessous), harnais de sangles et de cordages, et sur le dos la nacelle de bois rouge sous son dais, pleine d'archers du Sud.
   Cachés derrière un rocher, le jardinier et son maître le regardent passer, bouche bée. Repère de l'olifant : sous le ventre, au sol, la tête vers +x. */
import { PI, TAU, sin, cos, bx, barre, perle, acteur, HEROS, fuseau } from './communs.js';
import { tdMumak, tdEar, tdBall, tdRod, tdFougeres } from './maquette.js';
const GR = '#8a7a6c', GR2 = '#6e6056', GR3 = '#a8887c', IV = '#f2e8cc', CORDE = '#5a4028';
export function olifant(T, R) {
  const C = T.piece(R, q => {
    /* le corps : tonneau, garrot bombé, croupe ; la queue */
    tdMumak(q); q.boule('lisse', GR, 1.05, -.1, 2.25, 0, { n: 16, sx: 1.5, sy: .95, sz: .98 }); q.boule('lisse', GR, .8, .5, 2.75, 0, { n: 14, sx: 1.15, sy: .72, sz: .95 }); q.boule('lisse', GR2, .72, -.95, 2.4, 0, { n: 12, sx: .85, sz: 1.0 });
    q.tube('lisse', GR2, [[-1.55, 2.55, 0], [-1.82, 2.15, .05], [-1.88, 1.55, .08]], .045, 8, 5); q.cone('lisse', '#3a302a', .07, .22, 5, -1.88, 1.36, .08, { rx: PI });
    /* la tête haute au front bombé, les yeux */
    q.boule('lisse', GR, .62, 1.55, 2.6, 0, { n: 14, sx: .95, sy: 1.1 }); q.boule('lisse', GR, .42, 1.82, 3.0, 0, { n: 10 }); for (const v of [-1, 1]) { perle(q, 'lisse', '#1a1412', .06, 1.98, 2.68, v * .44); perle(q, 'lisse', '#e8dcc8', .02, 2.03, 2.71, v * .47); }
    /* les quatre défenses : deux grandes qui remontent, deux petites dessous */
    for (const v of [-1, 1]) { fuseau(q, 'lisse', IV, [[1.85, 2.2, v * .32, .13], [2.35, 1.78, v * .5, .1], [2.85, 1.95, v * .62, .075], [3.08, 2.42, v * .6, .045], [3.02, 2.82, v * .5, .02]], { n: 7, pointe: .2 }); fuseau(q, 'lisse', IV, [[1.8, 2.12, v * .17, .085], [2.12, 1.72, v * .2, .065], [2.42, 1.56, v * .22, .04], [2.62, 1.62, v * .22, .014]], { n: 6, pointe: .2 }); }
    /* le harnais : deux sangles sous le ventre, cordages vers la nacelle */
    for (const x of [-.45, .45]) q.tore('bois', CORDE, 1.02, .035, x, 2.25, 0, { ry: PI / 2, n: 20 }); for (const [x, z] of [[.7, .7], [-.7, .7], [.7, -.7], [-.7, -.7]]) barre(q, 'bois', CORDE, [x, 3.2, z], [x * .65, 1.55, z * 1.3], .02, 3);
    /* la caparaçon et la nacelle : plancher, garde-corps, poteaux, dais rouge et fanion */
    for (const v of [-1, 1]) { bx(q, 'tissu', '#b8322a', 1.7, .62, .04, 0, 2.55, v * .98, 0, v * .12); bx(q, 'tissu', '#e0a83a', 1.7, .08, .045, 0, 2.5, v * 1.0, 0, v * .12); }
    bx(q, 'bois', '#7a4226', 1.6, .1, 1.5, 0, 3.15, 0); for (const v of [-1, 1]) { bx(q, 'bois', '#8a4a2a', 1.6, .32, .05, 0, 3.25, v * .73); bx(q, 'bois', '#8a4a2a', .05, .32, 1.45, v * .78, 3.25, 0); }
    for (const [x, z] of [[.75, .7], [-.75, .7], [.75, -.7], [-.75, -.7]]) barre(q, 'bois', '#6a3a22', [x, 3.25, z], [x, 4.5, z], .045, 4);
    bx(q, 'tissu', '#c8282c', 1.7, .07, 1.6, 0, 4.48, 0); q.cone('tissu', '#c8282c', 1.15, .5, 4, 0, 4.55, 0, { ry: PI / 4 }); barre(q, 'bois', '#6a3a22', [0, 4.95, 0], [0, 5.5, 0], .03, 4); q.plaque('tissu', '#e8c02a', [[0, 0], [.5, -.1], [0, -.3]], .01, 0, 5.45, 0);
  });
  /* les oreilles (dos gris, dedans rosé), la trompe en sept anneaux, les pattes en deux pièces (cuisse, jambe et pied) */
  const O = [-1, 1].map(v => T.piece(C, q => { tdEar(q, v); q.plaque('lisse', GR2, [[0, .55], [.35, .8], [.75, .72], [1.0, .42], [1.06, 0], [.96, -.4], [.72, -.76], [.42, -.96], [.18, -.9], [.08, -.6], [0, -.3]].map(([a, b]) => [-a, b]), .05, 0, 0, 0); q.plaque('lisse', GR3, [[.05, .45], [.36, .64], [.7, .56], [.88, .32], [.92, 0], [.82, -.34], [.62, -.64], [.38, -.8], [.2, -.74], [.12, -.5], [.05, -.25]].map(([a, b]) => [-a, b]), .02, 0, 0, v * .031); }, { x: 1.38, y: 2.8, z: v * .6 })), Tr = [];
  let p = T.piece(C, () => {}, { x: 2.05, y: 2.4 }); for (let i = 0; i < 7; i++) { const r = .31 - i * .03; p = T.piece(p, q => { tdBall(q, GR, 0, 0, 0, r * .52, r * .53, r * .52); tdRod(q, GR2, [.005, -.025, 0], [.008, -.044, 0], r * 1.03, r * 1.02, 'lisse', 9); barre(q, 'lisse', GR, [0, 0, 0], [.06, -.3, 0], r, 8, r * .88); if (i === 6) q.boule('lisse', GR2, r * .9, .06, -.32, 0, { n: 7 }); }, { x: i ? .06 : 0, y: i ? -.3 : 0 }); Tr.push(p); }
  const P = [[.78, .55, 0], [.78, -.55, .5], [-.82, .55, .75], [-.82, -.55, .25]].map(([x, z, f]) => { const H = T.piece(C, q => fuseau(q, 'lisse', GR, [[0, .25, 0, .46], [0, -.2, 0, .44], [x > 0 ? .04 : -.05, -.88, 0, .37]], { n: 9, pointe: .15 }), { x, y: 1.88, z }), J = T.piece(H, q => { tdBall(q, GR, 0, .004, 0, .355, .318, .355); fuseau(q, 'lisse', GR, [[0, .05, 0, .37], [0, -.45, 0, .34], [.02, -.78, 0, .4]], { n: 9, pointe: .1 }); tdBall(q, GR, .02, -.702, 0, .379, .19, .382); q.boule('lisse', GR2, .42, .02, -.86, 0, { n: 10, sy: .32 }); for (let i = 0; i < 3; i++) perle(q, 'lisse', IV, .07, .32, -.9, (i - 1) * .2); }, { x: x > 0 ? .04 : -.05, y: -.88 }); return { H, J, f }; });
  const A = [[.4, .3], [-.4, -.3], [-.35, .35]].map(([x, z], i) => acteur(T, C, { x, y: 3.22, z, ry: z > 0 ? 0 : PI, s: .85 }, { haut: ['#c8282c', '#2a2a5a', '#d8a03a'][i], bas: '#3a2a22', peau: '#8a5a40', coiffe: null, coupe: 'court', chev: '#1a1414', plus: (q, { T }) => q.boule('tissu', '#e8d8b8', .15, 0, T + .06, 0, { n: 9, sy: .7 }) }, 'gd'));
  const CU = [-.08, -.12, -.1, .08, .3, .45, .55];
  T.anime(t => {
    const c = t / 3.6; C.position.y = .05 * sin(c * TAU * 2); C.rotation.x = .025 * sin(c * TAU); C.rotation.z = .015 * sin(c * TAU * 2);
    P.forEach(({ H, J, f }) => { const u = (c + f) % 1; if (u < .28) { const s = u / .28; H.rotation.z = -.28 + .56 * s; J.rotation.z = -1.0 * sin(PI * s); } else { const s = (u - .28) / .72; H.rotation.z = .28 - .56 * s; J.rotation.z = 0; } });
    O.forEach((o, i) => { o.rotation.y = (i ? 1 : -1) * (.35 + .3 * sin(t * 2.2)); }); Tr.forEach((s, i) => { s.rotation.z = CU[i] - .1 * sin(t * 1.1 - i * .5); s.rotation.x = .1 * sin(t * .8 - i * .4); });
    A.forEach((h, i) => { h.d.rotation.x = -2.3 + .3 * sin(t * 2 + i); h.g.rotation.x = -1.6 + .2 * sin(t * 2 + i); });
  });
  return C;
}
/* L'Ithilien ; repère : le milieu de la clairière */
export function ithilien(k, T) {
  for (const [x, z, r] of [[-1.62, -.7, .3]]) k.roc('roche', '#8a8476', r, x, 0, z, x * 7); for (let i = 0; i < 12; i++) { const a = i * 2.4, d = .9 + .9 * ((i * .618) % 1), x = cos(a) * d * 1.3, z = sin(a) * d * .9; for (let j = 0; j < 5; j++) k.cone('feuille', j % 2 ? '#4f8a3a' : '#3f7a32', .05, .38, 3, x, 0, z, { rx: .7 * Math.cos(j * 1.26), rz: .7 * Math.sin(j * 1.26) }); }
  const R = T.ici(k), O = T.noeud(R); O.position.set(.3, 0, -.25); O.scale.setScalar(.52); O.rotation.y = -.25; olifant(T, O);
  const S = acteur(T, R, { x: -1.3, z: -.4, ry: 1.3, s: HEROS.sam[0] }, { ...HEROS.sam[1], assis: true }, 'd'), F = acteur(T, R, { x: -1.25, z: -.9, ry: 1.6, s: HEROS.frodon[0] }, { ...HEROS.frodon[1], assis: true }, 'd');
  T.anime(t => { S.d.rotation.set(-2.0 + .3 * sin(t * 1.5), 0, .3); F.d.rotation.set(-1.4, 0, .2); }); tdFougeres(k);
}
