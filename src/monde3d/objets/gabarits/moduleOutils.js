/* OUTILS DES MODULES (famille modules : puces, boîtiers, capsules, cristaux de science-fiction). Ce n'est pas un gabarit.
   - formes 2D : rectA (rectangle aux coins ronds), rond, ngone, arrondi (adoucit les coins d'un contour), baton (trait aux bouts ronds), ellipse.
   - symbole(k, nom, { m, c, accent, mA, x, y, z, s, e, rx, ry, rz }) : emblème plat posé face à +z (ou tourné par rx, ry, rz), centré en (x, y, z),
     de demi-taille s ; dessiné dans une case [-1, 1]², épaisseur e (dans la case). Noms : crane (os: true pour les tibias), epees, interdit,
     muet (haut-parleur barré), oeilFerme, eclair, invite (>_), piece, globe, duel (deux têtes de créatures et un éclair).
   - habiller(groupe) : après monter(k), donne leurs matières propres aux lots « lueur » (luit de sa couleur, voyants, écrans, hologrammes),
     « vitre » (verre un peu plus présent que celui des objets ; habiller(g, { vitre: opacité })) et « halo » (faisceau translucide).
   - eclairs(k, m, c, pts, r) : ligne brisée aux angles vifs (étincelles), chaque segment droit. */
import { THREE, enrichir } from '../../socle/index.js';

export const PI = Math.PI;
export const rond = (r, n = 32, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2; return [dx + Math.cos(a) * r, dy + Math.sin(a) * r]; });
export const ellipse = (a, b, n = 32, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * PI * 2; return [dx + Math.cos(t) * a, dy + Math.sin(t) * b]; });
export const ngone = (r, n, a0 = PI / 2, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + i / n * PI * 2; return [dx + Math.cos(a) * r, dy + Math.sin(a) * r]; });
export function rectA(w, h, r, n = 5, dx = 0, dy = 0) {
  const p = [], q = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4);
  for (const [cx, cy, a0] of [[w / 2 - q, h / 2 - q, 0], [-w / 2 + q, h / 2 - q, PI / 2], [-w / 2 + q, -h / 2 + q, PI], [w / 2 - q, -h / 2 + q, PI * 1.5]])
    for (let i = 0; i <= n; i++) { const a = a0 + i / n * PI / 2; p.push([dx + cx + Math.cos(a) * q, dy + cy + Math.sin(a) * q]); }
  return p;
}
/* coins arrondis : chaque sommet devient une courbe qui part à r de lui sur ses deux côtés */
export function arrondi(pts, r, n = 4) {
  const o = [], N = pts.length;
  for (let i = 0; i < N; i++) {
    const a = pts[(i + N - 1) % N], v = pts[i], b = pts[(i + 1) % N], la = Math.hypot(a[0] - v[0], a[1] - v[1]), lb = Math.hypot(b[0] - v[0], b[1] - v[1]), q = Math.min(r, la * .45, lb * .45);
    const p0 = [v[0] + (a[0] - v[0]) / la * q, v[1] + (a[1] - v[1]) / la * q], p1 = [v[0] + (b[0] - v[0]) / lb * q, v[1] + (b[1] - v[1]) / lb * q];
    for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; o.push([u * u * p0[0] + 2 * u * t * v[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * v[1] + t * t * p1[1]]); }
  }
  return o;
}
/* trait de (x0, y0) à (x1, y1), largeur w, bouts ronds */
export function baton(x0, y0, x1, y1, w, n = 6) {
  const a = Math.atan2(y1 - y0, x1 - x0), r = w / 2, p = [];
  for (let i = 0; i <= n; i++) { const t = a - PI / 2 + i / n * PI; p.push([x1 + Math.cos(t) * r, y1 + Math.sin(t) * r]); }
  for (let i = 0; i <= n; i++) { const t = a + PI / 2 + i / n * PI; p.push([x0 + Math.cos(t) * r, y0 + Math.sin(t) * r]); }
  return p;
}
/* contour décalé vers son centre (pour un panneau en retrait du bord) */
export const retrait = (pts, k) => pts.map(([x, y]) => [x * k, y * k]);

/* --- matières propres --- */
let lueur, halo; const vitres = {};
const matLueur = () => lueur ||= enrichir(new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .3, metalness: 0, clearcoat: .7, clearcoatRoughness: .2 }), { cle: 'mod-lueur', emission: 'totalEmissiveRadiance+=diffuseColor.rgb*.6;' });
const matVitre = op => vitres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: op, depthWrite: false });
const matHalo = () => halo ||= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .32, depthWrite: false, side: THREE.DoubleSide });
export function habiller(g, { vitre = .42 } = {}) {
  for (const m of g.children) {
    if (m.name === 'lueur') { m.material = matLueur(); m.castShadow = false; }
    else if (m.name === 'vitre') { m.material = matVitre(vitre); m.castShadow = false; }
    else if (m.name === 'halo') { m.material = matHalo(); m.castShadow = false; m.receiveShadow = false; m.renderOrder = 2; }
  }
  return g;
}

/* --- emblèmes --- */
const tete = (cx, cy, f) => { // tête de créature ronde, deux oreilles pointues, tournée vers f (1 : droite, -1 : gauche)
  const h = rond(.3, 24, cx, cy), o1 = [[cx + f * .02, cy + .22], [cx + f * .14, cy + .58], [cx + f * .22, cy + .18]], o2 = [[cx - f * .2, cy + .16], [cx - f * .3, cy + .52], [cx - f * .04, cy + .26]];
  return { h, o1, o2, oeil: [cx + f * .13, cy + .05] };
};
export function symbole(k, nom, { m = 'email', c = '#f4f0e6', accent = '#d8202a', mA = m, x = 0, y = 0, z = 0, s = .1, e = .07, rx = 0, ry = 0, rz = 0, os = false, fond = '#14161c', angle = .72 } = {}) {
  k.pousse(x, y, z, ry, s, rx, rz);
  const P = (mm, cc, pts, dz = 0, t = {}) => k.plaque(mm, cc, pts, e, 0, 0, e / 2 + dz, t);
  if (nom === 'crane') {
    const cr = []; for (let i = 0; i <= 22; i++) { const a = -.6 + i / 22 * (PI + 1.2); cr.push([Math.cos(a) * .62, .2 + Math.sin(a) * .62]); }
    cr.push([-.36, -.28], [-.36, -.62], [.36, -.62], [.36, -.28]);
    P(m, c, cr, 0, { trous: [rond(.18, 14, -.25, .15), rond(.18, 14, .25, .15), [[0, -.02], [-.1, -.2], [.1, -.2]], rectA(.07, .16, .03, 2, -.12, -.48), rectA(.07, .16, .03, 2, .12, -.48), rectA(.07, .16, .03, 2, 0, -.48)] });
    if (os) for (const sg of [-1, 1]) {
      P(m, c, baton(-.82, -.86 * sg, .82, .86 * sg, .17), -e * .55);
      for (const [bx, by] of [[-.82, -.86 * sg], [.82, .86 * sg]]) { const nx = -sg * .7, ny = .7; for (const d of [-1, 1]) P(m, c, rond(.13, 12, bx + d * nx * .12, by + d * ny * .12), -e * .55); }
    }
  } else if (nom === 'epees') {
    [-1, 1].forEach((sg, i) => {
      k.pousse(0, 0, 0, 0, 1, 0, sg * angle);
      const dz = i * e * .45;
      P(m, c, [[-.085, -.4], [.085, -.4], [.085, .72], [0, .94], [-.085, .72]], dz);
      P(mA, accent, rectA(.5, .11, .04, 3, 0, -.46), dz); P(mA, accent, rectA(.1, .3, .03, 3, 0, -.66), dz); P(mA, accent, rond(.09, 12, 0, -.86), dz);
      k.tire();
    });
  } else if (nom === 'interdit') {
    P(mA, accent, rond(1, 48), 0, { trous: [rond(.8, 48)] });
    P(mA, accent, baton(-.6, .6, .6, -.6, .17), 0);
  } else if (nom === 'muet') {
    P(m, c, arrondi([[-.86, -.27], [-.48, -.27], [-.06, -.64], [-.06, .64], [-.48, .27], [-.86, .27]], .06));
    P(mA, accent, baton(.22, .32, .86, -.32, .19)); P(mA, accent, baton(.22, -.32, .86, .32, .19), e * .3);
  } else if (nom === 'oeilFerme') {
    const H = [], B = [], L = 18; for (let i = 0; i <= L; i++) { const t = -1 + 2 * i / L, xx = .86 * t, yy = .18 - .42 * (1 - t * t); H.push([xx, yy + .08]); B.push([xx, yy - .08]); }
    P(m, c, arrondi([...B, ...H.reverse()], .03, 2));
    for (const t of [-.72, -.36, 0, .36, .72]) { const xx = .86 * t, yy = .18 - .42 * (1 - t * t) - .08, d = .84 * t / .86, nl = Math.hypot(d, 1); P(m, c, baton(xx, yy, xx + d / nl * .26, yy - .26 / nl, .11)); }
  } else if (nom === 'eclair') {
    P(m, c, [[.2, 1], [-.45, -.05], [-.02, -.05], [-.25, -1], [.5, .12], [.06, .12], [.38, 1]]);
  } else if (nom === 'invite') {
    P(m, c, baton(-.62, .42, -.1, 0, .2)); P(m, c, baton(-.1, 0, -.62, -.42, .2), e * .2); P(m, c, baton(.08, -.46, .64, -.46, .18));
  } else if (nom === 'piece') {
    P(m, c, rond(1, 40), 0, { trous: [rond(.78, 40)] }); P(mA, accent, rond(.78, 40), -e * .3); P(m, c, rond(.5, 32), 0, { trous: [rond(.36, 32)] });
  } else if (nom === 'globe') {
    P(m, c, rond(1, 48), 0, { trous: [rond(.84, 48)] });
    P(m, c, ellipse(.46, .92, 40), 0, { trous: [ellipse(.32, .8, 40)] });
    P(m, c, rectA(1.7, .13, .05, 2)); P(m, c, rectA(1.4, .1, .04, 2, 0, .48)); P(m, c, rectA(1.4, .1, .04, 2, 0, -.48));
  } else if (nom === 'duel') {
    const A = tete(-.56, -.08, 1), Bt = tete(.56, -.08, -1);
    for (const [T, col] of [[A, c], [Bt, accent]]) { P(m, col, T.h); P(m, col, T.o1); P(m, col, T.o2); P('email', '#ffffff', rond(.075, 12, ...T.oeil), e * .5); P('email', fond, rond(.04, 10, T.oeil[0] + (T === A ? .02 : -.02), T.oeil[1]), e * .8); }
    k.pousse(0, .02, 0, 0, .4); P(mA, '#d89a00', [[.2, 1], [-.45, -.05], [-.02, -.05], [-.25, -1], [.5, .12], [.06, .12], [.38, 1]], e * .3); k.tire();
  }
  return k.tire();
}

/* ligne brisée : segments droits (une courbe lissée ferait des ressorts), une perle à chaque angle */
export function eclairs(k, m, c, pts, r) {
  for (let i = 0; i + 1 < pts.length; i++) k.tube(m, c, [pts[i], pts[i + 1]], r, 2, 6);
  for (let i = 1; i + 1 < pts.length; i++) k.boule(m, c, r, ...pts[i], { n: 8 });
  return k;
}
