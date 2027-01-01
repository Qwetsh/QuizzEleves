/* PROCLAMATION : feuille de parchemin déroulée debout, ondulée, enroulée en haut et en bas (ou tenue par deux baguettes de bois aux pommeaux de métal),
   un titre, des lignes d'écriture, une signature ; un cachet de cire (pendu sous la feuille à deux rubans, ou posé dessus) ; deux épées croisées derrière ;
   une pile de pièces devant. Déclarations, pactes, contrats.
   proclamation({ papier, bord, encre, titre, largeur, hauteur, rouleaux: { bois, bout, boutNom } | null,
                  epees: { lame, garde, gardeNom, poignee, gemme, angle } | null, sceau: { cire, embleme, ruban, pendant, x, y, rayon } | null,
                  signature: couleur | null, pieces, or, clair })
   Repère : feuille dans le plan x-y, de y = 0 à y = hauteur, face vers +z, centrée en x. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, inter, uni, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { cachet, pile } from './lettre.js';

/* ÉPÉE le long de +y, pommeau à l'origine, lame vers le haut, face de la lame vers +z */
export function epee(k, L, o) {
  const M = o.gardeNom || 'argent', lame = o.lame || '#c9ced6', garde = o.garde || '#c3ccd8';
  k.boule(M, garde, L * .035, 0, 0, 0, { n: 14 });                                                              // pommeau
  if (o.gemme) k.boule('gemme', o.gemme, L * .02, 0, 0, L * .026, { n: 6, sz: .6 });
  k.cyl('cuir', o.poignee || '#3a1a10', L * .022, L * .024, L * .15, 12, 0, L * .02, 0);                         // fusée de cuir, filet de métal
  for (let i = 0; i < 4; i++) k.tore(M, garde, L * .023, L * .004, 0, L * (.045 + i * .033), 0, { rx: Math.PI / 2, n: 14 });
  k.boite(M, garde, L * .2, L * .028, L * .034, 0, L * .17, 0);                                                   // garde, quillons boutonnés
  for (const s of [-1, 1]) k.boule(M, garde, L * .022, s * L * .104, L * .184, 0, { n: 10 });
  const w = L * .032, l = L * .76, y0 = L * .2;                                                                  // lame : biseau, gouttière, pointe
  k.plaque('acierFin', lame, [[-w, 0], [w, 0], [w * .9, l * .82], [0, l], [-w * .9, l * .82]], L * .012, 0, y0, 0, { bord: L * .006 });
  k.plaque('acierFin', fois3(lame, .62), [[-w * .2, l * .04], [w * .2, l * .04], [w * .12, l * .7], [-w * .12, l * .7]], L * .004, 0, y0, L * .009);
}
const fois3 = (c, f) => new THREE.Color(c).multiplyScalar(f);

export function proclamation(P = {}) {
  const o = { papier: '#c09050', bord: '#5a3014', encre: '#2a160a', titre: '#2a160a', largeur: .36, hauteur: .48, rouleaux: null, epees: null, sceau: null, signature: null, pieces: 0, or: '#e0ae48', clair: '#f6dc8a', ...P };
  const W = o.largeur, H = o.hauteur, t = .009, rr = o.rouleaux ? .03 : .034, PA = rgb(o.papier), BO = rgb(o.bord), EN = rgb(o.encre), TI = rgb(o.titre), SI = o.signature ? rgb(o.signature) : EN;
  const zc = (x, y) => .014 * Math.sin(y / H * Math.PI * 1.6 - .4) + .006 * Math.sin(x / W * Math.PI * 2 + 1);
  const yh = H - rr * .3, zh = zc(0, H) - rr * .75, yb = rr * .3, zb = zc(0, 0) - rr * .75, Lr = W + (o.rouleaux ? .0 : .012);
  const feuille = (x, y, z) => inter(Math.abs(z - zc(x, y)) - t / 2, Math.max(Math.abs(x) - W / 2, Math.abs(y - H / 2) - H / 2), .003);
  const roule = (x, y, z, yc, zr) => inter(Math.hypot(y - yc, z - zr) - rr, Math.abs(x) - Lr / 2, .006);
  const f = (x, y, z) => uni(uni(feuille(x, y, z), roule(x, y, z, yh, zh), .01), roule(x, y, z, yb, zb), .01);
  const teinte = (x, y, z, nx, ny, nz) => {
    let c = mele(PA, fois(PA, 1.16), .3 + .5 * bruit3(x * 12, y * 12, z * 12));
    const bd = Math.min(W / 2 - Math.abs(x), Math.abs(y - yh), Math.abs(y - yb)); c = mele(c, BO, .6 * pas01(.06, 0, W / 2 - Math.abs(x)) + .25 * bruit3(x * 30, y * 30, 3) * pas01(.05, 0, bd));
    if (Math.abs(nx) > .75 && Math.abs(x) > W / 2 - .01) { // bouts des rouleaux : la spirale des tours
      const yc = y > H / 2 ? yh : yb, zr = y > H / 2 ? zh : zb, r = Math.hypot(y - yc, z - zr), a = Math.atan2(y - yc, z - zr); return fois(c, .55 + .45 * (Math.sin((r + a * .0016) / .0052 * Math.PI) > .2 ? 1 : 0));
    }
    if (nz > .3 && y > rr * 1.6 && y < H - rr * 1.6 && Math.abs(x) < W / 2 - .05) {
      const xl = W / 2 - .05, yt = H - rr * 1.6 - .035;
      if (y > yt - .03 && y < yt && Math.abs(x) < W * .3) { const m = bruit3(x * 22, 3, 1); if (m > .25) c = mele(c, TI, .9); }   // titre
      else if (y < yt - .05 && y > H * .3) { const l = (yt - .05 - y) / .025, fr = l - Math.floor(l), mot = bruit3(x * 34, Math.floor(l) * 7.3, 1); if (fr > .5 && fr < .78 && mot > .3 && x < xl - .09 * (Math.floor(l) % 3 === 2 ? 1 : 0)) c = mele(c, EN, .85); }
      else if (o.signature && y < H * .3 && y > H * .14 && x > -W * .36 && x < W * .02) { const sg = Math.abs(y - (H * .22 + .022 * Math.sin(x * 70) + .01 * Math.sin(x * 150))); if (sg < .0045) c = mele(c, SI, .95); }
    }
    return c;
  };
  const g = new THREE.Group(); g.add(piece('papier', sculpte(f, [-Lr / 2 - .02, -rr * .8 - .02, -.08, Lr / 2 + .02, H + rr * .8 + .02, .05], .0045, { couleur: teinte, ombre: .55 })));
  const k = new Kit(83); k.varie = .03;
  if (o.rouleaux) { // baguettes de bois qui traversent les rouleaux, pommeaux de métal
    const R = o.rouleaux, Lb = W + .12, M = R.boutNom || 'argent';
    for (const [yc, zr] of [[yh, zh], [yb, zb]]) {
      k.cyl('bois', R.bois || '#5a3218', .016, .016, Lb, 14, 0, yc - Lb / 2, zr, { rz: -Math.PI / 2 });
      for (const s of [-1, 1]) { k.boule(M, R.bout || '#c3ccd8', .024, s * (Lb / 2 + .012), yc, zr, { n: 14, sx: .8 }); k.tore(M, R.bout || '#c3ccd8', .018, .006, s * (Lb / 2 - .004), yc, zr, { ry: Math.PI / 2, n: 14 }); }
    }
  }
  if (o.epees) { // deux épées croisées derrière la feuille
    const E = o.epees, L = E.long || H * 2.1, a = E.angle ?? .72;
    for (const s of [-1, 1]) { const yc = H * .56, d = L * .5; k.pousse(-s * Math.sin(a) * -d, yc - Math.cos(a) * d, -.05 - (s > 0 ? .022 : 0), 0, 1, 0, s * a); epee(k, L, E); k.tire(); }
  }
  if (o.pieces) { pile(k, -W * .32, -rr, .1, o.pieces, { or: o.or, clair: o.clair }); pile(k, -W * .32 + .09, -rr, .14, Math.max(1, o.pieces - 3), { or: o.or, clair: o.clair }); }
  g.add(monter(k));
  if (o.sceau) {
    const S = o.sceau, pend = S.pendant ?? true, R = S.rayon || .07;
    const c = cachet({ cire: S.cire || '#a01818', rayon: R, embleme: S.embleme, rubans: pend ? null : (S.ruban ? { couleur: S.ruban, long: .2, large: .04 } : null) });
    if (pend) { // pendu sous le rouleau du bas par deux rubans
      const kr = new Kit(89), yS = -R * 1.5; kr.varie = .03;
      for (const sg of [-1, 1]) kr.tube('velours', S.ruban || '#7a1010', [[sg * .03, yb + .005, zb + rr], [sg * .03, yb - rr, zb + rr * 1.2], [sg * .012, yS + R * .6, zb + rr + .01]], .008, 12, 6);
      g.add(monter(kr)); c.position.set(0, yS, zb + rr + .012); c.rotation.x = -.12;
    } else c.position.set(S.x ?? W * .22, S.y ?? H * .2, zc(S.x ?? W * .22, S.y ?? H * .2) + t / 2 + .004);
    g.add(c);
  }
  return g;
}
