/* LES MONTS BRUMEUX ET LA MORIA. Le Caradhras, une vraie montagne sculptée dans le relief, enneigée, prise dans la tempête : nuées sombres, neige qui fouette, éclairs.
   À son pied, la paroi lisse où s'allument, en traits d'argent, les Portes de Durin (deux colonnes, l'arche, l'étoile, la couronne et les arbres) ; le magicien gris réfléchit devant, bâton levé.
   Dans la mare noire, le Guetteur déroule ses tentacules ; l'un a saisi le porteur de l'Anneau et le secoue la tête en bas ; le jardinier taille dans le vif. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, equipier, HEROS, fuseau, baton, epee, averse, hasard } from './communs.js';
import { fumee, feuillage } from '../../socle/index.js';
import { tdCrows, tdLac, tdSuckers, tdPortes } from './maquette.js';
/* LA HOUSSAYE, sur la route du col : les rochers et les houx où la Communauté se tapit, plaquée au sol, pendant qu'une nuée de corbeaux espions (les crebain) tournoie au-dessus ; repère : le milieu des rochers */
export function houssaye(k, T) {
  k.roc('roche', '#8e887c', .6, -.55, -.05, -.25, 3, { sy: .75 }); k.roc('roche', '#7e786e', .48, .55, -.05, -.45, 5, { sy: .85 }); k.roc('roche', '#8a8478', .32, .2, -.03, .5, 7, { sy: .55 });
  for (const [x, z, r, q] of [[-1.05, .35, .34, 1], [1.1, .15, .3, 2], [.05, -.75, .36, 3]]) { feuillage(k, '#3f7a34', r, x, r * .8, z, q, { leger: true }); for (let i = 0; i < 5; i++) perle(k, 'lisse', '#d0302a', .03, x + r * .8 * cos(i * 1.3), r * (.6 + .3 * sin(i * 2)), z + r * .8 * sin(i * 1.3)); }
  /* tapis sous les rochers : le rôdeur, le nain, le jardinier (figés, ils retiennent leur souffle) */
  for (const [n, x, z, ry] of [['aragorn', -.45, .32, .3], ['gimli', .75, .25, -.4], ['sam', -.05, .95, 0]]) k.dans(x, -.12, z, ry, HEROS[n][0], () => equipier(k, 0, 0, 0, 0, { ...HEROS[n][1], assis: true, g: 'devant', d: 'devant' }));
  const R = T.ici(k), N = T.noeud(R), O = Array.from({ length: 11 }, (_, i) => [T.piece(N, q => { tdCrows(q); q.boule('lisse', '#141218', .045, 0, 0, 0, { n: 6, sz: 1.9 }); for (const v of [-1, 1]) q.plaque('lisse', '#1a1820', [[0, 0], [v * .16, .03], [v * .2, -.02], [v * .08, -.05]], .006, v * .02, 0, 0, { rx: PI / 2, rz: v * .25 }); q.cone('lisse', '#2a2420', .015, .05, 4, 0, 0, .09, { rx: PI / 2 }); }, { s: 1.3 }), i]);
  T.anime(t => { N.position.set(.6 * sin(t * .21), 1.9 + .15 * sin(t * .5), .3 * cos(t * .21)); O.forEach(([o, i]) => { const a = t * .9 + i * .57, r = .5 + .35 * sin(i * 1.7 + t * .3); o.position.set(cos(a) * r, .25 * sin(i * 2.3 + t * 1.1), sin(a) * r * .7); o.rotation.set(0, -a, .5 * sin(t * 9 + i * 1.3)); }); });
}
/* LA SORTIE DE LA MORIA, juste après la chute du magicien : au pied des rochers, la porte de l'Est d'où sort l'escalier ; la Communauté effondrée. Le porteur assis seul sur un rocher, la tête basse ;
   le jardinier assis par terre, les mains sur le visage ; les deux cousins serrés l'un contre l'autre ; le nain qui veut retourner dans la mine, retenu à bras-le-corps par l'homme du Gondor ;
   l'elfe debout, le regard tourné vers la porte ; le rôdeur qui essuie son épée. Plus bas, le lac-miroir Kheled-zâram, noir et lisse, où brillent les sept étoiles de la couronne de Durin,
   et la colonne brisée de la Pierre de Durin. Repère : le milieu du groupe ; sol(x, z) = hauteur du terrain dans ce repère ; lac = [x, z, niveau de l'eau, rx, rz] */
export function deuil(k, T, sol, [lx, lz, ly, rx, rz]) {
  const fig = (n, x, z, ry, o = {}, rx2 = 0, rz2 = 0, dy = 0) => { k.pousse(x, sol(x, z) + dy, z, ry, HEROS[n][0], rx2, rz2); equipier(k, 0, 0, 0, 0, { ...HEROS[n][1], ...o }); k.tire(); };
  /* la porte de l'Est, ses rochers, l'escalier */
  k.roc('roche', '#7e786e', .58, -1.6, sol(-1.6, -1.15) - .15, -1.15, 2, { sy: .9 }); k.roc('roche', '#8a8478', .46, -1.0, sol(-1.0, -1.45) - .12, -1.45, 6, { sy: .8 }); k.roc('roche', '#86807a', .3, 1.75, sol(1.75, .1) - .06, .1, 4, { sy: .7 });
  k.dans(-1.22, sol(-1.22, -.98), -.98, .8, 1, () => { k.plaque('pierre', '#9a948a', [[-.32, -.1], [.32, -.1], [.32, .42], [.2, .58], [0, .64], [-.2, .58], [-.32, .42]], .2, 0, 0, 0); k.plaque('laque', '#0c0a0e', [[-.2, -.05], [.2, -.05], [.2, .38], [.12, .48], [0, .52], [-.12, .48], [-.2, .38]], .02, 0, 0, .11); for (let i = 0; i < 3; i++) bx(k, 'pierre', '#8e887e', .5, .06, .16, 0, -.06 - i * .06, .2 + i * .15); });
  /* les sièges de pierre */
  k.roc('roche', '#8e887c', .27, 1.0, sol(1.0, .42) - .1, .42, 7, { sy: .62 }); bx(k, 'pierre', '#8a8478', .5, .14, .3, -.25, sol(-.25, .45) - .04, .45, .3);
  /* la Communauté */
  fig('frodon', 1.0, .62, .15, { assis: true }, .38, 0, .06);
  fig('sam', .35, .82, -.2, { assis: true, g: 'bouche', d: 'bouche' }, .3, 0, -.1);
  fig('merry', -.38, .58, .3, { assis: true, d: [[.22, .62, -.02], [.38, .66, -.05]] }, .15, -.12, .08); fig('pippin', -.1, .66, .1, { assis: true, g: 'devant' }, .3, .18, .08);
  fig('gimli', -.98, -.42, Math.atan2(-1.22 + .98, -.98 + .42), { g: 'leve', d: 'leve' }, -.12); fig('boromir', -.6, -.16, Math.atan2(-.98 + .6, -.42 + .16), { g: 'devant', d: 'devant' });
  fig('legolas', 1.35, -.35, Math.atan2(-1.25 - 1.35, -.95 + .35)); fig('aragorn', .3, -.48, .45, { g: 'devant', d: 'devant' });
  k.dans(.3, sol(.3, -.48), -.48, .45, HEROS.aragorn[0], () => barre(k, 'metal', '#dfe5ee', [-.3, .53, .2], [.26, .55, .24], .022, 4));
  /* le lac-miroir et la couronne de Durin ; la Pierre de Durin, colonne brisée */
  k.cyl('laque', '#16264a', 1, 1, .03, 24, lx, ly, lz, { sx: rx * .97, sz: rz * .97 });
  lum(k, 2.8, q => { for (let i = 0; i < 7; i++) { const a = PI * (.15 + .7 * i / 6); perle(q, 'lumineux', '#f2f6ff', .022, lx + cos(a) * rx * .45, ly + .035, lz - sin(a) * rz * .5 + rz * .12); } for (const [x, z] of [[-.1, -.12], [0, -.2], [.1, -.12]]) perle(q, 'lumineux', '#f2f6ff', .018, lx + x * rx, ly + .035, lz + z * rz); });
  for (const [a, r, g] of [[2.6, .2, 3], [3.5, .16, 8], [.4, .18, 5]]) { const x = lx + cos(a) * rx * 1.08, z = lz + sin(a) * rz * 1.12; k.roc('roche', '#8a8478', r, x, sol(x, z) - .06, z, g, { sy: .6 }); }
  k.dans(lx - rx * .5, sol(lx - rx * .5, lz - rz - .22), lz - rz - .22, 0, 1, () => { k.cyl('pierre', '#c8c2b6', .085, .1, .12, 8); k.cyl('pierre', '#d2ccc0', .065, .075, .42, 8, 0, .12, 0); k.cone('pierre', '#d2ccc0', .068, .1, 5, 0, .54, 0, { rz: .5 }); }); tdLac(k, sol, lx, lz, ly, rx, rz);
}
/* La tempête sur le sommet ; repère : le sommet */
export function tempete(T, R) {
  fumee(R, .3, -.9, .2, { couleur: '#5a5c6a', taille: 3.0, monte: 1.2, n: 14, opacite: .55, vent: .9 });
  R.add(averse(220, [-2.6, 2.6, -2.8, 1.4, -2.2, 2.2], { c: '#ffffff', f: .55, l: .14, v: 2.2 }));
  const E = T.piece(R, q => lum(q, 3, r => { const P = [[0, 1.2, 0], [.18, .75, .05], [-.06, .4, 0], [.2, -.05, .05], [.02, -.45, 0], [.22, -.9, .03]]; for (let i = 0; i + 1 < P.length; i++) barre(r, 'lumineux', '#eef4ff', P[i], P[i + 1], .045, 0, .045); barre(r, 'lumineux', '#cfe0ff', P[2], [-.3, .05, 0], .03, 0, .03); }), { x: -.8, y: .2, z: .4 });
  T.anime(t => { const f = (t * .37) % 1, on = f < .04 || (f > .08 && f < .1); E.scale.setScalar(on ? 1 : .001); E.position.x = -.8 + .9 * sin(Math.floor(t * .37) * 2.3); });
}
/* La paroi, les portes, la mare et le Guetteur ; repère : le seuil des portes ; la mare est vers +z (mare = [x, z, y] dans ce repère) */
export function porte(k, T, [mx, mz, my]) {
  const r = hasard(5), F = [[-2.0, -.3], [2.0, -.3], [2.15, 1.4], [1.75, 2.45], [.95, 3.0], [-.25, 3.15], [-1.3, 2.75], [-1.95, 1.85]], Pn = [[-.95, 0], [.95, 0], [.95, 1.2]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; Pn.push([cos(a) * .95, 1.2 + sin(a) * .85]); } Pn.push([-.95, 1.2]);
  k.plaque('roche', '#7f7b84', F, .5, 0, -.05, -.6); k.plaque('pierre', '#4e4a56', Pn, .04, 0, 0, -.33); for (let i = 0; i < 5; i++) k.roc('roche', i % 2 ? '#6a6670' : '#827e88', .5 + r(0, .2), -1.7 + i * .85, r(2.4, 2.9) - .192 * Math.abs(i - 2), -.6, i, { sy: .7 }); for (const v of [-1, 1]) k.roc('roche', '#6e6a74', .4, v * 1.85, .3, -.45, v + 20, { sy: .9 });
  bx(k, 'pierre', '#77727c', 2.0, .12, .5, 0, 0, -.15); for (let i = 0; i < 4; i++) bx(k, 'pierre', '#6e6a74', 1.4 - i * .2, .05, .18, 0, -.05 * i - .05, .15 + i * .15);
  /* les traits d'argent : colonnes, arche, étoile, couronne, arbres */
  lum(k, 2.4, q => { const C = '#d6ecff', z = -.27, l = (a, b, e = .028) => barre(q, 'lumineux', C, [a[0], a[1], z], [b[0], b[1], z], e, 0, .01);
    for (const v of [-1, 1]) { l([v * .52, .05], [v * .52, 1.15], .04); l([v * .62, .05], [v * .62, 1.15], .02); } for (let i = 0; i < 16; i++) { const a = i / 16 * PI, b = (i + 1) / 16 * PI; l([cos(a) * .57, 1.15 + sin(a) * .57], [cos(b) * .57, 1.15 + sin(b) * .57], .035); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * PI; l([0, .95], [cos(a) * .2, .95 + sin(a) * .2], .02); l([0, .95], [cos(a + PI) * .2, .95 + sin(a + PI) * .2], .02); }
    for (let i = 0; i < 7; i++) { const a = PI * (.2 + .6 * i / 6); perle(q, 'lumineux', '#f0f8ff', .03, cos(a) * .4, 1.2 + sin(a) * .35, z + .01); } l([-.12, 1.42], [.12, 1.42], .02); for (const x of [-.12, 0, .12]) l([x, 1.42], [x, 1.52], .015);
    for (const v of [-1, 1]) { l([v * .3, .08], [v * .3, .7], .025); for (let j = 0; j < 4; j++) { const y = .35 + j * .12; l([v * .3, y], [v * (.3 + .12), y + .1], .015); l([v * .3, y], [v * (.3 - .1), y + .1], .015); } } }); k.roc('roche', '#716d78', 1.01, -1.34, 1.696, -.968, 3, { sx: .783, sy: 1.36, sz: .58 }); k.roc('roche', '#6a6872', .64, -1.52, 2.284, -.694, 6, { sy: 1.12 });
  /* la mare noire et le Guetteur */
  const D = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; D.push([cos(a) * 1.22, sin(a) * .58]); } k.plaque('laque', '#0a0d12', D, .02, mx, my, mz, { rx: -PI / 2 });
  const R = T.ici(k), Tn = [[-.7, .1, .2, 1.0, 0], [.55, -.15, -.4, 1.2, 1], [.95, .2, .5, .85, 2], [-.2, .3, -.6, .9, 3]].map(([x, z, a, l, i]) => [T.piece(R, q => { fuseau(q, 'lisse', '#3c4a3e', [[0, -.2, 0, .16], [0, .4 * l, .1, .13], [.1, .8 * l, .3, .1], [.05, 1.05 * l, .6, .07], [-.05, 1.0 * l, .85, .04]], { n: 8 }); tdSuckers(q, l); }, { x: mx + x, y: my, z: mz + z, ry: a }), i]);
  const B = T.piece(R, q => fuseau(q, 'lisse', '#3c4a3e', [[0, -.2, 0, .18], [0, .5, .05, .15], [.05, 1.0, .1, .11], [.0, 1.45, .0, .08], [-.15, 1.65, -.15, .05]], { n: 8 }), { x: mx - .15, y: my, z: mz + .1 }), Fr = acteur(T, B, { x: -.2, y: 1.6, z: -.2, rx: PI, s: HEROS.frodon[0] }, HEROS.frodon[1], 'gd');
  const G = acteur(T, R, { x: -.35, z: .55, ry: PI * .9, s: HEROS.gandalf[0] }, HEROS.gandalf[1], 'd'); T.piece(G.d, q => baton(q, [.05, -.38, .06], '#6a4a30', 1.25, '#e8f4ff'));
  const S = acteur(T, R, { x: mx + 1.0, y: 0, z: mz - .55, ry: -2.4, s: HEROS.sam[0] }, HEROS.sam[1], 'd'); T.piece(S.d, q => epee(q, [.05, -.38, .06], '#dfe4ec', .32));
  T.anime(t => { Tn.forEach(([o, i]) => { o.rotation.x = .25 * sin(t * .9 + i * 1.7); o.rotation.z = .2 * sin(t * .7 + i); }); B.rotation.z = .35 * sin(t * .8); B.rotation.x = .15 * sin(t * 1.3); Fr.corps.rotation.z = .3 * sin(t * 2.1); Fr.g.rotation.set(-2.8 + .3 * sin(t * 5), 0, -.3); Fr.d.rotation.set(-2.8 - .3 * sin(t * 5), 0, .3); G.d.rotation.set(-2.2 + .1 * sin(t * .6), 0, .2); S.d.rotation.set(-2.4 + 1.6 * abs(sin(t * 2.4)), 0, .2); }); tdPortes(k, mx, mz, my);
}
