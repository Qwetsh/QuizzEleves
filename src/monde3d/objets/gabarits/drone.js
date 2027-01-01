/* DRONE : petit drone de science-fiction, rond et sympathique (un grand œil-caméra), lisible de loin par sa silhouette et sa couleur.
   Coques : 'quadri' (nacelle et quatre bras en X), 'boule' (sphère), 'soucoupe' (disque et dôme), 'bloc' (caisson aux arêtes douces).
   Propulsion : 'rotor' (hélice carénée, moyeu, deux pales) ou 'reacteur' (nacelle verticale, tuyère qui luit dessous).
   Accessoire (un par drone) :
     'barriere'  : planche de barrage rayée qui pend sous le drone, accrochée par deux câbles (le blocus) ;
     'museliere' : panier de barreaux sur le museau, sangle de cuir et boucle, petites oreilles (la muselière) ;
     'silence'   : haut-parleur barré d'une croix à l'avant, ondes en arcs de part et d'autre (l'onde de silence) ;
     'brouilleur': écran à l'avant traversé d'un signal en zigzag, mât d'antenne à barreaux, parabole, globe et éclairs (le brouillage).
   drone({ coque, coqueNom, couleur, clair, sombre, metal, metalNom, cl, bande: { couleur, type: 'dos' | 'ceinture' } | null,
           helices: { type, pos: [[x, y, z]], rayon, carter, carterNom, pale, lueur, moyeu },
           oeil: { y, taille, iris }, antennes: [{ x, z, h, penche, bout, boutNom }], gemmes, accessoire: { type, … } })
   Repère : centre de la coque en (0, 0, 0), avant (l'œil) vers +z, haut vers +y. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte, uni, oeuf, os2, pave, pas01, rgb, mele, fois, bruit3, surface, vers } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const verres = {};
const matVerre = op => verres[op] ||= new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: .1, roughness: .03, clearcoat: 1, transparent: true, opacity: op, depthWrite: false });
const PI = Math.PI;
/* coques : distance signée et boîte englobante */
const COQUES = {
  quadri: o => { const R = o.bras || .2, f = (x, y, z) => { let d = oeuf(x, y, z, .105, .066, .13); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { d = uni(d, os2(x, y, z, [sx * .05, -.005, sz * .05], [sx * R, .008, sz * R], .024, .017), .03); d = uni(d, oeuf(x - sx * R, y - .006, z - sz * R, .03, .022, .03), .012); } return d; }; return { f, B: [-R - .04, -.08, -R - .04, R + .04, .08, R + .04], nacelle: (x, y, z) => oeuf(x, y, z, .105, .066, .13) }; },
  boule: o => { const r = o.rayon || .15; return { f: (x, y, z) => Math.hypot(x, y, z) - r, B: [-r - .02, -r - .02, -r - .02, r + .02, r + .02, r + .02] }; },
  soucoupe: () => ({ f: (x, y, z) => uni(oeuf(x, y, z, .24, .052, .24), oeuf(x, y - .03, z, .115, .095, .115), .035), B: [-.26, -.07, -.26, .26, .14, .26] }),
  bloc: () => ({ f: (x, y, z) => pave(x, y, z, .125, .098, .095, .045), B: [-.14, -.115, -.115, .14, .115, .115] }),
};

/* l'œil-caméra : lunette de métal, fond noir, iris lumineux, pupille, verre bombé et reflet */
function oeil(k, o, f, E) {
  const [p, n] = surface(f, [0, E.y || 0, .6], [0, 0, -1]), { ry, rx } = vers(n), r = E.taille || .05;
  k.pousse(p[0], p[1], p[2] - .004, ry, 1, rx);
  k.cyl(o.metalNom, o.metal, r * 1.24, r * 1.32, .02, 36, 0, -.01, .002, { rx: PI / 2 });
  k.tore(o.metalNom, o.cl, r * 1.24, r * .1, 0, 0, .012, { n: 40 });
  k.cyl('email', '#07080e', r, r, .006, 36, 0, -.003, .013, { rx: PI / 2 });
  k.plaque('lumineux', E.iris, Array.from({ length: 36 }, (_, i) => [Math.cos(i / 36 * PI * 2) * r * .72, Math.sin(i / 36 * PI * 2) * r * .72]), .003, 0, 0, .017, { trous: [Array.from({ length: 24 }, (_, i) => [Math.cos(-i / 24 * PI * 2) * r * .36, Math.sin(-i / 24 * PI * 2) * r * .36])] });
  k.cyl('email', '#07080e', r * .36, r * .36, .003, 24, 0, -.0015, .017, { rx: PI / 2 });
  k.dome('verre', '#dceaf6', r * 1.02, 0, 0, .014, { rx: PI / 2, sy: .5, n: 32 });
  k.boule('lumineux', '#ffffff', r * .15, -r * .4, r * .4, .014 + r * .4, { n: 10, sz: .5 });
  k.boule('lumineux', '#ffffff', r * .07, r * .2, r * .52, .014 + r * .36, { n: 8, sz: .5 });
  k.tire();
}
/* hélice carénée horizontale */
function rotor(k, o, H, x, y, z, a0 = 0) {
  const rr = H.rayon || .1, e = .012, h = .017, M = H.carterNom || 'email';
  k.tour(M, H.carter, [[rr - e * .3, -h], [rr + e, -h * .9], [rr + e * 1.3, 0], [rr + e, h * .9], [rr - e * .3, h], [rr - e * .6, 0], [rr - e * .3, -h]], 48, x, y, z);
  k.cyl(o.metalNom, o.metal, .015, .019, .02, 16, x, y - .01, z);
  if (H.moyeu) k.boule('gemme', H.moyeu, .016, x, y + .014, z, { n: 8, sy: .8 }); else k.dome(o.metalNom, o.cl, .015, x, y + .01, z, { sy: .7 });
  const pale = [[.012, -.006], [rr * .45, -.016], [rr * .85, -.012], [rr * .92, 0], [rr * .85, .01], [rr * .45, .012], [.012, .006]];
  for (const a of [a0, a0 + PI]) { k.pousse(x, y + .006, z, 0, 1, -PI / 2, a); k.pousse(0, 0, 0, 0, 1, .22, 0); k.plaque('email', H.pale, pale, .004, 0, 0, 0, {}); k.tire(); k.tire(); }
  k.tore(M, H.carter, rr * .52, .004, x, y - h * .7, z, { rx: PI / 2, n: 24 });   // croisillon qui tient le moyeu
  for (const a of [a0 + PI / 2, a0 + PI * 1.5]) k.tube(M, H.carter, [[x, y - h * .7, z], [x + Math.cos(a) * rr * .98, y - h * .7, z + Math.sin(a) * rr * .98]], .0045, 4, 6);
}
/* réacteur vertical : nacelle, bague, tuyère, lueur dessous */
function reacteur(k, o, H, x, y, z) {
  const r = H.rayon || .04;
  k.tour(H.carterNom || 'email', H.carter, [[r * .85, -.045], [r, -.03], [r * 1.05, 0], [r, .03], [r * .7, .048], [0, .05]], 28, x, y, z);   // profil de bas en haut : faces vers l'extérieur
  k.tore(o.metalNom, o.cl, r * 1.02, .006, x, y + .004, z, { rx: PI / 2, n: 28 });
  k.tour(o.metalNom, o.metal, [[0, -.058], [r * .6, -.06], [r * .9, -.068], [r * .95, -.06], [r * .82, -.042]], 28, x, y, z);
  k.cyl('lumineux', H.lueur, r * .62, r * .62, .004, 24, x, y - .066, z);
  k.cone('lumineux', H.lueur, r * .45, .05, 16, x, y - .066, z, { rx: PI });
}

/* --- accessoires --- */
/* ligne brisée densifiée : un tube qui la suit garde ses angles vifs (éclairs) */
const brise = (pts, n = 6) => pts.slice(1).flatMap((b, i) => { const a = pts[i]; return Array.from({ length: n }, (_, j) => a.map((v, q) => v + (b[q] - v) * j / n)); }).concat([pts.at(-1)]);
const coupeX = (p, a, b) => { const c = (q, s, v) => { const o = []; q.forEach((P, i) => { const Q = q[(i + 1) % q.length], u = s * (P[0] - v), w = s * (Q[0] - v); if (u >= 0) o.push(P); if (u * w < 0) { const t = u / (u - w); o.push([P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]); } }); return o; }; return c(c(p, 1, a), -1, b); };
function barriere(k, o, A, f) {
  const W = A.largeur || .4, h = A.hauteur || .075, e = .024, y0 = A.y || -.2, s = h * 1.1, pente = h * .9;
  // planche : bandes obliques alternées
  for (let i = -8, j = 0; i < 8; i++, j++) {
    const x0 = i * s, p = coupeX([[x0, -h / 2], [x0 + s, -h / 2], [x0 + s + pente, h / 2], [x0 + pente, h / 2]], -W / 2, W / 2);
    if (p.length > 2) k.plaque('email', j % 2 ? A.claire : A.rayure, p, e, 0, y0, 0, {});
  }
  // embouts et câbles
  for (const sx of [-1, 1]) {
    k.boite(o.metalNom, o.metal, .02, h + .014, e + .012, sx * (W / 2 + .008), y0 - h / 2 - .007, 0);
    const [p] = surface(f, [sx * .06, -.3, 0], [0, 1, 0]), xa = sx * W * .36;
    k.tore(o.metalNom, o.cl, .012, .004, xa, y0 + h / 2 + .012, 0, { n: 12 });
    k.tube('email', A.cable || '#262a34', [[xa, y0 + h / 2 + .02, 0], [(xa + p[0]) / 2, (y0 + h / 2 + p[1]) / 2, 0], [p[0], p[1] + .006, p[2]]], .0048, 10, 6);
    k.boule(o.metalNom, o.metal, .012, p[0], p[1], p[2], { n: 10 });
  }
  // feux de signal en haut de la planche
  if (A.feu) for (const sx of [-1, 1]) { k.cyl(o.metalNom, o.metal, .012, .014, .008, 14, sx * W * .18, y0 + h / 2, 0); k.dome('lumineux', A.feu, .012, sx * W * .18, y0 + h / 2 + .008, 0, { n: 14 }); }
}
function museliere(k, o, A) {
  const Rb = o.rayon || .15, dir = new THREE.Vector3(0, A.bas ?? -.55, .83).normalize(), { ry, rx } = vers([dir.x, dir.y, dir.z]);
  // panier : barreaux du crâne au museau, deux anneaux, grille devant
  k.pousse(0, 0, 0, ry, 1, rx);
  const z1 = Rb * .9, r1 = Rb * .44, z2 = Rb * 1.36, r2 = Rb * .33, nb = 9, cage = A.cage, cn = A.cageNom || 'acierFin';
  for (let i = 0; i < nb; i++) { const t = i / nb * PI * 2 + PI / 2; const c = Math.cos(t), s = Math.sin(t); k.tube(cn, cage, [[c * r1, s * r1, z1], [c * (r1 + r2) * .56, s * (r1 + r2) * .56, (z1 + z2) / 2 + .004], [c * r2, s * r2, z2]], .0065, 12, 6); }
  k.tore(cn, cage, r1, .008, 0, 0, z1, { n: 40 }); k.tore(cn, cage, r2, .009, 0, 0, z2, { n: 40 }); k.tore(cn, cage, (r1 + r2) * .56, .006, 0, 0, (z1 + z2) / 2 + .004, { n: 40 });
  k.tube(cn, cage, [[0, -r2, z2], [0, 0, z2 + .006], [0, r2, z2]], .006, 8, 6); k.tube(cn, cage, [[-r2, 0, z2], [0, 0, z2 + .006], [r2, 0, z2]], .006, 8, 6);
  k.cyl(o.metalNom, o.metal, .016, .016, .008, 16, 0, -.004, z2 + .006, { rx: PI / 2 });
  k.tire();
  // sangle de cuir qui passe derrière l'œil et tient le panier, boucle sur le côté
  k.pousse(0, 0, 0, 0, 1, -PI / 4 - (A.sangleInclin || 0), 0); k.tore('cuir', A.sangle, Rb * 1.015, A.sangleEp || .014, 0, 0, 0, { n: 64 }); k.tire();
  k.pousse(Rb * 1.03, 0, 0, PI / 2, 1, 0, -PI / 4 - (A.sangleInclin || 0));
  k.plaque('argent', A.boucle, [[-.024, -.018], [.024, -.018], [.024, .018], [-.024, .018]], .006, 0, 0, .004, { trous: [[[-.016, -.01], [-.016, .01], [.016, .01], [.016, -.01]]], bord: .002 });
  k.tube('argent', A.boucle, [[0, -.012, .009], [0, .012, .009]], .003, 4, 6);
  k.tire();
  if (A.oreilles) for (const sx of [-1, 1]) { // deux petites oreilles-ailerons, un peu écartées
    k.pousse(sx * Rb * .5, Rb * .78, -.01, 0, 1, -.1, -sx * .5);
    k.plaque('email', o.couleur, [[-.04, 0], [.04, 0], [.012, .085], [-.006, .088]], .022, 0, 0, 0, { bord: .008 });
    k.plaque('email', A.oreilleIn || o.sombre, [[-.022, .012], [.022, .012], [.006, .06], [-.004, .062]], .01, 0, 0, .014, {});
    k.tire();
  }
}
function silence(k, o, A) {
  // haut-parleur à l'avant, sous le rebord, bouche barrée d'une croix
  const yh = A.y ?? -.045, z0 = A.z ?? .12, L = A.long || .11, r0 = .03, r1 = A.bouche || .062;
  k.pousse(A.x || 0, yh, z0, A.lacet || 0, 1, A.pique || 0, 0);
  k.cyl(o.metalNom, o.metal, r0 * 1.15, r0 * 1.15, .05, 20, 0, -.025, -.03, { rx: PI / 2 });
  k.tour('email', A.pavillon || o.sombre, [[r0, 0], [r0 * 1.2, L * .5], [r1 * .9, L * .9], [r1, L], [r1 * .9, L * 1.04], [r0 * 1.1, L * .5], [r0 * .9, 0]], 36, 0, 0, 0, { rx: PI / 2 });
  k.tore(o.metalNom, o.cl, r1 * 1.01, .006, 0, 0, L * 1.0, { n: 40 });
  k.cyl('email', '#16121e', r1 * .92, r1 * .92, .004, 36, 0, -.002, L * .98, { rx: PI / 2 });
  for (let i = 1; i < 4; i++) k.tore('email', '#2c2438', r1 * .23 * i, .0028, 0, 0, L * .99, { n: 32 });
  for (const a of [PI / 4, -PI / 4]) k.boite('email', A.croix, r1 * 2.6, .026, .02, 0, -.013, L + .022, 0, 0, a);
  k.tire();
  // ondes de part et d'autre, de plus en plus fines
  if (A.ondes) for (const sx of [-1, 1]) for (let i = 0; i < A.ondes; i++) {
    const Ro = (A.r0 || .29) + i * (A.pas || .055), ouv = .55 - i * .07, pts = Array.from({ length: 13 }, (_, j) => { const t = (j / 12 - .5) * 2 * ouv; return [sx * Math.cos(t) * Ro, Math.sin(t) * Ro * .8 + (A.yo || .01), 0]; });
    k.tube('lumineux', A.onde, pts, (A.epais || .013) - i * .0028, 24, 6);
  }
}
function brouilleur(k, o, A) {
  // écran à l'avant : fond noir, signal en zigzag, traits de friture
  const zf = .095, Ws = .2, Hs = .13, ys = -.01;
  k.plaque('email', '#0b0b12', [[-Ws / 2, -Hs / 2], [Ws / 2, -Hs / 2], [Ws / 2, Hs / 2], [-Ws / 2, Hs / 2]].map(([x, y]) => [x, y + ys]), .008, 0, 0, zf + .003, { bord: .006 });
  const zz = [[-.08, 0], [-.055, .002], [-.04, .04], [-.022, -.042], [-.004, .032], [.014, -.03], [.03, .02], [.046, -.004], [.08, 0]];
  k.tube('lumineux', A.lueur, zz.map(([x, y]) => [x * 1.05, y * 1.1 + ys, zf + .012]), .0065, 60, 6);
  for (const [x, y, l] of [[-.05, .044, .03], [.04, .042, .022], [-.03, -.046, .026], [.05, -.044, .02]]) k.plaque('lumineux', A.friture, [[0, -.003], [l, -.003], [l, .003], [0, .003]], .002, x - l / 2, y + ys, zf + .011, {});
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) k.boule('gemme', A.gemme, .013, sx * (Ws / 2 + .012), ys + sy * (Hs / 2 + .006), zf - .004, { n: 6, sz: .6 });
  // mât d'antenne à barreaux, globe et éclairs
  const yb = .09, yt = .34;
  k.cyl(o.metalNom, o.metal, .03, .04, .03, 20, 0, yb, -.01);
  k.cyl(o.metalNom, o.metal, .008, .012, yt - yb, 12, 0, yb + .02, -.01);
  for (const [y, l] of [[.2, .09], [.26, .062], [.31, .036]]) { k.tube(o.metalNom, o.metal, [[-l, y, -.01], [l, y, -.01]], .0065, 6, 8); for (const sx of [-1, 1]) k.boule(o.metalNom, o.cl, .01, sx * l, y, -.01, { n: 8 }); }
  k.boule('lumineux', A.lueur, .026, 0, yt + .02, -.01, { n: 16 });
  k.tore(o.metalNom, o.cl, .028, .005, 0, yt + .02, -.01, { rx: PI / 2, n: 24 });
  for (const sx of [-1, 1]) for (const [dy, l, s] of [[.03, .12, 1], [-.01, .1, .8]]) {
    const x0 = sx * .04, y0 = yt + .02 + dy, pts = [[x0, y0], [x0 + sx * l * .3, y0 + .03 * s], [x0 + sx * l * .45, y0 - .01 * s], [x0 + sx * l * .75, y0 + .028 * s], [x0 + sx * l, y0 + .004]];
    k.tube('lumineux', A.lueur, brise(pts.map(([x, y]) => [x, y, -.01])), .007, 120, 6);
  }
  // parabole tournée vers l'avant
  k.pousse(0, .15, .012, 0, 1, PI / 2 - .5, 0);
  k.tour(o.metalNom, o.cl, Array.from({ length: 10 }, (_, i) => { const r = (9 - i) / 9 * .07; return [r, r * r * 6]; }), 36, 0, 0, 0);   // face creuse
  k.tour(o.metalNom, o.metal, Array.from({ length: 10 }, (_, i) => { const r = i / 9 * .07; return [r, r * r * 6 - .005]; }), 36, 0, 0, 0);    // dos
  k.tore(o.metalNom, o.metal, .07, .0045, 0, .07 * .07 * 6 - .002, 0, { rx: PI / 2, n: 36 });
  k.tube(o.metalNom, o.metal, [[0, 0, 0], [0, .05, 0]], .004, 4, 6); k.boule('gemme', A.gemme, .01, 0, .052, 0, { n: 6 });
  k.tire();
}
const ACCESSOIRES = { barriere, museliere, silence, brouilleur };

export function drone(P = {}) {
  const o = { coque: 'quadri', couleur: '#c42228', clair: '#e85a4a', sombre: '#2a2e38', metal: '#c3ccd8', metalNom: 'argent', cl: '#eef2f6', bande: null,
    helices: null, oeil: { y: 0, taille: .05, iris: '#ffd24a' }, antennes: [], accessoire: null, ...P };
  const g = new THREE.Group(), k = new Kit(83); k.varie = .025;
  const Q = COQUES[o.coque](o), f = Q.f, C = rgb(o.couleur), S = rgb(o.sombre), B = o.bande ? rgb(o.bande.couleur) : null;
  // coque peinte : couleur, bande (dos ou ceinture), dessous plus sombre, bras sombres (quadri)
  const teinte = (x, y, z, nx, ny) => {
    let c = mele(C, fois(C, 1.12), .35 * bruit3(x * 8, y * 8, z * 8));
    if (B && o.bande.type === 'dos') c = mele(c, B, pas01(.032, .026, Math.abs(x)) * pas01(-.01, .01, y));
    if (B && o.bande.type === 'ceinture') c = mele(c, B, pas01(o.bande.l + .004, o.bande.l, Math.abs(y - (o.bande.y || 0))));
    if (o.ventre) c = mele(c, S, pas01(o.ventre + .01, o.ventre - .01, y));
    if (Q.nacelle) c = mele(c, S, pas01(.0, .012, Q.nacelle(x, y, z)) * (1 - pas01(.016, .04, Math.hypot(Math.abs(x) - (o.bras || .2), Math.abs(z) - (o.bras || .2)))));
    return mele(c, fois(c, 1.14), .3 * Math.max(0, ny));
  };
  g.add(piece(o.coqueNom || 'email', sculpte(f, Q.B, .0045, { couleur: teinte, ombre: .4 })));
  // propulsion
  const H = o.helices;
  if (H) H.pos.forEach((p, i) => { if (H.type === 'reacteur') reacteur(k, o, H, ...p); else rotor(k, o, H, ...p, (H.angle || .5) + i * .9); });
  if (H?.bras) for (const p of H.pos) { const [q] = surface(f, p, [-p[0], 0, -p[2]]), l = Math.hypot(p[0], p[2]), e = (H.rayon || .04) * .9, fin = [p[0] - p[0] / l * e, p[1], p[2] - p[2] / l * e]; k.tube('email', H.brasCouleur || o.sombre, [[q[0] - p[0] / l * .01, q[1], q[2] - p[2] / l * .01], [(q[0] + fin[0]) / 2, (q[1] + fin[1]) / 2, (q[2] + fin[2]) / 2], fin], H.brasRayon || .014, 8, 8); }
  // œil, antennes
  if (o.oeil) oeil(k, o, f, o.oeil);
  for (const a of o.antennes) {
    const [p] = surface(f, [a.x, .5, a.z], [0, -1, 0]), top = [p[0] + (a.penche || 0), p[1] + a.h, p[2] + (a.recul || 0)];
    k.cyl(o.metalNom, o.metal, .01, .013, .012, 12, p[0], p[1] - .006, p[2]);
    k.tube(o.metalNom, o.metal, [p, [(p[0] + top[0]) / 2, (p[1] + top[1]) / 2, (p[2] + top[2]) / 2], top], .0042, 10, 6);
    k.boule(a.boutNom || 'lumineux', a.bout, a.boutTaille || .014, ...top, { n: 12 });
  }
  if (o.feux) for (const [x, y, z, c] of o.feux) k.boule('lumineux', c, .009, x, y, z, { n: 10 });
  if (o.accessoire) ACCESSOIRES[o.accessoire.type](k, o, o.accessoire, f);
  const m = monter(k); for (const c of m.children) if (c.name === 'verre') c.material = matVerre(.22);
  g.add(m); return g;
}
