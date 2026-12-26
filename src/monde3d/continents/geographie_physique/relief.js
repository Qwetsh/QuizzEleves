/* RELIEF du continent « Géographie physique » : une seule fonction d'altitude, partagée par le terrain du socle,
   par les mailles fines (massif, volcan, désert) et par tout ce qui se pose dessus. */
import { borne, mix, lisse, fbm, bruit, hach } from '../../socle/index.js';
export const GRAINE = 11, RX = 22, RZ = 14;
/* Même contour que le socle : sert à faire finir les cours d'eau pile au bord du vide */
const g = GRAINE * 13.7, contour = (x, z) => { const a = Math.atan2(z / RZ, x / RX), c = Math.cos(a), s = Math.sin(a); return 1 + .2 * (fbm(c * 1.7 + g, s * 1.7 + g, 3) - .5) + .07 * (bruit(c * 7 + g, s * 7) - .5) - .05 * Math.abs(c) ** 6; };
export const rayon = (x, z) => Math.hypot(x / RX, z / RZ) / contour(x, z);
export const auBord = (x, z, k = .985) => { const q = k / rayon(x, z); return [x * q, z * q]; };
/* distance à une ligne brisée et avancement 0..1 (version sans allocation superflue) */
export function dist(p, x, z) { let m = 1e9, k = 0; const n = p.length - 1; for (let i = 0; i < n; i++) { const a = p[i], dx = p[i + 1][0] - a[0], dz = p[i + 1][1] - a[1], t = borne(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)), u = x - a[0] - dx * t, v = z - a[1] - dz * t, d = u * u + v * v; if (d < m) { m = d; k = (i + t) / n; } } return [Math.sqrt(m), k]; }
const arete = v => 1 - Math.abs(2 * v - 1);
/* --- massif alpin : des crêtes [x, z, altitude], d'où descendent des faces cannelées --- */
const CRETES = [
  [[-3.2, -10.2, 10.9], [-4.6, -10.9, 8.7], [-6.2, -11.0, 7.5], [-7.9, -10.4, 8.7], [-9.7, -10.7, 6.3], [-11.6, -9.9, 6.7], [-13.4, -9.2, 4.2], [-15, -8.6, 2]],
  [[-3.2, -10.2, 10.9], [-1.9, -10.7, 8.1], [-.5, -10.8, 6.9], [1, -10.1, 8.3], [2.6, -10.4, 5.6], [4.1, -9.9, 5.4], [5.6, -9.4, 2.2]],
  [[-3.2, -10.2, 10.9], [-2.9, -8.9, 7.7], [-2.5, -7.6, 5.7], [-1.9, -6.5, 2.9], [-1.5, -5.6, .4]],
  [[-7.9, -10.4, 8.7], [-8.3, -9, 6.3], [-8.6, -7.8, 4.7], [-9.1, -6.6, 2.4], [-9.5, -5.6, .3]],
  [[1, -10.1, 8.3], [1.4, -8.7, 5.8], [1.3, -7.6, 4.1], [2.1, -6.6, 1.9], [2.4, -5.7, .3]],
  [[-11.6, -9.9, 6.7], [-11.9, -8.5, 4.2], [-12.6, -7.2, 2.6], [-12.9, -5.9, .4]],
  [[-3.2, -10.2, 10.9], [-3.4, -12, 6], [-3.6, -13.4, 3]],
].map((c, n) => { let l = 0; return c.map((p, i) => { if (i) l += Math.hypot(p[0] - c[i - 1][0], p[1] - c[i - 1][1]); return [...p, l, n * 13.7]; }); });
/* Blocs inclinés : donnent des cassures franches à la roche */
function blocs(x, z) { const i = Math.floor(x), j = Math.floor(z); let a = 9, r = 0; for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const X = i + u, Z = j + v, px = X + hach(X, Z, 1), pz = Z + hach(X, Z, 2), d = Math.hypot(px - x, pz - z); if (d < a) { a = d; r = (hach(X, Z, 3) - .5) + (x - px) * (hach(X, Z, 4) - .5) * 1.6 + (z - pz) * (hach(X, Z, 5) - .5) * 1.6; } } return r; }
function massif(x, z) {
  if (z > -3.4 || x < -17 || x > 8) return 0;
  const X = x + .55 * (fbm(x * .9 + 3, z * .9, 3) - .5), Z = z + .55 * (fbm(x * .9 + 40, z * .9 + 9, 3) - .5); let h = -9;
  for (const c of CRETES) for (let i = 0; i + 1 < c.length; i++) {
    const a = c[i], b = c[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], q = dx * dx + dz * dz, t = borne(((X - a[0]) * dx + (Z - a[1]) * dz) / q), d = Math.sqrt((X - a[0] - dx * t) ** 2 + (Z - a[1] - dz * t) ** 2), s = mix(a[3], b[3], t) + a[4];
    const y = mix(a[2], b[2], t); if (y - 1.3 * d < h) continue;
    const cann = arete(bruit(s * 1.5, d * .3)) * .65 + arete(bruit(s * 3.4 + 7, d * .5)) * .35, v = y + .42 * (bruit(s * 2.3, 5) - .5) * Math.min(1, y * .3) - (2.6 * d - .15 * d * d) * (1.12 - .42 * cann * lisse(.1, .9, d));
    if (v > h) h = v;
  }
  h -= 4.5 * lisse(-6.9, -4.4, z + 1.1 * (bruit(x * .8, 3) - .5)) * (.35 + .65 * lisse(.4, 3, h)) + 5 * lisse(4.2, 7.4, x) + 3 * lisse(-14, -17, x);
  const f = lisse(.5, 2.6, h); h += f * (.75 * blocs(x * .95 + 5, z * .95) + .42 * blocs(x * 2.1, z * 2.1 + 8)) * .62; h += .19 * f * Math.sin(h * 4.4 + 5 * fbm(x * .5 + 30, z * .5, 2)); // vires : replats où la neige et les sapins s'accrochent
  return h;
}
/* --- torrent : paliers et chutes, repérés par z --- */
export const CHUTES = [[-7.55, 4.7, 3.15], [-6.62, 3.15, 1.62], [-5.72, 1.62, .1]];
export const TORRENT = [[-5.75, -8.05], [-5.7, -7.5], [-5.35, -6.9], [-5.5, -6.3], [-5.95, -5.6], [-6.3, -4.6], [-6.7, -3.4], [-7.2, -2], [-7.7, -.5], [-8.5, 1], [-9.3, 2.4], [-9.8, 3.6]];
export const altTorrent = z => { let y = 4.7; for (const [zc, h, b] of CHUTES) y -= (h - b) * lisse(zc - .1, zc + .16, z); return y - .22 * lisse(-4.5, 2.5, z); };
export const axeTorrent = z => { for (let i = 0; i + 1 < TORRENT.length; i++) if (z <= TORRENT[i + 1][1]) return mix(TORRENT[i][0], TORRENT[i + 1][0], borne((z - TORRENT[i][1]) / (TORRENT[i + 1][1] - TORRENT[i][1]))); return TORRENT.at(-1)[0]; };
/* --- glaciers : langue principale et petit glacier suspendu --- */
const GLACIERS = [{ pts: [[-4.9, -10.1, 7.9], [-5.3, -9.3, 6.95], [-5.75, -8.6, 5.95], [-5.75, -8.05, 5.3]], l: [1.35, .82] }, { pts: [[-.4, -10.2, 6.9], [-.6, -9.2, 5.9], [-.4, -8.4, 4.9]], l: [1.05, .6] }];
export function glace(x, z) { let r = [0, 0, 0]; for (const q of GLACIERS) { const [d, k] = dist(q.pts, x, z), l = mix(q.l[0], q.l[1], k) * (1 + .3 * (bruit(x * 1.7, z * 1.7) - .5)), p = 1 - lisse(.55 * l, l, d); if (p > r[0]) { const n = q.pts.length - 1, i = Math.min(n - 1, k * n | 0); r = [p, mix(q.pts[i][2], q.pts[i + 1][2], k * n - i) - .22 * (d / l) ** 2, k, d / l]; } } return r; }
/* --- volcan --- */
export const VOLCAN = { x: 11.6, z: -7.6, r: 1.25, h: 5.3 };
export const COULEE = [[11.35, -6.7], [10.8, -5.9], [10.6, -5.1], [9.8, -4.5], [9.2, -4.0]];
export const COULEE2 = [[12.5, -7.05], [13.5, -6.3], [14.1, -5.4], [14.2, -4.9]];
export function lave(x, z) { let m = 0, k = 0; for (const [c, l0, l1] of [[COULEE, .28, .62], [COULEE2, .2, .34]]) { const [d, q] = dist(c, x, z), l = mix(l0, l1, q) * (1 + .5 * (bruit(x * 2.3, z * 2.3) - .5)), p = 1 - lisse(.45 * l, l, d); if (p > m) { m = p; k = q; } } return [m, k]; }
function volcan(x, z) {
  const dx = x - VOLCAN.x, dz = z - VOLCAN.z, d = Math.hypot(dx, dz); if (d > 7) return 0; const a = Math.atan2(dz, dx), r = VOLCAN.r * (1 + .16 * (bruit(Math.cos(a) * 2 + 4, Math.sin(a) * 2) - .5)), q = Math.max(0, d - r);
  const rav = arete(bruit(a * 3.6 + 20, d * .25)) * .6 + arete(bruit(a * 8, d * .5 + 3)) * .4, bord = VOLCAN.h + .5 * (bruit(Math.cos(a) * 1.8 + 9, Math.sin(a) * 1.8) - .5) - .55 * lisse(.5, 1, Math.cos(a - 1.85));
  let h = bord * Math.exp(-q * .43 - q * q * .035) * (1 - .34 * rav * lisse(.1, 1.4, q) * (1 - lisse(3.4, 5.6, d))) - .25;
  if (d < r + .12) h = mix(bord - 1.15, h, lisse(r * .62, r + .08, d)); const [m] = lave(x, z); if (h > .4) h += .3 * lisse(.4, 1.4, h) * lisse(r, r + .8, d) * (blocs(x * 1.3, z * 1.3) * 1.0 + .5 * (fbm(x * 2, z * 2, 2) - .5)) * (1 - m); return Math.max(0, h) + .14 * m;
}
/* --- falaises de l'ouest --- */
function falaise(x, z) { const n = .3 * (fbm(x * .5 + 9, z * .5, 3) - .5) * 2, a = Math.hypot((x + 18) / 3.7, (z + 5.2) / 3.5) + n, b = Math.hypot((x + 17) / 2.2, (z + 6.6) / 1.9) + n; return 1.55 * (1 - lisse(.86, 1.0, a)) + 1.25 * (1 - lisse(.84, 1.02, b)); }
/* --- lac, delta et oasis : profondeur signée (> 0 dans l'eau), rives irrégulières --- */
export const NIVEAU = -.13, DELTA = [[[-11.6, 6.4], [-13.1, 7.8], [-13.4, 9.3], auBord(-15, 10.8, 1)], [[-10, 6.6], [-9.7, 8.6], [-10.7, 10.4], auBord(-10.1, 12.5, 1)], [[-8.4, 6.4], [-7.2, 8.3], [-7.4, 10], auBord(-5.9, 13, 1)]];
const LD = [[.35, .62], [.5, 1.0], [.32, .6]];
export function eauBasse(x, z) {
  if (x > -3.5 || x < -17.5 || z < 1.5) return -9; let s = 2.3 * (1 - Math.sqrt(((x + 10.4) / 4.5) ** 2 + ((z - 5.1) / 2.15) ** 2) - .5 * (fbm(x * .55 + 3, z * .55, 3) - .5));
  if (z > 5) DELTA.forEach((p, i) => { const [d, k] = dist(p, x, z); s = Math.max(s, mix(...LD[i], k) * (1 + .5 * (bruit(x * 1.1 + 4, z * 1.1) - .5)) - d); }); return s;
}
export const OASIS = { x: 14.6, z: 7.5, rx: 1.75, rz: .95 };
export const eauOasis = (x, z) => Math.abs(x - OASIS.x) > 4 || Math.abs(z - OASIS.z) > 3 ? -9 : .9 * (1 - Math.sqrt(((x - OASIS.x) / OASIS.rx) ** 2 + ((z - OASIS.z) / OASIS.rz) ** 2) - .55 * (fbm(x * .8, z * .8 + 7, 2) - .5));
const berge = (h, s, y, fond) => s < -1.1 ? h : mix(h, y - .1 + (s > 0 ? -fond * lisse(0, 1, s) - .04 : .2 * lisse(0, -.45, s)), lisse(-1.3, -.42, s));
/* --- désert, canyon, savane --- */
export const CANYON = [[7.2, 5.4], [6.6, 6.7], [7.5, 8.2], [7.3, 9.6], [6.7, 11], auBord(6.9, 13, 1)];
export const desert = (x, z) => 1 - lisse(.82, 1.12, Math.hypot((x - 14.6) / 8.2, (z - 6.6) / 6.6) + .22 * (fbm(x * .4, z * .4, 3) - .5));
export const savane = (x, z) => (1 - lisse(.75, 1.1, Math.hypot((x - 3.2) / 3.1, (z - 8.4) / 4.4) + .25 * (fbm(x * .6, z * .6, 3) - .5)));
function dunes(x, z) { const w = 1.5 * (fbm(x * .28 + 2, z * .28, 2) - .5), u = x * .36 + z * .2 + w * 1.2, f = u - Math.floor(u), p = f < .68 ? lisse(0, .72, f) * 1.02 : 1 - ((f - .68) / .32) ** .8; return p * (.45 + 1.1 * fbm(x * .2 + 7, z * .3, 2)); }
function aride(x, z) {
  const D = desert(x, z), [d] = dist(CANYON, x, z), n = .5 * (fbm(x * 1.1, z * 1.1, 3) - .5), e = d + n; let h = 0;
  h += D * dunes(x, z) * .95 * lisse(.35, 1.6, -eauOasis(x, z)) * lisse(.03, .16, 1 - rayon(x, z)) * lisse(2.6, 4.4, d);
  const pl = z > 4 ? (1.75 + .35 * bruit(x * .5, z * .4)) * (.62 * (1 - lisse(2.2, 2.65, e)) + .38 * (1 - lisse(2.9, 3.5, e))) : 0; h = Math.max(h, pl);
  if (d < 3) { const w = .62 + .25 * bruit(z * .9, 3), t = borne((e - w) / .85) * 4, s = Math.min(1, (Math.floor(t) + lisse(.12, .98, t - Math.floor(t))) / 4); h = mix(-1.25 + .5 * lisse(.2, .75, e), h, s); }
  return h;
}
/* --- zones couvertes par une maille fine : le terrain du socle y est abaissé pour ne pas percer --- */
export const ZONES = { massif: [-24, 8.2, -16, -2.9, .106], volcan: [6.4, 17.8, -15, -2.6, .11], aride: [.2, 24, 2.4, 16, .1] };
export function masque(zone, x, z) { const [a, b, c, d] = ZONES[zone]; if (x < a || x > b || z < c || z > d) return 0; const n = .9 * bruit(x * .8 + 5, z * .8) + .35 * bruit(x * 2.4, z * 2.4), u = zone === 'massif' ? Math.min(b - x, d - z) : zone === 'volcan' ? Math.min(x - a, b - x, d - z) : Math.min(x - a, z - c); return lisse(.05, 1.7, u - n * lisse(0, 1.4, u)); }
let creuse = true; export const creuser = v => { creuse = v; mx = NaN; }; // vrai pendant la construction du terrain du socle seulement
let mx, mz, mh; // le socle redemande souvent le même point
export const GROTTE = { x: 1.9, z: -4.75 };
export function relief(x, z) {
  if (x === mx && z === mz) return mh;
  let h = 1.1 * (fbm(x * .16 + 50, z * .16, 3) - .47) + Math.max(massif(x, z), 0); if (x < -11) h = Math.max(h, falaise(x, z));
  if (z < -5 && z > -9 && Math.abs(x + 5.6) < 3) { const l = Math.abs(x - axeTorrent(z)); h = Math.max(h, altTorrent(z) + .22 + .35 * lisse(.5, 1.6, l) - 2.6 * Math.max(0, l - 1.5)); } // plancher de la vallée, en gradins
  if (z < -7) { const [p, y] = glace(x, z); if (p) h = mix(h, y + .12 * blocs(x * 2.6, z * 2.6), p); }
  { const a = Math.abs(x - GROTTE.x), w = (1 - lisse(.78, 1.15, a)) * lisse(-6.4, -6.1, z) * (1 - lisse(-4, -3, z)); if (w > 0) h = mix(h, 0, w); } // couloir de la grotte
  if (x > 4 && z < 0) h = Math.max(h, volcan(x, z)); if (x > -1 && z > 1) h += aride(x, z);
  h = berge(h, eauBasse(x, z), NIVEAU, .9); h = berge(h, eauOasis(x, z), .06, .4);
  if (z > 2 && (x < -3 || x > 4)) h += .55 * lisse(.9, 1, rayon(x, z)) ** 2 * (x > 0 ? 1 : lisse(-1.5, -.5, eauBasse(x, z))); // le socle courbe le bord vers le bas : on l'annule là où l'eau s'en va
  if (creuse) h -= .55 * lisse(.35, .8, Math.max(masque('massif', x, z), masque('volcan', x, z), masque('aride', x, z)));
  mx = x; mz = z; return mh = h;
}
