/* OUTILS DU SET PIRATE, partagés par ses quatre gabarits (pirateTricorne, pirateRedingote, pirateBottes, pirateLongueVue).
   PIRATE        la palette du set : noir usé, bleu nuit, bordeaux, or terni, laiton, rouge du bandana, écume, os
   pirateNappe   une étoffe mince à deux faces : f(u, v) → [x, y, z] ; ferme : elle se referme en u
   pirateGalon   un galon plat tissé en chevrons, posé le long d'une ligne [[q, n], …]
   pirateCrane   le motif du set, crâne et tibias croisés en relief, face +z, haut de 1 : { pas, clair, sombre, tibias }
   pirateRuban   un pan d'étoffe qui pend le long d'une courbe, plis et bout effrangé compris
   pirateBouton  un bouton bombé à collerette, dans le repère courant du kit (face +z) */
import { THREE } from '../../socle/index.js';
import { sculpte, uni, moins, oeuf, pave, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { fusion } from '../garnitures.js';

const TAU = Math.PI * 2, PI2 = Math.PI / 2;
export const PIRATE = { noir: '#1b1714', noir2: '#0b0908', nuit: '#16213f', nuit2: '#0a1022', bordeaux: '#5c1220', bordeaux2: '#33080f', rouge: '#b3151c', rouge2: '#6e0a10',
  or: '#c6933c', orClair: '#e8bf66', laiton: '#c9973f', laitonClair: '#edc876', ecume: '#ece6d6', ecume2: '#b9b3a2', os: '#efe4c8', osSombre: '#2a1a12', cuir: '#2b1a12', cuir2: '#4a2e1e' };

export function pirateNappe(f, n, m, { ep = .01, couleur = () => [1, 1, 1], ferme = false } = {}) {
  n = finesse(n, 6); m = finesse(m, 3);
  const N = ferme ? n : n + 1, W = m + 1, Q = [], P = [], C = [], I = [], T = N * W, at = (i, j) => Q[(ferme ? (i + n) % n : Math.min(n, Math.max(0, i))) * W + Math.min(m, Math.max(0, j))];
  for (let i = 0; i < N; i++) for (let j = 0; j <= m; j++) Q.push(new THREE.Vector3(...f(i / n, j / m)));
  const a = new THREE.Vector3(), b = new THREE.Vector3(), nn = [];
  for (let i = 0; i < N; i++) for (let j = 0; j <= m; j++) { a.subVectors(at(i + 1, j), at(i - 1, j)); b.subVectors(at(i, j + 1), at(i, j - 1)); nn.push(a.clone().cross(b).normalize()); }
  for (const s of [1, -1]) for (let i = 0; i < N; i++) for (let j = 0; j <= m; j++) { const q = Q[i * W + j], v = nn[i * W + j]; P.push(q.x + v.x * s * ep / 2, q.y + v.y * s * ep / 2, q.z + v.z * s * ep / 2); C.push(...couleur(i / n, j / m, s, q)); }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const p = i * W + j, q = ((i + 1) % N) * W + j; I.push(p, q, p + 1, p + 1, q, q + 1, T + p, T + p + 1, T + q, T + p + 1, T + q + 1, T + q); }
  for (let i = 0; i < n; i++) { const q = ((i + 1) % N) * W; let p = i * W + m, r = q + m; I.push(p, r, T + p, r, T + r, T + p); p = i * W; r = q; I.push(p, T + p, r, r, T + p, T + r); }
  if (!ferme) for (let j = 0; j < m; j++) { let p = n * W + j; I.push(T + p, T + p + 1, p, p, T + p + 1, p + 1); p = j; I.push(T + p, p, T + p + 1, p, p + 1, T + p + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/* pts : [[q, n], …] ; l : largeur ; les chevrons et les deux lisières sont en relief, les creux gardent la crasse */
export function pirateGalon(pts, l, c, { ferme = false, pas = .0095, h = .0045, d = .001, motif = .03, sombre = .42 } = {}) {
  const A = ferme ? [...pts, pts[0]] : pts, L = [0]; for (let i = 1; i < A.length; i++) L.push(L[i - 1] + Math.hypot(...A[i][0].map((x, j) => x - A[i - 1][0][j])));
  const tot = L.at(-1), n = Math.max(4, finesse(Math.round(tot / pas))), m = 6, P = [], C = [], I = [], CL = rgb(c), CS = fois(CL, sombre), q = new THREE.Vector3(), nn = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(), tours = Math.max(1, Math.round(tot / motif)); let k = 0;
  for (let i = 0; i <= n; i++) {
    const s = tot * i / n; while (k < L.length - 2 && L[k + 1] < s) k++;
    const w = (s - L[k]) / (L[k + 1] - L[k] || 1), [pa, na] = A[k], [pb, nb] = A[k + 1];
    q.set(...pa.map((x, j) => x + (pb[j] - x) * w)); nn.set(...na.map((x, j) => x + (nb[j] - x) * w)).normalize(); const [p0] = A[Math.max(0, k - (w < .5 ? 1 : 0))], [p1] = A[Math.min(A.length - 1, k + (w < .5 ? 1 : 2))]; t.set(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]).normalize(); b.crossVectors(nn, t).normalize();
    for (let j = 0; j <= m; j++) { const v = [-1, -.9, -.6, 0, .6, .9, 1][j], V = Math.abs(v), lis = pas01(.62, .78, V), ch = .5 + .5 * Math.sin(TAU * (i / n * tours + V * .9)), r = V > .99 ? 0 : lis > .5 ? 1 : .45 + .55 * ch, e = d + (V > .99 ? -.003 : h * r);
      P.push(q.x + b.x * v * l / 2 + nn.x * e, q.y + b.y * v * l / 2 + nn.y * e, q.z + b.z * v * l / 2 + nn.z * e); C.push(...mele(CS, CL, V > .99 ? .1 : .15 + .85 * r)); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, z = a + m + 1; I.push(a, z, a + 1, a + 1, z, z + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/* CRÂNE ET TIBIAS : crâne bombé, orbites penchées, nez en cœur renversé, pommettes, dents, une fêlure ; deux tibias croisés derrière la mâchoire. */
export function pirateCrane({ pas = .018, clair = PIRATE.os, sombre = PIRATE.osSombre, tibias = true, angle = .56, portee = .8 } = {}) {
  const A = rgb(clair), B = rgb(sombre);
  const orbite = (X, y, z) => { const u = X - .152, v = y + .012; return oeuf(u * .95 + v * .3, v * .95 - u * .3, z - .27, .112, .098, .19); }, nez = (X, y, z) => oeuf(X * .94 - .026 - (y + .15) * .2, y + .17, z - .25, .034, .066, .12);
  const fente = (x, y) => { const px = .1 + .05 * Math.sin(y * 34); return Math.abs(x - px - (y - .3) * .25) + Math.max(0, .2 - y) * 2; };
  const f = (x, y, z) => {
    const X = Math.abs(x); let d = oeuf(x, y - .15, z, .375, .35, .27);
    d = uni(d, oeuf(X - .215, y + .085, z - .08, .11, .085, .13), .07);            // pommettes
    d = uni(d, pave(x, y + .2, z - .07, .16, .13, .14, .06), .06);                  // mâchoire du haut
    d = uni(d, pave(x, y + .405, z - .065, .142, .075, .12, .055), .025);           // mandibule
    d = uni(d, oeuf(X - .15, y - .1, z - .2, .145, .042, .075), .04);               // arcades
    d = moins(d, orbite(X, y, z), .022); d = moins(d, nez(X, y, z), .012);
    if (y < -.24 && y > -.45 && z > 0) { const u = x / .062, e = Math.abs(u - Math.round(u)) * .062; d += pas01(-.24, -.27, y) * pas01(-.45, -.42, y) * (.02 * Math.exp(-((e / .009) ** 2)) + .03 * Math.exp(-(((y + .342) / .012) ** 2))); }
    if (y > .15 && z > 0) d += .018 * Math.exp(-((fente(x, y) / .012) ** 2));
    return Math.max(d, -z - .05);
  };
  const teinte = (x, y, z, nx, ny, nz) => {
    const X = Math.abs(x); if (orbite(X, y, z) < .014 || nez(X, y, z) < .012) return fois(B, .55 + .4 * Math.max(0, -ny));
    let c = mele(A, B, .06 + .16 * bruit3(x * 7, y * 7, z * 7));
    if (y < -.24 && y > -.45 && nz > -.2) { const u = x / .062, e = Math.abs(u - Math.round(u)) * .062; c = mele(c, B, .8 * Math.max(Math.exp(-((e / .009) ** 2)) * pas01(-.25, -.28, y) * pas01(-.44, -.41, y), Math.exp(-(((y + .342) / .013) ** 2)))); }
    if (y > .15) c = mele(c, B, .75 * Math.exp(-((fente(x, y) / .012) ** 2)));
    return mele(c, B, .35 * pas01(.1, -.05, z));
  };
  const L = [sculpte(f, [-.42, -.52, -.08, .42, .54, .36], pas, { couleur: teinte, ombre: .55 })];
  if (tibias) for (const s of [1, -1]) {
    const C = [Math.cos(angle) * s, Math.sin(angle)], os = (x, y, z) => { const Y = y + .2, t = x * C[0] + Y * C[1], w = -x * C[1] + Y * C[0], T = Math.abs(t), W = Math.abs(w), z0 = z + (s > 0 ? .01 : -.035);
      let d = Math.hypot(w, z0) - .05 - .022 * pas01(.35, portee, T); d = Math.max(d, T - portee + .04); return uni(d, oeuf(T - portee + .03, W - .068, z0, .088, .08, .075), .03); };
    L.push(sculpte(os, [-portee - .1, -.2 - portee * .75, -.12, portee + .1, -.2 + portee * .75, .13], pas * 1.25, { couleur: (x, y, z) => mele(A, B, .12 + .2 * bruit3(x * 9, y * 9, z * 9) + .3 * pas01(.42, .2, Math.hypot(x, y + .1))), ombre: .5 }));
  }
  return fusion(L);
}

/* Un pan d'étoffe : courbe de points, largeur(t), plis en long qui s'ouvrent vers le bas ; cote : direction de sa largeur ; bout en biais. */
export function pirateRuban(pts, largeur, cote, c1, c2, { plis = 2, creux = .02, biais = .25, ep = .008, n = 26, m = 14, phase = 0, couleur = null } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), K = new THREE.Vector3(...cote).normalize(), T = new THREE.Vector3(), N = new THREE.Vector3(), B = new THREE.Vector3(), q = new THREE.Vector3(), A = rgb(c1), D = rgb(c2), lg = c.getLength();
  return pirateNappe((u, v) => {
    const w = (v - .5), t = Math.min(1, u * (1 - biais * (v) * largeur(1) / lg * 2)); c.getPointAt(t, q); c.getTangentAt(t, T); N.crossVectors(K, T).normalize(); B.crossVectors(T, N).normalize();
    const e = creux * (.35 + .65 * t) * Math.sin(w * TAU * plis + phase + t * 1.6);
    return [q.x + B.x * w * largeur(t) + N.x * e, q.y + B.y * w * largeur(t) + N.y * e, q.z + B.z * w * largeur(t) + N.z * e];
  }, n, m, { ep, couleur: (u, v, s) => { const p = couleur?.(u, v); if (p) return p; const w = v - .5, e = Math.sin(w * TAU * plis + phase + u * 1.6) * s; return mele(A, D, .45 - .4 * e); } });
}

export function pirateBouton(k, r, or = PIRATE.or, clair = PIRATE.orClair, m = 'or') {
  k.pousse(0, 0, 0, 0, r, PI2); k.tour(m, or, [[1.02, -.1], [1.05, .1], [1, .26], [.86, .3], [.76, .2]], 16); k.tour(m, clair, [[.78, .2], [.66, .4], [.4, .56], [.02, .62]], 14); k.tire();
}
