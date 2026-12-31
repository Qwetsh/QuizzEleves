/* LIVRE : grimoires, almanachs, carnets. Plats de cuir sculptés (rembourrés, mors creusé), bloc de pages en feuillets, dos plat ou arrondi à nerfs,
   coins de métal, cadre, emblème au centre du plat, fermoir, élastique, signets.
   Deux allures : fermé debout (ouverture > 0 : la couverture pivote sur le mors, feuillets soulevés et lueur entre les pages)
   ou ouvert à plat (pages bombées, signets en travers, sceau lumineux qui flotte au-dessus).
   livre({ forme: 'ferme' | 'ouvert', largeur, hauteur, epaisseur, dos: 'plat' | 'rond', nerfs, coinsRonds, cuir, cuirClair, tranche, trancheOr,
           metal, metalNom, clair, coins, gemmesCoins: [couleurs], cadre, embleme: { type: 'gemme' | 'soleil' | 'camee' | 'ampoule' | 'fourche', … },
           fermoir: { cuir }, sangle, crayon, signets: [{ couleur, haut, x, long, damier }], ouverture, lueur, sceau })
   Repère fermé : posé sur y = 0, couverture vers +z, dos vers -x. Ouvert : couché, pages vers +y, dos le long de z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile, corne } from '../../plateau/pieces/formes.js';
import { sculpte, surface, vers, uni, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

/* Rectangle aux coins arrondis (rayon rxy dans le plan x-y), extrudé sur z (demi-épaisseur c) avec arêtes adoucies (r) */
export const dalle = (x, y, z, a, b, c, rxy, r) => {
  const qx = Math.abs(x) - a + rxy, qy = Math.abs(y) - b + rxy, d2 = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rxy;
  const wx = d2 + r, wz = Math.abs(z) - c + r; return Math.hypot(Math.max(wx, 0), Math.max(wz, 0)) + Math.min(Math.max(wx, wz), 0) - r;
};
/* Ruban souple le long de points : largeur w, épaisseur e ; haut(p, t, tangente) → normale de la face (ou un vecteur fixe) ; ferme : boucle */
export function ruban(k, m, c, pts, w, haut = [0, 0, 1], e = .006, n = 28, ferme = false) {
  const cu = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), ferme), P = cu.getSpacedPoints(n), pos = [], idx = [], u = new THREE.Vector3(), s = new THREE.Vector3();
  for (let i = 0; i <= n; i++) {
    const t = cu.getTangentAt(i / n); u.set(...(typeof haut === 'function' ? haut(P[i], i / n, t) : haut)); s.crossVectors(t, u).normalize(); u.crossVectors(s, t).normalize();
    for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) { const q = P[i].clone().addScaledVector(s, a * w / 2).addScaledVector(u, b * e / 2); pos.push(q.x, q.y, q.z); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4; idx.push(a, b, a + 4, b, b + 4, a + 4); }
  if (!ferme) for (const [i, f] of [[0, 1], [n, 0]]) { const a = i * 4; f ? idx.push(a, a + 2, a + 1, a, a + 3, a + 2) : idx.push(a, a + 1, a + 2, a, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return k.add(m, g, c);
}
export const ovale = (a, b, n = 48, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2; return [dx + Math.sin(t) * a, dy + Math.cos(t) * b]; });
/* coin de métal : triangle au bord intérieur creusé (arc), le coin en (0, 0) */
const coin = (c, n = 8) => [[-.004, -.004], [c, -.004], ...Array.from({ length: n - 1 }, (_, i) => { const t = (i + 1) / n * Math.PI / 2; return [c - c * Math.sin(t), c - c * Math.cos(t)]; }), [-.004, c]];
/* cylindre couché le long de x, de x0 à x1 (r0 au départ, r1 à l'arrivée) */
const fois3 = (c, f) => new THREE.Color(c).multiplyScalar(f);
const barre = (k, m, c, r0, r1, x0, x1, n = 12, y = 0, z = 0) => k.cyl(m, c, r1, r0, x1 - x0, n, (x0 + x1) / 2, y - (x1 - x0) / 2, z, { rz: -Math.PI / 2 });
const flecheY = (l) => [[-l * .2, 0], [l * .2, 0], [l * .2, l * .55], [l * .5, l * .55], [0, l], [-l * .5, l * .55], [-l * .2, l * .55]];

export function livre(P = {}) {
  const o = { forme: 'ferme', largeur: .44, hauteur: .6, epaisseur: .16, dos: 'plat', nerfs: 0, coinsRonds: .012, cuir: '#6b3a22', cuirClair: null, tranche: '#d8bf86', trancheOr: false,
    metal: '#d9a84e', metalNom: 'or', clair: '#f4d688', coins: false, gemmesCoins: null, cadre: false, embleme: null, fermoir: null, sangle: null, crayon: null, signets: [],
    ouverture: 0, lueur: null, bombe: .007, sceau: null, ...P };
  return o.forme === 'ouvert' ? ouvert(o) : ferme(o);
}

/* EMBLÈME, posé dans le repère courant du kit (centre de l'emblème à l'origine, face vers +z) */
function embleme(k, E, o) {
  const M = o.metalNom, mc = o.metal, cl = o.clair;
  const serti = (x, y, r, c, z = .012) => { k.tore(M, cl, r * 1.18, r * .3, x, y, z, { n: 16 }); k.boule('gemme', c, r, x, y, z + .006, { n: 6, sz: .62 }); };
  if (E.type === 'gemme') { // rosace dorée, grosse gemme taillée, quatre petites
    k.plaque(M, mc, etoile(.135, .09, 8, Math.PI / 8), .012, 0, 0, .006, { bord: .004 });
    k.plaque(M, cl, etoile(.1, .07, 8), .01, 0, 0, .014, { bord: .003 });
    k.tore(M, cl, .066, .013, 0, 0, .022, { n: 28 });
    k.boule('gemme', E.couleur, .062, 0, 0, .024, { n: 8, sz: .62 });
    for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; serti(Math.cos(a) * .118, Math.sin(a) * .118, .02, E.petites || E.couleur, .016); }
  } else if (E.type === 'soleil') { // soleil d'argent aux rayons alternés, gemme au cœur
    k.plaque(M, mc, etoile(.12, .062, 12), .01, 0, 0, .006, { bord: .003 });
    k.plaque(M, cl, etoile(.085, .055, 12, Math.PI / 2 + Math.PI / 12), .01, 0, 0, .012, { bord: .002 });
    k.cyl(M, mc, .052, .056, .014, 28, 0, 0, .012, { rx: Math.PI / 2 });
    serti(0, 0, .032, E.couleur, .028);
  } else if (E.type === 'camee') { // portrait en buste dans un médaillon ovale perlé
    const a = E.a || .11, b = E.b || .14;
    k.plaque('email', E.fond || '#b4652c', ovale(a, b), .01, 0, 0, .004);
    k.tube(M, mc, ovale(a + .008, b + .008).map(([x, y]) => [x, y, .01]), .016, 96, 10, true);
    for (let i = 0; i < 30; i++) { const t = i / 30 * Math.PI * 2; k.boule(M, cl, .011, Math.sin(t) * (a + .036), Math.cos(t) * (b + .036), .008, { n: 8 }); }
    const pe = E.peau || '#6a3e26', hab = E.habit || '#2c1f1a', ch = E.cheveux || '#1d130e';
    k.dome('email', hab, 1, 0, -b * .9, .006, { sx: a * .84, sy: b * .5, sz: .026, n: 28 });                 // épaules
    k.cyl('email', pe, .024, .028, b * .4, 12, 0, -b * .5, .012, { sz: .7 });                                  // cou
    k.boule('email', pe, 1, 0, b * .08, .022, { sx: .047, sy: .06, sz: .03, n: 22 });                            // tête
    k.boule('email', ch, 1, 0, b * .02, .004, { sx: .064, sy: .088, sz: .03, n: 22 });                          // chevelure derrière la tête
    k.boule('email', ch, 1, 0, b * .2, .016, { sx: .05, sy: .044, sz: .03, n: 18 });                             // calotte
    for (let i = -2; i <= 2; i++) k.tube('email', fois3(ch, 1.6), [[i * .02, b * .4, .03], [i * .028, b * .1, .028], [i * .03, -b * .22, .024]], .006, 10, 5);   // tresses
    for (const [x, y, c] of [[0, b + .055, E.gemmes?.[0] || '#c4162c'], [0, -b - .055, E.gemmes?.[0] || '#c4162c'], [-a - .055, 0, E.gemmes?.[1] || '#1f9a5a'], [a + .055, 0, E.gemmes?.[1] || '#1f9a5a']]) serti(x, y, .022, c, .01);
  } else if (E.type === 'ampoule') { // l'idée : ampoule d'argent, verre jaune qui luit, rayons
    k.boule('email', E.couleur || '#f6cf4a', 1, 0, .022, .016, { sx: .058, sy: .064, sz: .028, n: 24 });
    k.tube('lumineux', E.lueur || '#ffd860', [[-.016, -.004, .043], [-.014, .024, .045], [0, .034, .046], [.014, .024, .045], [.016, -.004, .043]], .0045, 16, 5);
    for (let i = 0; i < 3; i++) k.cyl(M, i % 2 ? cl : mc, .028 - i * .002, .028 - i * .002, .013, 18, 0, -.04 - i * .014, .016, { rx: 0, sz: .5 });
    k.boule(M, mc, .01, 0, -.084, .016, { n: 8 });
    for (let i = 0; i < 5; i++) { const t = Math.PI / 2 + (i - 2) * .55, r0 = .085, r1 = .118; k.tube(M, cl, [[Math.cos(t) * r0, .022 + Math.sin(t) * r0, .012], [Math.cos(t) * r1, .022 + Math.sin(t) * r1, .012]], .008, 4, 6); }
  } else if (E.type === 'fourche') { // deux flèches qui partent d'un même tronc : le choix
    k.plaque(M, mc, [[-.014, -.11], [.014, -.11], [.014, -.01], [-.014, -.01]], .012, 0, 0, .008, { bord: .003 });
    for (const s of [-1, 1]) { k.pousse(0, -.015, .008, 0, 1, 0, -s * .62); k.plaque(M, mc, flecheY(.14), .012, 0, 0, 0, { bord: .003 }); k.tire(); }
    serti(0, -.018, .024, E.couleur, .016);
  }
}

/* LIVRE FERMÉ (ou entrouvert) */
function ferme(o) {
  const W = o.largeur, H = o.hauteur, T = o.epaisseur, e = o.plat ?? (T < .1 ? .016 : .024), d = o.chasse ?? .014, rc = o.coinsRonds;
  const C0 = rgb(o.cuir), C1 = o.cuirClair ? rgb(o.cuirClair) : fois(C0, 1.35);
  const teinte = (x, y, z, nx, ny) => { const c = mele(C0, C1, .12 + .42 * bruit3(x * 7 + 3, y * 7, z * 7)); return mele(c, fois(C1, 1.08), .3 * Math.max(0, ny)); };
  const plat = (x, y, z) => dalle(x - W / 2, y - H / 2, z, W / 2, H / 2, e / 2, rc, e * .45);    // un plat : x ∈ [0, W], centré sur z = 0
  const gonfle = (x, y) => { const bx = (x - W / 2) / (W / 2), by = (y - H / 2) / (H / 2); return o.bombe * Math.max(0, (1 - bx * bx) * (1 - by * by)); };
  // plat de devant dans son repère : le mors (charnière) à l'origine
  const devant = (x, y, z) => plat(x, y, z) - gonfle(x, y) * pas01(-e / 2, e / 2, z) + .0045 * Math.exp(-(((x - .034) / .006) ** 2)) * pas01(0, e / 2, z);
  const rond = o.dos === 'rond', cx = -W / 2 + T * .06, ea = T * .3, eb = T / 2 - e / 2;
  const nerfs = Array.from({ length: o.nerfs }, (_, i) => H * (.18 + .64 * (o.nerfs > 1 ? i / (o.nerfs - 1) : .5)));
  const dos = (x, y, z) => {
    const zl = z + T / 2 - e / 2; let v = plat(x + W / 2, y, zl) - gonfle(x + W / 2, y) * pas01(e / 2, -e / 2, zl);
    let s;
    if (rond) { const X = x - cx, l = Math.hypot(X / ea, z / eb), el = (l - 1) * Math.min(ea, eb); s = inter(inter(Math.abs(el) - e / 2, X, .004), Math.abs(y - H / 2) - H / 2, .008); }
    else s = dalle(z, y - H / 2, x + W / 2, T / 2, H / 2, e / 2, .002, e * .45);
    for (const yn of nerfs) s -= .009 * Math.exp(-(((y - yn) / .011) ** 2)) * pas01(-W / 2 + .02, -W / 2 - .01, x);
    return uni(v, s, .008);
  };
  const g = new THREE.Group();
  g.add(piece('cuir', sculpte(dos, [-W / 2 - (rond ? ea : 0) - e - .02, -.01, -T / 2 - .02, W / 2 + .01, H + .01, T / 2 + .01], .0065, { couleur: teinte, ombre: .55 })));
  const k = new Kit(o.graine || 7); k.varie = .025;
  { // bloc de pages : feuillets serrés (les joints dessinent les pages), gouttière creusée si le dos est rond
    const Tp = T - 2 * e - .002, n = Math.max(4, Math.round(Tp / .011)), x0 = -W / 2 + (rond ? -ea * .5 : e * .55), x1 = W / 2 - d, pc = new THREE.Color(o.tranche), pf = pc.clone().multiplyScalar(.78);
    for (let i = 0; i < n; i++) { const zc = -Tp / 2 + (i + .5) * Tp / n, u = zc / (Tp / 2), cr = rond ? .012 * (1 - u * u) : 0, pw = x1 - cr - x0 - .004 * k.r(), ph = H - 2 * d - .004 * k.r(); k.boite(o.trancheOr ? 'or' : 'papier', i % 2 ? pf : pc, pw, ph, Tp / n * .9, x0 + pw / 2, d + .001, zc); }
  }
  const metalCoin = (kk, cxx, cyy, sx, sy, z, ep) => { kk.plaque(o.metalNom, o.metal, coin(.065).map(([u, v]) => [cxx + sx * u, cyy + sy * v]), ep, 0, 0, z, { bord: .003 }); };
  const gemCoins = (kk, z) => { if (!o.gemmesCoins) return; [[.03, .03], [W - .03, .03], [W - .03, H - .03], [.03, H - .03]].forEach(([x, y], i) => { const c = o.gemmesCoins[i % o.gemmesCoins.length]; kk.tore(o.metalNom, o.clair, .016, .005, x + (x < W / 2 ? .006 : -.006), y + (y < H / 2 ? .006 : -.006), z, { n: 14 }); kk.boule('gemme', c, .014, x + (x < W / 2 ? .006 : -.006), y + (y < H / 2 ? .006 : -.006), z + .004, { n: 6, sz: .6 }); }); };
  if (o.coins) { // coins du plat de derrière, dans le repère du livre
    for (const [x, sx] of [[-W / 2, 1], [W / 2, -1]]) for (const [y, sy] of [[0, 1], [H, -1]]) if (x > 0 || !rond) metalCoin(k, x, y, sx, sy, -T / 2 + e / 2, e + .008);
  }
  for (const s of o.signets) { // signets : rubans qui pendent sous le livre (ou dépassent en haut), bout fourchu ou pompon
    const L = s.long || .16, x = -W / 2 + (s.x ?? .08), zr = (s.z ?? .5) * (T / 2 - e - .008), w = s.large || .032, c = s.couleur;
    if (s.haut) { const pts = [[x, H - d - .05, zr], [x + .004, H - d + .01, zr], [x + (s.penche || .01), H + L * .6, zr + .01], [x + (s.penche || .01) * 1.6, H + L, zr + .018]]; ruban(k, 'velours', c, pts, w, [0, 0, 1], .006, 16); }
    else {
      const b = s.balance || 0, pts = [[x, d + .05, zr], [x, d - .01, zr + .004], [x + b * .4, -L * .45, zr + .018], [x + b, -L, zr + .014]];
      ruban(k, 'velours', c, pts, w, [0, 0, 1], .006, 18);
      if (s.damier) for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2) { const t = .32 + i * .1, yy = -L * (t - .05); k.boite('velours', s.damier, w * .42, L * .085, .004, x + b * (t * t) + (j - .5) * w * .5, yy - L * .04, zr + .018 + .002); }
      for (const f of [-1, 1]) ruban(k, 'velours', c, [[x + b, -L + .01, zr + .014], [x + b + f * w * .3, -L - .03, zr + .012]], w * .45, [0, 0, 1], .006, 4);
    }
  }
  if (o.fermoir) { // lanière qui passe sur la tranche, depuis le plat de derrière
    const F = o.fermoir; k.boite('cuir', F.cuir, .012, .075, T + .004, W / 2 + .004, H / 2 - .0375, 0);
    k.boite('cuir', F.cuir, .06, .075, .012, W / 2 - .03, H / 2 - .0375, -T / 2 - .004);
  }
  if (o.sangle) { // élastique qui ceinture le carnet, près de la tranche (rectangle aux coins arrondis, dans le plan y-z)
    const xs = W / 2 - .055, hy = H / 2 + .004, hz = T / 2 + .004 + o.bombe * .5, p = .1, q = 2 / p, pts = [];
    for (let i = 0; i < 160; i++) { const t = i / 160 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); pts.push([xs, H / 2 + hy * Math.sign(c) * Math.abs(c) ** p, hz * Math.sign(s) * Math.abs(s) ** p]); }
    ruban(k, 'velours', o.sangle, pts, .028, (P) => { const Y = (P.y - H / 2) / hy, Z = P.z / hz, gy = Math.sign(Y) * Math.abs(Y) ** (q - 1) / hy, gz = Math.sign(Z) * Math.abs(Z) ** (q - 1) / hz, l = Math.hypot(gy, gz) || 1; return [0, gy / l, gz / l]; }, .007, 220, true);
  }
  g.add(monter(k));
  // couverture : plat sculpté et ses ornements, qui pivote sur le mors
  const couv = new THREE.Group(), kc = new Kit((o.graine || 7) + 1); kc.varie = .025;
  couv.add(piece('cuir', sculpte(devant, [-.012, -.012, -e / 2 - .012, W + .012, H + .012, e / 2 + o.bombe + .012], .0065, { couleur: teinte, ombre: .5 })));
  const surf = (x, y) => surface(devant, [x, y, .3], [0, 0, -1])[0][2];
  if (o.coins) for (const [x, sx] of [[0, 1], [W, -1]]) for (const [y, sy] of [[0, 1], [H, -1]]) if (x > 0 || !rond) metalCoin(kc, x, y, sx, sy, 0, e + .008);
  gemCoins(kc, e / 2 + .006);
  if (o.cadre) { // filet de métal en retrait des bords
    const m = o.cadre === true ? .045 : o.cadre, x0 = .06 + (rond ? 0 : .0), x1 = W - m, y0 = m, y1 = H - m, pts = [];
    const tr = (xa, ya, xb, yb) => { for (let i = 0; i < 10; i++) { const t = i / 10, x = xa + (xb - xa) * t, y = ya + (yb - ya) * t; pts.push([x, y, surf(x, y) + .002]); } };
    tr(x0, y0, x1, y0); tr(x1, y0, x1, y1); tr(x1, y1, x0, y1); tr(x0, y1, x0, y0);
    kc.tube(o.metalNom, o.metal, pts, .0065, 160, 6, true);
  }
  if (o.embleme) { const ex = W / 2 + .018, ey = H * (o.embleme.y ?? .52); kc.pousse(ex, ey, surf(ex, ey) - .004); embleme(kc, o.embleme, o); kc.tire(); }
  if (o.fermoir && !o.ouverture) { // patte du fermoir sur le plat et son agrafe
    const F = o.fermoir, z0 = surf(W - .05, H / 2); kc.boite('cuir', F.cuir, .085, .075, .012, W - .035, H / 2 - .0375, z0 + .002);
    kc.plaque(o.metalNom, o.metal, [[-.03, -.05], [.03, -.05], [.042, 0], [.03, .05], [-.03, .05], [-.042, 0]], .014, W - .075, H / 2, z0 + .014, { bord: .004 });
    kc.boule(o.metalNom, o.clair, .013, W - .075, H / 2, z0 + .024, { n: 10, sz: .6 });
  }
  if (o.crayon) { // crayon glissé sous l'élastique
    const C = o.crayon, z0 = surf(W * .6, H * .4) + .016, y0 = H * (C.y ?? .36), xa = W * .22, xb = W + .03, a = C.angle ?? .12;
    kc.pousse(xa, y0, z0, 0, 1, 0, a);
    const L = xb - xa; barre(kc, 'email', C.couleur || '#e6a92a', .013, .013, 0, L - .05, 6); barre(kc, 'bois', '#e2b27c', .013, .003, L - .05, L - .008, 6); barre(kc, 'metal', '#3a3330', .003, .0005, L - .008, L, 6);
    barre(kc, 'acier', '#c9cdd3', .0138, .0138, -.02, .002, 14); barre(kc, 'email', C.gomme || '#e0707a', .013, .012, -.042, -.02, 14);
    kc.tire();
  }
  if (o.ouverture > 0 && o.lueur) kc.boite('lumineux', o.lueur, W - .06, H - .06, .002, W / 2 + .01, .03, -e / 2 - .0012);
  couv.add(monter(kc));
  couv.position.set(-W / 2, 0, T / 2 - e / 2); couv.rotation.y = -o.ouverture; g.add(couv);
  if (o.ouverture > 0) { // entrouvert : feuillets soulevés, page qui luit, rayons et étincelles
    const kl = new Kit(17); kl.varie = .02; const Tp = T - 2 * e, z0 = Tp / 2, x0 = -W / 2 + e * .6, pw = W - d - e * .6 - .01;
    for (const f of [.45]) { kl.pousse(x0, d + .004, z0 - .002, -o.ouverture * f); kl.boite('papier', o.feuillet || o.tranche, pw, H - 2 * d - .008, .003, pw / 2, 0, 0); kl.tire(); }
    if (o.lueur) {
      kl.boite('lumineux', o.lueur, pw - .02, H - 2 * d - .03, .002, x0 + pw / 2 + .01, d + .015, z0 + .0005);
      // poussière de lumière qui s'échappe de la fente, étincelles
      const gx = W / 2 - .02, gz = z0 + .03;
      for (let i = 0; i < 7; i++) { const t = i / 6, y = H * (.18 + .7 * ((i * 3) % 7) / 6), r = .012 + .01 * ((i * 5) % 3) / 2, dx = .03 + .16 * t, dz = .02 + .12 * t; kl.boule('lumineux', o.lueur, r, gx + dx, y + .08 * t, gz + dz, { n: 12 }); }
      for (const [x, y, z, r] of [[W / 2 + .17, H * .8, T / 2 + .2, .055], [W / 2 + .25, H * .42, T / 2 + .14, .04], [W / 2 + .04, H + .08, T / 2 + .14, .045], [W / 2 + .3, H * 1.02, T / 2 + .26, .03]]) kl.plaque('lumineux', o.lueur, etoile(r, r * .22, 4), .006, x, y, z, { ry: .3 });
    }
    g.add(monter(kl));
  }
  return g;
}

/* LIVRE OUVERT À PLAT */
function ouvert(o) {
  const W = o.largeur, H = o.hauteur, T = o.epaisseur, e = o.plat ?? .026, d = o.chasse ?? .022, th = o.pente ?? .09, Pp = (T - 2 * e) / 2;
  const ct = Math.cos(th), st = Math.sin(th), C0 = rgb(o.cuir), C1 = o.cuirClair ? rgb(o.cuirClair) : fois(C0, 1.35), PA = rgb(o.tranche), PF = fois(PA, .72);
  const loc = (x, y) => [Math.abs(x) * ct + y * st, -Math.abs(x) * st + y * ct];
  const plats = (x, y, z) => { const [X, Y] = loc(x, y); const v = dalle(X - (W + d) / 2 + .01, z, Y - e / 2, (W + d) / 2, H / 2 + d, e / 2, .014, e * .45); return uni(v, Math.max(Math.hypot(x, y - e * .2) - e * .8, Math.abs(z) - H / 2 - d + .004), .01); };
  const tp = u => Pp * (.34 + .66 * pas01(0, .3, u)) + .016 * Math.sin(Math.PI * Math.min(1, Math.max(0, u)));
  const pages = (x, y, z) => { const [X, Y] = loc(x, y), u = X / W, sl = (tp(u + .01) - tp(u - .01)) / (.02 * W); const top = (Y - e - tp(u)) / Math.sqrt(1 + sl * sl); return inter(inter(inter(top, e * .9 - Y, .004), Math.abs(z) - H / 2, .006), inter(X - W, .002 - X, .004), .008); };
  const teinteC = (x, y, z, nx, ny) => mele(mele(C0, C1, .12 + .42 * bruit3(x * 7, y * 7, z * 7)), fois(C1, 1.08), .25 * Math.max(0, ny));
  const teinteP = (x, y, z, nx, ny, nz) => { const [X, Y] = loc(x, y); if (ny > .55) return mele(PA, fois(PA, 1.06), .5 * bruit3(x * 20, 1, z * 20)); const s = .5 + .5 * Math.sin((Y - e) / .0085 * Math.PI); return mele(PA, PF, .55 * s * s); };
  const g = new THREE.Group();
  g.add(piece('cuir', sculpte(plats, [-W - d - .03, -.04, -H / 2 - d - .02, W + d + .03, (W + d) * st + e + .03, H / 2 + d + .02], .0065, { couleur: teinteC, ombre: .5 })));
  g.add(piece(o.trancheOr ? 'papier' : 'papier', sculpte(pages, [-W - .02, e * .5, -H / 2 - .02, W + .02, W * st + e + Pp + .05, H / 2 + .02], .006, { couleur: teinteP, ombre: .7 })));
  const k = new Kit(9); k.varie = .025;
  const surP = (x, z) => surface(pages, [x, .6, z], [0, -1, 0])[0][1];
  if (o.trancheOr) for (const s of [-1, 1]) { // tranches dorées : un filet d'or le long des pages
    const pts = []; for (let i = 0; i <= 20; i++) { const X = W * (.04 + .96 * i / 20), Y = e + tp(X / W) * .5; pts.push([s * (X * ct - Y * st), X * st + Y * ct, H / 2 + .002]); } k.tube('or', o.metal, pts, .006, 40, 5);
    const pz = []; for (let i = 0; i <= 12; i++) { const z = -H / 2 + H * i / 12, X = W + .002, Y = e + tp(1) * .5; pz.push([s * (X * ct - Y * st), X * st + Y * ct, z]); } k.tube('or', o.metal, pz, .006, 24, 5);
  }
  if (o.coins) for (const s of [-1, 1]) for (const sz of [-1, 1]) { // coins des plats
    const X = W + d + .01, Y = e / 2, x = s * (X * ct - Y * st), y = X * st + Y * ct;
    k.pousse(x, y, sz * (H / 2 + d), s > 0 ? th : -th, 1, 0, 0);
    k.plaque(o.metalNom, o.metal, coin(.075).map(([u, v]) => [-s * u, -sz * v]), e + .01, 0, 0, 0, { rx: -Math.PI / 2, bord: .003 });
    if (o.gemmesCoins) k.boule('gemme', o.gemmesCoins[(s + sz + 2) / 2 % o.gemmesCoins.length | 0], .014, -s * .03, e / 2 + .01, -sz * .03, { n: 6, sy: .6 });
    k.tire();
  }
  o.signets.forEach((s, i) => { // signets : du creux de la reliure, en travers des pages, puis par-dessus la tranche
    const sg = i % 2 ? 1 : -1, xa = sg * .02, xb = sg * (s.x ?? (.1 + .06 * i)), zb = H / 2 - .01, L = s.long || .14, w = s.large || .034;
    const pts = [[xa, surP(xa, -H / 2 + .05) + .004, -H / 2 + .05], [(xa + xb) * .5, surP((xa + xb) * .5, -.02) + .005, -.02], [xb, surP(xb, zb - .03) + .005, zb - .03], [xb, surP(xb, zb) - .004, zb + .018], [xb + sg * .006, -L * .45, zb + .03], [xb + sg * .014, -L, zb + .024]];
    ruban(k, 'velours', s.couleur, pts, w, (p) => { const u = pas01(zb - .02, zb + .035, p.z); return [0, 1 - u, u]; }, .006, 40);
    for (const f of [-1, 1]) ruban(k, 'velours', s.couleur, [[xb + sg * .014, -L + .01, zb + .024], [xb + sg * .014 + f * w * .3, -L - .028, zb + .022]], w * .45, [0, 0, 1], .006, 4);
  });
  if (o.sceau) { // sceau lumineux qui flotte au-dessus des pages, tourné vers le regard
    const S = o.sceau, y0 = e + Pp + (S.hauteur ?? .2), R = S.rayon || .13; k.pousse(0, y0, -.02, 0, 1, -(S.incline ?? .5));
    k.tore('lumineux', S.anneau || '#ffcf5a', R, .009, 0, 0, 0, { n: 48 });
    k.tore('lumineux', S.anneau || '#ffcf5a', R * .78, .004, 0, 0, 0, { n: 40 });
    k.plaque('lumineux', S.tronc || '#ffd774', [[-.011, -R * .74], [.011, -R * .74], [.011, -R * .02], [-.011, -R * .02]], .006, 0, 0, .004);
    S.branches.forEach((c, i) => { const s = i ? 1 : -1; k.pousse(0, -R * .04, .004, 0, 1, 0, -s * .66); k.plaque('lumineux', c, flecheY(R * .78).map(([x, y]) => [x * .9, y]), .006, 0, 0, 0); k.tire(); });
    for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2 + .2; k.plaque('lumineux', S.anneau || '#ffcf5a', etoile(.014, .004, 4), .003, Math.cos(t) * R * 1.18, Math.sin(t) * R * 1.18, 0); }
    k.tire();
    for (const [x, y, z, r] of [[-.2, y0 - .1, .05, .024], [.22, y0 - .05, .02, .02], [.12, y0 + .14, -.04, .016], [-.14, y0 + .12, .0, .014]]) k.plaque('lumineux', S.anneau || '#ffcf5a', etoile(r, r * .2, 4), .004, x, y, z, { rx: -.4 });
  }
  g.add(monter(k)); return g;
}
