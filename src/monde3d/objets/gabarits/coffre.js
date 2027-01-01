/* COFFRE AU TRÉSOR : caisse de planches cerclée de métal (sangles, coins, liseré, pieds en boule), couvercle bombé ouvert en arrière,
   doublé de velours, serrure sertie d'une gemme ; dedans, une butte de pièces et de gemmes qui déborde, quelques étincelles.
   coffre({ bois, metal, metalNom, metalPlat, plat, clair, doublure, serrure, gemmes, largeur, profondeur, hauteur, ouverture, pieces, butte, piece, sombre, etincelles, etincelle, pieds })
   metalPlat : matière des sangles et plaques plates (le métal poli rend sombre à plat : 'bronze' les garde lumineuses) ;
   ouverture : angle du couvercle (radians, 0 = fermé) ; gemmes : couleurs des cabochons des sangles et du tas ; butte : hauteur du tas de pièces ; sombre : or du fond du tas (les creux entre les pièces).
   Repère : posé sur y = 0, façade (serrure) vers +z, charnières à l'arrière. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';
import { poserPiece } from './sacArgent.js';

export function coffre(P = {}) {
  const o = { bois: '#5a2814', metal: '#e0ae48', metalNom: 'or', metalPlat: 'bronze', plat: '#ecc062', clair: '#f6dc8a', doublure: '#5a0814', serrure: '#c4162c', gemmes: ['#2f6fe0', '#1faa5a', '#8a3ae0', '#c4162c'],
    largeur: .5, profondeur: .32, hauteur: .24, ouverture: 1.85, pieces: 230, butte: .15, piece: '#e0ae48', sombre: '#5e3c10', etincelles: 4, etincelle: '#ffd24a', pieds: true, ...P };
  const W = o.largeur, D = o.profondeur, H = o.hauteur, M = o.metalNom, MP = o.metalPlat, MC = o.plat, t = .03, y0 = o.pieds ? .025 : 0, X = W / 2, Z = D / 2;
  const k = new Kit(83); k.varie = .05;
  // caisse : trois planches par paroi, fond
  const pl = (H - .006) / 3;
  for (let i = 0; i < 3; i++) { const y = y0 + i * (pl + .003);
    for (const s of [-1, 1]) { k.boite('bois', o.bois, W - .01, pl, t, 0, y, s * (Z - t / 2)); k.boite('bois', o.bois, t, pl, D - 2 * t, s * (X - t / 2 - .005), y, 0); } }
  k.boite('bois', o.bois, W - .02, .02, D - .02, 0, y0, 0);
  // sangles verticales, coins, liserés haut et bas
  const xs = [-W * .3, W * .3], e = .008;
  for (const x of xs) { for (const s of [-1, 1]) k.boite(MP, MC, .05, H + .004, e, x, y0 - .002, s * (Z + e / 2)); k.boite(MP, MC, .05, e, D + 2 * e, x, y0 - e, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { k.boite(MP, MC, .05, H + .006, .012, sx * (X - .02), y0 - .003, sz * (Z + .006)); k.boite(MP, MC, .012, H + .006, .05, sx * (X - .001), y0 - .003, sz * (Z - .02)); }
  for (const y of [y0, y0 + H - .022]) { for (const s of [-1, 1]) k.boite(MP, MC, W + .01, .022, .006, 0, y, s * (Z + .003)); for (const s of [-1, 1]) k.boite(MP, MC, .006, .022, D + .01, s * (X - .002), y, 0); }
  // clous le long des sangles, cabochons
  for (const x of xs) for (const y of [y0 + .05, y0 + H * .5, y0 + H - .05]) k.boule(M, o.clair, .009, x, y, Z + e + .002, { n: 10, sz: .6 });
  xs.forEach((x, i) => k.boule('gemme', o.gemmes[i % o.gemmes.length], .02, x, y0 + H * .5, Z + e + .006, { n: 7, sz: .6 }));
  // serrure : écusson en blason, entrée noire, grosse gemme
  const yl = y0 + H - .07;
  k.plaque(MP, MC, [[-.06, .05], [.06, .05], [.06, -.01], [.035, -.05], [0, -.07], [-.035, -.05], [-.06, -.01]], .012, 0, yl, Z + .012, { bord: .004 });
  k.plaque('email', '#0c0d12', [...Array.from({ length: 13 }, (_, i) => { const a = -Math.PI / 3 + i / 12 * Math.PI * 5 / 3; return [Math.cos(a) * .011, -.02 + Math.sin(a) * .011]; }), [-.008, -.048], [.008, -.048]], .004, 0, yl, Z + .021);
  k.tore(M, o.clair, .022, .005, 0, yl + .024, Z + .02, { n: 24 }); k.boule('gemme', o.serrure, .02, 0, yl + .024, Z + .022, { n: 7, sz: .6 });
  // pieds en boule
  if (o.pieds) for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.boule(M, o.metal, .03, sx * (X - .03), .024, sz * (Z - .03), { n: 14, sy: .85 });
  // tas : une butte d'or, des pièces en vrac, des gemmes
  const a = X - t - .004, b = Z - t - .004, yb = y0 + H - .035, rnd = k.r;
  k.boite('bronze', o.sombre, 2 * a, .03, 2 * b, 0, yb - .03, 0);
  k.dome('bronze', o.sombre, 1, 0, yb, 0, { sx: a, sy: o.butte, sz: b, n: 32 });
  for (let i = 0; i < o.pieces; i++) { const u = rnd(-1, 1), v = rnd(-1, 1), q = u * u + v * v; if (q > 1) { i--; continue; } const h = o.butte * Math.sqrt(1 - q);
    poserPiece(k, u * a * .96, yb + h + .003, v * b * .96, { r: .034, rx: rnd(-.6, .6) - v * .5, rz: rnd(-.6, .6) + u * .5, ry: rnd(0, 3), or: rnd() > .35 ? o.piece : o.clair, clair: o.clair }); }
  [[-.4, .25, .045], [.45, -.2, .04], [.1, .55, .038], [-.05, -.4, .036]].forEach(([u, v, r], i) => k.boule('gemme', o.gemmes[i % o.gemmes.length], r, u * a, yb + o.butte * Math.sqrt(1 - u * u - v * v) + r * .3, v * b, { n: 7, sy: .8, rx: i, ry: i * 2 }));
  for (const [x, rz, ry] of [[-W * .16, .25, .3], [W * .05, -.1, -.2], [W * .2, -.3, .5]]) poserPiece(k, x, y0 + H + .012, Z - .004, { r: .034, rx: 1.25, ry, rz, or: o.piece, clair: o.clair });   // pièces qui passent par-dessus le bord
  // couvercle bombé : profil d'arc extrudé sur la largeur, ouvert autour des charnières (arrière, en haut)
  const hl = D * .42, N = 24, arc = Array.from({ length: N + 1 }, (_, i) => { const s = i / N * Math.PI; return [Z * (1 - Math.cos(s)), hl * Math.sin(s)]; });
  k.pousse(0, y0 + H, -Z, 0, 1, -o.ouverture);
  k.plaque('bois', o.bois, arc.map(([z, y]) => [-z, y]), W - .01, 0, 0, 0, { ry: Math.PI / 2, bord: .006 });
  k.plaque('velours', o.doublure, [[-.012, .002], [-(D - .012), .002], [-(D - .012), -.002], [-.012, -.002]], W - .05, 0, -.004, 0, { ry: Math.PI / 2 });
  const bord = (x, r) => k.tube(M, o.metal, arc.map(([z, y]) => { const nz = (z - Z) / (Z * Z), ny = y / (hl * hl), l = Math.hypot(nz, ny) || 1; return [x, y + ny / l * r * .7, z + nz / l * r * .7]; }).slice(2, -2), r, 48, 8);
  for (const x of xs) { bord(x, .012); }
  for (const s of [-1, 1]) bord(s * (X - .004), .01);
  k.boite(MP, MC, W + .01, .022, .008, 0, -.002, D + .002);   // liserés des bords du couvercle
  k.boite(MP, MC, W + .01, .022, .008, 0, -.002, .002);
  k.tire();
  // étincelles au-dessus du tas
  for (let i = 0; i < o.etincelles; i++) { const [x, y, z, s] = [[-W * .22, .1, .02, 1], [W * .26, .06, .06, .8], [W * .04, .16, -.02, .65], [-W * .36, .05, .1, .55]][i % 4]; k.plaque('lumineux', o.etincelle, etoile(.05 * s, .01 * s, 4), .004, x, yb + o.butte + y, z); }
  return new THREE.Group().add(monter(k));
}
