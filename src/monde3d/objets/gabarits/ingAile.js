/* AILE DE LIBELLULE (ingrédient) : l'aile avant (longue, étroite) et l'aile arrière (base plus large) d'un même côté, attachées à un
   petit nœud sombre. La membrane est un vitrail de cellules (une pièce par cellule, chacune d'un bleu glacier un peu différent, plus
   claires vers la pointe et le bord d'attaque : le jour qui traverse), vernie et irisée (matière aileIng, opaque : sous une matière
   transparente passerait le trait sombre de la photo). Nervures longitudinales soutenues, transverses fines, bord d'attaque épais,
   ptérostigma sombre près de la pointe.
   ingAile({ membrane, membraneClaire, nervure, transverse, costa, stigma, noeud, longueur })
   Repère : ailes couchées dans le plan xy, face vers +z, attaches près de l'origine, pointes vers +x (l'avant monte, l'arrière descend). */
import { THREE, Kit } from '../../socle/index.js';
import { rgb, mele } from '../../menus/inventaire/sculpture.js';
import { baton } from './moduleOutils.js';
import { monter } from '../matieres.js';
import { habillerIng, alea } from './ingMinerauxOutils.js';

const lisse = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
/* bords d'une aile le long de +x, à t (0 : attache, 1 : pointe) : haut = bord d'attaque presque droit, bas = bord de fuite bombé ;
   arriere : base élargie (lobe anal) au lieu d'une base étroite */
function bords(L, W, arriere) {
  return t => {
    const x = t * L, bout = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, t - .72) / .28, 2)));
    const pied = .22 + .78 * lisse(0, arriere ? .16 : .1, t);   // l'attache est étroite
    const forme = (arriere ? .62 + .34 * Math.exp(-(((t - .26) / .2) ** 2)) - .12 * t : .34 + .62 * lisse(0, .42, t) - .1 * t) * pied;
    return [[x, W * (.12 + .1 * lisse(0, .3, t)) * Math.max(bout, .2 * (1 - t)) * (.5 + .5 * pied)], [x, -W * forme * bout]];
  };
}
const aire = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return Math.abs(a) / 2; };

export function ingAile(P = {}) {
  const o = { membrane: '#1e9ecc', membraneClaire: '#64cce8', nervure: '#0e5a80', transverse: '#2a7ea4', costa: '#123e5c', stigma: '#0e2238', noeud: '#24384c', longueur: .56, ...P };
  const k = new Kit(61); k.varie = 0;
  const e = .004, z = e / 2 + .0008, Mb = rgb(o.membrane), Mc = rgb(o.membraneClaire);
  const aile = (L, W, arriere, inc, graine) => {
    k.pousse(0, 0, 0, 0, 1, 0, inc);
    const B = bords(L, W, arriere), q = alea(graine);
    const pt = (t, f) => { const [a, b] = B(t); return [b[0] + (a[0] - b[0]) * f, b[1] + (a[1] - b[1]) * f]; };   // f : 0 bord de fuite → 1 bord d'attaque
    const F = [1, .84, .64, .44, .24, 0];
    // cellules : entre deux nervures longitudinales, coupées à des places tirées au hasard
    const coupes = [];
    for (let j = 0; j + 1 < F.length; j++) {
      const n = j === 0 ? 15 : 8 + j * 2, T = [0]; for (let i = 1; i < n; i++) T.push(.03 + .95 * (i + q(-.3, .3)) / n); T.push(1); coupes.push(T);
      for (let i = 0; i + 1 < T.length; i++) {
        const t0 = T[i], t1 = T[i + 1], haut = [], bas = [];
        for (let s = 0; s <= 3; s++) { const t = t0 + (t1 - t0) * s / 3; haut.push(pt(t, F[j])); bas.push(pt(t, F[j + 1])); }
        const poly = [...bas, ...haut.reverse()].filter((p, m, A) => m === 0 || Math.hypot(p[0] - A[m - 1][0], p[1] - A[m - 1][1]) > 1e-5);
        if (poly.length < 3 || aire(poly) < 2e-6) continue;
        const stig = j === 0 && t0 > .76 && t1 < .9;
        const c = mele(Mb, Mc, Math.min(1, .55 * ((t0 + t1) / 2) ** 1.3 + .35 * (F[j] + F[j + 1]) / 2 * .8)).map(v => v * q(.9, 1.1));
        k.plaque('aileIng', stig ? o.stigma : new THREE.Color(c[0], c[1], c[2]), poly, e, 0, 0, 0);
      }
    }
    // nervures longitudinales (sur les deux faces), bord d'attaque épais, bord de fuite fin
    for (let j = 0; j < F.length; j++) {
      const fin = j === 0 || j === F.length - 1 ? .985 : .9 - .03 * j, lg = []; for (let i = 0; i <= 24; i++) lg.push(pt(.01 + (fin - .01) * i / 24, F[j]));   // les nervures internes s'arrêtent avant la pointe arrondie
      const w = j === 0 ? .0085 : j === F.length - 1 ? .003 : .0046, c = j === 0 ? o.costa : o.nervure;
      for (let i = 0; i + 1 < lg.length; i++) for (const zz of j === 0 ? [0] : [z, -z]) k.plaque('aileIng', c, baton(...lg[i], ...lg[i + 1], w), j === 0 ? e * 1.9 : .0016, 0, 0, zz);
    }
    // nervures transverses : les bords des cellules
    for (let j = 0; j < coupes.length; j++) for (let i = 1; i + 1 < coupes[j].length; i++) {
      const t = coupes[j][i]; if (t > .9) continue; const A = pt(t, F[j]), C = pt(t, F[j + 1]);
      for (const zz of [z, -z]) k.plaque('aileIng', o.transverse, baton(A[0], A[1], C[0], C[1], .0022), .0009, 0, 0, zz);
    }
    k.tire();
  };
  const L = o.longueur;
  aile(L, .11, false, .2, 3);                // aile avant : longue, étroite, relevée
  k.pousse(0, -.004, -.006);
  aile(L * .93, .12, true, -.22, 7);         // aile arrière : base large, abaissée
  k.tire();
  // nœud d'attache
  k.boule('lisse', o.noeud, .02, -.004, -.002, 0, { n: 14, sx: 1.3 });
  k.boule('lisse', o.noeud, .012, -.03, -.004, 0, { n: 10 });
  return habillerIng(monter(k));
}
