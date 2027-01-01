/* STETSON DU SHÉRIF : calotte pincée à la « cattleman » (un pli au milieu, deux creux sur les côtés), bord large roulé sur les flancs,
   plongeant devant et derrière, gansé d'un ruban piqué ; ruban de cuir à conchos d'argent, boucle et passant sur le côté ; poussière de la piste.
   sherifStetson({ feutre, sombre, poussiere, ganse, cuir, cuirClair, fil, nConchos })
   Repère : le tour de tête (rayon ≈ .5) sur y = 0, la coiffe vers +y, le devant vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, inter, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { poser } from './torse.js';
import { SHERIF as C, TAU, piqure, feutre, pieceDe, nappe, concho, lame } from './sherifOutils.js';

export function sherifStetson(P = {}) {
  const o = { feutre: C.feutre, sombre: C.feutreSombre, poussiere: '#94724a', ganse: '#2c190d', cuir: C.cuir, cuirClair: C.cuirClair, fil: '#e9d6a8', nConchos: 11, ...P };
  const F = rgb(o.feutre), FS = rgb(o.sombre), PO = rgb(o.poussiere), GA = rgb(o.ganse), CU = rgb(o.cuir), CC = rgb(o.cuirClair);
  const Rx = .475, Rz = .565, H = .6;
  const calotte = (x, y, z) => {
    const t = Math.max(0, Math.min(1.1, y / H)), rho = Math.hypot(x / Rx, z / Rz), d1 = (rho - 1 + .035 * t + .12 * t * t * t) * Rx * .95;
    const pli = .15 * Math.exp(-((x / .1) ** 2)) * (.45 + .55 * pas01(.52, .2, Math.abs(z - .02)));
    const d2 = (y - H - .035 * (z / Rz) + pli + .05 * (x / .4) ** 2 + .07 * (z / Rz) ** 4) * .82;
    let d = inter(d1, d2, .13);
    for (const s of [1, -1]) d += .085 * Math.exp(-(((x - s * .41) / .17) ** 2 + ((y - .45) / .15) ** 2 + ((z - .2) / .24) ** 2));
    return Math.max(d - .006 * (bruit3(x * 5, y * 5, z * 5) - .5), -y - .02);
  };
  const poudre = (x, y, z, ny) => pas01(.35, .95, ny) * (.25 + .75 * bruit3(x * 7 + 3, y * 7, z * 7));   // la poussière se pose sur ce qui regarde le ciel
  const teinte = (x, y, z, nx, ny) => {
    let c = mele(F, FS, .1 + .5 * bruit3(x * 4, y * 4, z * 4));
    c = mele(c, FS, .55 * pas01(.2, .1, y));                                                          // sueur, au-dessus du ruban
    return mele(c, PO, .5 * poudre(x, y, z, ny));
  };
  const g = new THREE.Group();
  g.add(pieceDe(feutre(), 'feutre', sculpte(calotte, [-.56, -.04, -.64, .56, .68, .64], .0145, { couleur: teinte, ombre: .7 })));
  /* bord : chaque rayon est une ligne qui part du tour de tête et se courbe (θ : pente) ; flancs roulés, devant et derrière qui plongent */
  const L = .405, pente = (a, u) => { const s2 = Math.sin(a) ** 2, cote = s2 ** 1.25; return 2.35 * cote * pas01(.08, 1.02, u) + .1 * cote - (1 - cote) * (Math.cos(a) > 0 ? .3 : .2) * pas01(0, .7, u); };
  const rayon = a => { const q = []; let r = -.03, y = .012; const n = 40, l = L * (1 + .05 * Math.cos(2 * a)); for (let i = 0; i <= n; i++) { q.push([r, y]); const t = pente(a, (i + .5) / n); r += Math.cos(t) * l / n; y += Math.sin(t) * l / n; } return q; };
  const bordPt = (Q, a, u) => { const i = Math.min(39.999, u * 40), j = i | 0, f = i - j, r = Q[j][0] + (Q[j + 1][0] - Q[j][0]) * f, y = Q[j][1] + (Q[j + 1][1] - Q[j][1]) * f; return [Math.sin(a) * (Rx + r), y, Math.cos(a) * (Rz + r)]; };
  const na = finesse(150), us = [0, .06, .13, .2, .27, .34, .41, .48, .55, .62, .69, .76, .83, .885, .905, .91, .955, 1], ep = .0115;
  const A = Array.from({ length: na }, (_, i) => TAU * i / na);
  const poseBord = (a, u) => { const Q = rayon(a), Qa = rayon(a + .01), p = bordPt(Q, a, u), q = bordPt(Qa, a + .01, u), r = bordPt(Q, a, Math.max(0, u - .02)), t = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), v = new THREE.Vector3(p[0] - r[0], p[1] - r[1], p[2] - r[2]); return [p, v.cross(t).normalize().toArray()]; };
  const ceMele = (x, y, z) => mele(F, FS, .1 + .5 * bruit3(x * 4, y * 4, z * 4));
  g.add(pieceDe(feutre(), 'feutre', nappe(A.map((a, i) => us.map(u => { const [p, nn] = poseBord(a, u), e = ep * (u > .9 ? 1.35 : 1) * (u === 1 ? .7 : 1); return p.map((v, j) => v + nn[j] * e); })), ep * 2, (p, n, i, j, envers) => {
    const u = us[j]; if (u > .9) return mele(GA, PO, .16 * bruit3(p[0] * 9, p[1] * 9, p[2] * 9));
    const q = mele(ceMele(...p), FS, .6 * pas01(.2, .05, u)); return envers ? fois(q, .8) : mele(q, PO, .6 * poudre(p[0], p[1], p[2], n[1]) + .2 * pas01(.6, .9, u)); }, { ferme: true, sens: -1 })));
  const k = new Kit(81); k.varie = .03;
  const nf = finesse(200, 90); piqure(k, Array.from({ length: nf + 1 }, (_, i) => { const [p, nn] = poseBord(TAU * i / nf, .882); return [p.map((v, j) => v + nn[j] * ep), nn]; }), o.fil, { pas: .026, r: .0042 });
  /* ruban de cuir : bords relevés, repoussé au milieu */
  const yb = .072, wb = .046, ruban = (x, y, z) => calotte(x, y, z) - .018 - .004 * Math.exp(-(((Math.abs(y - yb) - wb + .008) / .006) ** 2));
  const vs = [-1, -.96, -.84, -.72, -.66, -.3, .3, .66, .72, .84, .96, 1], nr = finesse(110);
  g.add(piece('cuirFin', nappe(Array.from({ length: nr }, (_, i) => { const a = TAU * i / nr; return vs.map((v, j) => { const [q, nn] = surface(ruban, [Math.sin(a) * 1.1, yb + v * wb, Math.cos(a) * 1.1], [-Math.sin(a), 0, -Math.cos(a)]); return q.map((c, l) => c + nn[l] * (j % 11 ? 0 : -.006)); }); }), .016, (p, n, i, j) => j < 3 || j > 8 ? mele(CU, rgb(C.cuirSombre), .6) : mele(CU, CC, .15 + .5 * bruit3(p[0] * 8, p[1] * 8, p[2] * 8)), { ferme: true })));
  const tour = (a, y, h) => { const [q, nn] = surface(ruban, [Math.sin(a) * 1.1, y, Math.cos(a) * 1.1], [-Math.sin(a), 0, -Math.cos(a)]); return [q.map((v, j) => v + nn[j] * h), nn]; };
  for (const s of [1, -1]) piqure(k, Array.from({ length: 91 }, (_, i) => tour(TAU * i / 90, yb + s * (wb - .017), 0)), o.fil, { pas: .022, r: .0034 });
  const aB = 1.32; // boucle, passant et pointe du ruban, sur le flanc gauche du porteur
  for (let i = 0; i < o.nConchos; i++) { const a = TAU * i / o.nConchos; if (Math.abs(a - aB) < .3) continue; poser(k, ruban, [Math.sin(a) * 1.1, yb, Math.cos(a) * 1.1], [-Math.sin(a), 0, -Math.cos(a)], .001); concho(k, i ? .037 : .064, { etoile: !i, lobes: i ? 10 : 16 }); k.tire(); }
  { const ligne = (a0, a1, h) => Array.from({ length: 9 }, (_, i) => { const a = a0 + (a1 - a0) * i / 8, [q, nn] = tour(a, yb - .012 * i / 8, h); return [q, nn]; });
    k.add('cuirFin', lame(ligne(aB - .02, aB + .34, .001), .032, .007), o.cuirClair);
    k.add('acier', lame(ligne(aB + .3, aB + .355, .007), .034, .005), C.argent);
    poser(k, ruban, [Math.sin(aB) * 1.1, yb, Math.cos(aB) * 1.1], [-Math.sin(aB), 0, -Math.cos(aB)], .006);
    k.plaque('acier', C.argent, [[-.034, -.054], [.034, -.054], [.042, -.04], [.042, .04], [.034, .054], [-.034, .054], [-.042, .04], [-.042, -.04]], .01, 0, 0, .004, { trous: [[[-.02, -.036], [.02, -.036], [.02, .036], [-.02, .036]]], bord: .004 }); k.boite('acier', C.argentClair, .056, .008, .008, .004, -.004, .012); k.tire(); }
  for (const a of [1.75, -1.75]) for (const da of [-.11, .11]) { poser(k, calotte, [Math.sin(a + da) * 1.1, .21, Math.cos(a + da) * 1.1], [-Math.sin(a + da), 0, -Math.cos(a + da)], .002); k.tore('acier', C.argent, .014, .005, 0, 0, 0, { n: 14 }); k.cyl('cuir', '#0c0705', .011, .011, .002, 10, 0, -.001, 0, { rx: Math.PI / 2 }); k.tire(); }   // œillets d'aération
  g.add(monter(k)); return g;
}
