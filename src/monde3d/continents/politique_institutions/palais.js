/* LE PALAIS DE L'ASSEMBLÉE : corps central à portique et fronton sculpté, tambour à colonnes, coupole de cuivre dont le devant est vitré
   (on y voit l'hémicycle), lanternon doré, deux ailes et deux pavillons d'angle. Repère : centre du palais, y = 0 sur la terrasse. */
import { massif, C, rev, gradins, nappe, colonne, pilastre, corniche, bandeau, soubassement, baie, porte, fronton, balustrade, marches, statue, epi, surMur, tourne, mansart, disque, Kit, habitant, allure, PI, sin, cos, round } from './communs.js';
import { feuillage } from '../../socle/nature.js';
import { allege } from '../../socle/index.js';
export const TAMBOUR = { z: -.45, sol: 5.05, R: 2.02 };
export function palais(k, D) {
  k.eclat = 1.6; k.varie = .035;
  /* --- ailes --- */
  for (const s of [-1, 1]) k.dans(s * 3.95, 0, -.35, 0, 1, () => { const l = 2.7, p = 3.3, f = p / 2;
    soubassement(k, l, p, .6); k.boite('pierre', C.blond, l, 1.45, p, 0, .55, 0); k.boite('lisse', C.blond, l, 1.5, p, 0, 1.98, 0); bandeau(k, l, p, 1.98, { e: .07, h: .1 });
    k.dans(0, 0, f, 0, 1, () => { for (let i = 0; i < 3; i++) { const x = (i - 1) * .84; baie(k, x, .78, .4, .98, { arc: true, allume: i === 1 }); baie(k, x, 2.24, .36, .72, { fronton: i === 1 ? 'tri' : 'plat', balcon: i === 1, vitre: C.vitreC }); } for (const x of [-1.27, -.42, .42, 1.27]) { pilastre(k, x, 2.08, 1.36, .15); k.boite('pierre', C.blond2, .2, 1.4, .06, x, .58, .03); } });
    corniche(k, l, p, 3.44, { s: .16, h: .24, dents: true }); k.dans(0, 3.68, 0, 0, 1, () => { balustrade(k, -l / 2, f + .02, l / 2, f + .02, 0, 0, { h: .32, pas: .17, milieu: 5 }); mansart(k, l + .1, p - .3, .62, 0, { c: C.cuivre, faite: C.cuivreF, pente: .5, fleche: .3, z: -.1 }); });
  });
  /* --- pavillons d'angle à dôme carré --- */
  for (const s of [-1, 1]) k.dans(s * 6.05, 0, -.2, 0, 1, () => { const l = 1.75, p = 3.6, f = p / 2;
    soubassement(k, l, p, .6); k.boite('pierre', C.blond, l, 1.45, p, 0, .55, 0); k.boite('lisse', C.blond, l, 1.95, p, 0, 1.98, 0); bandeau(k, l, p, 1.98, { e: .07, h: .1 });
    const face = (w) => { for (const x of [-1, 1]) { pilastre(k, x * (w / 2 - .15), .62, 1.36, .22); pilastre(k, x * (w / 2 - .15), 2.08, 1.8, .22); } };
    k.dans(0, 0, f, 0, 1, () => { face(l); baie(k, 0, .72, .56, 1.12, { arc: true, allume: true }); baie(k, 0, 2.2, .5, 1.05, { arc: true, balcon: true, vitre: C.vitreC });  for (const i of [-2, -1, 0, 1, 2]) k.boule('metal', C.or, .05, i * .16, 3.56 - .05 * (2 - Math.abs(i)), .03, { n: 7 }); });
    k.dans(s * l / 2, 0, 0, s * PI / 2, 1, () => { face(p); for (const x of [-.85, 0, .85]) { baie(k, x, .78, .4, .98, { arc: true, allume: x === 0 }); baie(k, x, 2.24, .36, .85, { fronton: 'plat', vitre: C.vitreC }); } });
    corniche(k, l, p, 3.88, { s: .18, h: .26, dents: true });
    const L = [], H = 1.35; for (let i = 0; i <= 9; i++) { const a = i / 9 * 1.28, q = cos(a); L.push([(l / 2 - .05) * q + .06, (p / 2 - .25) * (.25 + .75 * q) - (1 - q) * .25, .16 + H * sin(a) / sin(1.28)]); }
    k.boite('lisse', C.clair, l - .04, .2, p - .3, 0, 4.1, -.05); gradins(k, 'ardoise', C.cuivre, L, 0, 4.12, -.05); const h = L.at(-1); gradins(k, 'lisse', C.or, [[h[0] - .02, h[1] - .02, 0], [h[0] + .07, h[1] + .07, .03], [h[0] + .07, h[1] + .07, .1], [h[0] - .02, h[1] - .02, .13]], 0, 4.12 + h[2] - .02, -.05); k.boite('lisse', C.cuivreF, h[0] * 2, .08, h[1] * 2, 0, 4.12 + h[2], -.05); // arêtes et œil-de-bœuf
    for (const a of [-1, 1]) for (const b of [-1, 1]) k.tube('lisse', C.cuivreC, L.map(q => [a * q[0], 4.12 + q[2], -.05 + b * q[1]]), .045, 10, 5);
    k.dans(0, 4.62, f - .42, 0, 1, () => { k.cyl('lisse', C.clair, .29, .29, .5, 18, 0, 0, -.25, { rx: PI / 2 }); k.plaque('lumineux', C.lueur, disque(.18, 16), .02, 0, 0, .26); k.tore('lisse', C.clair, .235, .06, 0, 0, .25, { n: 18 }); k.boite('lisse', C.blanc, .02, .36, .03, 0, -.18, .275); k.boite('lisse', C.blanc, .36, .02, .03, 0, -.01, .275); });
    epi(k, 0, 4.12 + h[2] + .06, -.05, .6); D.mat(k, 0, 5.5, -.6, 1.25, .95, .5, s < 0 ? C.nuitC : C.rouge, C.or, { ry: .25 });
  });
  /* --- corps central --- */
  soubassement(k, 5.3, 4.3, .6, { z: -.35 }); k.boite('lisse', C.blond, 5.2, 2.9, 4.1, 0, .55, -.35); for (const s of [-1, 1]) k.dans(s * 2.6, 0, 1, s * PI / 2, 1, () => { pilastre(k, -.5, .62, 2.85, .24); pilastre(k, .5, .62, 2.85, .24); });
  const zf = 1.7; k.dans(0, .6, zf, 0, 1, () => { for (let i = 0; i < 3; i++) { const x = (i - 1) * 1.48; porte(k, x, .72, 1.55, { c: '#a8322c' }); k.boite('lisse', C.clair, 1.05, .07, .16, x, 1.78, .07); baie(k, x, 2.02, .5, .55, { allume: true, appui: false }); } for (const x of [-2.4, -.74, .74, 2.4]) pilastre(k, x, 0, 2.7, .24); });
  // portique : six colonnes à chapiteau doré sur un perron
  k.boite('pierre', C.soub, 5.5, 1.1, 1.75, 0, -.5, 2.55); k.boite('lisse', C.clair, 5.6, .06, 1.8, 0, .56, 2.56); k.boite('tissu', C.rouge, 1.2, .02, 1.7, 0, .62, 2.6);
  for (let i = 0; i < 6; i++) { const x = (i - 2.5) * .96 + (i < 2 ? -.02 : i > 3 ? .02 : i === 2 ? -.12 : .12); colonne(k, x, .62, 3.05, 2.68, .165, { or: true, n: 16 }); } for (const x of [-2.4, 2.4]) colonne(k, x, .62, 2.3, 2.68, .15, { or: true, n: 12 });
  k.boite('lisse', C.clair, 5.28, .3, 5.45, 0, 3.28, .55); k.boite('lisse', C.nuit, 4.7, .16, .03, 0, 3.35, 3.29); for (let i = 0; i < 13; i++) k.boule('metal', C.or, .045, (i - 6) * .36, 3.43, 3.3, { n: 7, sz: .5 }); corniche(k, 5.28, 5.45, 3.56, { s: .19, h: .26, z: .55, dents: true });
  fronton(k, 5.6, 1.2, .36, 3.82, 3.27); k.plaque('ardoise', C.cuivre, [[-2.78, .02], [2.78, .02], [0, 1.27]], 2, 0, 3.82, 2.2);
  sculptures(k); for (const [x, y, t] of [[-2.55, 3.95, 'livre'], [2.55, 3.95, 'rameau'], [0, 5.12, 'flambeau']]) statue(k, x, y - .02, 3.05, 0, { s: y > 5 ? .8 : .72, tient: t, socle: .22, c: C.or, m: 'metal' });
  // attique et terrasse au pied du tambour
  k.boite('lisse', C.blond, 5, .7, 3.7, 0, 3.8, -.45); for (const s of [-1, 1]) for (const i of [-1, 0, 1]) k.dans(s * 2.5, 4, -.45 + i * 1.1, s * PI / 2, 1, () => k.boite('lisse', C.clair, .7, .32, .05, 0, 0, 0)); corniche(k, 5, 3.7, 4.46, { s: .12, h: .16, z: -.45 });
  for (const s of [-1, 1]) { statue(k, s * 2.25, 4.6, 1.15, s * .3, { s: .72, tient: s < 0 ? 'rameau' : 'livre', socle: .25 }); statue(k, s * 2.25, 4.6, -2, PI - s * .4, { s: .72, tient: 'flambeau', socle: .25 }); balustrade(k, s * 2.42, .95, s * 2.42, -1.8, 4.62, 4.62, { h: .28, pas: .2, bouts: false }); } balustrade(k, -2, -2.2, 2, -2.2, 4.62, 4.62, { h: .28, pas: .2, bouts: false });
  for (const x of [-1.6, -.6, .6, 1.6]) D.poser(k, x, 3.2, 1.98, 0, .42, 1.15, x * x > 1 ? C.nuitC : C.rouge, C.or, { pend: true });
  k.dans(0, 0, 3.43, 0, 1, () => marches(k, 5.5, 5.9, .6, .75, 4, { tapis: 1.2 })); for (const s of [-1, 1]) { k.boite('pierre', C.soub, .5, .95, .85, s * 3.05, -.3, 3.75); k.boite('lisse', C.clair, .58, .07, .93, s * 3.05, .63, 3.75); }
  coupole(k); hemicycle(k);
}
function sculptures(k) { // au tympan : une assemblée de figures debout, livre et rameau en main, en ronde-bosse plate
  k.dans(0, 3.9, 3.49, 0, 1, () => k.etire(1, 1, .4, () => {
    for (const s of [-1, 1]) for (let i = 0; i < 7; i++) k.boule('metal', C.or, .035, s * (.34 + i * .2), .035, .24, { n: 6, sx: 1.5 }); // guirlande au pied des figures
    statue(k, 0, .04, .16, 0, { s: .78, tient: 'livre', socle: .05 }); const F = [[.52, .58, 'livre'], [.92, .47, 'rameau'], [1.28, .37, 'livre'], [1.6, .28, 'rameau']]; for (const s of [-1, 1]) { F.forEach(([x, e, t]) => statue(k, s * x, .04, .1, -s * .35, { s: e, tient: t, socle: .03 })); k.boule('lisse', C.clair, .1, s * 1.9, .13, .08, { n: 9, sx: 1.6 }); }
  }));
}
function coupole(k) {
  const { z, sol, R } = TAMBOUR, y0 = 4.6, y1 = 6.2, n = 16, ouvre = i => Math.min(i, n - i) <= 2, or = C.or; // ouvre : travées vitrées de devant
  k.dans(0, 0, z, 0, 1, () => {
    rev(k, 'pierre', C.blond, [[R + .36, y0 - .1], [R + .36, y0 + .2]], 40); rev(k, 'lisse', C.clair, [[R + .36, y0 + .2], [R + .42, y0 + .22], [R + .42, y0 + .3], [0, y0 + .3]], 40);
    tourne(n, (a, i) => { const b = a + PI / n; surMur(k, R + .2, b, y0 + .28, () => colonne(k, 0, 0, 0, y1 - y0 - .28, .085, { n: 9, or: true })); // seize travées
      if (ouvre(i)) { k.add('vitrage', nappe((u, v) => { const q = a + (u - .5) * 2 * PI / n; return [sin(q) * (R - .12), y0 + .3 + v * (y1 - y0 - .3), cos(q) * (R - .12)]; }, 3, 1), '#ffeccb'); surMur(k, R - .11, b, y0 + .3, () => k.boite('metal', or, .035, y1 - y0 - .3, .035)); if (i % 2 === 0) surMur(k, R - .11, a, y0 + .3, () => k.boite('metal', or, .02, y1 - y0 - .3, .02)); }
      else { rev(k, 'pierre', C.blond, [[R - .1, y0 + .3], [R - .1, y1]], 3, 0, 0, 0, { a0: a - PI / n, a1: a + PI / n }); surMur(k, R - .1, a, y0 + .42, () => baie(k, 0, 0, .36, .95, { arc: true, allume: true })); } });
    k.tore('metal', or, R - .11, .025, 0, y0 + .32, 0, { rx: PI / 2, n: 40 });
    rev(k, 'lisse', C.clair, [[R - .2, y1 - .04], [R + .24, y1 - .02], [R + .24, y1 + .1], [R + .3, y1 + .15], [R + .4, y1 + .2], [R + .4, y1 + .28], [R + .06, y1 + .3]], 48); rev(k, 'lisse', C.clair, [[R + .06, y1 + .28], [R + .06, y1 + .48], [R + .1, y1 + .5], [R + .1, y1 + .56], [R - .1, y1 + .58]], 48); // corniche, attique
    tourne(n, a => surMur(k, R + .3, a + PI / n, y1 + .28, () => { rev(k, 'lisse', C.clair, [[.07, 0], [.03, .05], [.085, .16], [.09, .2], [.02, .22]], 8); k.boule('metal', or, .055, 0, .28, 0, { n: 7 }); }));
    /* la coupole : profil un peu surhaussé, côtes et chéneaux */
    const yb = y1 + .54, H = 2.15, r0 = R + .02, P = t => { const a = t * 1.42; return [r0 * cos(a) ** .92, yb + H * sin(a) / sin(1.42)]; }, G = (a0, a1, t0, t1, m, c, e = 0, nu = 4, nv = 12) => k.add(m, nappe((u, v) => { const a = a0 + (a1 - a0) * u, [r, y] = P(t0 + (t1 - t0) * v), g = 1 - .018 * Math.sin(u * PI) + e; return [sin(a) * r * g, y, cos(a) * r * g]; }, nu, nv), c), tv = .6;
    for (let i = 0; i < n; i++) { const a = i / n * 2 * PI, d = PI / n; if (ouvre(i)) { G(a - d, a + d, 0, tv, 'vitrage', '#ffd890'); G(a - d, a + d, tv, 1, 'ardoise', C.cuivre); } else { G(a - d, a + d, 0, 1, 'ardoise', C.cuivre, 0, 4, 14); if (i % 2) { const [r, y] = P(.33); surMur(k, r - .1, a, y - .12, () => { k.cyl('lisse', C.clair, .15, .15, .3, 14, 0, .1, -.12, { rx: PI / 2 }); k.plaque('lumineux', C.lueur, disque(.1, 12), .02, 0, .1, .19); k.tore('metal', or, .125, .03, 0, .1, .185, { n: 14 }); }); } }
      const q = a + d; k.tube(ouvre(i) || ouvre((i + 1) % n) ? 'metal' : 'lisse', ouvre(i) || ouvre((i + 1) % n) ? or : C.cuivreC, Array.from({ length: 9 }, (_, j) => { const [r, y] = P(j / 8); return [sin(q) * r * 1.01, y, cos(q) * r * 1.01]; }), .038, 14, 5); }
    for (const t of [.2, .4, .6]) { const [r, y] = P(t); k.add('metal', nappe((u, v) => { const a = (u - .5) * 5 / n * 2 * PI, w = v * 2 * PI, q = r * 1.005 + .02 * cos(w); return [sin(a) * q, y + .02 * sin(w), cos(a) * q]; }, 20, 5), or); }
    /* lanternon doré */
    const yl = yb + H; rev(k, 'lisse', C.clair, [[.5, yl - .1], [.56, yl - .02], [.56, yl + .08], [.44, yl + .12], [0, yl + .12]], 24); balustradeRonde(k, .5, yl + .1); k.cyl('lumineux', '#ffd486', .2, .2, .52, 12, 0, yl + .12, 0); tourne(8, a => surMur(k, .3, a + PI / 8, yl + .1, () => colonne(k, 0, 0, 0, .56, .035, { c: '#ffe2a0', n: 7 })));
    rev(k, 'metal', or, [[.3, yl + .64], [.42, yl + .68], [.42, yl + .76], [.34, yl + .78], [.33, yl + .9], [.26, yl + 1.05], [.14, yl + 1.15], [.05, yl + 1.2]], 20); epi(k, 0, yl + 1.17, 0, .62);
  });
}
const balustradeRonde = (k, r, y) => { k.tore('metal', C.or, r, .018, 0, y + .16, 0, { rx: PI / 2, n: 24 }); tourne(allege() ? 8 : 16, a => k.boite('metal', C.or, .016, .15, .016, sin(a) * r, y, cos(a) * r)); };
/* L'hémicycle, éclairé de l'intérieur (matière lumineuse douce) : gradins rouges face à la tribune */
function hemicycle(k) {
  const { z, sol } = TAMBOUR, e = k.eclat, L = (c, ...a) => k.boite('lumineux', c, ...a); k.eclat = .95; k.dans(0, sol, z, 0, 1, () => {
    rev(k, 'lumineux', '#c98a4a', [[1.88, -.12], [1.88, 0], [0, 0]], 32); rev(k, 'lumineux', '#ffdf9e', [[1.86, 0], [1.86, 1.15]], 24, 0, 0, 0, { a0: 2 * PI - 1.15, a1: 1.15 }); // sol ; mur du fond doré
    const mur = nappe((u, v) => { const a = 1.1 + u * (2 * PI - 2.2); return [sin(a) * 1.84, v * 1.12, cos(a) * 1.84]; }, 24, 1, true); k.add('lumineux', mur, '#e8b468'); for (let i = 0; i < 9; i++) { const a = 1.35 + i / 8 * (2 * PI - 2.7); surMur(k, 1.8, a + PI, .55, () => {}, 0, 0); k.boite('lumineux', '#fff0c4', .1, 1.1, .1, sin(a) * 1.8, 0, cos(a) * 1.8, a); }
    const n = 5; for (let i = 0; i < n; i++) { const r = .62 + i * .245, y = .06 + i * .125; for (const [a0, a1] of [[1.62, 2.52], [2.62, 3.66], [3.76, 4.66]]) { rev(k, 'lumineux', i % 2 ? '#b5713a' : '#a5622f', [[r, y - .14], [r, y], [r + .25, y]], 8, 0, 0, 0, { a0, a1 }); k.add('lumineux', nappe((u, v) => { const a = a0 + u * (a1 - a0), q = [[-.02, .02], [-.02, .13], [.02, .13], [.02, .02]][round(v * 3)]; return [sin(a) * (r + .2 + q[0]), y + q[1], cos(a) * (r + .2 + q[0])]; }, 8, 3), '#d8322c'); const m = Math.max(2, round((a1 - a0) * r / .15)); for (let j = 0; j < m; j++) { const a = a0 + (j + .5) / m * (a1 - a0); k.dans(sin(a) * (r + .11), y, cos(a) * (r + .11), a + PI, 1, () => { L('#ef4a3c', .1, .06, .09); if ((i * 7 + j * 3) % 5 < 3) { const c = ['#34508e', '#f2c14a', '#3a8a7a', '#f4ead2', '#8a4a86', '#5a4030'][(i * 5 + j) % 6]; L(c, .08, .1, .05, 0, .06, 0); k.boule('lumineux', ['#f0c096', '#a8683c', '#d99a6a', '#7a4a2e'][(i + j * 3) % 4], .038, 0, .2, 0, { n: 6 }); } }); } } }
    L('#7a4424', 1, .26, .22, 0, 0, .98); L('#ffcf6a', 1.04, .03, .26, 0, .26, .98); L('#8d5228', .5, .4, .2, 0, 0, .62); L('#ffcf6a', .54, .03, .24, 0, .4, .62); L('#22408c', .12, .13, .07, 0, .4, .78); k.boule('lumineux', '#c98a5a', .05, 0, .6, .78, { n: 7 }); // tribune et orateur
  }); k.eclat = e;
}
/* Terrasse du palais : mur de soutènement, grand escalier à tapis rouge, lampes. Repère de l'île ; b = { x0, x1, z0, z1, h }, cx = axe */
export function terrasse(k, D, { x0, x1, z0, z1, h }, cx, sol) {
  const c = '#dfc08c', mur = (l, x, z, ry) => k.dans(x, 0, z, ry, 1, () => { k.boite('pierre', c, l, h + .5, .3, 0, -.5, -.05); k.boite('pierre', C.soub, l, .75, .42, 0, -.5, -.05); k.boite('lisse', C.clair, l + .1, .09, .42, 0, h - .03, -.05); }), W = 2.75;
  for (const [a, b] of [[x0, cx - W], [cx + W, x1]]) { mur(b - a, (a + b) / 2, z1, 0); balustrade(k, a, z1, b, z1, h + .05, h + .05, { boules: true, milieu: 8 }); } for (const s of [0, 1]) { const x = s ? x1 : x0; mur(z1 - z0 - 3, x, (z0 + z1) / 2 + 1.5, s ? PI / 2 : -PI / 2); balustrade(k, x, z1, x, z0 + 3, h + .05, h + .05, { bouts: false }); }
  /* terrasse vivante : parterres, orangers en caisse, promeneurs */
  for (const [x, q] of [[(x0 + cx - W) / 2, 0], [(cx + W + x1) / 2, 1]]) { massif(k, x, h + .06, z1 - .62, 1.9, .5, q ? ['#ffd24a', '#ff5a6a', '#ffffff'] : ['#ff5a6a', '#ffffff', '#ffd24a']); for (const s of [-1, 1]) k.dans(x + s * 1.45, h, z1 - .7, 0, 1, () => { k.boite('planches', '#3f8f7c', .42, .4, .42, 0, .02); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('lisse', C.clair, .07, .48, .07, a * .2, .02, b * .2); k.cyl('ecorce', '#7d6048', .035, .04, .5, 6, 0, .4); feuillage(k, '#5f9a3a', .36, 0, 1.12, 0, q * 2 + s + 3, { leger: true, sy: 1 }); for (let i = 0; i < 9; i++) { const a = i * 2.4, y = .8 - i * .17, r = Math.sqrt(1 - y * y) * .35; k.boule('lisse', '#ff9a2e', .05, cos(a) * r, 1.12 + y * .35, sin(a) * r, { n: 6 }); } });
    habitant(k, x + (q ? .5 : -.5), h + .04, z1 - 1.25, q ? .4 : -.3, { ...allure(141 + q), bras: q ? 'leve' : 'devant' }); habitant(k, x + (q ? -.1 : .1), h + .04, z1 - 1.3, q ? -.5 : .5, { ...allure(151 + q), bras: 'parle' }); }
  const n = 9, p = 2; k.dans(cx, 0, z1 - .1, 0, 1, () => { marches(k, 5, 5.8, h + .02, p, n, { tapis: 1.2, bas: .5 }); k.boite('lisse', C.clair, 5.5, .07, .5, 0, h, -.15); k.boite('tissu', C.rouge, 1.2, .02, .75, 0, h + .07, -.15);
    for (const s of [-1, 1]) { k.dans(s * 2.95, 0, 0, 0, 1, () => { k.plaque('pierre', c, [[0, -.5], [-p - .1, -.5], [-p - .1, .1], [0, h + .06]], .34, 0, 0, 0, { ry: PI / 2 }); }); balustrade(k, cx - cx + s * 2.95, .05, s * 2.95, p + .05, h + .05, .12, { h: .38, bouts: false }); k.boite('pierre', c, .55, .75, .55, s * 2.95, -.25, p + .3); k.boite('lisse', C.clair, .66, .08, .66, s * 2.95, .5, p + .3); statue(k, s * 2.95, .55, p + .3, 0, { s: 1.05, socle: .12, tient: s < 0 ? 'flambeau' : 'rameau' }); k.boite('pierre', c, .5, h + .5, .5, s * 2.95, 0, -.05); k.boite('lisse', C.clair, .6, .08, .6, s * 2.95, h + .5, -.05); } });
}
/* Quelques personnes sur le perron : visite d'école, élue qui salue, passante */
export function visiteurs(k, h) { const g = (x, z, ry, i, o) => habitant(k, x, h, z, ry, { ...allure(i), ...o }); g(-1.1, 4.4, .2, 3, { bras: 'parle', haut: C.nuitC }); g(-1.75, 4.45, 1.2, 8, { s: .72 }); g(-1.65, 4.75, 1.6, 9, { s: .68, coif: 'couettes' }); g(1.5, 4.5, -.4, 14, { tient: 'livre', bras: 'devant' }); g(2.1, 4.35, -1.3, 21, { bras: 'parle' }); }
