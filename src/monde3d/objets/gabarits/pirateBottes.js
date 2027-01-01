/* BOTTES D'ABORDAGE : la botte du catalogue (botte.js) en cuir noir patiné de sel, avec un large revers évasé rabattu, galonné d'or terni,
   une bride à grosse boucle sur le cou-de-pied, une sangle au mollet et, sur le flanc du revers, le crâne du set.
   pirateBottes({ …réglages de botte, rabat, rabat2, or, orClair, bride, sel, seule, grain }) ; chaque botte garde sa userData.gaine. */
import { THREE, Kit } from '../../socle/index.js';
import { surface, vers, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { fusion, couture } from '../garnitures.js';
import { botte } from './botte.js';
import { PIRATE as C, pirateNappe, pirateGalon, pirateCrane } from './pirateOutils.js';

const PI = Math.PI, TAU = PI * 2;

export function pirateBottes(P = {}) {
  const o = { cuir: '#100b09', cuirClair: '#21160f', semelle: '#0f0a08', hauteur: .88, pointe: .36, largeur: 1.02, evase: .03, rabat: C.bordeaux, rabat2: C.bordeaux2, or: C.or, orClair: C.orClair, bride: '#2e1a10', fil: '#b89a68', sel: '#cfd3c6', paire: true, grain: 1.3, ...P };
  const top = o.hauteur, rT = o.largeur * .15 + o.evase, zT = -.07, axe = y => -.04 - .03 * pas01(.2, top, y);
  const R1 = rgb(o.rabat), R2 = rgb(o.rabat2), S1 = rgb(o.bride), SEL = rgb(o.sel), serie = (n, h) => Array.from({ length: n + 1 }, (_, i) => h(i / n));
  /* cote : la botte gauche ou droite ; vu : le flanc qui porte le crâne et la boucle du mollet */
  const une = (cote, vu) => {
    const g = botte({ ...o, seule: cote, lueur: null, coutures: false }), gaine = g.userData.gaine.sdf, k = new Kit(cote > 0 ? 13 : 17); k.varie = .03;
    // le sel : liserés blanchâtres laissés par l'eau de mer, et le cuir qui pâlit en dessous
    for (const m of g.children) if (m.name === 'cuirFin') { const p = m.geometry.attributes.position, c = m.geometry.attributes.color; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y < .05 || y > .5) continue;
      const a = Math.atan2(x, z + .03), n = bruit3(x * 7, y * 3, z * 7), n2 = bruit3(x * 30, y * 30, z * 30), h1 = .17 + .075 * n + .02 * Math.sin(a * 3), h2 = .29 + .08 * bruit3(x * 5 + 7, 2, z * 5), q = Math.min(.6, .7 * Math.exp(-(((y - h1) / .012) ** 2)) * (.45 + .8 * n2) + .4 * Math.exp(-(((y - h2) / .011) ** 2)) * n2 + .1 * pas01(h1, .05, y) * n2);
      c.setXYZ(i, c.getX(i) + (SEL[0] - c.getX(i)) * q, c.getY(i) + (SEL[1] - c.getY(i)) * q, c.getZ(i) + (SEL[2] - c.getZ(i)) * q); } }
    /* le revers : il sort de la tige, roule par-dessus son bord et retombe en s'évasant, plus long devant et derrière, à gros plis souples */
    const bas = a => top - .24 - .03 * Math.cos(2 * a) + .01 * Math.sin(3 * a + cote), chute = (a, y) => { const t = Math.max(0, (top - y) / .25); return rT + .026 + .064 * Math.pow(t, .8) + .011 * t * Math.sin(5 * a + cote); };
    const profil = (a, v) => { if (v < .1) return [rT - .022, top - .09 * (1 - v / .1)]; if (v < .4) { const t = (v - .1) / .3 * PI; return [rT + .002 - .024 * Math.cos(t), top + .03 * Math.sin(t)]; } const y = top + (bas(a) - top) * (v - .4) / .6; return [chute(a, y), y]; };
    const pR = (a, v, h = 0) => { const [r, y] = profil(a, v); return [Math.sin(a) * (r + h), y, zT + Math.cos(a) * (r + h)]; };
    const cuirs = [pirateNappe((u, v) => pR(-u * TAU, v), 76, 18, { ep: .02, ferme: true, couleur: (u, v, s, p) => { if (v < .16) return fois(R2, .6); const c = mele(R1, R2, .05 + .7 * bruit3(p.x * 6, p.y * 5, p.z * 6)); return mele(c, fois(R1, 1.7), .3 * Math.exp(-(((v - .28) / .1) ** 2)) + .2 * pas01(.55, .85, bruit3(p.x * 7 + 3, p.y * 7, p.z * 7))); } })];
    const sR = (a, y, h = .0105) => { const e = .01, r = chute(a, y), p = (chute(a, y + e) - chute(a, y - e)) / (2 * e), l = Math.hypot(1, p), n = [Math.sin(a) / l, -p / l, Math.cos(a) / l]; return [[Math.sin(a) * r + n[0] * h, y + n[1] * h, zT + Math.cos(a) * r + n[2] * h], n]; };
    const tour = d => serie(60, t => sR(t * TAU, bas(t * TAU) + d));
    const gal = [pirateGalon(tour(.022).slice(0, -1), .034, o.or, { ferme: true, motif: .028, h: .005 })];
    couture(k, tour(.05), o.fil, { pas: .026, r: .0045, d: .0005 });
    const t1 = serie(56, t => { const a = t * TAU; return surface(gaine, [Math.sin(a) * .6, .066, .1 + Math.cos(a) * .6], [-Math.sin(a), 0, -Math.cos(a)]); }); couture(k, t1, o.fil, { pas: .024, r: .0045, d: .002 });   // piqûre de la semelle
    { const a = vu * .88, [q, n] = sR(a, top - .112), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); // le crâne d'or terni sur le flanc du revers
      g.add(piece('orTerni', pirateCrane({ pas: .037, clair: o.orClair, sombre: '#1d1006', portee: .72 }).applyMatrix4(new THREE.Matrix4().makeScale(.13, .13, .11)).applyMatrix4(k.M.at(-1)))); k.tire(); }
    /* brides : lanières plates qui épousent la botte dans un plan penché (le point le plus haut devant), grosse boucle à ardillon */
    const ruban = (y0, pente, l, h, centre) => { const pt = (a, d) => { const A = [Math.sin(a), Math.cos(a)], y = y0 + d + pente * A[1] - (centre === .05 ? .02 * (1 - A[1]) : 0), z0 = centre ?? axe(y); const [q, n] = surface(gaine, [A[0] * .5, y, z0 + A[1] * .5], [-A[0], 0, -A[1]]); return [q.map((v, i) => v + n[i] * h), n]; };
      cuirs.push(pirateNappe((u, v) => pt(-u * TAU, (.5 - v) * l)[0], 60, 3, { ep: .012, ferme: true, couleur: (u, v, s, p) => mele(S1, fois(S1, 1.9), .1 + .5 * bruit3(p.x * 9, p.y * 9, p.z * 9)) })); return pt; };
    const boucle = ([q, n], L, H, rz, clous) => { const v = vers(n), c = (a, b, e = .012) => [[-a, -b + e], [-a + e, -b], [a - e, -b], [a, -b + e], [a, b - e], [a - e, b], [-a + e, b], [-a, b - e]]; k.pousse(q[0] + n[0] * .014, q[1] + n[1] * .014, q[2] + n[2] * .014, v.ry, 1, v.rx, rz);
      k.plaque('or', o.or, c(L, H), .012, 0, 0, 0, { trous: [c(L - .0155, H - .0155, .003)], bord: .0045 }); k.boite('or', o.orClair, .0095, H * 1.75, .01, 0, -H * .87, .005); k.boite('or', o.orClair, L * 1.4, .009, .009, L * .1, -.0045, .011);
      if (clous) for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.boule('or', o.orClair, .0085, x * (L - .01), y * (H - .01), .009, { n: 8 }); k.tire(); };
    boucle(ruban(.45, .012, .05, .006)(vu * .95, 0), .046, .042, 0, false);
    // bride du cou-de-pied : d'un bord de la semelle à l'autre, la grosse boucle devant
    { const pt = t => { const a = (t - .5) * 2 * 2.05, c = Math.cos(a), s = Math.sin(a), y = .114 + .136 * c, z = .017 + .113 * c; return surface(gaine, [s * .45, y + .28 * Math.max(0, c), z + .24 * c], [-s * .45, -.28 * Math.max(0, c), -.24 * c - .001]); }, ax = [0, .55, -.83];
      const bd = (u, v) => { const [q, n] = pt(u), e = (.5 - v) * .07; const w = ax.map((x, i) => x - n[i] * (ax[0] * n[0] + ax[1] * n[1] + ax[2] * n[2])), l = Math.hypot(...w); const p = q.map((x, i) => x + w[i] / l * e), [q2, n2] = surface(gaine, p.map((x, i) => x + n[i] * .05), n.map(x => -x)); return q2.map((x, i) => x + n2[i] * .008); };
      cuirs.push(pirateNappe((u, v) => bd(1 - u, v), 48, 4, { ep: .014, couleur: (u, v, s, p) => mele(S1, fois(S1, 1.9), .1 + .5 * bruit3(p.x * 9, p.y * 9, p.z * 9)) }));
      const [q, n] = pt(.5 + vu * .045); boucle([q, n], .066, .056, 0, true); }
    g.add(piece('cuirFin', fusion(cuirs))); g.add(piece('orTerni', fusion(gal))); g.add(monter(k)); return g;
  };
  if (o.seule) return une(o.seule, o.seule);
  const tout = new THREE.Group(); tout.add(une(1, 1));
  if (o.paire) { const b = une(-1, 1), Q = { x: .42, z: -.3, ry: .34, ...o.seconde }; b.position.set(Q.x, 0, Q.z); b.rotation.y = Q.ry; tout.add(b); }
  return tout;
}
