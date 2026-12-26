/* LA FALAISE EN COUPE : une seule maille, du pied au sommet puis vers l'arrière. Chaque sommet connaît sa place dans la série (serie(x, y)),
   les bancs durs ressortent, les tendres se creusent. À droite, la rivière sort d'une grotte creusée au bas du gros banc calcaire, sur les marnes qui arrêtent l'eau. */
import { fbm, bruit, lisse, mix, hasard } from '../../socle/index.js';
import { FAL, serie, faille, crete, face } from './plan.js';
import { matStrates, maille, durete } from './matieres.js';
import { Kit, THREE, roc, nuancer, taille, allege, lampe, perso, casier, marteau, PEUPLE, PI, TAU, sin, cos, max, min, abs } from './communs.js';
import { respire } from '../../socle/respire.js';
const FOND = -11.4; // arrière du massif
const relief = (x, y) => { const s = serie(x, y); return durete(s) + .12 * (fbm(x * 1.3, y * 1.3, 3) - .5) + .07 * (bruit(x * 4.1, y * 3.7) - .5) - .055 * y + .2 * lisse(.7, -.2, y); };
export const zFace = (x, y) => face(x) + relief(x, y);
/* altitude du dessus (pour les arbres et l'herbe) ; -9 en dehors */
export function dessus(x, z) {
  if (x < FAL.x0 || x > FAL.x1) return -9; const T = crete(x), d = face(x) + relief(x, T) - z; if (d < .02) return -9; // en avant de la coupe
  const g = lisse(FAL.x0, FAL.x0 + .5, x); return mix(T + .1 * lisse(0, .7, d) + .5 * (fbm(x * .5, z * .5, 3) - .45) * lisse(.2, 1.6, d), .1, lisse(2.9, 5.1, d + .9 * (bruit(x * .7, z * .7) - .5))) * (.25 + .75 * g);
}
/* --- grotte --- */
export const GRO = { x: -3.05, y: .22, l: 1.72, h: 2.3, p: 2.1 };
const bosse = a => 1 + .1 * sin(a * 3 + 1) + .05 * sin(a * 7), dansGrotte = (x, y, e = 1) => { const u = (x - GRO.x) / GRO.l, v = (y - GRO.y) / GRO.h; if (v < -.25) return false; const a = Math.atan2(max(v, 0), u); return (abs(u) ** 2.4 + max(v, 0) ** 2.4) ** (1 / 2.4) < e * bosse(a); };
export async function falaise(ile, trous = []) {
  await respire(); const pas = allege() ? .17 : .088, ny = Math.ceil(6.9 / pas), nb = allege() ? 14 : 26, nl = ny + nb + 1, P = [], S = [], I = [];
  await respire(); for (const d of [0, 1]) { // deux blocs, coupés net sur le plan de faille : chacun garde sa propre série de couches
    await respire(); const nx = Math.ceil((d ? 9.8 : 4.6) / pas), V = [], b0 = P.length / 3, X = (i, y) => d ? mix(faille(y), FAL.x1, i / nx) : mix(FAL.x0, faille(y), i / nx);
    for (let i = 0; i <= nx; i++) { await respire(); let xh = X(i, 5), T = 5; for (let q = 0; q < 6; q++) { T = crete(xh); xh = X(i, T); } const ga = d ? 0 : 1 - lisse(FAL.x0 + .45, FAL.x0, xh);
      for (let j = 0; j < nl; j++) { let x = xh, y, z, w;
        if (j <= ny) { const t = j / ny; y = -.4 + (T + .4) * t; x = X(i, y); const ar = lisse(.965, 1, t); z = zFace(x, y) - .13 * ar * ar; y -= .02 * ar; w = T - y; if (!d) y = mix(-.4, y, ga); } // le bout gauche descend jusqu'au sol
        else { const e = ((j - ny) / nb) ** 1.35 * 5.4; z = face(x) + relief(x, T) - .13 - e; y = max(dessus(x, z), -.4); if (y < -.35) y = -.4; w = 0; }
        const trou = j <= ny && (dansGrotte(x, y, 1.03) || trous.some(t => abs(x - t.x) < t.l / 2 && y < t.h)), s = serie(x + (d ? 1e-3 : -1e-3), j <= ny ? y : T), df = min(8, abs(x - faille(y)));
        P.push(x, y, z); S.push(s, x + (j > ny ? .3 * z : 0), j > ny + 2 ? 9 : df, w); V.push(trou ? 0 : 1); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nl - 1; j++) { const a = i * nl + j, b = a + nl; if (V[a] && V[b] && V[a + 1] && V[b + 1]) I.push(b0 + a, b0 + b, b0 + b + 1, b0 + a, b0 + b + 1, b0 + a + 1); }
  }
  await respire(); ile.groupe.add(maille(P, I, { aS: [S, 4] }, matStrates(), 'falaise'));
  /* paroi de gauche : la série se voit aussi de côté */
  await respire(); { await respire(); const P = [], S = [], I = [], n = allege() ? 20 : 40, x = FAL.x0; await respire(); for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const d = i / n * 4.9, zz = face(x) + relief(x, 1) - d, T = max(.1, dessus(x + .5, zz) + .05), y = -.4 + (T + .4) * j / n; P.push(x + .45 * (j / n) ** 2 - .5 * durete(serie(x, y)) + .14 * (fbm(zz * 1.3, y * 1.3) - .5), y, zz); S.push(serie(x, y), zz, 9, T - y); if (i < n && j < n) { const a = i * (n + 1) + j, b = a + n + 1; I.push(a, a + 1, b + 1, a, b + 1, b); } } await respire(); ile.groupe.add(maille(P, I, { aS: [S, 4] }, matStrates(), 'falaise-cote')); }
}
/* Enroulement plan de l'ammonite : spirale logarithmique, côtes, ombilic au centre. Plate, dans le plan xy local */
export function ammonite(k, x, y, z, r, { ry = 0, rx = 0, rz = 0, c = '#c79a62', c2 = '#8a5f3a', tours = 3.1, m = 'os', cotes = 22, plat = .55 } = {}) {
  const n = allege() ? 60 : r > .5 ? 104 : 80, rad = allege() ? 6 : r > .5 ? 8 : 6, q = 2.05, P = [], I = [], a = taille(k, m); // q : rapport d'un tour au suivant
  for (let i = 0; i <= n; i++) { const t = i / n * tours, R = r * q ** (t - tours), an = -t * TAU, e = R * .37 * (1 + .14 * max(0, cos(t * cotes * TAU / 1.0)) ** 2), cx = cos(an) * (R - e * .62), cy = sin(an) * (R - e * .62); for (let j = 0; j <= rad; j++) { const b = j / rad * TAU, u = cos(b) * e, w = sin(b) * e * plat; P.push(cx + cos(an) * u, cy + sin(an) * u, w); if (i < n && j < rad) { const A = i * (rad + 1) + j, B = A + rad + 1; I.push(A, A + 1, B, A + 1, B + 1, B); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); k.pousse(x, y, z, ry, 1, rx, rz); k.add(m, g, c); const f = new THREE.Color(c2), h = new THREE.Color(c); nuancer(k, m, a, (X, Y) => { const t = Math.atan2(-Y, X) / TAU, w = .5 + .5 * cos((t + 3) * cotes * TAU); return [1, 1, 1].map((_, i) => mix(['r', 'g', 'b'].map(o => f[o] / h[o])[i], 1, .35 + .65 * w)); }); k.tire();
}
/* Trilobite : trois lobes dans la largeur, tête, thorax segmenté, queue. Dos vers +z, tête vers +y */
export function trilobite(k, x, y, z, s, { ry = 0, rx = 0, rz = 0, c = '#6d6156' } = {}) {
  k.pousse(x, y, z, ry, s, rx, rz); const B = (cx, cy, sx, sy, sz, co = c) => k.boule('os', co, 1, cx, cy, 0, { sx, sy, sz, n: 9 });
  B(0, .3, .33, .2, .1); B(0, .33, .12, .17, .16); for (const q of [-1, 1]) { B(q * .19, .33, .05, .065, .15, '#3c342e'); k.tube('os', c, [[q * .28, .32, .02], [q * .335, .12, .02], [q * .31, -.08, .01]], .025, 6, 5); }
  for (let i = 0; i < 9; i++) { const Y = .13 - i * .062, l = .3 * (1 - .035 * i * i * .35); B(0, Y, .095 - .003 * i, .037, .125); for (const q of [-1, 1]) k.boule('os', c, 1, q * (l * .62), Y - .012, 0, { sx: l * .44, sy: .031, sz: .075, rz: -q * .16, n: 7 }); }
  B(0, -.47, .17, .11, .08); B(0, -.44, .07, .1, .11); k.tire();
}
export function grotte(ile, G, k) {
  const { x, y, l, h, p } = GRO, z0 = zFace(x, 1), r = hasard(41), va = k.varie; k.varie = .05;
  { /* paroi intérieure : anneaux qui se referment vers le fond, encorbellements de calcite */
    const nu = allege() ? 30 : 64, nv = allege() ? 10 : 22, P = [], I = [], a0 = taille(k, 'platre'); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, an = -.16 + (PI + .32) * i / nu, f = max(0, 1 - v ** 3) ** .5 * 1.005, e = bosse(an) * f * (1 + .12 * (fbm(an * 3 + 7, v * 5, 3) - .5) * lisse(.02, .25, v)), ca = cos(an), sa = sin(an), q = (abs(ca) ** 2.4 + abs(sa) ** 2.4) ** (-1 / 2.4), X = x + ca * q * l * e, Y = y + max(-.35, sa * q * h * e); P.push(X, Y, mix(zFace(X, max(0, Y)) - .015, z0 - p * v, lisse(0, .3, v))); if (i < nu && j < nv) { const A = j * (nu + 1) + i, B = A + nu + 1; I.push(A, A + 1, B, A + 1, B + 1, B); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); k.add('platre', g, '#d6b988'); nuancer(k, 'platre', a0, (X, Y, Z) => { const v = (z0 - Z) / p, b = .5 + .5 * sin(X * 5 + Y * 2 + 3 * sin(Y * 2)); return [1.1 - .2 * v, 1.0 - .26 * v - .06 * b, .9 - .34 * v - .14 * b]; }); }
  const plafond = X => { const u = (X - x) / l; return y + h * bosse(Math.atan2(.8, u)) * max(0, 1 - abs(u) ** 2.4) ** (1 / 2.4) * .97; };
  /* concrétions : [x, recul, longueur du haut, hauteur du bas]. Au-dessus la stalactite tombe, juste dessous la stalagmite monte ; quand elles se touchent, c'est une colonne */
  const calc = (c, X, Y, Z, H, R, sens) => { const n = 9, pr = []; for (let i = 0; i <= n; i++) { const t = i / n; pr.push([max(.004, R * (sens < 0 ? (1 - t) ** .8 : 1.25 * (1 - t ** 1.7) ** .75 * (1.15 - .55 * t)) * (1 + .055 * sin(t * 23 + X * 9))), t * H]); } k.tour('platre', c, pr, 9, X, Y, Z, sens < 0 ? { rx: PI } : {}); };
  const L = [[-1.28, .35, .5, .34], [-.98, .75, .95, .5], [-.62, .3, .62, .3], [-.3, 1.1, 1.02, .55], [.06, .42, .52, 0], [.36, .95, .8, .5], [.68, .38, .72, .42], [1.22, .5, .5, .45], [-1.12, 1.25, .7, .6], [.62, 1.35, .75, .7], [-.1, 1.55, .85, .4], [1.38, .3, .3, .2], [-.8, .12, .3, 0], [.2, .1, .3, 0], [.46, .12, .24, 0], [-.42, .1, .22, 0], [1.02, .1, .26, 0]];
  const pointes = []; for (const [dx, dz, a, b] of L) { const X = x + dx, Z = z0 - dz, H = plafond(X) - .1 * dz, c = ['#f0dcb0', '#e6c890', '#f5e8c8'][(X * 37 + 90 | 0) % 3]; calc(c, X, H + .06, Z, a * 1.05, .1 + .06 * a, -1); if (b && abs(dx) > .2) { calc(c, X, y - .05, Z, b, .11 + .1 * b, 1); pointes.push([X, H - a, Z, y + b]); } else pointes.push([X, H - a, Z, y + .12]); }
  { const X = x + .96, Z = z0 - .72, H = plafond(X); k.tour('platre', '#f3e3bd', [[.34, 0], [.25, .12], [.17, .4], [.13, .8], [.12, 1.05], [.15, 1.35], [.24, H - y - .12], [.36, H - y + .1]], 12, X, y - .05, Z); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; k.tube('platre', '#e2c48a', [[X + cos(a) * .27, y, Z + sin(a) * .27], [X + cos(a) * .15, y + .5, Z + sin(a) * .15], [X + cos(a) * .125, y + 1, Z + sin(a) * .125], [X + cos(a) * .25, H - .1, Z + sin(a) * .25]], .035, 8, 4); } }
  { /* lèvre de l'ouverture : la même pierre que la falaise, qui s'arrondit vers l'intérieur */
    const n = allege() ? 40 : 90, P = [], S = [], I = [], B = [[1.2, -.06], [1.11, .035], [1.03, .075], [.97, .03], [.93, -.1], [.9, -.3]]; for (let i = 0; i <= n; i++) { const an = -.1 + (PI + .2) * i / n, ca = cos(an), sa = sin(an), q = (abs(ca) ** 2.4 + abs(sa) ** 2.4) ** (-1 / 2.4) * bosse(an); B.forEach(([e, d], j) => { const g = e * (1 + (j && j < 5 ? .035 * (bruit(an * 6, 3) - .5) : 0)), X = x + ca * q * l * g, Y = max(-.3, y + sa * q * h * g); P.push(X, Y, zFace(X, max(0, Y)) + d + .06 * (bruit(X * 5, Y * 5) - .5) * (j > 1)); S.push(max(3.02, serie(X, Y)), an * 1.7 + e * 2, 8, 8); if (i < n && j < B.length - 1) { const a = i * B.length + j, b = a + B.length; I.push(a, b, a + 1, a + 1, b, b + 1); } }); }
    ile.groupe.add(maille(P, I, { aS: [S, 4] }, matStrates(), 'levre-grotte')); }
  for (let i = 0; i < 6; i++) { const X = x - 1.45 + i * .1, H = plafond(X); k.tube('platre', i % 2 ? '#f0d9a6' : '#d9a866', [[X, H + .1, z0 - .5 - i * .1], [X + .05, H - .35, z0 - .52 - i * .1], [X + .02, H - .75 + .05 * i, z0 - .5 - i * .1]], .04, 6, 4); } // draperie rubanée
  for (const [dx, q, s] of [[-1.85, 1, .34], [-2.15, 4, .22], [1.8, 3, .36], [2.1, 5, .24], [-1.45, 6, .2], [1.42, 7, .22]]) roc(k, '#dcc592', s, x + dx, y + .02, z0 + .28 + .1 * (q % 2), q, { m: 'platre', mousse: .5 });
  k.eclat = 1.5; lampe(k, x - 1.3, y + .55, z0 - .62, 1.1); lampe(k, x + 1.32, y + .62, z0 - .55, 1.1); k.varie = va;
  /* gouttes : chacune se détache d'une pointe et tombe sur la stalagmite d'en dessous */
  const gt = new THREE.Group(), kg = new Kit(3); gt.userData.vif = true; kg.boule('lumineux', '#8fd6ff', .028, 0, 0, 0, { n: 6, sy: 1.5 }); const mo = kg.groupe({ ombre: false }), D = pointes.slice(0, 11).map(([X, Y, Z, b], i) => { const o = mo.clone(); o.position.set(X, Y, Z); gt.add(o); return { o, Y, b, f: r(0, 3), v: r(2.4, 3.6) }; }); G.add(gt);
  return t => { for (const d of D) { const q = ((t + d.f) % d.v) / d.v, c = max(0, q - .7) * d.v; d.o.position.y = max(d.b, d.Y - .02 - 3.2 * c * c); d.o.scale.setScalar(q < .7 ? .2 + q * 1.1 : d.o.position.y <= d.b + .01 ? .001 : 1); } };
}
/* Ce qui se lit sur la coupe : fossiles à leur place, sens du mouvement de la faille, atelier au pied des schistes */
export async function details(ile, k, H) { ile.reserver(-9.6, -4.6, .7); ile.reserver(-7.6, -4.6, .9);
  const sur = (x, y, d, f) => f(x, y, zFace(x, y) + d);
  await respire(); for (const [x, y, r, a] of [[-6.95, 2.62, .2, .4], [-9.75, 3.05, .24, 2], [-5.62, 1.55, .22, 1.1], [-14.1, .38, .15, 3]]) sur(x, y, .02, (X, Y, Z) => ammonite(k, X, Y, Z, r, { rz: a, rx: -.05, c: '#d8b27a', c2: '#7d5434' })); // dans les marnes
  await respire(); for (const [x, y, s, a] of [[-8.75, .66, .42, .3], [-8.12, .6, .56, -.45], [-7.5, .56, .38, 1.1]]) sur(x, y, .01, (X, Y, Z) => trilobite(k, X, Y, Z, s, { rz: a, c: '#a08f7c' })); // dans les schistes, bien plus vieux
  await respire(); for (let i = 0; i < 9; i++) { await respire(); const x = -11.0 + i * .52 + .2 * sin(i * 5), y = 4.35 + .45 * sin(i * 2.3); sur(x, y, .0, (X, Y, Z) => { for (let j = 0; j < 5; j++) k.tube('os', '#fff6dc', [[X, Y - .1, Z + .01], [X + (j - 2) * .045, Y + .01, Z + .07], [X + (j - 2) * .07, Y + .1, Z + .01]], .022, 4, 5); }); } // coquilles dans le calcaire
  /* demi-flèches peintes : le bloc de droite est monté */
  await respire(); for (const [y, sens, d] of [[2.95, -1, -.62], [2.3, 1, .56]]) { await respire(); const x = faille(y) + d, a = Math.atan2(1, -.68), ux = cos(a) * sens, uy = sin(a) * sens, Z = zFace(x, y) + .2, w = .042, q = d > 0 ? 1 : -1, nx = -uy * sens * -q, ny = ux * sens * -q, l = .46, p = (s, e) => [x + ux * s + nx * e, y + uy * s + ny * e]; k.plaque('lisse', '#d63a2a', [p(-l, -w), p(l, -w), p(l, w * .4), p(l * .38, .19), p(l * .34, .11), p(l * .58, w), p(-l, w)], .02, 0, 0, Z); }
  /* petit chantier au pied du cœur de l'anticlinal */
  const x = -8.1, z = -4.65, y = H(x, z); await respire(); perso(k, x - 1.55, H(x - 1.55, z), z + .05, PI * .7, { ...PEUPLE[3], chapeau: '#c79a5a', bras: [.9, 1.25], accroupi: true, sac: '#b5453a' }); await respire(); casier(k, x + .62, y, z + .1, .3, ['#6d6156', '#57505f', '#8a7f70', '#6d6156', '#4c4957', '#7a7080']); await respire(); marteau(k, x + .25, y + .05, z + .35, .6, 1, 1.45);
  await respire(); for (const [dx, dz, s, q] of [[-1.2, -.35, .24, 1], [.5, -.75, .3, 3], [1.35, -.55, .22, 5], [-.6, -.95, .2, 6]]) roc(k, '#625e72', s, x + dx, H(x + dx, z + dz) + s * .25, z + dz, q, { sy: .5, mousse: .2 });
}
