/* BOTTES DES FJORDS : chaussures de cuir retourné, cousues ; la jambe est prise dans une fourrure que serrent des bandes garance croisées,
   arrêtées par des rivets de bronze ; haut de fourrure épaisse, lanière de cheville à boucle gravée.
   vikingBottes({ cuir, cuirClair, fourrure, pointe, garance, bronze, clair, hauteur, seule, grain })
   Bâties sur botte() : même repère (semelle sur y = 0, pointe vers +z), même userData.gaine pour que le héros les chausse. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte as sculpter, surface, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion, couture, cadre } from '../garnitures.js';
import { botte } from './botte.js';
import { VK, GALON, billard, poserNoeud, ruban, poils, enPelage, hors } from './vikingOutils.js';

const PI = Math.PI, TAU = PI * 2;

export function vikingBottes(P = {}) {
  const o = { cuir: '#2c190c', cuirClair: '#532f17', semelle: '#1a100a', fourrure: VK.fourrure, pointe: VK.pointe, garance: VK.garance, bronze: VK.bronze, clair: VK.clair, nielle: VK.nielle, hauteur: .76, pointure: .2, ...P };
  const top = o.hauteur, grain = o.grain || 1.45, sculpte = (f, B, pas, r) => sculpter(f, B, pas * grain, r), F1 = rgb(o.fourrure), F2 = rgb(o.pointe), GA = rgb(o.garance), CL = rgb(o.clair), CU = rgb(o.cuir);
  const axe = y => -.04 - .03 * pas01(.2, top, y);                                                 // l'axe de la tige, comme dans botte()
  const une = (cote, orne = cote) => {                                                             // orne : le côté orné (sur l'étagère, les deux bottes montrent le leur)
    const g = botte({ cuir: o.cuir, cuirClair: o.cuirClair, semelle: o.semelle, hauteur: top, pointe: o.pointure, coutures: false, trepointe: '#8a6238', seule: cote, grain }), peau = g.userData.gaine.sdf, k = new Kit(cote > 0 ? 181 : 183); k.varie = .04;
    const A0 = orne * 1.3, y0 = .29, y1 = top - .1, PAS = .2, tour = (x, y, z) => Math.atan2(x, z - axe(y)), autour = (y, a) => surface(peau, [Math.sin(a) * .5, y, axe(y) + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]);
    // distance (en largeur) à la bande la plus proche : la fourrure s'y écrase
    const mod = (a, m) => ((a + m / 2) % m + m) % m - m / 2, pres = (a, y) => { const f = (y - y0) / PAS * PI; return Math.min(Math.abs(mod(a - A0 - f, PI)), Math.abs(mod(a - A0 + f, PI))) * .15 * .55; };
    const fourreau = (x, y, z) => { const a = tour(x, y, z), b = pas01(.0, .05, pres(a, y)) * pas01(y0 - .06, y0, y); return Math.max(peau(x, y, z) - .008 - .034 * b - .016 * bruit3(x * 30, y * 22, z * 30), .25 + .5 * Math.max(0, z - .07) - y, y - y1 - .02); };
    const col = (x, y, z) => { const R = Math.hypot(x, z - axe(y)); return Math.hypot(R - .155, (y - top + .05) * .78) - .052 - .022 * bruit3(x * 20, y * 20, z * 20); };
    const teinte = (x, y, z) => mele(fois(F1, .8), F2, .4 * bruit3(x * 38, y * 24, z * 38)), S1 = sculpte(fourreau, [-.26, .18, -.32, .26, top, .26], .0155, { couleur: teinte, ombre: .6 }), S2 = sculpte(col, [-.28, top - .16, -.36, .28, top + .05, .24], .0175, { couleur: teinte, ombre: .6 });
    const couche = ([x, y, z], n) => [n[0] * .5, n[1] * .4 - .85, n[2] * .5];
    g.add(enPelage(fusion([S1, S2])), enPelage(fusion([
      poils(S1, 1150 / grain | 0, { L: .055, w: .0075, base: fois(F1, .75), bout: F2, graine: 7 + cote, tombe: .1, garde: ([x, y, z]) => pres(tour(x, y, z), y) > .034 || y < y0 - .03, sens: couche }),
      poils(S2, 1350 / grain | 0, { L: .09, w: .0095, base: fois(F1, .75), bout: F2, graine: 11 + cote, tombe: .35, sens: ([x, y, z], n) => [n[0] * .8, n[1] * .8 - .45, n[2] * .8] })])));
    // bandes de laine garance croisées (dessus, dessous), à lisière claire
    const bandes = [];
    for (const s of [1, -1]) for (const c of [0, PI]) { const n = 46, Y0 = y0 - .03, L = Array.from({ length: n }, (_, i) => { const y = Y0 + (y1 - Y0) * i / (n - 1), f = (y - y0) / PAS * PI, a = A0 + c + s * f; return hors(autour(y, a), .026 + .0065 * s * Math.cos(f)); });
      bandes.push(ruban(L, { w: .029, e: .006, c: (t, u) => Math.abs(u) > .72 ? fois(CL, .8) : GA, profil: GALON, flancs: .5 })); }
    for (const y of [y1 - .005, y0 - .035]) bandes.push(ruban(Array.from({ length: 46 }, (_, i) => hors(autour(y, TAU * i / 46), .034)), { w: .029, e: .007, c: (t, u) => Math.abs(u) > .72 ? fois(CL, .8) : GA, ferme: true, profil: GALON, flancs: .5 }));
    g.add(piece('velours', fusion(bandes)));
    // rivets de bronze aux croisements
    for (let m = 0; y0 + m * PAS < y1 - .02; m++) for (const c of [0, PI]) { const y = y0 + m * PAS, a = A0 + c, [q, n] = autour(y, a); cadre(k, q, [n[2], 0, -n[0]], n, .038); k.cyl('bronze', o.bronze, .021, .024, .007, 18, 0, 0, 0, { rx: PI / 2 }); k.dome('bronze', o.clair, .014, 0, 0, .006, { rx: PI / 2, sy: .7, n: 14 }); k.tire(); }
    // chaussure : couture du dessus, trépointe cousue, lanière de cheville et sa boucle
    const dessus = Array.from({ length: 16 }, (_, i) => surface(peau, [0, .6, .1 + .26 * i / 15], [0, -1, 0])); g.add(piece('cuirFin', ruban(dessus, { w: .009, e: .007, c: fois(CU, .8) }))); couture(k, dessus.map(q => hors(q, .004)), '#d9c090', { pas: .026, r: .0045 });
    g.add(piece('cuirFin', ruban(Array.from({ length: 60 }, (_, i) => { const a = TAU * i / 60; return hors(surface(peau, [Math.sin(a) * .6, .042, .1 + Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]), .012); }).map(([q, n]) => [q, [n[0], 0, n[2]]]), { w: .0135, e: .012, c: rgb('#7a5632'), ferme: true })));   // trépointe
    couture(k, Array.from({ length: 73 }, (_, i) => { const a = TAU * i / 72; return hors(surface(peau, [Math.sin(a) * .6, .075, .1 + Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]), .004); }), '#d9c090', { pas: .026, r: .0045 });
    const lan = Array.from({ length: 50 }, (_, i) => { const a = TAU * i / 50, y = .185 + .03 * Math.cos(a); return hors(surface(peau, [Math.sin(a) * .5, y, -.03 + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]), .004); }); g.add(piece('cuirFin', ruban(lan, { w: .024, e: .009, c: rgb(VK.cuir), ferme: true })));
    { const a = orne * 1.15, [q, n] = surface(peau, [Math.sin(a) * .5, .185 + .03 * Math.cos(a), -.03 + Math.cos(a) * .5], [-Math.sin(a), 0, -Math.cos(a)]); cadre(k, q, [n[2], 0, -n[0]], n, .016);
      k.plaque('bronze', o.bronze, [[-.05, -.03], [.05, -.03], [.05, .03], [-.05, .03]], .008, 0, 0, 0, { bord: .004 }); k.plaque('lisse', o.nielle, [[-.042, -.022], [.042, -.022], [.042, .022], [-.042, .022]], .003, 0, 0, .008);
      k.add('bronze', fusion(poserNoeud(billard(3, 1, .078, .036), .002, (x, y) => [[x, y, 0], [0, 0, 1]], .0105).map(c => ruban(c, { w: .0052, e: .0045, ferme: true }))), o.clair); k.tire(); }
    g.add(monter(k)); return g;
  };
  if (o.seule) return une(o.seule);
  const tout = new THREE.Group(), b = une(-1, 1); tout.add(une(1), b); b.position.set(.36, 0, -.28); b.rotation.y = .3; return tout;
}
