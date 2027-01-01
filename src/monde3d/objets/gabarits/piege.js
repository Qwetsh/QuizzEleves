/* PIÈGE À MÂCHOIRES : deux mâchoires en demi-cercle ouvertes à plat, hérissées de dents qui se croisent, montées sur une barre à charnières
   avec un ressort à lame de chaque côté ; au milieu, la palette de détente (avec un appât : une pièce, ou un cadran d'horloge lumineux) ;
   une chaîne qui finit sur un piquet ou sur un sablier.
   piege({ metal, metalNom, plat, platNom, sombre, dents, rayon, ressort, dentsNb, dentsH, appat, cadran, lueur, gemme, chaine, fin, piece, clair, verre, sable })
   ressort : longueur des ressorts à lame au-delà des charnières ; appat : 'piece' (une pièce posée sur la palette), 'horloge' (la palette est un cadran), null ; cadran : { fond, aiguilles, graduations } ;
   lueur : couleur d'un filet lumineux le long des mâchoires (null : aucun) ; gemme : cabochon serti sur chaque charnière ; chaine : nombre de maillons (0 : ni chaîne ni piquet) ; fin : 'piquet' ou 'sablier'.
   Repère : posé sur y = 0, charnières sur l'axe x, mâchoires vers ±z. */
import { THREE, Kit } from '../../socle/index.js';
import { monter } from '../matieres.js';
import { poserPiece } from './sacArgent.js';

export function piege(P = {}) {
  const o = { metal: '#c3ccd8', metalNom: 'metal', plat: '#b8c0cc', platNom: 'metal', sombre: '#7a808c', dents: '#dfe5ee', rayon: .17, ressort: .14, dentsNb: 9, dentsH: .065, appat: 'piece', cadran: null, lueur: null,
    chaine: 5, fin: 'piquet', gemme: null, piece: '#e0ae48', clair: '#f6dc8a', verre: '#e8f4ff', sable: '#2fd0e0', ...P };
  const R = o.rayon, M = o.metalNom, MP = o.platNom, k = new Kit(131); k.varie = .03;
  // barre, charnières, ressorts à lame
  k.boite(MP, o.sombre, 2 * R + .07, .018, .036, 0, 0, 0);
  for (const s of [-1, 1]) {
    k.boite(MP, o.plat, .04, .045, .05, s * R, 0, 0); k.cyl(M, o.metal, .011, .011, .07, 14, s * R, .03, -.035, { rx: Math.PI / 2 });
    if (o.gemme) { k.cyl(M, o.clair, .022, .024, .012, 18, s * R, .045, 0); k.boule('gemme', o.gemme, .019, s * R, .058, 0, { n: 7, sy: .7 }); }
    const L = o.ressort; k.tube(M, o.metal, [[s * (R + .02), .022, .02], [s * (R + .5 * L), .03, .026], [s * (R + .89 * L), .032, .016], [s * (R + L), .026, 0], [s * (R + .89 * L), .02, -.016], [s * (R + .5 * L), .016, -.026], [s * (R + .02), .012, -.02]], .011, 40, 8);
    k.boite(MP, o.plat, .03, .03, .07, s * (R + .6 * L), .006, 0);   // bride du ressort
  }
  // mâchoires : bande en demi-cercle à peine relevée, dents triangulaires dressées sur le bord intérieur (décalées d'une mâchoire à l'autre)
  for (const sz of [1, -1]) {
    k.pousse(0, .03, 0, 0, 1, -sz * .16);
    const pts = Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI; return [Math.cos(a) * R, 0, sz * Math.sin(a) * R]; });
    k.tube(M, o.metal, pts, .012, 64, 10);
    if (o.lueur) k.tube('lumineux', o.lueur, pts.map(([x, y, z]) => [x * .95, y + .008, z * .95]), .0075, 64, 6);
    for (let i = 0; i < o.dentsNb; i++) { const a = (i + (sz > 0 ? .5 : 1)) / (o.dentsNb + .5) * Math.PI, x = Math.cos(a) * (R - .004), z = sz * Math.sin(a) * (R - .004), h = o.dentsH;
      k.pousse(x, .004, z, Math.atan2(x, z));
      k.plaque(MP, o.dents, [[-.02, 0], [.02, 0], [.004, h * .7], [0, h], [-.004, h * .7]], .01, 0, 0, 0, { bord: .002 });
      k.tire(); }
    k.tire();
  }
  // palette de détente
  k.cyl(MP, o.sombre, .012, .016, .03, 12, 0, .012, 0);
  if (o.appat === 'horloge') {
    const C = o.cadran || {}, rc = .085, yc = .046;
    k.cyl(M, o.metal, rc, rc * 1.04, .018, 40, 0, yc - .018, 0); k.tore(M, o.clair, rc, .008, 0, yc, 0, { rx: Math.PI / 2, n: 48 });
    k.cyl('lumineux', C.fond || '#2a8fb0', rc * .9, rc * .9, .002, 40, 0, yc, 0);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2, l = i % 3 ? .012 : .02; k.boite(MP, C.graduations || '#14203a', .006, .003, l, Math.sin(a) * rc * .74, yc + .001, Math.cos(a) * rc * .74, a); }
    k.boite(M, C.aiguilles || '#14203a', .008, .004, .05, 0, yc + .003, -.025 + .006, .5); k.boite(M, C.aiguilles || '#14203a', .006, .004, .066, 0, yc + .006, .033 - .006, -.9);
    k.boule(M, o.clair, .01, 0, yc + .006, 0, { n: 10 });
  } else {
    k.cyl(MP, o.plat, .07, .072, .012, 32, 0, .034, 0); k.tore(M, o.metal, .068, .006, 0, .046, 0, { rx: Math.PI / 2, n: 40 });
    if (o.appat === 'piece') {   // une petite pile de pièces, celle du dessus de travers
      poserPiece(k, -.006, .052, .006, { r: .04, ry: .3, or: o.piece, clair: o.piece }); poserPiece(k, .004, .063, -.002, { r: .04, ry: 1.1, rx: .04, or: o.piece, clair: o.piece });
      poserPiece(k, .012, .08, -.008, { r: .04, rx: -.38, rz: .28, ry: .4, or: o.piece, clair: o.clair }); }
  }
  // chaîne vers l'arrière gauche, puis piquet ou sablier
  const p0 = [-(R + .02), .01, -.03], dir = [-.45, 0, -.9], lm = .036;
  for (let i = 0; i < o.chaine; i++) { const x = p0[0] + dir[0] * lm * i * .82, z = p0[2] + dir[2] * lm * i * .82 - .03, ry = Math.atan2(dir[0], dir[2]);
    k.pousse(x, .014, z, ry, 1, 0, i % 2 ? 0 : Math.PI / 2); k.tore(M, o.metal, lm * .45, .0065, 0, 0, 0, { ry: Math.PI / 2, n: 20 }); k.tire(); }
  const pf = [p0[0] + dir[0] * lm * o.chaine * .82, 0, p0[2] + dir[2] * lm * o.chaine * .82 - .03];
  if (o.chaine && o.fin === 'piquet') { k.tore(M, o.metal, .026, .007, pf[0], .03, pf[2], { n: 20, ry: .5 }); k.cyl(M, o.sombre, .012, .004, .08, 8, pf[0] - .01, -.01, pf[2] - .02, { rz: .3, rx: -.2 }); k.cyl(M, o.metal, .02, .02, .014, 12, pf[0] - .004, .058, pf[2] - .03, { rz: .3, rx: -.2 }); }
  if (o.chaine && o.fin === 'sablier') {   // sablier debout : deux bulbes de verre, sable lumineux, montants d'or
    const [sx, , sz] = [pf[0] - .03, 0, pf[2] - .04], hs = .16;
    k.cyl(MP, o.plat, .045, .048, .014, 24, sx, 0, sz); k.cyl(MP, o.plat, .048, .045, .014, 24, sx, hs - .014, sz); k.boule(M, o.clair, .012, sx, hs + .004, sz, { n: 10 });
    for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .3; k.cyl(M, o.clair, .006, .006, hs - .02, 8, sx + Math.cos(a) * .038, .01, sz + Math.sin(a) * .038); }
    k.tour('verre', o.verre, [[.001, .014], [.032, .02], [.034, .05], [.008, .078], [.034, .106], [.032, .136], [.001, .142]], 24, sx, 0, sz);
    k.tour('lumineux', o.sable, [[.001, .016], [.028, .021], [.026, .04], [.001, .048]], 20, sx, 0, sz);
    k.tour('lumineux', o.sable, [[.001, .098], [.018, .103], [.026, .12], [.001, .12]], 20, sx, 0, sz);
    k.cyl('lumineux', o.sable, .0025, .0025, .03, 6, sx, .05, sz);
    k.tore(M, o.metal, .026, .006, pf[0], .016, pf[2], { n: 20, rx: Math.PI / 2 });
  }
  const g = monter(k); for (const c of g.children) if (c.name === 'verre') c.material = new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, roughness: .03, clearcoat: 1, transparent: true, opacity: .28, depthWrite: false });
  return new THREE.Group().add(g);
}
