/* SABLIER : deux plateaux tournés reliés par des colonnes, une ampoule de verre à deux bulbes, du sable qui coule (tas en bas, entonnoir en haut,
   filet au col). Sobre en bois, ou riche en or : colonnes torsadées, gemmes sur les plateaux, sable qui luit, suspendu à une chaîne, étincelles.
   sablier({ cadre: 'bois' | 'metal', bois, metal, metalNom, clair, sable, sableClair, sableMat, haut, bas, colonnes, torsade, gemmes: [couleurs] | null,
             suspendu, chaine, gemmeHaut, etoiles, etoile, verre, opacite, rayon, hauteur })
   haut / bas : remplissage du bulbe du haut et du tas du bas (0 à 1). sableMat : 'platre' (mat) ou 'lumineux' (qui luit).
   Repère : debout, axe vertical en x = z = 0, dessous du plateau bas en y = 0. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { monter } from '../matieres.js';

const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .05, roughness: .03, clearcoat: 1, clearcoatRoughness: .02, transparent: true, opacity: op, depthWrite: false });
const TAU = Math.PI * 2;

export function sablier(P = {}) {
  const o = { cadre: 'bois', bois: '#5a3418', boisClair: '#7a4a26', metal: '#8f8a80', metalNom: 'acier', clair: '#c8c2b4', sable: '#d8892a', sableClair: '#f0b85a', sableMat: 'platre',
    haut: .55, bas: .45, colonnes: 3, torsade: false, gemmes: null, suspendu: false, chaine: 3, etoiles: 0, verre: '#e8f2fa', opacite: .26, rayon: .17, hauteur: .56, ...P };
  const k = new Kit(71); k.varie = .03;
  const R = o.rayon, H = o.hauteur, ep = R * .3, M = o.metalNom, mc = o.metal, cl = o.clair, riche = o.cadre !== 'bois';
  const Mp = riche ? M : 'bois', cp = riche ? mc : o.bois, cc = riche ? cl : o.boisClair;
  const yc = H / 2, Hb = H / 2 - ep - .008, Rb = R * .78, rn = R * .055;   // centre du col, demi-hauteur et rayon d'un bulbe, rayon du col
  // ---- plateaux tournés : tranche moulurée (une gorge, un tore), le haut est le reflet du bas ----
  const plateau = (y, s) => {
    const prof = riche
      ? [[.0005, 0], [R * .98, 0], [R * 1.04, ep * .12], [R * 1.04, ep * .3], [R * .98, ep * .38], [R * 1.02, ep * .55], [R * 1.02, ep * .7], [R * .9, ep * .78], [R * .84, ep], [R * .5, ep * 1.06], [.0005, ep * 1.06]]
      : [[.0005, 0], [R, 0], [R * 1.02, ep * .2], [R * 1.02, ep * .62], [R * .96, ep * .72], [R * .9, ep], [.0005, ep]];
    k.tour(Mp, cp, s > 0 ? prof : prof.map(([r, h]) => [r, -h]).reverse(), 48, 0, y, 0);
    if (riche) { k.tore(M, cl, R * 1.04, ep * .085, 0, y + s * ep * .21, 0, { rx: Math.PI / 2, n: 56 }); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; k.boule(M, cl, ep * .07, Math.sin(a) * R * 1.03, y + s * ep * .62, Math.cos(a) * R * 1.03, { n: 8 }); } }
    else for (const h of [.42]) k.tore('bois', o.boisClair, R * 1.02, ep * .07, 0, y + s * ep * h, 0, { rx: Math.PI / 2, n: 48 });
  };
  plateau(0, 1); plateau(H, -1);
  if (riche) for (const [r, e2] of [[R * .5, .008], [R * .78, .006]]) k.tore(M, cl, r, e2, 0, H + .001, 0, { rx: Math.PI / 2, n: 56 });   // filets ciselés sur le dessus
  // ---- colonnes : fuseau tourné (bois) ou torsade d'or (deux brins en hélice autour d'une âme) ----
  const Rc = R * .84, h0 = ep, h1 = H - ep;
  for (let i = 0; i < o.colonnes; i++) {
    const a = TAU * i / o.colonnes + Math.PI / 6, x = Math.sin(a) * Rc, z = Math.cos(a) * Rc, L = h1 - h0;
    if (o.torsade) {
      k.cyl(M, mc, R * .05, R * .05, L, 12, x, h0, z);
      for (const ph of [0, Math.PI]) { const pts = []; for (let j = 0; j <= 40; j++) { const t = j / 40, b = ph + t * TAU * 3.5; pts.push([x + Math.cos(b) * R * .058, h0 + L * t, z + Math.sin(b) * R * .058]); } k.tube(M, ph ? cl : mc, pts, R * .04, 120, 8); }
      for (const t of [0, 1]) { k.boule(M, cl, R * .085, x, h0 + L * t + (t ? -1 : 1) * R * .04, z, { n: 14, sy: .7 }); }
      k.boule(M, cl, R * .07, x, h0 + L / 2, z, { n: 12 });
    } else {
      const f = 1.45, p = [[.0005, 0], [R * .075 * f, 0], [R * .075 * f, .02], [R * .05 * f, .03], [R * .064 * f, .055], [R * .042 * f, .1], [R * .036 * f, L / 2], [R * .042 * f, L - .1], [R * .064 * f, L - .055], [R * .05 * f, L - .03], [R * .075 * f, L - .02], [R * .075 * f, L], [.0005, L]];
      k.tour('bois', o.boisClair, p, 14, x, h0, z);
    }
  }
  // ---- ampoule : profil d'un bulbe (r, y) du col au bouchon, lissé ----
  const demi = new THREE.SplineCurve([[rn, 0], [rn * 1.4, Hb * .06], [Rb * .5, Hb * .2], [Rb * .9, Hb * .42], [Rb, Hb * .62], [Rb * .86, Hb * .84], [Rb * .52, Hb * .97], [Rb * .4, Hb]].map(([r, y]) => new THREE.Vector2(r, y))).getPoints(40);
  const paroi = y => { y = Math.abs(y); for (let i = 1; i < demi.length; i++) if (demi[i].y >= y) { const a = demi[i - 1], b = demi[i], t = (y - a.y) / ((b.y - a.y) || 1); return a.x + (b.x - a.x) * t; } return demi.at(-1).x; };
  const profVerre = [[.0005, -Hb], ...demi.slice().reverse().map(v => [v.x, -v.y]), ...demi.slice(1).map(v => [v.x, v.y]), [.0005, Hb]];
  k.tour('verre', o.verre, profVerre, 48, 0, yc, 0);
  // bagues de métal qui tiennent l'ampoule aux plateaux
  for (const s of [-1, 1]) k.cyl(M, riche ? cl : mc, Rb * .48, Rb * .48, .03, 32, 0, s > 0 ? H - ep - .028 : ep - .002, 0);
  for (const s of [-1, 1]) k.tore(M, riche ? mc : cl, Rb * .48, .006, 0, s > 0 ? H - ep - .026 : ep + .026, 0, { rx: Math.PI / 2, n: 32 });
  // ---- sable : tas en bas, entonnoir en haut (il colle à la paroi), filet au col ----
  const SM = o.sableMat, sc = o.sable, e = .005, n = 40;
  const yb = -Hb + .012 + Hb * .72 * o.bas, pic = Hb * .26 * Math.max(.3, o.bas);   // niveau et pointe du tas
  const tas = [[.0005, -Hb + .012]]; for (let i = 0; i <= n; i++) { const y = -Hb + .012 + (yb - (-Hb + .012)) * i / n; tas.push([Math.max(.002, paroi(y) - e), y]); }
  for (let i = 1; i <= 12; i++) { const t = i / 12, r = tas.at(-1)[0] * (1 - t); tas.push([Math.max(.0005, r), yb + pic * (1 - (1 - t) ** 1.6)]); }
  k.tour(SM, sc, tas, 40, 0, yc, 0);
  const yt = .02 + (Hb * .8) * o.haut, creux = Hb * .2;   // niveau du haut, profondeur de l'entonnoir
  const ent = [[.0005, rn * 2]]; for (let i = 0; i <= n; i++) { const y = rn * 2 + (yt - rn * 2) * i / n; ent.push([Math.max(.002, paroi(y) - e), y]); }
  for (let i = 1; i <= 12; i++) { const t = i / 12, r = ent.at(-1)[0] * (1 - t); ent.push([Math.max(.0005, r), yt - creux * t * t]); }
  k.tour(SM, o.sableClair, ent, 40, 0, yc, 0);
  k.cyl(SM, o.sableClair, rn * .5, rn * .5, rn * 2 + (-yb - pic) + .004, 8, 0, yc + yb + pic - .004, 0);
  // ---- reflets posés sur le verre ----
  for (const s of [-1, 1]) {
    const pts = []; for (let i = 0; i <= 10; i++) { const y = s * Hb * (.4 + .3 * i / 10), a = -.3; const r = paroi(y) + .003; pts.push([Math.sin(a) * r, yc + y, Math.cos(a) * r]); }
    k.tube('lumineux', '#eef6ff', pts, .004, 20, 6);
  }
  // ---- riche : gemmes serties dans la tranche des plateaux ----
  if (o.gemmes) for (const y of [ep * .55, H - ep * .55]) for (let i = 0; i < o.colonnes; i++) {
    const a = TAU * i / o.colonnes + Math.PI / 6 + Math.PI / o.colonnes, c = o.gemmes[i % o.gemmes.length], x = Math.sin(a) * R * 1.03, z = Math.cos(a) * R * 1.03;
    k.pousse(x, y, z, a); k.tore(M, cl, R * .1, R * .022, 0, 0, 0, { n: 18 }); k.boule('gemme', c, R * .085, 0, 0, R * .015, { n: 7, sz: .7 }); k.tire();
  }
  // ---- suspendu : fleuron, anneau et quelques maillons ----
  let yh = H + ep * .06;
  if (o.suspendu) {
    k.tour(M, mc, [[.0005, 0], [R * .26, 0], [R * .28, .012], [R * .16, .03], [R * .1, .045], [.0005, .05]], 24, 0, yh, 0);
    let yg = yh + .05; if (o.gemmeHaut) { k.tore(M, cl, .02, .006, 0, yg + .004, 0, { rx: Math.PI / 2, n: 18 }); k.boule('gemme', o.gemmeHaut, .024, 0, yg + .022, 0, { n: 7 }); yg += .044; }
    k.tore(M, cl, .026, .008, 0, yg + .025, 0, { n: 24 });
    for (let i = 0; i < o.chaine; i++) k.tore(M, i % 2 ? cl : mc, .022, .0068, 0, yg + .068 + i * .038, 0, { ...(i % 2 ? {} : { ry: Math.PI / 2 }), n: 16 });
    k.tore(M, mc, .042, .01, 0, yg + .068 + o.chaine * .038 + .024, 0, { n: 28 });
  }
  // ---- étincelles autour (le légendaire luit) ----
  if (o.etoiles) {
    const r = k.r, sc2 = o.etoile || o.sableClair;
    const pos = [[R * 1.42, H * .74, .02, .056], [-R * 1.4, H * .3, .04, .042], [R * 1.3, H * .2, -.02, .032], [-R * 1.3, H * .84, 0, .03], [R * 1.6, H * .48, 0, .024]];
    pos.slice(0, o.etoiles).forEach(([x, y, z, s]) => { k.plaque('lumineux', sc2, etoile(s, s * .2, 4), .004, x, y, z, { rz: r(-.2, .2) }); });
  }
  const g = monter(k); for (const m of g.children) if (m.name === 'verre') m.material = matVerre(o.opacite);
  return g;
}
