/* LE TEMPLE DORIQUE SUR SON ROCHER. Six colonnes en façade, neuf sur le flanc (un vrai temple en a plutôt douze ou treize : flanc raccourci).
   Pas de base sous les colonnes, vingt cannelures, trois marches, triglyphes bleus, bandeau rouge, fronton peint. Repère : centre du temple, façade vers +z. */
import { C, Kit, dorique, gradins, rev, revG, geo, nappe, barre, marches, vase, gens, caillou, disque, tourne, feuillage, allege, PI, TAU, sin, cos, atan2, hypot, max, min } from './communs.js';
import { ACRO, duTemple, rocher } from './plan.js';
import { respire } from '../../socle/respire.js';
const E = .9, NX = 6, NZ = 9, HX = E * (NX - 1) / 2, HZ = E * (NZ - 1) / 2, R = .195, HC = 2.35, YS = .48;
export const HAUT = YS + HC + .32 + .34 + .2;
export function temple(k) {
  const M = C.marbre, M2 = C.marbre2, sx = HX + .27, sz = HZ + .27; k.varie = .035;
  for (const [i, e] of [[0, .46], [1, .23], [2, 0]]) k.boite(i ? 'lisse' : 'pierre', i ? M : M2, 2 * (sx + e), YS / 3 + (i ? 0 : .5), 2 * (sz + e), 0, i * YS / 3 - (i ? 0 : .5), 0); // les trois marches
  for (let i = 0; i < NX; i++) for (const s of [-1, 1]) dorique(k, -HX + i * E, YS, s * HZ, HC, R); for (let j = 1; j < NZ - 1; j++) for (const s of [-1, 1]) dorique(k, s * HX, YS, -HZ + j * E, HC, R);
  /* entablement : architrave lisse, filet rouge, frise de triglyphes et métopes, corniche à mutules */
  const y0 = YS + HC, ax = HX + .17, az = HZ + .17; cadre(k, 'lisse', M, ax, az, .36, .3, y0); cadre(k, 'lisse', C.rouge, ax + .025, az + .025, .4, .045, y0 + .29); cadre(k, 'lisse', '#c8321c', ax - .015, az - .015, .33, .34, y0 + .33);
  for (const s of [-1, 1]) { for (let i = 0; i < NX; i++) collier(k, -HX + i * E, s * HZ); for (let j = 1; j < NZ - 1; j++) collier(k, s * HX, -HZ + j * E); }
  const T = (n, L, f) => { for (let i = 0; i <= n; i++) f(-L + 2 * L * i / n, i); }, nf = 2 * (NX - 1), nl = 2 * (NZ - 1);
  const tri = (x, z, ry) => k.dans(x, y0 + .335, z, ry, 1, () => { k.boite('lisse', C.bleu, .19, .3, .05, 0, 0, .01); for (const u of [-.064, 0, .064]) k.boite('lisse', C.bleuC, .034, .27, .02, u, .005, .032); k.boite('lisse', C.bleu, .2, .035, .065, 0, .3, .01); k.boite('lisse', C.bleu, .19, .03, .035, 0, -.075, .02); if (!allege()) for (let q = 0; q < 6; q++) k.boite('lisse', M, .016, .025, .02, -.08 + q * .032, -.1, .025); });
  T(nf, ax - .1, x => { tri(x, az, 0); tri(x, -az, PI); }); T(nl, az - .1, z => { tri(ax, z, PI / 2); tri(-ax, z, -PI / 2); });
  for (let i = 0; i < nf; i++) { const x = (-1 + (2 * i + 1) / nf) * (ax - .1); k.dans(x, y0 + .37, az - .01, 0, 1, () => { k.boite('lisse', i % 2 ? '#b8442e' : '#c65a3a', .235, .26, .012, 0, 0, 0); metope(k, i); }); }
  const yc = y0 + .68; gradins(k, 'lisse', M, [[ax - .02, az - .02, 0], [ax + .05, az + .05, 0], [ax + .05, az + .05, .04], [ax + .24, az + .24, .06], [ax + .24, az + .24, .17], [ax + .2, az + .2, .19], [ax - .3, az - .3, .19]], 0, yc, 0);
  T(nf * 2, ax - .06, x => { for (const s of [-1, 1]) k.boite('lisse', C.bleu, .13, .03, .16, x, yc + .025, s * (az + .13)); }); T(nl * 2, az - .06, z => { for (const s of [-1, 1]) k.boite('lisse', C.bleu, .16, .03, .13, s * (ax + .13), yc + .025, z); });
  /* toit de tuiles et frontons */
  const yt = yc + .19, w = ax + .26, h = w * .275, lz = az + .2, a = atan2(h, w), L = hypot(h, w);
  for (const s of [-1, 1]) { k.dans(s * w / 2, yt + h / 2, 0, 0, 1, () => k.boite('lisse', '#a9472a', L + .04, .07, 2 * lz, 0, -.04, 0, 0, 0, -s * a)); toiture(k, s, w, h, lz, yt); }
  k.boite('lisse', C.cuite2, .16, .09, 2 * lz - .1, 0, yt + h + .02, 0); for (let i = -9; i <= 9; i++) k.boule('lisse', C.cuite, .07, 0, yt + h + .1, i * lz / 9.6, { n: 6, sy: 1.1, sx: .8 }); // faîtage
  for (const s of [-1, 1]) k.dans(0, yt, s * (az - .02), s > 0 ? 0 : PI, 1, () => {
    k.plaque('lisse', M, [[-w + .1, 0], [w - .1, 0], [0, h - .02]], .16, 0, 0, -.1); const q = w - .52, H = h * q / w; k.plaque('lisse', C.bleu, [[-q, .03], [q, .03], [0, H]], .03, 0, .02, .0);
    for (const v of [-1, 1]) { k.boite('lisse', M, L + .06, .085, .34, v * w / 2, h / 2 - .02, .09, 0, 0, -v * a); k.boite('lisse', C.rouge, L - .1, .035, .02, v * (w / 2 - .02), h / 2 - .045, .265, 0, 0, -v * a); k.boite('lisse', M2, L + .1, .07, .3, v * w / 2, h / 2 + .055, .13, 0, 0, -v * a); for (let i = 1; i < 12; i++) { const u = i / 12; k.boite('lisse', i % 2 ? C.bleu : C.rouge, .05, .045, .012, v * w * u, h * (1 - u) + .075, .285, 0, 0, -v * a); } }
    if (s > 0) sculptures(k, q, H);
    palmette(k, 0, h + .1, .12, .62); for (const v of [-1, 1]) palmette(k, v * (w - .06), .06, .12, .42);
  });
  for (let j = 0; j <= nl; j++) for (const s of [-1, 1]) k.dans(s * (w + .01), yt + .02, -lz + .12 + (2 * lz - .24) * j / nl, s * PI / 2, .22, () => palmette(k, 0, 0, 0, 1)); // antéfixes
  cella(k, y0);
}
/* filets peints au gorgerin des colonnes */
const collier = (k, x, z) => { for (const [c, y, r] of [[C.rouge, .3, .163], [C.bleu, .235, .165]]) k.cyl('lisse', c, r, r, .04, 14, x, YS + HC - y, z); };
const cadre = (k, m, c, ax, az, e, h, y) => { for (const s of [-1, 1]) { k.boite(m, c, 2 * ax, h, e, 0, y, s * (az - e / 2)); k.boite(m, c, e, h, 2 * (az - e) + .02, s * (ax - e / 2), y, 0); } };
function toiture(k, s, w, h, lz, y) { // rangs de tuiles plates et couvre-joints ronds, posés du faîte à la rive
  const n = allege() ? 14 : 26, P = [], a = atan2(h, w), L = hypot(h, w), rang = allege() ? 3 : 7;
  for (let r = 0; r < rang; r++) k.dans(s * w * (r + .5) / rang, y + h * (1 - (r + .5) / rang) + .035, 0, 0, 1, () => k.boite('lisse', r % 2 ? '#c9603a' : '#c05632', L / rang + .05, .035, 2 * lz + .02, 0, 0, 0, 0, 0, -s * (a - .05)));
  for (let i = 0; i <= n; i++) { const z = -lz + .04 + (2 * lz - .08) * i / n; barre(k, 'lisse', i % 3 ? '#d2693f' : '#bd5430', [s * .04, y + h + .06, z], [s * (w + .05), y + .06, z], .07, .06); } void P;
}
function metope(k, i) { // petites figures claires sur fond rouge, simples et sans sujet guerrier : cheval, char, vase, rameau
  const c = C.marbre, q = i % 5; if (q === 0 || q === 3) { k.boule('lisse', c, .04, -.01, .125, .02, { n: 8, sx: 1.75, sz: .5 }); barre(k, 'lisse', c, [.045, .125, .02], [.078, .205, .02], .03, .034); barre(k, 'lisse', c, [.07, .205, .022], [.112, .182, .022], .024, .024); for (const [x, e] of [[-.07, -.012], [-.05, .012], [.035, -.008], [.05, .022]]) barre(k, 'lisse', c, [x, .11, .02], [x + e, .012, .02], .013); barre(k, 'lisse', c, [-.075, .13, .02], [-.1, .07, .02], .014); } else if (q === 1) { rev(k, 'lisse', c, [[.02, .03], [.055, .1], [.03, .17], [.045, .21]], 8, 0, 0, .01, { sz: .5 }); } else if (q === 2) { for (const x of [-.045, .045]) figure(k, x, .02, .02, .21); } else { figure(k, 0, .015, .02, .23); }
}
function figure(k, x, y, z, h, c = C.marbre, bras = 0) { // personnage drapé : plis, épaules, bras, chevelure
  k.dans(x, y, z, 0, h, () => { rev(k, 'lisse', c, [[.15, 0], [.12, .3], [.105, .5], [.14, .7], [.115, .77], [.04, .8]], 8, 0, 0, 0, { sz: .62 }); if (bras) { for (let i = -2; i < 3; i++) barre(k, 'lisse', '#dcc79a', [i * .058, .02, .1 - .014 * i * i], [i * .035, .46, .07 - .008 * i * i], .018); k.boite('lisse', C.or, .22, .025, .15, 0, .49, 0); for (const s of [-1, 1]) { const leve = bras === s; barre(k, 'lisse', c, [s * .125, .73, 0], leve ? [s * .25, .78, .05] : [s * .17, .5, .03], .05); barre(k, 'lisse', c, leve ? [s * .25, .78, .05] : [s * .17, .5, .03], leve ? [s * .29, .98, .06] : [s * .1, .4, .11], .042); } } k.boule('lisse', c, .075, 0, .885, .01, { n: 8, sy: 1.15 }); k.boule('lisse', bras ? '#c98a4a' : c, .08, 0, .91, -.015, { n: 7 }); });
}
/* personnage étendu dans l'angle du fronton, tête vers le milieu */
function etendu(k, x, y, z, s, h, c) { k.pousse(x, y + .09 * h, z, 0, 1, 0, s * 1.22); figure(k, 0, -.45 * h, 0, h, c, s); k.tire(); }
function sculptures(k, q, H) { // au tympan : une déesse debout, des personnages drapés assis puis allongés, deux chevaux aux angles
  k.pousse(0, .05, .1); figure(k, 0, 0, .03, H * .9, C.marbre, 1); barre(k, 'metal', C.or, [H * .27, 0, .08], [H * .27, H * .82, .08], .02);
  for (const s of [-1, 1]) { figure(k, s * .4, 0, .02, H * .72, C.marbre, s); figure(k, s * .74, 0, .02, H * .58, '#f0dcb2', -s); k.dans(s * 1.08, 0, .02, 0, 1, () => { figure(k, 0, .07, -.01, H * .4, C.marbre, -s); k.boite('lisse', C.marbre, .15, .09, .2, 0, .03, .02); k.boite('lisse', C.marbre2, .24, .07, .13, 0, 0, 0); }); etendu(k, s * 1.55, .03, .03, s, H * .62, '#f0dcb2'); }
  k.tire();
}
export function palmette(k, x, y, z, s = 1, c = C.or) { k.dans(x, y, z, 0, s, () => { k.boite('lisse', C.rouge, .34, .1, .16, 0, 0, 0); for (let i = -3; i <= 3; i++) { const a = i * .42, l = .62 - .05 * abs(i); k.boule('lisse', i % 2 ? C.bleu : c, l * .5, sin(a) * l * .52, .1 + cos(a) * l * .5, 0, { n: 7, sx: .2, sz: .16, rz: -a }); } }); }
const { abs } = Math;
function cella(k, y0) { // la maison de la divinité : murs, vestibule à deux colonnes, grande porte ouverte sur une statue dorée
  const w = HX - .72, d = HZ - 1.05, h = HC + .05, zf = d - .95, m = C.marbre2, e = .2; k.pousse(0, YS, 0);
  k.boite('pierre', m, e, h, 2 * d, -w, 0, 0); k.boite('pierre', m, e, h, 2 * d, w, 0, 0); k.boite('pierre', m, 2 * w, h, e, 0, 0, -d + .1); for (const s of [-1, 1]) { k.boite('lisse', C.marbre, .3, h, .3, s * w, 0, d - .1); k.boite('lisse', C.marbre, .38, .14, .38, s * w, h - .14, d - .1); }
  /* murs peints : soubassement rouge, filet d'or, frise bleue sous le plafond */
  for (const [c, y, H, g] of [[C.rouge, 0, 1.15, .03], [C.or, 1.15, .06, .04], [C.bleu, h - .42, .34, .03]]) { for (const s of [-1, 1]) k.boite('lisse', c, .02, H, 2 * d - .3, s * (w + .1 + g / 2), y, -.05); k.boite('lisse', c, 2 * w - .1, H, .02, 0, y, -d - g / 2); for (const s of [-1, 1]) if (y < 2) k.boite('lisse', c, w - .5, H, .02, s * (w + .4) / 2, y, d - .95 + .1 + g / 2); }
  const lp = .62, hp = 1.75; for (const s of [-1, 1]) k.boite('pierre', m, w - lp / 2 - .02, h, e, s * (w + lp / 2) / 2, 0, zf); k.boite('pierre', m, lp + .1, h - hp, e, 0, hp, zf); for (const s of [-1, 1]) { k.boite('lisse', C.rouge, .07, hp, .26, s * (lp / 2 + .02), 0, zf); k.dans(s * lp / 2, 0, zf + .1, s * 1.15, 1, () => { k.boite('bois', '#8a5a34', lp / 2, hp - .04, .05, -s * lp / 4, 0, 0); for (const y of [.25, .8, 1.3]) k.boite('metal', C.or, lp / 2 - .04, .05, .02, -s * lp / 4, y, .03); }); } k.boite('lisse', C.rouge, lp + .22, .08, .28, 0, hp, zf); k.boite('lisse', C.bleu, 2 * w, .14, .03, 0, h - .34, zf + .12);
  for (const s of [-1, 1]) dorique(k, s * .42, 0, d - .1, h, .16); k.boite('lisse', '#f0d9ad', 2 * w + .3, .2, 2 * d + .1, 0, h, 0); // plafond
  k.eclat = 1.2; k.boite('lumineux', '#ff9a3a', 1.4, 1.9, .04, 0, .1, zf - 1.1); k.eclat = 2.5; k.dans(0, 0, zf - .7, 0, 1.55, () => { k.boite('lisse', C.marbre, .34, .16, .3); figure(k, 0, .16, 0, .8, C.or, 1); });
  k.tire(); void y0;
}
/* Rocher : terrasse, escalier en deux volées, autel et trépieds, mur de soutien, blocs de calcaire, oliviers accrochés */
export async function acropole(k, ile, F) {
  const Y = ACRO.Y; await respire(); k.dans(ACRO.x, Y, ACRO.z, ACRO.ry, 1, () => { temple(k);
    k.dans(-1.95, 0, HZ + 1.02, 0, 1, () => { k.boite('pierre', C.blond, .72, .42, .44, 0, -.05); k.boite('lisse', C.marbre, .84, .07, .56, 0, .36); F.pose(k, 0, .42, 0, .75); });
  });
  /* escalier : première volée dans l'axe du temple, palier, seconde volée le long du rocher */
  await respire(); const [ax, az] = duTemple(.35, 4.62), y1 = 2.15; await respire(); k.dans(ax, 0, az, ACRO.ry, 1, () => { k.pousse(0, y1, 0); marches(k, 1.5, Y - y1, 1.95, 11, { bas: y1 + .3 }); k.tire(); k.boite('pierre', C.blond, 1.86, y1 + .4, 1.5, 0, -.4, 2.62); k.boite('lisse', C.marbre2, 1.94, .07, 1.58, 0, y1 - .03, 2.62);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (i + .5) / 3; k.boite('pierre', C.blond2, .2, y1 + (Y - y1) * (1 - u) + .55, .66, s * .84, -.3, 1.95 * u); k.boite('lisse', C.marbre, .27, .06, .7, s * .84, y1 + (Y - y1) * (1 - u) + .24, 1.95 * u); }
    k.dans(-.72, y1 + .03, 3.12, 0, 1, () => { trepied(k); F.pose(k, 0, .62, 0, .62); }); k.dans(.72, y1 + .03, 3.12, .25, 1, () => chouette(k)); gens(k, -.1, y1 + .04, 2.35, 2.6, { type: 'long', c: '#fbf1da', c2: C.rouge, p: 1, ch: 0, drap: '#d98a2e', d: 'devant', tient: 'panier' }); });
  await respire(); const [bx, bz] = duTemple(1.28, 7.24), dirx = .985, dirz = .175, ry = PI / 2 - .176; await respire(); k.dans(bx, 0, bz, ry, 1, () => { marches(k, 1.25, y1, 2.7, 12, { bas: .4 }); for (let i = 0; i < 4; i++) { const u = (i + .5) / 4; for (const s of [-1, 1]) { k.boite('pierre', C.blond2, .18, y1 * (1 - u) + .6, .7, s * .7, -.35, 2.7 * u); k.boite('lisse', C.marbre, .25, .06, .72, s * .7, y1 * (1 - u) + .24, 2.7 * u); } } });
  await respire(); for (const s of [-1, 1]) { await respire(); const x = bx + dirx * 2.85 - s * .7 * dirz, z = bz + dirz * 2.85 + s * .7 * dirx; k.dans(x, ile.hauteur(x, z), z, 0, 1, () => { k.boite('pierre', C.blond, .34, .5, .34, 0, -.1); k.boite('lisse', C.marbre, .42, .06, .42, 0, .4); k.dans(0, .46, 0, 0, .62, () => vase(k, 'grecque', C.cuite, { deco: [[.3, .16, C.noir], [.64, .04, C.noir]] })); }); ile.reserver(x, z, .4); }
  /* murs de soutien et parapet au bord du plateau, blocs éboulés */
  const bord = []; await respire(); for (let i = 0; i < 64; i++) { await respire(); const a = i / 64 * TAU; let r = 3; for (let q = 0; q < 60; q++) { await respire(); const [x, z] = [ACRO.x + sin(a) * r, ACRO.z + cos(a) * r]; if (rocher(x, z) > 1.03) break; r += .06; } bord.push([ACRO.x + sin(a) * r, ACRO.z + cos(a) * r, a]); }
  await respire(); bord.forEach(([x, z, a], i) => { const [x2, z2] = bord[(i + 1) % 64], [u, v] = [(x + x2) / 2, (z + z2) / 2], l = hypot(x2 - x, z2 - z); if (hypot(u - ax, v - az) < 1.5) return; k.boite('pierre', i % 2 ? C.blond : C.blond2, l + .05, 1.25, .3, u, Y - .95, v, atan2(-(z2 - z), x2 - x)); k.boite('lisse', C.marbre2, l + .06, .06, .38, u, Y + .28, v, atan2(-(z2 - z), x2 - x)); void a; });
  const r = k.r; await respire(); for (let i = 0; i < 46; i++) { await respire(); const a = i / 46 * TAU + r(-.06, .06); let q = 3; for (; q < 9; q += .08) if (rocher(ACRO.x + sin(a) * q, ACRO.z + cos(a) * q) > 1.28 + .1 * r()) break; const x = ACRO.x + sin(a) * q, z = ACRO.z + cos(a) * q; if (ile.dedans(x, z) < .03 || hypot(x - 4.2, z + 1.8) < 2 || (x > 4 && x < 8.4 && z > -2.4) || x < 1.5) continue; const s = r(.26, .62); caillou(k, i % 3 ? '#c9a27a' : '#b98d68', s, x, ile.hauteur(x, z) + s * .25, z, i, { sy: r(.7, 1.15) }); ile.reserver(x, z, s * .8); }
}
/* la chouette, oiseau d'Athéna, en marbre sur son socle */
function chouette(k) { const c = C.marbre; k.boite('pierre', C.blond, .44, .34, .44, 0, -.02); k.boite('lisse', C.marbre2, .52, .06, .52, 0, .32); k.dans(0, .38, 0, 0, 1, () => { rev(k, 'lisse', c, [[.1, 0], [.17, .1], [.185, .24], [.15, .38], [.13, .42]], 14, 0, 0, 0, { sz: .9 }); k.boule('lisse', c, .17, 0, .5, .01, { n: 13, sy: .86 }); for (const s of [-1, 1]) { k.cyl('lisse', C.marbre2, .078, .078, .03, 14, s * .073, .515, .145, { rx: PI / 2 }); k.boule('lisse', C.or, .046, s * .073, .515, .165, { n: 9, sz: .5 }); k.boule('lisse', C.noir, .022, s * .073, .515, .185, { n: 6, sz: .5 }); k.cone('lisse', c, .05, .11, 5, s * .1, .6, .02, { rz: -s * .3 }); k.boule('lisse', C.marbre2, .1, s * .15, .22, -.02, { n: 9, sy: 1.9, sx: .5, sz: 1.2 }); for (let i = -1; i < 2; i++) k.boule('lisse', C.orF, .022, s * .06 + i * .03, .012, .14, { n: 5, sz: 1.6 }); } k.cone('lisse', C.orF, .03, .08, 5, 0, .5, .17, { rx: 2.5 }); for (let r = 0; r < 4; r++) for (let i = 0; i < 4 - r % 2; i++) k.boite('lisse', C.marbre2, .03, .035, .02, (i - (3 - r % 2) / 2) * .06, .12 + r * .06, .163 - .006 * Math.abs(r - 1.5)); }); }
export function trepied(k, c = C.bronze) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; barre(k, 'metal', c, [cos(a) * .2, 0, sin(a) * .2], [cos(a) * .13, .52, sin(a) * .13], .03); } rev(k, 'metal', c, [[.03, .44], [.14, .48], [.2, .58], [.22, .62], [.19, .62], [.1, .54]], 12); k.tore('metal', c, .165, .012, 0, .3, 0, { rx: PI / 2, n: 14 }); }
