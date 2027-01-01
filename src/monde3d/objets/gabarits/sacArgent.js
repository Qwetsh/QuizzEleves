/* SAC D'ARGENT : bourse de toile ronde et tassée, plis qui montent vers le col, col serré par une cordelette nouée (deux bouts qui pendent),
   collerette froncée au-dessus du nœud ; ouverte, elle déborde de pièces qui roulent jusqu'au sol.
   sacArgent({ toile, toileNom, corde, cordeNom, embout, hauteur, largeur, col, evase, plis, fronce, ouvert, tas, butte, cascade, pieces, sol, piece, clair, cordons, ecusson })
   toileNom : matière de la toile ('drap' toile de jute, 'veloursFin'…) ; ouvert : la collerette s'ouvre sur un tas de `tas` pièces ;
   fronce : profondeur des fronces de la collerette ; butte : hauteur du tas (rapport au rayon) ; cascade : pièces qui dévalent la panse ; pointent : pièces dressées qui dépassent de la collerette fermée ;
   cordons : longueur des bouts de cordelette (1 = jusqu'au bas de la panse) ; pieces : pièces qui ont roulé au sol ; sol : leurs poses [[x, z, rx, ry, rz], …] (sinon au hasard devant le sac) ;
   embout : couleur des embouts de métal au bout des cordons (null : simples nœuds) ; ecusson : { metal, metalNom, gemme } plaque sertie sur la panse.
   Exporte aussi poserPiece(k, x, y, z, { r, rx, ry, rz, or, clair }) : une pièce d'or (tranche, listel, bosse), centrée en (x, y, z), axe y local.
   Repère : posé sur y = 0, panse vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, inter, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

/* Une pièce d'or : disque, listel des deux côtés, bosse au milieu ; centrée sur (x, y, z), axe y local tourné par rx, ry, rz */
export function poserPiece(k, x, y, z, { r = .04, rx = 0, ry = 0, rz = 0, or = '#e0ae48', clair = '#f6dc8a' } = {}) {
  const h = r * .24; k.pousse(x, y, z, ry, 1, rx, rz);
  k.cyl('or', or, r, r, h, 26, 0, -h / 2, 0);
  for (const s of [-1, 1]) k.tore('or', clair, r * .86, r * .08, 0, s * h / 2, 0, { rx: Math.PI / 2, n: 26 });
  k.cyl('or', clair, r * .42, r * .42, h * 1.3, 16, 0, -h * .65, 0);
  return k.tire();
}

export function sacArgent(P = {}) {
  const o = { toile: '#6e4e2a', toileNom: 'drap', corde: '#4a2e16', cordeNom: 'cuir', embout: null, embouNom: 'argent', hauteur: .46, largeur: .25, col: .05, evase: .11, plis: 9, fronce: .17,
    ouvert: false, tas: 0, butte: .55, cascade: 0, cordons: 1, pieces: 0, sol: null, piece: '#e0ae48', clair: '#f6dc8a', ecusson: null, ...P };
  const H = o.hauteur, W = o.largeur, yn = H * .73;   // yn : hauteur du col (là où serre la cordelette)
  // profil (y, rayon) de bas en haut, échantillonné finement : rayon(y) et sa pente
  const C = [[0, W * .78], [H * .05, W * .94], [H * .2, W], [H * .36, W * .93], [H * .52, W * .66], [H * .65, o.col * 1.7], [yn, o.col], [H * .78, o.col * 1.15], [H * .88, o.evase * .78], [H * .97, o.evase], [H * 1.02, o.evase * 1.04]];
  const spl = new THREE.SplineCurve(C.map(([y, r]) => new THREE.Vector2(y, r))), T = spl.getSpacedPoints(400);
  const rayon = y => { if (y <= T[0].x) return [T[0].y, 0]; for (let i = 1; i < T.length; i++) if (T[i].x >= y) { const a = T[i - 1], b = T[i], t = (y - a.x) / (b.x - a.x || 1); return [a.y + (b.y - a.y) * t, (b.y - a.y) / (b.x - a.x || 1e-6)]; } return [T.at(-1).y, 0]; };
  const ampli = y => .075 * pas01(H * .4, H * .68, y) * (1 - pas01(H * .7, H * .74, y)) + o.fronce * pas01(H * .76, H * .9, y);   // plis vers le col, collerette froncée
  const pli = (a, y) => Math.sin(o.plis * a + 1.4 * Math.sin(2 * a + 3) + y * 4);
  const ycav = o.ouvert ? H * .8 : H * .9, ep = .016;
  const f = (x, y, z) => {
    const r = Math.hypot(x, z), a = Math.atan2(z, x), [R, dR] = rayon(Math.min(y, H * 1.02)), Rr = R * (1 + ampli(y) * pli(a, y));
    let d = (r - Rr) / Math.sqrt(1 + dR * dR) * .72;
    d = moins(d, Math.max(-(d + ep), ycav - y), .006);                         // creux de la collerette
    const haut = H + .012 * Math.sin(o.plis * a * 1.5 + 1) - (o.ouvert ? 0 : .006);
    d = inter(d, y - haut, .008);                                               // bord froncé
    d = inter(d, -y, .03);                                                      // fond posé à plat
    return d + .004 * (bruit3(x * 14, y * 14, z * 14) - .5);
  };
  const T0 = rgb(o.toile), Tc = fois(T0, 1.3), Ts = fois(T0, .55);
  const teinte = (x, y, z, nx, ny) => {
    const a = Math.atan2(z, x), p = pli(a, y) * ampli(y) / o.fronce, r = Math.hypot(x, z), [R] = rayon(Math.min(y, H)), dedans = y > ycav - .01 && r < R * (1 + ampli(y) * pli(a, y)) - ep * .6;
    let c = mele(T0, Tc, .35 + .4 * bruit3(x * 7, y * 7, z * 7) + .25 * p); c = mele(c, fois(c, 1.15), .3 * Math.max(0, ny));
    return dedans ? mele(Ts, fois(T0, .8), .3 + .4 * bruit3(x * 20, y * 20, z * 20)) : c;
  };
  const g = new THREE.Group(); g.add(piece(o.toileNom, sculpte(f, [-W - .04, -.01, -W - .04, W + .04, H + .04, W + .04], .0062, { couleur: teinte, ombre: .6 })));
  const k = new Kit(71); k.varie = .035;
  // cordelette : deux tours au col, un nœud devant, deux bouts qui pendent sur la panse
  const rc = o.col * 1.08 + .012, cn = o.cordeNom;
  k.tore(cn, o.corde, rc, .0125, 0, yn + .006, 0, { rx: Math.PI / 2 + .06, n: 40 }); k.tore(cn, o.corde, rc * 1.02, .0125, 0, yn - .016, 0, { rx: Math.PI / 2 - .05, n: 40 });
  const kn = [.016, yn - .004, rc + .012]; k.boule(cn, o.corde, .024, ...kn, { n: 14, sx: 1.2, sz: .9 });
  const L = o.cordons, bouts = [[[kn[0] - .01, kn[1] - .01, kn[2] + .004], [-.03, yn - .06 * L, rc + .03], [-.05, yn - .12 * L, W * .62], [-.055, yn - .19 * L, W * .86]], [[kn[0] + .01, kn[1] - .01, kn[2] + .004], [.05, yn - .05 * L, rc + .035], [.085, yn - .1 * L, W * .66], [.1, yn - .155 * L, W * .84]]];
  for (const b of bouts) {
    const pb = b.map(([x, y, z]) => { const [q, n] = surface(f, [x, y, z + .3], [0, 0, -1]); return [q[0] + n[0] * .012, Math.min(y, q[1]), q[2] + n[2] * .012]; }); pb[0] = b[0];
    k.tube(cn, o.corde, pb, .011, 30, 8); const e = pb.at(-1);
    if (o.embout) k.cyl(o.embouNom, o.embout, .011, .015, .045, 14, e[0], e[1] - .042, e[2], {}); else k.boule(cn, o.corde, .018, e[0], e[1] - .004, e[2], { n: 12 });
  }
  // écusson serti sur la panse
  if (o.ecusson) { const E = o.ecusson, [q, n] = surface(f, [0, H * (E.y ?? .27), .5], [0, 0, -1]), v = vers(n); k.pousse(q[0] + n[0] * .004, q[1], q[2] + n[2] * .004, v.ry, 1, v.rx);
    k.cyl('lisse', E.metal, .06, .064, .012, 32, 0, -.006, 0, { rx: Math.PI / 2 }); k.tore(E.metalNom || 'argent', E.clair || E.metal, .056, .007, 0, 0, .008, { n: 32 });
    for (let i = 0; i < 8; i++) { const t = i / 8 * Math.PI * 2; k.boule(E.metalNom || 'argent', E.clair || E.metal, .007, Math.cos(t) * .042, Math.sin(t) * .042, .008, { n: 8 }); }
    k.boule('gemme', E.gemme, .028, 0, 0, .01, { n: 7, sz: .6 }); k.tire(); }
  // tas de pièces dans la collerette ouverte : une butte d'or, des pièces posées dessus en vrac
  const rnd = k.r;
  if (o.ouvert && o.tas) {
    const Rh = rayon(H)[0], Rt = Rh * (1 - o.fronce) * .96, yb = H - .035;
    k.dome('or', o.piece, Rt, 0, yb, 0, { sy: o.butte, n: 28 });
    for (let i = 0; i < o.tas; i++) { const a = rnd(0, Math.PI * 2), q = Math.sqrt(rnd()) * Rt * .95, h = Rt * o.butte * Math.sqrt(Math.max(0, 1 - (q / Rt) ** 2));
      poserPiece(k, Math.cos(a) * q, yb + h + .004, Math.sin(a) * q, { r: .036, rx: rnd(-.7, .7) + (q / Rt) * Math.cos(a) * .3, rz: rnd(-.7, .7) - (q / Rt) * Math.cos(a) * .5, ry: rnd(0, 3), or: rnd() > .4 ? o.piece : o.clair, clair: o.clair }); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2 + rnd(-.2, .2), q = Rh * .92;   // pièces qui basculent par-dessus le bord
      poserPiece(k, Math.cos(a) * q, H + .008, Math.sin(a) * q, { r: .036, ry: Math.PI / 2 - a, rx: rnd(.7, 1.1), rz: rnd(-.2, .2), or: rnd() > .4 ? o.piece : o.clair, clair: o.clair }); }
  }
  // pièces qui pointent hors de la collerette (bourse fermée)
  for (let i = 0; i < (o.pointent || 0); i++) { const a = i * 2.2 + .6; poserPiece(k, Math.cos(a) * o.evase * .25, H * .96, Math.sin(a) * o.evase * .2, { r: .036, rx: Math.PI / 2 - .25 + i * .15, ry: -.3 + i * .9, rz: (i ? -.35 : .3), or: o.piece, clair: o.clair }); }
  // cascade : des pièces qui dévalent la panse, du bord de la collerette jusqu'au sol (côté droit)
  for (let i = 0; i < o.cascade; i++) { const t = (i + .5) / o.cascade, a = .55 + .25 * Math.sin(i * 2.7), y = H * (.95 - .9 * t), [q, n] = surface(f, [Math.sin(a) * .6, y, Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]), v = vers(n);
    k.pousse(q[0] + n[0] * .01, q[1], q[2] + n[2] * .01, v.ry, 1, v.rx); poserPiece(k, 0, 0, 0, { r: .036, rx: Math.PI / 2 + rnd(-.5, .5), rz: rnd(-.8, .8), or: rnd() > .4 ? o.piece : o.clair, clair: o.clair }); k.tire(); }
  // pièces au sol
  const poses = o.sol || Array.from({ length: o.pieces }, (_, i) => { const a = .5 + i * 1.1 + rnd(-.3, .3), q = W * rnd(1.05, 1.35); return [Math.sin(a) * q * .9, Math.cos(a) * q, rnd(-.12, .12), rnd(0, 3), rnd(-.12, .12)]; });
  for (const [x, z, rx, ry, rz, y] of poses) poserPiece(k, x, y ?? .01, z, { r: .038, rx, ry, rz, or: o.piece, clair: o.clair });
  g.add(monter(k)); return g;
}
