/* LE PHARE : la grande bobine à haute tension. Socle de brique (salle des machines), gros enroulement primaire en bas,
   longue bobine secondaire à fil fin, tore de métal au sommet ; quatre petites bobines et quatre tiges reliées au sol. */
import { L } from './plan.js';
import { C, rev, bloc, tourne, barre, tige, nappe, PI, sin, cos, round, allege } from './communs.js';
import { respire } from '../../socle/respire.js';
const OCT = R => Array.from({ length: 8 }, (_, i) => { const a = (i + .5) * PI / 4; return [sin(a) * R, cos(a) * R]; }), SOL = .34, TOIT = 2.86; // terrasse, dalle du toit
export const TORE = 9.35;
/* Enroulement : n tours de tube entre deux rayons */
const spire = (k, m, c, r0, r1, y0, y1, n, e, pas = 26) => { const N = round(n * pas); k.tube(m, c, Array.from({ length: N + 1 }, (_, i) => { const u = i / N, a = u * n * 2 * PI, r = r0 + (r1 - r0) * u; return [sin(a) * r, y0 + (y1 - y0) * u, cos(a) * r]; }), e, N, 7); };
/* Fil fin : profil ondulé, un tour par ondulation */
const filFin = (k, c, r, y0, y1, n, cotes = 26, x = 0, z = 0) => { if (allege()) n = n >> 1; const e = (y1 - y0) / n, P = []; for (let i = 0; i < n; i++) P.push([r, y0 + i * e], [r + e * .42, y0 + (i + .5) * e]); P.push([r, y1]); rev(k, 'metal', c, P, cotes, x, 0, z); };
function isolateur(k, x, y, z, h, r = .09, n = 4) { const P = [[r * .5, 0]]; for (let i = 0; i < n; i++) P.push([r * 1.25, (i + .25) * h / n], [r * .7, (i + .75) * h / n]); P.push([r * .5, h]); rev(k, 'lisse', C.ceram, P, 11, x, y, z); }
function fenetre(k, w, h, allume) { // baie cintrée, cadre de laiton, petits bois d'acier
  const r = w / 2, arc = (R, H) => [[-R, 0], [R, 0], ...Array.from({ length: 11 }, (_, i) => [cos(i / 10 * PI) * R, H - r + sin(i / 10 * PI) * R])]; k.plaque('lisse', C.pierre, arc(r + .1, h), .12, 0, 0, .02, { trous: [arc(r, h).reverse()] }); k.eclat = 1.35; k.plaque(allume ? 'lumineux' : 'galet', allume || '#4a78b8', arc(r, h), .02, 0, 0, -.01);
  for (const d of [-w / 6, w / 6]) k.boite('lisse', C.acierF, .025, h - .06, .03, d, 0, .015); for (let i = 1; i < 4; i++) k.boite('lisse', C.acierF, w, .025, .03, 0, h * i / 4.4, .015); k.boite('lisse', C.pierre, w + .28, .07, .17, 0, -.07, .05); k.boite('lisse', C.pierre, .12, .17, .17, 0, h - .06, .04);
}
export function bobine(k, H) {
  const [x, z] = L.bobine; k.pousse(x, H(x, z) + .02, z); k.varie = .035;
  /* terrasse et perron */
  rev(k, 'brique', C.briqueF, [[3.42, -.5], [3.42, SOL - .07]], 40); rev(k, 'pierre', C.pierre, [[3.42, SOL - .08], [3.52, SOL - .06], [3.52, SOL], [2.2, SOL + .005]], 40); rev(k, 'metal', C.laiton, [[3.06, SOL + .004], [3.06, SOL + .02], [2.98, SOL + .02], [2.98, SOL + .004]], 40);
  for (let i = 0; i < 3; i++) k.boite('pierre', C.pierre, 1.9 - i * .06, SOL * (3 - i) / 4 + .3, .3, 0, -.3, 3.5 + i * .27); for (const s of [-1, 1]) { k.boite('brique', C.brique, .34, .62 + .3, .95, s * 1.14, -.3, 3.72); k.boite('pierre', C.pierre, .42, .07, 1.03, s * 1.14, .61, 3.72); k.boule('metal', C.laiton, .15, s * 1.14, .8, 4.0, { n: 14 }); k.cyl('metal', C.laitonF, .06, .1, .1, 10, s * 1.14, .67, 4.0); }
  /* salle des machines : octogone de brique, pilastres aux angles, bandeaux de pierre, corniche */
  const P = OCT(2.42), y0 = SOL, h = TOIT - SOL - .32; bloc(k, 'pierre', C.pierreF, OCT(2.54), .26, 0, y0, 0); bloc(k, 'brique', C.brique, P, h, 0, y0, 0); bloc(k, 'brique', C.briqueC, OCT(2.47), .13, 0, y0 + .62, 0); bloc(k, 'pierre', C.pierre, OCT(2.5), .12, 0, y0 + h - .34, 0);
  tourne(8, (a, i) => { k.pousse(sin(a) * 2.42, y0, cos(a) * 2.42, a); k.boite('brique', C.briqueF, .3, h, .3, 0, 0, -.02); k.boite('pierre', C.pierre, .38, .1, .38, 0, h - .1, -.02); k.boite('metal', C.laiton, .1, .1, .04, 0, h - .32, .14); k.tire(); }, PI / 8);
  tourne(8, (a, i) => { const f = 2.42 * cos(PI / 8); k.pousse(sin(a) * f, y0, cos(a) * f, a); if (!i) porte(k); else if (i !== 4) { k.dans(0, .42, 0, 0, 1, () => fenetre(k, .78, 1.34, i === 1 || i === 7 ? '#ffc46a' : i === 2 || i === 6 ? '#8fd0ff' : null)); } k.tire(); });
  bloc(k, 'pierre', C.pierre, OCT(2.62), .14, 0, TOIT - .34, 0); bloc(k, 'metal', C.laiton, OCT(2.7), .07, 0, TOIT - .2, 0); bloc(k, 'pierre', C.pierre, OCT(2.76), .13, 0, TOIT - .13, 0); bloc(k, 'lisse', C.ardoise, OCT(2.5), .02, 0, TOIT, 0);
  /* garde-corps d'acier et boules de laiton */
  { const Q = OCT(2.6); Q.forEach((p, i) => { const q = Q[(i + 1) % 8]; k.cyl('lisse', C.acierF, .045, .055, .5, 8, p[0], TOIT, p[1]); k.boule('metal', C.laiton, .08, p[0], TOIT + .56, p[1], { n: 9 }); for (const d of [.22, .42]) tige(k, 'lisse', C.acierF, [p[0], TOIT + d, p[1]], [q[0], TOIT + d, q[1]], .018, .018, 5); }); }
  /* enroulement primaire : gros tube de cuivre sur ses peignes de bois */
  rev(k, 'planches', C.boisF, [[2.0, TOIT], [2.0, TOIT + .14], [0, TOIT + .16]], 32); rev(k, 'metal', C.laiton, [[2.0, TOIT + .13], [2.05, TOIT + .13], [2.05, TOIT + .17], [1.96, TOIT + .17]], 32);
  tourne(8, a => { k.pousse(0, 0, 0, a); barre(k, 'bois', C.bois, [0, TOIT + .22, 1.06], [0, TOIT + 1.3, 1.86], .1, .2); tige(k, 'lisse', C.ceram, [0, TOIT + .14, 1.72], [0, TOIT + 1.08, 1.72], .06, .05, 8); k.tire(); }, PI / 8);
  spire(k, 'metal', C.cuivre, 1.2, 1.94, TOIT + .36, TOIT + 1.42, 5, .115);
  /* bobine secondaire : isolateur, long enroulement de fil fin, colliers */
  isolateur(k, 0, TOIT + .14, 0, .56, .72, 3); const b0 = TOIT + .7, b1 = TORE - .72; rev(k, 'metal', C.laiton, [[.74, b0 - .08], [.8, b0 - .06], [.8, b0 + .02], [.6, b0 + .03]], 26); filFin(k, C.cuivre, .57, b0, b1, 96); for (const u of [0, .333, .667, 1]) rev(k, 'lisse', C.ceram, [[.59, -.045], [.665, -.03], [.665, .03], [.59, .045]], 26, 0, b0 + (b1 - b0) * u, 0);
  isolateur(k, 0, b1 + .02, 0, .3, .5, 2);
  /* tore de métal, coupe et boule du sommet */
  rev(k, 'metal', C.acierC, Array.from({ length: 25 }, (_, i) => { const a = -PI + i / 24 * 2 * PI; return [1.36 + cos(a) * .5, TORE + sin(a) * .5]; }), 48); rev(k, 'metal', C.laiton, [[.5, TORE - .42], [1.05, TORE - .16], [1.05, TORE - .1], [0, TORE - .1]], 32); rev(k, 'metal', C.laiton, [[1.05, TORE + .06], [.9, TORE + .16], [.32, TORE + .22], [.16, TORE + .5], [0, TORE + .5]], 32); rev(k, 'metal', C.cuivreC, [[1.845, TORE - .06], [1.885, TORE - .03], [1.885, TORE + .03], [1.845, TORE + .06]], 48); k.boule('metal', C.acierC, .27, 0, TORE + .72, 0, { n: 20 });
  /* quatre petites bobines sur leurs tourelles, quatre tiges de terre */
  for (const s of [-1, 1]) for (const t of [-1, 1]) petite(k, s * 2.85, t * 2.32); for (const t of TIGES) terre(k, ...t);
  /* transformateurs de part et d'autre du perron, barres de cuivre */
  for (const s of [-1, 1]) { k.pousse(s * 1.62, SOL, 2.72, s * .32); k.boite('lisse', C.acierF, .72, .1, .52); k.boite('lisse', C.acier, .62, .62, .42, 0, .1); for (let i = 0; i < 6; i++) k.boite('lisse', C.acierF, .035, .46, .1, -.24 + i * .096, .18, .24); k.boite('lisse', C.acierF, .68, .05, .48, 0, .72); for (const d of [-.18, 0, .18]) { isolateur(k, d, .76, 0, .24, .055, 3); k.boule('metal', C.cuivre, .04, d, 1.03, 0, { n: 7 }); } tige(k, 'metal', C.cuivre, [-.18, 1.03, 0], [.18, 1.03, 0], .014, .014, 5); k.boite('lisse', C.jaune, .2, .17, .012, -.12, .42, .3); eclair(k, -.12, .425, .31, .16); k.tire(); }
  k.tire();
}
export function eclair(k, x, y, z, h, c = C.noir) { k.plaque('lisse', c, [[.12, 1], [.62, 1], [.42, .62], [.72, .62], [.2, 0], [.34, .46], [.06, .46]].map(([a, b]) => [(a - .4) * h, b * h]), .012, x, y, z); }
function porte(k) { const w = .86, h = 1.42, r = w / 2, arc = (R, H) => [[-R, 0], [R, 0], ...Array.from({ length: 11 }, (_, i) => [cos(i / 10 * PI) * R, H - r + sin(i / 10 * PI) * R])]; k.plaque('pierre', C.pierre, arc(r + .16, h), .2, 0, 0, .06, { trous: [arc(r, h).reverse()] }); k.plaque('planches', C.bleuF, arc(r, h), .05, 0, 0, .02); k.boite('lisse', C.acierF, .03, h - .12, .03, 0, 0, .055); for (const s of [-1, 1]) { for (const y of [.2, .82]) k.boite('metal', C.laiton, .34, .045, .02, s * .23, y, .055); k.boule('metal', C.laiton, .035, s * .07, .58, .08, { n: 8 }); } k.eclat = 1.5; k.boule('lumineux', C.lueur, .075, 0, h + .34, .2, { n: 10 }); k.tore('metal', C.laiton, .1, .018, 0, h + .34, .2, { n: 14 }); }
export const TIGES = [[-4.5, .3, 7.5], [4.5, .3, 7.5], [-2.7, -3.35, 8.3], [2.7, -3.35, 8.3]];
/* Tige reliée au sol : pied de brique, mât d'acier, boule de laiton, tresse de cuivre qui descend dans une plaque enterrée */
function terre(k, x, z, h) {
  k.boite('brique', C.briqueF, .56, .62, .56, x, -.25, z); k.boite('pierre', C.pierre, .64, .08, .64, x, .37, z); k.cyl('lisse', C.acierF, .05, .1, h - .55, 9, x, .45, z); for (let i = 1; i < 6; i++) rev(k, 'metal', C.laiton, [[.085, -.03], [.1, 0], [.085, .03]], 9, x, .45 + (h - .6) * i / 6, z); k.cone('metal', C.laiton, .07, .34, 9, x, h - .16, z); k.boule('metal', C.laiton, .14, x, h + .1, z, { n: 14 });
  k.pousse(x, 0, z); tige(k, 'metal', C.cuivre, [.1, h - .4, .06], [.13, .42, .08], .02, .02, 5); tige(k, 'metal', C.cuivre, [.13, .44, .08], [.36, .02, .3], .024, .024, 5); k.boite('metal', C.cuivreF, .24, .03, .24, .4, -.02, .33); for (const [w, y] of [[.3, .2], [.2, .13], [.1, .06]]) k.boite('metal', C.laiton, w, .028, .015, 0, y - .02, .286); k.boite('metal', C.laiton, .028, .1, .015, 0, .2, .286); k.tire(); // le symbole « terre »
}
export const PETITES = { r: .42, y: 3.42 };
function petite(k, x, z) { k.pousse(x, 0, z); rev(k, 'brique', C.brique, [[.74, -.5], [.74, .78]], 20); rev(k, 'pierre', C.pierre, [[.74, .76], [.83, .8], [.83, .9], [0, .91]], 20); rev(k, 'planches', C.boisF, [[.52, .9], [.52, .97], [0, .98]], 18); spire(k, 'metal', C.cuivreC, .4, .52, 1.04, 1.34, 3, .05, 18); isolateur(k, 0, .97, 0, .2, .2, 2); filFin(k, C.cuivre, .2, 1.16, 3.06, 40, 16); for (const y of [1.16, 3.06]) rev(k, 'lisse', C.ceram, [[.2, -.04], [.25, 0], [.2, .04]], 14, 0, y, 0); k.cyl('lisse', C.ceram, .08, .1, .2, 10, 0, 3.06, 0); k.add('metal', nappe((u, v) => { const a = u * 2 * PI, b = v * 2 * PI, R = PETITES.r + cos(b) * .15; return [sin(a) * R, PETITES.y + sin(b) * .15, cos(a) * R]; }, 24, 10), C.acierC); rev(k, 'metal', C.laiton, [[.12, 3.26], [.32, 3.38], [.32, 3.44], [.1, 3.5], [0, 3.58]], 16); k.tire(); }
/* Arcs : du tore vers les tiges ; les plus petits, des petites bobines vers le grand enroulement */
export async function eclairs(A, k, H) {
  const [x, z] = L.bobine; k.pousse(x, H(x, z) + .02, z); let g = 1;
  await respire(); for (const [tx, tz, h] of TIGES) { await respire(); const l = Math.hypot(tx, tz), a = [tx / l * 1.84, TORE + .12, tz / l * 1.84], b = [tx, h + .16, tz], av = tz > 0, p = [av ? .9 : .62, av ? .7 : .5]; A.poser(k, a, b, { r: .034, amp: p[0], graine: ++g, force: 2.3 }); if (av) A.poser(k, [a[0], a[1] - .3, a[2] + .3], b, { r: .022, amp: p[1] * 1.3, graine: ++g, c: '#a08cff', force: 1.9 });
    for (const [u, dx, dy, dz] of av ? [[.35, .7, 1, .7], [.62, .45, -1, .9]] : [[.45, .4, .9, -.3]]) { await respire(); const m = a.map((v, i) => v + (b[i] - v) * u), s = Math.sign(tx); A.poser(k, m, [m[0] + s * dx, m[1] + dy, m[2] + dz], { r: .02, amp: .4, graine: ++g + 20, n: 14, mere: [u, g - (av ? (u < .5 ? 2 : 3) : 1), p[0]] }); } }
  await respire(); for (const s of [-1, 1]) A.poser(k, [s * 1.0, TORE + .55, .75], [s * 1.75, TORE + 1.5, 1.1], { r: .018, amp: .35, graine: ++g, n: 14 });
  k.tire();
}
