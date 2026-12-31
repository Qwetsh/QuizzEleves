/* MINAS TIRITH ET LES CHAMPS DU PELENNOR. La cité blanche adossée au Mindolluin : sept murailles concentriques qui montent en gradins, coupées par l'éperon de roche qui pointe vers la plaine,
   la tour blanche d'Ecthelion tout en haut et l'arbre blanc dans la cour. Sur les pics, les feux d'alarme se répondent. Dans la plaine, la charge des cavaliers du Rohan ;
   la dame du Rohan, bouclier levé, fait face au Roi-Sorcier sur sa bête ailée ; les guerriers spectraux de l'Armée des Morts déferlent en vert pâle. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, monture, ecuyer, nazgul, HEROS, ROHAN, fuseau, etoffe, flammes, BRAISE, LAVE, phase, lisse, hasard } from './communs.js';
import { tdTerrasse, tdCitadelle, tdBucher, tdFell, tdWingBone, tdCasque, tdFanion, tdEsprit } from './maquette.js';
const BL = '#eceae2', BL2 = '#d8d4c8', TOITS = '#7a8090';
/* La cité ; repère : le centre du premier cercle au sol, la plaine vers +z */
export function cite(k) {
  const r = hasard(14), N = 7; for (let i = 0; i < N; i++) { const R = 1.95 - i * .21, y = i * .36; k.cyl('platre', i % 2 ? BL : BL2, R, R + .02, i ? .42 : .72, 24, 0, y - (i ? 0 : .3), 0); k.cyl('platre', '#c4bfb2', R + .025, R + .025, .05, 24, 0, y + .37, 0); for (let j = 0; j < 9; j++) { const a = PI * (.06 + .88 * j / 8); bx(k, 'platre', BL, .08, .07, .06, cos(a) * R, y + .42, sin(a) * R, -a + PI / 2); }
    tdTerrasse(k, i, R, y, r); }
  /* l'éperon de roche, comme une proue */
  k.plaque('platre', '#e6e2d6', [[-.2, -.3], [2.3, -.3], [2.15, .55], [1.55, 1.6], [.9, 2.45], [.3, 2.95], [-.2, 3.05]], .42, 0, 0, 0, { ry: -PI / 2 });
  /* la tour blanche, l'arbre blanc, la porte */
  const y7 = (N - 1) * .36 + .42; k.cyl('platre', BL, .16, .2, 1.55, 10, -.15, y7, -.25); k.cyl('platre', BL, .21, .21, .08, 10, -.15, y7 + 1.4, -.25); k.cone('lisse', '#f6f4ee', .17, .42, 10, -.15, y7 + 1.55, -.25); barre(k, 'lisse', '#f6f4ee', [-.15, y7 + 1.95, -.25], [-.15, y7 + 2.25, -.25], .02, 4);
  k.dans(.35, y7, .05, 0, 1, () => { barre(k, 'lisse', '#f4f2ec', [0, 0, 0], [0, .3, 0], .04, 5); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; barre(k, 'lisse', '#f4f2ec', [0, .22, 0], [cos(a) * .18, .38 + .05 * (i % 2), sin(a) * .18], .02, 4); perle(k, 'lisse', '#ffffff', .07, cos(a) * .18, .4, sin(a) * .18); } });
  bx(k, 'metal', '#3a3a44', .4, .32, .04, .55, 0, 1.92, .28); tdCitadelle(k, y7);
}
/* Un feu d'alarme : bûcher, flammes qui dansent ; repère : le sommet du pic */
export function bucher(k, T) { for (let i = 0; i < 4; i++) barre(k, 'bois', '#5a3a22', [cos(i * 1.57) * .2, 0, sin(i * 1.57) * .2], [0, .45, 0], .06, 4); const R = T.ici(k), F = T.piece(R, q => lum(q, 2.6, r => flammes(r, .2, 6, BRAISE, LAVE)), { y: .15 }); T.anime(t => { F.scale.set(1, .8 + .35 * abs(sin(t * 5.3)) + .15 * sin(t * 13), 1); F.rotation.y = t; }); tdBucher(k); }
/* La bête ailée et le Roi-Sorcier, face à la dame du Rohan ; repère : entre les deux */
export function pelennor(k, T) {
  const R = T.ici(k), B = T.piece(R, q => {
    tdFell(q); fuseau(q, 'lisse', '#2a2428', [[0, .55, -.9, .1, .1], [0, .7, -.45, .3, .28], [0, .8, 0, .34, .32], [0, 1.15, .35, .14, .14], [0, 1.6, .55, .1, .1], [0, 1.75, .82, .1, .08], [0, 1.7, 1.02, .06, .05]], { n: 10 }); for (const v of [-1, 1]) { fuseau(q, 'lisse', '#2a2428', [[v * .2, .65, .1, .09], [v * .3, .3, .3, .07], [v * .28, 0, .38, .05]], { n: 6 }); fuseau(q, 'lisse', '#2a2428', [[v * .15, .6, -.35, .1], [v * .25, .25, -.4, .07], [v * .25, 0, -.25, .05]], { n: 6 }); perle(q, 'lisse', '#c84a2a', .025, v * .05, 1.78, .95); }
    q.cone('lisse', '#1a1418', .05, .2, 5, 0, 1.85, .75, { rx: -1.0 }); q.dans(0, .95, -.05, 0, 1, () => nazgul(q, { h: .95, monte: true, bras: .7 })); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; q.cone('metal', '#9a9aa6', .025, .12, 4, cos(a) * .1, 1.95 + .95 * 0, -.05 + sin(a) * .1); }
  }, { x: .9, ry: -PI / 2 - .4, s: .95 }), A = [-1, 1].map(v => T.piece(B, q => { const L = 1.7, bord = u => .12 + .78 * (1 - u) ** .8, f = (u, w) => { const c = bord(u) * (1 - .22 * Math.abs(sin(u * PI * 3.5)) * w); return [v * (.05 + L * u), .35 * sin(PI * u * .8) - .25 * u * u, .1 - c * w + .15 * u]; }; etoffe(q, '#392936', f, 16, 5); tdWingBone(q, f); for (let i = 0; i < 4; i++) { const u = .25 + i * .25, [x, y, z] = f(u, 1); barre(q, 'lisse', '#16121a', [v * .05, 0, .05], [x, y, z + .05], .025, 4); } barre(q, 'lisse', '#16121a', [v * .05, 0, .08], f(1, 0), .035, 4); }, { x: v * .18, y: .85, z: .05 }));
  const E = acteur(T, R, { x: -.75, z: .1, ry: PI / 2 + .3, s: HEROS.eowyn[0] }, HEROS.eowyn[1], 'd'); T.piece(E.d, q => barre(q, 'metal', '#e8eef6', [.05, -.4, .06], [.05, .12, .22], .03, 4));
  T.anime(t => { const b = sin(t * 1.2); B.position.y = .05 * b; B.rotation.x = .05 * b; A.forEach((a, i) => { a.rotation.z = (i ? 1 : -1) * (.35 * sin(t * 1.6)); }); E.d.rotation.set(-2.2 + .9 * abs(sin(t * 1.3)), 0, .2); });
}
/* La charge des Rohirrim d'ouest en est le long de x ; repère : départ de la charge ; sol(x, z) = hauteur du terrain dans ce repère */
export function charge(T, R, long = 3.4, sol = () => 0) {
  const L = [0, 1, 2].map(i => { const M = monture(T, R, { ry: PI / 2, s: .7 }, { c: ['#f0ece4', '#7a4a30', '#3a2a24', '#a8784a', '#5a3a2a'][i], crin: i ? '#2a1c16' : '#f8f4ec', selle: '#5a3626', tapis: ROHAN }, q => { ecuyer(q, { haut: ROHAN, veste: '#8a8478', bas: '#5a4a3a', coupe: 'long', chev: ['#e8e0d0', '#f2d88a', '#e0b860', '#c89a48', '#f0d080'][i], plus: (p, { T: t, md }) => { tdCasque(p, t, i ? '#b2ac98' : '#e7b554', true); p.dome('metal', i ? '#c9c2a8' : '#e0c060', .148, 0, t + .02, 0, { n: 10, sy: 1.1 }); barre(p, 'bois', '#7a5a3a', [md[0], md[1] - .4, md[2] - .4], [md[0], md[1] + .4, md[2] + 1.0], .02, 4); } }); if (i === 2) { barre(q, 'bois', '#6a4a2a', [.25, 1.4, -.1], [.25, 2.5, -.1], .025, 4); tdFanion(q); q.plaque('tissu', ROHAN, [[0, 0], [.45, 0], [.4, -.28], [.45, -.55], [0, -.55]], .01, .25, 2.48, -.1, { ry: PI / 2 }); } }); return { M, i }; });
  T.anime(t => L.forEach(({ M, i }) => { const u = phase(t, 9, i * .04), x = long * u - (i % 3) * .35, f = lisse(0, .1, u) * lisse(1, .85, u); M.allure(t * 10 + i * .7, .9); const z = ((i * 7) % 5 - 2) * .22; M.corps.position.x = x; M.corps.position.z = z; M.corps.position.y += sol(x, z); M.corps.scale.setScalar(Math.max(.001, f * .7)); }));
}
/* L'Armée des Morts : silhouettes spectrales vert pâle (lumineuses), dans le kit ; repère : le centre du groupe */
export function morts(k) { const r = hasard(66); lum(k, 1.2, q => { for (let i = 0; i < 7; i++) { const x = (i % 4) * .4 - .6 + r(-.08, .08), z = (i / 4 | 0) * .4 + r(-.05, .05); q.dans(x, 0, z, PI / 2 + r(-.3, .3), .85, () => { tdEsprit(q, i); q.tour('lumineux', '#399c85', [[.2, 0], [.16, .4], [.13, .75], [.08, .85]], 7); q.boule('lumineux', '#79d7ad', .1, 0, .95, 0, { n: 6 }); barre(q, 'lumineux', '#c8fff0', [.15, .5, .1], [.2, 1.25, .35], .02, 3); }); } }); }
