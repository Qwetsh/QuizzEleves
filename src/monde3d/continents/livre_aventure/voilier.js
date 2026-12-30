/* LE LIVRE-VOILIER, pièce maîtresse : une coque reliée de cuir bordeaux à nerfs d'or, dont le flanc montre la tranche des pages ; pour grand-voile un immense livre ouvert (la carte au trésor à gauche, un récit à lettrine à droite), pour focs des pages cornées, pour beaupré une plume d'oie. Il roule sur la houle, son équipage à la manœuvre. Repère : proue vers +x, flottaison à y = 0. */
import { THREE, Voiles, A, PI, sin, cos, abs, max, min, hypot, mix, lisse, fbm, hach, allege, peau, poser, nappe, barre, perche, rev, tore, mobile, ancre, gerbe, tonneau, COIFFES, cape, quidam, acteur, pose } from './base.js';
/* --- La coque --- */
const X0 = -6.1, X1 = 6.3, gx = u => mix(X0, X1, u);
const lisseH = x => 1.75 + 1.25 * lisse(-3.0, -3.45, x) + .62 * lisse(3.5, 4.0, x) + .35 * max(0, (x - 3) / 3.3) ** 2 + .25 * max(0, (-x - 3) / 3) ** 2; // hauteur de la lisse
const demi = x => { const u = (x - X0) / (X1 - X0); return 1.72 * (1 - max(0, (u - .52) / .48) ** 2.3) * mix(.76, 1, lisse(0, .32, u)); }; // demi-largeur
const flanc = (x, v, e = 0) => { const h = lisseH(x), y = mix(-.95, h, v), f = v < .55 ? (1 - (1 - v / .55) ** 2.4) ** .55 : 1 - .11 * ((v - .55) / .45) ** 2; return [x + .55 * lisse(4, X1, x) * (v - .4), y, max(.02, demi(x) * f + e)]; };
const vDe = (x, y) => (y + .95) / (lisseH(x) + .95);
const bande = (k, c, y0, y1, e, s, n = 44) => k.add('lisse', nappe((u, w) => { const x = gx(u), p = flanc(x, vDe(x, mix(y0, y1, w) + .16 * ((x / 6) ** 2)), e); return [p[0], p[1], p[2] * s]; }, n, 2, s < 0), c);
function coque(k) {
  const al = allege();
  for (const s of [-1, 1]) {
    k.add('lisse', nappe((u, v) => { const p = flanc(gx(u), v); return [p[0], p[1], p[2] * s]; }, al ? 30 : 60, al ? 10 : 18, s < 0), A.cuir);
    bande(k, A.cuirF, -.6, .2, .015, s); bande(k, A.page, .34, 1.02, .02, s); for (const y of [.3, 1.05]) bande(k, A.or, y - .045, y + .045, .05, s); if (!al) for (let i = 0; i < 9; i++) bande(k, i % 2 ? A.pageF : '#c9a970', .4 + i * .07, .412 + i * .07, .028, s); // la tranche : des centaines de feuillets
    for (const x of [-5.3, -4.1, -1.9, .1, 2.1, 4.1]) { const P = []; for (let i = 0; i <= 8; i++) { const p = flanc(x, mix(vDe(x, 1.1), .985, i / 8), .03); P.push([p[0], p[1], p[2] * s]); } k.tube('lisse', A.or, P, .055, 12, 6); } // les nerfs du dos
    const L = Array.from({ length: 41 }, (_, i) => { const p = flanc(gx(i / 40), 1, .02); return [p[0], p[1] + .03, p[2] * s]; }); for (let i = 0; i < 40; i++) barre(k, 'lisse', A.or, L[i], L[i + 1], .13, .09);
    for (const x of [-4.7, -3.0, -.9, 1.1, 3.1]) { const p = flanc(x, vDe(x, x < -3.4 ? 1.95 : 1.36), .02); k.pousse(p[0], p[1], p[2] * s, s > 0 ? 0 : PI); k.plaque('lisse', A.or, Array.from({ length: 4 }, (_, i) => [cos(i * PI / 2) * .2, sin(i * PI / 2) * .2]), .05); k.plaque('lisse', A.cuirC, Array.from({ length: 4 }, (_, i) => [cos(i * PI / 2) * .1, sin(i * PI / 2) * .1]), .07); k.tire(); } // fers dorés du relieur
  }
  k.add('planches', nappe((u, w) => { const x = gx(u), b = demi(x) * .9; return [x + .3 * lisse(4, X1, x), lisseH(x) - .42, b * (2 * w - 1)]; }, 80, 2, true), A.boisC); // le pont, d'un gaillard à l'autre
  /* tableau arrière : fenêtres de la chambre du capitaine */
  const Z = 1.3; k.plaque('lisse', A.cuir, [[-Z * .35, -.8], [Z * .35, -.8], [Z * .98, .3], [Z, 3.2], [-Z, 3.2], [-Z * .98, .3]], .1, X0, 0, 0, { ry: -PI / 2 }); for (let i = 0; i < 3; i++) for (const y of [1.35, 2.25]) { k.boite('lisse', A.or, .1, .66, .6, X0 - .05, y - .05, (i - 1) * .8); k.boite('lumineux', '#ffce7a', .1, .52, .46, X0 - .07, y + .02, (i - 1) * .8); } k.boite('lisse', A.or, .2, .12, 2.7, X0 - .04, 3.2, 0);
  for (const z of [-1.05, 0, 1.05]) { k.cyl('lisse', A.orF, .04, .05, .45, 6, X0 + .05, 3.25, z); k.boule('lumineux', '#ffc05a', .14, X0 + .05, 3.8, z, { n: 9, sy: 1.25 }); k.cone('lisse', A.or, .16, .16, 7, X0 + .05, 3.92, z); }
  k.boite('planches', A.bois, 1.3, .3, 1.0, 1.9, 1.32, 0); for (let i = 0; i < 4; i++) k.boite('lisse', A.boisF, .04, .02, .96, 1.45 + i * .3, 1.62, 0); // écoutille
  for (const x of [-3.42, 3.62]) { const h = lisseH(x < 0 ? -3.5 : 4) - .42; k.boite('planches', A.bois, .08, h - 1.33, demi(x) * 1.7, x, 1.33, 0); } // fronteaux des gaillards
  for (const [x, z] of [[-3.0, .95], [3.2, -.9]]) for (let i = 0; i < 4; i++) k.boite('planches', A.boisC, .16, .3 * (i + 1), .5, x + (x < 0 ? 1 : -1) * (.45 - i * .15), 1.33 - .02, z); // marches
}
/* --- Le livre : pages (u de -1 à 1, v de 0 à 1) gonflées par le vent --- */
const feuille = (W, H, u, v, e = 0) => { const a = abs(u); return [u * W / 2 * (1 - .05 * a), (v - .5) * H * (1 + .05 * a) + .1 * H * a * a * (.5 - v) * .4, W * (.075 * (1 - (1 - a) ** 3) - .05 * a ** 3) + .11 * H * sin(PI * v) + e]; };
const CARTE = (u, v) => { // la carte au trésor : u, v dans la page (0..1)
  const x = (u - .5) * 1.5, y = v - .5, n = fbm(u * 6 + 3, v * 6, 3), b = Math.min(u, 1 - u, (v) * .8, (1 - v) * .8); if (b < .055) return A.pageC; if (b < .075) return A.encre; if (b < .1) return fbm(u * 40, 1, 1) > .5 === (v * 26 % 2 > 1) ? A.encre : A.pageC; if (b < .115) return A.encre;
  const d = hypot(x * .95 + .02, (y - .02) * 1.25 + .25 * x * x) - .3 - .16 * (n - .5) + .1 * lisse(.1, .02, hypot(x - .16, y + .2)); for (const [cx, cy, r] of [[-.5, .3, .05], [.52, .33, .045]]) if (hypot(x - cx, y - cy) < r + .03 * (n - .5)) return '#c9b04e';
  const croix = [x - .15, y - .1]; if (abs(abs(croix[0]) - abs(croix[1])) < .021 && max(abs(croix[0]), abs(croix[1])) < .075) return A.rouge; const t = (x + .3) / .42; if (t > 0 && t < 1) { const py = -.17 + .24 * t + .09 * sin(t * 6); if (abs(y - py) < .014 && t * 7 % 1 < .6) return A.rouge; }
  if (d < 0) { if (d > -.022) return '#8a5a34'; for (const [mx, my, r] of [[-.12, .12, .1], [-.02, .16, .08]]) { const w = r - abs(x - mx) - (y - my); if (w > 0 && y > my - .02) return x < mx ? '#f3e3b8' : '#a98a5a'; } return n > .55 ? '#8fb04a' : '#d9bd62'; } if (d < .02) return '#6fb7ad'; if (d < .05) return '#c5e0c8'; if (d < .066) return '#6fb7ad';
  const rx = x + .47, ry = y + .27, rr = hypot(rx, ry), ra = Math.atan2(ry, rx); if (rr < .12 * (.35 + .65 * abs(cos(2 * ra)) ** 6)) return cos(4 * ra + PI / 4 * 2) > 0 ? A.rouge : A.encre; if (abs(rr - .125) < .006) return A.encre; return sin(y * 70 + 1.6 * sin(x * 24)) > .9 && n > .5 ? '#7fbfb4' : '#a9d8c8';
};
export function livreVoile(k, W, H, riche, graine = 1) {
  const al = allege(), n = al ? 14 : 24, f = (e, kx = 1, ky = 1) => (u, v) => { const a = 2 * u - 1, p = feuille(W, H, a, v, e); return [p[0] * kx, p[1] * ky, p[2]]; };
  k.add('lisse', nappe(f(-.3 * W / 9.4, 1.055, 1.06), n, 8), A.cuir); k.add('lisse', nappe(f(-.36 * W / 9.4, 1.055, 1.06), n, 8, true), A.cuirF); // la couverture, qui déborde
  { const F = f(-.32 * W / 9.4, 1.055, 1.06), L = []; for (let i = 0; i <= n; i++) L.push(F(i / n, 1)); for (let i = 8; i--;) L.push(F(1, i / 8)); for (let i = n; i--;) L.push(F(i / n, 0)); for (let i = 1; i <= 8; i++) L.push(F(0, i / 8)); for (let i = 0; i + 1 < L.length; i++) barre(k, 'lisse', A.or, L[i], L[i + 1], .1 * W / 9.4 + .02); }
  for (const [x, y] of [[-1, 0], [-1, 1], [1, 0], [1, 1]]) { const p = f(-.24 * W / 9.4, 1.03, 1.03)((x + 1) / 2, y); k.boule('lisse', A.or, .17 * W / 9.4 + .03, ...p, { n: 9, sz: .6 }); }
  for (let i = 0; i < 5; i++) { const e = (-.24 + .06 * i) * W / 9.4, q = 1.012 - .012 * i; k.add('tissu', nappe(f(e, q, 1.006 - .006 * i), n, 8), i % 2 ? A.pageF : A.page); } // l'épaisseur des feuillets
  const N = riche ? (al ? 60 : 128) : 16, M = riche ? (al ? 60 : 118) : 10; if (riche) poser(k, 'tissu', peau((u, v) => { const a = -1 + u; return feuille(W, H, min(-.004, a), v, .03 * W / 9.4 + .005); }, N, M, { teinte: CARTE }));
  if (!riche) k.add('tissu', nappe((u, v) => feuille(W, H, -1 + u, v, .03 * W / 9.4 + .005), 14, 8), A.pageC); k.add('tissu', nappe((u, v) => feuille(W, H, u, v, .03 * W / 9.4 + .005), 14, 8), A.pageC);
  const lig = (u0, u1, v, h, c, z = .012, nv = 1) => k.add('tissu', nappe((a, b) => feuille(W, H, mix(u0, u1, a), v + h * (b - .5), .045 * W / 9.4 + z), 9, nv), c); const R = riche ? 15 : 10, cotes = riche ? [1] : [-1, 1];
  for (const s of cotes) for (let i = 0; i < R; i++) { const v = .88 - i * .8 / R, let_ = riche && i > 1 && i < 6, a = let_ ? .44 : .12, fin = i % 5 === 4 ? .45 + .3 * hach(i, graine) : .9; if (riche && i === 0) { lig(.3, .74, v, .03, A.cuirC); continue; } if (fin <= a + .05) continue; lig(s * a, s * fin, v, .016, i % 7 === 3 ? '#7a5a42' : '#8a6b50'); }
  if (riche) { lig(.12, .4, .655, .215, A.cuirC, .02, 8); lig(.135, .385, .655, .19, '#f2cf7a', .035, 8); k.pousse(0, 0, 0); const p = (u, v) => feuille(W, H, u, v, .1); const l = (a, b, c = A.marine, e = .07) => barre(k, 'lisse', c, p(...a), p(...b), e, .03); l([.26, .585], [.26, .71]); l([.21, .69], [.31, .69]); for (const s of [-1, 1]) { l([.26, .585], [.26 + s * .045, .597]); l([.26 + s * .045, .597], [.26 + s * .07, .628]); } k.boule('lisse', A.marine, .1, ...p(.26, .73), { n: 8, sz: .3 }); k.tire(); } // la lettrine : une ancre
}
/* --- Mâts, plume, focs --- */
const MAT = .15;
function greement(k, V) {
  const f = k; for (const [x, h, r] of [[MAT, 14.0, .17], [-4.35, 8.2, .13]]) { perche(k, A.bois, [x, .6, 0], [x, h, 0], r, r * .55, 'lisse', 9); k.boule('lisse', A.or, r * 1.1, x, h + .05, 0, { n: 9 }); }
  /* la hune et sa vigie */
  rev(k, 'planches', A.bois, [[.3, 10.05], [.62, 10.2], [.66, 10.75], [.6, 10.75], [.56, 10.28], [0, 10.28]], 12, MAT, 0, 0); tore(k, 'lisse', A.or, .64, .035, MAT, 10.75, 0, { rx: PI / 2, n: 16 });
  /* beaupré : une plume d'oie, bec d'or en avant */
  const a = [4.9, 2.25, 0], b = [9.3, 4.05, 0], q = u => [mix(a[0], b[0], u), mix(a[1], b[1], u) + .25 * u * u, 0]; for (let i = 0; i < 8; i++) perche(k, i < 6 ? A.pageC : A.or, q(i / 8), q((i + 1) / 8), .13 * (1 - i * .09), .13 * (1 - (i + 1) * .09), 'lisse', 7); perche(k, A.or, q(1), [b[0] + .55, b[1] + .52, 0], .055, .004, 'lisse', 6);
  for (const s of [-1, 1]) k.add('tissu', nappe((u, v) => { const p = q(mix(.12, .72, u)), l = .78 * sin(PI * min(1, u * 1.02 + .02)) ** .55 * (1 - .13 * (sin(u * 34) > .82 ? 1 : 0)); return [p[0] - v * .5 * l, p[1] + v * l * (s > 0 ? .3 : .12) + .02, s * v * l * .75]; }, allege() ? 16 : 34, 3), s > 0 ? A.pageC : A.page);
  /* focs : deux pages cornées */
  for (const [xs, h, x1, y1, x0, y0, c] of [[4.6, 8.75, 8.7, 4.0, 5.6, 3.35, A.pageC], [3.2, 7.4, 6.3, 3.3, 3.9, 2.85, A.page]]) { const S = [xs, h, 0], P = [x1, y1, 0], E = [x0, y0, .55], g = (u, v, e = 0) => { const m = [mix(S[0], P[0], u), mix(S[1], P[1], u), 0], n = [mix(S[0], E[0], u), mix(S[1], E[1], u), E[2] * u]; return [mix(m[0], n[0], v), mix(m[1], n[1], v), mix(m[2], n[2], v) + .55 * sin(PI * v) * sin(PI * min(1, u * 1.1)) * .9 + e]; }; k.add('tissu', nappe((u, v) => g(.03 + u * .97, v), 14, 8), c); for (let i = 0; i < 9; i++) { const u = .3 + i * .075; k.add('tissu', nappe((a2, b2) => g(u + .014 * b2, mix(.12, i % 4 === 3 ? .55 : .86, a2), .025), 8, 1), '#8a6b50'); } perche(f, A.boisF, S, P, .018, .018, 'lisse', 4); perche(f, A.boisF, S, [MAT, h + (xs - MAT) * 1.02, 0], .016, .016, 'lisse', 4); }
  /* artimon : une page tenue par sa corne */
  const M = -4.35, br = (u, v) => [M - .15 - u * 2.9, mix(3.55 + .1 * u, 6.2 + 1.35 * u, v), .5 * sin(PI * u) * sin(PI * v) + .1]; k.add('tissu', nappe(br, 12, 8), A.page); for (let i = 0; i < 9; i++) k.add('tissu', nappe((a2, b2) => { const p = br(mix(.1, i % 4 === 2 ? .6 : .88, a2), .12 + i * .088 + b2 * .016); p[2] += .02; return p; }, 8, 1), '#8a6b50'); perche(k, A.bois, [M, 6.1, .1], [M - 3.25, 7.7, .1], .07, .045, 'lisse', 7); perche(k, A.bois, [M, 3.5, .1], [M - 3.25, 3.65, .1], .08, .05, 'lisse', 7);
  /* haubans et enfléchures */
  for (const s of [-1, 1]) for (const [x, h] of [[MAT, 10.1], [-4.35, 6.3]]) { const L = [-.95, -.32, .32].map(d => { const p = flanc(x + d, 1); return [p[0], p[1], p[2] * s]; }); for (const p of L) perche(f, A.boisF, p, [x, h, s * .1], .022, .015, 'lisse', 4); if (!allege()) for (let i = 1; i < 13; i++) { const u = i / 15, m = p => [mix(p[0], x, u), mix(p[1], h, u), mix(p[2], s * .1, u)]; perche(f, A.corde, m(L[0]), m(L[2]), .012, .012, 'lisse', 3); } }
  perche(f, A.boisF, [MAT, 13.6, 0], [-4.35, 8.1, 0], .016, .016, 'lisse', 4); perche(f, A.boisF, [MAT, 13.5, 0], [9.2, 4.2, 0], .016, .016, 'lisse', 4);
  /* pavillons, et le signet rouge qui pend du livre */
  V.fanion(k, MAT, 13.75, 0, -2.6, .62, A.rouge, A.or, 0); V.fanion(k, -4.35, 8.0, 0, -1.6, .42, A.or, A.rouge, 1.2);
}
/* --- Le tout --- */
export function voilier(k) {
  const G = ancre(k), V = new Voiles(), corps = mobile(q => { coque(q); }, { ombre: true, garder: ['planches', 'tissu'], graine: 7 }), haut = mobile(q => { greement(q, V); }, { ombre: true, garder: ['tissu', 'planches'], graine: 8 }), BR = .62;
  const livres = mobile(q => { q.pousse(MAT, 0, 0, BR); q.pousse(0, 6.35, .3); livreVoile(q, 9.6, 6.6, true); q.tire(); q.pousse(0, 11.75, .22); livreVoile(q, 5.0, 2.7, false, 3); q.tire(); for (const [y, l] of [[9.72, 4.6], [3.0, 4.6], [13.15, 2.4], [10.38, 2.4]]) { perche(q, A.bois, [-l, y, .05], [l, y, .05], .085, .085, 'lisse', 7); for (const s of [-1, 1]) q.boule('lisse', A.or, .12, s * l, y, .05, { n: 7 }); } V.pose(q, (u, v) => [(v - .5) * .42 + .1, 9.6 - u * 8.2, 1.5 - .6 * abs(u - .45)], 16, 2, A.rouge, u => .2 + 1.6 * max(0, u - .7), 2.2); q.tire(); }, { ombre: true, garder: ['tissu'], graine: 9 });
  /* l'équipage */
  const MARIN = { p: 1, c: A.pageC, bande: A.marine, bande2: A.marine, bas: A.marine, long: 1, pieds: A.boisF, manche: 'longue' };
  const gens = mobile(q => {
    q.pousse(-5.15, 2.98, 0); q.cyl('lisse', A.boisF, .06, .09, .5, 8, .36, -.12, 0); tore(q, 'lisse', A.bois, .3, .035, .42, .5, 0, { ry: PI / 2, n: 18 }); for (let i = 0; i < 4; i++) { const a = i * PI / 4; barre(q, 'lisse', A.or, [.42, .5 - sin(a) * .42, -cos(a) * .42], [.42, .5 + sin(a) * .42, cos(a) * .42], .03); } q.tire();
    quidam(q, -5.0 - .1, 2.72, 0, PI / 2, { md: [-.14, .2, .27], mg: [.14, .2, .27], pd: [-.11, .045, -.03, 0, .3], pg: [.11, .045, .05, 0, .3], h: .34 }, { p: 0, cv: 'blanc', coif: 'couronne', barbe: 'courte', chapeau: null, surtete: COIFFES.tricorne(A.marine), veste: A.marine, c: A.pageC, bas: A.page, long: 1, pieds: A.noir, bouche: 'rit', dos: cape(A.cuir, .3) });
    quidam(q, 1.9, 1.62, .15, .5, 'tailleur', { enfant: 1, p: 2, cv: 'roux', coif: 'tresses', c: '#3a9f8a', bas: A.marine, long: 1, bouche: 'sourire', yeux: 'ronds' }); q.pousse(2.02, 1.86, .34, .5, 1, -.5); for (const s of [-1, 1]) q.boite('lisse', A.page, .13, .025, .17, s * .066, 0, 0, 0, 0, s * .22); q.tire(); // l'enfant lit au pied du mât
    quidam(q, 5.35, 2.03, .05, PI / 2 + .1, { md: [-.05, .3, .3], mg: [.06, .3, .16], vise: [-.1, .62, 2] }, { ...MARIN, p: 3, cv: 'noir', coif: 'queue', surtete: COIFFES.foulard(A.rouge), tient: r => { r.cyl('lisse', A.or, .045, .03, .42, 8, 0, -.21, .1, { rx: PI / 2 }); } });
    quidam(q, .9, 3.6, 1.38, PI + .15, { libre: 1, h: .5, md: [-.13, 1.02, .16], mg: [.14, .8, .18], pd: [-.1, .3, .1], pg: [.1, .06, .16], t: [.5, -.4] }, { ...MARIN, p: 4, cv: 'brun', coif: 'court', c: A.rouge, bande: A.pageC, bande2: A.pageC }); tonneau(q, -1.9, 1.33, -.7, .24, .56); tonneau(q, -1.4, 1.33, -.95, .24, .56);
  }, { ombre: true, garder: ['planches'], graine: 10 });
  const vigie = acteur({ ...MARIN, c: A.rouge, bande: A.pageC, bande2: A.pageC, p: 5, cv: 'blond', coif: 'queue', surtete: COIFFES.foulard(A.or), bouche: 'crie', tient: r => { r.cyl('lisse', A.or, .05, .032, .46, 8, 0, -.23, .1, { rx: PI / 2 }); } }, { s: 1.1 }); vigie.g.position.set(MAT + .3, 10.3, .28);
  G.add(corps, haut, livres, gens, V.maille(), vigie.g);
  const ec = mobile(q => { gerbe(q, 5.0, .02, 0, 1.25, .8, { n: 30, h: .28, graine: 5 }); for (const s of [-1, 1]) for (let i = 0; i < 46; i++) { const x = 5.2 - i * .245, r = .1 + .09 * hach(i, s); q.boule('lisse', i % 4 ? A.ecume : '#cfeef5', r, x, -.03, s * (demi(min(5.6, x)) * .96 + .06 + .012 * i + .1 * hach(i, s + 3)), { n: 6, sy: .5, sx: 1.9 }); } }, { graine: 11 }); const Q = ancre(k); Q.add(ec);
  const T = new THREE.Group(); T.add(G, Q);
  const y0 = G.position.y, r0 = G.rotation.y;
  return { groupe: T, maj(t) { G.rotation.set(.028 * sin(t * .8), r0, .03 * sin(t * .62 + 1), 'YXZ'); G.position.y = y0 + .1 * sin(t * .62) + .03; ec.scale.set(1 + .03 * sin(t * 1.3), 1 + .25 * sin(t * 1.24), 1 + .04 * sin(t * 1.1)); vigie.place(pose('debout', { md: [-.05, .39, .28], mg: [.24, .4 + .1 * sin(t * 5), .1], coude: [null, [1, .3, 0]], vr: .5 * sin(t * .4), t: [0, 0] })); } };
}
