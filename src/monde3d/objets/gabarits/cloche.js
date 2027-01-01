/* CLOCHE DE SERVICE : assiette de porcelaine au marli filé d'or, cloche bombée de métal poli (bourrelet au bord, bouton ou anse en haut, gemme),
   soulevée sur l'arrière : une lumière dorée s'échappe de dessous, rayons et étincelles. En option, une toque de chef plissée coiffe la cloche.
   cloche({ porcelaine, metal, metalNom, clair, gemme, ouverture, lueur, toque: { tissu } | null, rayon })
   Repère : assiette posée sur y = 0, centrée ; la cloche s'ouvre vers +z (vers nous). */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

export function cloche(P = {}) {
  const o = { porcelaine: '#cfc9be', filet: '#e0ae48', metal: '#e0ae48', metalNom: 'or', clair: '#f6dc8a', gemme: '#c4162c', ouverture: .12, lueur: '#ffc84a', toque: null, rayon: .22, ...P };
  const R = o.rayon, Hd = R * .92, ya = .03, M = o.metalNom;
  const g = new THREE.Group(), k = new Kit(101); k.varie = .02;
  // assiette : fond, marli relevé, filet d'or
  k.tour('lisse', o.porcelaine, [[0, 0], [R * .78, 0], [R * .86, .01], [R * 1.12, .032], [R * 1.2, .044], [R * 1.215, .05], [R * 1.19, .052], [R * 1.1, .042], [R * .86, .024], [R * .8, .02], [0, .02]], 64);
  k.tore(M, o.filet, R * 1.205, .006, 0, .05, 0, { rx: Math.PI / 2, n: 72 });
  k.tore(M, o.filet, R * .86, .0035, 0, .024, 0, { rx: Math.PI / 2, n: 64 });
  // la lumière sous la cloche, des rayons qui sortent de l'ouverture
  if (o.ouverture > 0) {
    k.cyl('lumineux', o.lueur, R * .9, R * .9, .004, 48, 0, .021, 0);
    if (o.ouverture > .2) for (let i = 0; i < 7; i++) { const t = (i - 3) * .26, l = R * (.55 + .25 * ((i * 3) % 4) / 3); k.pousse(Math.sin(t) * R * .7, ya + .03, Math.cos(t) * R * .7, t, 1, -.55); k.boite('lumineux', o.lueur, .016, .004, l, 0, 0, l / 2); k.tire(); }
  }
  g.add(monter(k));
  // cloche : coque tournée (dehors puis dedans), bourrelet, bouton ; pivote sur le bord arrière
  const kc = new Kit(103); kc.varie = .02;
  const prof = [[R * 1.04, 0], [R * 1.06, .008], [R * 1.0, .016], [R * .99, Hd * .2], [R * .93, Hd * .48], [R * .78, Hd * .74], [R * .52, Hd * .93], [R * .22, Hd * 1.0], [0, Hd * 1.01]];
  const dedans = prof.slice(1, -1).reverse().map(([r, y]) => [Math.max(0, r - .01), Math.max(.004, y - .01)]);
  kc.tour(M, o.metal, [...prof, [0, Hd * 1.0 - .01], ...dedans, [R * .99 - .01, .004], [R * 1.035, 0]], 72, 0, 0, R);
  kc.tore(M, o.clair, R * 1.03, .011, 0, .006, R, { rx: Math.PI / 2, n: 72 });
  kc.tore(M, o.clair, R * .92, .005, 0, Hd * .5, R, { rx: Math.PI / 2, n: 72 });
  if (o.toque) { // toque de chef : bandeau, puis le dôme plissé
    const T = o.toque, tc = T.tissu || '#d6d2ca', yt = Hd * .98, rt = R * .42;
    kc.cyl('drap', tc, rt, rt * .96, R * .3, 32, 0, yt - .01, R);
    for (let i = 0; i < 10; i++) { const t = i / 10 * Math.PI * 2; kc.boule('drap', tc, rt * .46, Math.cos(t) * rt * .72, yt + R * .42, R + Math.sin(t) * rt * .72, { sy: .9, n: 16 }); }
    kc.boule('drap', tc, rt * .72, 0, yt + R * .5, R, { sy: .8, n: 22 });
  } else { // bouton tourné et sa gemme
    kc.tour(M, o.clair, [[0, 0], [.04, 0], [.026, .02], [.018, .04], [.036, .056], [.04, .07], [.026, .085], [0, .09]], 32, 0, Hd * .99, R);
    if (o.gemme) { kc.tore(M, o.clair, .024, .006, 0, Hd * .99 + .07, R + .036, { n: 16 }); kc.boule('gemme', o.gemme, .022, 0, Hd * .99 + .07, R + .04, { n: 7, sz: .6 }); }
  }
  if (o.gemme && o.toque) { const yg = Hd * .5, zg = R + R * .93 + .004; kc.tore(M, o.clair, .034, .009, 0, yg, zg, { n: 24 }); kc.boule('gemme', o.gemme, .032, 0, yg, zg + .006, { n: 8, sz: .6 }); }   // grosse gemme sur le devant
  const lid = monter(kc); const pivot = new THREE.Group(); pivot.position.set(0, ya, -R); pivot.rotation.x = -o.ouverture; pivot.add(lid); g.add(pivot);
  if (o.ouverture > 0) { // étincelles autour de l'ouverture
    const ke = new Kit(107);
    for (const [x, y, z, r] of [[-R * 1.05, R * .38, R * .7, .03], [R * 1.1, R * .5, R * .5, .036], [R * .55, R * .14, R * 1.25, .024], [-R * .4, R * .1, R * 1.3, .02]]) ke.plaque('lumineux', o.lueur, etoile(r, r * .22, 4), .005, x, y, z);
    g.add(monter(ke));
  }
  return g;
}
