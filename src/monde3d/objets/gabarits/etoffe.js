/* ÉTOFFE : coiffes d'étoffe drapée, sculptées d'une pièce.
   turban : calotte au sommet, tours d'étoffe enroulés qui se croisent sur le front (couleur par tour), joyau, pièces pendues.
   capuche : coque à pointe rabattue vers la nuque, pans évasés sur les épaules, ouverture du visage doublée, galons brodés, orfroi dans l'axe.
   etoffe({ forme: 'turban' | 'capuche', etoffe, sombre, calotte, tours: [{ couleur }], doublure, galon, orfroi, emblemes, plumes, pieces })
   Repère : le tour de tête (rayon ≈ .5, comme la couronne pilote) sur y = 0, le devant vers +z. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, surface, vers, uni, moins, oeuf, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { plume, embleme } from './casque.js';

export function etoffe(P = {}) {
  const o = { forme: 'turban', etoffe: '#e8d8b4', sombre: '#9a8460', reflet: 1.15, matiere: 'tissu', pas: .011, ...P };
  return o.forme === 'capuche' ? capuche(o) : turban(o);
}

function turban(o) {
  const C0 = [rgb(o.etoffe), rgb(o.sombre)], Ccal = [rgb(o.calotte || o.etoffe), fois(rgb(o.calotte || o.etoffe), .55)];
  const tours = o.tours || [{}, {}, {}, {}];
  // tour i : anneau qui épouse un globe (le turban est rond comme une courge), incliné alternativement à gauche et à droite : ils se croisent sur le front
  const T = tours.map((t, i) => { const yc = .08 + i * .1, r = .105 - i * .005; return { yc, r, R: Math.sqrt(.64 * .64 - (yc - .24) ** 2) - r - .02, th: t.th ?? (i % 2 ? 1 : -1) * (.12 + .04 * i), c: t.couleur ? [rgb(t.couleur), fois(rgb(t.couleur), .55)] : C0 }; });
  if (o.echarpe) T.push({ yc: o.echarpe.y, r: o.echarpe.r || .07, R: Math.sqrt(.64 * .64 - (o.echarpe.y - .24) ** 2) - (o.echarpe.r || .07) - .005, th: o.echarpe.th, c: [rgb(o.echarpe.couleur), fois(rgb(o.echarpe.couleur), .55)] });
  const tor = (x, y, z, t) => { const c = Math.cos(t.th), s = Math.sin(t.th), Y = y - t.yc, X = x * c + Y * s, Yr = -x * s + Y * c, a = Math.atan2(X, z); return Math.hypot(Math.hypot(X, z * .95) - t.R, Yr * 1.2) - t.r - .006 * Math.sin(a * 11 + t.yc * 40); };
  const cal = (x, y, z) => oeuf(x, y - .14, z + .01, .43, .52, .45);
  const f = (x, y, z) => { let d = Math.max(cal(x, y, z), -y); for (const t of T) d = uni(d, tor(x, y, z, t), .022); return d; };
  const teinte = (x, y, z, nx, ny) => {   // couleur du tour le plus proche, fondue sur un liseré étroit avec le suivant
    let d1 = cal(x, y, z) + .015, c1 = Ccal, d2 = 9, c2 = Ccal; for (const t of T) { const d = tor(x, y, z, t); if (d < d1) { d2 = d1; c2 = c1; d1 = d; c1 = t.c; } else if (d < d2) { d2 = d; c2 = t.c; } }
    const m = .5 * pas01(.012, -.004, d2 - d1), base = [mele(c1[0], c2[0], m), mele(c1[1], c2[1], m)];
    const k = .1 + .3 * bruit3(x * 6, y * 6, z * 6) + .3 * Math.max(0, -ny);
    return mele(mele(base[0], base[1], k), fois(base[0], o.reflet), .3 * Math.max(0, ny));
  };
  const g = new THREE.Group(); g.add(piece(o.matiere, sculpte(f, [-.66, -.08, -.66, .66, .68, .66], o.pas, { couleur: teinte, ombre: .5 })));
  const k = new Kit(o.graine || 81); k.varie = .03;
  const surPt = (a, y, off) => { const [q, n] = surface(f, [Math.sin(a) * 1.6, y, Math.cos(a) * 1.6], [-Math.sin(a), 0, -Math.cos(a)]); return [[q[0] + n[0] * off, q[1] + n[1] * off, q[2] + n[2] * off], n]; };
  for (const E of o.emblemes || []) { const [q, n] = surPt(E.a || 0, E.y, E.off ?? .01), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); embleme(k, g, E); k.tire(); }
  if (o.pieces) { const Pi = o.pieces; for (let i = 0; i < Pi.n; i++) { const a = Pi.de + (Pi.a - Pi.de) * i / (Pi.n - 1), [q, n] = surPt(a, Pi.y, .004), v = vers(n), L = Pi.L * (1 - .4 * Math.abs(i / (Pi.n - 1) - .5)); k.pousse(q[0], q[1], q[2], v.ry, 1, 0);   // pièces d'or pendues à de petites chaînes
    for (let j = 0; j < 3; j++) k.tore('or', Pi.or, .011, .0035, 0, -j * .02, .012, { ry: j % 2 ? Math.PI / 2 : 0, n: 10 });
    k.pousse(0, -L - Pi.r, .02); embleme(k, g, { type: 'piece', couleur: Pi.or, clair: Pi.clair, r: Pi.r }); k.tire(); k.tire(); } }
  for (const p of o.plumes || []) plume(k, g, p);
  if (Object.keys(k.lots).length) g.add(monter(k));
  return g;
}

function capuche(o) {
  const C0 = [rgb(o.etoffe), rgb(o.sombre)], Dd = [rgb(o.doublure || '#3a1c6a'), fois(rgb(o.doublure || '#3a1c6a'), .35)], Go = rgb(o.galon || '#d9b25a'), Vi = o.ourlet && rgb(o.ourlet);
  const A = .52, B = .6, Cz = .56, ep = .045, bas = -(o.pans ?? .55), Lv = .27, Hv = .3;
  const ext = (x, y, z) => {
    let d;
    if (y >= 0) d = oeuf(x, y, z + .02, A, B, Cz); else { const s = 1 + .16 * (-y / -bas) ** 2; d = (Math.hypot(x / A, (z + .02) / Cz) - s) * A * .9; }
    d = uni(d, os2(x, y, z, [0, .3, -.15], [0, o.pointe ?? .34, -.8], .25, .03), .14);            // pointe qui retombe vers la nuque
    const a = Math.atan2(x, z); d -= .016 * Math.sin(a * 8 + 1) * pas01(-.05, bas, y);              // plis du col
    return d;
  };
  const visage = (x, y, z) => Math.max((Math.hypot(x / Lv, Math.max(0, y) / Hv) - 1) * Lv, .05 - z);   // ouverture : arc sur le front, ouverte jusqu'en bas
  const f = (x, y, z) => { const e = ext(x, y, z); let d = Math.max(e, -(e + ep)); d = Math.max(d, bas - y); return moins(d, visage(x, y, z), .035); };
  const teinte = (x, y, z, nx, ny) => {
    const e = ext(x, y, z); if (e < -ep * .55) return mele(Dd[0], Dd[1], .2 + .6 * pas01(.3, -.3, y));
    if (Vi && y < bas + .085) return mele(Vi, fois(Vi, 1.3), .3 + .3 * bruit3(x * 8, y * 8, z * 8));
    if (o.orfroi && Math.abs(x) < o.orfroi && y > Hv - .02 && visage(x, y, z) > .03) return mele(Go, fois(Go, 1.3), .4 * Math.max(0, ny));
    const k = .15 + .35 * bruit3(x * 5, y * 5, z * 5) + .35 * pas01(.1, bas, y);
    return mele(mele(C0[0], C0[1], k), fois(C0[0], o.reflet), .25 * Math.max(0, ny));
  };
  const g = new THREE.Group(); g.add(piece(o.matiere, sculpte(f, [-.72, bas - .03, -.92, .72, .66, .7], o.pas, { couleur: teinte, ombre: .8 })));
  const k = new Kit(o.graine || 91); k.varie = .03;
  const devant = (x, y, off) => { const [q, n] = surface(f, [x, y, 1.2], [0, 0, -1]); return [q[0] + n[0] * off, q[1] + n[1] * off, q[2] + n[2] * off]; };
  { // galon brodé le long de l'ouverture : des deux pans jusqu'au front
    const p = [], m = Lv + .035; for (let i = 0; i <= 90; i++) { const t = i / 90; let x, y; if (t < .3) { x = -m; y = bas + .05 + (0 - bas - .05) * t / .3; } else if (t > .7) { x = m; y = (bas + .05) * (t - .7) / .3; } else { const th = Math.PI * (1 - (t - .3) / .4); x = Math.cos(th) * m; y = Math.sin(th) * (Hv + .035); } p.push(devant(x * 1.01, y, .012)); }
    k.tube('or', o.galon || '#d9b25a', p, .028, 180, 8, false);
  }
  { // galon du bas des pans, de l'ouverture tout autour par la nuque
    const p = []; for (let i = 0; i <= 120; i++) { const a = .62 + (Math.PI * 2 - 1.24) * i / 120, [q] = surface(f, [Math.sin(a) * 1.4, bas + .02, Math.cos(a) * 1.4], [-Math.sin(a), 0, -Math.cos(a)]); p.push([q[0] + Math.sin(a) * .006, q[1], q[2] + Math.cos(a) * .006]); }
    k.tube('or', o.galon || '#d9b25a', p, .02, 240, 7, false);
  }
  for (const E of o.emblemes || []) { const [q, n] = surface(f, [Math.sin(E.a || 0) * 1.6, E.y, Math.cos(E.a || 0) * 1.6], [-Math.sin(E.a || 0), 0, -Math.cos(E.a || 0)]), v = vers(n), off = E.off ?? .01; k.pousse(q[0] + n[0] * off, q[1] + n[1] * off, q[2] + n[2] * off, v.ry, 1, v.rx); if (E.type === 'chouette') chouette(k, E); else embleme(k, g, E); k.tire(); }
  for (const p of o.plumes || []) plume(k, g, p);
  g.add(monter(k));
  return g;
}

/* CHOUETTE d'or face +z : tête à aigrettes, grands yeux sertis, bec */
function chouette(k, E) {
  const s = E.s || 1, or = E.or || '#d9b25a', cl = E.clair || '#f4dc93';
  k.pousse(0, 0, 0, 0, s);
  k.plaque('or', or, [[-.12, .05], [-.15, .16], [-.07, .1], [0, .115], [.07, .1], [.15, .16], [.12, .05], [.115, -.03], [.06, -.1], [0, -.13], [-.06, -.1], [-.115, -.03]], .024, 0, 0, 0, { bord: .007 });
  for (const sg of [1, -1]) { k.tore('or', cl, .045, .012, sg * .055, .015, .02, { n: 22 }); k.boule('gemme', E.yeux || '#8a4fe0', .036, sg * .055, .015, .026, { n: 7, sz: .6 }); }
  k.plaque('or', cl, [[-.022, -.035], [.022, -.035], [0, -.085]], .02, 0, 0, .022, { bord: .005 });
  k.tire();
}
