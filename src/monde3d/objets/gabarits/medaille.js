/* MÉDAILLE SUR RUBAN : ruban d'étoffe taillé en pointe (rayures au choix) tenu par une agrafe, anneau, médaille ronde à bord relevé.
   medaille({ metal, couleur, clair, fond, R, ruban: [[couleur, part], …], large, haut, agrafe, gemmesAgrafe, embleme, etoile, etoileMat,
              laurier, rayons, pierre, antique, grenetis, feuilles, lueur })
   embleme : 'etoile' | 'profil' (tête de profil couronnée de laurier, médaille antique) | null ; rayons : n pointes d'une gloire derrière la médaille.
   Repère : médaille face à +z, centrée en (0, 0) ; le ruban monte au-dessus. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile as etoile2 } from '../../plateau/pieces/formes.js';
import { sculpte, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { poly, galbe, taille, ovale, PI } from './joaillerie.js';

/* profil d'une tête antique tournée vers la gauche, cou compris (unité : rayon de la médaille) */
const PROFIL = [[-.06, -.62], [.3, -.62], [.26, -.4], [.3, -.22], [.36, -.02], [.36, .2], [.28, .4], [.12, .52], [-.06, .54], [-.2, .48], [-.28, .36], [-.3, .24], [-.38, .14], [-.33, .1], [-.36, .04], [-.31, .0], [-.33, -.06], [-.27, -.1], [-.26, -.2], [-.18, -.24], [-.12, -.3], [-.1, -.42]];

export function medaille(P = {}) {
  const o = { metal: 'or', couleur: '#d9a84e', clair: '#f6d68a', fond: null, R: .26, ruban: [['#8a1c26', 1]], large: .3, haut: .4, agrafe: 'simple', gemmesAgrafe: null,
    embleme: 'etoile', etoile: null, etoileMat: null, laurier: false, rayons: 0, pierre: null, antique: false, grenetis: false, lueur: null, ...P };
  const { R } = o, w = o.large / 2, yV = R + .07, yS = yV + Math.min(.16, w * .9), yT = yS + o.haut * .62;
  const g = new THREE.Group();
  /* ruban : pentagone en pointe, légèrement creusé (les bords reculent), un pli au milieu */
  const tot = o.ruban.reduce((s, r) => s + r[1], 0), bandes = []; let acc = -w; for (const [c, p] of o.ruban) { bandes.push([acc, acc + 2 * w * p / tot, rgb(c)]); acc += 2 * w * p / tot; }
  const contour = poly([[-w, yT], [w, yT], [w, yS], [0, yV], [-w, yS]]), zc = (x, y) => -.05 * (x / w) ** 2 + .012 * Math.sin(y * 18);
  const fr = (x, y, z) => galbe(contour(x, y), z - zc(x, y), .011, .008);
  const teinteRuban = (x, y, z, nx, ny, nz) => {
    let c = bandes[0][2]; for (const [a, b, q] of bandes) if (x >= a && x <= b) c = q;
    c = fois(c, .9 + .18 * nz);
    if (y < yS + .01 && x < 0) c = fois(c, .82);                                                     // pli : une moitié de la pointe dans l'ombre
    return mele(c, fois(c, 1.15), .3 * bruit3(x * 40, y * 4, 0));
  };
  g.add(piece('tissu', sculpte(fr, [-w - .02, yV - .02, -.08, w + .02, yT + .02, .04], .0045, { couleur: teinteRuban, ombre: .5 })));
  const k = new Kit(71); k.varie = .03;
  // agrafe au sommet du ruban
  if (o.agrafe) {
    const riche = o.agrafe === 'riche', h = riche ? .07 : .045;
    k.boite(o.metal, o.couleur, o.large + .05, h, .04, 0, yT - h * .55, -.005);
    k.boite(o.metal, o.clair, o.large + .07, .014, .046, 0, yT - h * .55 - .007, -.005); k.boite(o.metal, o.clair, o.large + .07, .014, .046, 0, yT + h * .45 - .007, -.005);
    for (const s of [-1, 1]) k.boule(o.metal, o.clair, h * .5, s * (o.large / 2 + .05), yT - h * .05, -.005, { n: 14 });
    if (o.gemmesAgrafe) o.gemmesAgrafe.forEach((c, i, A) => { const x = (i - (A.length - 1) / 2) * .095; k.tore(o.metal, o.clair, .03, .008, x, yT - h * .05, .02, { n: 18 }); taille(k, c, .026, .026, 7, { x, y: yT - h * .05, z: .022, rx: PI / 2 }); });
  }
  // anneau qui relie la pointe du ruban et la bélière
  k.tore(o.metal, o.clair, .04, .011, 0, yV - .005, 0, { n: 22 });
  k.tore(o.metal, o.couleur, .026, .011, 0, R + .02, 0, { ry: PI / 2, n: 18 });
  // gloire : rayons en étoile derrière la médaille
  if (o.rayons) { k.plaque(o.metal, o.couleur, etoile2(R * 1.42, R * 1.02, o.rayons), .03, 0, 0, -.022, { bord: .006 }); k.plaque(o.metal, o.clair, etoile2(R * 1.2, R * 1.0, o.rayons, PI / 2 + PI / o.rayons), .02, 0, 0, -.012, { bord: .005 }); }
  // médaille : disque à bord relevé (tourné), champ un peu creusé
  if (o.antique) { // pièce antique : bord irrégulier, grènetis
    const bord = ovale(R, R, 40).map(([x, y], i) => { const q = 1 + .035 * Math.sin(i * 2.7) + .02 * Math.sin(i * 5.3); return [x * q, y * q]; });
    k.plaque(o.metal, o.couleur, bord, .05, 0, 0, 0, { bord: .012 });
    k.plaque('bronze', o.fond || o.couleur, ovale(R * .85, R * .85, 40), .006, 0, 0, .04);
    if (o.grenetis) for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2; k.boule(o.metal, o.clair, .011, Math.sin(a) * R * .93, Math.cos(a) * R * .93, .038, { n: 8 }); }
  } else {
    k.pousse(0, 0, 0, 0, 1, PI / 2);
    k.tour(o.metal, o.couleur, [[.0005, -.024], [R * .97, -.024], [R, -.012], [R + .006, .016], [R * .985, .036], [R * .9, .036], [R * .87, .018], [.0005, .018]], 64);
    k.tire();
    if (o.fond) k.cyl('email', o.fond, R * .84, R * .84, .006, 48, 0, 0, .016, { rx: PI / 2 });
  }
  const zf = o.antique ? .043 : .02;
  if (o.laurier) for (const s of [-1, 1]) { // couronne de laurier : une tige par côté, feuilles par paires
    k.tube(o.metal, o.couleur, Array.from({ length: 9 }, (_, i) => { const a = PI + s * (.3 + i / 8 * 2.25); return [Math.sin(a) * R * .72, Math.cos(a) * R * .72, zf + .004]; }), .0065, 24, 6);
    const B = a => [Math.sin(a) * R * .72, Math.cos(a) * R * .72];
    for (let i = 0; i < 7; i++) { const a = PI + s * (.42 + i * .33), [px, py] = B(a), [qx, qy] = B(a + s * .1), tl = Math.hypot(qx - px, qy - py), tx = (qx - px) / tl, ty = (qy - py) / tl;
      for (const q of [-1, 1]) { const dx = tx * .82 + q * Math.sin(a) * .57, dy = ty * .82 + q * Math.cos(a) * .57, rr = R * (.72 + q * .07); k.boule(o.metal, o.clair, R * .115, Math.sin(a) * rr + dx * R * .05, Math.cos(a) * rr + dy * R * .05, zf + .008, { sx: .4, sy: 1, sz: .32, rz: Math.atan2(-dx, dy), n: 10 }); } }
  }
  if (o.embleme === 'etoile') {
    const r = o.laurier ? R * .45 : R * .58;
    k.plaque(o.etoileMat || o.metal, o.etoile || o.clair, etoile2(r, r * .44, 5), .02, 0, 0, zf + .008, { bord: .007 });
    if (o.etoileMat === 'email') k.plaque(o.metal, o.clair, etoile2(r * 1.1, r * .5, 5), .012, 0, 0, zf + .002, { bord: .004 });
  }
  if (o.embleme === 'profil') { // tête de profil en relief poli sur le champ patiné, laurier dans les cheveux
    const s = R * .98, P = PROFIL.map(([x, y]) => [x * s + R * .03, y * s]);
    k.plaque(o.metal, o.clair, P, .016, 0, 0, zf + .006, { bord: .008 });
    for (let i = 0; i < 7; i++) { const a = -.62 + i / 6 * 3.0, x = (.06 + Math.cos(a) * .32) * s, y = (.2 + Math.sin(a) * .3) * s; k.boule(o.metal, o.feuilles || o.clair, s * .1, x, y, zf + .026, { sx: .42, sy: 1, sz: .4, rz: a + .5, n: 10 }); }
    k.boule(o.metal, o.clair, s * .035, -.2 * s, .24 * s, zf + .03, { n: 8 });                         // œil
  }
  if (o.pierre) { k.tore(o.metal, o.clair, R * .2, .012, 0, 0, zf + .028, { n: 24 }); taille(k, o.pierre, R * .17, R * .16, 8, { z: zf + .03, rx: PI / 2 }); }
  if (o.lueur) for (const [x, y, s] of [[-R * .55, R * .62, 1], [R * .7, -R * .45, .7], [R * 1.2, R * .5, .55]]) k.plaque('lumineux', o.lueur, etoile2(.05 * s, .01 * s, 4), .004, x, y, .05);
  g.add(monter(k)); return g;
}
