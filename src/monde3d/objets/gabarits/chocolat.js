/* CHOCOLAT : barre de chocolat entamée dans son emballage. Une tablette en carrés bombés (croquée au bout : marques de dents),
   une feuille de papier métallisé froissée qui dépasse, déchirée en dents de scie, et la bande de papier imprimé (filets, emblème).
   chocolat({ choco, papier, filet, filetNom, embleme: 'eclair' | 'etoile' | null, emblemeCouleur, emblemeNom, feuille, feuilleNom, longueur, largeur, carres: [nx, nz], ouvert, croque })
   ouvert : part de la barre hors du papier (0 à 1). croque : rayon de la bouchée (0 : intacte).
   Repère : barre couchée le long de x (bout croqué vers +x), dessus vers +y, dessous en y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, pave, uni, moins, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

let CHOCO; const matChoco = () => CHOCO ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, roughness: .38, metalness: 0, clearcoat: .35, clearcoatRoughness: .3, sheen: .3, sheenColor: new THREE.Color('#8a5a3a') });
const ECLAIR = [[-.3, 1], [.42, 1], [.05, .18], [.5, .18], [-.42, -1], [-.05, -.12], [-.48, -.12]];

export function chocolat(P = {}) {
  const o = { choco: '#3e1c0e', papier: '#a3161c', filet: '#d9a84e', filetNom: 'or', embleme: 'eclair', emblemeCouleur: '#e8b040', emblemeNom: 'or', feuille: '#d9a84e', feuilleNom: 'or',
    longueur: .62, largeur: .27, carres: [6, 3], ouvert: .46, croque: .1, ...P };
  const L = o.longueur, W = o.largeur, hb = .034, hs = .024, [nx, nz] = o.carres, cx = L / nx, cz = W / nz, X0 = -L / 2;
  // ---- la tablette : socle, carrés en coussin, bouchée au bout ----
  const carre = (x, y, z) => { const i = Math.max(0, Math.min(nx - 1, Math.floor((x - X0) / cx))), j = Math.max(0, Math.min(nz - 1, Math.floor((z + W / 2) / cz))); return pave(x - (X0 + (i + .5) * cx), y - hb - hs / 2 + .006, z - (-W / 2 + (j + .5) * cz), cx / 2 - .006, hs / 2 + .006, cz / 2 - .006, .014); };
  const Bc = o.croque, bx = L / 2 + Bc * .18, bz = W * .12;
  const bouchee = (x, z) => { const d = Math.hypot(x - bx, z - bz); let m = d - Bc * .82; for (let a = -1.9; a <= 1.9; a += .38) { const px = bx + Math.cos(Math.PI + a) * Bc * .82, pz = bz + Math.sin(Math.PI + a) * Bc * .82; m = Math.min(m, Math.hypot(x - px, z - pz) - Bc * .2); } return m; };
  const tab = (x, y, z) => { let d = uni(pave(x, y - hb / 2, z, L / 2, hb / 2, W / 2, .008), carre(x, y, z), .005); if (Bc > 0) d = moins(d, bouchee(x, z), .004); return d; };
  const CH = rgb(o.choco);
  const teinteC = (x, y, z, nx2, ny) => mele(fois(CH, 1.08), fois(CH, .82), .25 + .5 * bruit3(x * 30, y * 30, z * 30) - .2 * Math.max(0, ny));
  const g = new THREE.Group(), mc = piece('lisse', sculpte(tab, [X0 - .01, -.01, -W / 2 - .01, L / 2 + .01, hb + hs + .012, W / 2 + .01], .0042, { couleur: teinteC, ombre: .5 }));
  mc.material = matChoco(); mc.name = 'chocolat'; g.add(mc);
  // ---- papier métallisé froissé, déchiré en dents de scie ----
  const xp = X0 + L * (1 - o.ouvert), xf = xp + .05, H2 = (hb + hs) / 2 + .007, Z2 = W / 2 + .007, ep = .0022;
  const dents = (y, z) => .016 * Math.abs(((z * 26 + y * 9 + 100) % 2) - 1) + .012 * bruit3(z * 14, y * 14, 3);
  const feuille = (x, y, z) => {
    const fr = .0035 * (bruit3(x * 55, y * 55, z * 55) - .5) + .002 * Math.sin(x * 160 + z * 40);
    const bo = pave(x - (X0 + xf) / 2 + .004, y - H2 + .007, z, (xf - X0) / 2 + .01, H2, Z2, .01) + fr;
    return Math.max(Math.abs(bo) - ep, x - xf - dents(y, z), -(x - X0 + .006));
  };
  const FE = rgb(o.feuille);
  const teinteF = (x, y, z) => mele(fois(FE, .7), fois(FE, 1.12), bruit3(x * 70, y * 70, z * 70));
  g.add(piece(o.feuilleNom, sculpte(feuille, [X0 - .02, -.02, -Z2 - .02, xf + .04, 2 * H2 + .01, Z2 + .02], .0032, { couleur: teinteF, ombre: .35 })));
  // ---- bande de papier imprimé ----
  const k = new Kit(83); k.varie = .02;
  const lp = xp - X0 + .012, hp = 2 * H2 + .012, zp = 2 * Z2 + .012, xm = (xp + X0) / 2 - .006;
  k.boite('papier', o.papier, lp, hp + .006, zp, xm, -.012, 0);
  for (const dx of [lp / 2 - .016, -lp / 2 + .016]) { k.boite(o.filetNom, o.filet, .014, hp + .009, zp + .003, xm + dx, -.0135, 0); }
  if (o.embleme === 'eclair') { k.pousse(xm, hp - .006 + .0015, 0, Math.PI / 2, 1, -Math.PI / 2); k.plaque(o.emblemeNom, o.emblemeCouleur, ECLAIR.map(([a, b]) => [a * zp * .26, b * lp * .3]), .006, 0, 0, 0, { bord: .0015 }); k.tire(); }
  if (o.embleme === 'etoile') { k.pousse(xm, hp - .006 + .0015, 0, 0, 1, -Math.PI / 2); k.plaque(o.emblemeNom, o.emblemeCouleur, etoile(zp * .32, zp * .14, 5), .006, 0, 0, 0, { bord: .0015 }); k.tire(); }
  g.add(monter(k)); return g;
}
