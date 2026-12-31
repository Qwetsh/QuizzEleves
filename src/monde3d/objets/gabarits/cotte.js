/* COTTE D'ARMES : tabard d'étoffe mi-parti, sans manches, fendu sur les côtés, ourlet découpé en festons, ceinturé,
   porté sur une chemise de mailles (manches courtes, bas de jupe), grand emblème brodé sur la poitrine.
   cotte({ couleur, couleur2, bord, bord2, maille, maille2, laiton, longueur, ceinture, boucle, embleme: 'piece' | 'balance' | null, clair, fonce })
   Repère : ourlet vers y = longueur, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, uni, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, jupe, manche, ceinturer, poser } from './torse.js';
import { enMaille } from './haubert.js';

export function cotte(P = {}) {
  const o = { couleur: '#1f6f78', couleur2: '#d9a640', bord: '#d9a640', bord2: '#1f6f78', maille: '#b4bcc8', maille2: '#727c8a', laiton: '#c99a4a', longueur: -.56, ceinture: '#3a2212', boucle: '#d8a640',
    embleme: 'balance', clair: '#f6d27a', fonce: '#7a4a14', ...P };
  const C1 = rgb(o.couleur), C2 = rgb(o.couleur2), B1 = rgb(o.bord), B2 = rgb(o.bord2), MA = rgb(o.maille), MB = rgb(o.maille2), LA = rgb(o.laiton);
  // chemise de mailles : manches courtes et bas de jupe qui dépasse sur les côtés
  const M = [1, -1].map(s => manche(s, { L: .4, a: .5, av: .1, r0: .15, r1: .15, evase: .02, plis: .6 }));
  const chemise = (x, y, z) => { let d = uni(corps(x, y, z) - .025, jupe(x, y, z, .31, .06), .07); d = Math.max(d, -.36 - y); return uni(moins(d, encolure(x, y, z), .04), Math.min(M[0].f(x, y, z), M[1].f(x, y, z)), .05); };
  const g = new THREE.Group(); g.userData.manches = M;
  g.add(enMaille(sculpte(chemise, [-.78, -.4, -.36, .78, 1.04, .38], .0105, { couleur: (x, y, z, nx, ny) => { for (const m of M) { const t = m.t(x, y, z); if (t > .84 && t < 1.3) return LA; } return y < -.31 ? LA : mele(mele(MA, MB, .2 + .5 * bruit3(x * 4, y * 4, z * 4)), fois(MA, 1.15), .3 * Math.max(0, ny)); }, ombre: .55 })));
  // tabard : coque au-dessus de la chemise, droite sous la taille, fendue sur les côtés, festons
  const bas = x => o.longueur + .035 * Math.abs(Math.sin(x * 15));
  const emman = (x, y, z) => Math.min(...[1, -1].map(s => Math.hypot(x - s * .56, (y - .74) * .85, z * .9) - .2));
  const V = (x, y, z) => uni(corps(x, y, z) - .06, Math.max((Math.hypot(x / .37, z / .29) - 1) * .29, y - .3), .1);
  const tab = (x, y, z) => {
    const v = V(x, y, z); let d = Math.max(v, -v - .02, bas(x) - y);
    d = moins(d, emman(x, y, z), .02);
    d = moins(d, encolure(x, y, z) + .01, .03);
    if (y < .14) d = moins(d, Math.max(.26 - Math.abs(x), y - .14), .015);   // fentes des côtés
    return d + .006 * Math.sin(x * 26) * pas01(.2, o.longueur, y);
  };
  const teinte = (x, y, z, nx, ny) => {
    const droite = x * .96 + z * .0 > 0, C = droite ? C1 : C2, B = droite ? B1 : B2;
    if (y - bas(x) < .05 || Math.abs(emman(x, y, z)) < .032 || (y > .8 && encolure(x, y, z) + .01 > -.035)) return B;
    return mele(mele(C, fois(C, .82), .4 * bruit3(x * 5, y * 5, z * 5)), fois(C, 1.2), .3 * Math.max(0, ny));
  };
  g.add(piece('tissu', sculpte(tab, [-.48, o.longueur - .02, -.38, .48, 1.06, .4], .0105, { couleur: teinte, ombre: .6 })));
  const k = new Kit(121); k.varie = .03;
  { const yc = .3, C = rgb(o.ceinture); // ceinture qui serre le tabard
    g.add(piece('cuir', sculpte(ceinturer(V, [0, 1, 0], yc, .032, .011, .03), [-.46, yc - .05, -.36, .46, yc + .05, .38], .008, { couleur: (x, y, z) => mele(C, fois(C, 1.3), .2 + .4 * bruit3(x * 8, y * 8, z * 8)), ombre: .4 })));
    poser(k, V, [0, yc, .6], [0, 0, -1], .045); k.plaque('or', o.boucle, [[-.05, -.042], [.05, -.042], [.05, .042], [-.05, .042]], .014, 0, 0, 0, { trous: [[[-.032, -.025], [.032, -.025], [.032, .025], [-.032, .025]]], bord: .004 }); k.boite('or', o.boucle, .011, .066, .01, 0, -.033, .008); k.tire();
  }
  if (o.embleme) { // grande pièce brodée sur la poitrine, à cheval sur les deux couleurs
    poser(k, V, [0, .6, .6], [0, 0, -1], .012);
    k.cyl('or', o.couleur2 === o.clair ? o.clair : '#e8b64a', .14, .14, .016, 40, 0, 0, 0, { rx: Math.PI / 2 }); k.tore('or', o.fonce, .128, .012, 0, 0, .01, { n: 40 }); for (let i = 0; i < 20; i++) { const a = i / 20 * Math.PI * 2; k.boule('or', o.clair, .01, Math.cos(a) * .108, Math.sin(a) * .108, .01, { n: 6 }); }
    if (o.embleme === 'balance') { // balance du négociant
      k.boite('or', o.fonce, .014, .13, .012, 0, -.07, .012); k.boite('or', o.fonce, .15, .012, .012, 0, .04, .012); k.boite('or', o.fonce, .05, .012, .012, 0, -.072, .012);
      for (const s of [1, -1]) { k.plaque('or', o.fonce, [[s * .075, .046], [s * .045, -.01], [s * .105, -.01]], .006, 0, 0, .016); k.plaque('or', o.fonce, [[s * .04, -.01], [s * .11, -.01], [s * .1, -.03], [s * .05, -.03]], .01, 0, 0, .016); }
      k.boule('or', o.fonce, .014, 0, .072, .014, { n: 8 });
    }
    if (o.embleme === 'piece') { // pièce frappée d'une couronne
      k.plaque('or', o.fonce, [[-.07, -.04], [.07, -.04], [.07, .0], [.045, .0], [.035, .05], [.012, .012], [0, .062], [-.012, .012], [-.035, .05], [-.045, .0], [-.07, .0]], .01, 0, -.005, .014, { bord: .002 });
      for (const x of [-.035, 0, .035]) k.boule('or', o.clair, .012, x, x ? .052 : .066, .016, { n: 8 }); k.boite('or', o.clair, .13, .014, .012, 0, -.065, .012);
    }
    k.tire();
  }
  g.add(monter(k)); return g;
}
