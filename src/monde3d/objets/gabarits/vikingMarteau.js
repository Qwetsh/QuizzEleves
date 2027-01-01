/* MARTEAU DE MJÖLLNIR : pendentif d'argent comme on en portait au Xe siècle : tête large à bords biseautés, manche court, filigrane en entrelacs
   sur un fond noirci, grènetis, cabochon de grenat ; une tête de bête tient l'anneau dans sa gueule ; chaîne tressée en fil d'argent.
   vikingMarteau({ couleur, clair, oxyde, grenat, dore, attache: 'chaine' | 'aucune' })   Repère : marteau face à +z, l'anneau vers +y. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, moins, inter, oeuf, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion, cordeliere } from '../garnitures.js';
import { poly, boucle } from './joaillerie.js';
import { VK, billard, poserNoeud, ruban } from './vikingOutils.js';

const PI = Math.PI;

export function vikingMarteau(P = {}) {
  const o = { couleur: VK.argent, clair: '#eef2f6', oxyde: '#4b4845', grenat: '#7c1018', dore: VK.clair, attache: 'chaine', ...P };
  const g = new THREE.Group(), AG = rgb(o.couleur), CL = rgb(o.clair), OX = rgb(o.oxyde), demi = [[0, -.5], [.3, -.425], [.4, -.37], [.425, -.27], [.4, -.17], [.3, -.115], [.135, -.1], [.108, -.03], [.1, .2]];
  const forme = poly([...demi, ...demi.slice(1).reverse().map(([x, y]) => [-x, y])]), CREUX = -.052;
  const marteau = (x, y, z) => { const d = forme(x, y), a = Math.abs(z), e = .052 + .042 * pas01(0, -.042, d) - .017 * pas01(CREUX + .009, CREUX - .009, d); return inter(a - e, d, .012) * .9; };
  // tête de bête : crâne, mufle relevé qui mord l'anneau, oreilles couchées
  const bete = (x, y, z) => { let d = oeuf(x, y - .285, z, .105, .085, .088); d = uni(d, os2(x, y, z, [0, .29, .0], [0, .4, .0], .07, .046), .05); const X = Math.abs(x); d = uni(d, os2(X, y, z, [.07, .28, .0], [.125, .205, .01], .034, .016), .03); d = moins(d, oeuf(X - .062, y - .325, z - .06, .026, .026, .03), .008); return d; };
  const bague = (x, y, z) => { const r = Math.hypot(x, z * 1.15), a = Math.max(r - .125 - .01 * Math.cos((y - .2) * 130), Math.abs(y - .2) - .036); return a; };
  const corps = (x, y, z) => Math.min(uni(marteau(x, y, z), bague(x, y, z), .01), bete(x, y, z));
  g.add(piece('argent', sculpte(corps, [-.47, -.54, -.16, .47, .48, .18], .0088, { ombre: .7, couleur: (x, y, z, nx, ny, nz) => {
    const d = forme(x, y); if (y < .155 && d < CREUX - .003 && Math.abs(nz) > .5) return mele(OX, fois(OX, 1.6), .4 * bruit3(x * 20, y * 20, 1)); return mele(AG, fois(AG, .72), .5 * bruit3(x * 7, y * 7, z * 7) + (y > .15 ? .25 * pas01(.3, -.3, ny) : 0)); } })));
  // filigrane : un grand entrelacs dans la tête, une torsade dans le manche
  const plan = (x0, y0, courbure = 0) => (x, y) => [[x + x0, y + y0 - courbure * (1 - (x / .3) ** 2) * pas01(.02, -.08, y), 0], [0, 0, 1]], Z = .079, fils = [];
  for (const c of poserNoeud(billard(5, 2, .6, .2), .007, plan(0, -.268, .035), Z)) fils.push(ruban(c, { w: .0155, e: .0125, c: CL, ferme: true, gorge: .35, flancs: .6 }));
  for (const c of poserNoeud(billard(2, 3, .115, .2), .005, plan(0, .045), Z)) fils.push(ruban(c, { w: .0092, e: .0095, c: CL, ferme: true, gorge: .35, flancs: .6 }));
  g.add(piece('argent', fusion(fils)));
  // tête de bête : arcades et chanfrein en fil, naseaux
  const surBete = (x, y) => { const q = (z) => bete(x, y, z); let z = .14; for (let i = 0; i < 24; i++) z -= q(z) * .8; const h = .004, n = [bete(x + h, y, z) - bete(x - h, y, z), bete(x, y + h, z) - bete(x, y - h, z), bete(x, y, z + h) - bete(x, y, z - h)], l = Math.hypot(...n) || 1; return [[x, y, z], n.map(v => v / l)]; }, traits = [], lisse = L => new THREE.CatmullRomCurve3(L).getPoints(36);
  for (const s of [1, -1]) traits.push(ruban(lisse([[.012, .405], [.014, .375], [.02, .352], [.038, .35], [.062, .357], [.083, .345], [.095, .318], [.092, .29], [.075, .275], [.06, .283], [.062, .295]].map(([x, y]) => new THREE.Vector3(x, y, 0))).map(p => surBete(s * p.x, p.y)), { w: .0062, e: .008, c: rgb(o.dore) }));
  g.add(piece('or', fusion(traits)));
  const k = new Kit(191); k.varie = .03;
  // grènetis doré le long du biseau
  const decale = e => { const C = [...demi, ...demi.slice(1).reverse().map(([x, y]) => [-x, y])], n = C.length; return C.map((p, i) => { const a = C[(i + n - 1) % n], b = C[(i + 1) % n], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], lu = Math.hypot(...u), lv = Math.hypot(...v), m = [-(u[1] / lu + v[1] / lv), u[0] / lu + v[0] / lv], l = (m[0] ** 2 + m[1] ** 2) / 2; return [p[0] + m[0] / l * e, p[1] + m[1] / l * e]; }); };
  { const D = decale(.03), n = D.length;
    let reste = 0; for (let i = 0; i < n; i++) { const a = D[i], b = D[(i + 1) % n]; if (a[1] > .15 && b[1] > .15) continue; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = reste; s < l; s += .0225) { const x = a[0] + (b[0] - a[0]) * s / l, y = a[1] + (b[1] - a[1]) * s / l; if (y < .15) k.boule('or', o.dore, .0092, x, y, .092, { n: 8 }); } reste = (.0225 - (l - reste) % .0225) % .0225; } }
  // filet d'argent au pied du biseau, et le grenat au cœur de la tête
  k.tube('argent', o.clair, decale(.051).filter(([, y]) => y < .16).map(([x, y]) => [x, y, .085]), .0115, 160, 6);
  k.pousse(0, -.1, .088); k.cyl('or', o.dore, .05, .056, .018, 30, 0, -.009, 0, { rx: PI / 2 }); k.tore('or', o.dore, .046, .008, 0, 0, .012, { n: 30 }); k.dome('gemme', o.grenat, .04, 0, 0, .008, { rx: PI / 2, sy: .75, n: 14 }); k.tire();
  // yeux de la bête, filets de la bague, anneau
  for (const s of [1, -1]) k.boule('gemme', o.grenat, .019, s * .06, .325, .07, { n: 8 });
  for (const y of [.168, .232]) k.tore('or', o.dore, .124, .01, 0, y, 0, { rx: PI / 2, n: 40, sy: .88 });
  k.tore('argent', o.couleur, .07, .019, 0, .455, 0, { ry: PI / 2, n: 32 });
  if (o.attache === 'chaine') { const c = boucle(.5, .86, 1.05); cordeliere(k, 'argent', o.couleur, t => { const p = c.getPointAt(t % 1); return [[p.x, p.y, p.z], [0, .25, 1]]; }, .0165, { brins: 4, tours: 22 }); }
  g.add(monter(k)); return g;
}
