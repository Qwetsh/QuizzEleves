/* Petits outils communs : hasard à graine, bruit, courbes. */
import * as THREE from 'three';
export { THREE };
/* MODE ALLÉGÉ, choisi avant l'ouverture (src/page/depart.js). « monde » n'est vrai que pendant la fabrication du plateau : les menus gardent leurs formes fines.
   seg(n) : nombre de côtés d'une forme ronde, réduit en mode allégé. Rien ne change en mode beau. */
export const MODE = { leger: false, monde: false }, allege = () => MODE.leger && MODE.monde, seg = (n, k = .55) => allege() && n > 8 ? Math.max(7, Math.round(n * k)) : n;
export const U = { t: { value: 0 } };                       // temps partagé par tous les shaders
export const borne = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const mix = (a, b, k) => a + (b - a) * k;
export const lisse = (a, b, v) => { v = borne((v - a) / (b - a)); return v * v * (3 - 2 * v); };
export function hasard(graine = 1) {                        // const r = hasard(7); r() 0..1 ; r(a,b) ; r.de(liste)
  let s = (graine * 2654435761) >>> 0 || 1;
  const f = (a = 0, b = 1) => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, s | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return a + ((t ^ t >>> 14) >>> 0) / 4294967296 * (b - a); };
  f.de = l => l[f() * l.length | 0]; return f;
}
export const hach = (x, y = 0, z = 0) => { const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return s - Math.floor(s); };
/* Le relief redemande sans cesse les mêmes points de grille : on retient leur valeur, le résultat est exactement le même. */
const GRILLE = new Float64Array(1 << 20).fill(-1), coin = (i, j) => { if (i < -512 || i > 511 || j < -512 || j > 511) return hach(i, j); const k = (i + 512) * 1024 + j + 512, v = GRILLE[k]; return v >= 0 ? v : GRILLE[k] = hach(i, j); };
export function bruit(x, y) { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mix(mix(coin(i, j), coin(i + 1, j), u), mix(coin(i, j + 1), coin(i + 1, j + 1), u), v); }
export const fbm = (x, y, n = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < n; i++) { s += a * bruit(x + i * 17.3, y + i * 9.1); t += a; a *= .5; x *= 2.03; y *= 2.03; } return s / t; };
export function cellule(x, y) {                             // distance au point le plus proche et au second (Voronoï)
  const i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, id = 0;
  for (let u = -1; u < 2; u++) for (let v = -1; v < 2; v++) { const px = i + u + hach(i + u, j + v, 1), py = j + v + hach(i + u, j + v, 2), d = Math.hypot(px - x, py - y); if (d < a) { b = a; a = d; id = hach(i + u, j + v, 3); } else if (d < b) b = d; } return [a, b, id];
}
/* Garde les quatre derniers résultats d'un calcul en (x, z) : le sol, la route et l'herbe redemandent aussitôt le même point. Le résultat est partagé : ne pas le modifier. */
export function retenu(f) { const X = [NaN, NaN, NaN, NaN], Z = [NaN, NaN, NaN, NaN], V = [0, 0, 0, 0]; let n = 0; return (x, z) => { for (let i = 0; i < 4; i++) if (X[i] === x && Z[i] === z) return V[i]; const v = f(x, z); n = n + 1 & 3; X[n] = x; Z[n] = z; return V[n] = v; }; }
export const coul = c => c?.isColor ? c : new THREE.Color(c); // three gère lui-même sRGB → linéaire
export const teinte = (c, h = 0, s = 0, l = 0) => coul(c).clone().offsetHSL(h, s, l);
export function distPolyligne(p, x, z) { let m = 1e18, k = 0; const n = p.length - 1; for (let i = 0; i < n; i++) { const a = p[i], b = p[i + 1], ux = b[0] - a[0], uz = b[1] - a[1], wx = x - a[0], wz = z - a[1]; let t = (wx * ux + wz * uz) / (ux * ux + uz * uz || 1); t = t < 0 ? 0 : t > 1 ? 1 : t; const ex = wx - ux * t, ez = wz - uz * t, d = ex * ex + ez * ez; if (d < m) { m = d; k = (i + t) / n; } } return [Math.sqrt(m), k]; }
export function lisserPoints(pts, n = 60) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], 0, p[1]))); return c.getSpacedPoints(n).map(v => [v.x, v.z]); }
