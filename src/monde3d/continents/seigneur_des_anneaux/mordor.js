/* LE MORDOR, sous un ciel de cendre. La Porte Noire entre les montagnes de l'Ombre : deux tours dentelées, deux battants de fer hérissés de pointes ; devant, la petite armée de l'Ouest charge, le roi en tête.
   La montagne du Destin, modelée d'un seul tenant : roche presque noire, crêtes de cendre, cratère ébréché d'où la lave déborde et serpente en veines rougeoyantes ; à mi-pente, la Sammath Naur,
   porte creusée dans le flanc qui rougeoie, où monte en lacets le chemin de Sauron ; sur ce chemin, le jardinier porte son maître sur son dos. Au-dessus du cratère flotte l'Anneau. Les grands aigles tournent au-dessus. Au bout de l'île, la tour de Barad-dûr hérissée de pointes ; entre ses deux cornes, l'Œil de feu dont le faisceau balaie la plaine. */
import { THREE, PI, TAU, sin, cos, abs, bx, barre, perle, lum, acteur, HEROS, faisceaux, LAVE, BRAISE, ANNEAU, SUIE, SUIE2, vole, phase, lisse, hasard } from './communs.js';
import { fumee } from '../../socle/index.js';
import { DESTIN, ENTAILLE, sDestin, destinV } from './plan.js';
const FER = '#24222a', FER2 = '#34303a';
/* La Porte Noire ; repère : le milieu du seuil, la plaine vers +z */
export function porteNoire(k, T) {
  for (const v of [-1, 1]) { k.dans(v * 1.15, 0, -.1, 0, 1, () => { k.tour('pierre', SUIE2, [[.48, 0], [.42, .9], [.34, 1.9], [.3, 2.4], [.4, 2.5], [.36, 2.62], [.12, 2.9], [.03, 3.05]], 8); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; k.cone('pierre', SUIE, .05, .3, 4, cos(a) * .4, 2.48, sin(a) * .4, { rx: sin(a) * .6, rz: -cos(a) * .6 }); } lum(k, 2, q => { for (let i = 0; i < 3; i++) bx(q, 'lumineux', '#ff7a30', .06, .1, .02, 0, 1.0 + i * .5, .38 - i * .03); }); }); }
  for (const v of [-1, 1]) { k.plaque('metal', FER, [[0, 0], [v * .72, 0], [v * .72, 1.7], [v * .4, 1.95], [0, 2.05]], .14, 0, 0, -.05); for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) k.cone('metal', FER2, .04, .16, 4, v * (.15 + i * .22), .3 + j * .45, .05, { rx: PI / 2 }); }
  const R = T.ici(k), A = acteur(T, R, { x: -.75, z: 1.55, ry: PI, s: HEROS.aragorn[0] }, HEROS.aragorn[1], 'd'); T.piece(A.d, q => barre(q, 'metal', '#e0e6ee', [.05, -.4, .06], [.05, .2, .1], .035, 4));
  const S = [[-1.2, 1.95], [-.3, 2.0], [-.8, 2.35]].map(([x, z], i) => acteur(T, R, { x, z, ry: PI + .1 * (i - 2), s: 1 }, { haut: '#3a3a44', veste: '#9a9aa6', bas: '#3a3a44', coupe: 'court', chev: '#3a2a20', pieds: '#1a1a1e', plus: (q, { T: t, md }) => { q.dome('metal', '#9a9aa6', .145, 0, t + .02, 0, { n: 10, sy: 1.15 }); perle(q, 'lisse', '#ffffff', .03, 0, .6, .12); barre(q, 'bois', '#5a4030', [md[0], md[1] - .5, md[2]], [md[0], md[1] + .8, md[2] + .15], .025, 4); } }, 'd'));
  T.anime(t => { A.d.rotation.set(-2.6 + .25 * sin(t * 2), 0, .2); A.corps.position.z = 1.55 + .05 * sin(t * 3); S.forEach((s, i) => { s.d.rotation.set(-1.2 + .2 * sin(t * 2 + i), 0, .2); }); });
}
/* La montagne du Destin, d'un seul tenant (coordonnées de l'île, kit à la racine) ; H = hauteur du terrain, dedans(x, z) = intérieur de l'île. Rend { y, chemin } : la hauteur de sa surface et le chemin de Sauron.
   Anneaux de rayon (normalisés par la silhouette irrégulière sDestin), le dernier anneau replonge sous le terrain (ou tombe au bord de l'île) ; couleurs posées sommet par sommet : noir de roche,
   crêtes de cendre, braise au fond du cratère et halo orangé le long des veines. */
export function volcan(k, T, H, dedans) {
  const [X0, Z0] = DESTIN, Y = (x, z) => Math.max(.1 + destinV(x, z), H(x, z) + .02), pol = (p, a) => [X0 + p * sDestin(a) * cos(a), Z0 + p * sDestin(a) * sin(a)];
  /* les veines : [angle de départ, rayon de départ, rayon d'arrivée, écart latéral, fréquence, phase, largeur] */
  const V = [[ENTAILLE, .48, 2.6, .14, 3.2, 0, .13], [2.65, .62, 2.2, .16, 4, 1.3, .06], [3.4, .55, 2.2, .12, 3.6, 2, .06], [.95, .6, 1.45, .1, 5, .9, .045], [.22, .62, 2.0, .12, 4.4, .7, .05], [-.8, .52, 1.7, .1, 5, 1.1, .05]]
    .map(([a0, p0, p1, e, f, ph, l]) => { const P = []; for (let p = p0; p <= p1 + 1e-6; p += .07) { const a = a0 + e * sin(p * f + ph) / Math.max(.5, p); P.push([...pol(p, a), l * (1 - .55 * (p - p0) / (p1 - p0))]); } return P; });
  const dVeine = (x, z) => { let m = 9; for (const P of V) for (let i = 0; i + 1 < P.length; i++) { const [ax, az] = P[i], [bx2, bz] = P[i + 1], dx = bx2 - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t) - P[i][2] * .5); } return m; };
  /* la montagne */
  const R = [0, .1, .2, .3, .4, .47, .52, .58, .68, .8, .95, 1.12, 1.32, 1.55, 1.8, 2.08, 2.38, 2.7, 3.0], NA = 48, pos = [], col = [], ix = [], c = new THREE.Color(), C = h => new THREE.Color(h);
  const NOIR = C('#181416'), NOIR2 = C('#2a2326'), CENDRE = C('#4a4044'), BRAI = C('#6a2410'), LUEUR = C('#b8400e');
  for (let i = 0; i <= NA; i++) { const a = i / NA * TAU, s = sDestin(a); let rI = 0; while (rI < 3.4 * s && dedans(X0 + (rI + .1) * cos(a), Z0 + (rI + .1) * sin(a)) > .015) rI += .1; const rm = Math.min(3.0 * s, rI);
    R.forEach((p, j) => { const r = Math.min(p * s, rm), x = X0 + r * cos(a), z = Z0 + r * sin(a), q = r / s, y = j === R.length - 1 ? H(x, z) - .07 : Y(x, z); pos.push(x, y, z);
      const n = .5 + .5 * sin(x * 3.1 + z * 1.7) * sin(z * 2.3 - x * .9), g = sin(11 * a + 1.7 * q), dv = dVeine(x, z); c.copy(NOIR).lerp(NOIR2, n).lerp(CENDRE, .55 * lisse(.45, 1, g) * lisse(.6, 1.3, q) * (1 - lisse(1.9, 2.5, q)));
      c.lerp(BRAI, .85 * (1 - lisse(.3, .5, q))).lerp(LUEUR, .45 * (1 - lisse(.0, .07, dv))); col.push(c.r, c.g, c.b); }); }
  const L = R.length; for (let i = 0; i < NA; i++) for (let j = 0; j + 1 < L; j++) { const a = i * L + j, b = a + 1, d = a + L, e = d + 1; ix.push(a, d, b, d, e, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(ix); g.computeVertexNormals();
  const gn = g.toNonIndexed(), lot = k.lots.roche, n0 = lot ? lot.c.length : 0; k.add('roche', gn, '#231e21'); const lot2 = k.lots.roche; if (lot2 && !k.vide) { const cc = gn.attributes.color.array; for (let i = 0; i < cc.length; i++) lot2.c[n0 + i] = cc[i]; }
  /* les veines de lave, posées sur la roche (un ruban, et un cœur plus clair pour la grande coulée) */
  const ruban = (P, f = 1, dy = .022) => { const Q = [], I = []; P.forEach(([x, z, l], i) => { const [ax, az] = P[Math.max(0, i - 1)], [bx2, bz] = P[Math.min(P.length - 1, i + 1)], tl = Math.hypot(bx2 - ax, bz - az) || 1, nx = -(bz - az) / tl, nz = (bx2 - ax) / tl, w = l * f * .5; for (const v of [-1, 1]) Q.push(x + nx * w * v, Y(x + nx * w * v, z + nz * w * v) + dy, z + nz * w * v); if (i) { const o = 2 * i; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } }); const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); r.setIndex(I); r.computeVertexNormals(); return r; };
  lum(k, 2.3, q => { V.forEach(P => q.add('lumineux', ruban(P), LAVE)); q.add('lumineux', ruban(V[0], .45, .03), BRAISE); });
  /* les dents du cratère, sauf à la brèche */
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + .2, da = Math.atan2(sin(a - ENTAILLE), cos(a - ENTAILLE)); if (abs(da) < .42) continue; const [x, z] = pol(.53, a), h = .18 + .12 * abs(sin(i * 2.7)); k.cone('roche', '#221c1f', .08 + .03 * abs(sin(i * 1.9)), h, 4, x, Y(x, z) - .06, z, { rx: sin(a) * .4, rz: -cos(a) * .4, ry: i }); }
  /* la Sammath Naur : porte creusée dans le flanc, une lueur de forge au fond, un seuil de pierre */
  const aD = 1.5, pD = 1.02, [xD, zD] = pol(pD, aD), yD = Y(xD, zD), ryD = Math.atan2(cos(aD), sin(aD));
  k.dans(xD, yD, zD, ryD, 1, () => { k.plaque('pierre', '#1a1518', [[-.3, -.05], [.3, -.05], [.3, .44], [.2, .6], [0, .68], [-.2, .6], [-.3, .44]], .14, 0, 0, -.02); for (const [x, y, r, g] of [[-.34, .12, .2, 3], [.35, .1, .19, 5], [-.1, .64, .2, 7], [.18, .62, .17, 9]]) k.roc('roche', '#241e21', r, x, y, -.04, g, { sy: .8 });
    lum(k, 2.6, q => q.plaque('lumineux', '#ff7a1c', [[-.16, 0], [.16, 0], [.16, .36], [.09, .46], [0, .5], [-.09, .46], [-.16, .36]], .02, 0, 0, .06)); });
  /* le chemin de Sauron : lacets taillés dans la pente, du pied de la montagne jusqu'à la porte (bord extérieur retombant) */
  const LEGS = [[2.45, 1.35], [2.0, 1.95], [1.62, 1.3], [1.3, 1.95], [pD + .1, aD]], ch = [];
  for (let i = 0; i + 1 < LEGS.length; i++) { const [p0, a0] = LEGS[i], [p1, a1] = LEGS[i + 1], [x0, z0] = pol(p0, a0), [x1, z1] = pol(p1, a1), n = Math.max(4, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / .07)); for (let j = i ? 1 : 0; j <= n; j++) { const u = j / n, p = p0 + (p1 - p0) * u, a = a0 + (a1 - a0) * u; ch.push(pol(p, a)); } }
  { const Q = [], I = []; ch.forEach(([x, z], i) => { const [ax, az] = ch[Math.max(0, i - 1)], [bx2, bz] = ch[Math.min(ch.length - 1, i + 1)], tl = Math.hypot(bx2 - ax, bz - az) || 1, nx = -(bz - az) / tl, nz = (bx2 - ax) / tl, y = Y(x, z) + .035;
      for (const v of [-1, 1]) { const X = x + nx * .1 * v, Z = z + nz * .1 * v; Q.push(X, y, Z, X, Math.min(y - .02, Y(X, Z) - .03), Z); } if (i) { const o = 4 * i; I.push(o - 4, o - 2, o, o - 2, o + 2, o, o - 4, o, o - 3, o - 3, o, o + 1, o - 2, o - 1, o + 2, o - 1, o + 3, o + 2); } });
    const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); r.setIndex(I); r.computeVertexNormals(); k.add('pierre', r, '#615860'); }
  /* le jardinier et son maître au troisième lacet */
  { const m = ch.length * .58 | 0, [x, z] = ch[m], [x2, z2] = ch[m + 2]; k.dans(x, Y(x, z) + .03, z, Math.atan2(x2 - x, z2 - z), 1, () => porteur(T, T.ici(k))); }
  return { y: Y, porte: [xD, yD, zD] };
}
/* Le sommet de la montagne : le cratère qui rougeoie, la fumée, l'Anneau, les aigles ; repère : le fond du cratère */
export function destin(k, T) {
  lum(k, 2.4, q => { q.cyl('lumineux', '#ff6a18', .36, .36, .03, 16, 0, 0, 0); q.cyl('lumineux', '#ffb040', .2, .2, .03, 12, .04, .02, .04); });
  const R = T.ici(k); fumee(R, 0, .2, 0, { couleur: '#2a2226', taille: 2.2, monte: 4.2, n: 12, opacite: .5, vent: -.7 });
  const A = T.piece(R, q => lum(q, 3.2, r => { r.tore('lumineux', ANNEAU, .3, .075, 0, 0, 0, { n: 26 }); r.tore('lumineux', '#fff2b0', .31, .022, 0, 0, .06, { n: 26 }); }), { y: 1.5 });
  const E = Array.from({ length: 3 }, (_, i) => { const o = T.noeud(R), C = T.piece(o, q => { q.boule('lisse', '#6a4a2a', .3, 0, 0, 0, { n: 10, sz: 1.7 }); q.boule('lisse', '#e8dcc0', .17, 0, .1, .5, { n: 9 }); q.cone('lisse', '#f2b62a', .06, .17, 6, 0, .06, .7, { rx: PI / 2 + .4 }); q.plaque('lisse', '#5a3a22', [[-.2, 0], [.2, 0], [.3, -.6], [-.3, -.6]], .03, 0, 0, -.35, { rx: PI / 2 }); }), W = [-1, 1].map(v => T.piece(o, q => { q.plaque('lisse', '#7a5532', [[0, .2], [1.0, .25], [1.9, .05], [2.15, -.15], [1.7, -.25], [1.2, -.35], [.6, -.25], [0, -.25]].map(([a, b]) => [v * a, b]), .03, 0, 0, 0, { rx: PI / 2 }); for (let j = 0; j < 4; j++) q.plaque('lisse', '#4a3018', [[0, 0], [.35, .05], [.4, -.05], [0, -.08]].map(([a, b]) => [v * a, b]), .02, v * (1.9 + j * .05), .01, -.05 + j * .1, { rx: PI / 2, ry: -v * (.2 + j * .2) }); }, { x: v * .2 })); o.scale.setScalar(.6); return { o, W, i }; });
  T.anime(t => { A.rotation.y = .6 * sin(t * .7); A.rotation.x = -.25 + .2 * sin(t * .5); A.position.y = 1.5 + .15 * sin(t * 1.2); E.forEach(({ o, W, i }) => { const [x, z, a] = vole(t, 2.6 + .5 * i, .2, i * 2.1); o.position.set(x, 3.4 + .5 * i + .3 * sin(t * .8 + i), z * .75); o.rotation.set(0, -a, .4); const f = .35 * sin(t * 1.8 + i); W[0].rotation.z = -f; W[1].rotation.z = f; }); });
}
/* Le jardinier porte son maître ; repère : sur le chemin, tourné vers le haut */
export function porteur(T, R) { const S = acteur(T, R, { s: HEROS.sam[0] * 1.45 }, HEROS.sam[1], 'gd'), F = acteur(T, S.corps, { y: .42, z: -.16, s: .95 }, { ...HEROS.frodon[1], assis: true }, 'gd'); S.g.rotation.set(-.9, 0, .3); S.d.rotation.set(-.9, 0, -.3); F.g.rotation.set(-1.2, 0, .9); F.d.rotation.set(-1.2, 0, -.9); T.anime(t => { S.corps.rotation.x = .25 + .05 * sin(t * 2.4); S.corps.position.y = .02 * abs(sin(t * 2.4)); }); }
/* La tour noire et l'Œil ; repère : pied de la tour */
export function barad(k, T) {
  const N = '#17141a', N2 = '#252028'; k.tour('laque', N, [[.85, -.2], [.72, .5], [.6, 1.5], [.5, 2.6], [.42, 3.6], [.5, 3.75], [.36, 3.9], [.3, 4.9], [.36, 5.0], [.24, 5.15]], 7);
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + .2; barre(k, 'laque', N2, [cos(a) * 1.15, -.1, sin(a) * 1.15], [cos(a) * .45, 2.9, sin(a) * .45], .26, 4, .1); k.cone('laque', N2, .12, .7, 4, cos(a) * .62, 2.35, sin(a) * .62, { rx: sin(a) * .5, rz: -cos(a) * .5 }); }
  for (let i = 0; i < 22; i++) { const a = i * 2.4, y = .6 + (i / 22) * 4.3, r = .78 - y * .095; k.cone('metal', '#2e2a32', .06, .42 - y * .04, 4, cos(a) * r, y, sin(a) * r, { rx: sin(a) * 1.1, rz: -cos(a) * 1.1 }); }
  for (const y of [1.5, 2.6, 3.75, 5.0]) k.cyl('laque', N2, .62 - y * .075, .62 - y * .075, .08, 7, 0, y, 0);
  for (const v of [-1, 1]) k.tube('laque', N, [[v * .2, 5.1, 0], [v * .42, 5.65, 0], [v * .48, 6.2, .05], [v * .32, 6.75, .12], [v * .14, 6.95, .16]], .1, 14, 6);
  lum(k, 1.6, q => { for (let i = 0; i < 6; i++) bx(q, 'lumineux', '#ff7a2a', .05, .12, .02, cos(i * 1.9) * (.6 - i * .05), 1.0 + i * .6, sin(i * 1.9) * (.6 - i * .05) + .02, -i * 1.9 + PI / 2); });
  const R = T.ici(k), O = T.piece(R, q => lum(q, 2.8, r => { r.boule('lumineux', '#ff6a12', .32, 0, 0, 0, { n: 14, sx: 1.25, sy: .82, sz: .5 }); r.boule('lumineux', '#ffd04a', .22, 0, 0, .04, { n: 12, sx: 1.2, sy: .75, sz: .5 }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; r.cone('lumineux', i % 2 ? LAVE : BRAISE, .07, .3, 4, cos(a) * .34, sin(a) * .24, 0, { rz: a - PI / 2 }); } }), { y: 6.05, z: .12 }), P = T.piece(O, q => bx(q, 'lisse', '#0a0606', .07, .42, .06, 0, -.21, .17)), F = T.noeud(R);
  F.position.set(0, 6.05, .12); F.add(faisceaux([[[0, 0, 0], [-1.5, -6.0, 5.5], 1.3, '#ffb060', .5, .1]]));
  T.anime(t => { const a = .8 * sin(t * .35); F.rotation.y = a; O.rotation.y = a * .6; P.scale.x = .8 + .3 * sin(t * 1.3); O.scale.setScalar(1 + .05 * sin(t * 3)); });
}
