/* NÉMÈS DU PHARAON : l'étoffe royale rayée d'or et de lapis. Elle part d'un bandeau d'or, couvre le crâne, s'évase en ailes de part et d'autre du visage,
   retombe devant les épaules en deux pans plissés et se noue derrière en une queue annelée. Au front : l'uræus (cobra) et le vautour.
   pharaonNemes({ raies, pans })   raies : rayures d'or sur toute la largeur (impair) ; pans : rayures d'or d'une retombée.
   L'étoffe est une nappe : chaque raie a son propre pli bombé, la couleur change net au fond du pli. Une raie part du bandeau (ou du bord du visage),
   passe par la silhouette (le point le plus large vu de face) et finit au nœud de la nuque. Repère de casque.js : bandeau vers y = 0, visage vers +z, tour de tête ≈ .5. */
import { THREE, Kit } from '../../socle/index.js';
import { corne } from '../../plateau/pieces/formes.js';
import { sculpte, surface, uni, oeuf, os2, rgb, mele, fois, pas01, finesse } from '../../menus/inventaire/sculpture.js';
import { piece } from '../matieres.js';
import { fusion, cadre } from '../garnitures.js';
import { PHARAON, TAU, pierre, monterPharaon, nappe, suite, cobra, ecaille } from './pharaonOutils.js';

const PI2 = Math.PI / 2, V = (...a) => new THREE.Vector3(...a);
/* courbe passant par des points, parcourue à vitesse constante : t de 0 à 1 */
const courbe = P => { const c = new THREE.CatmullRomCurve3(P.map(p => V(...p)), false, 'centripetal'), n = 120, T = c.getSpacedPoints(n); return t => { const q = Math.max(0, Math.min(1, t)) * n, i = Math.min(n - 1, Math.floor(q)), a = T[i], b = T[i + 1], k = q - i; return [a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k]; }; };

const A = .505, C = .55; // tour du bandeau
const front = Array.from({ length: 7 }, (_, i) => { const a = i / 6 * 1.36; return [A * Math.sin(a), .03 - .01 * i / 6, C * Math.cos(a)]; });
const BORD = courbe([...front, [.5, -.1, .07], [.485, -.24, .045], [.46, -.38, .045], [.425, -.52, .075]]);                     // bandeau, tempe, puis le long du visage
const LARGE = courbe([[0, .615, .0], [.21, .592, -.01], [.4, .495, -.02], [.53, .325, -.04], [.598, .12, -.06], [.645, -.1, -.08], [.69, -.32, -.085], [.74, -.54, -.07], [.765, -.68, -.05]]);   // silhouette
const NUQUE = [0, -.56, -.5];
const mix = (a, b, k) => a + (b - a) * k;
/* l'étoffe sans ses plis : u = -1…1 d'une aile à l'autre, s = 0 au bandeau, 1 à la silhouette, 2 à la nuque */
function etoffe(u, s) {
  const c = u < 0 ? -1 : 1, e = BORD(Math.abs(u)), m = LARGE(Math.abs(u));
  if (s <= 1) { const a = Math.sin(s * PI2), b = Math.cos(s * PI2); return [c * mix(e[0], m[0], a), mix(e[1], m[1], a), mix(m[2], e[2], b)]; }
  const a = Math.cos((s - 1) * PI2), b = Math.sin((s - 1) * PI2); return [c * mix(NUQUE[0], m[0], a), mix(NUQUE[1], m[1], a), mix(m[2], NUQUE[2], b)];
}
/* décalée le long de sa normale (h < 0 : vers la tête) */
function decale(f, u, v, h) { const e = 2e-3, p = f(u, v), a = f(u + e, v), a2 = f(u - e, v), b = f(u, v + e), b2 = f(u, v - e), x = a.map((q, i) => q - a2[i]), y = b.map((q, i) => q - b2[i]); const n = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]], l = Math.hypot(...n) || 1; return p.map((q, i) => q + n[i] / l * h); }

export function pharaonNemes(P = {}) {
  const o = { raies: 19, pans: 8, plein: .6, pli: .016, ...PHARAON, ...P }, g = new THREE.Group(), k = new Kit(71); k.varie = .025;
  const OR = rgb(o.or), CL = rgb(o.orClair), OS = rgb(o.orSombre), LA = rgb(o.lapis), LS = rgb(o.lapisSombre);
  const or = [], bleu = [], envers = [];
  /* une étoffe f(u, v) rayée dans le sens de u : n raies d'or, séparées de raies de lapis ; sens : côté visible */
  const rayer = (f, n, U0, U1, Vs, sens, creux = 1) => {
    const pas = (U1 - U0) / (n - 1 + o.plein + 0), dO = pas * o.plein, dB = pas - dO, nu = finesse(6, 3);
    for (let i = 0; i < n; i++) for (const [a, w, L, c0, c1, h] of [[U0 + i * pas, dO, or, OR, CL, o.pli], [U0 + i * pas + dO, dB, bleu, LS, LA, o.pli * .5]]) {
      if (L === bleu && i === n - 1) continue;
      const bombe = u => { const t = Math.max(0, Math.min(1, (u - a) / w)), q = 2 * t - 1; return h * Math.sqrt(Math.max(0, 1 - q * q * .96)); };
      L.push(nappe((u, v) => decale(f, u, v, sens * (bombe(u) + .002) * creux), sens > 0 ? suite(a, a + w, nu) : suite(a + w, a, nu), Vs, (u) => { const t = (u - a) / w; return mele(c0, c1, L === or ? .15 + .5 * Math.sin(Math.PI * t) : .35 + .65 * Math.sin(Math.PI * t)); }));
    }
  };
  const Vs = [...suite(0, 1, finesse(14, 8)), ...suite(1, 2, finesse(16, 9)).slice(1)];
  // sens de l'étoffe : dU va vers +x, dV du bandeau vers l'arrière ; au front, dU × dV regarde dehors
  rayer(etoffe, o.raies, -1, 1, Vs, 1);
  envers.push(nappe((u, v) => decale(etoffe, u, v, -.02), suite(1, -1, finesse(64, 32)), Vs, (u) => { const i = (u + 1) / 2 * o.raies; return (i - Math.floor(i)) < o.plein ? fois(mele(OS, LS, .5), .22) : fois(LS, .25); }));

  // --- retombées : deux pans plissés en travers, qui passent par-dessus l'épaule et descendent sur la poitrine ---
  for (const c of [1, -1]) {
    const axe = courbe([[.625, -.54, -.085], [.575, -.62, -.02], [.49, -.76, .15], [.405, -.89, .315], [.365, -1.03, .375], [.35, -1.2, .385]]), demi = t => .1 + .065 * pas01(0, .3, t) - .025 * pas01(.35, 1, t);
    const pan = (t, v) => { const q = axe(t), w = demi(t), x = q[0] + v * w; return [c * x, q[1] - .03 * (1 - pas01(0, .5, t)) * v, q[2] + .045 * (1 - v * v) - .025 * (v + Math.sqrt(v * v + .06)) * pas01(.3, .8, t)]; };
    const n = o.pans, Vt = suite(-1, 1, finesse(10, 6)), T1 = .925;
    rayer(pan, n, .02, T1, Vt, c);
    envers.push(nappe((t, v) => decale(pan, t, v, -c * .02), c > 0 ? suite(1, 0, finesse(28, 14)) : suite(0, 1, finesse(28, 14)), Vt, () => fois(LS, .4)));
    // ourlet d'or au bas du pan, filet de turquoise, et bordure tout autour
    or.push(nappe((t, v) => decale(pan, t, v, c * .014), c > 0 ? suite(T1 - .002, 1, 3) : suite(1, T1 - .002, 3), Vt, () => mele(OR, CL, .3)));
    const tour = []; for (let i = 0; i <= 26; i++) tour.push(pan(i / 26, -1)); for (let i = 1; i <= 10; i++) tour.push(pan(1, -1 + .2 * i)); for (let i = 25; i >= 0; i--) tour.push(pan(i / 26, 1));
    k.tube('or', o.orClair, tour, .0125, finesse(150, 70), 7);
    k.tube('emaux', o.turquoise, suite(-.97, .97, 10).map(v => decale(pan, T1 + .045, v, c * .018)), .0085, 24, 6);
  }
  g.add(pierre('lame', fusion(or)), pierre('satin', fusion(bleu)), pierre('envers', fusion(envers)));

  // --- bandeau d'or poli, aux bords roulés ; il passe sous l'étoffe au-dessus des oreilles ---
  const bande = (a, v) => [(A + .012 + .012 * (1 - v * v)) * Math.sin(a), -.008 + .042 * v - .008 * (1 - Math.cos(a)), (C + .012 + .012 * (1 - v * v)) * Math.cos(a)];
  g.add(piece('or', fusion([nappe(bande, suite(-1.62, 1.62, finesse(72, 36)), suite(-1, 1, 8), () => mele(OR, CL, .25)), nappe((a, v) => { const q = bande(a, 0); return [q[0] * .955, -.008 + .042 * v - .008 * (1 - Math.cos(a)), q[2] * .955]; }, suite(1.62, -1.62, finesse(48, 24)), [-1, 1], () => OS)])));
  for (const v of [-1, 1]) k.tube('or', o.orClair, suite(-1.6, 1.6, 40).map(a => bande(a, v)), .0095, finesse(110, 50), 7);
  // ourlets : le long du visage, et sous les ailes jusqu'au nœud
  for (const c of [1, -1]) {
    k.tube('or', o.orClair, suite(.6, 1, 14).map(t => { const q = BORD(t); return [c * q[0], q[1], q[2] + .004]; }), .0135, finesse(40, 20), 8);
    k.tube('or', o.orClair, [...suite(0, 1, 12), ...suite(1, 2, 14).slice(1)].map(s => etoffe(c, s)), .0125, finesse(64, 30), 8);
  }

  // --- nœud et queue annelée dans la nuque ---
  const qr = t => .078 - .024 * t + .006 * Math.sin(t * Math.PI * 2 * 9), queue = courbe([[0, -.54, -.5], [0, -.66, -.55], [0, -.85, -.53], [0, -1.1, -.47]]);
  for (let i = 0; i < 18; i++) { const L = i % 2 ? [] : null, t0 = i / 18, t1 = (i + 1) / 18, f = (t, a) => { const q = queue(t), r = qr(t) * (1 + .1 * Math.sin(Math.PI * (t - t0) / (t1 - t0))); return [q[0] + Math.sin(a) * r, q[1], q[2] + Math.cos(a) * r * .8]; };
    const ge = nappe(f, suite(t0, t1, 3), suite(0, TAU, finesse(18, 10)), (t) => L ? LA : mele(OR, CL, .3)); g.add(pierre(L ? 'satin' : 'lame', ge)); }
  k.tore('or', o.orClair, .088, .024, 0, -.55, -.515, { rx: PI2 + .2, sz: 1, n: 30 }); k.boule('or', o.or, .05, 0, -1.11, -.47, { n: 16, sy: .7 });

  // --- uræus et vautour ---
  k.pousse(.078, .034, C - .022, .1); cobra(k, g, 1.36); k.tire();
  vautour(k, g, -.128, .034, C - .036, -.2, o);
  g.add(monterPharaon(k)); return g;
}

/* NEKHBET : tête de vautour dressée sur son cou, bec crochu de lapis sombre, œil de cornaline */
function vautour(k, g, x0, y0, z0, ry, o) {
  const OR = rgb(o.or), CL = rgb(o.orClair), OS = rgb(o.orSombre);
  const f = (x, y, z) => { let d = os2(x, y, z, [0, -.02, .0], [0, .1, .045], .046, .03); d = uni(d, os2(x, y, z, [0, .1, .045], [0, .19, .05], .03, .026), .03); d = uni(d, oeuf(x, y - .215, z - .08, .038, .036, .055), .025);
    return Math.max(uni(d, oeuf(Math.abs(x) - .024, y - .237, z - .1, .012, .01, .026), .01), -.004 - y); };
  k.pousse(x0, y0, z0, ry, 1.38);
  const geo = sculpte(f, [-.07, -.07, -.1, .07, .28, .16], .006, { couleur: (x, y, z, nx, ny) => mele(OR, CL, .35 * Math.max(0, ny)), ombre: .5 }); geo.applyMatrix4(k.M.at(-1)); g.add(piece('or', geo));
  corne(k, 'lisse', '#16203f', [[0, .216, .118], [0, .218, .155], [0, .2, .182], [0, .165, .184]], .023, .004, 14, 9, { fin: 1.3 }); k.tore('or', o.orClair, .024, .0055, 0, .216, .124, { n: 20 });
  const G = ecaille([[-.011, .004], [-.0125, -.012], [-.009, -.021], [0, -.026], [.009, -.021], [.0125, -.012], [.011, .004]], .003, .003, .003);   // collerette de plumes couchées sur le cou
  for (let j = 0; j < 6; j++) for (let i = 0; i < 9; i++) { const y = .022 + j * .0165, a = (i - 4 + (j % 2) * .5) * .52, [q, n] = surface(f, [Math.sin(a) * .2, y, .02 + Math.cos(a) * .2], [-Math.sin(a), 0, -Math.cos(a)]); cadre(k, q, [Math.cos(a), 0, -Math.sin(a)], n, .0005); k.add(j % 2 ? 'or' : 'lapis', G, j % 2 ? o.orClair : o.lapis, { y: .006, rx: -.16 }); k.tire(); }
  for (const c of [1, -1]) { k.boule('gemme', o.cornaline, .0095, c * .035, .222, .1, { n: 10 }); k.tore('or', o.orClair, .0105, .003, c * .035, .222, .1, { ry: PI2, n: 12 }); }
  k.tire();
}
