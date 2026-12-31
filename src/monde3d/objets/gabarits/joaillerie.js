/* JOAILLERIE : outils partagés par les gabarits de bijoux (anneau, médaille, talisman, médaillon, broche, collier). Ce n'est pas un gabarit.
   - taille(k, couleur, r, h, n, t) : pierre taillée en brillant, table vers +y (rx: π/2 pour la tourner vers +z).
   - griffes(k, matiere, couleur, r, h, n, t) : crampons qui tiennent une pierre.
   - chaine / cordon : la boucle courte de l'amulette pilote, qui remonte derrière le bijou (y0 = haut de la bélière).
   - formes 2D douces pour sculpte : poly (contour), capsule, ellipse, et extrusion arrondie (galbe) ; nacre (matière irisée). */
import { THREE } from '../../socle/index.js';

export const PI = Math.PI;
export const ovale = (a, b, n = 64, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2; return [dx + Math.sin(t) * a, dy + Math.cos(t) * b]; });

/* brillant : culasse en pointe, rondiste, couronne, table ; peu de côtés = facettes franches (matière gemme à plat) */
export function taille(k, c, r, h = r * .9, n = 8, t = {}) {
  return k.tour('gemme', c, [[.0005, -h * .62], [r, 0], [r, h * .08], [r * .62, h * .36], [.0005, h * .36]], n, t.x || 0, t.y || 0, t.z || 0, t);
}
/* crampons : n petites griffes arrondies autour d'une pierre de rayon r, du rondiste (y=0) jusqu'à h au-dessus */
export function griffes(k, m, c, r, h, n = 6, t = {}) {
  k.pousse(t.x || 0, t.y || 0, t.z || 0, t.ry || 0, 1, t.rx || 0, t.rz || 0);
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * PI * 2, x = Math.sin(a), z = Math.cos(a); k.tube(m, c, [[x * r * 1.06, -h * 1.1, z * r * 1.06], [x * r * 1.1, 0, z * r * 1.1], [x * r * .88, h, z * r * .88]], r * .085, 6, 6); k.boule(m, c, r * .1, x * r * .88, h, z * r * .88, { n: 8 }); }
  return k.tire();
}

/* boucle de chaîne : départ en (0, y0, 0), remonte derrière (z < 0) ; s = échelle */
const BOUCLE = [[0, 0, 0], [-.13, .07, -.05], [-.2, .21, -.1], [-.12, .33, -.14], [0, .37, -.15], [.12, .33, -.14], [.2, .21, -.1], [.13, .07, -.05]];
export const boucle = (y0, s = 1, l = 1) => new THREE.CatmullRomCurve3(BOUCLE.map(([x, y, z]) => new THREE.Vector3(x * s * l, y0 + y * s, z * s)), true);
export function chaine(k, m, c1, c2, y0, { s = 1, l = 1, n = Math.round(30 * s / 2) * 2, maillon = .026, fil = .008 } = {}) {
  const c = boucle(y0, s, l);
  for (let i = 0; i < n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n); k.pousse(p.x, p.y, p.z, Math.atan2(t.x, t.z), 1, -Math.asin(t.y)); k.tore(m, i % 2 ? c2 : c1, maillon, fil, 0, 0, 0, { ...(i % 2 ? { rx: PI / 2 } : { ry: PI / 2 }), n: 12 }); k.tire(); }
  return k;
}
/* cordon : tube souple fermé sur la même boucle (cuir, soie), avec une perle ou un nœud coulissant juste au-dessus du bijou */
export function cordon(k, m, c, y0, { s = 1, l = 1, r = .017, noeud = null, mn = m } = {}) {
  const cu = boucle(y0, s, l), P = cu.getSpacedPoints(48).slice(0, 48).map(v => [v.x, v.y, v.z]);
  k.tube(m, c, P, r, 96, 8, true);
  if (noeud) { const p = cu.getPointAt(.06), q = cu.getPointAt(.94); k.boule(mn, noeud, r * 2.1, p.x, p.y + .01, p.z, { n: 12, sy: 1.25 }); k.boule(mn, noeud, r * 2.1, q.x, q.y + .01, q.z, { n: 12, sy: 1.25 }); }
  return k;
}

/* ---- formes 2D (distance signée) pour sculpte ---- */
const borne = (v, a, b) => v < a ? a : v > b ? b : v;
/* contour quelconque [[x,y], …] (Inigo Quilez) ; boîte englobante pour aller vite au loin */
export function poly(P) {
  const n = P.length; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of P) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  return (x, y) => {
    const ex = Math.max(x0 - x, x - x1, 0), ey = Math.max(y0 - y, y - y1, 0); if (ex + ey > .08) return Math.hypot(ex, ey);
    let d = 1e9, s = 1;
    for (let i = 0, j = n - 1; i < n; j = i++) { const xi = P[i][0], yi = P[i][1], ax = P[j][0] - xi, ay = P[j][1] - yi, wx = x - xi, wy = y - yi, t = borne((wx * ax + wy * ay) / (ax * ax + ay * ay), 0, 1), bx = wx - ax * t, by = wy - ay * t; d = Math.min(d, bx * bx + by * by); const c1 = y >= yi, c2 = y < P[j][1], c3 = ax * wy > ay * wx; if ((c1 && c2 && c3) || (!c1 && !c2 && !c3)) s = -s; }
    return s * Math.sqrt(d);
  };
}
/* segment épais, rayon ra en A → rb en B */
export const capsule = (x, y, ax, ay, bx, by, ra, rb = ra) => { const ux = bx - ax, uy = by - ay, t = borne(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy), 0, 1); return Math.hypot(x - ax - ux * t, y - ay - uy * t) - ra - (rb - ra) * t; };
export const ellipse = (x, y, cx, cy, a, b, ang = 0) => { const c = Math.cos(ang), s = Math.sin(ang), X = (x - cx) * c + (y - cy) * s, Y = -(x - cx) * s + (y - cy) * c; return (Math.hypot(X / a, Y / b) - 1) * Math.min(a, b); };
/* extrusion arrondie : d = distance 2D, demi-épaisseur e, rayon d'arrondi r (r = e : bord tout rond, jouet) */
export const galbe = (d, z, e, r = e) => { const qx = d + r, qy = Math.abs(z) - e + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
/* coussin : bombé au centre (épaisseur e au cœur, w = largeur du bombé), comme une pièce d'émail gonflée */
export const coussin = (d, z, e, w) => { const s = borne(-d / w, 0, 1), h = e * Math.sqrt(s * (2 - s)) + .004; return Math.max(d, Math.abs(z) - h) * (d < 0 ? .7 : 1); };

/* nacre : blanc irisé (colombe, perles). Pose-la après monter() sur le lot nommé 'nacre'. */
let NACRE; export const nacre = () => NACRE ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .28, metalness: 0, clearcoat: 1, clearcoatRoughness: .12, iridescence: 1, iridescenceIOR: 1.5, iridescenceThicknessRange: [180, 520], sheen: .6, sheenColor: new THREE.Color('#ffd9f2') });
export function poser(g, nom, m) { g.traverse(o => { if (o.isMesh && o.name === nom) o.material = m; }); return g; }
