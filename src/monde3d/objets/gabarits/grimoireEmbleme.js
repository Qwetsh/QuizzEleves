/* GRIMOIRE À EMBLÈME : le livre fermé du gabarit livre (plats de cuir sculptés, coins, cadre, fermoir, signets…) portant un emblème propre
   à la famille grimoires au centre du plat, et deux garnitures : bandes de métal rivetées qui ceinturent le livre, feuillets volants glissés entre les pages.
   grimoireEmbleme({ …réglages de livre (forme fermée, sans ouverture), embleme: { type, y, … }, bandes: { metal, metalNom, clair, y: [fractions], large },
                     feuillets: [{ couleur, x, z, long, large, angle, cote }] })
   Emblèmes : 'lune' (cercle magique, croissant de lune, étoiles qui luisent : metal, lueur, gemme),
              'runePierre' (disque de pierre serti d'une bague, rune qui luit : pierre, lueur, rune, runes autour),
              'fiole' (fiole ronde pleine d'une potion, bouchon, bulles, bague de métal : potion, verre, bouchon).
   Repère (celui du livre fermé) : posé sur y = 0, couverture vers +z, dos vers -x. */
import { Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { livre } from './livre.js';

/* runes : traits dans une case [0,1]² (x vers la droite, y vers le haut) */
export const RUNES_GRIMOIRE = {
  ansuz: [[.32, 0, .32, 1], [.32, 1, .78, .74], [.32, .72, .78, .46]],
  hagalaz: [[.22, 0, .22, 1], [.78, 0, .78, 1], [.22, .66, .78, .34]],
  kenaz: [[.7, 1, .28, .5], [.28, .5, .7, 0]],
  laguz: [[.35, 0, .35, 1], [.35, 1, .75, .66]],
  algiz: [[.5, 0, .5, 1], [.5, .55, .14, .95], [.5, .55, .86, .95]],
  tiwaz: [[.5, 0, .5, 1], [.5, 1, .15, .65], [.5, 1, .85, .65]],
  sowilo: [[.25, 1, .6, .72], [.6, .72, .35, .32], [.35, .32, .72, 0]],
  ingwaz: [[.5, 1, .82, .5], [.82, .5, .5, 0], [.5, 0, .18, .5], [.18, .5, .5, 1]],
};
/* trace une rune dans le plan z du repère courant : case de côté c centrée en (x, y), traits d'épaisseur ep */
export function traceRune(k, m, c, nom, x, y, z, cote, ep, ex = .0035) {
  for (const [x0, y0, x1, y1] of RUNES_GRIMOIRE[nom]) {
    const ax = x + (x0 - .5) * cote * .8, ay = y + (y0 - .5) * cote, bx = x + (x1 - .5) * cote * .8, by = y + (y1 - .5) * cote, l = Math.hypot(bx - ax, by - ay), a = Math.atan2(by - ay, bx - ax);
    k.plaque(m, c, [[0, -ep / 2], [l, -ep / 2], [l, ep / 2], [0, ep / 2]], ex, ax, ay, z, { rz: a }); k.boule(m, c, ep / 2, ax, ay, z, { n: 8 }); k.boule(m, c, ep / 2, bx, by, z, { n: 8 });
  }
}
/* croissant : disque (0, 0, R0) privé du disque (cx, cy, R1) ; contour fermé */
export function croissant(R0, R1, cx, cy, n = 40) {
  const d = Math.hypot(cx, cy), a0 = Math.atan2(cy, cx), cosA = (R0 * R0 + d * d - R1 * R1) / (2 * R0 * d), A = Math.acos(Math.max(-1, Math.min(1, cosA)));
  const cosB = (R1 * R1 + d * d - R0 * R0) / (2 * R1 * d), B = Math.acos(Math.max(-1, Math.min(1, cosB))), pts = [];
  for (let i = 0; i <= n; i++) { const t = a0 + A + i / n * (Math.PI * 2 - 2 * A); pts.push([Math.cos(t) * R0, Math.sin(t) * R0]); }                 // grand arc, par l'extérieur
  for (let i = 1; i < n; i++) { const t = a0 + Math.PI + B - i / n * 2 * B; pts.push([cx + Math.cos(t) * R1, cy + Math.sin(t) * R1]); }               // arc intérieur, en revenant
  return pts;
}

function embleme(k, E, o) {
  const M = o.metalNom || 'or', mc = o.metal || '#d9a84e', cl = o.clair || '#f4d688';
  if (E.type === 'lune') { // ciel de nuit émaillé dans un cercle magique d'argent, croissant de lune, étoiles qui luisent
    const R = E.rayon || .11, lu = E.lueur || '#7fdcff';
    k.cyl('email', E.ciel || '#1a1e5a', R * .96, R * .96, .008, 48, 0, -.004, .006, { rx: Math.PI / 2 });
    k.tore(M, mc, R, .009, 0, 0, .01, { n: 64 }); k.tore(M, cl, R * 1.14, .0035, 0, 0, .006, { n: 64 });
    for (let i = 0; i < 12; i++) { const t = i / 12 * Math.PI * 2 + Math.PI / 12; k.boule(M, cl, .0065, Math.cos(t) * R * 1.14, Math.sin(t) * R * 1.14, .008, { n: 8 }); }
    k.plaque(M, mc, croissant(R * .7, R * .6, R * .32, R * .2), .012, -R * .1, -R * .04, .014, { bord: .004 });
    k.plaque('lumineux', lu, etoile(R * .3, R * .08, 4), .005, R * .3, R * .26, .015);
    k.plaque('lumineux', lu, etoile(R * .16, R * .045, 4), .005, R * .5, -R * .14, .015);
    k.plaque('lumineux', lu, etoile(R * .12, R * .035, 4), .005, R * .06, R * .58, .015);
    if (E.gemme) { k.tore(M, cl, .016, .005, 0, -R * 1.14, .012, { n: 14 }); k.boule('gemme', E.gemme, .015, 0, -R * 1.14, .014, { n: 6, sz: .6 }); }
  } else if (E.type === 'runePierre') { // disque de pierre dans une bague de métal, une rune qui luit, des petites runes autour
    const R = E.rayon || .1, lu = E.lueur || '#ff9a2a';
    k.cyl('roche', E.pierre || '#55534e', R, R, .022, 32, 0, -.011, .004, { rx: Math.PI / 2 });
    k.dome('roche', E.pierre || '#55534e', R * .98, 0, 0, .014, { rx: Math.PI / 2, sy: .12, n: 32 });
    k.tore(M, mc, R + .006, .012, 0, 0, .014, { n: 48 });
    for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2 + Math.PI / 8; k.boule(M, cl, .009, Math.cos(t) * (R + .006), Math.sin(t) * (R + .006), .024, { n: 8 }); }
    traceRune(k, 'lumineux', lu, E.rune || 'ansuz', 0, 0, .029, R * 1.15, .016, .004);
    if (E.runes) E.runes.forEach((nom, i) => { const [x, y] = [[0, R + .08], [0, -R - .08]][i % 2]; traceRune(k, 'lumineux', lu, nom, x, y, .006, .05, .008, .003); });
  } else if (E.type === 'fiole') { // fiole ronde pleine de potion, col, bouchon, bulles qui montent, bague de métal autour
    const R = E.rayon || .062, po = E.potion || '#3fbf4a', ve = E.verre || '#cfe6e0';
    k.tore(M, mc, .118, .009, 0, 0, .008, { n: 56 });
    k.boule('email', po, R, 0, -.03, .012, { sz: .5, n: 24 });
    k.boule('lisse', '#ffffff', R * .22, -R * .4, -.03 + R * .4, .012 + R * .44, { sz: .3, n: 10 });       // reflet
    k.cyl('email', ve, .018, .02, .06, 14, 0, -.03 + R * .82, .012, { sz: .55 });
    k.tore(M, cl, .02, .006, 0, -.03 + R * .86, .014, { rx: Math.PI / 2, n: 16, sz: .55 });
    k.cyl('bois', E.bouchon || '#8a5a30', .02, .017, .026, 10, 0, -.03 + R * .82 + .058, .012, { sz: .6 });
    for (const [x, y, r] of [[.028, .085, .011], [.044, .112, .008], [.036, .135, .006]]) k.boule('email', E.bulle || po, r, x, y, .016, { n: 10 });
  }
}

export function grimoireEmbleme(P = {}) {
  const { embleme: E, bandes, feuillets, ...L } = P;
  const g = livre({ ...L, forme: 'ferme', ouverture: 0, embleme: null });
  const W = L.largeur ?? .44, H = L.hauteur ?? .6, T = L.epaisseur ?? .16, bo = L.bombe ?? .007, e = L.plat ?? (T < .1 ? .016 : .024), d = L.chasse ?? .014;
  const gonfle = (x, y) => { const bx = x / (W / 2), by = (y - H / 2) / (H / 2); return bo * Math.max(0, (1 - bx * bx) * (1 - by * by)); };
  const k = new Kit((L.graine || 7) + 31); k.varie = .025;
  if (E) { const ex = E.x ?? .018, ey = H * (E.y ?? .52); k.pousse(ex, ey, T / 2 + gonfle(ex, ey) - .004); embleme(k, E, L); k.tire(); }
  if (bandes) { // bandes de métal rivetées : sur le plat, par-dessus la tranche des pages
    const B = bandes, M = B.metalNom || 'argent', c = B.metal || '#8a929e', bh = B.large || .042;
    for (const f of B.y || [.18, .82]) {
      const y = H * f - bh / 2, x0 = -W / 2 + .03, x1 = W / 2 + .012, zf = T / 2 + gonfle(0, H * f) * .6 + .004;
      k.boite(M, c, x1 - x0, bh, .012, (x0 + x1) / 2, y, zf);
      k.boite(M, c, .012, bh, T + .03, x1 - .002, y, 0);
      for (let i = 0; i < 4; i++) { const x = x0 + .03 + i * (x1 - x0 - .06) / 3; k.boule(M, B.clair || '#c3ccd8', .009, x, y + bh / 2, zf + .006, { n: 8, sz: .7 }); }
    }
  }
  for (const F of feuillets || []) { // feuillets volants glissés entre les pages
    const Tp = T / 2 - e - .004, z = (F.z ?? 0) * Tp, l = F.long || .1, w = F.large || .14, a = F.angle || 0;
    if (F.cote) k.boite('papier', F.couleur || '#d8c49a', l + .1, w, .003, W / 2 - d - .05 + (l + .1) / 2 - .05, H * (F.y ?? .6) - w / 2, z, 0, 0, a);
    else { // la feuille, et quelques lignes de la recette sur ce qui dépasse
      k.pousse(-W / 2 + (F.x ?? .2) * W, H - d - .08, z, 0, 1, 0, a); k.boite('papier', F.couleur || '#d8c49a', w, l + .08, .003, 0, 0, 0);
      for (let j = 0; j < Math.floor(l / .025); j++) k.boite('papier', F.encre || '#4a2a12', w * (.62 - .14 * (j % 2)), .0045, .001, -w * .07 * (j % 2), l + .08 - .024 - j * .024, .0018);
      k.tire(); }
  }
  g.add(monter(k)); return g;
}
