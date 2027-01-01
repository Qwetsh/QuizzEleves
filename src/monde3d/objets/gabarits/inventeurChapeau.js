/* INVENTEUR, COIFFE : haut-de-forme de feutre (fût cintré, dessus bombé, bord roulé sur les côtés, gansé), ruban de gros-grain,
   lunettes de soudeur à verres ambrés relevées sur la calotte avec leur loupe d'appoint, manomètre sur la sangle, train d'engrenages
   et petite cheminée de cuivre d'où la vapeur s'échappe.
   inventeurChapeau({ feutre, sombre, ruban, H, bord, vapeur, … })
   Repère : le tour de tête (rayon ≈ .5) sur y = 0, la coiffe vers +y, le devant vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { INV, TAU, cz, habiller, manometre, train, tuyau, vis, ruban, piqure } from './inventeurOutils.js';

/* nappe du bord : deux faces et la tranche ; fn(angle, u) → [x, y, z] ; teinte(angle, u, dessous) → [r, g, b] */
function nappe(fn, na, nu, ep, teinte) {
  const P = [], C = [], I = [], W = nu + 1, T = (na + 1) * W;
  for (const s of [0, 1]) for (let i = 0; i <= na; i++) for (let j = 0; j <= nu; j++) { const a = i / na * TAU, [x, y, z] = fn(a, j / nu); P.push(x, y - s * ep, z); C.push(...teinte(a, j / nu, s)); }
  for (let i = 0; i < na; i++) for (let j = 0; j < nu; j++) { const a = i * W + j, b = a + W; I.push(a, a + 1, b, b, a + 1, b + 1, T + a, T + b, T + a + 1, T + b, T + b + 1, T + a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function inventeurChapeau(P = {}) {
  const o = { feutre: INV.prune, sombre: INV.pruneSombre, ruban: INV.vert, H: .86, bord: .25, vapeur: '#f4ece0', ...P };
  const { H } = o, E = 1.08, F = rgb(o.feutre), S = rgb(o.sombre), U = fois(F, 1.9);                    // E : ovale de la tête
  const r = y => y < .32 ? .447 + .053 * ((y - .32) / .32) ** 2 : .447 + .063 * ((y - .32) / (H - .32)) ** 2;      // fût cintré, qui s'évase vers le haut
  const fut = (x, y, z) => {
    const rho = Math.hypot(x, z / E), a = Math.atan2(x, z), d = (rho - r(y)) * .96 - .005 * (bruit3(x * 4, y * 4, z * 4) - .5) + .012 * Math.exp(-(((a + .5) / .4) ** 2 + ((y - .6) / .1) ** 2));   // un petit coup sur le côté
    const h = y - H - .02 * (1 - (rho / .5) ** 2), q = Math.hypot(Math.max(d + .045, 0), Math.max(h + .045, 0)) + Math.min(Math.max(d, h) + .045, 0) - .045;
    return Math.max(q, -y - .015);
  };
  const g = new THREE.Group();
  g.add(piece('veloursFin', sculpte(fut, [-.58, -.03, -.62, .58, H + .05, .62], .0155, { ombre: .5, couleur: (x, y, z, nx, ny) => {   // feutre : arête du haut usée par les mains, base plus sombre
    const use = pas01(H - .07, H - .015, y) * pas01(.38, .5, Math.hypot(x, z / E)) * (.3 + .7 * bruit3(x * 14, y * 14, z * 14)); return mele(mele(F, S, .15 + .5 * bruit3(x * 4, y * 3, z * 4)), U, .75 * use + .12 * Math.max(0, ny)); } })));
  // bord : roulé sur les côtés, baissé devant et derrière, comme un vrai haut-de-forme
  const fb = (a, u) => { const q = .46 + u * (o.bord + .04), s2 = Math.sin(a) ** 2, l = q * (1 - .04 * s2 * u), y = .012 + .15 * s2 * Math.pow(u, 1.9) - .055 * (1 - s2) * Math.pow(u, 1.4) + .006 * Math.sin(a * 3 + 1) * u; return [Math.sin(a) * l, y, Math.cos(a) * l * (E + .02 * u)]; };
  const na = finesse(132), nu = finesse(12), ep = .026;
  g.add(piece('veloursFin', nappe(fb, na, nu, ep, (a, u, s) => mele(mele(F, S, .12 + .4 * bruit3(Math.sin(a) * 4, u * 3, Math.cos(a) * 4) + .35 * pas01(.25, 0, u)), U, s ? 0 : .3 * u * u))));
  const k = new Kit(301); k.varie = .03;
  const anneau = (u, dy, n = 96) => Array.from({ length: n }, (_, i) => { const [x, y, z] = fb(i / n * TAU, u); return [x, y + dy, z]; });
  k.tube('invSoie', o.ruban, anneau(1, -ep / 2), .021, finesse(180), finesse(8, 6), true);                                           // ganse du bord
  piqure(k, [...anneau(.9, .003), anneau(.9, .003)[0]].map(p => [p, [0, 1, 0]]), INV.fil, { pas: .026, r: .0042 });
  // ruban de gros-grain au pied du fût, côtes fines, nœud plat à gauche
  const cote = [], y0 = .016, y1 = .15; for (let i = 0; i <= 20; i++) { const y = y0 + (y1 - y0) * i / 20; cote.push([r(y) + .012 + (i % 2 ? .0035 : 0) - (i === 0 || i === 20 ? .008 : 0), y]); }
  k.tour('invSoie', o.ruban, cote, finesse(84), 0, 0, 0, { sz: E });
  for (const y of [y0 + .008, y1 - .006]) k.tube('bronze', INV.clair, Array.from({ length: 64 }, (_, i) => { const a = i / 64 * TAU, q = r(y) + .016; return [Math.sin(a) * q, y, Math.cos(a) * q * E]; }), .0058, finesse(128), 6, true);
  const sur = (a, y, e = 0) => { const [q, n] = surface(fut, [Math.sin(a) * 1.2, y, Math.cos(a) * 1.2 * E], [-Math.sin(a), 0, -Math.cos(a) * E]); return [[q[0] + n[0] * e, q[1] + n[1] * e, q[2] + n[2] * e], n]; };
  const face = (q, n, rz = 0, s = 1) => { const v = vers(n); return k.pousse(q[0], q[1], q[2], v.ry, s, v.rx, rz); };
  // sangle de cuir des lunettes : piquée, un peu plus basse derrière
  const yS = .262, plan = a => yS + .045 * Math.cos(a), tourS = (e, h) => Array.from({ length: h }, (_, i) => { const a = i / h * TAU; return sur(a, plan(a) + e, 0); });
  ruban(k, 'invCuir', INV.cuirClair, tourS(0, finesse(96)), .04, .017, { ferme: true, leve: .003 });
  for (const e of [-.03, .03]) { const T = tourS(e, 72); piqure(k, [...T, T[0]], INV.fil, { pas: .0225, r: .0042, d: .0195 }); }
  // lunettes de soudeur : deux oculaires sur la sangle, un pontet, une loupe d'appoint relevée
  const yL = .29, aL = .345, R = .142;
  for (const s of [-1, 1]) {
    const [q, n] = sur(s * aL, yL, .008), m = [n[0] * .72, n[1] * .2 + .04, n[2]]; face(q, m, 0);
    k.tour('invCuir', INV.cuir, [[R * .9, -.06], [R * 1.13, -.05], [R * 1.2, -.01], [R * 1.16, .028], [R * 1.02, .042], [R * .9, .042]], finesse(40), 0, 0, 0, { rx: Math.PI / 2 });                   // bourrelet de cuir
    k.tour('bronze', INV.laiton, [[R * 1.04, .02], [R * 1.05, .034], [R * .98, .046], [R * .95, .09], [R * 1.0, .1], [R * 1.07, .104], [R * 1.07, .138], [R * 1.0, .148], [R * .86, .148], [R * .82, .128], [R * .82, .1]], finesse(48), 0, 0, 0, { rx: Math.PI / 2 });
    k.tore('bronze', INV.clair, R * .97, .0075, 0, 0, .148, { n: finesse(48) });
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; k.boite('bronze', INV.clair, .0085, .0125, .03, Math.cos(a) * R * 1.075, Math.sin(a) * R * 1.075 - .006, .121, 0, 0, a + Math.PI / 2); }                     // molette
    for (let i = 0; i < 10; i++) { const a = (i + .5) / 10 * TAU; k.cyl('email', INV.suie, .0085, .0085, .006, 10, Math.cos(a) * R * .957, Math.sin(a) * R * .957, .068, { rx: 0, ry: 0, rz: a - Math.PI / 2 }); }           // trous d'aération
    k.dome('invVerre', INV.ambre, R * .84, 0, 0, .112, { rx: Math.PI / 2, sy: .34, n: finesse(40) });
    const bombe = (x, y) => .112 + R * .84 * .34 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * .84) ** 2)) + .002, trait = (a0, a1, ra, e) => k.tube('lumineux', '#fff6e0', Array.from({ length: 11 }, (_, i) => { const a = a0 + (a1 - a0) * i / 10, x = Math.cos(a) * ra, y = Math.sin(a) * ra; return [x, y, bombe(x, y)]; }), e, 14, 5);
    trait(2.0, 2.9, R * .58, .0085); trait(3.08, 3.28, R * .58, .007);
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; vis(k, INV.acier, .0105, Math.cos(a) * R * .93, Math.sin(a) * R * .93, .147, a * 2); }
    if (s < 0) { // loupe d'appoint : bras à charnière, relevée au-dessus de l'oculaire
      const a = 1.95, x = Math.cos(a) * R * 1.12, y = Math.sin(a) * R * 1.12; cz(k, 'bronze', INV.cuivre, .02, .02, .05, 16, x, y, .11); vis(k, INV.acier, .014, x, y, .16);
      k.pousse(x, y, .15, 0, 1, -.22, .3); k.tube('bronze', INV.cuivre, [[0, 0, 0], [.004, .04, .006], [0, .075, .006]], .0085, 10, 7);
      k.tore('bronze', INV.cuivre, .062, .0115, 0, .142, .006, { n: finesse(32) }); k.boule('invVerre', '#ffb040', .056, 0, .142, .006, { sz: .22, n: 24 }); k.tube('lumineux', '#fff6e0', [[-.032, .15, .018], [-.02, .17, .017], [-.002, .18, .016]], .0045, 8, 5); k.tire();
    }
    k.tire();
  }
  { const [q, n] = sur(0, yL + .012, .05); face(q, n); k.boite('invCuir', INV.cuirClair, .1, .034, .018, 0, -.017, 0); k.boite('bronze', INV.laiton, .034, .05, .026, 0, -.025, .002); vis(k, INV.acier, .012, 0, 0, .015); k.tire(); }
  // manomètre fixé sur la sangle, au-dessus de la tempe
  { const [q, n] = sur(1.12, .285, .02); face(q, n); cz(k, 'bronze', INV.sombre, .06, .07, .03, 20, 0, 0, -.015); manometre(k, .088, { z: .012, v: .7 }); k.tire(); }
  // platine et train d'engrenages, sur le flanc du fût
  { const [q, n] = sur(.72, .575, 0), m = [n[0], 0, n[2]]; face(q, m, 0, 1.16);
    k.plaque('bronze', INV.sombre, [[-.17, -.03], [-.13, -.085], [.05, -.1], [.16, -.06], [.17, .02], [.09, .085], [-.08, .1], [-.16, .05]], .014, 0, 0, .012, { bord: .004 });
    const C = train(k, [{ n: 18, x: -.055, y: .0, a0: .1, c: INV.laiton, z: .05, bras: 6 }, { n: 10, angle: .18, c: INV.cuivre, clair: INV.cuivreClair, z: .05, bras: 4 }, { n: 9, sur: 0, angle: 2.35, c: INV.cuivre, clair: INV.cuivreClair, z: .05, bras: 0 }], .0145);
    for (const c of C) cz(k, 'bronze', INV.acier, .012, .012, .05, 10, c.x, c.y, .005);
    for (const [x, y] of [[-.145, -.045], [.14, -.045], [.06, .075]]) vis(k, INV.acier, .012, x, y, .02, x * 20);
    k.tire(); }
  // tuyau de cuivre : du manomètre jusqu'au pied de la cheminée
  const Xc = .1, Zc = -.08, hT = H + .02 * (1 - (Xc * Xc + Zc * Zc) / .25);
  { const pts = [sur(1.12, .385, .03)[0]]; for (const [a, y, e] of [[1.3, .47, .035], [1.42, .62, .035], [1.44, .78, .04]]) pts.push(sur(a, y, e)[0]); pts.push([.47, H + .035, .03], [.38, H + .07, -.01], [Xc + .09, H + .065, Zc + .015]); tuyau(k, INV.cuivre, pts, .0165, { brides: [1, 0], colliers: [.3, .62], n: 60, clair: INV.clair }); }
  // cheminée : embase rivetée, fût de cuivre cerclé, couronne évasée, chapeau sur trois pattes
  k.pousse(Xc, hT - .012, Zc, 0, 1, -.05, -.07);
  k.tour('bronze', INV.laiton, [[.0005, .0], [.135, 0], [.14, .008], [.135, .02], [.1, .026], [.09, .04], [.082, .05]], finesse(36));
  for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; k.boule('bronze', INV.clair, .0095, Math.cos(a) * .117, .024, Math.sin(a) * .117, { n: 8, sy: .7 }); }
  k.tour('bronze', INV.cuivre, [[.074, .03], [.072, .24], [.08, .262], [.1, .285], [.104, .298], [.1, .306], [.088, .3], [.07, .27], [.062, .2]], finesse(36));
  for (const y of [.085, .2]) k.tour('bronze', INV.clair, [[.07, y - .012], [.082, y - .01], [.084, y], [.082, y + .01], [.07, y + .012]], finesse(32));
  k.cyl('email', INV.suie, .066, .066, .004, 24, 0, .235, 0);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3; for (const y of [.11, .175]) k.boule('bronze', INV.cuivreClair, .0072, Math.cos(a) * .0735, y, Math.sin(a) * .0735, { n: 8 }); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; k.tube('bronze', INV.laiton, [[Math.cos(a) * .09, .29, Math.sin(a) * .09], [Math.cos(a) * .092, .33, Math.sin(a) * .092], [Math.cos(a) * .085, .362, Math.sin(a) * .085]], .007, 8, 6); }
  k.tour('bronze', INV.cuivre, [[.118, .355], [.122, .36], [.116, .368], [.07, .392], [.028, .41], [.018, .42], [.0005, .425]], finesse(36)); k.tour('bronze', INV.sombre, [[.0005, .39], [.118, .355]], finesse(36)); k.boule('bronze', INV.clair, .018, 0, .432, 0, { n: 12 });
  k.tire();
  if (o.vapeur) { // vapeur : une bouffée qui sort sous le chapeau de tôle, s'étire et bourgeonne en montant
    const V = rgb(o.vapeur), OV = rgb('#a2917e'), B = [], x0 = Xc + .1, y0 = hT + .325, z0 = Zc;
    for (let i = 0; i <= 12; i++) { const t = i / 12; B.push([x0 + .02 + .13 * t + .035 * Math.sin(t * 5.2), y0 + .2 * t, z0 - .02 * t, .014 + .034 * t]); }
    for (const [x, y, z, r] of [[.17, .25, 0, .066], [.235, .215, .02, .05], [.1, .275, .012, .05], [.2, .315, -.01, .06], [.27, .28, -.01, .045], [.135, .335, .0, .042], [.245, .345, .01, .036], [.06, .2, .0, .03], [.185, .16, .03, .03]]) B.push([x0 + x, y0 + y, z0 + z, r]);
    const nuee = (x, y, z) => { let d = 9; for (const b of B) { const q = Math.hypot(x - b[0], y - b[1], z - b[2]) - b[3]; if (q < d + .03) d = uni(d, q, .02); } return d - .014 * (bruit3(x * 19, y * 19, z * 19) - .4) - .004 * bruit3(x * 44, y * 44, z * 44); };
    g.add(piece('plume', sculpte(nuee, [x0 - .1, y0 - .06, z0 - .12, x0 + .36, y0 + .44, z0 + .12], .0092, { ombre: .9, couleur: (x, y, z, nx, ny) => mele(V, OV, .85 * pas01(.35, -.7, ny + .4 * nx)) })));
  }
  g.add(monter(k)); return habiller(g);
}
