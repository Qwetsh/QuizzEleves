/* PORTE-BONHEUR : breloques qu'on accroche à sa ceinture.
   'patte' : patte de lapin au poil sculpté (mèches, doigts, griffes), coiffe de métal sertie, anneau et chaînette.
   'trefle' : trèfle à quatre feuilles un peu fané, pressé sur un fond sombre sous un verre bombé, dans un médaillon cerclé à bélière.
   portebonheur({ type, poil, pointe, griffes, metal, metalNom, clair, feuille, fane, fond, verre, gemme })
   Repère : la breloque pend vers -y, l'anneau en haut ; face vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, uni, oeuf, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .1, roughness: .03, clearcoat: 1, transparent: true, opacity: op, depthWrite: false });
/* feuille de trèfle en cœur : la pointe au centre (origine), les lobes vers +y */
const coeur = (s, n = 28) => Array.from({ length: n }, (_, i) => { const t = i / n * Math.PI * 2, x = 16 * Math.sin(t) ** 3, y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t); return [x * s / 17, (y + 17) * s / 30]; });

function chainette(k, M, c, cl, x0, y0, n, r = .022) { // maillons alternés qui montent, puis un grand anneau
  for (let i = 0; i < n; i++) k.tore(M, i % 2 ? cl : c, r, r * .3, x0 + i * .006, y0 + i * r * 1.55, 0, { ...(i % 2 ? { ry: Math.PI / 2 } : {}), n: 12 });
  const yt = y0 + n * r * 1.55 + .05; k.tore(M, c, .062, .011, x0 + n * .006, yt, 0, { n: 32 }); return yt;
}

export function portebonheur(P = {}) {
  const o = { type: 'patte', poil: '#8a6a4e', pointe: '#c4a07a', griffes: '#2a1e18', metal: '#8f8a80', metalNom: 'acier', clair: '#c8c2b4',
    feuille: '#6f9a3a', fane: '#a8843a', fond: '#1c2c44', verre: '#e4f0f8', gemme: null, ...P };
  const g = new THREE.Group(), k = new Kit(67); k.varie = .03;
  const M = o.metalNom, mc = o.metal, cl = o.clair;
  if (o.type === 'patte') {
    const PO = rgb(o.poil), PT = rgb(o.pointe);
    const poils = (x, y, z) => bruit3(x * 36 + 2 * Math.sin(y * 12), y * 7, z * 36);   // mèches couchées vers le bas
    const doigts = [-1.5, -.5, .5, 1.5].map(t => [t * .032, -.35 + .006 * t * t, .045 - .006 * t * t]);
    const f = (x, y, z) => {
      let d = os2(x, y, z, [0, -.075, 0], [0, -.25, .01], .062, .085);                            // la patte, qui s'élargit vers le pied
      d = uni(d, oeuf(x, y + .29, z - .02, .092, .078, .074), .05);
      for (const [dx, dy, dz] of doigts) d = uni(d, oeuf(x - dx, y - dy, z - dz, .028, .032, .03), .018);   // quatre doigts côte à côte, devant
      const m = poils(x, y, z); return d - .028 * m * m - .004 * bruit3(x * 90, y * 90, z * 90);
    };
    const teinte = (x, y, z, nx, ny) => { const m = poils(x, y, z); let c = mele(fois(PO, .6), PT, pas01(.35, .85, m)); c = mele(c, fois(PO, .5), .5 * pas01(-.09, -.03, y)); return mele(c, fois(c, 1.1), .25 * Math.max(0, ny)); };
    g.add(piece('velours', sculpte(f, [-.13, -.42, -.12, .13, .0, .14], .005, { couleur: teinte, ombre: .75 })));
    for (const [dx, dy, dz] of doigts) { k.pousse(dx, dy - .018, dz + .016, 0, 1, Math.PI * .78, 0); k.cone('os', o.griffes, .0095, .045, 8, 0, 0, 0); k.tire(); }   // griffes
    // coiffe de métal : bague crénelée, dôme, piton
    k.tour(M, mc, [[.05, -.075], [.072, -.06], [.075, -.02], [.068, -.002], [.05, .018], [.024, .03], [0, .034]], 24);
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; k.boite(M, cl, .018, .03, .01, Math.sin(a) * .07, -.1, Math.cos(a) * .07, a); }   // pointes serties dans le poil
    k.tore(M, cl, .074, .008, 0, -.05, 0, { rx: Math.PI / 2, n: 24 });
    k.tore(M, mc, .018, .006, 0, .05, 0, { n: 14 });
    chainette(k, M, mc, cl, 0, .085, 2);
  } else { // trèfle sous verre
    const R = .17;
    k.plaque(M, mc, Array.from({ length: 48 }, (_, i) => { const t = i / 48 * Math.PI * 2; return [Math.sin(t) * (R + .03), Math.cos(t) * (R + .03)]; }), .03, 0, 0, -.022, { bord: .006 });   // dos
    k.cyl('velours', o.fond, R, R, .008, 48, 0, 0, -.004, { rx: Math.PI / 2 });
    k.tube(M, mc, Array.from({ length: 64 }, (_, i) => { const t = i / 64 * Math.PI * 2; return [Math.sin(t) * (R + .01), Math.cos(t) * (R + .01), .012]; }), .022, 96, 10, true);
    for (let i = 0; i < 24; i++) { const t = (i + .5) / 24 * Math.PI * 2; k.boule(M, cl, .011, Math.sin(t) * (R + .042), Math.cos(t) * (R + .042), .01, { n: 8 }); }
    // trèfle : tige, quatre feuilles en cœur un peu froissées (bord bruni), nervures
    k.tube('lisse', '#7a7a3a', [[0, 0, .006], [.02, -.06, .006], [.05, -.11, .006], [.08, -.13, .006]], .007, 12, 5);
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4 + .08 * Math.sin(i * 3); k.pousse(0, 0, .008 + i * .0015, 0, 1, .12 * Math.sin(i * 2.1), -a + Math.PI / 2 * 0);
      k.plaque('lisse', o.fane, coeur(.118).map(([x, y]) => [x * 1.08, y * 1.06 - .002]), .004, 0, 0, 0, {});
      k.plaque('lisse', i === 2 ? mele3(o.feuille, o.fane, .45) : o.feuille, coeur(.104), .004, 0, .004, .003, {});
      k.tube('lisse', '#b8d070', [[0, .006, .006], [0, .06, .006], [0, .09, .006]], .003, 6, 4);
      k.tire();
    }
    k.boule('lisse', '#6a7a30', .012, 0, 0, .012, { n: 10 });
    // verre bombé et ses reflets
    k.dome('verre', o.verre, R, 0, 0, .004, { sy: .16, rx: Math.PI / 2, n: 40 });
    const bombe = (x, y) => .004 + R * .16 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * R))) + .004;
    const trait = (x0, y0, x1, y1, r) => k.tube('lumineux', '#e4f0ff', Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; return [x, y, bombe(x, y)]; }), r, 16, 6);
    trait(-R * .66, R * .08, -R * .2, R * .62, .01); trait(-R * .58, -R * .18, -R * .42, R * .02, .007);
    k.plaque('lumineux', '#ffffff', etoile(.03, .006, 4), .004, R * .45, -R * .42, bombe(R * .45, -R * .42));
    // bélière, gemme, anneau
    k.tore(M, mc, .03, .009, 0, R + .06, 0, { ry: Math.PI / 2, n: 18 });
    if (o.gemme) { k.tore(M, cl, .022, .006, 0, R + .045, .026, { n: 16 }); k.boule('gemme', o.gemme, .019, 0, R + .045, .032, { n: 6, sz: .6 }); }
    chainette(k, M, mc, cl, 0, R + .1, 3, .02);
  }
  const m = monter(k); for (const c of m.children) if (c.name === 'verre') c.material = matVerre(o.type === 'trefle' ? .1 : .2);
  g.add(m); return g;
}
const mele3 = (a, b, t) => new THREE.Color(a).lerp(new THREE.Color(b), t);
