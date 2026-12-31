/* BRIGANDINE : corselet sans manches de cuir (ou d'étoffe) doublé de lames, rangs de lames qui se recouvrent, rivets en quinconce,
   fermeture devant par sangles à boucles, sangles d'épaules, basques fendues en quatre pans.
   brigandine({ cuir, cuir2, rivets, metal, sangles, boucles, longueur, rangs })
   Repère : bas vers y = longueur, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, uni, moins, inter, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, jupe, poser } from './torse.js';

export function brigandine(P = {}) {
  const o = { cuir: '#6e2a1e', cuir2: '#3e140e', rivets: '#9a958c', metal: 'acier', sangles: '#2e1a10', boucles: '#9a958c', longueur: -.2, pas: .105, ...P };
  const C1 = rgb(o.cuir), C2 = rgb(o.cuir2), H = o.pas;
  const rang = y => (y - .12) / H, fr = v => v - Math.floor(v);
  const tronc = (x, y, z) => {
    let d = corps(x, y, z) - .045;
    d = uni(d, jupe(x, y, z, .31, .34), .07);
    d = Math.max(d, o.longueur - y);
    for (const s of [1, -1]) d = moins(d, Math.hypot(x - s * .6, (y - .7) * .8, z * .9) - .16, .05);   // emmanchures
    d = moins(d, encolure(x, y, z), .04);
    if (y < .22) { const a = Math.atan2(x, z * 1.2); d = moins(d, Math.max(Math.abs(Math.sin(a * 2)) * .4 - .012, y - .2), .01); }   // basques en quatre pans
    if (y > .2) d -= .009 * fr(rang(y)) * pas01(.18, .24, y) * pas01(.95, .86, y);   // chaque lame déborde sur la suivante
    return d - .004 * (bruit3(x * 9, y * 9, z * 9) - .5);
  };
  const teinte = (x, y, z, nx, ny) => { let c = mele(C1, C2, .25 + .45 * bruit3(x * 5, y * 5, z * 5)); if (y > .2) c = mele(c, C2, .45 * (1 - fr(rang(y)))); return mele(c, fois(C1, 1.3), .3 * Math.max(0, ny)); };
  const g = new THREE.Group();
  g.add(piece('cuir', sculpte(tronc, [-.5, o.longueur - .02, -.36, .5, 1.06, .38], .0105, { couleur: teinte, ombre: .6 })));
  const k = new Kit(111); k.varie = .05;
  // rivets en quinconce, en haut de chaque lame
  for (let j = 0; j < 7; j++) { const y = .12 + H * (j + 1) - .022; if (y > .86) break; const n = 16;
    for (let i = 0; i < n; i++) { const a = -2.6 + (i + (j % 2) * .5) * 5.2 / n; if (Math.abs(a) < .1) continue; const [q, nn] = surface(tronc, [Math.sin(a) * .9, y, Math.cos(a) * .9], [-Math.sin(a), 0, -Math.cos(a)]); if (nn[1] > .7) continue; k.boule(o.metal, o.rivets, .016, q[0] + nn[0] * .004, q[1] + nn[1] * .004, q[2] + nn[2] * .004, { n: 8, sz: 1 }); }
  }
  for (const y of [-.1, .02]) for (let i = 0; i < 12; i++) { const a = -2.6 + i * .47; if (Math.abs(Math.sin(a * 2)) < .1) continue; const [q, nn] = surface(tronc, [Math.sin(a) * .9, y, Math.cos(a) * .9], [-Math.sin(a), 0, -Math.cos(a)]); k.boule(o.metal, o.rivets, .015, q[0] + nn[0] * .004, q[1], q[2] + nn[2] * .004, { n: 8 }); }
  // fermeture devant : trois sangles à boucle
  for (const y of [.36, .52, .68]) { poser(k, tronc, [0, y, .6], [0, 0, -1], .008);
    k.boite('cuir', o.sangles, .22, .04, .012, 0, -.02, 0); k.plaque(o.metal, o.boucles, [[-.032, -.03], [.032, -.03], [.032, .03], [-.032, .03]], .012, .04, 0, .012, { trous: [[[-.02, -.018], [.02, -.018], [.02, .018], [-.02, .018]]], bord: .003 }); k.boite(o.metal, o.boucles, .006, .046, .008, .04, -.023, .016); k.tire(); }
  // sangles d'épaules
  for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10, [q, nn] = surface(tronc, [s * .25, 1.2, .16 - .32 * t], [0, -1, 0]); pts.push(q.map((v, j) => v + nn[j] * .012)); } k.tube('cuir', o.sangles, pts, .022, 20, 6); const [q, nn] = surface(tronc, [s * .25, 1.2, .15], [0, -1, 0]); k.boule(o.metal, o.boucles, .02, q[0] + nn[0] * .03, q[1] + nn[1] * .03, q[2] + nn[2] * .03, { n: 10 }); }
  // ceinture
  { const yc = .24, pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * Math.PI * 2, [q, nn] = surface(tronc, [Math.sin(a) * .8, yc, Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)]); pts.push([q[0] + nn[0] * .016, q[1], q[2] + nn[2] * .016]); } k.tube('cuir', o.sangles, pts, .026, 128, 8, true);
    poser(k, tronc, [0, yc, .6], [0, 0, -1], .04); k.plaque(o.metal, o.boucles, [[-.05, -.04], [.05, -.04], [.05, .04], [-.05, .04]], .014, 0, 0, 0, { trous: [[[-.032, -.024], [.032, -.024], [.032, .024], [-.032, .024]]], bord: .004 }); k.tire(); }
  g.add(monter(k)); return g;
}
