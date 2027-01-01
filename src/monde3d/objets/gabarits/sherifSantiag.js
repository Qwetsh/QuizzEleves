/* SANTIAGS À ÉPERONS : bottes de l'Ouest. Bout pointu, talon haut biseauté en cuir empilé, cambrure, tige haute aux bords en vagues, tirants,
   empeigne et contrefort de cuir sombre, flammes brodées de trois fils autour d'une étoile de cuir sable, trépointe cousue ;
   éperon d'argent : branche au talon, courroie à concho, collet courbé, molette à dix pointes, chaînette et pampilles.
   sherifSantiag({ tige, tigeClair, empeigne, empeigneClair, semelle, etoile, fils: [3 couleurs], hauteur, paire, seconde, seule, grain })
   Repère d'une botte : semelle sur y = 0, pointe vers +z, talon vers -z. userData.gaine : le volume plein où rentre la jambe (inventaire/bottes.js). */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte as sculpter, surface, uni, moins, oeuf, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { corne } from '../../plateau/pieces/formes.js';
import { monter, piece } from '../matieres.js';
import { SHERIF as C, TAU, piqure, applique, densifie, etoile5, etoile, concho, lame } from './sherifOutils.js';

export function sherifSantiag(P = {}) {
  const o = { tige: '#4a2410', tigeClair: '#74401d', empeigne: '#32180b', empeigneClair: '#5a2e14', semelle: '#1b100a', etoile: C.sable, fils: ['#efd9a6', '#8c2c16', '#efd9a6'], hauteur: .92, paire: true, ...P };
  const top = o.hauteur, grain = o.grain || 1, sculpte = (q, B, p, op) => sculpter(q, B, p * grain, op), T1 = rgb(o.tige), T2 = rgb(o.tigeClair), E1 = rgb(o.empeigne), E2 = rgb(o.empeigneClair), SE = rgb(o.semelle);
  const ht = .1, axe = y => -.05 - .03 * pas01(.25, top, y), rT = y => .117 + .034 * pas01(.28, top, y) - .004 * Math.exp(-(((y - .33) / .07) ** 2));
  const sol = z => ht * pas01(.075, -.055, z) + .5 * Math.max(0, z - .27) ** 2;                     // dessous de la semelle : cambrure, pointe un peu relevée
  const angle = (x, y, z) => Math.atan2(x, z - axe(y));
  const bordH = a => { const f = Math.max(0, 1 - Math.abs(a) / 1.15), b = Math.max(0, 1 - (Math.PI - Math.abs(a)) / 1.1); return top - .15 * f ** 1.5 - .12 * b ** 1.5; };
  const plein = (x, y, z) => {                                                                       // la botte pleine
    const yy = y - sol(z), X = x * .95; let d = os2(X, yy, z, [0, .098, .12], [0, .056, .405], .1, .031);
    d = uni(d, os2(x, y, z, [0, .17, .1], [0, .3, -.03], .088, .112), .07);
    d = uni(d, oeuf(x, y - .2, z + .075, .1, .15, .118), .05);
    d = uni(d, Math.max((Math.hypot(x, z - axe(y)) - rT(y)) * .98, .27 - y, y - top - .02), .09);
    return Math.max(d, .026 - yy);
  };
  const yb = (x, y, z) => { const a = Math.abs(angle(x, y, z)); return .25 + .115 * Math.max(0, 1 - a / .8) ** 1.3 + .075 * Math.max(0, 1 - (Math.PI - a) / .75) ** 1.2; };   // où la tige entre dans l'empeigne : une langue devant, le contrefort derrière
  const vis = (x, y, z) => yb(x, y, z) - y;                                                            // > 0 : empeigne
  const bout = (x, z) => z - .262 - .05 * Math.max(0, 1 - Math.abs(x) / .045) + .03 * Math.abs(Math.sin(x * 48));   // bout rapporté, bord en accolade
  const f = (x, y, z) => {
    let d = plein(x, y, z); const Rr = Math.hypot(x, z - axe(y));
    d = moins(d, Math.max(Rr - rT(y) + .02, top - .34 - y), .01);
    d -= .007 * Math.exp(-(((y - .33) / .06) ** 2)) * Math.sin(y * 95 + 5 * bruit3(x * 7, y * 5, z * 7));
    d -= .0065 * pas01(-.004, .004, vis(x, y, z)); if (y < .2) d -= .005 * pas01(-.004, .004, bout(x, z));
    return Math.max(d, (y - bordH(angle(x, y, z))) * .8);
  };
  const teinte = (x, y, z, nx, ny, nz) => {
    const Rr = Math.hypot(x, z - axe(y)) + 1e-6, v = vis(x, y, z); if (y > top - .34 && (nx * x + nz * (z - axe(y))) / Rr < -.2) return rgb('#6b4526');   // doublure de cuir clair
    const n = bruit3(x * 5, y * 4, z * 5);
    if (v > 0) { let c = mele(E1, E2, .08 + .4 * n); if (bout(x, z) > 0 && y < .2) c = mele(c, fois(E1, .8), .5); c = mele(c, E2, .5 * pas01(.1, .3, z) * Math.max(0, ny)); if (v < .009 || Math.abs(bout(x, z)) < .006 && y < .2) c = fois(c, .5); return c; }
    let c = mele(T1, T2, .1 + .6 * n); c = mele(c, T2, .35 * pas01(.6, .9, Math.abs(Math.sin(angle(x, y, z)))) * pas01(.3, .6, y)); if (v > -.014) c = fois(c, .6); return y > bordH(angle(x, y, z)) - .024 ? mele(E1, E2, .3) : c;
  };
  /* semelle : trépointe qui déborde, cambrure, talon en biseau fait de feuilles de cuir */
  const cap2 = (x, z, z0, z1, r0, r1) => { const t = Math.max(0, Math.min(1, (z - z0) / (z1 - z0))); return Math.hypot(x, z - z0 - (z1 - z0) * t) - r0 - (r1 - r0) * t; };
  const trace = (x, z) => uni(uni(cap2(x, z, -.09, .03, .086, .068), cap2(x, z, .11, .17, .1, .104), .05), cap2(x, z, .17, .412, .1, .027), .03);
  const fSem = (x, y, z) => { const yy = y - sol(z), s = Math.max(trace(x, z) - .012, Math.abs(yy - .015) - .015), t = 1 - y / ht, h = Math.max(Math.hypot(x, z + .088 - .02 * t) - .088 + .017 * t, z + .004 + .016 * t, -y, y - ht - .004); return Math.min(s, h) * .95; };
  const gaine = (x, y, z) => Math.max(Math.min(plein(x, y, z), Math.max(Math.hypot(x, z - axe(top)) - rT(top), top - .24 - y)), -y);
  const autour = (y, a, h = 0) => { const [q, n] = surface(f, [Math.sin(a) * .5, y, axe(y) + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]); return [q.map((v, j) => v + n[j] * h), n]; };
  const une = cote => {
    const g = new THREE.Group();
    g.add(piece('cuirFin', sculpte(f, [-.19, .0, -.28, .19, top + .03, .47], .0122, { couleur: teinte, ombre: .55 })));
    g.add(piece('cuirFin', sculpte(fSem, [-.14, -.01, -.2, .14, .16, .47], .0105, { ombre: .3, couleur: (x, y, z, nx, ny) => z < .0 && y < ht - .006 ? fois(mele(SE, E2, .32), Math.sin(y * 330) > .55 ? .55 : 1) : mele(SE, fois(E2, 1.1), pas01(.2, .7, ny)) })));
    const k = new Kit(cote > 0 ? 3 : 5); k.varie = .03;
    // trépointe cousue, double piqûre le long de la langue et du contrefort, bord du haut gansé
    piqure(k, Array.from({ length: 41 }, (_, i) => { const a = -1.72 + 3.44 * i / 40, x = Math.sin(a), z = Math.cos(a), [q] = surface((X, Y, Z) => trace(X, Z) - .004, [x * .6, 0, .13 + z * .6], [-x, 0, -z]); return [[q[0], sol(q[2]) + .0305, q[2]], [0, 1, 0]]; }), C.sable, { pas: .016, r: .0036 });
    const lisiere = h => Array.from({ length: 73 }, (_, i) => { const a = -Math.PI + TAU * i / 72; let y = .3; for (let j = 0; j < 8; j++) { const q = autour(y, a)[0]; y += (yb(...q) + h - y) * .7; } return autour(y, a, .001); });
    piqure(k, lisiere(-.018), o.fils[0], { pas: .017, r: .0034 }); k.tube('cuirFin', o.fils[1], lisiere(.006).map(([q, n]) => q.map((v, j) => v + n[j] * .002)), .0042, 110, 5);
    const haut = Array.from({ length: 97 }, (_, i) => { const a = -Math.PI + TAU * i / 96, y = bordH(a), r = rT(y) - .009; return [Math.sin(a) * r, y, axe(y) + Math.cos(a) * r]; }); k.tube('cuirFin', o.empeigne, haut, .0135, 128, 7, true);
    // piqûre fleurie du cou-de-pied (le « toe bug »)
    const dessus = (x, z, h = .002) => { const [q, n] = surface(f, [x, .6, z], [0, -1, 0]); return q.map((v, j) => v + n[j] * h); };
    for (const s of [1, -1]) for (const [q, c] of [[1, 0], [.72, 1]]) k.tube('lisse', o.fils[c], [[.0, .262], [.03, .235], [.052, .2], [.043, .165], [.018, .168], [.012, .19]].map(([x, z]) => dessus(s * x * q, .262 - (.262 - z) * (q * .4 + .6) - (1 - q) * .05)), .0034, 26, 5);
    // broderies de la tige, des deux côtés : trois flammes emboîtées autour d'une étoile de cuir
    for (const s of [1, -1]) {
      const place = (u, v) => autour(v, s * (Math.PI / 2 - u / rT(v))), y0 = .39, H = top - y0;
      const flamme = [[.0, .03], [.055, .1], [.098, .21], [.09, .33], [.058, .43], [.07, .55], [.108, .66], [.1, .78], [.055, .84], [.03, .93]];
      [0, 1, 2].forEach(r => { for (const m of [1, -1]) k.tube('lisse', o.fils[r], flamme.map(([u, v]) => { const [q, n] = place(m * Math.max(.0, u + (r - 1) * .0165 * (u > 0 ? 1 : .0)), y0 + H * (v * .93 + (r ? .0 : .03) - r * .018 + .02)); return q.map((c, j) => c + n[j] * .0022); }), .0044, 44, 5); });
      k.add('cuirFin', applique(place, densifie(etoile5(.07, .031, 5, 0, y0 + H * .6), 4), .008, 4), o.etoile);
      piqure(k, densifie(etoile5(.056, .024, 5, 0, y0 + H * .6), 5).concat([etoile5(.056, .024, 5, 0, y0 + H * .6)[0]]).map(([u, v]) => { const [q, n] = place(u, v); return [q.map((c, j) => c + n[j] * .0078), n]; }), o.fils[1], { pas: .0125, r: .003 });
      // tirant : une boucle de cuir qui passe par-dessus le bord
      const a = s * Math.PI / 2, y = bordH(a), R = rT(top), pt = (r, yy) => [[Math.sin(a) * r, yy, axe(top) + Math.cos(a) * r], [s, 0, 0]];
      const T = [[R + .006, y - .1, 1, 0], [R + .008, y - .04, 1, 0], [R + .01, y + .01, 1, .1], [R + .002, y + .03, .6, .8], [R - .012, y + .037, 0, 1], [R - .026, y + .028, -.6, .8], [R - .032, y + .0, -1, 0], [R - .03, y - .08, -1, 0]].map(([r, yy, nx, ny]) => [pt(r, yy)[0], [s * nx, ny, 0]]);
      k.add('cuirFin', lame(T, .03, .006), o.empeigneClair); piqure(k, [[R + .0135, y - .095], [R + .0155, y - .04], [R + .0175, y + .005]].flatMap(([r, yy]) => [[[s * r, yy, axe(top)], [s, 0, 0]]]), o.fils[0], { pas: .015, r: .0032 });
    }
    /* --- l'éperon --- */
    const yE = .205, AG = 'acier', tal = a => { const [q, n] = surface(f, [Math.sin(a) * .5, yE, -.05 - Math.cos(a) * .5], [-Math.sin(a), 0, Math.cos(a)]); return [q.map((v, j) => v + n[j] * .002), n]; };   // a = 0 : derrière
    const arc = Array.from({ length: 27 }, (_, i) => tal(-2 + 4 * i / 26)); k.add(AG, lame(arc, .017, .0085), C.argent);
    for (const s of [1, -1]) k.tube(AG, C.argentClair, arc.map(([q, n]) => [q[0] + n[0] * .007, q[1] + s * .0135, q[2] + n[2] * .007]), .0034, 40, 5);
    for (let i = 0; i < 9; i++) { const [q, n] = tal(-1.3 + 2.6 * i / 8); if (Math.abs(i - 4) < 1) continue; k.boule(AG, C.argentSombre, .0058, q[0] + n[0] * .011, q[1], q[2] + n[2] * .011, { n: 7 }); }
    const [qt] = tal(0), zt = qt[2], ym = yE - .035, zm = zt - .135, Rm = .068;
    corne(k, AG, C.argent, [[0, yE, zt], [0, yE + .012, zt - .035], [0, yE, zt - .07], [0, ym + .02, zm + .045]], .016, .011, 16, 10);
    k.tore(AG, C.argentClair, .015, .0048, 0, yE + .009, zt - .022, { n: 16 }); k.tore(AG, C.argentClair, .0125, .0042, 0, yE + .002, zt - .066, { n: 16, rx: .5 });
    for (const s of [1, -1]) k.tube(AG, C.argent, [[0, ym + .024, zm + .05], [s * .013, ym + .014, zm + .03], [s * .014, ym, zm]], .0062, 10, 7);
    k.plaque(AG, C.argentClair, etoile(Rm, Rm * .5, 10), .006, 0, ym, zm, { ry: Math.PI / 2, rx: 0, bord: .002, trous: [Array.from({ length: 14 }, (_, i) => [Math.cos(TAU * i / 14) * .013, Math.sin(TAU * i / 14) * .013])] });
    for (const s of [1, -1]) k.tore(AG, C.argentSombre, Rm * .38, .0036, s * .0045, ym, zm, { ry: Math.PI / 2, n: 20 });
    k.cyl(AG, C.laitonClair, .0075, .0075, .042, 12, 0, ym, zm, { rz: Math.PI / 2, x: 0 });
    // courroie : d'un bouton à l'autre, par-dessus le cou-de-pied ; chaînette sous la cambrure
    const sangle = t => { const a = Math.PI * t, d = [Math.cos(a), Math.sin(a) * .62, Math.sin(a) * .78], c = [0, yE - .0, -.005], [q, n] = surface(f, c.map((v, j) => v + d[j] * .42), d.map(v => -v)); return [q.map((v, j) => v + n[j] * .002), n]; };
    k.add('cuirFin', lame(Array.from({ length: 25 }, (_, i) => sangle(-.02 + 1.04 * i / 24)), .021, .0075), o.empeigneClair);
    for (const e of [.014, -.014]) piqure(k, Array.from({ length: 25 }, (_, i) => { const t = i / 24, [q, n] = sangle(t), b = [0, .78, -.62]; return [q.map((v, j) => v + n[j] * .0078 + b[j] * e), n]; }), o.fils[0], { pas: .015, r: .003 });
    for (const t of [.0, 1]) { const [q, n] = sangle(t); k.pousse(...q.map((v, j) => v + n[j] * .009), Math.atan2(n[0], n[2]), 1, -Math.asin(n[1])); concho(k, .034, { etoile: true, lobes: 12 }); k.tire(); }
    { const [q, n] = sangle(.34); k.pousse(...q.map((v, j) => v + n[j] * .009), Math.atan2(n[0], n[2]), 1, -Math.asin(n[1]), .7); k.tube(AG, C.argent, [[.02, -.029], [.027, -.02], [.027, .02], [.02, .029], [-.02, .029], [-.027, .02], [-.027, -.02], [-.02, -.029]].map(([a, b]) => [a, b, .002]), .0052, 48, 8, true); k.tube(AG, C.argentClair, [[-.027, 0, .003], [0, 0, .006], [.029, 0, .006]], .0034, 8, 6); k.tire(); }
    { const pts = []; for (let i = 0; i <= 18; i++) { const a = Math.PI * i / 18; pts.push([Math.cos(a) * .112, yE - .025 - Math.sin(a) * .135, .01 + .012 * Math.sin(a)]); } for (let i = 0; i < 18; i++) { const a = pts[i], b = pts[i + 1], m = a.map((v, j) => (v + b[j]) / 2); k.pousse(...m, 0, 1, 0, Math.atan2(b[1] - a[1], b[0] - a[0])); k.tore(AG, C.argent, .011, .0032, 0, 0, 0, { n: 10, rx: i % 2 ? Math.PI / 2 : 0 }); k.tire(); } }
    for (const s of [1, -1]) { k.tube(AG, C.argent, [[s * .021, ym, zm], [s * .025, ym - .02, zm + .002], [s * .025, ym - .038, zm + .002]], .0028, 6, 5); k.boule(AG, C.argentClair, .0095, s * .025, ym - .049, zm + .002, { n: 10, sy: 1.5 }); }
    g.add(monter(k)); g.userData.gaine = { sdf: gaine, haut: top - .05, marge: .028 };
    return g;
  };
  if (o.seule) return une(o.seule);
  const tout = new THREE.Group(); tout.add(une(1));
  if (o.paire) { const b = une(-1), Q = { x: .36, z: -.22, ry: .3, ...o.seconde }; b.position.set(Q.x, 0, Q.z); b.rotation.y = Q.ry; tout.add(b); }
  return tout;
}
