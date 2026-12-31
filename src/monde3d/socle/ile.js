/* ÎLE FLOTTANTE. Repère : x de gauche à droite (sens de la route), z vers le joueur, y en haut. La route est à y ≈ 0.
   const ile = creerIle({ graine, rx, rz, relief, sol, plats, rivieres, lacs, palette })
   ile.groupe        : tout y est accroché (il lévite)
   ile.hauteur(x,z)  : altitude du sol        ile.dedans(x,z) : 1 au centre, 0 au bord, <0 dehors
   ile.route.point(t), .tangente(t), .dist(x,z), .largeur     ile.cases : [{x,y,z}] emplacements des socles de jeu
   ile.reserver(x,z,r) puis ile.libre(x,z,r)  : pour que les arbres évitent les bâtiments ; ile.occupe(x,z,r) : bâtiments seuls
   Facultatif : lianes (1), racines (1), filons (1), levre (1) dosent l'habillage du dessous ; il suit le sol du bord
   Facultatif : contour(a, r) retouche le contour de l'île : reçoit l'angle a et le rayon relatif r du bord (≈ 1) et rend le nouveau rayon
   (herbe : lianes et mousse ; neige : glaçons ; sable et roche : falaise nue). palette.cristal colore les filons. */
import { THREE, borne, mix, lisse, fbm, bruit, cellule, distPolyligne, lisserPoints, coul, hasard, hach, allege, retenu } from './outils.js';
import { enrichir, mat } from './matieres.js';
import { respire } from './respire.js';
import { deja, releve } from './releve.js';
export const PALETTE = { herbe: '#577f2c', herbe2: '#8a9c3a', foret: '#4b4a26', terre: '#8a6340', roche: '#8f8078', roche2: '#5f5568', sable: '#dcb877', neige: '#f1f5ff', dalle: '#a89a84', pave: '#b89c70', mousse: '#5d8a3a', cristal: '#7fd0ff' };
const touche = (P, x, z, r) => { for (let i = 0; i < P.length; i++) { const p = P[i], a = p[0] - x, b = p[1] - z, d = p[2] + r; if (d > 0 && a * a + b * b < d * d) return true; } return false; };
export async function creerIle(o = {}) {
  await respire(); const { graine = 1, rx = 22, rz = 14, bosses = .5, profondeur = 11, relief = () => 0, sol = null, plats = [], rivieres = [], lacs = [], amplitude = 2.3, ondes = 2, largeurRoute = 2, nbCases = 6, routeZ = 0, lianes = 1, racines = 1, filons = 1, levre = 1, contour = null } = o, palette = { ...PALETTE, ...o.palette };
  await respire(); const g = graine * 13.7, bord = (x, z) => { const a = Math.atan2(z / rz, x / rx), c = Math.cos(a), s = Math.sin(a), b = 1 + .2 * (fbm(c * 1.7 + g, s * 1.7 + g, 3) - .5) + .07 * (bruit(c * 7 + g, s * 7) - .5) - .05 * Math.abs(c) ** 6; return contour ? contour(a, b) : b; }, ro = retenu((x, z) => Math.hypot(x / rx, z / rz) / bord(x, z));
  await respire(); const xb = rx * .985, zr = x => routeZ + amplitude * Math.sin(x / rx * Math.PI * ondes) * (1 - .55 * Math.abs(x / rx) ** 4), pr = Array.from({ length: 90 }, (_, i) => { const x = mix(-xb, xb, i / 89); return [x, zr(x)]; });
  const lon = pr.reduce((l, p, i) => (l.push(i ? l[i - 1] + Math.hypot(p[0] - pr[i - 1][0], p[1] - pr[i - 1][1]) : 0), l), []);
  /* Distance à la route [distance, chemin parcouru] : même résultat que distPolyligne, mais on ne regarde que les tronçons voisins */
  await respire(); const dRoute = retenu((x, z) => { const pas = 2 * xb / 89, xc = borne(x, -xb, xb); let m = Math.hypot(x - xc, z - zr(xc)) + .05, s = 0; const i0 = Math.max(0, Math.floor((x - m + xb) / pas) - 1), i1 = Math.min(88, Math.ceil((x + m + xb) / pas) + 1); m = 1e9; for (let i = Math.min(i0, 88); i <= Math.max(i1, 0); i++) { const a = pr[i], b = pr[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = borne(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < m) { m = d; s = mix(lon[i], lon[i + 1], t); } } return [m, s]; });
  await respire(); const courbe = new THREE.CatmullRomCurve3(pr.map(p => new THREE.Vector3(p[0], 0, p[1])));
  await respire(); const RV = rivieres.map(r => { const trace = lisserPoints(r.pts, 80), xs = trace.map(p => p[0]), zs = trace.map(p => p[1]); return { largeur: 1.6, creux: .7, ...r, trace, boite: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)], alt: k => { const n = r.pts.length - 1, i = Math.min(n - 1, k * n | 0), f = k * n - i; return mix(r.pts[i][2] ?? 0, r.pts[i + 1][2] ?? 0, f); } }; });
  await respire(); const pres = (v, x, z, m) => x > v.boite[0] - m && x < v.boite[1] + m && z > v.boite[2] - m && z < v.boite[3] + m;
  const brut = (x, z) => .1 + bosses * 2 * (fbm(x * .1 + g, z * .1 + g) - .45) + relief(x, z), PL = plats.map(p => ({ marge: 1.5, ...p, h: p.h ?? Math.max(.1, brut(p.x, p.z)) }));
  await respire(); const hauteur = retenu((x, z) => {
    let h = brut(x, z); const r = ro(x, z);
    for (const p of PL) { const d = Math.hypot(x - p.x, z - p.z), w = 1 - lisse(p.r, p.r + p.marge, d); h = mix(h, p.h, w); }
    const dr = Math.abs(z - zr(x)) > 9 ? 9 : dRoute(x, z)[0]; h = mix(h, .08, 1 - lisse(largeurRoute * .55, largeurRoute * 1.7, dr));
    for (const v of RV) { if (!pres(v, x, z, v.largeur * 2.2)) continue; const [d, k] = distPolyligne(v.trace, x, z), a = v.alt(k); if (d < v.largeur * 2.2) h = mix(h, Math.min(h, a + .12), 1 - lisse(v.largeur * .5, v.largeur * 2.2, d)) - v.creux * (1 - lisse(v.largeur * .28, v.largeur * .62, d)); }
    for (const l of lacs) { const q = Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) + .12 * (bruit(x * .7, z * .7) - .5); h = mix(h, (l.y ?? 0) + .1, 1 - lisse(1, 1.5, q)); h -= (l.creux ?? 1) * (1 - lisse(.55, 1.02, q)); }
    return h - .55 * lisse(.9, 1, r) ** 2;
  });
  await respire(); const distEau = (x, z) => Math.min(9, ...RV.map(v => pres(v, x, z, 9 + v.largeur) ? distPolyligne(v.trace, x, z)[0] - v.largeur * .55 : 9), ...lacs.map(l => (Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) - 1.05) * Math.min(l.rx, l.rz)));
  const palNom = ['herbe', 'foret', 'terre', 'roche', 'sable', 'neige', 'dalle', 'pave'];
  function poids(x, z, h, pente) { // mélange des sols : le reste va à l'herbe
    const w = [0, 0, 0, 0, 0, 0, 0, 0], r = ro(x, z), dr = dRoute(x, z)[0];
    const s = sol ? sol(x, z, h, pente) || {} : {}; let t = 0; for (const [k, v] of Object.entries(s)) { const i = palNom.indexOf(k); if (i > 0) { w[i] += v; t += v; } }
    w[3] += lisse(.55, 1.15, pente) + .5 * lisse(.95, 1, r) * bruit(x * 2, z * 2); w[2] += .9 * (1 - lisse(largeurRoute * .5, largeurRoute * .95, dr));
    for (const v of RV) if (pres(v, x, z, v.largeur)) w[4] += .8 * (1 - lisse(v.largeur * .5, v.largeur * .95, distPolyligne(v.trace, x, z)[0])); for (const l of lacs) w[4] += 1 - lisse(1, 1.25, Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz));
    const p = 1 - lisse(largeurRoute * .42, largeurRoute * .5, dr); if (p > 0) { for (let i = 0; i < 7; i++) w[i] *= 1 - p; w[7] = p; }
    t = w.reduce((a, b) => a + b, 0); if (t > 1) for (let i = 0; i < 8; i++) w[i] /= t; else w[0] += 1 - t; return w;
  }
  await respire(); const noye = (x, z, h) => RV.some(v => { if (!pres(v, x, z, v.largeur)) return false; const [d, k] = distPolyligne(v.trace, x, z); return d < v.largeur * .66 && v.alt(k) - .18 > h; }) || lacs.some(l => Math.hypot((x - l.x) / l.rx, (z - l.z) / l.rz) < 1.13 && (l.y ?? 0) - .14 > h);
  /* Sol vu par le shader : poids sans la route (elle est dessinée au pixel près grâce à aS3 : écart signé à l'axe, chemin, distance à l'eau, bord) */
  function sommetSol(x, z, h, pe, C1, C2, C3) {
    const w = poids(x, z, h, pe), [d, s] = dRoute(x, z), t = 1 - w[7]; if (t < .98) { const u = t < .02 ? 0 : 1 / t; for (let i = 0; i < 7; i++) w[i] *= u; if (!u) w[2] = 1; }
    w[2] *= .34; C1.push(w[0], w[1], w[2], w[3]); C2.push(w[4], w[5], w[6]); const e = distEau(x, z); C3.push(z > zr(x) ? d : -d, s, e < -.1 && !noye(x, z, h) ? -.1 : e, ro(x, z)); // un lit à sec n'a ni reflets ni fond de galets
  }
  await respire(); const rayon = a => { const c = Math.cos(a), s = Math.sin(a); return bord(c * rx, s * rz); }, courbure = largeurRoute * .5, groupe = new THREE.Group(), fait = await deja('ile'); let terrain, dessous;
  if (fait) ({ terrain, dessous } = remonter(groupe, fait, palette, courbure, filons)); else {
  /* --- dessus --- */
  await respire(); const al = allege(), NR = al ? 50 : 94, NA = al ? 170 : 310, P = [], C1 = [], C2 = [], C3 = [], I = [];
  await respire(); for (let i = 0; i <= NR; i++) { await respire(); for (let j = 0; j <= NA; j++) { const a = j / NA * Math.PI * 2, r = (i / NR) ** .85 * rayon(a), x = Math.cos(a) * rx * r, z = Math.sin(a) * rz * r, h = hauteur(x, z), e = .18, pe = Math.hypot(hauteur(x + e, z) - h, hauteur(x, z + e) - h) / e; P.push(x, h, z); sommetSol(x, z, h, pe, C1, C2, C3); if (i < NR && j < NA) { const k = i * (NA + 1) + j, m = k + NA + 1; I.push(k, k + 1, m, k + 1, m + 1, m); } } }
  await respire(); const matS = matSol(palette, courbure); terrain = maille(P, C1, C2, C3, I, NR, NA, matS); terrain.name = 'terrain';
  /* --- tour de l'île : position, sens du dehors, nature du sol --- */
  await respire(); const NT = 360, tour = []; for (let i = 0; i < NT; i++) { if (!(i & 31)) await respire(); tour.push(((_, i) => { const a = i / NT * 6.28318531, R = rayon(a), x = Math.cos(a) * rx * R, z = Math.sin(a) * rz * R, y = hauteur(x, z), l = Math.hypot(Math.cos(a) / rx, Math.sin(a) / rz), w = poids(x, z, y, 0), xi = x * .96, zi = z * .96, wi = poids(xi, zi, hauteur(xi, zi), 0); return { a, x, z, y, nx: Math.cos(a) / rx / l, nz: Math.sin(a) / rz / l, vert: borne(wi[0] + wi[1] + .5 * wi[2] + wi[7]), neige: borne(wi[5] * 1.3), eau: distEau(x, z), w }; })(0, i)); }
  await respire(); const surTour = a => tour[((Math.round(a / 6.28318531 * NT) % NT) + NT) % NT], parcours = tour.reduce((l, p, i) => { const q = tour[(i + 1) % NT]; l.push(l.at(-1) + Math.hypot(q.x - p.x, q.z - p.z)); return l; }, [0]), perimetre = parcours.at(-1);
  await respire(); const enLong = d => { d = ((d % perimetre) + perimetre) % perimetre; let i = 0; while (parcours[i + 1] < d) i++; const f = (d - parcours[i]) / (parcours[i + 1] - parcours[i]), p = tour[i], q = tour[(i + 1) % NT], m = k => mix(p[k], q[k], f); return { x: m('x'), z: m('z'), y: m('y'), nx: m('nx'), nz: m('nz'), vert: m('vert'), neige: m('neige'), eau: m('eau'), a: p.a + f * 6.28318531 / NT }; };
  await respire(); groupe.add(terrain);
  /* --- lèvre : le sol déborde du bord et retombe en franges inégales --- */
  await respire(); if (levre) {
    const NL = al ? 420 : 1150, L = 6, P = [], C1 = [], C2 = [], C3 = [], I = [];
    for (let i = 0; i <= L; i++) { for (let j = 0; j <= NL; j++) {
      if (!(j & 255)) await respire();
      const jj = j % NL, a = jj / NL * 6.28318531, R = rayon(a), X = Math.cos(a) * rx * R, Z = Math.sin(a) * rz * R, T = surTour(a), sec = 1 - lisse(.0, .7, T.eau), v = Math.max(T.vert, T.neige), dent = hach(jj, 5) * .5 + bruit(a * 60 + g, 3), ep = (.12 + .3 * bruit(a * 11 + g, 1)) * (1 - .85 * sec) * levre, len = (.16 + .75 * fbm(a * 5 + g, 7) ** 1.5 + .34 * dent * v) * mix(.5, 1, v) * (1 - .9 * sec) * levre;
      const [of, dy] = [[-.75, -.03], [-.3, .035], [ep * .55, .03], [ep, -.13], [ep * .92, -.13 - len * .55], [ep * .5 + .02, -.13 - len], [-.45, -.3]][i], x = X + T.nx * of, z = Z + T.nz * of, y = (i < 2 ? hauteur(x, z) : hauteur(X, Z)) + dy;
      P.push(x, y, z); sommetSol(X - T.nx * .3, Z - T.nz * .3, y, 0, C1, C2, C3); C3[C3.length - 1] = i < 3 ? .99 : 1 + (i === 3 ? .1 : i === 4 ? .5 : 1);
      if (i < L && j < NL) { const k = i * (NL + 1) + j, m = k + NL + 1; I.push(k, k + 1, m, k + 1, m + 1, m); }
    } }
    const m = maille(P, C1, C2, C3, I, L, NL, matS); m.name = 'levre'; m.castShadow = false; groupe.add(m);
  }
  /* --- dessous : noyau sombre, orgues de roche en blocs, cônes pendants --- */
  await respire(); const h1 = hasard(graine * 53 + 7), cR = coul(palette.roche), cR2 = coul(palette.roche2), cM = coul(palette.mousse), cN = coul(palette.neige), D = { p: [], n: [], c: [] };
  const fond = (x, z) => { const e = borne(1 - ro(x, z)), a = Math.atan2(z / rz, x / rx), fal = 3.9 + 2.7 * fbm(Math.cos(a) * 3 + g, Math.sin(a) * 3 + g); return -(fal + (profondeur - fal) * (1 - (1 - e) ** 2.1)); }; // sans les cônes
  const cone = (x, z) => { const [s, , id] = cellule(x * .27 + g, z * .27 + g); return (1 - lisse(0, .66, s)) ** 1.25 * (1.6 + 4.6 * id); };
  await respire(); { // noyau
    const MR = al ? 12 : 24, MA = al ? 60 : 120, k0 = new THREE.Color(), pt = []; for (let i = 0; i <= MR; i++) for (let j = 0; j <= MA; j++) { if (!j) await respire(); const a = (j % MA) / MA * 6.28318531, T = surTour(a), R = rayon(a), q = i / MR, f = Math.min(1, q / .3), t = Math.max(0, (q - .3) / .7), r = 1 - t ** 1.1, X = (Math.cos(a) * rx * R - T.nx * (.45 + .5 * f)) * r, Z = (Math.sin(a) * rz * R - T.nz * (.45 + .5 * f)) * r, yh = hauteur(Math.cos(a) * rx * R, Math.sin(a) * rz * R) - .3, b = fond(X, Z) + 1.1 - .55 * cone(X, Z); pt.push([X, mix(yh, b, i <= MR * .3 ? f ** 1.2 : 1), Z]); }
    const V = i => new THREE.Vector3(...pt[i]), n = new THREE.Vector3(), u = new THREE.Vector3(); for (let i = 0; i < MR; i++) for (let j = 0; j < MA; j++) { if (!j) await respire(); const k = i * (MA + 1) + j, m = k + MA + 1; for (const t of [[k, k + 1, m], [k + 1, m + 1, m]]) { const [A, B, C] = t.map(V); n.subVectors(B, A).cross(u.subVectors(C, A)).normalize(); k0.copy(cR).lerp(cR2, borne(.35 - A.y / profondeur * .8)).multiplyScalar(.5); for (const q of [A, B, C]) { D.p.push(q.x, q.y, q.z); D.n.push(n.x, n.y, n.z); D.c.push(k0.r, k0.g, k0.b); } } }
  }
  await respire(); const teinteur = (T, id) => { const tm = new THREE.Color(), mo = lisse(.36, .62, fbm(T.x * .45 + g, T.z * .45 + 5)) * T.vert, long = 1 + 3.2 * bruit(T.x * .9 + 3, T.z * .9 + g); return (y, bl, joint, dessus) => { const d = T.y - y; tm.copy(cR).lerp(cR2, borne(.05 + d / profondeur * .85 + .5 * (id - .5) + .2 * (hach(bl, id * 77) - .5))).multiplyScalar((.8 + .36 * hach(bl, id * 31, 2)) * (joint ? .6 : 1)); tm.lerp(cM, borne((dessus ? .95 * Math.max(T.vert, 0) : (.35 + .5 * hach(bl, id * 13)) * mo * (1 - lisse(long * .35, long, d + 1.2 * (hach(bl, id * 9) - .5)))))); if (T.neige > .1) tm.lerp(cN, dessus ? T.neige : .5 * T.neige * (1 - lisse(.2, 1.1, d))); return tm; }; };
  await respire(); const amas = d => fbm(Math.cos(d / perimetre * 6.28318531) * 4.2 + g, Math.sin(d / perimetre * 6.28318531) * 4.2 + 3, 2); // faisceaux longs et courts
  await respire(); for (const [ret, pas, ray, plus, saut] of [[0, .7, .56, -.5, 1.7], [.6, .86, .66, 1.1, .6], [1.45, 1.05, .76, 2.1, .3]]) for (let d = h1() * pas; d < perimetre; d += pas * h1(.75, 1.25)) { // trois rangs d'orgues au bord
    const T = enLong(d), id = h1(), gros = h1() < .16 ? 1.45 : 1, lo = 2.9 * lisse(.34, .72, amas(d)) - .9, surplomb = ret < .1 ? .34 * h1() ** 2 : 0, chute = 1 - lisse(.1, .9, T.eau), of = ret + h1(-.12, .12) - surplomb * (1 - chute), x = T.x - T.nx * of, z = T.z - T.nz * of, R = ray * h1(.72, 1.2) * gros, haut = Math.min(T.y, hauteur(x - T.nx * R, z - T.nz * R)) - .16 - (ret < .1 ? saut * .6 * h1() ** 3 : ret < 1 ? .36 : 2.4), bas = Math.min(haut - 1.3, fond(x - T.nx * .8, z - T.nz * .8) * h1(.78, 1.08) - plus - lo - .8 * cone(x, z) * (ret < .1 ? .6 : 1));
    colonne(D, h1, { x, z, haut, bas, rayon: R, cotes: h1() < .5 ? 6 : 5, bloc: (ret > 1 ? 1.4 : 1) * gros, simple: ret > .3, effile: h1(.12, .5), droit: .45, decale: .07, teint: teinteur({ ...T, x, z, y: T.y }, id) });
  }
  await respire(); const pasI = 1.5; let ligne = 0; await respire(); for (let z = -rz * 1.1; z < rz * 1.1; z += pasI * .86, ligne++) for (let x = -rx * 1.1 + (ligne % 2) * pasI / 2; x < rx * 1.1; x += pasI) { await respire(); // le ventre
    const X = x + h1(-.36, .36), Z = z + h1(-.36, .36), id = h1(), e = 1 - ro(X, Z); if (e * rz < 1.75) continue; const b = fond(X, Z) - cone(X, Z) - .9 * id, hautV = b + 1.8 + .7 * cone(X, Z) + 1.2 * h1();
    colonne(D, h1, { x: X, z: Z, haut: Math.min(-1.2, hautV), bas: b, rayon: h1(.74, 1.1), cotes: 5, bloc: 1.5, effile: h1(.12, .4), decale: .1, simple: true, teint: teinteur({ x: X, z: Z, y: 0, vert: 0, neige: 0 }, id) });
  }
  /* --- ce qui pend : lianes, racines, glaçons, cristaux --- */
  await respire(); const Fe = { p: [], n: [], c: [] }, Gl = { p: [], n: [], c: [] }, k0 = new THREE.Color(), k1 = new THREE.Color();
  await respire(); for (let q = 0; q < 46 * lianes; q++) { const T0 = enLong(h1() * perimetre); if (T0.vert < .45 || T0.eau < .5 || h1() > T0.vert) continue; const n = (2 + h1() * 4 | 0) * (al ? .5 : 1), d0 = parcours[Math.round(T0.a / 6.28318531 * NT) % NT], lm = h1(1.2, 4.4); for (let i = 0; i < n; i++) liane(Fe, h1, enLong(d0 + h1(-1.1, 1.1)), lm * h1(.45, 1.1), k0.copy(cM).offsetHSL(h1(-.03, .02), h1(-.05, .1), h1(-.07, .05))); }
  await respire(); for (let q = 0; q < 34 * racines; q++) { const T = enLong(h1() * perimetre); if (T.vert < .5 || T.eau < .5) continue; const l = h1(1.2, 3.4), s = h1(-.5, .5), pts = []; for (let i = 0; i <= 7; i++) { const t = i / 7, of = .1 + .24 * Math.sin(t * 2.2) + .05 * Math.sin(t * 9 + q), la = s * t + .1 * Math.sin(t * 7 + q * 2); pts.push([T.x + T.nx * of - T.nz * la, T.y - .2 - l * t ** 1.15, T.z + T.nz * of + T.nx * la]); } effileTube(Fe, pts, h1(.035, .07), .008, 5, k0.set('#7d5a3e').offsetHSL(0, 0, h1(-.05, .04))); }
  await respire(); for (let q = 0; q < 260; q++) { const T = enLong(h1() * perimetre); if (T.neige < .4 || T.eau < .4 || h1() > T.neige) continue; const l = h1(.25, 1.5) * h1(.5, 1), of = h1(.02, .3); effileTube(Gl, [[T.x + T.nx * of, T.y - .1, T.z + T.nz * of], [T.x + T.nx * of, T.y - .1 - l * .5, T.z + T.nz * of], [T.x + T.nx * of, T.y - .15 - l, T.z + T.nz * of]], .05 + .045 * l, .004, 6, k0.set('#cfe9ff')); }
  await respire(); if (filons) for (let q = 0; q < 9; q++) { const T = enLong((q + h1(.1, .9)) / 9 * perimetre); if (T.eau < 1.2) continue; const y = T.y - h1(1.6, 3.6), n = 6 + h1() * 4 | 0, s = h1(.6, 1.05); k1.set(palette.cristal); for (let i = 0; i < n; i++) { const la = h1(-.5, .5) * s, dy = h1(-.45, .45) * s, L = h1(.45, 1.1) * s, dx = T.nx + h1(-.5, .5), dz = T.nz + h1(-.5, .5), up = h1(-.75, .55), l = Math.hypot(dx, dz, up), b = [T.x - T.nx * .12 - T.nz * la, y + dy, T.z - T.nz * .12 + T.nx * la], u = [dx / l, up / l, dz / l], R = .17 * s * h1(.6, 1.25), at = t => b.map((v, j) => v + u[j] * t); effileTube(D, [at(0), at(L * .72), at(L)], R, 0, 6, k0.copy(k1).offsetHSL(h1(-.02, .02), 0, h1(-.08, .08)).multiplyScalar(1.05), true); } }
  await respire(); for (const [L, m, nom] of [[Fe, 'feuille', 'lianes'], [Gl, 'cristal', 'glacons']]) if (L.p.length) { const o = new THREE.Mesh(geo(L), mat(m)); o.name = nom; o.receiveShadow = true; groupe.add(o); }
  dessous = new THREE.Mesh(geo(D), matRoche(palette, filons)); dessous.receiveShadow = true; dessous.name = 'dessous'; groupe.add(dessous); // le terrain lui fait déjà de l'ombre
  releve('ile', () => groupe.children.map(o => ({ nom: o.name, index: o.geometry.index?.array, formes: Object.entries(o.geometry.attributes).map(([n, a]) => [n, a.array, a.itemSize]) })));
  }
  const pris = [], point = t => { const p = courbe.getPointAt(borne(t)); p.y = hauteur(p.x, p.z); return p; };
  await respire(); const ile = {
    groupe, terrain, dessous, palette, graine, rx, rz, rivieres: RV, lacs, plats: PL, hauteur, poids, dedans: (x, z) => 1 - ro(x, z), bord: a => { const R = rayon(a), x = Math.cos(a) * rx * R, z = Math.sin(a) * rz * R; return new THREE.Vector3(x, hauteur(x, z), z); },
    route: { largeur: largeurRoute, point, tangente: t => courbe.getTangentAt(borne(t)), dist: (x, z) => dRoute(x, z)[0] }, cases: Array.from({ length: nbCases }, (_, i) => point(mix(.07, .93, i / (nbCases - 1)))),
    distEau, reserver: (x, z, r) => pris.push([x, z, r]), occupe: (x, z, r = .3) => touche(pris, x, z, r), pente: (x, z) => { const h = hauteur(x, z), e = .2; return Math.hypot(hauteur(x + e, z) - h, hauteur(x, z + e) - h) / e; },
    libre: (x, z, r = .5) => ro(x, z) < 1 - r / Math.min(rx, rz) && ile.route.dist(x, z) > largeurRoute * .55 + r && !touche(pris, x, z, r) && ile.distEau(x, z) > r * .6,
  };
  await respire(); for (const p of PL) if (p.reserve !== false) ile.reserver(p.x, p.z, p.r);
  return ile;
}
/* Colonne de roche taillée en blocs superposés. L = { p, n, c } reçoit les triangles ; r = hasard() ; teint(y, bloc, joint, dessus) rend une couleur. */
export function colonne(L, r, { x = 0, z = 0, haut = 1, bas = 0, rayon = .5, cotes = 6, bloc = .9, effile = .35, decale = .08, biseau = .06, simple = false, droit = 0, teint }) {
  const a0 = r(0, 6.28), F = Array.from({ length: cotes }, (_, i) => { const a = a0 + (i + r(-.26, .26)) / cotes * 6.28318531, k = r(.84, 1.12); return [Math.cos(a) * k, Math.sin(a) * k]; }), H = haut - bas, A = [], s = y => { const t = (haut - y) / H; return 1 - (1 - effile) * lisse(droit, 1, t) ** 1.3; };
  const al = allege(); if (al) simple = true; let y = haut, n = 0; while (y > bas + .01) { let h = bloc * r(.5, 1.45); if (y - h - bas < bloc * .4) h = y - bas; const e = rayon * r(.9, 1.07), dx = n ? r(-decale, decale) : 0, dz = n ? r(-decale, decale) : 0, b = Math.min(biseau, h * .3); if (!al || n % 2 === 0) A.push([y, s(y) * e * .86, dx, dz, n, 1], [y - b, s(y) * e, dx, dz, n, 0]); if (!simple) A.push([y - h + b * .7, s(y - h) * e, dx, dz, n, 0]); y -= h; n++; }
  A.push([bas, s(bas) * rayon * .7, 0, 0, n, 1]); const V = (a, i) => [x + a[2] + F[i % cotes][0] * a[1], a[0], z + a[3] + F[i % cotes][1] * a[1]];
  const tri = (a, b, c, ca, cb, cc, nx, ny, nz) => { L.p.push(...a, ...b, ...c); L.n.push(nx, ny, nz, nx, ny, nz, nx, ny, nz); L.c.push(...ca, ...cb, ...cc); }, T = (a, dessus) => { const c = teint(a[0], a[4], a[5], dessus); return [c.r, c.g, c.b]; };
  const normale = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx, l = Math.hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; };
  for (let k = 0; k + 1 < A.length; k++) { const a = A[k], b = A[k + 1], ca = T(a), cb = T(b); for (let i = 0; i < cotes; i++) { const p = V(a, i), q = V(a, i + 1), u = V(b, i), v = V(b, i + 1), N = normale(p, v, u); tri(p, v, u, ca, cb, cb, ...N); tri(p, q, v, ca, ca, cb, ...N); } }
  const h = A[0], cd = T(h, true), o = [x, haut + rayon * .1, z], f = A.at(-1), cf = T(f), w = [x + r(-.1, .1), bas - f[1] * .8, z + r(-.1, .1)]; for (let i = 0; i < cotes; i++) { const p = V(h, i), q = V(h, i + 1), u = V(f, i), v = V(f, i + 1); tri(o, q, p, cd, cd, cd, ...normale(o, q, p)); tri(u, v, w, cf, cf, cf, ...normale(u, v, w)); }
}
/* Tube effilé le long de points [[x,y,z],…], ajouté à L ; facettes = arêtes vives (cristaux) */
export function effileTube(L, pts, r0, r1, cotes, c, facettes = false) {
  const V = pts.map(p => new THREE.Vector3(...p)), R = [], N = [], ref = new THREE.Vector3(), t = new THREE.Vector3(), u = new THREE.Vector3(), w = new THREE.Vector3();
  V.forEach((p, i) => { t.subVectors(V[Math.min(V.length - 1, i + 1)], V[Math.max(0, i - 1)]).normalize(); ref.set(0, 0, 1); if (Math.abs(t.z) > .8) ref.set(1, 0, 0); u.crossVectors(t, ref).normalize(); w.crossVectors(t, u); const r = facettes ? (i === V.length - 1 ? r1 : r0 * (i ? 1 : .75)) : mix(r0, r1, i / (V.length - 1)); for (let j = 0; j < cotes; j++) { const a = j / cotes * 6.28318531, d = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w, Math.sin(a)); N.push(d); R.push(p.clone().addScaledVector(d, r)); } });
  const met = (a, b, d) => { let n; if (facettes) { n = R[b].clone().sub(R[a]).cross(R[d].clone().sub(R[a])).normalize(); } for (const i of [a, b, d]) { const q = R[i], m = n || N[i]; L.p.push(q.x, q.y, q.z); L.n.push(m.x, m.y, m.z); L.c.push(c.r, c.g, c.b); } };
  for (let i = 0; i + 1 < V.length; i++) for (let j = 0; j < cotes; j++) { const a = i * cotes + j, b = i * cotes + (j + 1) % cotes; met(a, a + cotes, b); met(b, a + cotes, b + cotes); }
}
function liane(L, r, T, l, c) { // tige qui retombe, feuilles par paires de plus en plus petites
  const of0 = r(.12, .4), ph = r(0, 6), la0 = r(-.1, .1), am = r(.03, .14), at = t => { const of = of0 * (1 - .35 * t) + .05 * Math.sin(t * l * 2.5 + ph), la = la0 + am * Math.sin(t * l * 1.7 + ph); return [T.x + T.nx * of - T.nz * la, T.y - .08 - l * t, T.z + T.nz * of + T.nx * la]; }, n = Math.max(3, l / .14 | 0), nx = T.nx, nz = T.nz;
  const f = (a, b, d, k) => { L.p.push(...a, ...b, ...d); for (const q of k) { L.n.push(nx * .8, .6, nz * .8); L.c.push(c.r * q, c.g * q, c.b * q); } };
  for (let i = 0; i < n; i += 3) { const a = at(i / n), b = at(Math.min(1, (i + 3) / n)), e = .014; f([a[0] - nz * e, a[1], a[2] + nx * e], b, [a[0] + nz * e, a[1], a[2] - nx * e], [.45, .45, .45]); }
  for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), s = (.21 - .1 * t) * r(.7, 1.25), sens = i % 2 ? 1 : -1, a = r(.5, 1.3) * sens, dx = -nz * Math.sin(a) + nx * .35, dz = nx * Math.sin(a) + nz * .35, dy = -Math.cos(a) * .8 - .15, b = [p[0] + dx * s, p[1] + dy * s, p[2] + dz * s], m = [(p[0] + b[0]) / 2 + nx * .03, (p[1] + b[1]) / 2, (p[2] + b[2]) / 2 + nz * .03], w = s * .34, px = -nz * Math.cos(a) * w, pz = nx * Math.cos(a) * w, py = Math.sin(a) * w, u = r(.85, 1.2); f(p, [m[0] + px, m[1] + py, m[2] + pz], b, [.6 * u, 1.05 * u, 1.3 * u]); f(p, b, [m[0] - px, m[1] - py, m[2] - pz], [.6 * u, 1.25 * u, .95 * u]); }
}
/* L'île déjà calculée en arrière-plan : mêmes maillages, mêmes matières, dans le même ordre que ci-dessus */
function remonter(groupe, fait, palette, demi, filons) {
  const matS = matSol(palette, demi), M = {}; for (const { nom, index, formes } of fait) {
    const b = new THREE.BufferGeometry(); for (const [n, t, k] of formes) b.setAttribute(n, new THREE.BufferAttribute(t, k)); if (index) b.setIndex(new THREE.BufferAttribute(index, 1));
    const sol = nom === 'terrain' || nom === 'levre', o = M[nom] = new THREE.Mesh(b, sol ? matS : nom === 'dessous' ? matRoche(palette, filons) : mat(nom === 'lianes' ? 'feuille' : 'cristal')); o.name = nom; o.receiveShadow = true; o.castShadow = nom === 'terrain'; groupe.add(o); }
  return M;
}
function geo(L) { const b = new THREE.BufferGeometry(); for (const [n, k] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) b.setAttribute(n, new THREE.Float32BufferAttribute(L[k], 3)); return b; }
function maille(P, C1, C2, C3, I, n, na, m) { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setAttribute('aS1', new THREE.Float32BufferAttribute(C1, 4)); b.setAttribute('aS2', new THREE.Float32BufferAttribute(C2, 3)); b.setAttribute('aS3', new THREE.Float32BufferAttribute(C3, 4)); b.setIndex(I); b.computeVertexNormals(); souder(b, n, na); const o = new THREE.Mesh(b, m); o.receiveShadow = o.castShadow = true; return o; }
function souder(g, n, na) { const N = g.attributes.normal; for (let i = 0; i <= n; i++) { const a = i * (na + 1), b = a + na, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
function matRoche(p, filons) {
  return enrichir(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 }), {
    cle: 'dessous', uniforms: { cV: { value: coul(p.cristal) }, fV: { value: filons } }, tete: 'uniform vec3 cV;uniform float fV;float gV;',
    couleur: `{vec3 p=vLoc;float px=length(fwidth(p)),s=fb3(p*vec3(1.3,.7,1.3)),y=p.y*1.5+2.2*fb3(p*vec3(.35,.2,.35)),st=vn3(vec3(2.,y,5.)),fi=vn3(vec3(8.,y*4.3,1.)),c=pow(1.-abs(2.*vn3(p*vec3(2.9,1.1,2.9)+s*2.2)-1.),9.)*smoothstep(.52,.74,vn3(p*1.2+17.)),g=fb3(p*5.2),q=grainFin(p*21.)*loinPx(px,21.);
gH=1.2*s+.6*st+.3*fi*loinPx(px,6.)-.5*c+.6*g+.16*q;diffuseColor.rgb*=(.5+.55*s+.3*st+.2*g+.1*(q-.5))*(1.-.25*c)*mix(vec3(1.08,1.02,.93),vec3(.92,1.02,1.12),smoothstep(.3,.7,st))*mix(.62,1.,smoothstep(-9.,-1.,p.y))*(.86+.4*smoothstep(.45,.7,vn3(p*.9+31.)));
float w=abs(vn3(p*vec3(1.1,.42,1.1)+1.3*vn3(p*1.7))-.5),z=smoothstep(.66,.78,vn3(p*.42+vec3(9.,4.,2.)))*smoothstep(-1.4,-3.4,p.y)*fV*smoothstep(.35,.6,g);gV=(1.-smoothstep(.0,.013+px*.35,w))*z;gH-=.5*gV;diffuseColor.rgb=mix(diffuseColor.rgb,cV*.7,min(1.,gV)*.8);gR=-.5*gV;}`,
    normale: 'normal=bosse(-vViewPosition,normal,gH,.07,faceDirection);', emission: 'totalEmissiveRadiance+=cV*gV*(.34+.14*sin(uT*.8+vLoc.x*.5));',
  });
}
/** Un sol sans île, pour confier son programme au pilote bien avant la première île : c'est le plus long de tous à préparer. */
export const solDAvance = () => matSol(PALETTE, 1);
function matSol(p, demi) {
  const u = { uR: { value: demi } }; for (const k of ['herbe', 'herbe2', 'foret', 'terre', 'roche', 'sable', 'neige', 'dalle', 'pave']) u['c_' + k] = { value: coul(p[k]) };
  return enrichir(new THREE.MeshStandardMaterial({ roughness: .96, side: THREE.DoubleSide }), {
    cle: 'sol', uniforms: u, teteV: 'attribute vec4 aS1,aS3;attribute vec3 aS2;varying vec4 vA,vR;varying vec3 vB;', sommet: 'vA=aS1;vB=aS2;vR=aS3;', tete: 'varying vec4 vA,vR;varying vec3 vB;uniform float uR;uniform vec3 c_herbe,c_herbe2,c_foret,c_terre,c_roche,c_sable,c_neige,c_dalle,c_pave;float gC;',
    couleur: `{vec3 p=vLoc;float px=length(fwidth(p)),m=fb3(p*.37+3.),n=fb3(p*1.6),f=fb3(p*6.),fin=grainFin(p*vec3(17.,8.,17.))*loinPx(px,20.),dE=vR.z,ar=abs(vR.x)+.09*(vn3(p*2.6)-.5);gC=0.;
vec4 a=max(vA,0.);vec3 b=max(vB,0.);a*=.5+vec4(vn3(p*2.3),vn3(p*2.9+3.),vn3(p*3.1+7.),vn3(p*2.7+9.))+.35*(f-.5);b*=.5+vec3(vn3(p*2.5+1.),vn3(p*2.2+4.),.6);a=pow(max(a,0.),vec4(2.8));b=pow(max(b,0.),vec3(2.8));float t=dot(a,vec4(1.))+dot(b,vec3(1.))+1e-5;a/=t;b/=t;
float gu=1.-smoothstep(-.12,.12,dE);float rt=1.-gu;b.x+=gu*(1.-smoothstep(uR*.9,uR*1.1,ar))*4.;t=dot(a,vec4(1.))+dot(b,vec3(1.));a/=t;b/=t;
vec3 col=vec3(0.);
if(a.x>.004){float cl=smoothstep(.56,.68,vn3(p*.62+40.)+.25*(f-.5)),nu=smoothstep(.7,.84,vn3(p*.5+60.)*.75+.42*f)*(1.-cl);vec3 he=mix(c_herbe,c_herbe2,smoothstep(.36,.66,.55*n+.5*m));he=mix(he,c_herbe*vec3(.6,.86,.62),.7*smoothstep(.5,.68,fb3(p*.8+20.)));he*=.72+.42*f+.22*(fin-.5*loinPx(px,20.));float hh=.5*f+.6*fin;
vec3 v=vor(p.xz*6.4);float tr=mix(.4,1.-smoothstep(.16,.44,v.x),loinPx(px,13.));he=mix(he,mix(c_herbe*vec3(.86,1.02,.62),c_herbe*vec3(1.08,1.22,.66)*(.82+.3*v.z),tr),cl*.7);hh+=cl*tr*.22;
he=mix(he,mix(c_terre*vec3(.74,.8,.8),c_herbe2,.25)*(.55+.6*f),nu*.7);col+=he*a.x;gH+=a.x*hh;}
if(a.y>.004){vec3 v=vor(p.xz*4.6+n);float an=v.z*6.28;vec2 e=vec2(cos(an),sin(an));float fe=(1.-smoothstep(.14,.24+px*4.,v.x*(1.+.9*abs(e.x))))*step(.5,v.z+.25*(m-.5))*loinPx(px,6.);vec3 cf=mix(mix(vec3(.2,.085,.03),vec3(.34,.2,.05),fract(v.z*37.)),vec3(.16,.17,.04),step(.6,fract(v.z*53.)));vec3 fo=c_foret*(.55+.75*f+.25*fin);fo=mix(fo,c_herbe*.7,.5*smoothstep(.55,.72,n));fo=mix(fo,cf*(.7+.5*f),fe*.75);col+=fo*a.y;gH+=a.y*(.8*f+.55*fe);}
if(a.z>.004){float gr=(1.-smoothstep(.1,.24+px*4.,vor(p.xz*5.).x))*smoothstep(.5,.6,n)*loinPx(px,7.);vec3 te=mix(c_terre*vec3(.86,.88,.9),c_terre*vec3(.66,.68,.72),smoothstep(.4,.65,n))*(.66+.56*f);te=mix(te,c_roche*(.8+.5*fin),.6*gr);col+=te*a.z;gH+=a.z*(.8*f+.22*gr);}
if(a.w>.004){vec3 v=vor(p.xz*1.25+.35*vec2(n,m));float jr=smoothstep(.015,.11+px*2.,v.y-v.x+.05*(f-.5)),y=p.y*1.35+v.z*3.+.25*n,le=fract(y),bl=h21(vec2(floor(y),v.z*91.)),jl=smoothstep(0.,.09+px*2.,min(le,1.-le)),jt=mix(.8,jr*jl,loinPx(px,3.));float s=fb3(p*vec3(1.2,.8,1.2)),st=vn3(vec3(2.,p.y*2.6+2.5*s,5.)),c=pow(1.-abs(2.*vn3(p*vec3(2.4,1.2,2.4)+s*2.2)-1.),9.)*smoothstep(.52,.74,vn3(p*1.2+17.)),g=fb3(p*5.);vec3 rc=c_roche*(.42+.56*s+.26*st+.26*g)*(1.-.2*c)*(.82+.36*bl)*mix(.5,1.,jt)*mix(vec3(1.07,.99,.9),vec3(.94,.99,1.07),st);rc=mix(rc,mix(c_herbe,c_roche,.35)*(.6+.5*f),.6*smoothstep(.58,.7,n)*smoothstep(.15,.45,vA.x+vA.y));col+=rc*a.w;gH+=a.w*(1.2*s+.5*st-.4*c+.8*g+1.7*jt+.9*v.z+.6*bl);}
if(b.x>.004){float ri=sin(p.x*5.5+p.z*2.6+n*9.+2.*m),g1=vn3(p*31.)*loinPx(px,31.);vec3 sa=c_sable*(.86+.2*f+.06*ri+.12*(g1-.5));vec3 v=vor(p.xz*4.4+.2*n);float ga=(1.-smoothstep(.16,.34,v.x+.1*(f-.5)))*step(.5,v.z)*(1.-smoothstep(.1,.45,dE))*smoothstep(-.75,-.3,dE)*loinPx(px,5.);sa=mix(sa,mix(c_roche,c_sable,.35*fract(v.z*9.))*(.85+.45*fract(v.z*17.)),ga);col+=sa*b.x;gH+=b.x*(.35*f+.22*ri*(1.-ga)*loinPx(px,3.)+.5*ga*(1.-3.*v.x*v.x));gR-=.2*ga*b.x;}
if(b.y>.004){vec3 ne=c_neige*(.75+.1*n)*mix(vec3(.9,.95,1.06),vec3(1.),smoothstep(.35,.6,m));gR-=.25*smoothstep(.84,.95,vn3(p*37.))*loinPx(px,37.)*b.y;col+=ne*b.y;gH+=b.y*(.7*n+.2*f);}
if(b.z>.004){vec2 q=p.xz*1.15;q.x+=.5*mod(floor(q.y),2.);vec2 c=floor(q),e=fract(q);float id=h21(c),bo=min(min(e.x,1.-e.x),min(e.y,1.-e.y))/1.15+.02*(f-.5),j=smoothstep(.008,.035+px,bo),jm=smoothstep(.4,.62,n);vec3 da=mix(mix(c_terre*.5,c_herbe*.75,jm),c_dalle*(.72+.4*id)*(.8+.32*f)*mix(vec3(1.05,.99,.92),vec3(.94,1.,1.06),h21(c+4.)),j);col+=da*b.z;gH+=b.z*(1.1*j+.5*smoothstep(0.,.16,bo)*loinPx(px,4.)+.35*f);gR-=.1*j*b.z;}
/* route : pavés bombés qui suivent les virages, bordure de pierres, herbe dans les joints */
if(ar<uR*1.12&&rt>.01){float k=ar/uR;vec2 q=vec2(vR.x,vR.y);vec3 v=vor(q*2.35+.12*n);float d=v.y-v.x,A=loinPx(px,4.5),us=smoothstep(.75,.15,k)*(.55+.45*n),jp=mix(.88,smoothstep(.03,.12+px*3.,d+.05*(f-.5)),A),jh=smoothstep(.46,.66,n+.3*k-.16),mq=step(.955,v.z)*step(.5,k);
vec3 jo=mix(c_terre*.52,mix(c_herbe,c_herbe2,.4)*(.5+.5*f),jh*.8),pv=c_pave*(.7+.44*v.z)*(.8+.34*f)*mix(vec3(1.08,.97,.86),vec3(.93,1.,1.08),h21(vec2(v.z*53.,2.)));pv*=1.+.14*us;jp*=1.-mq;pv=mix(jo,pv,jp);float hp=jp*(.75+.3*v.z)+.95*smoothstep(0.,.5,d)*(1.-mq)*A+.2*f+.25*fin*(1.-jp)*jh;
float co=step(0.,vR.x)*7.,sb=vR.y*1.75+.2*sin(vR.y*.9+co),ib=floor(sb),fb=fract(sb),idb=h21(vec2(ib,co)),lb=min(min(fb,1.-fb)/1.75,min(ar-uR*(.83+.03*idb),uR*(1.05+.04*idb)-ar))+.02*(f-.5),jb=smoothstep(.0,.025+px,lb);vec3 bd=mix(c_pave,c_roche,.45+.3*idb)*(.82+.42*idb)*(.8+.36*f);
float in_=1.-smoothstep(uR*.84,uR*.88,ar),al=max(in_,jb)*rt,bordure=(1.-in_)*jb;vec3 ro=mix(pv,bd,bordure);float hr=mix(hp,1.5*jb+1.3*smoothstep(0.,.13,lb)+.3*f,bordure);col=mix(col,ro,al);gH=mix(gH,hr,al);gR=mix(gR,-.16-.12*us*jp,al*max(jp,bordure));}
/* eau : rive mouillée, fond plus sombre, reflets dansants */
float mo=1.-smoothstep(-.02,.32+.2*(n-.5),dE);col*=mix(vec3(1.),vec3(.62,.62,.68),mo);gR-=.4*mo*(1.-smoothstep(.3,.6,a.x));float so=1.-smoothstep(-.6,-.22,dE);if(so>.01){float c1=1.-abs(2.*vn3(vec3(p.xz*2.1+.7*vn3(p*1.7+uT*.2),uT*.45))-1.);gC=so*pow(c1,7.)*loinPx(px,4.);}
/* bord qui retombe : plus sombre vers le bas, brins verticaux */
if(vR.w>1.){float b1=vn3(vec3((p.x-p.z)*16.,p.y*2.,(p.x+p.z)*16.))*loinPx(px,16.);col*=mix(1.12,.5,smoothstep(1.,2.,vR.w))*(.8+.4*b1);gH+=.8*b1;}
diffuseColor.rgb=col;}`,
    normale: 'normal=bosse(-vViewPosition,normal,gH,.055,faceDirection);', emission: 'totalEmissiveRadiance+=vec3(.25,.75,.8)*gC*.4;',
  });
}
