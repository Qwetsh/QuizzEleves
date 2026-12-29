/* LA PLANÈTE ROUGE que l'on rend habitable : une vraie carte de Mars (Olympus, les trois monts de Tharsis, Valles Marineris, plaines du nord, calotte),
   quadrillée d'hexagones. Tuiles forêt et ville (avec le cube de leur joueur), neuf océans au plus, arc d'oxygène gradué de 0 à 14. */
import { THREE, Kit, J, une, geo, rev, tourne, perche, barre, cube, hexa, carre, nombre, aPlat, symbole, formeG, etoile, rondi, ancre, nappe, PI, TAU, sin, cos, hypot, atan2, max, min, round, abs, allege, hasard, hach, mix, lisse, borne, fbm, coul } from './communs.js';
import { memoire } from '../../socle/memoire.js';
import { mat, fumee } from '../../socle/index.js';
export const R = 4.7, YC = 4.72, GRADES = 15; const PENCHE = -15 * PI / 180, V3 = THREE.Vector3, M = memoire({});
/* longitude (0 = face au joueur, + vers l'est) et latitude, en degrés → direction ; l'axe penche en arrière */
export const dir = (lon, lat) => { const a = lon * PI / 180, b = lat * PI / 180; return new V3(cos(b) * sin(a), sin(b), cos(b) * cos(a)).applyAxisAngle(new V3(1, 0, 0), PENCHE); };
/* Damier de Goldberg : 162 cases, douze pentagones (le mont Olympe en cache un, des cratères cachent les autres) */
export function cases() {
  return M.cases ||= (() => {
    const F = 4, f = (1 + Math.sqrt(5)) / 2, S = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]].map(p => new V3(...p).normalize()), T = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
    const q = new THREE.Quaternion().setFromUnitVectors(S[0], dir(-52, 19)), twist = new THREE.Quaternion().setFromAxisAngle(dir(-52, 19), .42), L = [], cle = {}, tri = [];
    const pt = v => { const c = v.toArray().map(x => round(x * 1e4)).join(); return cle[c] ??= L.push({ c: v, t: [] }) - 1; };
    for (const [a, b, c] of T) { const G = []; for (let i = 0; i <= F; i++) { G.push([]); for (let j = 0; j <= F - i; j++) G[i].push(pt(S[a].clone().multiplyScalar(F - i - j).addScaledVector(S[b], i).addScaledVector(S[c], j).normalize())); } for (let i = 0; i < F; i++) for (let j = 0; j < F - i; j++) { tri.push([G[i][j], G[i + 1][j], G[i][j + 1]]); if (j < F - i - 1) tri.push([G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]]); } }
    for (const t of tri) { const g = L[t[0]].c.clone().add(L[t[1]].c).add(L[t[2]].c).normalize(); for (const i of t) L[i].t.push([g, t]); }
    for (const p of L) p.c.applyQuaternion(q).applyQuaternion(twist); const vus = new Set();
    L.forEach((p, id) => { p.id = id; const e = new V3(0, 1, 0).cross(p.c).normalize(), n = p.c.clone().cross(e); p.v = [...new Set(p.t.flatMap(x => x[1]))].filter(i => i !== id); p.coins = p.t.map(x => vus.has(x[0]) ? x[0] : (vus.add(x[0]), x[0].applyQuaternion(q).applyQuaternion(twist))).map(g => [atan2(g.dot(n), g.dot(e)), g]).sort((a, b) => a[0] - b[0]).map(x => x[1]); p.penta = p.coins.length === 5; });
    return L;
  })();
}
export const plusProche = d => cases().reduce((m, p) => p.c.dot(d) > m.c.dot(d) ? p : m);
/* Ce qui est posé : longitudes et latitudes voulues → case la plus proche. Joueurs : 0 rouge, 1 vert, 2 bleu */
const OCEANS = [[34, 40], [18, 52], [48, 26], [2, 40], [52, 52], [66, 38], [30, 14], [64, 8]], OCEAN_NEUF = [16, 28];
const VILLES = [[-14, 10, 0], [46, -10, 1], [-20, 47, 2], [8, -30, 2], [74, 24, 1]], BOIS = [[-4, 26, 0], [-16, 28, 0], [2, 4, 0], [32, -6, 1], [48, 6, 1], [60, -14, 1], [-36, 46, 2], [-4, 54, 2], [-8, -32, 2], [22, -28, 2]], BOIS_ONZE = [14, 14, 0];
export function pose() { return M.pose ||= (() => { const pris = new Map(), met = (lon, lat, o) => { const d = dir(lon, lat), p = cases().filter(q => !pris.has(q.id) && !q.penta).reduce((m, q) => q.c.dot(d) > m.c.dot(d) ? q : m); pris.set(p.id, { p, ...o }); return pris.get(p.id); }; OCEANS.forEach(([a, b]) => met(a, b, { type: 'ocean' })); VILLES.forEach(([a, b, j]) => met(a, b, { type: 'ville', j })); BOIS.forEach(([a, b, j]) => met(a, b, { type: 'bois', j })); met(...OCEAN_NEUF, { type: 'ocean', mobile: 1 }); met(BOIS_ONZE[0], BOIS_ONZE[1], { type: 'bois', j: BOIS_ONZE[2], mobile: 0 }); return [...pris.values()]; })(); }
/* ---------- relief ---------- */
const VOLCANS = [[-52, 19, .3, .62], [-24, 11, .15, .34], [-33, 0, .15, .32], [-41, -9, .15, .32], [-31, 41, .2, .16]], CANYON = [[-19, -5], [-8, -8], [4, -10], [16, -13], [27, -12], [36, -5], [40, 4]];
const cr = () => M.cr ||= (() => { const r = hasard(41), L = [], occ = new Set(pose().map(q => q.p.id)); for (const p of cases()) { if (p.penta && p.c.dot(dir(-52, 19)) < .98) L.push([p.c, .165, 1]); else if (!occ.has(p.id) && p.c.y > -.75) for (let i = 0; i < 2; i++) if (r() < .62) { const c = p.c.clone().add(new V3(r(-.12, .12), r(-.12, .12), r(-.12, .12))).normalize(); if (VOLCANS.some(v => c.dot(dir(v[0], v[1])) > cos(v[2] + .08)) || [...pose()].some(q => q.p.c.dot(c) > cos(.2)) || canyon(c) > .02) continue; L.push([c, r(.035, .1), .8]); } } return L; })();
const cany = () => M.cany ||= CANYON.map(([a, b]) => dir(a, b));
function canyon(d) { const L = cany(); let m = 9; const p = new V3(); for (let i = 0; i + 1 < L.length; i++) { const a = L[i], b = L[i + 1], ab = b.clone().sub(a), t = borne(p.copy(d).sub(a).dot(ab) / ab.lengthSq()); m = min(m, p.copy(a).addScaledVector(ab, t).distanceTo(d) + .012 * Math.sin(t * 9 + i * 5)); } return 1 - lisse(.03, .075, m); }
function bosse(d) { // [hauteur, nature] : nature 1 = rebord clair, −1 = fond sombre
  let h = .05 * (fbm(d.x * 6 + 9, d.y * 6 + d.z * 4 + 5, 3) - .5), n = 0;
  for (const [lon, lat, r, H] of M.vol ||= VOLCANS.map(v => [dir(v[0], v[1]), 0, v[2], v[3]])) { const a = d.angleTo(lon) / r; if (a < 1.15) { const p = a < .2 ? mix(.72, .93, lisse(.1, .2, a)) : 1 - lisse(.12, 1.06, a) ** .8; h += H * p * (r > .25 ? 1 + .1 * lisse(1.05, .95, a) : 1); n += a < .17 ? -.9 : .35 * (1 - a) + (a < 1 && r > .25 ? .15 : 0); } }
  for (const [c, r, f] of cr()) { const q = d.dot(c); if (q < cos(r * 1.7)) continue; const a = Math.acos(min(1, q)) / r; h += f * r * (a < 1 ? .62 * a * a - .42 : .2 * (1 - lisse(1, 1.6, a))); n += a < .8 ? -.45 : a < 1.25 ? .5 * (1 - abs(a - 1.02) / .25) : 0; }
  const k = canyon(d); if (k) { h -= .34 * k; n -= .95 * k; } return [h, n];
}
export function globe(k) {
  const nu = allege() ? 80 : 144, nv = allege() ? 46 : 80, tuiles = pose().filter(q => q.mobile === undefined).map(q => q.p), pt = (u, v) => dir(-180 + 360 * (u + .055 * sin(u * TAU)), -58 + 148 * v), H = [];
  const g = nappe((u, v) => { const d = pt(u, v); let [h, n] = bosse(d); for (const p of tuiles) if (d.dot(p.c) > cos(.17)) { h = min(h, -.02); } H.push([n, d]); return d.clone().multiplyScalar(R + h).toArray(); }, nu, nv), idx = g.index.array, ocre = coul('#cb4f28'), clair = coul('#e58452'), sombre = coul('#93301b'), brun = coul('#6b2618'), blanc = coul('#fbf4ee'), c = new THREE.Color(), pole = dir(0, 90);
  k.peindre('platre', g.toNonIndexed(), (x, y, z, ny, i) => { const [n, d] = H[idx[i]], a = fbm(d.x * 2.4 + 7, d.y * 2.6 + d.z * 1.7 + 3, 4), b = fbm(d.x * 9 + 2, d.z * 7 + d.y * 8 + 4, 3), lat = d.dot(pole); c.copy(ocre).lerp(sombre, borne((a - .52) * 3.4)).lerp(clair, borne((b - .52) * 2.2)); if (n > 0) c.lerp(clair, borne(n) * .75); else c.lerp(brun, borne(-n) * .85); const f = lisse(.925, .955, lat + .035 * (b - .5) * 2); return c.lerp(blanc, f); });
}
/* Lignes de la grille, posées sur le relief */
export function grille(k) {
  const P = [], fait = new Set(), pose1 = new Set(pose().map(q => q.p.id)), ns = allege() ? 2 : 4, w = .021; for (const p of cases()) { if (p.c.y < -.72 || p.c.z < -.55 || p.penta) continue; const n = p.coins.length; for (let i = 0; i < n; i++) { const a = p.coins[i], b = p.coins[(i + 1) % n], cle = [a, b].map(v => v.toArray().map(x => round(x * 1e3)).join('/')).sort().join('|'); if (fait.has(cle)) continue; fait.add(cle); const V = []; for (let j = 0; j <= ns; j++) { const d = a.clone().lerp(b, j / ns).normalize(), [h, m] = bosse(d), t = b.clone().sub(a).cross(d).normalize().multiplyScalar(w); V.push(abs(m) > .3 || h < -.08 ? null : [d.clone().multiplyScalar(R + max(h, 0) + .028), t]); } for (let j = 0; j < ns; j++) { if (!V[j] || !V[j + 1]) continue; const [u, s] = V[j], [v, t] = V[j + 1], A = u.clone().add(s), B = u.clone().sub(s), C = v.clone().add(t), D = v.clone().sub(t); P.push(...A, ...D, ...B, ...A, ...C, ...D); } } }
  k.add('lisse', geo(P), '#ffc596');
}
/* Une tuile hexagonale sur sa case : corps de carton, dessus, décor, cube du joueur. Dessinée autour du point de la case (axe y = dehors). */
const cadre = p => { const y = p.c, e = p.coins[0].clone().addScaledVector(y, -p.coins[0].dot(y)).normalize(), x = y.clone().cross(e); return { q: new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, e)), pos: y.clone().multiplyScalar(R) }; };
const JOUEURS = [J.rouge, '#35b04c', '#2f6fe0'];
export function tuile(k, { type, j }, r = .73, graine = 1) {
  const e = .13; hexa(k, r, e, 0, -.02, 0, { ocean: '#1f86cf', bois: '#4f9a3a', ville: '#c4bcb2' }[type], '#ecd3a2'); const y = e, h = hasard(graine * 7 + 3), ap = r * .82;
  if (type === 'ocean') { for (let i = 0; i < 5; i++) { const a = i * 1.257 + .4, d = i ? .36 : 0; for (const s of [0, 1]) k.tube('lisse', s ? '#e9fbff' : '#7fd3f2', [[-.16, 0], [-.05, .035], [.05, 0], [.16, .035]].map(([u, v]) => [cos(a) * d + u, y + .012, sin(a) * d - v + s * .06]), .012, 6, 4); } k.boule('lisse', '#4fb0e6', .5, .05, y - .44, .05, { n: 12, sy: .92 }); }
  if (type === 'bois') { tourne(allege() ? 6 : 11, (a, i) => { const d = i % 3 === 0 ? .2 : .47, x = sin(a + i) * d, z = cos(a + i) * d; if (hypot(x - .3, z - .34) < .17) return; const H = h(.3, .52); k.cyl('ecorce', '#6b4630', .02, .03, .1, 5, x, y, z); k.cone('feuille', ['#2f7f36', '#3f9440', '#57a83e'][i % 3], .13, H * .75, 6, x, y + .06, z); k.cone('feuille', ['#3b9040', '#4fa548', '#6fbb46'][i % 3], .095, H * .6, 6, x, y + .06 + H * .38, z); }); k.boule('feuille', '#7cba4a', .09, -.02, y + .03, .1, { n: 6 }); }
  if (type === 'ville') {
    k.cyl('metal', '#8d93a3', .46, .5, .07, 20, -.02, y, -.05); k.dome('verre', '#bfeaff', .44, -.02, y + .06, -.05, { n: 18, sy: .98 }); k.tore('metal', J.or, .45, .018, -.02, y + .075, -.05, { rx: PI / 2, n: 20 }); for (const a of [0, PI / 2]) k.tore('metal', '#e6e9f0', .44, .009, -.02, y + .06, -.05, { ry: a, arc: PI, n: 18 });
    for (const [x, z, w, H] of [[0, -.05, .1, .36], [-.15, .02, .1, .24], [.13, -.12, .09, .28], [-.08, -.23, .1, .2], [.1, .12, .1, .17], [-.24, -.14, .07, .16]]) { k.boite('lisse', '#f4efe6', w, H, w, x, y + .06, z); k.boite('lumineux', '#ffd27a', w * 1.04, H * .16, w * .6, x, y + .06 + H * .55, z); k.boite('lisse', '#7e8ea8', w * .7, .03, w * .7, x, y + .06 + H, z); }
    tourne(6, (a, i) => i % 2 && k.boite('lisse', '#9aa0ad', .1, .05, .16, sin(a) * .57, y, cos(a) * .57, a));
  }
  if (j !== undefined) { cube(k, JOUEURS[j], .17, .32, y + .01, .36, .3); }
}
export function tuilesPosees(k) { for (const q of pose()) if (q.mobile === undefined) { const { q: rot, pos } = cadre(q.p), m = new THREE.Matrix4().compose(pos, rot, new V3(1, 1, 1)); k.M.push(k.M.at(-1).clone().multiply(m)); tuile(k, q, .73, q.p.id); k.tire(); } }
/* ---------- socle de bois verni et arc d'oxygène ---------- */
export function pied(k) {
  rev(k, 'bois', J.acajou, [[4.85, -.3], [4.85, .16], [4.7, .26], [4.55, .28]], 56); rev(k, 'bois', J.acajou2, [[4.55, .28], [4.42, .5], [4.1, .62], [3.98, .72]], 56); rev(k, 'bois', J.acajou, [[3.98, .72], [3.98, .9], [3.86, 1.0], [3.6, 1.02], [3.3, 1.3]], 56);
  for (const [r, y, e] of [[4.72, .27, .045], [4.0, .71, .05], [3.62, 1.05, .07]]) k.tore('metal', J.laiton, r, e, 0, y, 0, { rx: PI / 2, n: 64 });
  tourne(24, a => k.boule('metal', J.or, .06, sin(a) * 4.3, .57, cos(a) * 4.3, { n: 6 }));
  tourne(12, a => { k.dans(sin(a) * 3.55, .98, cos(a) * 3.55, a, 1, () => { rev(k, 'bois', J.acajou2, [[.12, 0], [.15, .05], [.07, .1], [.1, .3], [.13, .38], [.1, .42]], 10); k.boule('metal', J.or, .09, 0, .46, 0, { n: 8 }); }); }, .13);
}
const INCL = -27 * PI / 180, RA = 5.5, angleO = i => PI * (.5 + .39 - .78 * i / (GRADES - 1)); // l'arc penche en arrière : ses pastilles regardent le joueur
export function arcOxygene(k) {
  k.pousse(0, YC, 0, 0, 1, INCL); const a0 = -.06, a1 = PI + .06, n = allege() ? 36 : 72;
  const bande = (r0, r1, z0, z1, m, c) => { const P = [], p = (r, a, z) => [cos(a) * r, sin(a) * r, z], q = (a, b, d, e) => P.push(...a, ...b, ...d, ...a, ...d, ...e); for (let i = 0; i < n; i++) { const a = mix(a0, a1, i / n), b = mix(a0, a1, (i + 1) / n); q(p(r0, b, z1), p(r0, a, z1), p(r1, a, z1), p(r1, b, z1)); q(p(r0, a, z0), p(r0, b, z0), p(r1, b, z0), p(r1, a, z0)); q(p(r1, a, z1), p(r1, a, z0), p(r1, b, z0), p(r1, b, z1)); q(p(r0, a, z0), p(r0, a, z1), p(r0, b, z1), p(r0, b, z0)); } k.add(m, geo(P), c); };
  bande(RA - .2, RA + .2, -.09, .07, 'lisse', '#d9a441'); bande(RA - .33, RA - .2, -.05, .03, 'bois', J.acajou); bande(RA + .2, RA + .3, -.05, .03, 'bois', J.acajou);
  for (let i = 0; i < GRADES; i++) { const a = angleO(i), x = cos(a) * RA, y = sin(a) * RA; k.cyl('lisse', i === GRADES - 1 ? '#bff0c0' : J.ivoire, .23, .23, .1, 18, x, y - .05, .1, { rx: PI / 2 }); k.tore('metal', J.or, .23, .022, x, y, .15, { n: 18 }); nombre(k, i === 8 ? J.rouge : '#5a2c1e', i, .25, x, y, .162, { rz: 0 }); }
  k.tire(); for (const s of [-1, 1]) { k.cyl('bois', J.acajou, .2, .3, 4.1, 12, s * 5.48, .1, .16); k.cyl('metal', J.laiton, .36, .24, .16, 12, s * 5.48, 4.16, .16); k.boite('bois', J.acajou, .78, .14, .4, s * 5.48, 4.3, .13); rev(k, 'bois', J.acajou2, [[.62, -.2], [.62, .12], [.45, .22], [.34, .3], [.3, .5]], 16, s * 5.48, 0, .16); k.tore('metal', J.laiton, .32, .035, s * 5.48, .5, .16, { rx: PI / 2, n: 16 }); }
}
/* Matériel au pied : piles de tuiles et cubes de bronze (1), d'argent (5) et d'or (10), du plus petit au plus grand */
const TAS = { bronze: [.15, J.bronze], argent: [.2, J.argent], or: [.26, J.or] };
export function ressources(k, x, z, nom, n, g) { const [s, c] = TAS[nom], r = hasard(g); let i = 0; for (let e = 0; i < n; e++) { const l = max(1, 3 - e); for (let a = 0; a < l && i < n; a++) for (let b = 0; b < max(1, l - (e ? 0 : 0)) && i < n; b++, i++) cube(k, c, s, x + (a - (l - 1) / 2) * s * 1.18 + r(-.02, .02), .02 + e * s, z + (b - (l - 1) / 2) * s * 1.18 + r(-.02, .02), r(-.25, .25), 'metal'); } }
export function piles(k) {
  for (const [x, z, n, t] of [[-3.7, 3.55, 5, 'bois'], [-2.55, 4.35, 3, 'ocean']]) { k.dans(x, .02, z, x, .62, () => { for (let i = 0; i < n; i++) hexa(k, .73, .11, .03 * sin(i * 3), i * .13, .03 * cos(i * 5), t === 'bois' ? '#4f9a3a' : '#1f86cf', '#ecd3a2'); k.pousse(0, n * .13 - .02, 0); tuile(k, { type: t }, .73, 9 + n); k.tire(); }); }
}
/* Tableau d'un joueur : six ressources (monnaie, acier, titane, plantes, énergie, chaleur), chacune avec sa piste de production et ses cubes */
const RES = [['#f3b52a', 'or', 2], ['#a5673a', 'argent', 1], ['#3c3a46', 'bronze', 3], ['#3f9c47', 'argent', 2], ['#8a45b8', 'bronze', 2], ['#e2572b', 'bronze', 4]];
export function tableau(k) {
  k.boite('bois', J.acajou, 3.5, .1, 2.2, 0, -.02, 0); carre(k, 3.3, 2.0, .07, 0, .07, 0, '#ead9b9'); const y = .155;
  RES.forEach(([c, m, n], i) => { const x = (i % 3 - 1) * 1.07, z = (i < 3 ? -.48 : .48); k.boite('lisse', c, 1.0, .03, .88, x, y, z); k.boite('lisse', '#fff4dc', .9, .012, .17, x, y + .03, z - .3); for (let j = 0; j < 5; j++) k.boite('lisse', j === n ? '#6b3a22' : c, .12, .012, .11, x + (j - 2) * .175, y + .038, z - .3);
    k.pousse(x, y + .032, z + .1); const g = c => ({ rx: -PI / 2, y: .006 }), S = { x: -.32, z: .16, sx: .26, sy: .26, sz: .26 };
    if (i === 0) { k.cyl('lisse', '#fff0b8', .13, .13, .02, 14, -.32, 0, .16); k.cyl('lisse', '#d58f16', .08, .08, .03, 12, -.32, 0, .16); } if (i === 1) for (const a of [0, 1, 2]) k.boite('metal', '#e2c6a8', .2, .04, .05, -.32, a * .035, .16 + (a % 2 - .5) * .06, a % 2 * .5); if (i === 2) k.add('lisse', formeG('et5', () => etoile()), '#ffe08a', { ...g(), ...S }); if (i === 3) { k.boule('feuille', '#c6ec8a', .1, -.32, .02, .16, { sy: .3, sx: 1.4, ry: .7, n: 8 }); k.boite('lisse', '#eaffc4', .24, .012, .02, -.32, .035, .16, .7); } if (i === 4) k.add('lisse', formeG('ecl', () => [[.12, .5], [-.28, -.05], [-.04, -.05], [-.14, -.5], [.28, .1], [.03, .1]]), '#ffe94a', { ...g(), ...S }); if (i === 5) for (const a of [0, 1, 2]) k.tube('lisse', '#ffd9a0', [[-.41 + a * .09, .012, .28], [-.38 + a * .09, .012, .2], [-.42 + a * .09, .012, .12], [-.39 + a * .09, .012, .04]], .016, 6, 4);
    ressources(k, .2, .06, m, [7, 6, 8, 5, 4, 6][i], i + 3); k.tire(); });
}
/* ---------- thermomètre : de −30 à +8 degrés, vingt degrés de la piste, de deux en deux ---------- */
export const Y0 = .95, HT = 4.6, yTemp = i => Y0 + HT * i / 19;
export function thermometre(k) {
  rev(k, 'bois', J.acajou, [[.85, -.2], [.85, .12], [.68, .22], [.5, .26], [.42, .5]], 24); k.tore('metal', J.laiton, .7, .035, 0, .22, 0, { rx: PI / 2, n: 24 }); k.boite('bois', J.acajou, 1.12, HT + .75, .16, 0, .5, -.14); k.boite('lisse', J.ivoire, .92, HT + .5, .04, 0, .65, -.045); for (const y of [.5, HT + 1.18]) k.boite('metal', J.laiton, 1.24, .1, .24, 0, y, -.12); k.prisme('bois', J.acajou, 1.2, .34, .2, 0, HT + 1.27, -.12); k.boule('metal', J.or, .13, 0, HT + 1.7, -.12, { n: 10 });
  for (let i = 0; i < 20; i++) { const g = i === 0 || i === 5 || i === 10 || i === 15 || i === 19; k.boite('lisse', i === 15 ? '#2467c9' : '#5a2c1e', g ? .2 : .11, .028, .02, .17 + (g ? .05 : 0), yTemp(i) - .014, -.02); if (g) nombre(k, i < 15 ? '#2467c9' : i === 15 ? '#5a2c1e' : J.rouge, -30 + 2 * i, .19, -.27, yTemp(i), -.02); }
  k.cyl('verre', '#e8f6ff', .1, .1, HT + .3, 12, 0, Y0 - .1, .06); k.boule('lisse', '#d8322e', .2, 0, Y0 - .12, .06, { n: 14 });
}
/* ---------- ce qui bouge ---------- */
const fusee = (k, c) => { rev(k, 'lisse', J.ivoire, [[0, -.42], [.13, -.4], [.19, -.1], [.17, .2], [.09, .44], [0, .56]], 14); rev(k, 'lisse', c, [[.172, .19], [.092, .445], [0, .565]], 14); k.tore('metal', J.or, .185, .02, 0, -.08, 0, { rx: PI / 2, n: 14 }); k.boule('lumineux', '#8fe4ff', .07, 0, .12, .14, { n: 8 }); tourne(3, a => k.plaque('lisse', c, [[.12, -.38], [.36, -.56], [.34, -.3], [.17, -.06]], .035, 0, 0, 0, { ry: a })); k.cyl('metal', '#6b6f7c', .07, .11, .1, 10, 0, -.5, 0); };
const navette = k => { rev(k, 'lisse', J.ivoire, [[0, -.08], [.34, -.05], [.42, .06], [.3, .2], [0, .26]], 18); k.dome('verre', '#bfeaff', .22, 0, .2, 0, { n: 12 }); k.boule('lisse', J.orange, .11, 0, .22, 0, { n: 8 }); k.tore('metal', J.or, .41, .03, 0, .05, 0, { rx: PI / 2, n: 20 }); tourne(4, a => { perche(k, '#8d93a3', [sin(a) * .36, 0, cos(a) * .36], [sin(a) * .55, -.42, cos(a) * .55], .022); k.boule('lumineux', '#ffb14a', .05, sin(a) * .42, .02, cos(a) * .42, { n: 6 }); }, PI / 4); };
export function vie(k, thermo) {
  const parent = new THREE.Group(), base = new THREE.Group(); k.M.at(-1).decompose(base.position, base.quaternion, base.scale); parent.add(base); const monde = new THREE.Group(); monde.position.y = YC; base.add(monde);
  const mob = pose().filter(q => q.mobile !== undefined).sort((a, b) => a.mobile - b.mobile).map((q, i) => { const { q: rot, pos } = cadre(q.p), g = new THREE.Group(), kt = new Kit(60 + i).fondre({ ecorce: 'lisse', feuille: 'lisse' }), n = new THREE.Group(), kn = new Kit(80 + i).fondre({ metal: 'lisse', lumineux: 'lisse' }); tuile(kt, q, .73, q.p.id); g.add(kt.groupe()); navette(kn); n.add(kn.groupe()); g.quaternion.copy(rot); n.quaternion.copy(rot); for (const o of [g, n]) { o.userData.vif = true; monde.add(o); } return { g, n, pos, haut: q.p.c }; });
  const vaisseaux = [[J.rouge, 6.35, .2, 0], [J.bleu, 6.75, -.24, 2.2], [J.vert, 6.55, .42, 4.3]].map(([c, r, i, p], j) => { const kf = new Kit(90 + j).fondre({ metal: 'lisse', lumineux: 'lisse' }), g = new THREE.Group(); fusee(kf, c); g.add(kf.groupe()); g.userData.vif = true; monde.add(g); return { g, r, i, p }; });
  const km = new Kit(70); km.boite('lisse', '#ffffff', .3, .3, .3, 0, -.15, 0); km.boite('lisse', J.or, .32, .06, .32, 0, -.03, 0); const oxy = km.groupe(), arc = new THREE.Group(); arc.rotation.x = INCL; arc.add(oxy); monde.add(arc); oxy.userData.vif = true;
  const kl = new Kit(71); kl.cyl('lisse', '#d8322e', .062, .062, 1, 10, 0, 0, 0); const liq = kl.groupe(), T = new THREE.Group(); T.position.set(thermo[0], thermo[2], thermo[1]); liq.position.set(0, Y0 - .1, .06); liq.userData.vif = true; T.add(liq); parent.add(T);
  const D = 48, P = new V3(), rampe = (t, a, b) => lisse(a, b, t), maj = t => { // chaque tuile descend, reste, puis repart : la partie recommence
    const u = t % D; let ox = 0; mob.forEach((m, i) => { const t0 = 2 + i * 9, bas = rampe(u, t0, t0 + 6), part = rampe(u, t0 + 7, t0 + 11), revient = rampe(u, 32 + i * 3, 36 + i * 3), monte = rampe(u, 37 + i * 3, 43 + i * 3), hT = 5.2 * (1 - bas) + 5.2 * monte, hN = max(hT, 5.2 * min(part, 1 - revient)); m.g.position.copy(m.pos).addScaledVector(m.haut, hT); m.g.scale.setScalar(max(.001, 1 - lisse(3.6, 5, hT))); m.n.position.copy(m.pos).addScaledVector(m.haut, hN + .62); m.n.scale.setScalar(max(.001, 1 - lisse(3.8, 5.1, hN))); m.n.position.x += .03 * sin(t * 1.7 + i); if (!i) ox = lisse(.3, 0, hT); });
    const a = angleO(10 + ox); oxy.position.set(cos(a) * (RA + .02), sin(a) * (RA + .02) + .0, .3); liq.scale.y = yTemp(9 + .35 * sin(t * .13) + ox) - Y0 + .1;
    vaisseaux.forEach(v => { const b = v.p + t * .11; P.set(cos(b) * v.r, 0, sin(b) * v.r); v.g.position.set(P.x, P.x * v.i + 1.3 + .1 * sin(t * .9 + v.p), P.z); v.g.rotation.set(0, 0, 0); v.g.rotation.order = 'YXZ'; v.g.rotation.y = -b; v.g.rotation.x = PI / 2 - .1; v.g.rotation.z = 0; }); };
  maj(0); return { groupe: parent, maj };
}
