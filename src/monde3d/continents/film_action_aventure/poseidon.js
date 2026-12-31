/* LA LAGUNE DU PAQUEBOT RETOURNÉ : le grand paquebot de croisière a chaviré le soir du Nouvel An ; il flotte la quille en l'air, flancs noirs à hublots, ventre rouge, hélices et gouvernail dressés vers le ciel.
   Un sauveteur découpe la coque au chalumeau (gerbe d'étincelles) et les rescapés en tenue de fête sortent tour à tour par le trou ; deux autres agitent les bras sur la quille, deux flottent dans leurs bouées.
   À côté, le surfeur en combinaison noire file en zigzag sur une vague qui déferle sans fin. Repère : le milieu de la lagune, au niveau 0 (l'eau est à Y0). */
import { THREE, PI, sin, cos, bx, barre, perle, lum, acteur, equipier, phase, lisse, nappe, smoking, ENCRE, BLANC, ORANGE, ROUGE, OR } from './communs.js';
const Y0 = -.12, NOIR = '#1e1c26', CARENE = '#d22a2c', BRONZE = '#e0a844', HUBLOT = '#f8e8b0', ECUME = '#effcff', FACE = '#2ec2d6', DOS = '#1f8cba';
/* --- LA COQUE --- longueur 2L le long de x (proue à gauche, poupe à droite), demi-largeur W ; f = angle autour de la coque : 0 = flanc avant à la hauteur YC, PI/2 = quille, PI = flanc arrière, au-delà les flancs plongent sous l'eau */
const L = 1.85, W = .45, YC = .22, R0 = .32, D = .62;
const larg = x => { const s = x / L; return W * Math.max(0, 1 - Math.abs(s) ** (s < 0 ? 1.2 : 3.2)) ** .55; }, haut = x => R0 * Math.max(0, 1 - Math.abs(x / L) ** 5) ** .4, sq = v => Math.sign(v) * Math.abs(v) ** .55, dessus = x => YC + haut(x);
const pt = (x, f) => { const w = larg(x); if (f < 0) return [x, YC + D * f / 1.2, w * (1 + .05 * f)]; if (f > PI) return [x, YC - D * (f - PI) / 1.2, -w * (1 - .05 * (f - PI))]; return [x, YC + haut(x) * sq(sin(f)), w * sq(cos(f))]; };
const bande = (k, c, f0, f1, nv = 8) => k.add('lisse', nappe((u, v) => pt(-L + 2 * L * u, f0 + (f1 - f0) * v), 32, nv), c);
/* --- LA VAGUE --- crête le long de x (de XA à XA + LV), la face tournée vers nous ; elle naît plate à gauche et s'enroule de plus en plus vers la droite */
const XA = 1.0, LV = 2.0, ZC = -.3, hv = u => .05 + .8 * lisse(0, .75, u) ** 1.1, cu = u => lisse(.55, .97, u), st = u => lisse(0, .7, u);
const face = (u, v) => { const c = st(u); return [XA + LV * u, Y0 - .03 + (hv(u) + .03) * v ** (1.3 + 1.1 * c), ZC + .9 * (1 - v) ** (1 + 1.0 * c)]; };
const levre = (u, v) => { const c = cu(u), R = .3 * hv(u) * c + .035, a = v * (.6 + 2.1 * c); return [XA + LV * u, Y0 + hv(u) - R + R * cos(a), ZC + 1.35 * R * sin(a)]; };
const dos = (u, v) => [XA + LV * u, Y0 - .03 + (hv(u) + .03) * (1 - v * v) ** 1.5, ZC - .55 * v];
/* Rescapé en tenue de fête : chapeau pointu rayé (c'est le réveillon) */
const chapeau = (q, T, c = '#ff4fa8') => { q.cone('lisse', c, .075, .2, 10, 0, T + .1, -.01, { rx: -.12 }); q.cyl('lisse', '#ffe04a', .07, .06, .03, 10, 0, T + .14, -.015); perle(q, 'lisse', '#ffe04a', .035, 0, T + .31, -.035); };
const bouee = (q, R = .15, r = .045) => { for (let i = 0; i < 8; i++) q.tore('lisse', i % 2 ? BLANC : ORANGE, R, r, 0, 0, 0, { arc: PI / 4 + .01, rx: PI / 2, rz: i * PI / 4 }); };
export function poseidon(k, T) {
  /* le paquebot : un peu de roulis vers nous, la poupe relevée */
  const n0 = T.ici(k);
  k.pousse(-1.3, Y0 + .02, -.05, -.3, 1, .1, .05);
  bande(k, NOIR, .13, -1.2, 6); bande(k, BLANC, .2, .13, 2); bande(k, CARENE, PI - .2, .2, 14); bande(k, BLANC, PI - .13, PI - .2, 2); bande(k, NOIR, PI + 1.2, PI - .13, 6);
  k.tube('lisse', '#8a161a', Array.from({ length: 15 }, (_, i) => { const x = -1.75 + i * .25; return [x, dessus(x) + .006, 0]; }), .024, 40, 6);
  /* les hublots en rang le long du flanc, juste au-dessus de l'eau */
  for (let x = -1.2; x < 1.35; x += .15) { const w = larg(x), p = (larg(x + .01) - larg(x - .01)) / .02, y = .1, f = (y - YC) * 1.2 / D; k.cyl('lisse', HUBLOT, .028, .028, .02, 8, x, y - .01, w * (1 + .05 * f) + .006, { rx: PI / 2, ry: Math.atan2(-p, 1) }); }
  /* gouvernail et arbres d'hélices, dressés vers le ciel à la poupe */
  k.plaque('lisse', CARENE, [[0, 0], [.2, -.02], [.25, .36], [.03, .38]], .04, 1.64, .42, 0);
  for (const z of [-.17, .17]) { barre(k, 'metal', BRONZE, [1.1, .5, z], [1.58, .72, z], .026, 7); barre(k, 'metal', BRONZE, [1.44, .46, z * .5], [1.52, .7, z], .016, 5); }
  /* le trou découpé dans le ventre, ses bords encore rouges de chaleur */
  const yt = dessus(.55) - .016; bx(k, 'lisse', ENCRE, .3, .028, .24, .55, yt, 0); lum(k, 1.8, () => { for (const [l, p, x, z] of [[.32, .025, .55, .125], [.32, .025, .55, -.125], [.025, .26, .7, 0], [.025, .26, .4, 0]]) bx(k, 'lumineux', '#ff8a2a', l, .03, p, x, yt + .002, z); });
  const n = T.ici(k);
  /* les hélices tournent doucement */
  for (const [z, v] of [[-.17, 1], [.17, -1]]) { const H = T.piece(n, q => { q.boule('metal', BRONZE, .045, 0, 0, 0, { sx: 1.8 }); for (let i = 0; i < 4; i++) { q.pousse(0, 0, 0, 0, 1, i * PI / 2); q.boule('metal', BRONZE, .11, 0, .09, 0, { sx: .3, sy: 1, sz: .55, ry: .5, n: 10 }); q.tire(); } }, { x: 1.6, y: .72, z, ry: -.65 }); T.anime(t => { H.rotation.x = v * t * .9; }); }
  /* le sauveteur à genoux, casque blanc, chalumeau pointé sur le bord du trou ; la gerbe d'étincelles */
  equipier(k, .2, dessus(.2) - .02, .2, 2.0, { assis: true, haut: ORANGE, bas: ORANGE, p: 1, ch: 3, s: .42, d: [[.2, .5, .14], [.12, .48, .32]], g: [[.17, .5, .1], [.05, .48, .3]], plus: (q, a) => { q.dome('lisse', BLANC, .15, 0, a.T + .03, -.01, { n: 12, sy: .8 }); q.cyl('lisse', BLANC, .19, .19, .015, 14, 0, a.T + .02, 0); barre(q, 'metal', '#5a5a66', [.12, .34, .32], [.08, .37, .62], .03, 6); lum(q, 2.6, () => q.cone('lumineux', '#9ae8ff', .035, .14, 8, .08, .3, .69, { rx: PI / 2 })); } });
  for (let i = 0; i < 9; i++) { const E = T.piece(n, q => lum(q, 3, () => perle(q, 'lumineux', i % 3 ? '#ffd24a' : '#fff6d0', .018)), { x: .42, y: dessus(.42), z: .04, s: .001 }), a = i * 2.39, dx = cos(a) * .22, dz = sin(a) * .22; T.anime(t => { const u = phase(t, .7, i / 9); E.scale.setScalar(u < .9 ? 1 - u : .001); E.position.set(.42 + dx * u, dessus(.42) + .3 * u - .5 * u * u, .04 + dz * u); }); }
  /* les rescapés sortent tour à tour par le trou, agitent les bras, puis replongent chercher les suivants */
  for (const [d, o, chap] of [[0, { haut: '#f4f0e6', bas: ENCRE, p: 2, ch: 1, noeud: ENCRE }, '#ff4fa8'], [.5, { robe: true, haut: '#e0283c', p: 0, ch: 4, coupe: 'chignon' }, '#3ad0ff']]) {
    const R = acteur(T, n, { x: .55, y: .2, z: 0, ry: .2, s: .42 }, { ...o, plus: (q, a) => chapeau(q, a.T, chap) }, 'gd');
    T.anime(t => { const u = phase(t, 7, d), m = lisse(.0, .1, u) * (1 - lisse(.4, .5, u)); R.corps.position.y = dessus(.55) - .5 + .4 * m; const b = .5 * sin(t * 7 + d * 9); R.g.rotation.z = -m * (2.3 + b); R.d.rotation.z = m * (2.3 - b); });
  }
  /* deux rescapés debout sur la quille, qui font de grands signes */
  for (const [x, ry, o, ph] of [[-.45, .3, smoking({ encore: (q, a) => chapeau(q, a.T, '#7aff5a') }), 0], [-.88, -.2, { robe: true, haut: '#2fb87a', p: 3, ch: 0, coupe: 'long' }, 2]]) {
    const R = acteur(T, n, { x, y: dessus(x) - .01, z: 0, ry, s: .42 }, o, 'gd'); T.anime(t => { const b = sin(t * 5.5 + ph); R.g.rotation.z = -2.5 - .45 * b; R.d.rotation.z = 2.5 - .45 * b; R.corps.rotation.z = .05 * b; });
  }
  k.tire();
  /* deux rescapés dans leurs bouées, qui dansent sur l'eau */
  for (const [x, z, ph, o] of [[-1.3, .78, 0, { haut: '#f4f0e6', p: 4, ch: 2 }], [.82, .86, 1.7, { haut: '#ffd02e', p: 1, ch: 5, coupe: 'boucles' }]]) {
    const B = T.piece(n0, q => bouee(q), { x, y: Y0 + .01, z }), R = acteur(T, B, { y: -.2, s: .38, ry: .3 }, o, 'd');
    T.anime(t => { B.position.y = Y0 + .01 + .025 * sin(t * 1.6 + ph); B.rotation.x = .08 * sin(t * 1.3 + ph); B.rotation.z = .08 * sin(t * 1.1 + ph * 2); R.d.rotation.z = 2.4 + .5 * sin(t * 6 + ph); });
  }
  /* la vague : le dos bleu profond, la face turquoise creusée, la crête d'écume qui s'enroule au bout */
  k.add('tissu', nappe(face, 30, 12), FACE); k.add('tissu', nappe(dos, 30, 6), DOS); k.add('tissu', nappe(levre, 30, 8), ECUME);
  /* au bout, là où elle se referme : un rouleau d'écume qui bouillonne */
  for (const [x, y, z, r] of [[3.0, .7, -.3, .13], [3.04, .48, -.1, .15], [3.06, .24, .02, .15], [3.08, .04, .22, .14], [3.02, -.07, .48, .11], [3.12, .3, -.5, .14], [3.14, 0, -.72, .11]]) k.boule('lisse', ECUME, r, x, y, z, { n: 10, sy: .85 });
  for (let i = 0; i < 6; i++) { const E = T.piece(n0, q => perle(q, 'lisse', ECUME, .07 + .02 * (i % 2)), { s: .001 }), a = i * 1.1; T.anime(t => { const u = phase(t, 1.6, i / 6), x = 2.7 + .4 * (i / 6) + .1 * u, s = sin(PI * u); E.position.set(x, Y0 + hv(.85) * .95 + .35 * u, ZC + .2 + .15 * cos(a) * u); E.scale.setScalar(.001 + s); }); }
  /* le surfeur : combinaison noire, cheveux blonds au vent, bras en ailes ; sa planche colle à la face, il zigzague en haut et en bas devant le rouleau */
  const P = T.piece(n0, q => { q.boule('lisse', '#fbf6e8', .3, 0, 0, 0, { sx: .24, sy: .05, sz: 1, n: 14 }); bx(q, 'lisse', ROUGE, .03, .01, .5, 0, .008, 0); q.cone('lisse', ROUGE, .03, .06, 4, 0, -.02, -.24, { rx: PI }); });
  const S = T.piece(n0, q => equipier(q, 0, 0, 0, 0, { haut: '#18181e', bas: '#18181e', pieds: '#18181e', p: 0, chev: '#f0c860', coupe: 'long', s: .5, g: [[.3, .66, .02], [.47, .74, .05]], d: [[.3, .7, -.02], [.47, .8, -.05]] }));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), N = new THREE.Vector3(), Dv = new THREE.Vector3(), X = new THREE.Vector3(), M = new THREE.Matrix4(), w = 2 * PI / 6.5, e = .01;
  T.anime(t => {
    const u = .44 + .17 * sin(w * t), v = .7 + .14 * sin(2 * w * t + .6), du = .17 * w * cos(w * t), dv = .28 * w * cos(2 * w * t + .6), F = face(u, v);
    a.fromArray(face(u + e, v)).sub(b.fromArray(F)); const Fu = a.clone(); a.fromArray(face(u, v + e)).sub(b); N.crossVectors(Fu, a).normalize(); Dv.copy(Fu).multiplyScalar(du).addScaledVector(a, dv); Dv.addScaledVector(N, -Dv.dot(N)).normalize(); X.crossVectors(N, Dv);
    M.makeBasis(X, N, Dv); P.quaternion.setFromRotationMatrix(M); P.position.copy(b).addScaledVector(N, .02); S.position.copy(b).addScaledVector(N, .035); S.rotation.set(-.22, -.5 * cos(w * t) + .1, .12 * sin(w * t));
  });
}
