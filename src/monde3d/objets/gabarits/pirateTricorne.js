/* TRICORNE DU CAPITAINE : feutre noir usé relevé en trois pans (un grand devant, deux derrière), galon d'or terni, crâne et tibias croisés
   sur le pan de devant, grande plume d'autruche, et dessous un bandana rouge à pois noué sur le côté.
   pirateTricorne({ feutre, feutre2, or, orClair, bandana, bandana2, pois, plume: { base, bout } | null, os, penche })
   Repère des coiffes : tour de tête (rayon ≈ .5) sur y = 0, devant vers +z. Le crâne regarde +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, inter, oeuf, pas01, rgb, mele, fois, bruit3, finesse } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion, cordeliere, couture } from '../garnitures.js';
import { PIRATE as C, pirateNappe, pirateGalon, pirateCrane, pirateRuban, pirateBouton } from './pirateOutils.js';

const PI = Math.PI, TAU = PI * 2, COIN = 1.36;   // les trois pointes : ± COIN et derrière

/* PLUME D'AUTRUCHE : une tige courbe et des centaines de barbes souples qui retombent, chacune un fin ruban effilé. */
function autruche(pts, L, base, bout, { n = 130, rangs = 4, face = [0, 0, 1] } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), F = new THREE.Vector3(...face), T = new THREE.Vector3(), S = new THREE.Vector3(), N = new THREE.Vector3(), q = new THREE.Vector3(), P = [], K = [], A = [], I = [], B0 = rgb(base), B1 = rgb(bout), nb = finesse(n, 30), M = 6;
  let h = 7; const al = () => (h = (h * 16807) % 2147483647) / 2147483647, d = new THREE.Vector3(), w = new THREE.Vector3(), p = new THREE.Vector3();
  for (let r = 0; r < rangs; r++) for (const s of [1, -1]) for (let i = 0; i < nb; i++) {
    const t = .05 + .95 * (i + al()) / nb; c.getPointAt(Math.min(1, t), q); c.getTangentAt(Math.min(1, t), T); N.copy(F).addScaledVector(T, -F.dot(T)).normalize(); S.crossVectors(N, T).multiplyScalar(s);
    const l = L * (.35 + .65 * pas01(0, .3, t)) * (1 - .45 * pas01(.72, 1, t)) * (.8 + .3 * al()) * (1 - r * .1), av = .55 + .9 * pas01(.75, 1, t) + .25 * al(), lev = (r - (rangs - 1) / 2) * .55 + .25 * (al() - .5), rl = .9 + .7 * al(), o = P.length / 3, lg = .015 + .007 * al(), ton = .82 + .3 * al();
    for (let j = 0; j <= M; j++) { const u = j / M, x = l * u * (1 - .18 * u * u);
      p.copy(q).addScaledVector(S, x * .86).addScaledVector(T, l * av * (u - .42 * u * u)).addScaledVector(N, l * (lev * u + .22 * Math.sin(u * 2.4) - .34 * rl * u * u * u)); p.y -= l * .34 * u * u * rl;
      w.copy(T).addScaledVector(S, -.45).normalize().multiplyScalar(lg * (1 - .78 * u));
      const cc = fois(mele(B0, B1, Math.pow(u, .8)), ton * (.62 + .5 * u)); for (const e of [1, -1]) { P.push(p.x + w.x * e, p.y + w.y * e, p.z + w.z * e); K.push(...cc); A.push(.5, 0, 1.28333, 1); } }
    for (let j = 0; j < M; j++) { const a = o + j * 2; I.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setAttribute('aPl', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); return g;
}

export function pirateTricorne(P = {}) {
  const o = { feutre: C.noir, feutre2: C.noir2, or: C.or, orClair: C.orClair, bandana: C.rouge, bandana2: C.rouge2, pois: C.ecume, plume: { base: '#4a0a14', bout: '#c8202c' }, os: C.os, penche: -.08, ...P };
  const R = .475, Rz = .505, E = .026, F1 = rgb(o.feutre), F2 = rgb(o.feutre2), US = rgb('#5b4a3a');
  const g = new THREE.Group(), G = new THREE.Group(), k = new Kit(83); g.add(G); k.varie = .03;

  /* l'aile : a = tour (0 devant), u = de la calotte au bord. q : 1 au milieu d'un pan relevé, 0 à une pointe. */
  const leve = a => { const A = Math.abs(a), dv = A < COIN, mi = (COIN + PI) / 2, ph = dv ? A / COIN : Math.abs(A - mi) / ((PI - COIN) / 2), q = Math.pow(.5 + .5 * Math.cos(PI * Math.min(1, ph)), .58); return [q, dv ? .6 : .46]; };
  const aile = (a, u) => {
    a = a > PI ? a - TAU : a; const [q, H] = leve(a), onde = .012 * Math.sin(a * 7 + 1) + .007 * Math.sin(a * 17);
    const r = R * .94 + q * (.075 * pas01(0, .3, u) + .075 * u * u) + (1 - q) * .49 * u, y = .005 + q * H * Math.pow(u, 1.25) * (1 + onde) + (1 - q) * (.01 * u + .15 * u * u) - .03 * Math.sin(u * PI) * (1 - q);
    return [Math.sin(a) * r, y, Math.cos(a) * r * (1 + (Rz / R - 1) * .6)];
  };
  const pos = (a, u, off = 0) => { const e = .006, v = (a, u) => new THREE.Vector3(...aile(a, u)), p = v(a, u), n = v(a + e, u).sub(v(a - e, u)).cross(v(a, u + e).sub(v(a, u - e))).normalize(); return [p.addScaledVector(n, off).toArray(), n.toArray()]; };
  const usure = (x, y, z) => pas01(.55, .8, bruit3(x * 4 + 3, y * 5, z * 4)) * .5;
  G.add(piece('veloursFin', pirateNappe((u, v) => aile(u * TAU, v), 200, 12, { ep: E, ferme: true, couleur: (u, v, s, p) => mele(mele(F1, F2, .55 * bruit3(p.x * 5, p.y * 5, p.z * 5)), US, .4 * pas01(.55, .9, v) * bruit3(p.x * 11, p.y * 11, p.z * 11) + .3 * usure(p.x, p.y, p.z)) })));
  // calotte basse, un peu cabossée
  const calotte = (x, y, z) => Math.max(oeuf(x, y, z, R, .4, Rz) + .03 * Math.exp(-((x / .14) ** 2)) * pas01(.28, .4, y) - .012 * bruit3(x * 4, y * 4, z * 4), -y - .01);
  G.add(piece('veloursFin', sculpte(calotte, [-.53, -.03, -.56, .53, .44, .56], .03, { couleur: (x, y, z) => mele(mele(F1, F2, .5 * bruit3(x * 5, y * 5, z * 5)), US, .5 * usure(x, y, z)), ombre: .5 })));
  // galon d'or sur les deux faces du bord, cordon torsadé sur la tranche, piqûre
  const tour = (u, off, n = 260) => Array.from({ length: n }, (_, i) => pos(i / n * TAU, u, off));
  const retourne = L => L.map(([q, n]) => [q, n.map(x => -x)]);
  G.add(piece('orTerni', fusion([pirateGalon(tour(.91, E / 2), .07, o.or, { ferme: true, motif: .034 }), pirateGalon(retourne(tour(.91, -E / 2)), .07, o.or, { ferme: true, motif: .034 })])));
  cordeliere(k, 'orTerni', o.orClair, th => pos(th * TAU, 1, 0), .0155, { brins: 2, tours: finesse(50) });

  /* le crâne, courbé sur le pan de devant */
  const S = .405, yc = .335, geo = pirateCrane({ pas: .0205, clair: o.os }), Q = geo.attributes.position;
  const uDe = (a, y) => { let b = 0, h = 1.05; for (let i = 0; i < 16; i++) { const m = (b + h) / 2; if (aile(a, m)[1] < y) b = m; else h = m; } return (b + h) / 2; };
  for (let i = 0; i < Q.count; i++) { const x = Q.getX(i) * S, y = yc + Q.getY(i) * S, a = x / .61, [q, n] = pos(a, uDe(a, y)), d = E / 2 + .012 + Q.getZ(i) * S * .62; Q.setXYZ(i, q[0] + n[0] * d, q[1] + n[1] * d, q[2] + n[2] * d); }
  geo.computeVertexNormals(); G.add(piece('os', geo));

  /* le bandana : bande plissée autour du front, plus basse sur la nuque, nœud et deux pans à gauche du capitaine */
  const R1 = rgb(o.bandana), R2 = rgb(o.bandana2), rh = (x, z) => Math.hypot(x / .497, z / .525);
  const band = (x, y, z) => { const a = Math.atan2(x, z), bas = -.125 - .05 * pas01(.3, -.9, Math.cos(a)) + .012 * Math.sin(a * 3 + 1), pl = .008 * Math.sin(y * 78 + 2.2 * Math.sin(a * 2 + .5) + 3 * bruit3(x * 3, y * 3, z * 3)); return inter(Math.abs((rh(x, z) - 1) * .5) - .017 - pl, Math.max(bas - y, y - .035), .014); };
  G.add(piece('tissu', sculpte(band, [-.56, -.22, -.59, .56, .05, .59], .0165, { couleur: (x, y, z, nx, ny) => mele(R1, R2, .1 + .35 * bruit3(x * 4, y * 9, z * 4) + .3 * Math.max(0, -ny)), ombre: .6 })));
  const surBand = (a, y) => surface(band, [Math.sin(a) * .8, y, Math.cos(a) * .8], [-Math.sin(a), 0, -Math.cos(a)]), CP = rgb(o.pois);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 40; i++) { const a = (i + j * .5) / 40 * TAU, [q, n] = surBand(a, -.042 - j * .05), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); k.cyl('tissu', o.pois, .0105, .0125, .0065, 10, 0, 0, 0, { rx: PI / 2 }); k.tire(); }
  const an = 1.72, [qn, nn] = surBand(an, -.06), noeud = (x, y, z) => { const X = x - qn[0] - nn[0] * .035, Y = y - qn[1], Z = z - qn[2] - nn[2] * .035; return oeuf(X, Y, Z, .06, .072, .066) - .009 * Math.sin(Y * 70 + X * 30); };
  G.add(piece('tissu', sculpte(noeud, [qn[0] - .07, qn[1] - .1, qn[2] - .1, qn[0] + .14, qn[1] + .1, qn[2] + .1], .011, { couleur: (x, y, z, nx, ny) => mele(R1, R2, .3 + .4 * Math.max(0, -ny)), ombre: .5 })));
  const pan = (dz, dx, L, ph) => pirateRuban([[qn[0] + .04, qn[1] - .01, qn[2]], [qn[0] + .11 + dx, qn[1] - .12 * L, qn[2] + dz * .4], [qn[0] + .09 + dx, qn[1] - .33 * L, qn[2] + dz * .9], [qn[0] + .15 + dx * 1.4, qn[1] - .54 * L, qn[2] + dz * 1.4]], t => .06 + .17 * Math.pow(t, .8), [1, 0, -.1], o.bandana, o.bandana2, { plis: .8, creux: .018, biais: .45, phase: ph,
    couleur: (u, v) => { const w = v - .5, fond = mele(R1, R2, .4 - .35 * Math.sin(w * TAU * .8 + ph + u * 1.6)), X = u * 6.5, Y = v * 2 + (Math.floor(X) % 2) * .5, d = Math.hypot((X - Math.floor(X) - .5) * .085, (Y - Math.floor(Y) - .5) * .09); return u > .18 ? mele(fond, CP, pas01(.0215, .0135, d)) : fond; }, n: 60, m: 30 });
  G.add(piece('tissu', fusion([pan(-.16, .03, 1, .6), pan(.07, .01, .8, 2.2)])));

  /* la plume : fichée dans le galon près de la pointe gauche, elle passe par-dessus le chapeau vers l'arrière */
  if (o.plume) {
    const [q0, n0] = pos(.86, .55, E / 2 + .012), [x0, y0, z0] = q0;
    const pts = [[x0, y0, z0], [x0 + .07, y0 + .22, z0 - .14], [x0 - .04, y0 + .45, z0 - .42], [x0 - .38, y0 + .54, z0 - .72], [x0 - .78, y0 + .46, z0 - .98], [x0 - 1.1, y0 + .26, z0 - 1.1]];
    G.add(piece('tissu', autruche(pts, .3, o.plume.base, o.plume.bout, { face: [.25, .1, 1] })));
    k.tube('lisse', '#8a1c26', pts, .0095, 50, 6);
    const v = vers(n0); k.pousse(q0[0] + n0[0] * .012, q0[1] - .01, q0[2] + n0[2] * .012, v.ry, 1, v.rx); // rosette de ruban et bouton qui tiennent la plume
    const rose = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU; rose.push([Math.cos(a), Math.sin(a), a]); }
    for (const [rr, c, z] of [[.078, C.bordeaux, 0], [.054, o.bandana, .012]]) for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.boule('tissu', c, rr * .36, Math.cos(a) * rr * .68, Math.sin(a) * rr * .68, z, { n: 8, sz: .42, sx: 1.25, sy: .85, rz: a }); }
    k.pousse(0, 0, .024); pirateBouton(k, .03, o.or, o.orClair); k.tire(); k.tire();
  }
  couture(k, tour(.79, E / 2, 160), '#7a6a50', { pas: .044, r: .0055 });
  G.add(monter(k)); G.rotation.z = o.penche; return g;
}
