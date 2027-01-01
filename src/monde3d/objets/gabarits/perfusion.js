/* PERFUSION : poche souple de plastique clair, bombée, bords soudés à plat, languette percée d'un œillet (et son crochet d'acier) ;
   liquide coloré jusqu'au niveau ; étiquette imprimée (bandeau de couleur + emblème) ; deux embouts en bas, l'un bouché, l'autre qui descend
   vers une chambre compte-gouttes puis une tubulure enroulée, avec sa molette de réglage.
   perfusion({ liquide, liquide2, niveau, lueur, plastique, opacite, etiquette: { couleur, bandeau } | null, embleme: { type, couleur, couleur2, e } | null,
               tube, molette, bouchon, crochet })
   Repère : poche face à +z, bas de la poche en y = 0, languette en haut (y ≈ .55) ; la tubulure descend sous y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, pas01, rgb, mele } from '../../menus/inventaire/sculpture.js';
import { coussin, galbe } from './joaillerie.js';
import { monter } from '../matieres.js';
import { matVerre, matLiquide, matFond, teinteFond, embleme, disque } from './fiole.js';

const PI = Math.PI;
const boiteDouce = (x, y, a, b, r) => { const qx = Math.abs(x) - a + r, qy = Math.abs(y) - b + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };

export function perfusion(P = {}) {
  const o = { liquide: '#c8200e', liquide2: '#ff6a3a', niveau: .8, lueur: .22, plastique: '#eef4fa', opacite: .3, etiquette: {}, embleme: null, tube: '#f2c8c0', molette: '#3a7ad8', bouchon: '#2f6fd0', crochet: true, ...P };
  const A = .17, B = .24, cy = .24, yl = .03 + (2 * B - .07) * o.niveau;
  const sac = (x, y) => boiteDouce(x, y - cy, A, B, .05) + .012 * pas01(.1, -.02, y) * Math.abs(x) / A;   // un peu plus étroite en bas
  const languette = (x, y) => Math.max(boiteDouce(x, y - .51, .065, .045, .02), -(Math.hypot(x, y - .518) - .02));
  const coque = (x, y, z) => coussin(sac(x, y) + .02, z, .054, .06);
  const soudure = (x, y, z) => { const d = sac(x, y); return galbe(Math.min(Math.max(d, -d - .026), languette(x, y)), z, .0036, .0036); };   // bord soudé, à plat, laiteux
  const liquide = (x, y, z) => Math.max(coussin(sac(x, y) + .034, z, .044, .05), y - yl);
  const PL = rgb(o.plastique), BL = rgb('#ffffff'), L1 = rgb(o.liquide), L0 = L1.map(v => v * .5), L2 = rgb(o.liquide2 || o.liquide);
  const g = new THREE.Group();
  const gC = sculpte(coque, [-A - .01, -.01, -.07, A + .01, 2 * B + .01, .07], .004, { couleur: () => PL, ombre: 0 }), FD = rgb(teinteFond(o.plastique));
  const mC = new THREE.Mesh(gC, matVerre(o.opacite)); mC.name = 'verre'; g.add(mC);
  const gF = gC.clone(), cF = gF.attributes.color.array; for (let i = 0; i < cF.length; i += 3) cF.set(FD, i); const mF = new THREE.Mesh(gF, matFond()); mF.name = 'fondVerre'; g.add(mF);
  const mS = new THREE.Mesh(sculpte(soudure, [-A - .02, -.02, -.012, A + .02, .58, .012], .0032, { couleur: () => BL, ombre: 0 }), matVerre(.9)); mS.name = 'verre'; g.add(mS);
  const mL = new THREE.Mesh(sculpte(liquide, [-A, 0, -.06, A, yl + .01, .06], .0038, { couleur: (x, y) => { const t = Math.min(1, Math.max(0, y / yl)); return t < .7 ? mele(L0, L1, t / .7) : mele(L1, L2, ((t - .7) / .3) ** 1.3); }, ombre: 0 }), matLiquide(o.lueur, false)); mL.name = 'liquide'; g.add(mL);
  const k = new Kit(31); k.varie = .015;
  // étiquette imprimée sur la face (zone bien plate du bombé)
  if (o.etiquette) {
    const E = o.etiquette, z = .0605, ye = cy + .03;
    k.plaque('papier', E.couleur || '#f6f2ea', [[-.088, ye - .07], [.088, ye - .07], [.088, ye + .07], [-.088, ye + .07]], .003, 0, 0, z, { bord: .002 });
    k.plaque('email', E.bandeau || o.liquide, [[-.088, ye + .044], [.088, ye + .044], [.088, ye + .07], [-.088, ye + .07]], .003, 0, 0, z + .002);
    for (const [y, l] of [[ye - .052, .12], [ye - .036, .08]]) k.plaque('email', '#6a6a72', [[-.07, y], [-.07 + l, y], [-.07 + l, y + .007], [-.07, y + .007]], .002, 0, 0, z + .002);
    if (o.embleme) { const Em = o.embleme; k.pousse(0, ye + .002, z + .004); embleme(k, Em, Em.mat || 'email', Em.e ?? .036, .004); k.tire(); }
  }
  // graduations sur le côté droit de la face
  for (let i = 0; i < 6; i++) { const y = .07 + i * .06; k.plaque('email', '#5a6a80', [[.11, y], [.11 + (i % 2 ? .02 : .035), y], [.11 + (i % 2 ? .02 : .035), y + .005], [.11, y + .005]], .002, 0, 0, .05 - .0003 * i); }
  // embouts, bouchon bleu, chambre compte-gouttes, tubulure enroulée, molette
  for (const x of [-.05, .045]) k.cyl('lisse', '#f4f4f2', .012, .014, .05, 16, x, -.045, 0);
  k.cyl('lisse', o.bouchon, .016, .016, .03, 16, -.05, -.07, 0); k.boite('lisse', o.bouchon, .045, .03, .008, -.05, -.1, 0);
  const xc = .045; k.tour('verre', o.plastique, [[.012, -.06], [.026, -.07], [.026, -.135], [.008, -.15]], 24, xc, 0, 0); k.tour('fondVerre', teinteFond(o.plastique), [[.012, -.06], [.026, -.07], [.026, -.135], [.008, -.15]], 24, xc, 0, 0); k.tour('lisse', '#f4f4f2', [[.0005, -.062], [.016, -.062], [.016, -.07], [.0005, -.074]], 16, xc, 0, 0);
  const tube = [[xc, -.15, 0], [xc, -.19, .01], [.02, -.235, .03], [-.06, -.24, .035], [-.11, -.2, .025], [-.1, -.15, .012], [-.04, -.16, .02], [.04, -.21, .03], [.12, -.22, .02], [.15, -.19, .0]];
  k.tube('email', o.tube, tube, .011, 90, 8); k.boule('lisse', '#f4f4f2', .014, ...tube.at(-1), { n: 12 }); k.cyl('lisse', '#f4f4f2', .009, .012, .03, 12, .162, -.19, 0, { rz: -1.1 });
  k.pousse(...tube[2]); k.boite('lisse', '#f0ede6', .04, .05, .03, 0, -.025, 0, -.25); disque(k, 'lisse', o.molette, .016, .036, 0, 0, .0, 18); k.tire();
  // crochet d'acier passé dans l'œillet
  if (o.crochet) { k.tube('acier', '#c8ced8', [[0, .5, 0], [0, .54, .004], [-.02, .57, .008], [-.035, .6, .0], [-.02, .63, -.008], [.01, .635, -.008], [.02, .615, -.004]], .0055, 40, 6); }
  const m = monter(k); for (const c of m.children) { if (c.name === 'verre') { c.material = matVerre(o.opacite); c.castShadow = false; } else if (c.name === 'fondVerre') { c.material = matFond(); c.castShadow = false; } }
  g.add(m);
  // le liquide dans la chambre et une goutte qui tombe
  const lc = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .03, 20), matLiquide(o.lueur, false)); lc.position.set(xc, -.12, 0);
  const cc = new THREE.Color(o.liquide), col = new Float32Array(lc.geometry.attributes.position.count * 3); for (let i = 0; i < col.length; i += 3) col.set([cc.r, cc.g, cc.b], i); lc.geometry.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.add(lc);
  const gt = new THREE.Mesh(new THREE.SphereGeometry(.007, 12, 8), lc.material); gt.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(gt.geometry.attributes.position.count * 3).fill(0).map((_, i) => [cc.r, cc.g, cc.b][i % 3]), 3)); gt.scale.y = 1.4; gt.position.set(xc, -.088, 0); g.add(gt);
  return g;
}
