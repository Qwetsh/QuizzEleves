/* GALEA : casque impérial de centurion. Timbre de fer embouti (sourcils repoussés au front, côtes à la nuque), large couvre-nuque débordant,
   visière et garde-oreilles de laiton, paragnathides articulées (échancrures de l'œil et de la bouche) ourlées de laiton,
   et le cimier de crin rouge posé EN TRAVERS, d'une oreille à l'autre : la marque du centurion.
   legionGalea({ acier, acierSombre, laiton, laitonClair, rouge, rougeSombre, rougeClair, cuir, h: hauteur du crin })
   Repère : le bord du front sur y = 0 (tour de tête de rayon ≈ .5), la calotte vers +y, le visage vers +z ; les joues descendent à y ≈ -.54. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, inter, oeuf, pas01, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { poly } from './joaillerie.js';
import { LEGION, TAU, tenir, teintes, legionRosette, legionContour, legionNappe, legionMeches, legionPiece as piece, legionMonter as monter } from './legionOutils.js';

const A = .54, B = .53, C = .585, R0 = .54, EP = .026, YN = -.235;   // demi-largeur, hauteur, demi-profondeur, épaisseur, bas de la nuque
const cloche = (v, c, l) => Math.exp(-(((v - c) / l) ** 2));

/* paragnathide à plat : (angle depuis l'avant × R0, hauteur) ; charnière en haut, échancrures de l'œil et de la bouche devant */
const JOUE = legionContour([[.74, .0], [1.34, .0, .0], [1.38, -.2, .06], [1.3, -.4, .12], [1.0, -.535, .1], [.6, -.52, .12], [.53, -.44, -.2], [.55, -.285, -.26]].map(([a, y, b]) => [a * R0, y, -(b || 0)]), 8);

export function legionGalea(P = {}) {
  const o = { ...LEGION, h: .27, ...P }, T = teintes(o), D = fois(T.cuirSombre, .7);
  const g = new THREE.Group();
  const rr = (x, z) => (Math.hypot(x / A, z / C) - 1) * R0;
  const ext = (x, y, z) => y >= 0 ? oeuf(x, y, z, A, B, C) : rr(x, z);
  const bas = u => .085 * cloche(u, 1.56, .17) + YN * pas01(1.76, 1.97, u);                         // bord : droit au front, arche à l'oreille, long à la nuque
  const sourcils = (u, y) => { let b = 0; if (u < .03 || u > 1.15 || y < .05 || y > .46) return 0; // trois plis qui partent de la racine du nez et s'ouvrent vers la tempe
    const t = u / 1.1; for (let i = 0; i < 3; i++) b = Math.max(b, cloche(y, .105 + .12 * Math.sin(Math.PI * Math.min(1, t * 1.02)) * (1 + .12 * i) + i * (.036 + .032 * t), .019)); return .0155 * b * pas01(.03, .16, u) * pas01(1.12, .9, u); };
  const cotes = (u, y) => u < 1.8 ? 0 : .012 * (cloche(y, -.0, .019) + cloche(y, -.07, .019) + cloche(y, -.14, .019)) * pas01(1.95, 2.25, u);
  const lNuque = u => u < 1.84 ? 0 : .03 + .3 * pas01(1.84, 2.4, u), yNuque = r => YN + .012 - .3 * r - .25 * r * r;
  const acier = (x, y, z, nx, ny) => { const c = mele(T.acier, T.acierSombre, .1 + .4 * bruit3(x * 4.5, y * 4.5, z * 4.5) + .2 * pas01(.62, .8, bruit3(x * 19, y * 19, z * 19))); return mele(c, fois(T.acier, 1.25), .35 * Math.max(0, ny)); };
  { // timbre : une nappe qui part du sommet par l'intérieur, passe le bord et remonte par l'extérieur ; colonnes plus serrées au front, pour les sourcils
    const us = [], nf = finesse(104), nd = finesse(64); for (let i = 0; i < nf; i++) us.push(-1.2 + 2.4 * i / nf); for (let i = 0; i <= nd; i++) us.push(1.2 + (TAU - 2.4) * i / nd);
    const vs = [-1, -.8, -.6, -.4, -.2, -.05, 0], no = finesse(62); for (let i = 0; i <= no; i++) vs.push(.004 + .996 * (i / no) ** 1.2);
    g.add(piece('acierFin', legionNappe(us, vs, (a, v) => { const u = Math.abs(a > Math.PI ? TAU - a : a), yb = bas(u), f0 = yb < 0 ? yb / B : Math.asin(yb / B), f = f0 + (Math.PI / 2 - f0) * Math.abs(v), y = f < 0 ? f * B : B * Math.sin(f), r = f < 0 ? 1 : Math.cos(f);
      const sa = Math.sin(a), ca = Math.cos(a), n = [sa * r / A, f < 0 ? 0 : Math.sin(f) / B, ca * r / C], l = Math.hypot(...n), h = v <= 0 ? -EP : sourcils(u, y) + cotes(u, y), p = [sa * r * A + n[0] / l * h, y + n[1] / l * h, ca * r * C + n[2] / l * h];
      const creux = .3 * Math.max(0, cloche(h, .003, .003)) * (h > .0005 ? 1 : 0); return [p, v <= 0 ? D : fois(acier(...p, 0, n[1] / l), 1 - creux)]; }, { ferme: true })));
    // couvre-nuque : dessus à deux côtes, bord rond, dessous
    const rs = [...Array.from({ length: 13 }, (_, i) => i / 12), 1.012, 1.0, .8, .4, 0], ns = finesse(72);
    g.add(piece('acierFin', legionNappe(Array.from({ length: ns + 1 }, (_, i) => 1.85 + (TAU - 3.7) * i / ns), rs.map((q, i) => i), (a, i) => { const u = Math.abs(a > Math.PI ? TAU - a : a), l = lNuque(u), dessous = i > 13, q = rs[i], r = -.024 + (l + .024) * q, k = 1 + r / R0, y = yNuque(r) + (i === 13 ? 0 : dessous ? -.011 : .011 + .013 * (cloche(q, .42, .055) + cloche(q, .7, .055)));
      const p = [Math.sin(a) * A * k, y, Math.cos(a) * C * k]; return [p, dessous ? fois(T.acierSombre, .7) : fois(acier(...p, 0, .8), 1 - .35 * pas01(.16, 0, q))]; }, { sens: -1 })));
  }

  // visière de laiton : un bandeau riveté au front et son bec, qui pare les coups de taille
  const bec = u => .018 + .1 * pas01(1.34, .7, u);
  const visiere = (x, y, z) => { const r = rr(x, z), u = Math.abs(Math.atan2(x, z)); if (z < .05) return Math.max(.05 - z, .03);
    const band = inter(Math.abs(r - .006) - .012, Math.abs(y - .045) - .036, .006), b = inter(Math.abs(y - .05 + .16 * r) - .0115, Math.max(r - bec(u), -r - .01), .009);
    return inter(uni(band, b, .018), (u - 1.3) * .5, .012); };
  const lait = (x, y, z, nx, ny) => mele(mele(T.laiton, fois(T.laiton, .62), .55 * bruit3(x * 9, y * 9, z * 9)), T.laitonClair, .55 * Math.max(0, ny));
  g.add(piece('laiton', sculpte(visiere, [-A - .06, -.02, .0, A + .06, .13, C + .15], .0125, { couleur: lait, ombre: .5 })));

  // paragnathides : tôle bombée qui se resserre vers le menton, bord arrière relevé, filet repoussé le long du bord
  const ser = y => 1.012 - .1 * pas01(-.08, -.52, y), ev = (u, y) => .04 * pas01(1.05, 1.38, u) * pas01(-.1, -.36, y), PJ = poly(JOUE);
  const joue = (x, y, z) => { const X = Math.abs(x); if (z < -.12 || y > .06) return Math.max(-.12 - z, y - .06, .02); const u = Math.atan2(X, z), s = ser(y), e = (Math.hypot(X / (A * s), z / (C * s)) - 1) * R0 * s - ev(u, y), d2 = PJ(u * R0, y);
    const q = Math.hypot((u * R0 - .545 - .12 * (y + .26)) / .105, (y + .27) / .165), rel = .013 * cloche(q, 1, .13) + .024 * pas01(.72, .1, q); return inter(Math.max(e - .011 - rel, -e - .018), d2, .008); };
  g.add(piece('acierFin', sculpte(joue, [-A - .07, -.57, -.14, A + .07, .05, C + .05], .0128 * finesse(100) / 100, { ombre: .5, couleur: (x, y, z, nx, ny, nz) => nx * x / A + nz * z / C < 0 ? D : acier(x, y, z, nx, ny, nz) })));
  const surJoue = (s, a, y, h = .012) => { const q = ser(y), e = ev(a, y) + h, n = [s * Math.sin(a) * C, 0, Math.cos(a) * A], l = Math.hypot(...n); return [[s * Math.sin(a) * (A * q + e), y, Math.cos(a) * (C * q + e)], n.map(v => v / l)]; };

  const k = new Kit(171); k.varie = .03;
  const surf = (a, y) => surface(ext, [Math.sin(a) * 1.5, y, Math.cos(a) * 1.5], [-Math.sin(a), 0, -Math.cos(a)]);
  for (const s of [1, -1]) {
    k.tube('laiton', o.laiton, JOUE.map(([u, y]) => surJoue(s, u / R0, y, .002)[0]), .0125, finesse(110), 6, true);      // ourlet
    for (const [a, y, r] of [[1.27, -.14, .03], [1.2, -.41, .03], [.7, -.465, .03]]) { tenir(k, ...surJoue(s, a, y, .016)); legionRosette(k, o.laiton, o.laitonClair, r); k.tire(); }
    { const [q, n] = surJoue(s, 1.0, -.27, .036); tenir(k, q, n); legionRosette(k, o.laiton, o.laitonClair, .05, 10, o.rouge); k.tire(); }
    { const [q, n] = surJoue(s, 1.02, -.01, .012); tenir(k, q, n, .004); k.cyl('laiton', o.laitonClair, .014, .014, .21, 10, 0, -.105 + .006, .004, { rz: Math.PI / 2 }); k.plaque('laiton', o.laiton, legionContour([[-.1, 0], [-.1, -.045, .5], [-.045, -.045], [-.04, -.05, .55], [.04, -.05], [.045, -.045, .5], [.1, -.045], [.1, 0]]), .008, 0, 0, .002, { bord: .002 }); for (const x of [-.07, 0, .07]) k.boule('laiton', o.laitonClair, .009, x, x ? -.042 : -.05, .008, { n: 8 }); k.tire(); }
    // garde-oreille : ourlet de laiton en accent circonflexe sur l'arche, débordant
    { const pts = []; for (let i = 0; i <= 26; i++) { const a = 1.26 + .72 * i / 26, y = Math.max(YN + .012, bas(a) + .004), e = .04 * Math.sin(Math.PI * Math.min(1, i / 17)) ** 1.5 - .006; pts.push([s * Math.sin(a) * (A + e), y, Math.cos(a) * (C + e)]); } k.tube('laiton', o.laiton, pts, .0165, finesse(36), 7); }
    // lacet de cuir passé dans l'anneau du menton, noué
    { const [q, n] = surJoue(s, .6, -.5, .014); tenir(k, q, n); k.tore('laiton', o.laitonClair, .02, .0055, 0, -.01, .004, { n: 16 }); k.tube('cuirFin', o.cuir, [[0, -.02, .006], [-s * .012, -.07, .004], [s * .004, -.12, -.01]], .0085, 10, 6); k.tube('cuirFin', o.cuirClair, [[0, -.02, .008], [s * .02, -.06, .012], [s * .016, -.1, .004]], .0075, 10, 6); k.boule('cuirFin', o.cuir, .014, 0, -.028, .008, { n: 10 }); k.tire(); }
    for (const a of [.0, .24, .48, .72, .96].slice(s > 0 ? 0 : 1)) { const [q, n] = surf(s * a, .07); tenir(k, q, n, .02); k.boule('laiton', o.laitonClair, .0135, 0, 0, 0, { n: 10, sz: .7 }); k.tire(); }
    { const [q, n] = surf(s * 1.2, .05); tenir(k, q, n, .016); legionRosette(k, o.laiton, o.laitonClair, .042, 10, o.rouge); k.tire(); }
  }
  { // ourlet du couvre-nuque, et l'anneau de suspension au milieu
    const pts = []; for (let i = 0; i <= 44; i++) { const a = 1.89 + (TAU - 3.78) * i / 44, u = Math.abs(a > Math.PI ? TAU - a : a), l = lNuque(u); pts.push([Math.sin(a) * A * (1 + l / R0), yNuque(l), Math.cos(a) * C * (1 + l / R0)]); } k.tube('laiton', o.laiton, pts, .0145, finesse(72), 7);
    const r = lNuque(Math.PI) * .84; k.pousse(0, yNuque(r) + .022, -C * (1 + r / R0), 0, 1, -.5); k.tore('laiton', o.laitonClair, .03, .007, 0, .018, 0, { n: 20 }); k.tire();
  }

  // cimier : étui de laiton en arche d'une oreille à l'autre, posé sur une fourche, puis le crin taillé en brosse
  const F = 1.2, zc = -.03, e2 = (x, y) => oeuf(x, y, 0, A, B, C), E0 = .04, E1 = .088;
  const etui = (x, y, z) => inter(inter(Math.abs(e2(x, y) - (E0 + E1) / 2) - (E1 - E0) / 2, Math.abs(z - zc) - .038, .008), (Math.abs(Math.atan2(x, y)) - F) * .55, .008);
  g.add(piece('laiton', sculpte(etui, [-A - .12, .08, zc - .06, A + .12, B + .12, zc + .06], .0132 * finesse(100) / 100, { couleur: lait, ombre: .35 })));
  const arche = (f, h) => { const q = [Math.sin(f) * (A + h), Math.cos(f) * (B + h)], n = [Math.sin(f) / A, Math.cos(f) / B], l = Math.hypot(...n); return { q, n: n.map(v => v / l) }; };
  for (const z of [zc + .039, zc - .039]) for (const h of [E0 + .006, E1 - .004]) k.tube('laiton', o.laitonClair, Array.from({ length: 33 }, (_, i) => { const { q } = arche(-F + 2 * F * i / 32, h); return [...q, z]; }), .0065, finesse(56), 5);
  for (let i = 0; i < 13; i++) { const { q } = arche(-F * .94 + F * 1.88 * i / 12, (E0 + E1) / 2); for (const s of [1, -1]) k.boule('laiton', o.laitonClair, .0125, ...q, zc + s * .04, { n: 8, sz: .6 }); }
  for (const f of [-.95, 0, .95]) { const { q } = arche(f, 0), v = arche(f, 1).q; k.tube('laiton', o.laiton, [[...q, zc], [q[0] + (v[0] - q[0]) * .05, q[1] + (v[1] - q[1]) * .05, zc]], .026, 2, 10); k.pousse(q[0], q[1], zc, 0, 1, 0, -Math.atan2(v[0] - q[0], v[1] - q[1])); k.tore('laiton', o.laitonClair, .036, .009, 0, .006, 0, { rx: Math.PI / 2, n: 22 }); k.tire(); }
  const haut = f => o.h * (1 - .16 * Math.pow(Math.abs(f) / F, 3)), L = [], n = finesse(104), rangs = [-.03, -.018, -.006, .006, .018, .03], r = k.r;
  rangs.forEach((z0, j) => { const dehors = Math.abs(j - 2.5) / 2.5; for (let i = 0; i < n; i++) {
    const f0 = -F * .975 + F * 1.95 * (i + (j % 2) * .5) / n + (r() - .5) * .02, h = haut(f0) * (.95 + .07 * r()) * (1 - .07 * dehors * dehors), a = arche(f0, E1 - .012), b = arche(f0 * 1.03 + .02 * Math.sin(f0 * 23 + z0 * 40) + (r() - .5) * .03, E1 + h), z1 = zc + z0 * 1.9 + (r() - .5) * .016, pt = t => [a.q[0] + (b.q[0] - a.q[0]) * t, a.q[1] + (b.q[1] - a.q[1]) * t, zc + z0 + (z1 - zc - z0) * t * t];
    const v = .6 + .55 * r(); L.push({ p: [pt(0), pt(.35), pt(.7), pt(1)], r0: .0085, r1: .0108, c0: T.rougeSombre, c1: fois(T.rouge, v), c2: mele(fois(T.rouge, v * 1.1), T.rougeClair, .6 * r()) });
  } });
  g.add(piece('crin', legionMeches(L, { m: 4, n: 4 })));
  const ame = (x, y, z) => { const f = Math.atan2(x / A, y / B), e = e2(x, y); return inter(Math.max(E1 - .01 - e, e - E1 - haut(f) * .9), Math.max(Math.abs(z - zc) - .026 - .07 * Math.max(0, e - E1), (Math.abs(f) - F * .97) * .5), .01) + .006 * Math.sin(f * 90); };
  g.add(piece('crin', sculpte(ame, [-A - .42, .0, zc - .09, A + .42, B + .4, zc + .09], .024, { couleur: () => mele(T.rougeSombre, T.rouge, .25), ombre: 0 })));
  g.add(monter(k)); return g;
}
