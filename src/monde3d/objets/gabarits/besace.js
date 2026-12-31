/* BESACE : sacoche de cuir souple, ventre bombé, rabat à bord arrondi cousu, sangle et boucle de laiton, bandoulière.
   besace({ cuir, rabat, sangle, fil, boucle, boucleNom, sangles, largeur, hauteur, epaisseur, pieces, piece, medaillon: { gemme }, clous, bandouliere })
   boucleNom : matière des boucles, anneaux et rivets ('or', 'argent'…) ; sangles : positions x des languettes à boucle (une au milieu par défaut).
   Richesse (sacoche du marchand) : pieces = nombre de pièces qui dépassent sous le rabat, medaillon serti au milieu du rabat, clous le long du bord.
   Repère : posée sur y = 0 (fond), rabat vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, inter, pave, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

export function besace(P = {}) {
  const o = { cuir: '#7e4626', rabat: '#a8663a', sangle: '#5c3119', fil: '#ecd3a0', boucle: '#d8a640', boucleNom: 'or', sangles: [0], largeur: .34, hauteur: .27, epaisseur: .11, pieces: 0, piece: '#e0ae48', medaillon: null, clous: 0, ...P };
  const B0 = o.boucleNom;
  const L = o.largeur, H = o.hauteur, E = o.epaisseur, C = [rgb(o.cuir), rgb(o.rabat), rgb(o.fil)];
  const bas = x => -H * .32 + H * .42 * (x / L) ** 2;                       // bord du rabat, plus bas au milieu
  const corps = (x0, y, z) => { const x = x0 / (1 + .09 * (-y / H)), v = (1 - (x / L) ** 2) * (1 - (y / H) ** 2); return pave(x, y, z, L, H, E, .1) - .035 * Math.max(0, v) - .006 * (bruit3(x * 9, y * 9, z * 9) - .5); };
  const rabat = (x, y, z) => { const c = Math.abs(corps(x, y - .004, z) - .019) - .008; return inter(inter(c, bas(x) - y, .012), -.02 - z, .01); };
  const f = (x, y, z) => uni(corps(x, y - H, z), rabat(x, y - H, z), .004);
  const teinte = (x, y, z, nx, ny) => {
    const Y = y - H, surRabat = z > -.015 && Y > bas(x) - .002 && rabat(x, Y, z) < .004;
    let c = mele(surRabat ? C[1] : C[0], fois(surRabat ? C[1] : C[0], 1.22), .3 + .5 * bruit3(x * 6, y * 6, z * 6));
    c = mele(c, fois(c, 1.18), .35 * Math.max(0, ny));
    if (surRabat && nz(z) && Math.abs(Y - bas(x) - .028) < .006 && ((x * 34 % 1) + 1) % 1 < .55) c = C[2];   // couture du rabat
    if (!surRabat && Math.abs(Math.abs(x) - L + .03) < .005 && ((y * 34 % 1) + 1) % 1 < .55 && z > 0) c = C[2]; // coutures des flancs
    return c;
  };
  const nz = z => z > .05;
  const g = new THREE.Group(); g.add(piece('cuir', sculpte(f, [-L - .05, -.02, -E - .06, L + .05, 2 * H + .05, E + .08], .009, { couleur: teinte, ombre: .6 })));
  const k = new Kit(41); k.varie = .03;
  for (const xs of o.sangles) { // languette et boucle (au milieu du rabat, ou aux positions demandées)
    const [q, n] = surface(f, [xs, H + bas(xs) + .02, .5], [0, 0, -1]), v = vers(n); k.pousse(q[0] + n[0] * .006, q[1], q[2] + n[2] * .006, v.ry, 1, v.rx);
    k.boite('cuir', o.sangle, .07, .15, .014, 0, -.11, 0); k.boite('cuir', o.sangle, .07, .1, .014, 0, .04, -.004, 0, -.08);
    k.plaque(B0, o.boucle, [[-.06, -.045], [.06, -.045], [.06, .045], [-.06, .045]], .016, 0, -.03, .014, { trous: [[[-.04, -.028], [.04, -.028], [.04, .028], [-.04, .028]]], bord: .004 });
    k.boite(B0, o.boucle, .01, .06, .01, 0, -.06, .02); k.tire();
  }
  const anneau = s => { const [q] = surface(f, [s * (L + .3), 2 * H - .03, 0], [-s, 0, 0]); k.tore(B0, o.boucle, .035, .009, q[0] + s * .02, q[1], q[2], { ry: Math.PI / 2, n: 16 }); return [q[0] + s * .03, q[1] + .03, q[2]]; };
  const A = anneau(-1), B = anneau(1);
  for (const s of [-1, 1]) { const x = s * (L - .05), [q, n] = surface(f, [x, H + bas(x) + .035, .5], [0, 0, -1]); k.boule(B0, o.boucle, .016, q[0] + n[0] * .006, q[1] + n[1] * .006, q[2] + n[2] * .006, { n: 10, sz: .6 }); }   // rivets du rabat
  if (o.bandouliere !== false) k.tube('cuir', o.sangle, [A, [-L * .9, 2 * H + .3, -.03], [-L * .3, 2 * H + .52, -.06], [L * .3, 2 * H + .52, -.06], [L * .9, 2 * H + .3, -.03], B], .024, 64, 10);   // bandoulière
  // richesse : clous le long du rabat, médaillon serti, pièces qui dépassent sous le rabat (posées après le reste : la petite besace ne change pas)
  for (let i = 0; i < o.clous; i++) { const x = (i / (o.clous - 1) - .5) * 2 * (L - .09); if (o.sangles.some(xs => Math.abs(x - xs) < .05)) continue; const [q, n] = surface(f, [x, H + bas(x) + .03, .5], [0, 0, -1]); k.boule(B0, o.boucle, .011, q[0] + n[0] * .005, q[1] + n[1] * .005, q[2] + n[2] * .005, { n: 8, sz: .6 }); }
  if (o.medaillon) { const M = o.medaillon, [q, n] = surface(f, [0, H + bas(0) + .085, .5], [0, 0, -1]), v = vers(n); k.pousse(q[0] + n[0] * .008, q[1], q[2] + n[2] * .008, v.ry, 1, v.rx);
    k.plaque(B0, o.boucle, Array.from({ length: 28 }, (_, i) => { const t = i / 28 * Math.PI * 2; return [Math.sin(t) * .062, Math.cos(t) * .05]; }), .012, 0, 0, 0, { bord: .004 });
    k.tore(B0, M.clair || o.boucle, .034, .008, 0, 0, .01, { n: 20 }); k.boule('gemme', M.gemme, .032, 0, 0, .012, { n: 7, sz: .6 }); k.tire(); }
  if (o.pieces) { const cw = (x, y, z) => corps(x, y - H, z);
    for (let i = 0; i < o.pieces; i++) { const x = (i / Math.max(1, o.pieces - 1) - .5) * L * 1.1 + .02 * Math.sin(i * 7), y = H + bas(x) - .012 + .012 * Math.sin(i * 3.1), [q, n] = surface(cw, [x, y, .5], [0, 0, -1]), v = vers(n);
      k.pousse(q[0] + n[0] * .011, q[1], q[2] + n[2] * .011, v.ry, 1, v.rx, .4 * Math.sin(i * 2.3)); k.cyl('or', o.piece, .04, .04, .01, 24, 0, -.005, 0, { rx: Math.PI / 2 }); k.tore('or', o.piece, .034, .004, 0, 0, .006, { n: 24 }); k.tire(); } }
  g.add(monter(k)); return g;
}
