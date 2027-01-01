/* INVENTEUR, ACCESSOIRE : montre à gousset détraquée. Boîtier de laiton ouvert sur son mouvement (barillet, rouage, balancier et spiral,
   rubis en chatons, vis bleuies), anneau d'heures en émail à chiffres romains (IIII, comme chez les horlogers), aiguilles faussées,
   ressort moteur qui a sauté avec sa petite roue, couvercle gravé rabattu sur sa charnière, chaîne giletière à barre en T.
   inventeurMontre({ R, ouverture: angle du couvercle, chaine: false pour la porter à la ceinture })
   Repère : cadran face à +z, centré en (0, 0) ; couronne et anneau vers +y ; charnière à gauche. */
import { THREE, Kit } from '../../socle/index.js';
import { finesse } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { INV, TAU, cz, habiller, train, roue, vis } from './inventeurOutils.js';

const rond = (r, n = 64, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]);
const PERLE = new THREE.TorusGeometry(.019, .0016, 4, 14);   // un cercle du perlage de la platine
const ROMAINS = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
/* chiffre romain, centré en x, pied en y = 0, haut de h : pleins et déliés */
function chiffre(k, c, t, h, z) {
  const L = { I: .26, V: .62, X: .62 }, g = .1, l = [...t].reduce((s, q) => s + L[q] + g, -g); let x = -l / 2;
  for (const q of t) { const w = L[q], cx = (x + w / 2) * h, bar = (x0, y0, x1, y1, e) => { const a = Math.atan2(y1 - y0, x1 - x0), d = Math.hypot(x1 - x0, y1 - y0); k.boite('email', c, e * h, d * h, .003, cx + (x0 + x1) / 2 * h, ((y0 + y1) / 2 - d / 2) * h, z, 0, 0, a - Math.PI / 2); };
    if (q === 'I') bar(0, 0, 0, 1, .17); else if (q === 'V') { bar(-.24, 1, 0, 0, .17); bar(.24, 1, 0, 0, .075); } else { bar(-.24, 1, .24, 0, .17); bar(.24, 1, -.24, 0, .075); }
    for (const y of [.03, .97]) if (q === 'I' || y > .5 || q === 'X') k.boite('email', c, (w + .06) * h, .055 * h, .003, cx, (y - .027) * h, z);
    x += w + g; }
}
/* spirale plate (ressort de barillet, spiral de balancier) */
const spire = (k, c, r0, r1, tours, e, x, y, z) => { const n = Math.round(tours * 22), P = []; for (let i = 0; i <= n; i++) { const t = i / n, a = t * tours * TAU, r = r0 + (r1 - r0) * t; P.push([x + Math.cos(a) * r, y + Math.sin(a) * r, z]); } k.tube('bronze', c, P, e, finesse(n * 2), 5); };

export function inventeurMontre(P = {}) {
  const o = { R: .3, ouverture: -1.98, chaine: true, metal: INV.laiton, clair: INV.clair, ...P }, { R } = o;
  const k = new Kit(341); k.varie = .03; const N = finesse(72), g = new THREE.Group();
  // boîtier : fond bombé, carrure à filets, lunette moletée, fond de platine
  k.pousse(0, 0, 0, 0, 1, Math.PI / 2);
  k.tour('or', o.metal, [[.0005, -.085], [R * .55, -.082], [R * .86, -.064], [R * 1.0, -.034], [R * 1.035, -.012], [R * 1.035, .03], [R * 1.07, .036], [R * 1.09, .05], [R * 1.07, .066], [R * 1.02, .074], [R * .97, .07], [R * .95, .056], [R * .95, -.03], [.0005, -.03]], N);
  k.tire();
  k.tore('or', o.clair, R * 1.045, .0065, 0, 0, .0, { n: N }); k.tore('or', o.clair, R * 1.045, .0045, 0, 0, .02, { n: N });
  for (let i = 0; i < 72; i++) { const a = i / 72 * TAU; k.boite('bronze', o.clair, .007, .01, .018, Math.cos(a) * R * 1.085, Math.sin(a) * R * 1.085 - .005, .051, 0, 0, a + Math.PI / 2); }
  // platine perlée, rubis, rouage
  k.plaque('bronze', '#8a6426', rond(R * .95, N), .006, 0, 0, -.026);
  for (let q = 1; q < 4; q++) for (let i = 0, n = 6 + q * 9; i < n; i++) { const a = i / n * TAU, d = .022 + q * .05; k.add('bronze', PERLE, '#a87a30', { x: Math.cos(a) * d, y: Math.sin(a) * d, z: -.0225 }); }   // perlage
  const md = .0118, C = train(k, [
    { n: 20, x: -.085, y: .068, a0: .2, z: -.004, c: o.metal, bras: 0, moyeu: false, ep: .016 },                  // barillet, son ressort à nu
    { n: 9, angle: -.35, z: -.004, c: INV.cuivre, clair: INV.cuivreClair, bras: 0 },
    { n: 16, angle: -1.05, z: -.004, c: o.metal, bras: 5 },
    { n: 8, angle: -2.95, z: -.004, c: INV.cuivre, clair: INV.cuivreClair, bras: 0 }], md);
  cz(k, 'bronze', INV.sombre, .088, .088, .006, finesse(40), C[0].x, C[0].y, .003); spire(k, INV.acier, .018, .083, 4.5, .0036, C[0].x, C[0].y, .012); cz(k, 'bronze', INV.acier, .018, .018, .024, 16, C[0].x, C[0].y, .004); vis(k, INV.bleui, .012, C[0].x, C[0].y, .026, 1);
  const rubis = (x, y, z, r = .0125) => { k.tore('or', o.clair, r * 1.25, r * .34, x, y, z, { n: 20 }); k.dome('gemme', INV.rubis, r * 1.1, x, y, z, { rx: Math.PI / 2, sy: .55, n: 14 }); };
  // balancier : serge à vis, spiral bleui, coq gravé
  { const bx = -.1, by = -.118, r = .082; k.tore('or', o.clair, r, .0075, bx, by, .012, { n: finesse(48) }); for (const a of [.5, .5 + Math.PI]) k.boite('or', o.metal, .009, r, .006, bx + Math.cos(a) * r / 2 - 0, by + Math.sin(a) * r / 2 - r / 2, .012, 0, 0, a - Math.PI / 2);
    for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; k.cyl('bronze', INV.acier, .0062, .0062, .012, 8, bx + Math.cos(a) * (r + .007), by + Math.sin(a) * (r + .007) - .006, .012, { rz: 0 }); }
    spire(k, INV.bleui, .012, .052, 4, .0022, bx, by, .02); rubis(bx, by, .022, .013); }
  rubis(C[2].x, C[2].y, .014, .016); rubis(.075, .155, -.016); rubis(.02, -.03, -.016, .014); for (const [x, y] of [[.168, .072], [-.005, .19], [.0, -.2], [-.2, -.03], [.15, -.13]]) vis(k, INV.bleui, .0135, x, y, -.02, x * 30);
  // anneau d'heures en émail, minuterie, chiffres
  const ri = R * .685, re = R * .94, zh = .046;
  k.plaque('invCadran', INV.cadran, rond(re, N), .008, 0, 0, zh, { trous: [rond(ri, N).reverse()], bord: .002 });
  k.tore('or', o.clair, ri, .006, 0, 0, zh + .003, { n: N }); k.tore('or', o.metal, re + .002, .005, 0, 0, zh + .004, { n: N });
  for (let i = 0; i < 60; i++) { const a = Math.PI / 2 - i / 60 * TAU, l = i % 5 ? .009 : .014; k.boite('email', INV.encre, i % 5 ? .0026 : .006, l, .002, Math.cos(a) * (re - .012), Math.sin(a) * (re - .012) - l / 2, zh + .007, 0, 0, a - Math.PI / 2); }
  ROMAINS.forEach((t, i) => { const a = Math.PI / 2 - i / 12 * TAU; k.pousse(Math.cos(a) * (ri + .0095), Math.sin(a) * (ri + .0095), zh + .007, 0, 1, 0, a - Math.PI / 2); chiffre(k, INV.encre, t, .043, 0); k.tire(); });
  // moyeu des aiguilles, sur une colonne qui sort de la platine
  cz(k, 'bronze', INV.sombre, .03, .036, .03, 24, 0, 0, .0); cz(k, 'or', o.clair, .022, .027, .05, 24, 0, 0, .037);
  // aiguilles affolées : faussées, l'une gondolée, l'autre pliée en zigzag ; une trotteuse décrochée
  const aig = (pts, l, c, z) => { const M = pts.length, G = [], D = []; pts.forEach(([x, y], i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(M - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy), w = l[i]; G.push([x - dy / q * w, y + dx / q * w]); D.push([x + dy / q * w, y - dx / q * w]); }); k.plaque('email', c, [...G, ...D.reverse()], .006, 0, 0, z, { bord: .0018 }); };
  k.pousse(0, 0, .066, 0, 1, .06, -.62); aig([[0, -.06], [0, -.02], [0, .05], [.012, .105], [-.004, .14], [.03, .175], [.012, .205], [.045, .245]], [.006, .012, .009, .008, .012, .009, .008, .0012], INV.bleui, 0); k.tire();     // minutes, en zigzag
  k.pousse(0, 0, .074, 0, 1, .05, 1.28); aig([[0, -.05], [0, -.015], [0, .05], [.004, .085], [0, .11], [-.006, .135], [-.02, .172]], [.006, .013, .01, .01, .022, .016, .0012], INV.bleui, 0); k.tire();                                       // heures, pointe tordue
  k.pousse(0, 0, .081, 0, 1, .03, 2.9); aig([[0, -.07], [0, -.03], [0, .06], [.008, .12], [.03, .17], [.07, .19]], [.011, .004, .0034, .003, .0026, .001], '#a8201a', 0); k.tire();
  cz(k, 'or', o.clair, .014, .016, .018, 20, 0, 0, .078); k.boule('or', o.clair, .013, 0, 0, .096, { n: 12, sz: .6 });
  // ressort échappé : il jaillit du mouvement, s'ouvre en spires et emporte une petite roue
  { const A = new THREE.CatmullRomCurve3([[.105, -.1, .02], [.15, -.14, .12], [.22, -.21, .17], [.32, -.255, .15], [.405, -.215, .12]].map(p => new THREE.Vector3(...p))), T = 9, n = T * 16, pts = [], u = new THREE.Vector3(), w = new THREE.Vector3();
    for (let i = 0; i <= n; i++) { const t = i / n, p = A.getPointAt(t), d = A.getTangentAt(t); u.set(0, 0, 1).cross(d).normalize(); w.crossVectors(d, u); const a = t * T * TAU, r = .026 + .024 * Math.sin(Math.PI * Math.min(1, t * 1.15)); pts.push([p.x + (u.x * Math.cos(a) + w.x * Math.sin(a)) * r, p.y + (u.y * Math.cos(a) + w.y * Math.sin(a)) * r, p.z + (u.z * Math.cos(a) + w.z * Math.sin(a)) * r]); }
    k.tube('bronze', '#c7d0da', pts, .0068, finesse(n * 2), finesse(8, 5)); const e = pts.at(-1); k.pousse(e[0] + .03, e[1] + .02, e[2] + .004, .35, 1, -.3, .2); roue(k, 'bronze', INV.cuivre, 11, .0125, { ep: .014, bras: 4, clair: INV.cuivreClair }); k.tire(); }
  // couronne moletée, pendant, anneau
  k.cyl('or', o.metal, .03, .04, .05, 24, 0, R * 1.03, .018); k.tour('or', o.clair, [[.0005, 0], [.045, 0], [.05, .008], [.05, .034], [.044, .046], [.02, .056], [.0005, .058]], finesse(32), 0, R * 1.03 + .046, .018);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU; k.boite('bronze', o.metal, .0065, .03, .007, Math.cos(a) * .05, R * 1.03 + .051, .018 + Math.sin(a) * .05, -a + Math.PI / 2); }
  const yA = R * 1.03 + .07; k.tube('or', o.metal, Array.from({ length: 21 }, (_, i) => { const a = -.72 + i / 20 * (Math.PI + 1.44); return [Math.cos(a) * .082, yA + Math.sin(a) * .088 + .012, .018]; }), .0125, finesse(56), 10); for (const s of [-1, 1]) k.boule('or', o.clair, .017, s * .06, yA - .046, .018, { n: 12 });
  // couvercle : coupelle gravée, rabattue sur la charnière de gauche
  const xh = -R * 1.09 - .008;
  for (const y of [-.05, 0, .05]) k.cyl('or', y ? o.metal : o.clair, .0145, .0145, .046, 14, xh, y - .023, .06); k.cyl('bronze', INV.acier, .006, .006, .17, 10, xh, -.085, .06);
  k.pousse(xh, 0, .06, o.ouverture); k.pousse(R * 1.09 + .008, 0, 0);
  k.tour('or', o.metal, [[R * 1.06, -.004], [R * 1.085, .004], [R * 1.07, .016], [R * .98, .034], [R * .7, .05], [.0005, .056], [.0005, .05], [R * .7, .044], [R * .95, .028], [R * 1.0, .012], [R * 1.0, -.004], [R * 1.06, -.004]], N, 0, 0, 0, { rx: Math.PI / 2 });
  { // dedans du couvercle (il regarde -z) : cuvette claire, guillochis rayonnant, roue au centre, seize volutes affrontées, filets
    const fond = q => q < R * .7 ? .0495 - .006 * (q / (R * .7)) ** 2 : .0435 - .016 * (q - R * .7) / (R * .25), sombre = '#4a2c0c', pt = (x, y, e = .001) => [x, y, fond(Math.hypot(x, y)) - e], pol = (q, a) => pt(Math.cos(a) * q, Math.sin(a) * q);
    k.tour('bronze', '#e0b45c', [.95, .9, .8, .7, .55, .4, .2, .0005].map(t => [R * t, -fond(R * t)]), N, 0, 0, 0, { rx: -Math.PI / 2 });
    for (const [q, e, c] of [[.915, .004, sombre], [.87, .0022, sombre], [.5, .0036, sombre], [.46, .0022, sombre]]) k.tube('bronze', c, Array.from({ length: 48 }, (_, i) => pol(R * q, i / 48 * TAU)), e, finesse(96), 5, true);
    for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; k.tube('bronze', sombre, [pol(R * .17, a), pol(R * .27, a + .15), pol(R * .36, a + .05), pol(R * .455, a + .2)], .0021, 7, 4); }
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, W = TAU / 8; for (const s of [-1, 1]) { // volutes : deux crosses dos à dos, une palmette entre elles
        const C = Array.from({ length: 19 }, (_, j) => { const t = j / 18, b = -1.3 + t * 5.6, r = .088 * (1 - .74 * t); return pol(R * (.655 + r * 1.1 * Math.sin(b)) + R * .02, a + s * (W * .26 + r * 1.5 * Math.cos(b) - .02)); }); k.tube('bronze', sombre, C, .0034, finesse(30), 5); const e = C.at(-1); k.boule('bronze', sombre, .0058, e[0], e[1], e[2], { n: 7, sz: .5 }); }
      for (const d of [-.1, 0, .1]) k.tube('bronze', sombre, [pol(R * .56, a), pol(R * (.7 - Math.abs(d) * .3), a + d * .5), pol(R * (.82 - Math.abs(d) * .5), a + d)], .003, 7, 5); k.boule('bronze', sombre, .007, ...pol(R * .56, a), { n: 7, sz: .5 }); }
    k.pousse(0, 0, .044, Math.PI); roue(k, 'bronze', INV.cuivre, 12, R * .024, { ep: .006, bras: 5, clair: INV.cuivreClair, vis: INV.bleui }); k.tire();
    // dos du couvercle (on le voit quand la montre est portée) : roue en relief au centre d'une rose de rayons, entre deux filets
    const dos = q => q < R * .7 ? .056 - .006 * q / (R * .7) : .05 - .016 * (q - R * .7) / (R * .28), ps = (q, a) => [Math.cos(a) * q, Math.sin(a) * q, dos(q) + .0006];
    for (const [q, e, c] of [[.84, .0045, o.clair], [.78, .0024, sombre], [.36, .0024, sombre]]) k.tube('bronze', c, Array.from({ length: 40 }, (_, i) => ps(R * q, i / 40 * TAU)), e, finesse(72), 5, true);
    for (let i = 0; i < 32; i++) { const a = i / 32 * TAU, l = i % 2 ? .6 : .72; k.tube('bronze', sombre, [ps(R * .4, a), ps(R * (.4 + l) / 2, a), ps(R * l, a)], .0026, 4, 4); if (i % 2) k.boule('bronze', o.clair, .0052, ...ps(R * .68, a), { n: 7, sz: .6 }); }
    k.pousse(0, 0, .058); roue(k, 'bronze', INV.cuivre, 12, R * .044, { ep: .008, bras: 5, clair: INV.cuivreClair, vis: INV.bleui }); k.tire();
  }
  k.tire(); k.tire();
  if (o.chaine) { // chaîne giletière, maillons gourmette croisés, barre en T au bout
    const c = new THREE.CatmullRomCurve3([[.0, yA + .1, .018], [.06, yA + .165, -.005], [.16, yA + .165, -.03], [.255, yA + .045, -.045], [.335, yA - .11, -.045], [.365, yA - .28, -.035]].map(p => new THREE.Vector3(...p))), n = 18;
    for (let i = 0; i < n; i++) { const p = c.getPointAt(i / (n - 1)), t = c.getTangentAt(i / (n - 1)); k.pousse(p.x, p.y, p.z, Math.atan2(t.x, t.z), 1, -Math.asin(t.y)); k.add('or', new THREE.TorusGeometry(.021, .0068, 8, finesse(16)), i % 2 ? o.clair : o.metal, { ...(i % 2 ? { rx: Math.PI / 2, sy: 1.32 } : { ry: Math.PI / 2, sx: 1.32 }) }); k.tire(); }
    k.pousse(.37, yA - .325, -.033, 0, 1, 0, .22); k.tore('or', o.clair, .015, .005, 0, .012, 0, { n: 16 }); k.cyl('or', o.metal, .0105, .0105, .15, 14, 0, -.075, 0, { rz: Math.PI / 2 }); for (const s of [-1, 1]) k.boule('or', o.clair, .0175, s * .075, 0, 0, { n: 12 }); k.tire();
  }
  g.add(monter(k)); return habiller(g);
}
