/* CONQUE : grand coquillage marin, modelé comme un vrai : un tube qui s'enroule en hélice en grossissant (spire pointue en marches,
   tour du corps renflé), couronne de pointes sur l'épaule, canal pointu en bas, ouverture rose nacrée bordée d'une lèvre roulée ;
   bandes brunes en zigzag ; cordelette de marin nouée autour de la spire.
   conque({ coquille, bandes, nacre, nacreClair, corde, tours })
   Repère : pointe de la spire vers +y, ouverture vers +z (à droite de l'axe), le bas vers y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, moins, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

export function conque(P = {}) {
  const o = { coquille: '#c27434', bandes: '#5a2610', nacre: '#e8707a', nacreClair: '#f6b2a0', corde: '#8a6234', tours: 3.25, ...P };
  const TH = o.tours * Math.PI * 2, kg = Math.log(16) / TH, N = 90, ep = .016;
  // hélice : s = e^(k(θ-Θ)) va de ~0 (pointe) à 1 (ouverture) ; distance à l'axe, rayon du tube, hauteur
  const pt = th => { const s = Math.exp(kg * (th - TH)); return [.11 * s * Math.cos(th), .6 - .4 * s, .11 * s * Math.sin(th), .13 * s]; };
  const S = Array.from({ length: N + 1 }, (_, i) => pt(TH * (.18 + .82 * i / N)));
  const proche = (x, y, z, i0 = 0, i1 = N) => { let m = 9, J = 0; for (let i = i0; i < i1; i++) { const a = S[i], b = S[i + 1], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2]; let t = ((x - a[0]) * ux + (y - a[1]) * uy + (z - a[2]) * uz) / (ux * ux + uy * uy + uz * uz); t = t < 0 ? 0 : t > 1 ? 1 : t; const d = Math.hypot(x - a[0] - ux * t, (y - a[1] - uy * t) * .78, z - a[2] - uz * t) - a[3] - (b[3] - a[3]) * t; if (d < m) { m = d; J = i + t; } } return [m, J]; };
  const fin = S[N], T = [S[N][0] - S[N - 1][0], S[N][1] - S[N - 1][1], S[N][2] - S[N - 1][2]], lt = Math.hypot(...T), tg = T.map(v => v / lt);
  const pointes = Array.from({ length: 9 }, (_, i) => { const th = TH - .35 - i * .62, [cx, cy, cz, r] = pt(th), ax = Math.cos(th), az = Math.sin(th); return [[cx + ax * r * .55, cy + r * .55, cz + az * r * .55], [cx + ax * r * 1.05, cy + r * 1.0, cz + az * r * 1.05], r * .3]; });
  const coque = (x, y, z) => {
    let [d] = proche(x, y, z);
    d = Math.max(d, (x - fin[0]) * tg[0] + (y - fin[1]) * tg[1] + (z - fin[2]) * tg[2]);         // le tube s'arrête net à l'ouverture
    d = uni(d, os2(x, y, z, [fin[0] - tg[0] * .06, fin[1] - fin[3] * .6, fin[2] - tg[2] * .06], [fin[0] - tg[0] * .02, -.07, fin[2] * .5], .06, .012), .05);   // canal, dans le prolongement du bas de l'ouverture
    for (const [a, b, r] of pointes) d = uni(d, os2(x, y, z, a, b, r, .005), .02);
    const [c] = proche(x, y, z, N - 22, N); d = moins(d, Math.max(c + ep, -1), .006);              // creux : on voit l'intérieur par l'ouverture
    const q = [x - fin[0], y - fin[1], z - fin[2]], s = q[0] * tg[0] + q[1] * tg[1] + q[2] * tg[2], rq = Math.hypot(q[0] - tg[0] * s, q[1] - tg[1] * s, q[2] - tg[2] * s);
    return uni(d, Math.hypot(rq - fin[3] - .004, s + .004) - .016, .01);                              // lèvre roulée
  };
  const CO = rgb(o.coquille), BA = rgb(o.bandes), NA = rgb(o.nacre), NC = rgb(o.nacreClair);
  const teinte = (x, y, z) => {
    const [c, J] = proche(x, y, z, N - 22, N), q = [x - fin[0], y - fin[1], z - fin[2]], s = q[0] * tg[0] + q[1] * tg[1] + q[2] * tg[2];
    const rq = Math.hypot(q[0] - tg[0] * s, q[1] - tg[1] * s, q[2] - tg[2] * s);
    if ((c > -ep - .006 && c < -ep + .008 && s > -.25) || (Math.abs(s) < .03 && Math.abs(rq - fin[3]) < .035)) return mele(mele(NA, NC, .3 + .5 * bruit3(x * 14, y * 14, z * 14)), fois(NA, .45), pas01(-.03, -.14, s));   // nacre de l'intérieur (plus sombre au fond) et de la lèvre
    const [, K] = proche(x, y, z), th = TH * (.18 + .82 * K / N), zz = Math.sin(th * 7 + 2.4 * Math.abs(((y * 40) % 2 + 2) % 2 - 1)), b = pas01(.25, .7, zz) * pas01(.2, .55, bruit3(th * 1.5, y * 6, 1));
    return mele(mele(CO, fois(CO, 1.15), bruit3(x * 20, y * 20, z * 20)), BA, .85 * b);
  };
  const g = new THREE.Group(); g.add(piece('email', sculpte(coque, [-.24, -.09, -.24, .3, .58, .26], .0062, { couleur: teinte, ombre: .65 })));
  const k = new Kit(71); k.varie = .04;
  if (o.corde) { // cordelette nouée autour de la spire, deux bouts qui pendent
    const yc = .45, rc = .24 * (.6 - yc) / .4 + .004, pts = []; for (let i = 0; i < 36; i++) { const t = i / 36 * Math.PI * 2; pts.push([Math.cos(t) * rc, yc - .012 * Math.cos(t), Math.sin(t) * rc]); }
    k.tube('tissu', o.corde, pts, .011, 72, 8, true);
    k.boule('tissu', o.corde, .024, -rc - .004, yc, .01, { n: 12 });
    for (const [dx, dz] of [[-.02, .03], [-.05, .0]]) k.tube('tissu', o.corde, [[-rc, yc - .01, .012], [-rc + dx * .6, yc - .06, .02 + dz], [-rc + dx, yc - .12, .03 + dz], [-rc + dx * 1.2, yc - .16, .03 + dz]], .0095, 14, 8);
  }
  g.add(monter(k)); return g;
}
