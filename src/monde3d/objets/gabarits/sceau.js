/* SCEAU À CACHETER : manche de bois tourné (bagues de laiton, bouton), matrice de laiton ; devant, le cachet de cire aux bords coulés,
   l'empreinte en creux avec son emblème en relief (plume d'écriture), deux pans de ruban dessous.
   sceau({ bois, metal, metalNom, clair, cire, ruban, gemme, embleme: 'plume' })
   Repère : le sceau debout sur y = 0 à l'origine ; le cachet devant à droite, penché vers le regard. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { ruban } from './livre.js';

export function sceau(P = {}) {
  const o = { bois: '#5a3218', metal: '#c9a04a', metalNom: 'bronze', clair: '#ecc874', cire: '#b01c1c', ruban: '#1f3a7a', gemme: null, ...P };
  const k = new Kit(43); k.varie = .03;
  const M = o.metalNom, mc = o.metal, cl = o.clair;
  // matrice et collet de laiton
  k.tour(M, mc, [[0, 0], [.07, 0], [.076, .006], [.076, .05], [.06, .062], [.046, .07], [.046, .09]], 40);
  k.tore(M, cl, .076, .007, 0, .03, 0, { rx: Math.PI / 2, n: 36 });
  // manche tourné : pied évasé, col fin, ventre, bouton
  k.tour('bois', o.bois, [[.044, .088], [.05, .1], [.036, .14], [.026, .2], [.03, .25], [.048, .31], [.054, .36], [.046, .41], [.026, .45], [.024, .47], [.04, .5], [.042, .53], [.03, .56], [0, .575]], 28);
  for (const [y, r] of [[.195, .03], [.455, .028]]) k.tore(M, mc, r, .008, 0, y, 0, { rx: Math.PI / 2, n: 24 });
  if (o.gemme) { k.tore(M, cl, .022, .007, 0, .572, 0, { rx: Math.PI / 2, n: 18 }); k.boule('gemme', o.gemme, .02, 0, .575, 0, { n: 6, sy: .6 }); }
  else k.boule(M, mc, .016, 0, .578, 0, { n: 12 });
  const g = new THREE.Group(); g.add(monter(k));
  // cachet de cire : bord coulé irrégulier, empreinte en creux, anneau, plume en relief
  const C = rgb(o.cire), Re = a => .125 + .01 * Math.sin(5 * a) + .007 * Math.sin(9 * a + 1) + .005 * Math.sin(13 * a + 2);
  const plume = (x, y) => { // plume d'écriture en diagonale : barbes (ellipse rayée) et tuyau
    const c = Math.cos(.8), s = Math.sin(.8), u = x * c + y * s, v = -x * s + y * c;
    const barbes = Math.hypot((u - .014) / .064, v / (.026 * (1 - .4 * pas01(-.06, .08, u)))) - 1, raie = Math.abs(Math.sin(u * 150 + Math.sign(v) * v * 120)) > .55 && barbes < -.25 ? .002 : 0;
    const tuyau = Math.max(Math.abs(v + .002) - .005, Math.abs(u + .01) - .078);
    return (barbes < 0 ? .007 - raie : 0) + (tuyau < 0 && barbes >= 0 ? .006 : 0);
  };
  const haut = (x, y) => { const r = Math.hypot(x, y); return .016 - .007 * pas01(.094, .084, r) + .005 * Math.exp(-(((r - .094) / .006) ** 2)) + plume(x, y) * pas01(.08, .07, r); };
  const cire = (x, y, z) => { const r = Math.hypot(x, y), e = r - Re(Math.atan2(y, x)); return inter(inter(e, z - haut(x, y), .008), -z - .012, .006); };
  const teinte = (x, y, z, nx, ny, nz) => { const r = Math.hypot(x, y); let c = mele(C, fois(C, 1.25), .2 + .4 * bruit3(x * 20, y * 20, z * 20));
    if (nz > .5 && r < .086) c = plume(x, y) > 0 ? fois(C, 1.5) : fois(C, .72);   // l'empreinte : fond sombre, plume claire
    return mele(c, fois(C, .7), .5 * pas01(.09, .1, r) * (nz < .5 ? 1 : 0)); };
  const cachet = new THREE.Group(); cachet.add(piece('email', sculpte(cire, [-.16, -.16, -.02, .16, .16, .04], .0042, { couleur: teinte, ombre: .6 })));
  const kr = new Kit(47); kr.varie = .03;
  for (const s of [-1, 1]) ruban(kr, 'velours', o.ruban, [[s * .02, -.06, -.016], [s * .05, -.14, -.012], [s * .075, -.22, -.006], [s * .085, -.27, -.004]], .05, [0, 0, 1], .007, 16);
  for (const s of [-1, 1]) for (const f of [-1, 1]) ruban(kr, 'velours', o.ruban, [[s * .085 + f * .008, -.265, -.004], [s * .085 + f * .022, -.3, -.002]], .022, [0, 0, 1], .007, 4);
  cachet.add(monter(kr));
  cachet.position.set(.2, .135, .17); cachet.rotation.set(-.32, -.28, .1); g.add(cachet);
  return g;
}
