/* LES PAVILLONS EXACTS, décrits à plat : hauteur du drapeau = 1, x = 0 à la hampe, y = 0 en bas. Un drapeau = { L largeur, fond, couches } ; une couche = { c couleur, P contours (pair-impair), et contours qui la limitent }.
   aplat(d) découpe le tout en bandes verticales puis en trapèzes d'une seule couleur, sans rien superposer : rien ne scintille, et l'étoffe peut onduler le long de x sans se déchirer.
   Aucun appel à three ici : le contrôle captures/.tmp/drapeaux_symboles/controle.mjs lit ces mêmes formes. */
const { PI, sin, cos, hypot, abs, min, max, sqrt, atan2 } = Math;
/* --- Formes --- */
const rect = (a, b, c, d) => [[a, b], [c, b], [c, d], [a, d]];
const disc = (x, y, r, n = 40, a0 = 0) => Array.from({ length: n }, (_, i) => [x + r * cos(a0 + i / n * 2 * PI), y + r * sin(a0 + i / n * 2 * PI)]);
const arc = (x, y, r, a, b, n = 18) => Array.from({ length: n + 1 }, (_, i) => [x + r * cos(a + (b - a) * i / n), y + r * sin(a + (b - a) * i / n)]);
/* Étoile à n branches ; q = rayon intérieur / extérieur ; dir = direction de la première pointe */
const PENTA = sin(PI / 10) / sin(3 * PI / 10);
export const astre = (x, y, R, n = 5, q = PENTA, dir = PI / 2) => Array.from({ length: 2 * n }, (_, i) => { const a = dir + i * PI / n, r = i % 2 ? R * q : R; return [x + r * cos(a), y + r * sin(a)]; });
/* Bande droite de largeur w entre deux points, prolongée de e à chaque bout */
const trait = (a, b, w, e = 0) => { const l = hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-u[1] * w / 2, u[0] * w / 2], A = [a[0] - u[0] * e, a[1] - u[1] * e], B = [b[0] + u[0] * e, b[1] + u[1] * e]; return [[A[0] + n[0], A[1] + n[1]], [B[0] + n[0], B[1] + n[1]], [B[0] - n[0], B[1] - n[1]], [A[0] - n[0], A[1] - n[1]]]; };
const bandesH = (L, parts, cs) => { const t = parts.reduce((a, b) => a + b, 0); let y = 1; return parts.map((p, i) => { const c = { c: cs[i], P: [rect(0, y - p / t, L, y)] }; y -= p / t; return c; }); };
const bandesV = (L, parts, cs) => { const t = parts.reduce((a, b) => a + b, 0); let x = 0; return parts.map((p, i) => { const c = { c: cs[i], P: [rect(x, 0, x + p / t * L, 1)] }; x += p / t * L; return c; }); };
const rang = (P, s, dx, dy, a = 0) => P.map(([x, y]) => [dx + s * (x * cos(a) - y * sin(a)), dy + s * (x * sin(a) + y * cos(a))]);
/* --- Union Jack (1:2), posé dans le rectangle [x0, x0 + 2h] × [y0, y0 + h] --- */
function unionJack(x0, y0, h, B, R) {
  const q = (x, y) => [x0 + x * h / 30, y0 + y * h / 30], cadre = [rect(x0, y0, x0 + 2 * h, y0 + h)], C = [30, 15], bras = [[0, 0], [60, 0], [60, 30], [0, 30]], U = h / 30;
  /* le sautoir rouge est déporté : dans chaque quartier, il ne garde qu'une moitié du trait */
  const moitie = [[C, [60, 15], [60, 0]], [C, [30, 30], [60, 30]], [C, [0, 15], [0, 30]], [C, [30, 0], [0, 0]]].map(P => P.map(p => q(...p))); 
  return [{ c: B, P: cadre }, ...[[[0, 0], [60, 30]], [[0, 30], [60, 0]]].map(([a, b]) => ({ c: '#ffffff', P: [trait(q(...a), q(...b), 6 * U, 9 * U)], et: cadre })), ...[[[0, 0], [60, 30]], [[0, 30], [60, 0]]].map(([a, b]) => ({ c: R, P: [trait(q(...a), q(...b), 4 * U, 9 * U)], et: moitie })),
    { c: '#ffffff', P: [rect(...q(0, 10), ...q(60, 20))] }, { c: '#ffffff', P: [rect(...q(25, 0), ...q(35, 30))] }, { c: R, P: [rect(...q(0, 12), ...q(60, 18))] }, { c: R, P: [rect(...q(27, 0), ...q(33, 30))] }];
}
/* --- Feuille d'érable à onze pointes, tracé officiel sur un carré de 4800 (moitié droite, puis miroir) --- */
const FEUILLE = (() => {
  const P = [[4890, 4430]]; let [x, y] = P[0]; const l = (dx, dy) => { x += dx; y += dy; P.push([x, y]); }, a = (r, dx, dy, s) => { const X = x + dx, Y = y + dy, d = hypot(dx, dy), h = sqrt(max(0, r * r - d * d / 4)), mx = (x + X) / 2, my = (y + Y) / 2, cx = mx - s * dy / d * h, cy = my + s * dx / d * h, a0 = atan2(y - cy, x - cx); let a1 = atan2(Y - cy, X - cx); if (s > 0 && a1 < a0) a1 += 2 * PI; if (s < 0 && a1 > a0) a1 -= 2 * PI; for (let i = 1; i <= 4; i++) P.push([cx + r * cos(a0 + (a1 - a0) * i / 4), cy + r * sin(a0 + (a1 - a0) * i / 4)]); x = X; y = Y; };
  l(-45, -863); a(95, 111, -98, 1); l(859, 151); l(-116, -320); a(65, 20, -73, 1); l(941, -762); l(-212, -99); a(65, -34, -79, 1); l(186, -572); l(-542, 115); a(65, -73, -38, 1); l(-105, -247); l(-423, 454); a(65, -111, -57, 1); l(204, -1052); l(-327, 189); a(65, -91, -27, 1); l(-332, -652);
  const D = P.map(([u, v]) => [u / 4800, 1 - v / 4800]); return [...D, ...D.slice(0, -1).reverse().map(([u, v]) => [2 - u, v])];
})();
/* --- Cèdre : cinq étages de branches, la cime et le pied touchent les bandes rouges ; largeur = un tiers du drapeau --- */
const CEDRE = (() => {
  const D = [[.03, 0], [.026, .03], [.03, .075], [.075, .088], [.15, .08], [.215, .086], [.25, .108], [.235, .128], [.19, .138], [.13, .142], [.1, .152], [.15, .162], [.205, .168], [.232, .188], [.21, .21], [.16, .22], [.105, .222], [.08, .234], [.125, .244], [.17, .25], [.192, .27], [.168, .291], [.118, .298], [.07, .3], [.1, .313], [.135, .322], [.146, .342], [.118, .36], [.07, .366], [.05, .376], [.082, .39], [.096, .408], [.076, .426], [.05, .43], [.056, .452], [.036, .476], [.016, .494], [0, .5]];
  return [...D, ...D.slice(0, -1).reverse().map(([x, y]) => [-x, y])];
})();
/* --- Pentagramme évidé (Maroc) : étoile pleine moins le pentagone central et les cinq triangles --- */
function pentagramme(x, y, R, w) {
  /* la droite i joint les deux pointes voisines de la pointe i ; sa bande va de dI (dedans) à dO (dehors) */
  const dO = R * cos(2 * PI / 5), dI = dO - w, droite = (i, d) => { const b = PI / 2 + i * 2 * PI / 5; return [cos(b), sin(b), d]; }, croise = ([a1, b1, c1], [a2, b2, c2]) => { const D = a1 * b2 - a2 * b1; return [x + (c1 * b2 - c2 * b1) / D, y + (a1 * c2 - a2 * c1) / D]; };
  const P = [astre(x, y, R), Array.from({ length: 5 }, (_, i) => croise(droite(i, dI), droite(i + 1, dI)))];
  for (let i = 0; i < 5; i++) { const g = droite(i + 1, dI), d = droite(i + 4, dI), B = droite(i, dO); P.push([croise(g, d), croise(d, B), croise(g, B)]); }
  return P;
}
/* --- Népal : construction géométrique de l'annexe de la Constitution (AB = 1), bordure comprise --- */
export function nepal() {
  const E = [1 - 1 / sqrt(2), 1 / sqrt(2)], C = [0, 4 / 3], F = [0, E[1]], G = [1, E[1]], xH = .25, CG = y => (C[1] - y) / (C[1] - G[1]), yI = C[1] - xH * (C[1] - G[1]), J = [0, (C[1] + F[1]) / 2], L = [xH, J[1]], K = [CG(J[1]), J[1]]; 
  const M = [xH, J[1] + (G[1] - J[1]) * xH], dBD = abs(M[0] + M[1] - 1) / sqrt(2), N = [xH, M[1] - dBD], rL = L[1] - N[1], MN = dBD, demi = sqrt(rL * rL - (L[1] - M[1]) ** 2);
  /* croissant : sous OM, entre le cercle (L, LN) et le demi-cercle (M, MQ) */
  const lune = [...arc(L[0], L[1], rL, atan2(M[1] - L[1], -demi) + 2 * PI * (atan2(M[1] - L[1], -demi) < 0 ? 1 : 0), atan2(M[1] - L[1], demi) + 2 * PI, 26), ...arc(M[0], M[1], demi, 0, -PI, 24).slice(1, -1)];
  /* R et S : l'arc (N, NM) coupe le cercle (L, LN) ; T sur HI */
  const d = L[1] - N[1], yR = N[1] + (MN * MN) / (2 * d), T = [xH, yR], rs = sqrt(max(0, MN * MN - (yR - N[1]) ** 2)), TM = M[1] - T[1], TN = T[1] - N[1];
  const rayons = [disc(T[0], T[1], TM, 40)]; const tri = Array.from({ length: 8 }, (_, i) => { const u = i * PI / 8, v = (i + 1) * PI / 8, w = (u + v) / 2; return [[T[0] + TM * cos(u) * .98, T[1] + TM * sin(u) * .98], [T[0] + rs * cos(w), T[1] + rs * sin(w)], [T[0] + TM * cos(v) * .98, T[1] + TM * sin(v) * .98]]; });
  const U = F[1] / 2, W = [xH, U], soleil = astre(W[0], W[1], rL, 12, MN / rL, PI / 2);
  /* bordure de largeur TN tout autour, à angles vifs */
  const contour = [[0, 0], [1, 0], E, G, C], n = contour.length, bord = contour.map((p, i) => { const a = contour[(i + n - 1) % n], b = contour[(i + 1) % n], N1 = [p[1] - a[1], a[0] - p[0]], N2 = [b[1] - p[1], p[0] - b[0]], l1 = hypot(...N1), l2 = hypot(...N2), u = [N1[0] / l1, N1[1] / l1], v = [N2[0] / l2, N2[1] / l2], D = u[0] * v[1] - u[1] * v[0], c1 = u[0] * p[0] + u[1] * p[1] + TN, c2 = v[0] * p[0] + v[1] * p[1] + TN; return [(c1 * v[1] - c2 * u[1]) / D, (u[0] * c2 - v[0] * c1) / D]; });
  const y0 = min(...bord.map(p => p[1])), h = max(...bord.map(p => p[1])) - y0, x0 = min(...bord.map(p => p[0])), l = max(...bord.map(p => p[0])) - x0, t = P => P.map(([x, y]) => [(x - x0) / h, (y - y0) / h]); 
  return { L: l / h, forme: t(bord), couches: [{ c: '#003893', P: [t(bord)] }, { c: '#dc143c', P: [t(contour)] }, { c: '#ffffff', P: [t(lune)] }, { c: '#ffffff', P: rayons.map(t) }, ...tri.map(p => ({ c: '#ffffff', P: [t(p)] })), { c: '#ffffff', P: [t(soleil)] }] };
}
/* --- Corée du Sud : cercle de diamètre ½, trigrammes sur les diagonales --- */
function coree() {
  const U = 1 / 48, O = [.75, .5], a = Math.atan(2 / 3), t = (P, r) => P.map(([x, y]) => [O[0] + U * (x * cos(r) - y * sin(r)), O[1] + U * (x * sin(r) + y * cos(r))]);
  /* repère « diagonale » : +x suit la diagonale du haut de la hampe vers le bas du battant */
  const r1 = -a, r2 = a, barres = (s, plein) => [19, 22, 25].flatMap((d, i) => plein[i] ? [rect(s * d - 1, -6, s * d + 1, 6)] : [rect(s * d - 1, -6, s * d + 1, -.5), rect(s * d - 1, .5, s * d + 1, 6)]);
  const R = '#cd2e3a', B = '#0047a0';
  return { L: 1.5, couches: [{ c: '#ffffff', P: [rect(0, 0, 1.5, 1)] }, { c: B, P: [t(disc(0, 0, 12, 56), r1)] }, { c: R, P: [t(arc(0, 0, 12, 0, PI, 28), r1)] }, { c: R, P: [t(disc(-6, 0, 6, 32), r1)] }, { c: B, P: [t(disc(6, 0, 6, 32), r1)] },
    { c: '#000000', P: barres(-1, [1, 1, 1]).map(p => t(p, r1)) }, { c: '#000000', P: barres(1, [0, 0, 0]).map(p => t(p, r1)) }, { c: '#000000', P: barres(-1, [1, 0, 1]).map(p => t(p, r2)) }, { c: '#000000', P: barres(1, [0, 1, 0]).map(p => t(p, r2)) }] };
}
/* --- Inde : roue de vingt-quatre rayons --- */
function roue(x, y, R, c, b) { const s = R / 20, q = P => rang(P, s, x, y), couches = [{ c, P: [disc(x, y, R, 64)] }, { c: b, P: [disc(x, y, 17.5 * s, 64)] }]; const ray = [], pts = []; for (let i = 0; i < 24; i++) { const a = i * PI / 12, t = P => q(P.map(([u, v]) => [u * cos(a) - v * sin(a), u * sin(a) + v * cos(a)])); ray.push(t([[2.5, 0], [7, .62], [17.7, 0], [7, -.62]])); pts.push(rang(disc(0, 0, .875, 8), s, x + 17.5 * s * cos(a + PI / 24), y + 17.5 * s * sin(a + PI / 24))); } return [...couches, { c, P: ray }, { c, P: pts }, { c, P: [disc(x, y, 3.5 * s, 20)] }]; }
/* ---------- LES VINGT-QUATRE DRAPEAUX : états membres de l'ONU, répartis comme les pays du monde ---------- */
export const DRAPEAUX = {
  /* Europe */
  france: () => ({ L: 1.5, couches: bandesV(1.5, [1, 1, 1], ['#000091', '#ffffff', '#e1000f']) }),
  suisse: () => ({ L: 1, couches: [{ c: '#da291c', P: [rect(0, 0, 1, 1)] }, { c: '#ffffff', P: [rect(6 / 32, 13 / 32, 26 / 32, 19 / 32)] }, { c: '#ffffff', P: [rect(13 / 32, 6 / 32, 19 / 32, 26 / 32)] }] }),
  royaume_uni: () => ({ L: 2, couches: unionJack(0, 0, 1, '#012169', '#c8102e') }),
  grece: () => ({ L: 1.5, couches: [...bandesH(1.5, [1, 1, 1, 1, 1, 1, 1, 1, 1], ['#0d5eaf', '#ffffff', '#0d5eaf', '#ffffff', '#0d5eaf', '#ffffff', '#0d5eaf', '#ffffff', '#0d5eaf']), { c: '#0d5eaf', P: [rect(0, 4 / 9, 5 / 9, 1)] }, { c: '#ffffff', P: [rect(0, 6 / 9, 5 / 9, 7 / 9)] }, { c: '#ffffff', P: [rect(2 / 9, 4 / 9, 3 / 9, 1)] }] }),
  suede: () => ({ L: 1.6, couches: [{ c: '#006aa7', P: [rect(0, 0, 1.6, 1)] }, { c: '#fecc02', P: [rect(0, .4, 1.6, .6)] }, { c: '#fecc02', P: [rect(.5, 0, .7, 1)] }] }),
  /* Afrique */
  algerie: () => ({ L: 1.5, couches: [...bandesV(1.5, [1, 1], ['#006233', '#ffffff']), { c: '#d21034', P: [[...arc(.75, .5, .25, PI / 6, 11 * PI / 6, 48), ...arc(.75 + .25 * cos(PI / 6) - sqrt(.04 - .125 ** 2), .5, .2, 2 * PI - Math.asin(.625), Math.asin(.625), 40).slice(1, -1)]] }, { c: '#d21034', P: [astre(.75 + .125 * cos(PI / 5), .5, .125, 5, PENTA, 0)] }] }),
  maroc: () => ({ L: 1.5, couches: [{ c: '#c1272d', P: [rect(0, 0, 1.5, 1)] }, { c: '#006233', P: pentagramme(.75, .5, .25, .25 * 2 * sin(2 * PI / 5) / 20) }] }),
  senegal: () => ({ L: 1.5, couches: [...bandesV(1.5, [1, 1, 1], ['#00853f', '#fdef42', '#e31b23']), { c: '#00853f', P: [astre(.75, .5, 1 / 6)] }] }),
  botswana: () => ({ L: 1.5, couches: bandesH(1.5, [9, 1, 4, 1, 9], ['#6da9d2', '#ffffff', '#000000', '#ffffff', '#6da9d2']) }),
  afrique_du_sud: () => { const O = [.75, .5], T = [[0, 0], O, [0, 1]], t = (w, e = .4) => [trait([0, 1], O, w, e), trait([0, 0], O, w, e)], dehors = [rect(0, 0, 1.5, 1)], v = (a, w) => trait(a, O, w).length && [[a[0] - (O[0] - a[0]), a[1] - (O[1] - a[1])], O], bras = w => [[0, 1], [0, 0]].map(a => { const [p, q] = v(a, w), l = hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l], n = [-u[1] * w / 2, u[0] * w / 2]; return [[p[0] + n[0], p[1] + n[1]], [q[0] + n[0], q[1] + n[1]], [q[0] - n[0], q[1] - n[1]], [p[0] - n[0], p[1] - n[1]]]; }); 
    return { L: 1.5, couches: [{ c: '#e03c31', P: [rect(0, .5, 1.5, 1)] }, { c: '#001489', P: [rect(0, 0, 1.5, .5)] }, { c: '#ffffff', P: [rect(.75, 1 / 3, 1.5, 2 / 3)] }, ...bras(1 / 3).map(P => ({ c: '#ffffff', P: [P], et: dehors })), { c: '#000000', P: [T] }, ...bras(1 / 3).map(P => ({ c: '#ffb81c', P: [P], et: [T] })), { c: '#007749', P: [rect(.75, .4, 1.5, .6)] }, ...bras(1 / 5).map(P => ({ c: '#007749', P: [P], et: dehors }))] }; },
  seychelles: () => ({ L: 2, couches: [['#003d88', [0, 1], [2 / 3, 1]], ['#fcd955', [2 / 3, 1], [4 / 3, 1]], ['#d92223', [4 / 3, 1], [2, 1], [2, 2 / 3]], ['#ffffff', [2, 2 / 3], [2, 1 / 3]], ['#007a39', [2, 1 / 3], [2, 0]]].map(([c, ...p]) => ({ c, P: [[[0, 0], ...p]] })) }),
  /* Asie */
  japon: () => ({ L: 1.5, couches: [{ c: '#ffffff', P: [rect(0, 0, 1.5, 1)] }, { c: '#bc002d', P: [disc(.75, .5, .3, 64)] }] }),
  coree_du_sud: coree, nepal,
  liban: () => ({ L: 1.5, couches: [...bandesH(1.5, [1, 2, 1], ['#ee161f', '#ffffff', '#ee161f']), { c: '#00a850', P: [CEDRE.map(([x, y]) => [.75 + x, .25 + y])] }] }),
  inde: () => ({ L: 1.5, couches: [...bandesH(1.5, [1, 1, 1], ['#ff9933', '#ffffff', '#138808']), ...roue(.75, .5, .3083 / 2, '#000080', '#ffffff')] }),
  chine: () => ({ L: 1.5, couches: [{ c: '#ee1c25', P: [rect(0, 0, 1.5, 1)] }, { c: '#ffff00', P: [astre(.25, .75, .15), ...[[10, 2], [12, 4], [12, 7], [10, 9]].map(([x, y]) => astre(x / 20, 1 - y / 20, .05, 5, PENTA, atan2(y - 5, 5 - x)))] }] }),
  /* Amériques */
  canada: () => ({ L: 2, couches: [...bandesV(2, [1, 2, 1], ['#d80621', '#ffffff', '#d80621']), { c: '#d80621', P: [FEUILLE] }] }),
  etats_unis: () => { const s = []; for (let j = 0; j < 9; j++) for (let i = 0; i < (j % 2 ? 5 : 6); i++) s.push(astre(.76 / 12 * (1 + 2 * i + (j % 2)), 1 - 7 / 130 * (j + 1), .0308)); return { L: 1.9, couches: [...bandesH(1.9, Array(13).fill(1), Array.from({ length: 13 }, (_, i) => i % 2 ? '#ffffff' : '#b31942')), { c: '#0a3161', P: [rect(0, 6 / 13, .76, 1)] }, { c: '#ffffff', P: s }] }; },
  jamaique: () => { const F = [rect(0, 0, 2, 1)]; return { L: 2, couches: [{ c: '#000000', P: F }, { c: '#009b3a', P: [[[0, 1], [2, 1], [1, .5]]] }, { c: '#009b3a', P: [[[0, 0], [2, 0], [1, .5]]] }, { c: '#fed100', P: [trait([0, 0], [2, 1], 1 / 6, .4)], et: F }, { c: '#fed100', P: [trait([0, 1], [2, 0], 1 / 6, .4)], et: F }] }; },
  chili: () => ({ L: 1.5, couches: [...bandesH(1.5, [1, 1], ['#ffffff', '#d52b1e']), { c: '#0039a6', P: [rect(0, .5, .5, 1)] }, { c: '#ffffff', P: [astre(.25, .75, .125)] }] }),
  colombie: () => ({ L: 1.5, couches: bandesH(1.5, [2, 1, 1], ['#fcd116', '#003893', '#ce1126']) }),
  /* Océanie */
  australie: () => { const s = (x, y, d, n) => astre(1.5 + x, y, d / 2, n, 4 / 9); return { L: 2, couches: [{ c: '#012169', P: [rect(0, 0, 2, 1)] }, ...unionJack(0, .5, .5, '#012169', '#e4002b'), { c: '#ffffff', P: [astre(.5, .25, .15, 7, 4 / 9), s(0, 1 / 6, 1 / 7, 7), s(-.25, .5 + 1 / 16, 1 / 7, 7), s(0, 5 / 6, 1 / 7, 7), s(2 / 9, .5 + 31 / 240, 1 / 7, 7), s(.1, .5 - 1 / 24, 1 / 12, 5)] }] }; },
  palaos: () => ({ L: 1.6, couches: [{ c: '#4aadd6', P: [rect(0, 0, 1.6, 1)] }, { c: '#ffde00', P: [disc(.7, .5, .3, 64)] }] })
};
/* ---------- Pavillons du code international des signaux (carrés) ---------- */
const jaune = '#ffd100', rouge = '#d8202e', bleu = '#0a4ea2', noir = '#1a1a1e', blanc = '#ffffff', plein = rect(0, 0, 1, 1), H2 = (c, d) => bandesV(1, [1, 1], [c, d]);
export const SIGNAUX = {
  B: () => ({ L: 1, forme: [[0, 0], [1, 0], [.72, .5], [1, 1], [0, 1]], couches: [{ c: rouge, P: [[[0, 0], [1, 0], [.72, .5], [1, 1], [0, 1]]] }] }),
  C: () => ({ L: 1, couches: bandesH(1, [1, 1, 1, 1, 1], [bleu, blanc, rouge, blanc, bleu]) }),
  E: () => ({ L: 1, couches: bandesH(1, [1, 1], [bleu, rouge]) }),
  F: () => ({ L: 1, couches: [{ c: blanc, P: [plein] }, { c: rouge, P: [[[.5, 0], [1, .5], [.5, 1], [0, .5]]] }] }),
  G: () => ({ L: 1, couches: bandesV(1, [1, 1, 1, 1, 1, 1], [jaune, bleu, jaune, bleu, jaune, bleu]) }),
  H: () => ({ L: 1, couches: H2(blanc, rouge) }),
  I: () => ({ L: 1, couches: [{ c: jaune, P: [plein] }, { c: noir, P: [disc(.5, .5, .25, 28)] }] }),
  K: () => ({ L: 1, couches: H2(jaune, bleu) }),
  L: () => ({ L: 1, couches: [{ c: jaune, P: [plein] }, { c: noir, P: [rect(.5, .5, 1, 1), rect(0, 0, .5, .5)] }] }),
  N: () => ({ L: 1, couches: [{ c: blanc, P: [plein] }, ...[0, 1, 2, 3].map(j => ({ c: bleu, P: [0, 1].map(i => rect((2 * i + (j % 2 ? 1 : 0)) / 4, 1 - (j + 1) / 4, (2 * i + 1 + (j % 2 ? 1 : 0)) / 4, 1 - j / 4)) }))] }),
  O: () => ({ L: 1, couches: [{ c: rouge, P: [plein] }, { c: jaune, P: [[[0, 0], [1, 0], [0, 1]]] }] }),
  P: () => ({ L: 1, couches: [{ c: bleu, P: [plein] }, { c: blanc, P: [rect(.3, .3, .7, .7)] }] }),
  Q: () => ({ L: 1, couches: [{ c: jaune, P: [plein] }] }),
  S: () => ({ L: 1, couches: [{ c: blanc, P: [plein] }, { c: bleu, P: [rect(.3, .3, .7, .7)] }] }),
  U: () => ({ L: 1, couches: [{ c: blanc, P: [plein] }, { c: rouge, P: [rect(0, .5, .5, 1), rect(.5, 0, 1, .5)] }] }),
  V: () => ({ L: 1, couches: [{ c: blanc, P: [plein] }, { c: rouge, P: [trait([0, 0], [1, 1], .18, .3)], et: [plein] }, { c: rouge, P: [trait([0, 1], [1, 0], .18, .3)], et: [plein] }] }),
  W: () => ({ L: 1, couches: [{ c: bleu, P: [plein] }, { c: blanc, P: [rect(.2, .2, .8, .8)] }, { c: rouge, P: [rect(.4, .4, .6, .6)] }] }),
  Z: () => ({ L: 1, couches: [{ c: noir, P: [[[0, 0], [.5, .5], [0, 1]]] }, { c: jaune, P: [[[0, 1], [.5, .5], [1, 1]]] }, { c: bleu, P: [[[1, 1], [.5, .5], [1, 0]]] }, { c: rouge, P: [[[0, 0], [1, 0], [.5, .5]]] }] })
};
/* ---------- Découpe en trapèzes : { L, C couleurs, T [[x0, x1, ya0, yb0, ya1, yb1, couleur], …] } ; col = colonnes pour l'ondulation ---------- */
export function aplat(d, col = 14) {
  const { L, couches } = d, forme = d.forme ? [d.forme] : [rect(0, 0, L, 1)], jeu = [], ens = P => { const E = []; for (const c of P) for (let i = 0; i < c.length; i++) { const a = c[i], b = c[(i + 1) % c.length]; if (abs(a[0] - b[0]) > 1e-9) E.push(a[0] < b[0] ? [...a, ...b] : [...b, ...a]); } jeu.push(...E); return E; };
  const bord = ens(forme), K = couches.map(c => ({ c: c.c, P: ens(c.P), et: c.et ? ens(c.et) : null })), X = [0, L]; for (let i = 1; i < col; i++) X.push(L * i / col); for (const e of jeu) X.push(e[0], e[2]);
  for (let i = 0; i < jeu.length; i++) { const [a, b, c, e] = jeu[i], p = (e - b) / (c - a); for (let j = i + 1; j < jeu.length; j++) { const [u, v, w, z] = jeu[j]; if (w <= a || u >= c) continue; const q = (z - v) / (w - u); if (abs(p - q) < 1e-9) continue; const x = (v - b + p * a - q * u) / (p - q); if (x > max(a, u) && x < min(c, w)) X.push(x); } }
  const S = X.filter(x => x >= -1e-9 && x <= L + 1e-9).sort((a, b) => a - b).filter((x, i, A) => !i || x - A[i - 1] > 2e-5), y = (e, x) => e[1] + (e[3] - e[1]) * (x - e[0]) / (e[2] - e[0]), dans = (E, x, h) => { let n = 0; for (const e of E) if (e[0] < x && e[2] > x && y(e, x) < h) n++; return n & 1; }, T = [];
  for (let i = 0; i + 1 < S.length; i++) { const x0 = S[i], x1 = S[i + 1], m = (x0 + x1) / 2, ici = E => E.filter(e => e[0] < m && e[2] > m), B = ici(bord), A = K.map(k => ({ c: k.c, P: ici(k.P), et: k.et && ici(k.et) })), E = [...B, ...A.flatMap(k => [...k.P, ...(k.et || [])])].sort((a, b) => y(a, m) - y(b, m)); let av = null;
    for (let j = 0; j + 1 < E.length; j++) { const ya = y(E[j], m), yb = y(E[j + 1], m); if (yb - ya < 1e-6) continue; const h = (ya + yb) / 2; if (!dans(B, m, h)) { av = null; continue; } let c = null; for (const k of A) if (dans(k.P, m, h) && (!k.et || dans(k.et, m, h))) c = k.c; if (!c) { av = null; continue; } if (av && av[6] === c) { av[3] = y(E[j + 1], x0); av[5] = y(E[j + 1], x1); } else T.push(av = [x0, x1, y(E[j], x0), y(E[j + 1], x0), y(E[j], x1), y(E[j + 1], x1), c]); } }
  return { L, T };
}
