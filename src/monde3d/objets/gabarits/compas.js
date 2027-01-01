/* COMPAS : compas de géomètre debout sur ses pointes, branches ouvertes. Tête ronde à charnière (gemme au centre), poignée moletée,
   branches effilées à arête, pointe d'acier d'un côté, mine de l'autre, arc de réglage à vis entre les branches.
   compas({ metal, metalNom, clair, gemme, ouverture, longueur, mine })
   Repère : pointes posées sur y = 0, branches dans le plan x-y, face vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

/* branche : lame effilée le long de -y (repère de la branche), large en haut, renflée au tiers, fine en bas */
const lame = (L, w0, w1) => { const n = 12, g = [], d = []; for (let i = 0; i <= n; i++) { const t = i / n, w = w0 + (w1 - w0) * t + .008 * Math.sin(Math.PI * Math.min(1, t * 2.4)) * (t < .42 ? 1 : 0); d.push([w, -t * L]); g.push([-w, -t * L]); } return [...d, ...g.reverse()]; };

export function compas(P = {}) {
  const o = { metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', acier: '#c9cfd8', gemme: '#2f6fe0', ouverture: .36, longueur: .62, mine: '#2a2a30', ...P };
  const k = new Kit(29); k.varie = .03;
  const a = o.ouverture, L = o.longueur, M = o.metalNom, mc = o.metal, cl = o.clair, H = L * Math.cos(a) + .06;   // hauteur de la charnière
  const tip = (s) => [s * Math.sin(a) * L, H - Math.cos(a) * L];
  for (const s of [-1, 1]) { // les deux branches
    k.pousse(0, H, s * .012, 0, 1, 0, s * a);
    k.plaque(M, s < 0 ? mc : cl, lame(L - .1, .028, .011), .022, 0, -.02, 0, { bord: .005 });
    k.plaque(M, s < 0 ? cl : mc, lame(L - .16, .012, .004), .006, 0, -.05, .015, {});   // arête en relief
    if (s < 0) { // pointe d'acier
      k.cyl(M, mc, .014, .016, .03, 12, 0, -(L - .1) - .03, 0); k.cone('acier', o.acier, .012, .075, 12, 0, -L - .005, 0, { rx: Math.PI });
    } else { // porte-mine : bague à vis et mine
      k.cyl(M, mc, .02, .02, .05, 14, 0, -(L - .1) - .04, 0); k.boule(M, cl, .014, .026, -(L - .1) - .015, 0, { n: 10 });
      k.cyl('metal', o.mine, .007, .007, .03, 8, 0, -(L - .1) - .07, 0); k.cone('metal', o.mine, .007, .03, 8, 0, -L - .005, 0, { rx: Math.PI });
    }
    k.tire();
  }
  { // arc de réglage, fixé à gauche, qui traverse la branche droite, avec sa vis
    const r = L * .55, pts = []; for (let i = 0; i <= 16; i++) { const t = -a * .96 + i / 16 * a * 2.1; pts.push([Math.sin(t) * r, H - Math.cos(t) * r, .03]); }
    k.tube(M, mc, pts, .011, 40, 8);
    const t = a; k.cyl(M, cl, .018, .018, .03, 14, Math.sin(t) * r, H - Math.cos(t) * r - .015, .03, { rx: Math.PI / 2, ry: 0 });
    k.boule(M, mc, .022, Math.sin(t) * r + .03, H - Math.cos(t) * r, .03, { sx: .5, n: 12 });
  }
  // tête : disque à charnière, cerclé, gemme sertie, poignée moletée et bouton
  k.cyl(M, mc, .075, .075, .07, 32, 0, H - .035, 0, { rx: Math.PI / 2, ry: 0 });
  k.tore(M, cl, .075, .012, 0, H, .036, { n: 32 }); k.tore(M, cl, .075, .012, 0, H, -.036, { n: 32 });
  k.plaque(M, cl, etoile(.058, .036, 8), .008, 0, H, .04, { bord: .002 });
  k.tore(M, cl, .032, .008, 0, H, .048, { n: 20 }); k.boule('gemme', o.gemme, .03, 0, H, .052, { n: 7, sz: .6 });
  k.cyl(M, cl, .03, .034, .03, 20, 0, H + .07, 0);
  for (let i = 0; i < 4; i++) k.cyl(M, i % 2 ? mc : cl, .026, .026, .022, 20, 0, H + .1 + i * .022, 0);
  k.boule(M, mc, .036, 0, H + .2, 0, { n: 18 }); k.boule(M, cl, .016, 0, H + .238, 0, { n: 10 });
  const g = monter(k); return g;
}
