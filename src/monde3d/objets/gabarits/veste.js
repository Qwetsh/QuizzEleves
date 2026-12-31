/* VESTE : veste d'étoffe sur un porteur invisible (torse.js), manches mi-longues écartées, encolure en V sur une chemise ou un gilet,
   revers, col, boutons, poches à rabat, ceinture, bandoulière, foulard, basques plus ou moins longues, insigne.
   veste({ toile, toile2, chemise, revers, bord, poignets, boutons, nBoutons, poches: [[x, y, l, h], …], rabat, ceinture, boucle, bandouliere,
           foulard, longueur, evase, fente, manche: { L, a, r1, evase }, ouverture, matelasse, insigne: 'boussole' | 'piece' | null, pieces, chaine,
           col: 'montant' | null, bourrelets: couleur, plastron: { acier, sombre, liseré, metal }, rangee: 'fermeture' | 'gilet' })
   Repère : bas de la veste vers y = longueur, épaules vers y = .9, poitrine vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, surface, uni, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { corps, encolure, jupe, manche, ceinturer, poser, etoffe } from './torse.js';

export function veste(P = {}) {
  const o = { toile: '#c9a66b', toile2: '#8f6d3e', chemise: '#ead2a0', revers: null, bord: null, poignets: null, boutons: '#c9a24a', nBoutons: 4, poches: [], rabat: null,
    ceinture: null, boucle: '#c9a24a', bandouliere: null, foulard: null, longueur: -.16, evase: .3, fente: 0, manche: {}, ouverture: .5, matelasse: 0, insigne: null, pieces: null, chaine: null, gemme: '#57b6d9', col: null, bourrelets: null, plastron: null, rangee: 'fermeture', ...P };
  const T = etoffe(rgb(o.toile), rgb(o.toile2)), CH = rgb(o.chemise), RV = rgb(o.revers || o.toile2), BD = o.bord && rgb(o.bord), PG = rgb(o.poignets || o.revers || o.toile2);
  const yv = o.ouverture, demi = y => .17 * (y - yv) / (.97 - yv);              // demi-largeur du V à la hauteur y
  const M = [1, -1].map(s => manche(s, { L: .58, a: .4, av: .12, r0: .14, r1: .12, ...o.manche }));
  const lisse = (x, y, z) => {
    let d = corps(x, y, z) - .035;
    d = uni(d, jupe(x, y, z, .31, o.evase), .07);                                // basques
    d = Math.max(d, o.longueur - y);
    if (o.fente && y < .26) d = Math.max(d, -d - .032);                       // basques creuses : la fente montre l'envers, pas un fond plein
    if (o.fente && z > 0 && y < .2) d = moins(d, Math.max(Math.abs(x) - .006 - o.fente * (.2 - y), -z), .01);   // basques qui s'ouvrent devant
    d = moins(d, encolure(x, y, z), .04);
    if (z > 0 && y > yv && Math.abs(x) < demi(y)) d += .012 * pas01(yv, yv + .06, y);   // la chemise, un peu en retrait
    return d - .007 * (bruit3(x * 6, y * 5, z * 6) - .5);
  };
  const tronc = o.matelasse ? (x, y, z) => lisse(x, y, z) + o.matelasse * (pas01(.86, 1, Math.abs(Math.sin((x + y) * 19))) + pas01(.86, 1, Math.abs(Math.sin((x - y) * 19)))) : lisse;   // piqûres en losanges
  const bourrelet = (m, x, y, z) => { const t = m.t(x, y, z) * .58, w = [x - m.P[0] - m.D[0] * t, y - m.P[1] - m.D[1] * t, z - m.P[2] - m.D[2] * t]; return Math.hypot(Math.hypot(...w) - .15, (t - .07) * 1.1) - .05 - .01 * Math.abs(Math.sin(Math.atan2(w[2], w[0] * m.D[1] - w[1] * m.D[0]) * 5)); };
  const colM = (x, y, z) => Math.max(Math.abs(Math.hypot(x, (z - .02) * 1.05) - .19) - .022, Math.abs(y - .97) - .06);
  const f = (x, y, z) => { let d = uni(tronc(x, y, z), Math.min(M[0].f(x, y, z), M[1].f(x, y, z)), .05); if (o.bourrelets) for (const m of M) d = uni(d, bourrelet(m, x, y, z), .02); if (o.col === 'montant') d = uni(d, colM(x, y, z), .02); return d; };
  const BR = o.bourrelets && rgb(o.bourrelets);
  const teinte = (x, y, z, nx, ny) => {
    if (BR) for (const m of M) if (bourrelet(m, x, y, z) < .006) return mele(BR, fois(BR, 1.25), .35 * Math.max(0, ny));
    if (o.col === 'montant' && colM(x, y, z) < .006) return mele(RV, fois(RV, 1.2), .3 * Math.max(0, ny));
    if (o.matelasse && (Math.abs(Math.sin((x + y) * 19)) > .93 || Math.abs(Math.sin((x - y) * 19)) > .93) && y > o.longueur + .05) return fois(T(x, y, z, ny), .6);
    for (const m of M) { const t = m.t(x, y, z); if (t > .5 && t < 1.2 && m.f(x, y, z) < tronc(x, y, z)) { if (t > .84) return mele(PG, fois(PG, 1.2), .3 * Math.max(0, ny)); break; } }
    if (z > 0 && y > yv) { const w = demi(y); if (Math.abs(x) < w) return mele(CH, fois(CH, 1.12), .4 * Math.max(0, ny)); if (Math.abs(x) < w + .055) return mele(RV, fois(RV, 1.2), .35 * Math.max(0, ny)); }
    if (BD && (y < o.longueur + .04 || (z > 0 && y < yv && Math.abs(x) < .03 && o.fente))) return BD;
    return T(x, y, z, ny);
  };
  const g = new THREE.Group(); g.userData.manches = M;
  g.add(piece('tissu', sculpte(f, [-.78, o.longueur - .02, -.36, .78, 1.12, .4], .0105, { couleur: teinte, ombre: .6 })));
  const k = new Kit(61); k.varie = .03;
  if (o.ceinture) { // ceinture de cuir, boucle devant
    const yc = .3, C = rgb(o.ceinture);
    g.add(piece('cuir', sculpte(ceinturer(tronc, [0, 1, 0], yc, .036), [-.42, yc - .05, -.32, .42, yc + .05, .34], .008, { couleur: (x, y, z) => mele(C, fois(C, 1.3), .2 + .4 * bruit3(x * 8, y * 8, z * 8)), ombre: .4 })));
    poser(k, tronc, [0, yc, .6], [0, 0, -1], .026);
    k.plaque('or', o.boucle, [[-.05, -.042], [.05, -.042], [.05, .042], [-.05, .042]], .014, 0, 0, 0, { trous: [[[-.032, -.025], [.032, -.025], [.032, .025], [-.032, .025]]], bord: .004 }); k.boite('or', o.boucle, .011, .066, .01, 0, -.033, .008); k.tire();
  }
  if (o.bandouliere) { // bandoulière de l'épaule gauche à la hanche droite
    const n = [.735, -.678, 0], c = -.356, C = rgb(o.bandouliere);
    g.add(piece('cuir', sculpte(ceinturer(tronc, n, c, .03, .01, .024), [-.42, .1, -.34, .45, 1.02, .36], .008, { couleur: (x, y, z) => mele(C, fois(C, 1.3), .2 + .4 * bruit3(x * 8, y * 8, z * 8)), ombre: .4 })));
  }
  for (const [x, y, l, h] of o.poches) { // poches plaquées à rabat et bouton
    poser(k, tronc, [x, y, .6], [0, 0, -1], .004);
    k.boite('tissu', o.toile, l, h, .016, 0, -h / 2, 0); k.boite('tissu', o.rabat || o.toile2, l + .016, h * .38, .02, 0, h * .02, .004, 0, -.12);
    k.boule('or', o.boutons, .014, 0, -h * .06, .02, { n: 10, sz: .6 }); k.tire();
  }
  if (o.nBoutons) for (let i = 0; i < o.nBoutons; i++) { // boutons sur la fermeture, sous le V
    const y = o.rangee === 'gilet' ? .86 - i * (.86 - yv - .03) / Math.max(1, o.nBoutons - 1) : yv - .04 - i * (yv - .36) / Math.max(1, o.nBoutons - 1) * (o.ceinture ? 1 : 1.3); poser(k, tronc, [0, y, .6], [0, 0, -1], .004);
    k.boule('or', o.boutons, .02, 0, 0, 0, { n: 12, sz: .6 }); k.tire();
  }
  if (o.plastron) { // plastron de fer sanglé sur la poitrine, liseré et rivets
    const Q = o.plastron, A = rgb(Q.acier), B = rgb(Q.sombre), L = rgb(Q.liseré), zone = (x, y) => { const w = .31 - .13 * pas01(.66, .34, y) - .06 * pas01(.8, .93, y) * 0, X = Math.abs(x) - w + .06, Y = Math.max(y - .88, .36 - y) + .06; return Math.hypot(Math.max(X, 0), Math.max(Y, 0)) + Math.min(Math.max(X, Y), 0) - .06; };
    const pl = (x, y, z) => Math.max(Math.abs(lisse(x, y, z) - .028 - .012 * Math.exp(-((x / .03) ** 2))) - .016, zone(x, y), .02 - z);
    g.add(piece(Q.metal || 'acier', sculpte(pl, [-.36, .3, -.05, .36, .96, .4], .008, { couleur: (x, y, z, nx, ny) => zone(x, y) > -.025 ? L : mele(mele(A, B, .2 + .4 * bruit3(x * 5, y * 5, z * 5)), fois(A, 1.25), .4 * Math.max(0, ny)), ombre: .5 })));
    for (const [x, y] of [[-.24, .84], [0, .845], [.24, .84], [-.27, .7], [.27, .7], [-.22, .54], [.22, .54], [-.16, .4], [.16, .4], [0, .39]]) { poser(k, pl, [x, y, .7], [0, 0, -1], .002); k.boule(Q.metal || 'acier', Q.liseré, .013, 0, 0, 0, { n: 8 }); k.tire(); }
    for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12, [q, n] = surface(tronc, [s * (.2 + .04 * t), 1.3, .2 - .45 * t], [0, -1, 0]); pts.push(q.map((v, j) => v + n[j] * .014)); } k.tube('cuir', o.ceinture || '#4a2a16', pts, .02, 24, 6); }
    
  }
  if (o.foulard) { // foulard roulé au cou, pointe en triangle sur la poitrine, nœud
    const C = rgb(o.foulard), F = (x, y, z) => { const a = Math.atan2(x, z); let d = Math.hypot(Math.hypot(x, z * 1.08 - .01) - .19, (y - .9 + .035 * Math.cos(a)) * .9) - .048 - .006 * Math.sin(a * 9 + y * 20);
      if (z > 0) d = uni(d, Math.max(Math.abs(tronc(x, y, z) - .02) - .012, Math.abs(x) - .13 * (y - .56) / .3, .56 - y, y - .88), .03); return d; };
    g.add(piece('tissu', sculpte(F, [-.28, .52, -.26, .28, 1.0, .4], .008, { couleur: (x, y, z, nx, ny) => mele(mele(C, fois(C, .75), .4 * bruit3(x * 9, y * 9, z * 9)), fois(C, 1.25), .3 * Math.max(0, ny)), ombre: .6 })));
    poser(k, F, [0, .82, .6], [0, 0, -1], -.01); k.boule('tissu', o.foulard, .05, 0, 0, 0, { n: 14, sz: .7, sx: 1.2 }); k.tire();
  }
  if (o.insigne === 'boussole') { // boussole de laiton sur la poitrine, rose des vents
    poser(k, tronc, [.16, .62, .6], [0, 0, -1], .01);
    k.cyl('or', o.boutons, .07, .072, .022, 28, 0, 0, 0, { rx: Math.PI / 2 }); k.tore('or', '#f2d27a', .066, .008, 0, 0, .012, { n: 28 });
    k.cyl('email', '#f4ead0', .056, .056, .006, 28, 0, 0, .012, { rx: Math.PI / 2 });
    k.plaque('email', '#2f5f9e', etoile(.05, .012, 4), .005, 0, 0, .018); k.plaque('email', '#c03a2a', [[-.009, 0], [0, .048], [.009, 0]], .004, 0, 0, .022);
    k.boule('gemme', o.gemme, .012, 0, 0, .024, { n: 6, sz: .6 }); k.tore('or', o.boutons, .018, .006, 0, .08, 0, { n: 12 }); k.tire();
  }
  if (o.pieces) for (const [x, y, r] of o.pieces) { poser(k, tronc, [x, y, .6], [0, 0, -1], .008, 1, .3); k.cyl('or', '#e8b64a', r, r, .012, 20, 0, 0, 0, { rx: Math.PI / 2 }); k.tore('or', '#f6d27a', r * .8, r * .12, 0, 0, .007, { n: 20 }); k.tire(); }
  if (o.chaine) { // chaîne de montre en guirlande d'un bouton à la poche
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14, x = -.02 - .2 * t, y = .46 - .16 * Math.sin(Math.PI * t) - .02 * t, [q, n] = surface(tronc, [x, y, .6], [0, 0, -1]); pts.push(q.map((v, j) => v + n[j] * .02)); }
    for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = a.map((v, j) => (v + b[j]) / 2); k.boule('or', o.chaine, .011, ...m, { n: 8 }); }
  }
  g.add(monter(k)); return g;
}
