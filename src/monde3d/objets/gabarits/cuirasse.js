/* CUIRASSE : plastron bombé à arête centrale, encolure et emmanchures roulées, lames de taille, épaulières à deux plaques,
   liserés dorés, rivets et blason émaillé sur la poitrine.
   cuirasse({ acier, sombre, liseré, email, embleme, sangles, coutures,
              matiere: 'acier' | 'or' | 'cuir' | 'bronze' | 'orTerni' (plastron, lames, épaulières), metal: matière des liserés et rivets, clair: emblème en relief,
              lames: 0…3, epaulieres: 'plaques' | 'grandes' | null, ecu: true | 'rond' | false, forme: 'musclee' | null,
              embleme: 'tour' | 'etoile' | 'soleil' | 'couronne' | 'epees' | 'piece' | 'gemme' | null,
              gemmes, pointes, fentes, laurier, gorgerin, bourse: { cuir, lien, piece }, manches: { couleur, couleur2 },
              jupe: { type: 'etoffe' | 'tabard' | 'pteruges', couleur, couleur2, bord, longueur, dechiree, embleme }, cape: { couleur, doublure } })
   Toutes les options ajoutées sont éteintes par défaut : le Plastron du gardien (pilote) reste identique.
   Repère : bas de la cuirasse vers y = 0, épaules vers y = 1, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile, galet } from '../../plateau/pieces/formes.js';
import { sculpte, surface, vers, uni, moins, inter, oeuf, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { manche } from './torse.js';

/* écu (blason) pointu : l = demi-largeur, h = hauteur */
const ecu = (l, h, n = 10) => { const p = [[-l, h * .5], [l, h * .5]]; for (let i = 1; i <= n; i++) { const t = i / n; p.push([l * Math.cos(t * Math.PI / 2) ** .8, h * .5 - h * (.35 + .65 * Math.sin(t * Math.PI / 2))]); } for (let i = n - 1; i >= 1; i--) { const t = i / n; p.push([-l * Math.cos(t * Math.PI / 2) ** .8, h * .5 - h * (.35 + .65 * Math.sin(t * Math.PI / 2))]); } return p; };
const rond = (r, n = 40) => Array.from({ length: n }, (_, i) => [Math.cos(i / n * Math.PI * 2) * r, Math.sin(i / n * Math.PI * 2) * r]);
/* lame d'épée (vue de face) : l = longueur, w = demi-largeur */
const lameEpee = (l, w) => [[-w, 0], [w, 0], [w, l * .86], [0, l], [-w, l * .86]];
/* couronne (vue de face) : trois fleurons sur un bandeau */
const couronneP = (l, h) => [[-l, 0], [l, 0], [l, h * .62], [l * .82, h * .62], [l * .66, h], [l * .42, h * .58], [l * .16, h * .58], [0, h * 1.12], [-l * .16, h * .58], [-l * .42, h * .58], [-l * .66, h], [-l * .82, h * .62], [-l, h * .62]];

export function cuirasse(P = {}) {
  const o = { acier: '#b9c1ca', sombre: '#6d7682', liseré: '#d9a845', email: '#24509e', embleme: 'tour', sangles: '#5a3320',
    matiere: 'acier', metal: 'or', clair: '#f2d27a', coutures: null, lames: 2, epaulieres: 'plaques', ecu: true, forme: null, gemmes: null, pointes: null, fentes: null, laurier: null, gorgerin: false, bourse: null, manches: null, jupe: null, cape: null, ...P };
  const A = [rgb(o.acier), rgb(o.sombre)], mt = o.matiere, mo = o.metal, musclee = o.forme === 'musclee';
  const tronc = (x, y, z) => {
    let d = uni(oeuf(x, y - .64, z - .01, .41, .44, .27), oeuf(x, y - .26, z, .33, .34, .225), .16);          // poitrine sur la taille
    d -= .016 * Math.exp(-((x / .045) ** 2)) * pas01(-.05, .12, z);                                          // arête centrale
    if (musclee && z > 0) { // pectoraux et abdominaux en relief
      for (const s of [1, -1]) d -= .06 * Math.exp(-(((x - s * .155) / .13) ** 2 + ((y - .7) / .11) ** 2)) * pas01(.56, .64, y + .05 * Math.abs(x - s * .16) / .13);
      for (const yy of [.24, .35, .46]) for (const s of [1, -1]) d -= .03 * Math.exp(-(((x - s * .072) / .05) ** 2 + ((y - yy) / .04) ** 2));
      d += .014 * Math.exp(-((x / .022) ** 2)) * pas01(.15, .3, y);
    }
    d = moins(d, os2(x, y, z, [0, .86, .03], [0, 1.4, .03], .15, .24), .05);                                 // encolure
    for (const s of [1, -1]) d = moins(d, os2(x, y, z, [s * .62, .74, -.01], [s * .36, .76, -.01], .2, .14), .05);  // emmanchures
    return Math.max(d, .07 - y);
  };
  const CO = o.coutures && rgb(o.coutures), point = v => ((v * 38 % 1) + 1) % 1 < .55;
  const teinte = (x, y, z, nx, ny) => { let c = mele(A[0], A[1], .12 + .22 * bruit3(x * 4, y * 4, z * 4)); c = mele(c, fois(A[0], 1.2), .35 * Math.max(0, ny));
    if (CO && z > 0 && y > .1 && ((Math.abs(Math.abs(x) - .2) < .007 && point(y)) || (Math.abs(y - .48 - .1 * x * x) < .007 && point(x)))) return CO; return c; };
  const g = new THREE.Group();
  g.add(piece(mt, sculpte(tronc, [-.47, .05, -.32, .47, 1.12, .34], .011, { couleur: teinte, ombre: .6 })));
  // lames de taille, un peu évasées, chacune déborde sur la suivante
  const LAMES = [[.035, .345, .235], [-.06, .36, .25], [-.155, .375, .265]].slice(0, o.lames);
  const lame = (yc, a, b) => (x, y, z) => { const t = (yc + .055 - y) / .11, ra = a + .025 * t, rb = b + .02 * t; return inter((Math.hypot(x / ra, z / rb) - 1) * Math.min(ra, rb), Math.abs(y - yc) - .055, .015); };
  for (const [yc, a, b] of LAMES) g.add(piece(mt, sculpte(lame(yc, a, b), [-.42, yc - .07, -.3, .42, yc + .07, .3], .011, { couleur: teinte, ombre: .4 })));
  const k = new Kit(21); k.varie = .04;
  const bord = (y0, r0, pts = 56, ferme = true, de = 'dehors') => { const p = []; for (let i = 0; i < pts; i++) { const a = i / pts * Math.PI * 2, [q, n] = de === 'dehors' ? surface(tronc, [Math.sin(a) * .7, y0, Math.cos(a) * .7], [-Math.sin(a), 0, -Math.cos(a)]) : surface(tronc, [Math.sin(a) * y0, 1.3, .03 + Math.cos(a) * y0], [0, -1, 0]); p.push([q[0] + n[0] * .004, q[1] + n[1] * .004, q[2] + n[2] * .004]); } k.tube(mo, o.liseré, p, r0, pts * 2, 8, ferme); };
  bord(.085, .016);                                   // liseré du bas
  const yc = .18;
  { // ceinture de cuir qui épouse la taille, boucle dorée devant
    const ceint = (x, y, z) => inter(Math.abs(tronc(x, y, z) - .012) - .011, Math.abs(y - yc) - .034, .008), C = rgb(o.sangles);
    g.add(piece('cuir', sculpte(ceint, [-.42, yc - .05, -.3, .42, yc + .05, .32], .008, { couleur: (x, y, z, nx, ny) => mele(C, fois(C, 1.35), .25 + .35 * bruit3(x * 8, y * 8, z * 8)), ombre: .4 })));
    const [q, n] = surface(tronc, [0, yc, .6], [0, 0, -1]), v = vers(n); k.pousse(q[0] + n[0] * .026, q[1], q[2] + n[2] * .026, v.ry, 1, v.rx);
    k.plaque(mo, o.liseré, [[-.055, -.045], [.055, -.045], [.055, .045], [-.055, .045]], .014, 0, 0, 0, { trous: [[[-.034, -.026], [.034, -.026], [.034, .026], [-.034, .026]]], bord: .004 }); k.boite(mo, o.liseré, .012, .07, .01, 0, -.035, .008); k.tire();
  }
  bord(.2, .02, 48, true, 'dedans');                  // encolure roulée : on descend le long du trou jusqu'au métal
  for (const [yc, a, b] of LAMES) { const p = []; for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2, ra = a + .025 * ((yc + .055 - (yc - .05)) / .11), rb = b + .02 * ((yc + .055 - (yc - .05)) / .11); p.push([Math.sin(t) * ra, yc - .048, Math.cos(t) * rb]); } k.tube(mo, o.liseré, p, .012, 128, 6, true); for (let i = 0; i < 9; i++) { const t = (i - 4) * .3; k.boule(mo, o.liseré, .014, Math.sin(t) * (a + .012), yc + .01, Math.cos(t) * (b + .012), { n: 8 }); } }
  const grandes = o.epaulieres === 'grandes', E = grandes ? 1.18 : 1;
  if (o.epaulieres) for (const s of [1, -1]) { // épaulières : deux plaques bombées penchées vers l'extérieur, rivets dorés (trois plaques et plus larges si « grandes »)
    k.pousse(s * .4 * (grandes ? 1.04 : 1), .9, -.01, 0, E, 0, -s * .62);
    k.dome(mt, o.acier, .2, 0, 0, 0, { sx: 1, sy: .62, sz: 1, n: 32 }); k.tore(mo, o.liseré, .2, .013, 0, .004, 0, { rx: Math.PI / 2, sz: 1, n: 40 });
    k.dome(mt, o.sombre, .19, s * .02, -.1, 0, { sx: 1.02, sy: .55, sz: 1.02, n: 32 });
    for (let i = 0; i < 5; i++) { const t = (i - 2) * .42; k.boule(mo, o.liseré, .014, Math.sin(t) * .175, .045, Math.cos(t) * .175, { n: 8 }); }
    k.tire();
  }
  for (const s of [1, -1]) for (const y of [.36, .58]) { // rivets sur les flancs
    const [q, n] = surface(tronc, [s * .6, y, .22], [-s, 0, -.4]); k.boule(mo, o.liseré, .015, q[0] + n[0] * .004, q[1], q[2] + n[2] * .004, { n: 8 });
  }
  const [qb, nb] = surface(tronc, [0, .6, .6], [0, -.05, -1]), vb = vers(nb), blason = (kk, h = .012) => kk.pousse(qb[0] + nb[0] * h, qb[1], qb[2] + nb[2] * h, vb.ry, 1, vb.rx);
  { // blason émaillé
    blason(k);
    if (o.ecu === true) { k.plaque(mo, o.liseré, ecu(.155, .3), .026, 0, 0, 0, { bord: .006 }); k.plaque('email', o.email, ecu(.128, .254), .02, 0, .005, .016, { bord: .004 }); }
    if (o.embleme === 'tour') { k.boite(mo, o.clair, .07, .1, .02, 0, -.045, .03); for (const x of [-.026, 0, .026]) k.boite(mo, o.clair, .018, .022, .02, x, .055, .03); k.boite('acier', '#1b2440', .022, .035, .01, 0, -.045, .041); }
    if (o.embleme === 'etoile') k.plaque(mo, o.clair, etoile(.06, .025, 5), .012, 0, 0, .03);
    k.tire();
  }
  /* ---------- options ajoutées (second kit : le tirage des couleurs du premier ne bouge pas) ---------- */
  const k2 = new Kit(22); k2.varie = .035;
  const gem = i => Array.isArray(o.gemmes) ? o.gemmes[i % o.gemmes.length] : o.gemmes;
  { // emblèmes supplémentaires, posés sur le blason
    blason(k2); const z0 = o.ecu ? .03 : .008;
    if (o.ecu === 'rond') { k2.plaque(mo, o.liseré, rond(.15), .026, 0, 0, 0, { bord: .006 }); k2.plaque('email', o.email, rond(.124), .02, 0, 0, .016, { bord: .004 }); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; k2.boule(mo, o.clair, .011, Math.cos(a) * .162, Math.sin(a) * .162, .016, { n: 8 }); } }
    if (o.embleme === 'soleil') { k2.plaque(mo, o.clair, etoile(.11, .062, 12), .014, 0, 0, z0, { bord: .004 }); k2.dome(mo, o.clair, .055, 0, 0, z0 + .006, { rx: Math.PI / 2, sy: .45, n: 24 }); }
    if (o.embleme === 'couronne') { k2.plaque(mo, o.clair, couronneP(.085, .1), .016, 0, -.055, z0, { bord: .004 }); k2.boite(mo, o.clair, .19, .026, .02, 0, -.07, z0 + .004); for (const [x, yy, c] of [[0, -.058, 0], [-.05, -.058, 1], [.05, -.058, 1]]) k2.boule('gemme', gem(c) || '#c4162c', .014, x, yy, z0 + .016, { n: 6, sz: .6 }); for (const x of [-.056, 0, .056]) k2.boule(mo, o.clair, .013, x, x ? .048 : .062, z0 + .006, { n: 8 }); }
    if (o.embleme === 'epees') for (const s of [1, -1]) { k2.pousse(0, -.01, z0 + .006 + (s > 0 ? 0 : .012), 0, 1, 0, s * .62); k2.plaque('acier', '#dfe6ee', lameEpee(.24, .014), .008, 0, -.11, 0, { bord: .002 }); k2.boite(mo, o.clair, .09, .016, .016, 0, -.12, 0); k2.boite('cuir', '#3a1d10', .018, .05, .018, 0, -.17, 0); k2.boule(mo, o.clair, .016, 0, -.18, 0, { n: 10 }); k2.tire(); }
    if (o.embleme === 'piece') { k2.cyl(mo, o.clair, .075, .075, .016, 32, 0, 0, z0, { rx: Math.PI / 2 }); k2.tore(mo, o.liseré, .066, .008, 0, 0, z0 + .01, { n: 32 }); k2.plaque(mo, o.liseré, etoile(.04, .016, 5), .008, 0, 0, z0 + .012); }
    if (o.embleme === 'gemme') { k2.plaque(mo, o.liseré, etoile(.12, .05, 6), .02, 0, 0, z0, { bord: .005 }); k2.boule('gemme', gem(0), .07, 0, 0, z0 + .02, { n: 6, sy: 1.3, sz: .55 }); }
    if (o.laurier) { // couronne de laurier autour du blason : deux branches de feuilles dorées
      if (o.gemmes) { k2.tore(mo, o.clair, .05, .012, 0, 0, .012, { n: 24 }); k2.boule('gemme', gem(0), .05, 0, 0, .016, { n: 6, sz: .55 }); }
      for (const s of [1, -1]) for (let i = 0; i < 8; i++) { const a = -.6 + i * .34, r = .2; k2.pousse(s * Math.sin(a + 1.3) * r, -Math.cos(a + 1.3) * r * 1.05, .012, 0, 1, 0, s * (a + 1.3)); for (const e of [1, -1]) { k2.pousse(e * .026, 0, 0, 0, 1, 0, -e * .75); galet(k2, mo, i % 2 ? o.laurier : o.clair, d => { const q = d.y * .5 + .5; d.set(d.x * .036 * Math.sin(Math.PI * Math.min(1, q * .9 + .08)) * 1.3, d.y * .07, d.z * .012 - .02 * d.x * d.x); }, 0, .06, 0, 2); k2.tire(); } k2.tire(); }
      k2.boule(mo, o.laurier, .028, 0, -.235, .012, { n: 10 });
    }
    k2.tire();
  }
  if (o.gemmes && o.epaulieres) for (const s of [1, -1]) { k2.pousse(s * .4 * (grandes ? 1.04 : 1), .9, -.01, 0, E, 0, -s * .62); k2.tore(mo, o.clair, .045, .012, 0, .118, 0, { rx: Math.PI / 2, n: 20 }); k2.boule('gemme', gem(1), .042, 0, .12, 0, { n: 6, sy: .6 }); k2.tire(); }
  if (o.gemmes) { const [q, n] = surface(tronc, [0, yc, .6], [0, 0, -1]), v = vers(n); k2.pousse(q[0] + n[0] * .045, q[1], q[2] + n[2] * .045, v.ry, 1, v.rx); k2.boule('gemme', gem(2), .022, 0, 0, 0, { n: 6, sz: .6 }); k2.tire(); }
  if (grandes) for (const s of [1, -1]) { // troisième plaque, plus bas sur le bras
    k2.pousse(s * .46, .8, -.01, 0, E, 0, -s * .78); k2.dome(mt, o.sombre, .18, 0, -.1, 0, { sx: 1.04, sy: .5, sz: 1.04, n: 32 }); k2.tore(mo, o.liseré, .186, .011, 0, -.1, 0, { rx: Math.PI / 2, n: 40 }); k2.tire();
  }
  if (o.pointes && o.epaulieres) for (const s of [1, -1]) { // épaulières hérissées
    k2.pousse(s * .4, .9, -.01, 0, 1, 0, -s * .62);
    for (const [a, r, h, inc] of [[0, .1, .2, .25], [1.3, .1, .15, .5], [-1.3, .1, .15, .5], [2.6, .12, .12, .7], [-2.6, .12, .12, .7]]) { k2.pousse(Math.sin(a) * r, .1, Math.cos(a) * r, a, 1, inc); k2.cone(mt, o.pointes, .035, h, 10); k2.tire(); }
    k2.tire();
  }
  if (o.pointes) for (const y of [.42, .56, .7]) { const [q, n] = surface(tronc, [0, y, .6], [0, 0, -1]), v = vers(n); k2.pousse(q[0], q[1], q[2], v.ry, 1, v.rx + Math.PI / 2 - .35); k2.cone(mt, o.pointes, .024, .07, 8); k2.tire(); }
  if (o.fentes) { // fêlures de braise qui courent sur le plastron
    const chemin = pts => { const L = pts.map(([x, y]) => { const [q, n] = surface(tronc, [x, y, .6], [0, 0, -1]); return [q, n]; }); k2.tube(mt, o.sombre, L.map(([q, n]) => q.map((v, j) => v + n[j] * .002)), .014, 40, 6); k2.eclat = 1.5; k2.tube('lumineux', o.fentes, L.map(([q, n]) => q.map((v, j) => v + n[j] * .01)), .0075, 40, 5); };
    chemin([[-.3, .9], [-.24, .78], [-.27, .68], [-.18, .58], [-.21, .46], [-.14, .36]]); chemin([[.29, .88], [.22, .8], [.26, .7], [.19, .62]]); chemin([[.2, .45], [.25, .36], [.18, .28]]); chemin([[-.27, .68], [-.35, .6]]);
  }
  if (o.gorgerin) for (let i = 0; i < 2; i++) { // colletin : deux anneaux qui montent autour du cou
    const y = 1.0 + i * .045, r = .2 - i * .018; k2.tour(mt, i ? o.acier : o.sombre, [[r, 0], [r + .03, .004], [r + .028, .04], [r - .005, .045]], 48, 0, y - .06, .02, { sz: 1.08 }); k2.tore(mo, o.liseré, r + .028, .01, 0, y - .02, .02, { rx: Math.PI / 2, n: 48, sz: 1.08 });
  }
  if (o.bourse) { // bourse de cuir pendue à la ceinture, sur le flanc
    const B = o.bourse, C = rgb(B.cuir), [q, n] = surface(tronc, [.17, yc - .02, .6], [-.2, 0, -1]), c0 = q.map((v, j) => v + n[j] * .09);
    const sac = (x, y, z) => { const X = x - c0[0], Y = y - c0[1] + .09, Z = z - c0[2]; let d = oeuf(X, Y, Z, .11, .115, .085); d = uni(d, os2(X, Y, Z, [0, .08, 0], [0, .15, 0], .035, .055), .03); d -= .006 * Math.sin(Math.atan2(X, Z) * 9) * pas01(.02, .09, Y); return Math.max(d, Y - .16); };
    g.add(piece('cuir', sculpte(sac, [c0[0] - .14, c0[1] - .24, c0[2] - .12, c0[0] + .14, c0[1] + .08, c0[2] + .12], .0065, { couleur: (x, y, z, nx, ny) => mele(C, fois(C, 1.35), .3 * Math.max(0, ny) + .3 * bruit3(x * 20, y * 20, z * 20)), ombre: .5 })));
    k2.tore('cuir', B.lien, .036, .01, c0[0], c0[1] - .03, c0[2], { rx: Math.PI / 2, n: 20 });
    k2.tube('cuir', B.lien, [[c0[0] - .02, c0[1] - .03, c0[2] + .03], [c0[0] - .04, c0[1] - .08, c0[2] + .05], [c0[0] - .03, c0[1] - .12, c0[2] + .06]], .008, 10, 5);
    if (B.piece) { const [p2, n2] = surface(sac, [c0[0] + .02, c0[1] - .1, c0[2] + .3], [-.1, 0, -1]), v = vers(n2); k2.pousse(p2[0] + n2[0] * .004, p2[1], p2[2] + n2[2] * .004, v.ry, 1, v.rx); k2.cyl('bronze', B.piece, .038, .038, .01, 24, 0, 0, 0, { rx: Math.PI / 2 }); k2.tore('bronze', B.piece, .03, .005, 0, 0, .006, { n: 20 }); k2.tire(); }
    for (const [dx, dy, a] of [[-.07, -.03, .4], [-.05, -.06, -.3]]) { k2.cyl('or', '#e8b64a', .026, .026, .008, 18, c0[0] + dx, c0[1] + dy - .12, c0[2] + .02, { rx: Math.PI / 2 + a, rz: a }); }
  }
  if (o.manches) { // manches bouffantes d'étoffe qui sortent des emmanchures, crevés d'une autre couleur
    const C1 = rgb(o.manches.couleur), C2 = rgb(o.manches.couleur2 || o.manches.couleur);
    for (const s of [1, -1]) { const M = manche(s, { S: [.38, .78, -.02], a: .5, av: .14, L: .5, r0: .15, r1: .11, plis: 1.6 }); (g.userData.manches ||= []).push(M); g.add(piece('tissu', sculpte(M.f, [s > 0 ? .2 : -.88, .28, -.25, s > 0 ? .88 : -.2, 1.0, .3], .0105, { couleur: (x, y, z, nx, ny) => { const t = M.t(x, y, z), w = [x - M.P[0] - M.D[0] * t * .5, y - M.P[1] - M.D[1] * t * .5, z - M.P[2] - M.D[2] * t * .5], crev = Math.sin(Math.atan2(w[2], w[0] * M.D[1] - w[1] * M.D[0]) * 3 + t * 1.5) > .45 && t > .12 && t < .8; return t > .84 ? fois(C2, .8) : mele(crev ? C2 : C1, fois(crev ? C2 : C1, 1.25), .35 * Math.max(0, ny)); }, ombre: .6 }))); }
  }
  if (o.jupe) { // sous la taille : jupe d'étoffe, pan de tabard ou lambrequins de cuir
    const J = { type: 'etoffe', couleur: '#5b2a8c', couleur2: null, bord: null, longueur: -.5, dechiree: 0, largeur: .2, epaules: false, ...o.jupe }, C1 = rgb(J.couleur), C2 = rgb(J.couleur2 || J.couleur), BD = J.bord && rgb(J.bord), y0 = LAMES.length ? LAMES.at(-1)[0] - .02 : .06;
    if (J.type === 'etoffe') {
      const f = (x, y, z) => { const a = Math.atan2(x, z), r = .3 + .2 * (y0 - y), bas = J.longueur + J.dechiree * (bruit3(Math.cos(a) * 6, Math.sin(a) * 6, 1) - .5) * .5 + J.dechiree * .08 * Math.abs(Math.sin(a * 7)); let d = Math.abs((Math.hypot(x, z * 1.3) - r - .02 * Math.sin(a * 11)) * .9) - .016; return Math.max(d, y - y0 - .02, bas - y); };
      g.add(piece('tissu', sculpte(f, [-.62, J.longueur - .12, -.5, .62, y0 + .05, .5], .0105, { couleur: (x, y, z, nx, ny) => { const a = Math.atan2(x, z); const c = Math.sin(a * 11) > 0 ? C1 : C2; return BD && y < J.longueur + .05 ? BD : mele(c, fois(c, .7), .5 * pas01(y0, J.longueur, y)); }, ombre: .6 })));
    }
    if (J.type === 'tabard') { // pan d'étoffe brodé qui tombe de la ceinture devant
      const zc = (x, y) => .25 + .1 * (yc - y) - .55 * x * x, f = (x, y, z) => { const p = Math.max(Math.abs(x) - J.largeur - .04 * (yc - y), y - yc + .01, J.longueur - y); return Math.max(Math.abs(z - zc(x, y) - .008 * Math.sin(x * 30) * pas01(yc, J.longueur, y)) - .016, p); };
      g.add(piece('tissu', sculpte(f, [-.34, J.longueur - .03, .05, .34, yc + .03, .55], .008, { couleur: (x, y, z, nx, ny) => { const b = Math.min(J.largeur + .04 * (yc - y) - Math.abs(x), y - J.longueur); return BD && b < .03 ? BD : mele(C1, fois(C1, 1.2), .3 * Math.max(0, ny)); }, ombre: .5 })));
      if (J.embleme) { const ym = (yc + J.longueur) / 2 - .02, [q, n] = surface(f, [0, ym, .9], [0, 0, -1]), v = vers(n); k2.pousse(q[0] + n[0] * .004, q[1], q[2] + n[2] * .004, v.ry, 1, v.rx);
        if (J.embleme === 'couronne') { k2.plaque(mo, o.clair, couronneP(.09, .11), .012, 0, -.04, 0, { bord: .003 }); k2.boite(mo, o.clair, .2, .028, .014, 0, -.055, .002); k2.boule('gemme', gem(0) || '#c4162c', .016, 0, -.042, .012, { n: 6, sz: .6 }); }
        if (J.embleme === 'etoile') k2.plaque(mo, o.clair, etoile(.08, .033, 5), .012, 0, 0, 0, { bord: .003 });
        k2.tire(); }
    }
    if (J.type === 'pteruges') for (const [ry, r, h, dec] of [[0, .37, .3, 0], [1, .355, .36, .5]]) for (let i = 0; i < 14; i++) { // lambrequins : deux rangs de lanières de cuir à bout doré
      const a = (i + dec) / 14 * Math.PI * 2; k2.pousse(Math.sin(a) * r, y0 + .01, Math.cos(a) * r * .72, a, 1, .16); k2.boite('cuir', i % 2 ? J.couleur : (J.couleur2 || J.couleur), .088, h, .022, 0, -h, 0); k2.boite(mo, o.liseré, .092, .03, .026, 0, -h - .005, 0); k2.tire();
    }
    if (J.type === 'pteruges' && J.epaules) for (const s of [1, -1]) for (let i = 0; i < 5; i++) { // lanières qui tombent des épaules
      const zz = (i - 2) * .062; k2.pousse(s * (.385 - .012 * Math.abs(i - 2)), .87 - .015 * Math.abs(i - 2), zz - .01, -s * zz * 1.2, 1, 0, s * .42); k2.boite('cuir', i % 2 ? J.couleur : (J.couleur2 || J.couleur), .064, .25, .02, 0, -.25, 0); k2.boite(mo, o.liseré, .068, .026, .024, 0, -.255, 0); k2.tire();
    }
    if (J.type === 'pteruges' && J.epaules) for (const s of [1, -1]) { k2.pousse(s * .36, .88, -.01, 0, 1, 0, -s * .55); k2.dome(mt, o.acier, .15, 0, 0, 0, { sy: .55, n: 28 }); k2.tore(mo, o.liseré, .15, .011, 0, .002, 0, { rx: Math.PI / 2, n: 36 }); k2.tire(); }
  }
  if (o.cape) { // petite cape attachée aux épaules, qui tombe derrière
    const C1 = rgb(o.cape.couleur), C2 = rgb(o.cape.doublure || o.cape.couleur);
    const f = (x, y, z) => { const a = Math.atan2(x, -z), r = .46 + .12 * (.9 - y) + .015 * Math.sin(a * 9) * pas01(.8, .2, y); let d = Math.abs((Math.hypot(x, (z + .06) * 1.25) - r) * .9) - .015; d = Math.max(d, y - .98 + .25 * (x * x), -.32 - y + .04 * Math.sin(a * 9)); return Math.max(d, z - .02 + .12 * pas01(.9, .5, y)); };
    g.add(piece('velours', sculpte(f, [-.7, -.4, -.62, .7, 1.0, .1], .0105, { couleur: (x, y, z, nx, ny, nz) => { const dedans = nx * x + nz * (z + .06) < 0; return dedans ? fois(C2, .8) : mele(C1, fois(C1, 1.3), .3 * Math.max(0, ny)); }, ombre: .6 })));
    for (const s of [1, -1]) { k2.pousse(s * .3, .86, .18, 0, 1, -.3); k2.cyl(mo, o.liseré, .045, .045, .02, 20, 0, 0, 0, { rx: Math.PI / 2 }); if (o.gemmes) k2.boule('gemme', gem(s > 0 ? 0 : 1), .028, 0, 0, .014, { n: 6, sz: .6 }); k2.tire(); }
  }
  g.add(monter(k));
  if (Object.keys(k2.lots).length) g.add(monter(k2));
  return g;
}
