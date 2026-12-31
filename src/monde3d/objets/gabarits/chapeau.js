/* CHAPEAU : coiffes de feutre et d'étoffe. Calotte sculptée (ronde, dôme à panneaux, béret, toque plissée), bord tourné en nappe
   (tricorne relevé en trois cornes, colonial tombant, plat), galon, bandeau (plissé ou non), ornements et plumes (gabarit casque).
   chapeau({ calotte: 'ronde' | 'dome' | 'beret' | 'toque', R, Rz, H, feutre, sombre, bande, matiere, coutures, penche,
     bord: { type: 'tricorne' | 'colonial' | 'plat', l, … , couleur, galon, galon2 }, bandeau: { y, h, couleur, plis, mat }, rubans,
     emblemes: [{ type, a, y, … }] (sur la calotte) ou [{ type, a, u, surBord: true, … }] (sur le bord), plumes, haut })
   Repère : le tour de tête (rayon ≈ .5, comme la couronne pilote) sur y = 0, la coiffe vers +y, le devant vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, oeuf, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { plume, embleme } from './casque.js';

/* Nappe tournée à deux faces : fn(angle, u ∈ [0,1]) → [rayon, hauteur] ; ep : épaisseur (vers le bas) */
const nappe = (fn, na = 120, nu = 10, ep = .02) => {
  const P = [], I = [], W = nu + 1, T = (na + 1) * W;
  for (const s of [0, 1]) for (let i = 0; i <= na; i++) for (let j = 0; j <= nu; j++) { const a = i / na * Math.PI * 2, [r, y] = fn(a, j / nu); P.push(Math.sin(a) * r, y - s * ep, Math.cos(a) * r); }
  for (let i = 0; i < na; i++) for (let j = 0; j < nu; j++) { const a = i * W + j, b = a + W; I.push(a, a + 1, b, b, a + 1, b + 1, T + a, T + b, T + a + 1, T + b, T + b + 1, T + a + 1); }
  for (let i = 0; i < na; i++) { const a = i * W + nu, b = a + W; I.push(a, b, T + a, b, T + b, T + a); }   // tranche du bord
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
};

export function chapeau(P = {}) {
  const o = { calotte: 'ronde', R: .5, Rz: .54, H: .36, hb: .1, hc: .2, epBeret: .12, feutre: '#3a2a22', sombre: '#160e0a', bande: null, matiere: 'velours', reflet: 1.25, penche: 0, decale: 0, pas: .011, ...P };
  const { R, Rz, H } = o, Fc = [rgb(o.feutre), rgb(o.sombre)], Cb = o.bande && rgb(o.bande);
  const calotte = (x, y, z) => {
    const a = Math.atan2(x, z), rho = Math.hypot(x / R, z / Rz);
    switch (o.calotte) {
      case 'dome': { let d = oeuf(x, y, z, R, H, Rz) - (o.pointe || 0) * Math.max(0, 1 - rho) ** 2; // dôme à panneaux cousus
        if (o.coutures) { const u = a * o.coutures / (2 * Math.PI); d += .007 * Math.exp(-(((u - Math.round(u)) * 2 * Math.PI / o.coutures * Math.hypot(x, z) / .01) ** 2)) * pas01(.05, .15, y); }
        return Math.max(d, -y - .02); }
      case 'beret': { const band = Math.max((rho - 1) * R, Math.abs(y - .035) - .037);
        const X = x - o.decale, disc = oeuf(X, y - .13, z, R * 1.32, o.epBeret + .02 * Math.cos(a * 2), Rz * 1.3) - .01 * Math.sin(a * 5 + 1) * pas01(.06, .14, y);
        return uni(band, disc, .05); }
      case 'toque': { const hc = o.hc, yb = o.hb, t = Math.min(1, Math.max(0, (y - yb) / hc));   // bandeau, fût plissé qui s'évase, dessus bouffant
        const band = Math.max((rho - 1.03) * R, Math.abs(y - yb / 2) - yb / 2 - .004);
        const corps = Math.max((rho - 1.0 - .09 * t) * R - .013 * Math.sin(a * 14) * pas01(0, .35, t), Math.abs(y - yb - hc / 2) - hc / 2);
        const dessus = oeuf(x - o.decale, y - yb - hc, z, R * 1.12, .09, Rz * 1.12) - .01 * Math.sin(a * 7);
        return uni(uni(band, corps, .015), dessus, .06); }
      default: return Math.max(oeuf(x, y, z, R, H, Rz), -y - .02);
    }
  };
  const enBande = y => Cb && (o.calotte === 'toque' || o.calotte === 'beret') && y < (o.calotte === 'toque' ? o.hb : .07);
  const teinte = (x, y, z, nx, ny) => {
    if (enBande(y)) return mele(Cb, fois(Cb, 1.25), .3 + .3 * bruit3(x * 8, y * 8, z * 8));
    const c = mele(Fc[0], Fc[1], .1 + .35 * bruit3(x * 5, y * 5, z * 5));
    return mele(c, fois(Fc[0], o.reflet), .4 * Math.max(0, ny));
  };
  const top = o.calotte === 'beret' ? .17 + o.epBeret : o.calotte === 'toque' ? o.hb + o.hc + .1 : H + (o.pointe || 0) + .02, lb = o.calotte === 'beret' || o.calotte === 'toque' ? 1.4 : 1.05;
  const g = new THREE.Group(), inner = new THREE.Group(); g.add(inner);
  inner.add(piece(o.matiere, sculpte(calotte, [-R * lb - .04 - Math.abs(o.decale), -.04, -Rz * lb - .04, R * lb + .04 + Math.abs(o.decale), top + .03, Rz * lb + .04], o.pas, { couleur: teinte, ombre: .6 })));
  const k = new Kit(o.graine || 71); k.varie = .03;
  // bord
  const Bo = o.bord; let fb = null;
  if (Bo) {
    if (Bo.type === 'tricorne') { const r0 = R * .9; fb = (a, u) => { const q = (1 - Math.cos(3 * a)) / 2, r = r0 + u * (Bo.l - Bo.l2 * q) + u * .05, y = .01 + Math.pow(u, 1.4) * (Bo.leve * Math.pow(q, .8) + .02) - .04 * u * (1 - q) - .03 * Math.sin(u * 3.1) * (1 - q); return [r * (1 + (Rz / R - 1) * Math.cos(a) ** 2), y]; }; }
    else if (Bo.type === 'colonial') { const r0 = R * .92; fb = (a, u) => { const w = Bo.l * (1 + (Bo.avant || 0) * Math.cos(a) ** 2), r = r0 + u * (w + R - r0), d = Math.max(0, r - R); return [r * (1 + (Rz / R - 1) * Math.cos(a) ** 2), .02 - Bo.pente * d - (Bo.bombe || 0) * d * d]; }; }
    else { const r0 = R * .92; fb = (a, u) => { const r = r0 + u * (Bo.l + R - r0); return [r * (1 + (Rz / R - 1) * Math.cos(a) ** 2), .01 + (Bo.releve || 0) * Math.max(0, r - R) ** 2]; }; }
    k.add(o.matiere, nappe(fb, 144, 12, Bo.e || .024), Bo.couleur || o.feutre);
    const tour = u => Array.from({ length: 144 }, (_, i) => { const a = i / 144 * Math.PI * 2, [r, y] = fb(a, u); return [Math.sin(a) * r, y - (Bo.e || .024) / 2, Math.cos(a) * r]; });
    if (Bo.galon) k.tube(Bo.galonMat || 'cuir', Bo.galon, tour(1), (Bo.e || .024) * .85, 288, 7, true);
    if (Bo.galon2) k.tube(Bo.galonMat || 'cuir', Bo.galon2, tour(.84).map(([x, y, z]) => [x, y + (Bo.e || .024) * .6, z]), .007, 288, 5, true);
  }
  const posBord = (a, u, off) => { const e = .004, pt = (a, u) => { const [r, y] = fb(a, u); return new THREE.Vector3(Math.sin(a) * r, y, Math.cos(a) * r); }, p = pt(a, u), da = pt(a + e, u).sub(pt(a - e, u)), du = pt(a, Math.min(1, u + e)).sub(pt(a, Math.max(0, u - e))), n = da.cross(du).normalize(); if (n.x * Math.sin(a) + n.z * Math.cos(a) + n.y * .3 < 0) n.negate(); return [p.addScaledVector(n, off).toArray(), n.toArray()]; };
  const surPt = (a, y, off) => { const [q, n] = surface(calotte, [Math.sin(a) * 1.6, y, Math.cos(a) * 1.6], [-Math.sin(a), 0, -Math.cos(a)]); return [[q[0] + n[0] * off, q[1] + n[1] * off, q[2] + n[2] * off], n]; };
  if (o.bandeau) { // bandeau de ruban, lisse ou plissé, autour de la calotte
    const Bn = o.bandeau, y0 = Bn.y, y1 = Bn.y + Bn.h, rS = y => surPt(Math.PI / 2, y, 0)[0][0], ell = (q, y, e = 0) => Array.from({ length: 96 }, (_, i) => { const t = i / 96 * Math.PI * 2; return [Math.sin(t) * (q + e), y, Math.cos(t) * (q + e) * Rz / R]; });
    if (Bn.plis) for (let i = 0; i < Bn.plis; i++) { const y = y0 + (i + .5) / Bn.plis * Bn.h, r = Bn.h / Bn.plis * .62; k.tube(Bn.mat || 'tissu', i % 2 ? Bn.couleur : Bn.clair || Bn.couleur, ell(rS(y), y, r * .55), r, 192, 8, true); }
    else { const ym = (y0 + y1) / 2; k.tour(Bn.mat || 'tissu', Bn.couleur, [[rS(y0) - .01, y0], [rS(y0) + .01, y0 + .003], [rS(ym) + .016, ym], [rS(y1) + .01, y1 - .003], [rS(y1) - .01, y1]], 72, 0, 0, 0, { sz: Rz / R }); }
  }
  if (o.galonBande) for (const y of [.014, o.hb - .014]) { const q = R * 1.03 + .008; k.tube(o.galonBande.mat || 'argent', o.galonBande.couleur, Array.from({ length: 96 }, (_, i) => { const t = i / 96 * Math.PI * 2; return [Math.sin(t) * q, y, Math.cos(t) * q * Rz / R]; }), .011, 192, 6, true); }
  for (const Ru of o.rubans || []) { const [q, n] = surPt(Ru.a, Ru.y, .02), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); for (const [dx, rz, L] of [[-.03, .12, Ru.L], [.035, -.16, Ru.L * .85]]) k.plaque(Ru.mat || 'tissu', Ru.couleur, [[-.045, 0], [.045, 0], [.05, -L], [0, -L + .05], [-.05, -L]], .014, dx, .02, .01, { rz, bord: .004 }); k.boule(Ru.mat || 'tissu', Ru.couleur, .05, 0, .01, .01, { sz: .6, n: 14 }); k.tire(); }
  for (const E of o.emblemes || []) { const [q, n] = E.surBord ? posBord(E.a || 0, E.u ?? .8, E.off ?? .01) : surPt(E.a || 0, E.y, E.off ?? .006), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); embleme(k, inner, E); k.tire(); }
  if (o.haut) { k.pousse(o.calotte === 'beret' || o.calotte === 'toque' ? o.decale : 0, top - .035 + (o.haut.off || 0), 0); embleme(k, inner, o.haut); k.tire(); }
  for (const p of o.plumes || []) plume(k, inner, p);
  if (Object.keys(k.lots).length) inner.add(monter(k));
  inner.rotation.z = o.penche;
  return g;
}
