/* ÉCLATS DE BRAISE (ingrédient) : petit tas de morceaux de charbon anguleux (polyèdres taillés), brûlants : leurs faces rougeoient
   orange, des plaques de croûte noire et de cendre grise les couvrent par endroits, les fissures creusées luisent jaune-orange ;
   quelques étincelles et braises qui s'envolent, une fumerolle grise qui monte en s'enroulant. Matière « braise » : le chaud luit.
   ingBraise({ chaud, fissure, rouge, croute, cendre, fumee, etincelle })
   Repère : tas posé sur y = 0, centré sur l'axe y ; la fumerolle monte à l'arrière gauche. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { habillerIng, etincelle, alea } from './ingMinerauxOutils.js';

export function ingBraise(P = {}) {
  const o = { chaud: '#f25a06', fissure: '#ffb020', rouge: '#c83008', croute: '#2a201c', cendre: '#6a625c', fumee: '#948e88', etincelle: '#ffcf5a', croutePart: .5, ...P };
  const r = alea(31);
  // morceaux : [cx, cy, cz, taille]
  const M = [[-.085, .055, .02, .078], [.075, .05, -.015, .072], [.0, .048, .095, .062], [-.01, .046, -.085, .066], [-.02, .125, .01, .064], [.105, .04, .085, .046], [-.13, .036, -.05, .046], [.045, .108, .06, .048], [-.08, .1, .085, .04]];
  const plans = M.map(([cx, cy, cz, s], i) => {
    // bloc trapu : six faces d'un cube tourné au hasard, coins rabattus par quatre plans en biais
    const q = alea(i * 7 + 3), a = q(0, 6.28), b = q(-.5, .5), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b);
    const tourne = ([x, y, z]) => { const X = x * ca + z * sa, Z = -x * sa + z * ca; return [X, y * cb - Z * sb, y * sb + Z * cb]; };
    const L = [];
    for (const n of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) L.push([...tourne(n), s * q(.62, .82)]);
    for (let j = 0; j < 4; j++) { let n = [q(-1, 1), q(-1, 1), q(-1, 1)]; const l = Math.hypot(...n); n = n.map(v => v / l); L.push([...n, s * q(.72, .86)]); }
    return L;
  });
  const morceau = (x, y, z, i) => { const [cx, cy, cz] = M[i]; let d = -9; for (const [a, b, c, h] of plans[i]) d = Math.max(d, (x - cx) * a + (y - cy) * b + (z - cz) * c - h); return d; };
  const fis = (x, y, z) => 1 - Math.abs(2 * bruit3(x * 26 + 3, y * 26, z * 26 + 7) - 1);   // crêtes du bruit : réseau de fissures
  const f = (x, y, z) => {
    let d = 9; for (let i = 0; i < M.length; i++) d = Math.min(d, morceau(x, y, z, i));
    if (d > .02) return d;
    return Math.max(d + .006 * pas01(.84, .95, fis(x, y, z)), -y);
  };
  const CH = rgb(o.chaud), FI = rgb(o.fissure), RO = rgb(o.rouge), CR = rgb(o.croute), CE = rgb(o.cendre);
  const teinte = (x, y, z, nx, ny, nz) => {
    const c0 = fis(x, y, z);
    if (c0 > .86) return mele(RO, FI, pas01(.88, .97, c0));                    // fissure qui luit
    let c = mele(CH, RO, .55 * bruit3(x * 14, y * 14, z * 14));               // face brûlante
    const cr = pas01(.5 - o.croutePart * .2, .62 - o.croutePart * .2, bruit3(x * 11 + 5, y * 11, z * 11) + .25 * ny);   // plaques de croûte, plutôt sur le dessus
    c = mele(c, mele(CR, CE, pas01(.5, .8, bruit3(x * 30, y * 30, z * 30)) * .8), cr);
    return mele(c, fois(c, .55), pas01(.035, 0, y) * .6);                     // le pied, dans l'ombre du tas
  };
  const g = new THREE.Group();
  g.add(piece('braise', sculpte(f, [-.2, -.004, -.16, .18, .21, .16], .0034, { couleur: teinte, ombre: .4 })));
  const k = new Kit(37); k.varie = .05;
  // braises qui s'envolent, étincelles
  for (let i = 0; i < 9; i++) k.boule('lumineux', i % 3 ? o.etincelle : '#ff9a2a', r(.004, .0075), r(-.12, .14), r(.19, .3), r(-.03, .08), { n: 8 });
  for (const [x, y, s] of [[.13, .26, .024], [-.1, .3, .018], [.04, .36, .02], [.17, .17, .014]]) etincelle(k, o.etincelle, s, x, y, .06);
  // fumerolle : des bouffées grises de plus en plus petites, qui montent en s'enroulant
  for (let i = 0; i < 5; i++) { const t = i / 4, rr = .022 - .012 * t; k.boule('lisse', o.fumee, rr, -.05 - .045 * Math.sin(t * 3.4), .19 + t * .15, -.04, { n: 16, sx: 1.25 }); k.boule('lisse', o.fumee, rr * .7, -.05 - .045 * Math.sin(t * 3.4) + rr * .9, .19 + t * .15 + rr * .2, -.035, { n: 12 }); }
  g.add(monter(k)); return habillerIng(g);
}
