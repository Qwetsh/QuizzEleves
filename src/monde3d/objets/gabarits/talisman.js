/* TALISMAN : pendentif à emblème sur chaîne ou cordon. L'emblème fait la forme : colombe dans un disque, phénix aux ailes ouvertes,
   dragon enroulé autour d'une pierre, œil serti dans un écu, chouette sur un croissant, épées croisées sur un losange, cœur recousu,
   pièce à la balance, médaillon de bois et de lierre. Les volumes souples (oiseaux, cœur, bois) sont sculptés, le reste est au Kit.
   talisman({ embleme, metal, couleur, clair, fond, pierre, gemmes, attache: 'chaine' | 'cordon', lien, lienMat, noeud, … réglages propres à l'emblème })
   Repère : bijou face à +z, centré vers (0, 0), bélière et chaîne vers le haut. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile, corne } from '../../plateau/pieces/formes.js';
import { sculpte, surface, uni, moins, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { PI, ovale, taille, chaine, cordon, poly, capsule, ellipse, galbe, nacre, poser } from './joaillerie.js';

/* volume souple : contour 2D f2 gonflé en z autour de z0 (demi-épaisseur e, arrondi r) */
function gonfle(g, nom, f2, [x0, y0, x1, y1], { e = .035, r = e, z0 = 0, pas = .0045, couleur = () => [1, 1, 1], ombre = .5, creux = null } = {}) {
  const f = creux ? (x, y, z) => creux(galbe(f2(x, y), z - z0, e, r), x, y, z) : (x, y, z) => galbe(f2(x, y), z - z0, e, r);
  const m = piece(nom === 'nacre' ? 'lisse' : nom, sculpte(f, [x0 - .02, y0 - .02, z0 - e - .015, x1 + .02, y1 + .02, z0 + e + .015], pas, { couleur, ombre }));
  if (nom === 'nacre') { m.material = nacre(); m.name = 'nacre'; }
  g.add(m); return f;
}
/* contour d'un volume sculpté, relevé en rayons depuis un centre (pour y poser un liseré) */
const contour = (f, cx, cy, z, n = 64, R = .8) => Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, [p] = surface(f, [cx + Math.cos(a) * R, cy + Math.sin(a) * R, z], [-Math.cos(a), -Math.sin(a), 0], 2); return p; });
/* cadre rond façon amulette pilote : dos, bord roulé, filet, grènetis (perles optionnelles) */
function cadreRond(k, o, R, { perles = null, grenetis = 26 } = {}) {
  k.plaque(o.metal, o.couleur, ovale(R + .03, R + .03), .05, 0, 0, -.02, { bord: .01 });
  k.tube(o.metal, o.couleur, ovale(R + .015, R + .015).map(([x, y]) => [x, y, .03]), .032, 96, 12, true);
  k.tube(o.metal, o.clair, ovale(R - .018, R - .018).map(([x, y]) => [x, y, .042]), .01, 96, 8, true);
  for (let i = 0; i < grenetis; i++) { const t = (i + .5) / grenetis * PI * 2; k.boule(perles ? 'nacre' : o.metal, perles || o.clair, perles ? .022 : .019, Math.sin(t) * (R + .062), Math.cos(t) * (R + .062), .025, { n: 12 }); }
}
const serti = (k, o, c, r, x, y, z, ry = 0) => { k.tore(o.metal, o.clair, r * 1.18, r * .26, x, y, z, { n: 18 }); taille(k, c, r, r * .95, 7, { x, y, z: z + .006, rx: PI / 2, ry }); };
/* bord d'un polygone densifié (coins arrondis par la courbe) */
const densifie = (P, n = 8) => P.flatMap((a, i) => { const b = P[(i + 1) % P.length]; return Array.from({ length: n }, (_, j) => [a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); });
const reduit = (P, q) => P.map(([x, y]) => [x * q, y * q]);
/* cœur (Inigo Quilez) : pointe en (0,0), creux en (0,1) */
const coeur2 = (x, y) => { x = Math.abs(x); if (y + x > 1) return Math.hypot(x - .25, y - .75) - Math.SQRT2 / 4; return Math.sqrt(Math.min(x * x + (y - 1) ** 2, (x - .5 * Math.max(x + y, 0)) ** 2 + (y - .5 * Math.max(x + y, 0)) ** 2)) * Math.sign(x - y); };
const lisse = (pts, n = 2) => { let p = pts; for (let k = 0; k < n; k++) { const q = []; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; q.push([a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25], [a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75]); } p = q; } return p; };
/* langue de flamme : chaîne de segments dont le rayon décroît de r0 à r1 */
const langue = (x, y, P, r0, r1) => { let d = 9; const n = P.length - 1; for (let i = 0; i < n; i++) d = Math.min(d, capsule(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], r0 + (r1 - r0) * i / n, r0 + (r1 - r0) * (i + 1) / n)); return d; };
const segs = (x, y, P, r) => { let d = 9; for (let i = 0; i + 1 < P.length; i++) d = Math.min(d, capsule(x, y, P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], r)); return d; };

const EMBLEMES = {
  /* COLOMBE : colombe de nacre en vol, rameau d'olivier au bec, sur un ciel d'émail ; cadre d'or perlé et gloire de rayons */
  colombe(g, k, o) {
    const R = .33;
    k.plaque(o.metal, o.couleur, etoile(R * 1.36, R * 1.1, 12), .024, 0, 0, -.03, { bord: .006 });
    k.plaque(o.metal, o.clair, etoile(R * 1.22, R * 1.08, 12, PI / 2 + PI / 12), .018, 0, 0, -.022, { bord: .005 });
    cadreRond(k, o, R, { perles: '#f4f0f6', grenetis: 22 });
    k.plaque('email', o.fond, ovale(R - .01, R - .01), .012, 0, 0, .018);
    for (const [x, y] of [[-(R + .07), 0], [R + .07, 0], [0, -(R + .07)]]) serti(k, o, o.pierre, .034, x, y, .03);
    const s = R * 1.2, dx = -.1, dy = -.08, U = (x, y) => [(x / s) - dx, (y / s) - dy];
    const aile = poly(lisse([[-.1, .06], [-.17, .22], [-.19, .4], [-.13, .57], [-.03, .7], [.03, .6], [.1, .64], [.14, .52], [.23, .56], [.26, .43], [.36, .45], [.36, .33], [.45, .31], [.4, .19], [.3, .08], [.16, .02]], 1));
    const oiseau = (x, y) => { [x, y] = U(x, y);
      let d = ellipse(x, y, .03, -.06, .3, .135, -.38);
      d = uni(d, ellipse(x, y, -.3, .1, .118, .108), .06);
      d = uni(d, capsule(x, y, .24, -.15, .52, -.3, .065, .13), .05);
      d = uni(d, aile(x, y), .045);
      return d * s; };
    const blanc = rgb('#f7f4fb');
    gonfle(g, 'nacre', oiseau, [-.3, -.26, .32, .34], { e: .03, r: .028, z0: .06, couleur: () => blanc, ombre: .7 });
    const X = (x, y) => [(x + dx) * s, (y + dy) * s];
    { const [x, y] = X(-.43, .09); k.boule(o.metal, o.couleur, .022, x, y, .07, { sx: 1.7, sy: .75, sz: .8, rz: .15 }); }
    { const [x, y] = X(-.31, .12); k.boule('email', '#1c1426', .011, x, y + .004, .095, { n: 10 }); }
    // rameau d'olivier : tige d'or, feuilles et deux olives
    const T = [X(-.45, .08), X(-.52, -.02), X(-.56, -.14), X(-.54, -.27)];
    k.tube(o.metal, o.couleur, T.map(([x, y]) => [x, y, .075]), .007, 16, 6);
    [[-.5, .0, .9, 1], [-.58, -.05, -.6, -1], [-.52, -.13, .8, 1], [-.61, -.18, -.5, -1], [-.55, -.25, .6, 1]].forEach(([fx, fy, a]) => { const [x, y] = X(fx, fy); k.boule('email', o.feuilles || '#6b9a2e', .036, x, y, .078, { sx: .36, sy: 1, sz: .3, rz: a, n: 10 }); });
    for (const [fx, fy] of [[-.47, -.09], [-.59, -.27]]) { const [x, y] = X(fx, fy); k.boule('email', '#3f5a1a', .017, x, y, .085, { n: 10 }); }
    if (o.lueur) for (const [x, y, q] of [[-R * .62, R * .55, 1], [R * .68, -R * .5, .7], [R * .2, -R * .66, .55]]) k.plaque('lumineux', o.lueur, etoile(.045 * q, .009 * q, 4), .004, x, y, .1);
    return R + .07;
  },

  /* PHÉNIX : oiseau de feu aux ailes ouvertes ; plumes d'émail rouge à pointe orangée derrière, ailes et corps d'or devant, opale de feu au cœur */
  phenix(g, k, o) {
    const feu = [rgb('#b0101a'), rgb('#ff4a10'), rgb('#ff9e18')], or = rgb(o.couleur), orc = rgb(o.clair);
    const AILE = [[.06, .02], [.2, .22], [.4, .42], [.7, .58], [.63, .46], [.76, .4], [.64, .31], [.74, .21], [.6, .16], [.66, .04], [.5, .05], [.52, -.08], [.36, -.04], [.26, -.11], [.12, -.08]];
    const ailes = [1, -1].map(q => poly(lisse(AILE.map(([x, y]) => [q * x, y]), 1)));
    const ailesOr = [1, -1].map(q => poly(lisse(AILE.map(([x, y]) => [q * (x * .66 + .02), y * .62 + .07]), 1)));
    const plumes = (x, y) => {
      let d = Math.min(ailes[0](x, y), ailes[1](x, y));
      d = uni(d, ellipse(x, y, 0, -.2, .11, .15), .04);
      for (const P of [[[0, -.12], [-.12, -.26], [-.22, -.36], [-.31, -.35], [-.35, -.27]], [[0, -.12], [.03, -.32], [-.04, -.49], [.02, -.63], [.09, -.67]], [[0, -.12], [.12, -.26], [.22, -.36], [.31, -.35], [.35, -.27]]]) d = uni(d, langue(x, y, P, .09, .014), .045);
      for (const P of [[[0, .3], [.06, .42], [.14, .5]], [[0, .3], [.02, .44], [.03, .56]], [[0, .3], [-.03, .42], [-.06, .5]]]) d = uni(d, langue(x, y, P, .04, .01), .02);
      return d;
    };
    gonfle(g, 'email', plumes, [-.8, -.78, .8, .6], { e: .024, z0: 0, pas: .006, ombre: .55, couleur: (x, y) => { const r = Math.hypot(x, y * 1.15); return mele(mele(feu[0], feu[1], pas01(.2, .48, r)), feu[2], pas01(.5, .74, r)); } });
    const corps = (x, y) => {
      let d = ellipse(x, y, 0, -.02, .12, .17);
      d = uni(d, capsule(x, y, 0, .1, -.02, .27, .062, .05), .04);
      d = uni(d, ellipse(x, y, -.03, .31, .07, .065), .03);
      d = uni(d, capsule(x, y, -.09, .31, -.17, .27, .024, .006), .01);
      d = uni(d, Math.min(ailesOr[0](x, y), ailesOr[1](x, y)), .04);
      return d;
    };
    gonfle(g, o.metal, corps, [-.52, -.22, .52, .44], { e: .03, z0: .04, pas: .005, ombre: .65, couleur: (x, y, z, nx, ny) => mele(or, orc, .25 + .3 * Math.max(0, ny)) });
    k.tore(o.metal, o.clair, .092, .016, 0, -.02, .078, { n: 28 });
    k.dome('gemme', o.pierre, 1, 0, -.02, .073, { sx: .085, sy: .07, sz: .11, rx: PI / 2, n: 14 });
    k.boule('email', '#20100c', .012, -.05, .325, .072, { n: 8 });
    for (const [x, y, q] of [[-.35, -.25, 1], [.35, -.25, 1], [.09, -.68, 1.1], [.14, .51, .8], [.03, .57, .8], [-.06, .51, .7]]) k.boule('lumineux', o.lueur || '#ffb040', .02 * q, x, y, .03, { sy: 1.5, n: 10 });
    return .46;
  },

  /* DRAGON : dragon d'argent enroulé autour d'un gros rubis, tête en haut, ailes de chauve-souris, queue en fer de lance */
  dragon(g, k, o) {
    serti(k, o, o.pierre, .155, 0, -.02, .0);
    const N = 26, P = [[-.02, .3, .05], [.06, .24, .045]];
    for (let i = 0; i <= N; i++) { const t = i / N, a = .42 + t * PI * 2 * .86, rho = .245 + .01 * Math.sin(t * 9); P.push([Math.sin(a) * rho, Math.cos(a) * rho - .02, .03 + .025 * Math.sin(t * PI * 2.2)]); }
    P.push([-.36, .08, .02], [-.42, .16, .015]);
    corne(k, o.metal, o.couleur, P, .058, .014, 70, 10, { fin: .9 });
    // fer de lance au bout de la queue
    k.plaque(o.metal, o.clair, [[0, .07], [.045, 0], [.02, .005], [0, -.03], [-.02, .005], [-.045, 0]], .016, -.43, .18, .015, { rz: .5, bord: .005 });
    // crête : piquants le long du dos
    for (let i = 2; i < N; i += 2) { const t = i / N, a = .42 + t * PI * 2 * .86, rho = .245 + .058 * (1 - t * .75); k.boule(o.metal, o.clair, .028 * (1 - t * .6), Math.sin(a) * rho, Math.cos(a) * rho - .02, .03 + .025 * Math.sin(t * PI * 2.2), { sx: .45, sy: 1.3, sz: .45, rz: -a, n: 8 }); }
    // tête de profil tournée vers la gauche, gueule entrouverte, cornes rejetées en arrière
    k.pousse(-.07, .36, .06, 0, 1.5);
    k.boule(o.metal, o.couleur, .062, .01, 0, 0, { sx: 1.15, sy: .95, sz: .85, rz: .25 });
    k.boule(o.metal, o.couleur, .044, -.075, .018, .008, { sx: 1.55, sy: .62, sz: .72, rz: .32 });
    k.boule(o.metal, o.sombre || o.couleur, .034, -.07, -.03, .0, { sx: 1.6, sy: .45, sz: .66, rz: .05 });
    k.boule('email', '#3a0a0e', .02, -.09, -.008, .01, { sx: 1.6, sy: .5, sz: .5, rz: .15 });
    k.boule('gemme', o.oeil || '#ff2a1a', .015, -.02, .03, .045, { n: 8 });
    for (const q of [-1, 1]) corne(k, o.metal, o.clair, [[.02, .04, q * .025], [.08, .09, q * .03], [.15, .12, q * .02]], .02, .004, 8, 6);
    for (const [x, y] of [[.07, -.02], [.06, -.05]]) k.boule(o.metal, o.clair, .012, x, y, 0, { sx: 2, sy: .6, sz: .6, rz: -.4 });
    k.tire();
    // ailes : membrane d'acier sombre tendue sur des doigts d'argent
    for (const s of [-1, 1]) {
      const W = [[0, 0], [.08, .1], [.2, .2], [.34, .26], [.31, .17], [.27, .1], [.22, .1], [.19, .02], [.13, .03], [.09, -.04]];
      k.plaque('acier', o.membrane || '#6d7684', W.map(([x, y]) => [s * x * 1.3, y * 1.3]), .014, s * .08, .2, -.035, { bord: .004 });
      for (const [x, y] of [[.34, .26], [.27, .1], [.19, .02]]) k.tube(o.metal, o.clair, [[s * .08, .2, -.025], [s * (.08 + x * .65), .2 + y * .78 + .025, -.022], [s * (.08 + x * 1.3), .2 + y * 1.3, -.025]], .009, 8, 6);
    }
    return .46;
  },

  /* ŒIL : œil protecteur (blanc d'émail, iris de saphir) serti dans un écu d'argent au champ d'émail sombre */
  oeil(g, k, o) {
    const w = .3, h = .4, ecu = n => { const p = [[-w, h * .5], [w, h * .5]]; for (let i = 1; i <= n; i++) { const t = i / n; p.push([w * Math.cos(t * PI / 2) ** .8, h * .5 - h * (.35 + .65 * Math.sin(t * PI / 2)) * 1.45]); } for (let i = n - 1; i >= 1; i--) { const t = i / n; p.push([-w * Math.cos(t * PI / 2) ** .8, h * .5 - h * (.35 + .65 * Math.sin(t * PI / 2)) * 1.45]); } return p; };
    const E = ecu(14).map(([x, y]) => [x, y + .03]);
    k.plaque(o.metal, o.couleur, reduit(E, 1.08), .05, 0, 0, -.02, { bord: .012 });
    k.tube(o.metal, o.clair, densifie(reduit(E, 1.04), 4).map(([x, y]) => [x, y, .028]), .026, 160, 10, true);
    k.plaque('email', o.fond, reduit(E, .93), .012, 0, 0, .02);
    // amande de l'œil
    const L = [], A = .25, B = .13; for (let i = 0; i < 32; i++) { const t = i / 32 * PI * 2, x = Math.cos(t) * A, y = Math.sin(t) * B * (1 - .25 * Math.cos(t) ** 2); L.push([x, y]); }
    k.plaque('email', o.blanc || '#f3efe6', L, .02, 0, .02, .035, { bord: .008 });
    k.tube(o.metal, o.paupiere || o.couleur, L.map(([x, y]) => [x, y + .02, .05]), .014, 64, 8, true);
    k.dome('gemme', o.pierre, 1, 0, .02, .045, { sx: .085, sy: .03, sz: .085, rx: PI / 2, n: 18 });
    k.dome('email', '#0c0a14', 1, 0, .02, .06, { sx: .036, sy: .02, sz: .036, rx: PI / 2, n: 14 });
    k.boule('lumineux', '#ffffff', .01, -.026, .045, .078, { n: 8 });
    for (let i = 0; i < 5; i++) { const a = PI * (.25 + i * .125), x = Math.cos(a) * .2, y = Math.sin(a) * .16 + .02; k.boite(o.metal, o.couleur, .016, .06, .014, x * 1.12, y * 1.05, .04, 0, 0, -(a - PI / 2)); }
    serti(k, o, o.pierre, .03, 0, -.2, .03);
    return h * .5 + .08;
  },

  /* CHOUETTE : chouette d'or perchée sur un croissant de lune, yeux d'améthyste, étoiles aux pointes, larme violette */
  chouette(g, k, o) {
    const or = rgb(o.couleur), orc = rgb(o.clair), ors = fois(rgb(o.couleur), .62);
    const corps = (x, y) => {
      let d = ellipse(x, y, 0, -.04, .16, .2);
      d = uni(d, ellipse(x, y, 0, .15, .18, .125), .07);
      for (const q of [-1, 1]) { d = uni(d, capsule(x, y, q * .11, .22, q * .165, .3, .032, .01), .025); d = uni(d, ellipse(x, y, q * .15, -.07, .07, .155, q * .15), .015); }
      return d;
    };
    gonfle(g, o.metal, corps, [-.24, -.25, .24, .32], { e: .055, r: .05, z0: .02, couleur: (x, y, z, nx, ny) => {
      let c = mele(or, orc, .2 + .3 * Math.max(0, ny));
      if (Math.abs(x) > .095 && y < .06) c = mele(c, ors, .5 + .2 * (((y * 16) % 1 + 1) % 1 < .35));   // ailes, rangs de plumes
      else if (y < .03 && y > -.2 && (((y * 20 + Math.abs(x) * 8) % 1 + 1) % 1) < .28) c = fois(c, .8);   // chevrons du poitrail
      return c; } });
    for (const q of [-1, 1]) { k.tore(o.metal, o.couleur, .07, .012, q * .07, .15, .07, { n: 24 }); k.plaque('email', o.blanc || '#f1ece0', ovale(.066, .066), .016, q * .07, .15, .068); k.dome('gemme', o.pierre, 1, q * .07, .15, .074, { sx: .046, sy: .026, sz: .046, rx: PI / 2, n: 14 }); k.boule('email', '#120a1c', .019, q * .07, .15, .096, { n: 10, sz: .5 }); k.boule('lumineux', '#ffffff', .006, q * .07 - .012, .163, .104, { n: 6 }); }
    k.boule(o.metal, o.clair, .022, 0, .09, .09, { sx: .8, sy: 1.35, sz: .9 });
    taille(k, o.pierre, .04, .04, 7, { x: 0, y: -.1, z: .08, rx: PI / 2 });
    // croissant de lune en perchoir, une étoile à chaque pointe, larme dessous
    const C = []; for (let i = 0; i <= 24; i++) { const a = PI * (1.08 + i / 24 * .84); C.push([Math.cos(a) * .31, -.02 + Math.sin(a) * .31]); } for (let i = 24; i >= 0; i--) { const a = PI * (1.08 + i / 24 * .84); C.push([Math.cos(a) * .27, .03 + Math.sin(a) * .27]); }
    k.plaque(o.metal, o.couleur, C, .045, 0, 0, .03, { bord: .01 });
    for (const q of [-1, 1]) k.plaque(o.metal, o.clair, etoile(.065, .028, 5), .025, q * .3, -.08, .045, { bord: .006 });
    for (const q of [-1, 1]) k.boule(o.metal, o.clair, .02, q * .05, -.245, .07, { sx: 1.3, sy: .8 });
    k.tore(o.metal, o.couleur, .02, .007, 0, -.345, .02, { ry: PI / 2, n: 12 });
    k.boule('gemme', o.pierre, .04, 0, -.4, .02, { n: 7, sy: 1.4, sz: .7 });
    return .32;
  },

  /* ÉPÉES : losange d'acier sombre, champ d'émail violet, deux épées croisées qui débordent, grosse améthyste au croisement */
  epees(g, k, o) {
    const a = .28, b = .35, L = [[0, b], [a, 0], [0, -b], [-a, 0]];
    k.plaque(o.metal2 || 'acier', o.sombre, reduit(L, 1.12), .05, 0, 0, -.02, { bord: .012 });
    k.tube(o.metal2 || 'acier', o.sombre, densifie(reduit(L, 1.06), 10).map(([x, y]) => [x, y, .03]), .03, 120, 10, true);
    k.tube(o.metal, o.couleur, densifie(reduit(L, .93), 10).map(([x, y]) => [x, y, .044]), .011, 120, 8, true);
    k.plaque('email', o.fond, reduit(L, .9), .012, 0, 0, .02);
    for (const s of [-1, 1]) {
      k.pousse(0, -.01, .055 + s * .004, 0, 1.28, 0, s * .7);
      k.plaque('acier', o.lame || '#d9dfe7', [[-.03, .17], [.03, .17], [.03, -.36], [0, -.43], [-.03, -.36]], .018, 0, 0, 0, { bord: .006 });
      k.boite('acier', '#8b93a0', .008, .5, .022, 0, -.34, 0);
      k.boite(o.metal, o.couleur, .17, .034, .036, 0, .16, 0); for (const q of [-1, 1]) k.boule(o.metal, o.clair, .022, q * .09, .177, 0, { n: 10 });
      k.cyl('cuir', o.poignee || '#3a1f50', .021, .024, .11, 10, 0, .19, 0);
      k.boule(o.metal, o.clair, .032, 0, .32, 0, { n: 12 });
      k.tire();
    }
    serti(k, o, o.pierre, .085, 0, -.01, .08);
    for (const [x, y] of [[-a * 1.02, 0], [a * 1.02, 0], [0, -b * 1.02]]) serti(k, o, o.pierre, .032, x, y, .045);
    if (o.lueur) for (const [x, y, q] of [[-.2, .26, 1], [.24, -.22, .8], [.06, .3, .6]]) k.plaque('lumineux', o.lueur, etoile(.05 * q, .01 * q, 4), .004, x, y, .12);
    return b * 1.12;
  },

  /* CŒUR RECOUSU : cœur d'émail rouge fendu, tenu par des points d'argent, liseré d'argent */
  coeur(g, k, o) {
    const S = .5, y0 = -.27, F = [[0, 1.0], [.09, .83], [-.06, .67], [.08, .5], [-.05, .35], [.05, .21], [0, .1]].map(([x, y]) => [x * S, y * S + y0]);
    const forme = (x, y) => coeur2(x / S, (y - y0) / S) * S;
    const fente = (x, y) => segs(x, y, F, .0);
    const rouge = rgb(o.fond), sombre = rgb('#3a0a10');
    const creux = (d, x, y, z) => moins(d, Math.max(fente(x, y) - .011, .03 - z), .006);
    const f = gonfle(g, 'email', forme, [-.32, y0, .32, y0 + .56], { e: .045, r: .04, z0: 0, creux, couleur: (x, y, z, nx, ny) => { const c = mele(rouge, fois(rouge, 1.25), .3 * Math.max(0, ny)); return fente(x, y) < .016 ? sombre : c; } });
    k.tube(o.metal, o.couleur, contour(f, 0, y0 + .28, 0, 72), .016, 144, 8, true);
    for (let i = 1; i < F.length - 1; i++) { const [x, y] = F[i], [px, py] = F[i - 1], [nx, ny] = F[i + 1], ux = nx - px, uy = ny - py, l = Math.hypot(ux, uy), vx = -uy / l * .055, vy = ux / l * .055;
      k.tube(o.metal, o.clair, [[x - vx, y - vy, .03], [x - vx * .85, y - vy * .85, .052], [x + vx * .85, y + vy * .85, .052], [x + vx, y + vy, .03]], .008, 10, 6); }
    return y0 + S * 1.0 + .02;
  },

  /* PIÈCE : grosse pièce d'or frappée d'une balance, dans un anneau d'émail bordeaux clouté d'or, rubis en haut */
  piece(g, k, o) {
    const R = .25, R2 = .33;
    k.plaque('email', o.fond, ovale(R2, R2), .04, 0, 0, 0, { trous: [ovale(R - .005, R - .005).reverse()], bord: .006 });
    k.tore(o.metal, o.couleur, R2 + .005, .018, 0, 0, .012, { n: 64 }); k.tore(o.metal, o.couleur, R - .005, .014, 0, 0, .014, { n: 64 });
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * PI * 2; k.boule(o.metal, o.clair, .018, Math.sin(a) * (R + R2) / 2, Math.cos(a) * (R + R2) / 2, .03, { n: 10 }); }
    k.pousse(0, 0, 0, 0, 1, PI / 2);
    k.tour(o.metal, o.couleur, [[.0005, -.022], [R * .99, -.022], [R, -.01], [R, .016], [R * .96, .028], [R * .88, .024], [R * .86, .012], [.0005, .012]], 64);
    k.tire();
    const z = .016;
    k.boite(o.metal, o.clair, .02, .24, .02, 0, -.15, z); k.boite(o.metal, o.clair, .13, .022, .022, 0, -.155, z);
    k.boite(o.metal, o.clair, .27, .018, .02, 0, .085, z, 0, 0, .06); k.boule(o.metal, o.clair, .022, 0, .11, z, { n: 10 });
    for (const s of [-1, 1]) { const x = s * .12, yb = .085 + s * -.008; for (const q of [-1, 1]) k.tube(o.metal, o.clair, [[x, yb, z], [x + q * .045, -.03, z]], .004, 2, 4); k.dome(o.metal, o.clair, .055, x, -.03, z, { sy: .45, rx: PI, n: 16 }); }
    serti(k, o, o.pierre, .04, 0, R2 + .02, .02);
    return R2 + .07;
  },

  /* SYLVESTRE : cadre ovale de bois sculpté, lierre et fleurs blanches, grosse émeraude ronde-bosse */
  sylvestre(g, k, o) {
    const a = .24, b = .32, w = .045, bois = rgb(o.bois), boisS = fois(rgb(o.bois), .55);
    const anneau2 = (x, y) => Math.abs(ellipse(x, y, 0, 0, a, b)) - w;
    gonfle(g, 'bois', anneau2, [-a - w, -b - w, a + w, b + w], { e: .04, r: .036, z0: .0, pas: .005, ombre: .6, couleur: (x, y) => { const t = Math.atan2(x, y), v = bruit3(t * 3, Math.hypot(x, y) * 40, 0); return mele(bois, boisS, pas01(.45, .75, v)); } });
    k.plaque(o.metal, o.couleur, ovale(a - .01, b - .01), .03, 0, 0, -.01);
    k.tube(o.metal, o.clair, ovale(a - w + .004, b - w + .004).map(([x, y]) => [x, y, .03]), .012, 80, 8, true);
    k.dome('gemme', o.pierre, 1, 0, 0, .02, { sx: a - w - .01, sy: .1, sz: b - w - .01, rx: PI / 2, n: 12 });
    const lierre = s => lisse([[0, -.3], [.14, -.38], [.3, -.34], [.36, -.2], [.52, -.06], [.44, .08], [.27, .1], [.2, .3], [.08, .42], [0, .62], [-.08, .42], [-.2, .3], [-.27, .1], [-.44, .08], [-.52, -.06], [-.36, -.2], [-.3, -.34], [-.14, -.38]], 2).map(([x, y]) => [x * s, y * s]);
    const F = [[-.2, .25, .5, 0], [.02, .34, -.1, 1], [.22, .22, -.7, 0], [-.27, -.02, 1.3, 1], [.26, -.17, -2.0, 1], [.04, -.33, 3.0, 0], [-.2, -.25, 2.4, 0]];
    F.forEach(([x, y, r, c], i) => { k.plaque('email', c ? o.feuilleClair : o.feuille, lierre(.12 - .015 * (i % 2)), .016, x, y, .06, { rz: r, bord: .006 }); });
    for (const [x, y] of [[-.08, .33], [.13, .3], [-.13, -.31]]) { for (let i = 0; i < 5; i++) { const t = i / 5 * PI * 2; k.boule('email', o.fleur, .024, x + Math.sin(t) * .024, y + Math.cos(t) * .024, .085, { sz: .45, n: 10 }); } k.boule('email', o.coeurFleur, .014, x, y, .095, { n: 8 }); }
    return b + w + .01;
  },
};

export function talisman(P = {}) {
  const o = { embleme: 'colombe', metal: 'or', couleur: '#d9a84e', clair: '#f6d68a', fond: '#2f6fc0', pierre: '#2fb3c6', attache: 'chaine', lien: '#7a1a1a', lienMat: 'tissu', noeud: null, noeudMat: null, echelle: .84, ...P };
  const g = new THREE.Group(), k = new Kit(61); k.varie = .03;
  const haut = EMBLEMES[o.embleme](g, k, o);
  k.tore(o.metal, o.couleur, .042, .013, 0, haut + .025, -.01, { ry: PI / 2, n: 20 });                  // bélière
  if (o.attache === 'chaine') chaine(k, o.metal, o.couleur, o.clair, haut + .062, { s: o.echelle });
  else if (o.attache === 'cordon') cordon(k, o.lienMat, o.lien, haut + .058, { s: o.echelle, r: o.lienR || .017, noeud: o.noeud, mn: o.noeudMat || o.metal });
  g.add(poser(monter(k), 'nacre', nacre()));
  return g;
}
