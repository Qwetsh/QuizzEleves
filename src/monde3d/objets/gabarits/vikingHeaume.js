/* HEAUME DU JARL, d'après le casque de Gjermundbu (Norvège, Xe siècle) : calotte de quatre plaques rivetées sous des bandes de bronze
   gravées d'entrelacs, courte pointe au sommet, lunettes et nasal d'acier bordés de bronze, sourcils striés, camail de mailles de la tempe à la nuque.
   Sans cornes : aucun casque viking n'en portait.
   vikingHeaume({ acier, acier2, bronze, clair, nielle, maille, maille2 })
   Repère des coiffes : bandeau du front sur y = 0, tour de tête de rayon .5, visage vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, inter, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion } from '../garnitures.js';
import { VK, RAIL, tresse, ruban, nappe, enMailles } from './vikingOutils.js';

const PI = Math.PI, TAU = PI * 2;

export function vikingHeaume(P = {}) {
  const o = { acier: VK.acier, acier2: VK.acier2, bronze: VK.bronze, clair: VK.clair, nielle: VK.nielle, maille: '#a3afbe', maille2: '#6f7c8d', ...P };
  const A = .54, B = .6, C = .58, S1 = rgb(o.acier), S2 = rgb(o.acier2), BR = rgb(o.bronze), CL = rgb(o.clair), NI = rgb(o.nielle), g = new THREE.Group();
  const Y0 = .012, WB = .066, large = y => .064 - .014 * pas01(.1, .55, y);                       // bandeau : milieu et demi-largeur ; bandes qui montent au sommet
  // calotte : quatre plaques un peu bombées entre les bandes, martelées
  const calotte = (u, v) => { const a = u * TAU, y = v > .94 ? -.045 * (v - .94) / .06 : B * Math.cos((.03 + .97 * v / .94) * PI / 2), q = y > 0 ? Math.sqrt(1 - (y / B) ** 2) : 1, x = Math.sin(a) * A * q, z = Math.cos(a) * C * q, b = 1 + .03 * pas01(.05, .24, Math.min(Math.abs(x), Math.abs(z))) * pas01(.05, .2, y); return [x * b, y * b, z * b]; };
  g.add(piece('acierFin', nappe(calotte, 112, 30, { e: .03, dos: .08, couleur: (u, v) => { const [x, y, z] = calotte(u, v), m = Math.min(Math.abs(x), Math.abs(z)); let c = mele(S1, S2, .15 + .5 * bruit3(x * 5, y * 5, z * 5)); c = mele(c, fois(S2, .55), .7 * pas01(.1, .06, m) + .5 * pas01(.14, .07, y)); return mele(c, fois(S1, 1.2), .3 * pas01(.2, .6, y)); } })));
  // bandes de bronze : bord relevé, fond noirci où court la tresse
  const surOeuf = (x, y, z) => { const n = [x / A / A, y / B / B, z / C / C], l = Math.hypot(...n); return [[x, y, z], n.map(q => q / l)]; }, fils = [], rail = (t, u) => Math.abs(u) < .78 ? NI : mele(BR, CL, .45);
  const front = (u, t) => { const a = t * TAU, s = Math.sin(a), c = Math.cos(a), y = Y0 + u, k = Math.sqrt(1 - (Math.max(0, y) / B) ** 2), l = Math.hypot(s / A, c / C); return [[s * A * k, y, c * C * k], [s / A / l, 0, c / C / l]]; };
  fils.push(ruban(Array.from({ length: 110 }, (_, i) => front(0, i / 110)), { w: WB, e: .027, c: rail, ferme: true, profil: RAIL }));
  for (const L of tresse(front, { A: .0325, ondes: 24, h: .0065, d: .011 })) fils.push(ruban(L.slice(0, -1), { w: .0115, e: .0085, c: CL, ferme: true, flancs: .5 }));
  for (const [s, cote] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) { const monte = (u, t) => { const f = .13 + t * 1.26, y = B * Math.sin(f), q = Math.sqrt(Math.max(0, 1 - (y / B) ** 2 - (u / (cote ? C : A)) ** 2)); return cote ? surOeuf(s * A * q, y, -s * u) : surOeuf(s * u, y, s * C * q); };
    fils.push(ruban(Array.from({ length: 26 }, (_, i) => monte(0, i / 25)), { w: .056, e: .023, c: rail, profil: RAIL }));
    for (const L of tresse(monte, { A: .0265, ondes: 6, h: .006, d: .009 })) fils.push(ruban(L, { w: .0105, e: .0085, c: CL, flancs: .5 })); }
  g.add(piece('bronze', fusion(fils)));
  // lunettes et nasal, d'une seule plaque qui suit la tête ; le nez s'avance
  const OX = .19, OY = -.172, sur = (x, y) => C * Math.sqrt(Math.max(.02, 1 - (x / A) ** 2)) + .012 * pas01(-.05, -.08, y) + .055 * pas01(-.12, -.36, y) * Math.exp(-((x / .1) ** 2)) + .016 * Math.exp(-((x / .032) ** 2)) * pas01(-.05, -.12, y);
  const trou = (x, y) => { const X = Math.abs(x) - OX, V = y - OY - .1 * X; return (Math.hypot(X / .122, V / .078) - 1) * .078; };
  const contour = (x, y) => { const X = Math.abs(x) - OX; let d = (Math.hypot(X / .19, (y - OY) / .148) - 1) * .148; d = uni(d, os2(x, y, 0, [0, -.06, 0], [0, -.375, 0], .05, .058), .06); return Math.max(uni(d, Math.max(Math.abs(x) - .3, Math.abs(y + .07) - .03), .03), y + .042); };
  const plaque = (x, y) => Math.max(contour(x, y), -trou(x, y));
  const lunettes = (x, y, z) => { const d2 = plaque(x, y), e = z - sur(x, y); return inter(Math.abs(e * .82) - .015, Math.max(d2, -z), .006); };
  g.add(piece('acierFin', sculpte(lunettes, [-.42, -.48, .2, .42, -.01, .74], .0125, { ombre: .45, couleur: (x, y, z, nx, ny, nz) => { if (nz < -.3) return [.06, .05, .055]; return mele(mele(S1, S2, .1 + .5 * bruit3(x * 7, y * 7, z * 7)), fois(S1, 1.2), .4 * Math.max(0, ny)); } })));
  const face = (x, y) => { const h = .004, n = [-(sur(x + h, y) - sur(x - h, y)) / (2 * h), -(sur(x, y + h) - sur(x, y - h)) / (2 * h), 1], l = Math.hypot(...n); return [[x, y, sur(x, y) + .016], n.map(q => q / l)]; }, garni = [];
  // bord ourlé de bronze : on suit le contour de la plaque, d'une tempe à l'autre
  { const L = [], h = .003, e = -.009; let x = .372, y = -.1; for (let i = 0; i < 190 && !(x < 0 && y > -.075); i++) { let gx, gy; for (let j = 0; j < 4; j++) { gx = (contour(x + h, y) - contour(x - h, y)) / (2 * h); gy = (contour(x, y + h) - contour(x, y - h)) / (2 * h); const l = Math.hypot(gx, gy) || 1, d = (contour(x, y) - e) / l; gx /= l; gy /= l; x -= gx * d; y -= gy * d; } L.push(face(x, y)); x += gy * .012; y -= gx * .012; }
    garni.push(ruban(L, { w: .0135, e: .017, c: CL, flancs: .6 })); }
  for (const s of [1, -1]) {
    garni.push(ruban(Array.from({ length: 56 }, (_, i) => { const a = s * i / 56 * TAU, X = Math.cos(a) * .131, x = s * OX + s * X; return face(x, OY + .1 * X + Math.sin(a) * .087); }), { w: .0115, e: .014, c: CL, ferme: true, flancs: .6 }));   // cerne de l'œil
    garni.push(ruban(Array.from({ length: 48 }, (_, i) => { const t = i / 47, x = .045 + .3 * t, y = -.088 + .018 * Math.sin(PI * Math.min(1, t * 1.25)) - .055 * pas01(.5, 1, t); return face(s * x, y); }), { w: .018, e: .025, effile: .12, c: t => Math.sin(t * 110) > .55 ? NI : CL }));   // sourcil strié
  }
  // chevrons gravés le long du nez
  for (let i = 0; i < 5; i++) { const y = -.215 - i * .036; garni.push(ruban([-1, -.5, 0, .5, 1].map(u => face(u * .03, y + .02 * Math.abs(u) - .02)), { w: .0062, e: .007, c: CL })); }
  g.add(piece('bronze', fusion(garni)));
  // camail : pend du bandeau, se resserre au cou, se referme sous le menton et s'évase sur les épaules ; deux rangs d'anneaux de bronze au bord
  const a0 = .98, plis = (u, v) => .014 * Math.sin(u * 46 + 1.3 * Math.sin(u * 17)) * pas01(.15, .8, v);
  const camail = (u, v) => { const a1 = a0 - .5 * pas01(.25, 1, v), a = a1 + (TAU - 2 * a1) * u, L = .53 + .03 * Math.sin(u * 46), y = -.03 - L * v, r = .995 - .09 * Math.sin(PI * Math.min(1, v * 1.15)) + .13 * pas01(.62, 1, v) + plis(u, v); return [Math.sin(a) * A * r, y, Math.cos(a) * C * r]; };
  const M1 = rgb(o.maille), M2 = rgb(o.maille2);
  g.add(enMailles(nappe(camail, 150, 34, { anneaux: [84, 28], e: .014, dos: .12, couleur: (u, v) => v > .93 ? CL : mele(M1, M2, .5 + .5 * Math.sin(u * 46 + 2.6) * pas01(.1, .6, v)) })));
  const k = new Kit(171); k.varie = .04;
  // rivets à tête ronde, des deux côtés des bandes ; couture du camail sous le bandeau
  const riv = (x, y, z, r, m = 'bronze', c = o.clair) => { const [q, n] = surOeuf(x, y, z); k.boule(m, c, r, q[0] + n[0] * .012, q[1] + n[1] * .012, q[2] + n[2] * .012, { n: 10 }); };
  for (const f of [.3, .56, .82, 1.08]) for (const s of [1, -1]) for (const t of [1, -1]) { const y = B * Math.sin(f), u = t * (large(y) + .024), q = w => Math.sqrt(Math.max(0, 1 - (y / B) ** 2 - (u / w) ** 2)); riv(u, y, s * C * q(A), .0145); riv(s * A * q(C), y, u, .0145); }
  // sommet : rosace perlée et courte pointe d'acier
  k.tour('bronze', o.bronze, [[.118, -.03], [.122, -.012], [.108, .004], [.09, .006], [.082, .02], [.05, .03], [.046, .05], [.0005, .055]], 40, 0, B, 0);
  for (let i = 0; i < 20; i++) { const a = TAU * i / 20; k.boule('bronze', o.clair, .0125, Math.sin(a) * .1, B + .006, Math.cos(a) * .1, { n: 8 }); }
  k.tore('bronze', o.clair, .046, .0125, 0, B + .05, 0, { rx: PI / 2, n: 24 });
  k.tour('acierFin', o.acier, [[.04, .045], [.034, .075], [.018, .13], [.0005, .19]], 20, 0, B, 0);
  g.add(monter(k)); return g;
}
