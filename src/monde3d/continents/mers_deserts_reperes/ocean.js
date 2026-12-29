/* LE PHARE DE L'ÎLE : L'OCÉAN EN COUPE. Un bloc d'eau posé sur l'île. Le fond descend de la gauche vers la droite et du fond vers l'avant :
   îlot, récif du plateau continental, talus, plaine abyssale, fosse. Repère local : x -5..5, z -2,25..2,25, y 0 (dessous) .. 7,4 (surface).
   Échelle des profondeurs (non proportionnelle, comme dans les manuels) : 0, 200, 1 000, 4 000, 6 000 et 11 000 m. */
import { THREE, Kit, T, geo, hasard, coul, borne, lisse, mix, fbm, allege, rev, TAU, PI, sin, cos, abs, min, max, barre } from './communs.js';
import { nombre } from '../jeux_de_societe/communs.js';
import { corail, etoile } from '../animaux/betes.js';
import { bleu, matFond, maillageEau, eteindre } from './eau.js';
import { respire } from '../../socle/respire.js';
export const A = 5, B = 2.25, H = 7.4, N = 4.5;
export const NIVEAUX = [[0, 7.4], [200, 5.0], [1000, 3.5], [4000, 1.75], [6000, 1.05], [11000, .2]];
export const prof = y => borne(1 - y / H);
const se = (v, e) => Math.sign(v) * abs(v) ** e, bord = (t, r = 1) => [se(cos(t), 2 / N) * A * r, se(sin(t), 2 / N) * B * r];
const T0 = -.16, T1 = PI + .16; // la face d'eau : devant et les deux côtés ; le reste est le fond lumineux
export const pente = (x, z) => x + 1.3 * z + .5 * (fbm(x * .7 + 3, z * .7 + 9, 3) - .5);
export function fond(x, z) { const s = pente(x, z); return 1.65 + .16 * (fbm(x * 1.3, z * 1.3 + 4, 3) - .5) - 1.5 * lisse(3.35, 4.05, s) + 1.15 * lisse(5.3, 6.5, s) + 2.05 * (1 - lisse(.1, 1.35, s)) + 2.15 * (1 - lisse(-2.9, -1.75, s)) + 2.1 * (1 - lisse(-5.4, -4.35, s)); }
/* --- Le relief du fond et sa tranche --- */
export function relief(k) {
  const nr = allege() ? 14 : 26, nt = allege() ? 70 : 132, P = [], C = [], c = new THREE.Color(), pt = (i, j) => { const [x, z] = bord(j / nt * TAU, (i / nr) ** .8); return [x, fond(x, z), z]; }, teint = ([x, y, z]) => { const s = pente(x, z), e = .12, p = Math.hypot(fond(x + e, z) - y, fond(x, z + e) - y) / e, n = fbm(x * 2.1, z * 2.1, 3); c.set(s < -2.4 ? '#f6dfb2' : s < 1 ? '#d8b894' : s < 3.4 ? '#c8b8b0' : '#a49cb0'); return c.lerp(coul(s < .5 ? '#bd8262' : '#7d6f86'), lisse(.7, 1.5, p) * .95).multiplyScalar(.82 + .4 * n).clone(); };
  const v = []; for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) { const p = pt(i, j); v.push([p, teint(p)]); }
  const I = []; for (let i = 0; i < nr; i++) for (let j = 0; j < nt; j++) { const a = i * (nt + 1) + j, b = a + nt + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v.flatMap(q => q[0]), 3)); g.setIndex(I); g.computeVertexNormals(); k.peindre('roche', g, (() => { let i = 0; return () => v[I[i++]][1]; })());
}
export async function tranche(k) { // à l'air libre : ses couleurs ne s'assombrissent pas avec la profondeur
  /* la tranche : sédiments clairs dessus, roches en couches côté continent, basalte sombre côté océan */
  await respire(); const nl = allege() ? 9 : 22, nt = allege() ? 70 : 132, j0 = Math.floor((T0 - .2) / TAU * nt), na = Math.ceil((T1 + .2) / TAU * nt) - j0, CO = ['#f0bd88', '#dd9a6c', '#f7d6a4', '#c27f60', '#e8ae80'].map(coul), BA = ['#8d7c96', '#74657f', '#a08fa6'].map(coul), ar = new THREE.Color(), Q = [], K = [];
  const tr = (i, j) => { const t = (j0 + j) / nt * TAU; if (!i) { const [x, z] = bord(t), y = fond(x, z); return [x, y, z, y]; } /* mêmes points que le fond : aucun jour entre les deux */ const [x, z] = bord(t, 1.003), y0 = fond(x, z), y = mix(y0 + .012, -.25, (i - 1) / (nl - 1)); return [x, y, z, y0]; }, ton = ([x, y, z, y0]) => { const d = y0 - y, s = pente(x, z), w = y + .16 * sin(x * .9 + 1) + .1 * s + .1 * fbm(x * 1.4, y * 2, 2), i = ((Math.floor(w / .34) % 5) + 5) % 5; if (d < .13) return ar.set('#f0dcb2').clone(); return ar.copy(CO[i]).lerp(BA[i % 3], lisse(-1.2, 1.4, s - .35 * (y0 - y))).clone(); };
  await respire(); for (let i = 0; i < nl; i++) for (let j = 0; j < na; j++) { const a = tr(i, j), b = tr(i, j + 1), d = tr(i + 1, j), e = tr(i + 1, j + 1); for (const q of [a, b, d, b, e, d]) { Q.push(q[0], q[1], q[2]); K.push(ton(q)); } } const G = geo(Q), No = G.attributes.normal; await respire(); if (No.getZ(((nl >> 1) * na + (na >> 1)) * 6) < 0) { for (let i = 0; i < Q.length; i += 9) { for (let e = 0; e < 3; e++) [Q[i + 3 + e], Q[i + 6 + e]] = [Q[i + 6 + e], Q[i + 3 + e]];[K[i / 3 + 1], K[i / 3 + 2]] = [K[i / 3 + 2], K[i / 3 + 1]]; } }
  let q = 0; k.peindre('roche', geo(Q), () => K[q++]);
}
/* --- Le fond lumineux : derrière et sur les côtés arrière --- */
export function lumiere() {
  const na = allege() ? 40 : 80, nl = allege() ? 14 : 30, P = [], C = [], I = [], c = new THREE.Color(); for (let i = 0; i <= nl; i++) for (let j = 0; j <= na; j++) { const [x, z] = bord(mix(T1 - .04, TAU + T0 + .04, j / na), .995), y = mix(H - .05, -.1, i / nl); P.push(x, y, z); bleu(prof(y), c); C.push(c.r, c.g, c.b); if (i < nl && j < na) { const a = i * (na + 1) + j, b = a + na + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const o = new THREE.Mesh(g, matFond()); o.name = 'fond-ocean'; o.castShadow = true; return o;
}
/* --- La surface et la face coupée : un seul maillage, dessiné du fond vers l'avant --- */
export function peau() {
  const P = [], Q = [], I = [], nr = allege() ? 12 : 22, nt = allege() ? 60 : 120, h = .06; for (let i = 0; i <= nr; i++) for (let j = 0; j <= nt; j++) { const [x, z] = bord(j / nt * TAU, i / nr); P.push(x, H, z); const d = H - fond(x, z); Q.push(d > 0 ? d * .75 : d, 0, .5, h); if (i < nr && j < nt) { const a = i * (nt + 1) + j, b = a + nt + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } }
  const na = allege() ? 60 : 110, L = [0, .018, .04, .08, .14, .22, .32, .43, .56, .7, .85, 1], d = P.length / 3; for (let i = 0; i < L.length; i++) for (let j = 0; j <= na; j++) { const [x, z] = bord(mix(T0, T1, j / na), 1.0), b = min(H, fond(x, z)), y = mix(H, b, L[i]); P.push(x, y, z); Q.push(prof(y), 1, 1, h * max(0, 1 - (H - y) / .7)); if (i < L.length - 1 && j < na) { const a = d + i * (na + 1) + j, e = a + na + 1; I.push(a, a + 1, e, a + 1, e + 1, e); } }
  return maillageEau(P, Q, I, 3);
}
/* --- Le récif sur le plateau, éponges et gorgones du talus, cheminée noire et vers géants de la plaine --- */
const TEINTES = ['#ff5a4a', '#ff9436', '#ffc83a', '#f0549a', '#a860e8', '#36c8a4', '#ff7a6a'];
export async function recif(k) {
  const r = hasard(12), L = []; await respire(); for (let i = 0; i < 700 && L.length < (allege() ? 18 : 34); i++) { await respire(); const x = r(-4.8, .2), z = r(-2.05, 1.6), s = pente(x, z); if (s < -4.35 || s > -2.75 || abs(z) > 1.95 || abs(x / A) ** N + abs(z / B) ** N > .62 || L.some(q => Math.hypot(q[0] - x, q[1] - z) < .34)) continue; L.push([x, z]); }
  await respire(); L.forEach(([x, z], i) => { const t = ['corne', 'cerveau', 'table', 'gorgone', 'tubes', 'corne', 'anemone', 'cerveau'][i % 8]; k.dans(x, fond(x, z) - .03, z, r(0, 6), 1, () => corail(k, t, TEINTES[(i * 3 + (i / 7 | 0)) % 7], r(.42, .62) * (t === 'cerveau' ? 1.05 : 1), i % 5)); });
  await respire(); for (let i = 0; i < 4; i++) { await respire(); const [x, z] = L[i * 7 % L.length], X = x + r(-.2, .2), Z = z + r(-.2, .2); k.dans(X, fond(X, Z) + .02, Z, i, 1, () => etoile(k, TEINTES[i], .13)); }
  await respire(); for (const [x, z, t, c, s] of [[-1.3, .5, 'gorgone', '#e8803a', .7], [-.2, -.55, 'gorgone', '#d85a8a', .62], [.5, -1.6, 'tubes', '#d8b04a', .6], [-2.4, 1.5, 'gorgone', '#c84a5a', .6]]) k.dans(x, fond(x, z) - .03, z, .3, 1, () => corail(k, t, c, s, 2)); // coraux d'eau froide et éponges du talus : ils vivent sans lumière
}
export async function cheminees(k) { // fumeurs noirs, vers géants à panache rouge, crabes blancs
  await respire(); const r = hasard(7), ici = (x, z, f) => k.dans(x, fond(x, z) - .05, z, r(0, 6), 1, f); await respire(); for (const [x, z, h, w] of [[.55, .95, .95, .2], [.95, .7, .7, .16], [.25, .6, .55, .15]]) ici(x, z, () => { k.tour('roche', '#6d5a55', [[w * 1.5, 0], [w * 1.05, h * .2], [w * .8, h * .5], [w * .62, h * .8], [w * .7, h * .92], [w * .42, h]], 11); for (let i = 0; i < 6; i++) k.roc('roche', i % 2 ? '#8a6a50' : '#5a4a4c', w * r(.3, .5), cos(i * 1.7) * w * 1.1, r(0, h * .6), sin(i * 1.7) * w * 1.1, i); k.cyl('lumineux', '#ff7a2a', w * .3, w * .34, .02, 8, 0, h - .015, 0); });
  await respire(); for (let i = 0; i < 20; i++) { await respire(); const a = i * 2.4, d = .12 + .07 * Math.sqrt(i), x = 1.35 + cos(a) * d * 1.3, z = 1.0 + sin(a) * d, h = r(.18, .4); if (fond(x, z) < 1.45 || fond(x, z) > 2.1) continue; k.cyl('lisse', '#f6efe2', .02, .024, h, 6, x, fond(x, z) - .02, z, { rz: r(-.15, .15) }); k.boule('lisse', '#ff3a34', .036, x, fond(x, z) + h, z, { n: 6, sy: 1.5 }); }
  await respire(); for (let i = 0; i < 12; i++) { await respire(); const x = r(-.4, 3.6), z = r(-1.9, 1.9), s = pente(x, z); if (s < 1.5 || s > 3.3) continue; k.boule('lisse', ['#d8a0a8', '#c8b4d8'][i % 2], .07, x, fond(x, z) + .03, z, { n: 7, sx: 1.8, sy: .7, ry: i }); } // concombres de mer
}
/* --- La règle des profondeurs, sur l'angle avant droit --- */
export function regle(k) {
  const [x, z] = [4.72, 2.08]; k.boite('metal', T.laiton, .09, H + .55, .09, x, -.2, z); for (const [m, y] of NIVEAUX) k.boite('lisse', '#17305e', .2 + .165 * String(m).length, .33, .05, x + .27 + .0825 * String(m).length, y - .165, z); k.boule('metal', T.laiton, .1, x, H + .42, z);
  for (const [m, y] of NIVEAUX) { barre(k, 'metal', T.laiton, [x - .34, y, z + .02], [x + .16, y, z + .02], .045); nombre(k, '#fff3d0', String(m), .24, x + .28 + .08 * String(m).length, y, z + .035, { gras: .19 }); }
  for (let y = .4; y < H; y += .2) if (!NIVEAUX.some(q => abs(q[1] - y) < .1)) barre(k, 'metal', T.laitonF, [x - .14, y, z + .02], [x, y, z + .02], .025);
}
/* --- Le socle : margelle de pierre et rochers au pied --- */
export function socle(k) {
  const r = hasard(4), L = Array.from({ length: 400 }, (_, j) => bord(mix(-.6, PI + .1, j / 399), 1.045)); let c = 0; const S = L.map((p, i) => (c += i ? Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]) : 0)), n = Math.round(c / .36); for (let j = 0, i = 0; j < n; j++) { while (S[i + 1] < c * (j + .5) / n) i++; const [x, z] = L[i], [X, Z] = L[i + 1]; k.boite('pierre', j % 3 ? T.pierre : T.pierre2, .345, .2 + r(0, .05), .34, x, -.08, z + (z > 0 ? .1 : 0), Math.atan2(-(Z - z), X - x)); }
}
export { eteindre, bord };
