/* SAMOURAÏ : outils communs aux quatre pièces du set (kabuto, armure, jambières, éventail).
   Une armure japonaise est faite de lames laquées qui se recouvrent, tenues par des lacets de soie : samouraiLame en fabrique une, posée sur
   n'importe quelle surface S(u, v) (u en travers, v du haut vers le bas). Trois finitions, celles des vraies armures :
     lacets serrés (kebiki)  la soie couvre le haut de la lame, la laque reste visible en bas ;
     croix (hishinui)        la dernière lame d'une rangée reste nue, cousue de croix de soie orange ;
     pleine                  plaque de laque lisse.
   samouraiEtabli() : { nappe, corde, groupe } grilles de points à couleurs par sommet, une par matière. samouraiMon : soleil et lune (nichigetsu), le motif du set.
   samouraiNoeud : nœud de soie à deux coques et deux pans (agemaki) ; samouraiGland : gland de fils de soie. */
import { THREE } from '../../socle/index.js';
import { finesse, rgb, mele, fois, pas01, bruit3 } from '../../menus/inventaire/sculpture.js';
import { piece } from '../matieres.js';

export const SAMOURAI = { rouge: '#6f0d0b', noir: '#1a1215', or: '#dba63f', clair: '#f4cf78', soie: '#102256', nuit: '#0e1730', orange: '#d4540f', paille: '#bf9650', soleil: '#930f0b' };
const TAU = Math.PI * 2;

export function samouraiEtabli() {
  const L = {};
  return {
    /* n, m : nombre de mailles, ou liste des valeurs de u (de v) ; f(u, v) → [position, couleur] ; sens = -1 : l'autre face ; boucle : la nappe se referme en u */
    nappe(mat, n, m, f, { sens = 1, boucle = false } = {}) {
      const U = Array.isArray(n) ? n : Array.from({ length: n + 1 }, (_, i) => i / n), W = Array.isArray(m) ? m : Array.from({ length: m + 1 }, (_, i) => i / m), nu = U.length, nv = W.length;
      const P = new Float32Array(nu * nv * 3), C = new Float32Array(nu * nv * 3), N = new Float32Array(nu * nv * 3);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const [p, c] = f(U[i], W[j]), q = (i * nv + j) * 3; for (let a = 0; a < 3; a++) { P[q + a] = p[a]; C[q + a] = c[a]; } }
      const l = L[mat] ||= { p: [], n: [], c: [], i: [] }, b = l.p.length / 3;
      const tri = (a, c, d) => { const A = a * 3, B = c * 3, D = d * 3, x1 = P[B] - P[A], y1 = P[B + 1] - P[A + 1], z1 = P[B + 2] - P[A + 2], x2 = P[D] - P[A], y2 = P[D + 1] - P[A + 1], z2 = P[D + 2] - P[A + 2], x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2;
        if (x * x + y * y + z * z < 1e-18) return; for (const q of [A, B, D]) { N[q] += x * sens; N[q + 1] += y * sens; N[q + 2] += z * sens; } if (sens > 0) l.i.push(b + a, b + c, b + d); else l.i.push(b + a, b + d, b + c); };
      for (let i = 0; i < nu - 1; i++) for (let j = 0; j < nv - 1; j++) { const a = i * nv + j, c = a + nv; tri(a, c, c + 1); tri(a, c + 1, a + 1); }
      if (boucle) for (let j = 0; j < nv; j++) for (let a = 0; a < 3; a++) { const q = j * 3 + a, r = ((nu - 1) * nv + j) * 3 + a; N[q] = N[r] = N[q] + N[r]; }
      for (let q = 0; q < P.length; q += 3) { const d = Math.hypot(N[q], N[q + 1], N[q + 2]) || 1; l.p.push(P[q], P[q + 1], P[q + 2]); l.n.push(N[q] / d, N[q + 1] / d, N[q + 2] / d); l.c.push(C[q], C[q + 1], C[q + 2]); }
    },
    /* corde torsadée le long de points (courbe lissée) : brins en relief, creux plus sombres. pas : longueur d'un tour de torsade */
    corde(mat, c, pts, r, { pas = r * 4.4, brins = 3, ferme = false, creux = .2, maille = 4, lobe = 4 } = {}) {
      const K = typeof c === 'string' ? rgb(c) : c, cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), ferme), l = cu.getLength(), n = Math.max(6, Math.round(l / pas * brins * finesse(maille, 2) / 2)), m = Math.max(6, finesse(brins * lobe)), fr = cu.computeFrenetFrames(n, ferme), Q = cu.getSpacedPoints(n);
      const T = ferme ? Math.round(l / pas) : l / pas;
      this.nappe(mat, n, m, (u, v) => { const i = Math.round(u * n), a = v * TAU, w = .5 + .5 * Math.cos(brins * a - u * T * TAU * (brins > 1 ? 1 : 0)), R = r * (1 - creux + creux * 1.6 * w), N = fr.normals[i], B = fr.binormals[i], q = Q[i], x = Math.cos(a) * R, y = Math.sin(a) * R;
        return [[q.x + N.x * x + B.x * y, q.y + N.y * x + B.y * y, q.z + N.z * x + B.z * y], fois(K, .5 + .62 * w)]; }, { boucle: ferme, sens: -1 });
      if (!ferme) for (const [i, s] of [[0, -1], [n, 1]]) { const N = fr.normals[i], B = fr.binormals[i], D = fr.tangents[i], q = Q[i]; this.nappe(mat, m, 1, (u, v) => { const a = u * TAU, x = Math.cos(a) * r * (1 - v), y = Math.sin(a) * r * (1 - v), z = s * v * r * .5; return [[q.x + N.x * x + B.x * y + D.x * z, q.y + N.y * x + B.y * y + D.y * z, q.z + N.z * x + B.z * y + D.z * z], fois(K, .8)]; }, { sens: s }); }
    },
    groupe() {
      const G = new THREE.Group();
      for (const [m, l] of Object.entries(L)) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(l.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(l.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(l.c, 3)); g.setIndex(l.i); G.add(piece(m, g)); }
      return G;
    },
  };
}

/* Point de S décollé de h le long de sa normale (sens = 1 : ∂u × ∂v) */
export function samouraiPeau(S, sens = 1) {
  const e = .003;
  return (u, v, h = 0) => {
    const p = S(u, v); if (h === null) return p; const a = S(u + e, v), b = S(u - e, v), c = S(u, v + e), d = S(u, v - e), x1 = a[0] - b[0], y1 = a[1] - b[1], z1 = a[2] - b[2], x2 = c[0] - d[0], y2 = c[1] - d[1], z2 = c[2] - d[2];
    const n = [(y1 * z2 - z1 * y2) * sens, (z1 * x2 - x1 * z2) * sens, (x1 * y2 - y1 * x2) * sens], l = Math.hypot(...n) || 1; return [p[0] + n[0] / l * h, p[1] + n[1] / l * h, p[2] + n[2] / l * h, n.map(q => q / l)];
  };
}

/* LAME : S(u, v) ; W largeur et H hauteur réelles (pour le pas des lacets) ; laque : couleur ; soie : couleur des lacets (ou null) ; croix : couleur des croix (ou null) ;
   e : épaisseur ; vs : part de la hauteur couverte de soie ; boucle : la lame fait le tour ; filet : liseré d'or au ras du bord bas ; pas : largeur d'un lacet */
export function samouraiLame(E, S, { W, H, laque = SAMOURAI.rouge, soie = SAMOURAI.soie, croix = null, e = .007, vs = .6, boucle = false, sens = 1, filet = null, pas = .0275, rangsCroix = 2, matiere = 'email', mu = 4, mv = 1, vCroix = .45, parLacet = 3 }) {
  const Q = samouraiPeau(S, sens), K = rgb(laque), KS = fois(K, .42), nc = Math.max(3, Math.round(W / pas)), ecailles = nc / 2;
  const d = .006 / W, nu = Math.max(finesse(mu), Math.round(nc * finesse(parLacet, 2) / 2)), US = Array.from({ length: nu + 1 }, (_, i) => i / nu); if (!boucle) { US[0] = 0; US.splice(1, 0, d); US.splice(US.length - 1, 0, 1 - d); }
  const PR = [[.03, -1], [0, -.2], [.03, .9], [.45, 1.1], [.84, 1.15], [.92, 2.1], [.97, 2.2], [1, 1.1], [.985, -.6], [.9, -1], [.03, -1]];
  if (mv > 1) { const L = [PR[0], PR[1], PR[2]], ent = (a, b) => { for (let i = 1; i <= mv; i++) L.push([a[0] + (b[0] - a[0]) * i / mv, a[1] + (b[1] - a[1]) * i / mv]); }; ent(PR[2], PR[3]); ent(PR[3], PR[4]); L.push(...PR.slice(5, 10)); ent(PR[9], PR[10]); PR.splice(0, 99, ...L); }
  if (boucle) PR.splice(PR.length - 2, 2);   // le dos d'une lame qui fait le tour ne se voit jamais
  E.nappe(matiere, US, PR.map((_, i) => i / (PR.length - 1)), (u, w) => {
    const i = Math.round(w * (PR.length - 1)), [v, h] = PR[i], dos = h < 0, ourlet = h > 2, bout = !boucle && (u < d * .5 || u > 1 - d * .5) ? .15 : 1, s = u * ecailles - Math.floor(u * ecailles + 1e-6), ec = h > .5 && h < 1.2 && v < .9 ? .75 * s : 0;   // écailles : chacune déborde sur sa voisine
    const p = Q(u, v, (h + ec) * e * bout), x = p[0], y = p[1], z = p[2]; let c = mele(K, KS, dos ? .7 : .1 + .25 * bruit3(x * 9, y * 9, z * 9)); if (ourlet) c = mele(c, fois(K, 1.5), .4); return [[x, y, z], c];
  }, { sens, boucle });
  if (filet) E.nappe('or', boucle ? finesse(64) : Math.max(4, Math.round(nc / 3)), 2, (u, w) => { const p = Q(d + u * (1 - 2 * d), .865 - .05 * (w * 2 - 1), e * (1.25 + 1.1 * (1 - Math.abs(w * 2 - 1)))); return [p, rgb(filet)]; }, { sens: -sens, boucle });
  if (soie) { // lacets serrés : une nappe de cordons tressés
    const KO = rgb(soie), cc = finesse(4, 3), m = boucle ? 0 : .01 / W, nr = [0, .3, .6, .94, 1], r = pas * .36;
    E.nappe('plume', nc * cc, nr, (u, w) => {
      const q = u * nc, s = 2 * (q - Math.floor(q + 1e-6)) - 1, v = w * vs, bord = w > .99 ? .2 : 1, cd = .5 + .5 * Math.cos(Math.PI * (w * 10 / 3 + Math.abs(s)));
      return [Q(m + u * (1 - 2 * m), v, e * 1.1 + r * bord * Math.sqrt(Math.max(0, 1 - s * s * .94))), fois(KO, (1.16 - .72 * s * s * s * s) * (.74 + .36 * cd) * (.94 + .12 * Math.sin(Math.floor(q) * 7.3)))];
    }, { sens, boucle });
  }
  if (croix) { // croix de soie cousues sur la laque nue
    const KO = rgb(croix), n = Math.max(2, Math.round(W / .052)), a = .0185 / W, b = .0185 / H;
    for (let j = 0; j < rangsCroix; j++) for (let i = 0; i < n; i++) { const u0 = (i + .5) / n, v0 = rangsCroix === 1 ? vCroix : .24 + .4 * j;
      for (const g of [1, -1]) { const dv = b * .3, du = a * .3; E.nappe('plume', 2, 2, (t, w) => { const tt = t * 2 - 1, ww = w * 2 - 1, p = Q(u0 + a * tt - du * g * ww, v0 + b * tt * g + dv * ww, e * (1.2 + (g > 0 ? .9 : 1.5) * (1 - ww * ww) * (1 - .6 * tt * tt))); return [p, fois(KO, 1.05 - .45 * ww * ww)]; }, { sens }); } }
  }
}
/* Ligne posée sur S : points décollés de h, pour un liseré (k.tube) ou une corde */
export const samouraiBord = (S, sens, pts, h) => { const Q = samouraiPeau(S, sens); return pts.map(([u, v]) => Q(u, v, h).slice(0, 3)); };

/* MON du set : soleil rouge porté par un croissant d'or, sur fond de laque noire cerclé d'or (soleil et lune, motif des éventails et cimiers de guerre). Face +z. */
export function samouraiMon(k, r, { or = SAMOURAI.or, clair = SAMOURAI.clair, fond = SAMOURAI.noir, soleil = SAMOURAI.soleil, e = 1 } = {}) {
  k.cyl('email', fond, r * .96, r, r * .12 * e, 36, 0, -r * .06 * e, 0, { rx: Math.PI / 2 });
  k.tore('or', or, r * .97, r * .085, 0, 0, r * .06 * e, { n: 40 });
  const c = [], n = 22, R = .74, x1 = .3; for (let i = 0; i <= n; i++) { const a = -Math.PI * 1.06 + Math.PI * 1.12 * i / n; c.push([Math.cos(a) * r * R, Math.sin(a) * r * R]); } for (let i = n; i >= 0; i--) { const a = -Math.PI * 1.0 + Math.PI * 1.0 * i / n; c.push([Math.cos(a) * r * (R - .07), Math.sin(a) * r * (R - .36) + r * x1 * .12]); }
  k.plaque('or', clair, c, r * .05, 0, 0, r * .1 * e, { bord: r * .025 });
  k.dome('email', soleil, r * .42, 0, r * .25, r * .05 * e, { rx: Math.PI / 2, sy: .2, n: 32 });
}

/* GLAND de soie : tête nouée cerclée d'or, jupe de fils. Pend sous (x, y, z). */
export function samouraiGland(E, k, x, y, z, { c = SAMOURAI.soie, or = SAMOURAI.or, l = .2, r = .035, ry = 0 } = {}) {
  const K = rgb(c), n = 18; k.boule('plume', c, r * .72, x, y, z, { n: 12, sy: 1.05 }); k.tore('or', or, r * .5, r * .16, x, y - r * .62, z, { rx: Math.PI / 2, n: 18 });
  E.nappe('plume', n * finesse(4, 3), 6, (u, v) => { const a = u * TAU + ry, s = Math.cos(u * n * TAU), R = r * (.42 + .62 * pas01(0, .5, v) + .16 * v) * (1 + .09 * s), dy = v * l * (1 + .035 * s * v + .03 * Math.sin(u * 31)); return [[x + Math.sin(a) * R, y - r * .55 - dy, z + Math.cos(a) * R], fois(K, (.72 + .34 * s) * (1.1 - .2 * v))]; }, { sens: -1, boucle: true });
}

/* NŒUD : deux coques, deux pans qui tombent (finis par des glands si glands), un cœur croisé. Dans le plan (x, y) du point donné, vers +z ; pose(x, y, z) le place. */
export function samouraiNoeud(E, k, { c = SAMOURAI.orange, s = 1, r = .013, coque = .11, pan = .16, glands = null, or = SAMOURAI.or, pose = (x, y, z) => [x, y, z], ecart = .05 } = {}) {
  const P = (...L) => L.map(([x, y, z]) => pose(x * s, y * s, (z || 0) * s)), R = r * s;
  for (const g of [1, -1]) {
    E.corde('plume', c, P([0, 0, .012], [g * coque * .5, coque * .34, .02], [g * coque * 1.05, coque * .3, .012], [g * coque * 1.12, -coque * .12, .006], [g * coque * .55, -coque * .16, .014], [0, -.004, .016]), R, { maille: 3 });
    E.corde('plume', c, P([0, 0, .012], [g * ecart * .45, -pan * .28, .016], [g * ecart, -pan * .65, .01], [g * ecart * 1.05, -pan, .006]), R, { maille: 3 });
    if (glands) samouraiGland(E, k, ...pose(g * ecart * 1.05 * s, (-pan - .012) * s, .006 * s), { c: glands, or, l: .12 * s, r: .027 * s });
  }
  for (const g of [1, -1]) E.corde('plume', c, P([-.024, -g * .022, .024], [0, 0, .034 + g * .004], [.024, g * .022, .024]), R * 1.1, { maille: 3 });
}
