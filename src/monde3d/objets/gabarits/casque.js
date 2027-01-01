/* CASQUE : coque sculptée d'un seul tenant, du bonnet fourré au grand heaume, garnie au kit (liserés, rivets, gemmes, cimier, plumes, cornes).
   casque({ forme: 'ouvert' | 'joues' | 'ferme', A, B, C (demi-largeur, hauteur de la calotte, demi-profondeur), ep, cou, nuque, evase, galbe, doux,
     matiere, metal, sombre, dedans, liseré, lisMat, bandes, arete, fente, visiere, yeux, bec, bord, fourrure, oreillettes, coutures,
     cimier, panache, plumes, cornes, pics, lueur, rivets, emblemes: [{ type, a, y, … }], haut: { type, … } })
   Repère : le bord du front (le tour de tête de la couronne pilote, rayon ≈ .5) sur y = 0, la calotte vers +y, le visage vers +z ;
   un heaume fermé descend jusqu'à y = -cou. Les ornements (plume, serti, sablier, horloge, rouage, epees) servent aussi aux autres coiffes. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile, corne } from '../../plateau/pieces/formes.js';
import { sculpte, surface, vers, uni, moins, inter, oeuf, os2, pas01, rgb, mele, fois, bruit3 } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';

const o3 = new THREE.Object3D();
const repere = (t = {}) => { o3.position.set(t.x || 0, t.y || 0, t.z || 0); o3.rotation.set(t.rx || 0, t.ry || 0, t.rz || 0, 'YXZ'); o3.scale.setScalar(t.s || 1); o3.updateMatrix(); return o3.matrix.clone(); };
const cercle = (r, n = 24, dx = 0, dy = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [dx + Math.cos(a) * r, dy + Math.sin(a) * r]; });

/* PLUME souple : vexille cintrée (arc vers l'arrière, gouttière, vrille), dégradé de la base au bout, bord plus sombre, rachis clair, une encoche.
   Repère local : la tige part de l'origine vers +y, la face regarde +z ; t = { x, y, z, rx, ry, rz, s } la pose dans le repère courant du kit.
   g : groupe qui reçoit la vexille (maillage à couleurs par sommet) ; k : kit qui reçoit le rachis. cote = -1 : plume retournée. */
export function plume(k, g, { L = .5, W = .08, arc = .15, courbe = 0, creux = .25, vrille = 0, asym = .75, base = '#ffffff', bout = null, bord = null, tige = '#f3e6c4', encoche = .5, cote = 1, ...t } = {}) {
  const nv = 34, nu = 8, e = .005, cb = rgb(base), ct = rgb(bout || base), cr = bord ? rgb(bord) : null;
  const larg = tt => tt < .05 ? 0 : Math.pow(Math.sin(Math.PI * Math.min(1, (tt - .05) / .95)), .55) * (.45 + .55 * tt);
  // arc : la plume se courbe hors de son plan (vers -z) ; courbe : dans son plan (vers +x) ; la tige suit la même courbe
  const cintre = (x0, tt, dz) => { const x = x0 + courbe * L * tt * tt, z0 = -arc * L * tt * tt + creux * x0 * x0 / W + dz, th = vrille * tt, y = tt * L * (1 - .25 * (courbe * tt) ** 2); return [x * Math.cos(th) + z0 * Math.sin(th), y, -x * Math.sin(th) + z0 * Math.cos(th)]; };
  const P = [], Cc = [], I = [], W1 = nu + 1;
  for (const face of [1, -1]) for (let i = 0; i <= nv; i++) {
    const tt = i / nv, wr = W * larg(tt) * (1 - .42 * Math.exp(-(((tt - encoche) / .022) ** 2))), wl = W * asym * larg(tt) * (1 - .42 * Math.exp(-(((tt - encoche - .14) / .022) ** 2)));
    for (let j = 0; j <= nu; j++) { const u = j / nu, x = cote * (-wl + (wl + wr) * u), q = cintre(x, tt, face * e); P.push(...q);
      let c = mele(cb, ct, Math.pow(tt, 1.3)); const b = Math.abs(2 * u - 1); if (cr) c = mele(c, cr, .85 * pas01(.5, 1, b)); c = fois(c, 1 - .16 * b * b); Cc.push(...c); }
  }
  const N = (nv + 1) * W1, avant = cote > 0;
  for (let i = 0; i < nv; i++) for (let j = 0; j < nu; j++) { const a = i * W1 + j, b = a + 1, c = a + W1, d = c + 1;
    if (avant) I.push(a, b, d, a, d, c, N + a, N + d, N + b, N + a, N + c, N + d); else I.push(a, d, b, a, c, d, N + a, N + b, N + d, N + a, N + d, N + c); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); geo.setIndex(I); geo.computeVertexNormals();
  const loc = repere(t); geo.applyMatrix4(k.M.at(-1).clone().multiply(loc)); g.add(piece('plume', geo));
  const v = new THREE.Vector3(), pts = []; for (let i = 0; i <= 10; i++) { const tt = i / 10 * .92; v.set(...cintre(0, tt, e + .003)).applyMatrix4(loc); pts.push([v.x, v.y, v.z]); }
  corne(k, 'lisse', tige, pts, W * .1 * (t.s || 1), W * .025 * (t.s || 1), 12, 6);
}

/* GEMME SERTIE : chaton d'or roulé et pierre taillée, face +z */
export const serti = (k, or, c, r, x = 0, y = 0, z = 0, { sy = 1, mat = 'or' } = {}) => { k.tore(mat, or, r * 1.1, r * .24, x, y, z + r * .12, { n: 22, sy }); k.boule('gemme', c, r, x, y, z + r * .3, { n: 7, sz: .62, sy }); };

/* SABLIER debout sur y = 0 : plateaux, colonnettes, bulbes de verre, sable (qui luit si lueur) */
export function sablier(k, { cadre = '#c9a24a', sable = '#e8b64a', mat = 'or', h = .3, r = .1, lueur = false } = {}) {
  const sm = lueur ? 'lumineux' : 'lisse';
  for (const y of [0, h * .9]) { k.cyl(mat, cadre, r * 1.22, r * 1.28, h * .1, 24, 0, y, 0); k.tore(mat, cadre, r * 1.25, r * .09, 0, y + h * .05, 0, { rx: Math.PI / 2, n: 24 }); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI * 2 + .6, x = Math.sin(a) * r * 1.05, z = Math.cos(a) * r * 1.05; k.cyl(mat, cadre, r * .1, r * .1, h * .8, 8, x, h * .1, z); k.boule(mat, cadre, r * .17, x, h * .5, z, { n: 10 }); }
  k.tour('verre', '#eaf6ff', [[.001, h * .1], [r * .86, h * .12], [r * .9, h * .25], [r * .55, h * .4], [r * .1, h * .5], [r * .55, h * .6], [r * .9, h * .75], [r * .86, h * .88], [.001, h * .9]], 28);
  k.tour(sm, sable, [[.001, h * .1], [r * .8, h * .11], [r * .72, h * .2], [r * .3, h * .3], [.001, h * .33]], 22);
  k.tour(sm, sable, [[.001, h * .53], [r * .34, h * .6], [r * .66, h * .68], [.001, h * .68]], 22);
  k.cyl(sm, sable, r * .035, r * .035, h * .2, 6, 0, h * .32, 0);
}

/* HORLOGE : cadran face +z, centré sur l'origine : fond émaillé, lunette, douze index, deux aiguilles, gemme au centre si gemme */
export function horloge(k, { cadre = '#dfe6ee', fond = '#f2e8cf', encre = '#1d1a26', mat = 'argent', r = .1, gemme = null, heure = 2.2, minute = -.6 } = {}) {
  const h = r * .14; k.cyl('email', fond, r, r, h, 36, 0, -h / 2, 0, { rx: Math.PI / 2 }); k.tore(mat, cadre, r * 1.02, r * .14, 0, 0, h * .4, { n: 36 });
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.boule(i % 3 ? 'acier' : mat, i % 3 ? encre : cadre, r * (i % 3 ? .05 : .085), Math.sin(a) * r * .76, Math.cos(a) * r * .76, h * .55, { n: 8, sz: .5 }); }
  for (const [a, l, w] of [[heure, .5, .07], [minute, .74, .05]]) k.plaque('acier', encre, [[-w * r, -.1 * r], [w * r, -.1 * r], [w * .4 * r, l * r], [0, (l + .08) * r], [-w * .4 * r, l * r]], h * .3, 0, 0, h * .7, { rz: -a });
  if (gemme) serti(k, cadre, gemme, r * .16, 0, 0, h * .7); else k.boule(mat, cadre, r * .09, 0, 0, h * .8, { n: 10 });
}

/* ROUAGE : roue dentée plate face +z, ajourée */
export function rouage(k, mat, c, R, n = 10, e = .025, x = 0, y = 0, z = 0, t = {}) {
  const pts = []; for (let i = 0; i < n * 4; i++) { const a = (i + .5) / (n * 4) * Math.PI * 2, q = i % 4 < 2 ? R : R * .8; pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
  const trous = [cercle(R * .2, 16)]; for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2 + .4; trous.push(cercle(R * .14, 12, Math.cos(a) * R * .48, Math.sin(a) * R * .48)); }
  k.plaque(mat, c, pts, e, x, y, z, { ...t, trous, bord: Math.min(.005, e * .2) });
}

/* ÉPÉES CROISÉES face +z, centrées sur l'origine */
export function epees(k, { lame = '#dfe5ec', garde = '#c9a24a', poignee = '#3a1d4a', s = 1 } = {}) {
  for (const sg of [1, -1]) { k.pousse(0, 0, sg * .004, 0, s, 0, sg * .72);
    k.plaque('argent', lame, [[-.016, -.06], [.016, -.06], [.016, .17], [0, .21], [-.016, .17]], .01, 0, 0, 0, { bord: .002 });
    k.boite('or', garde, .09, .016, .018, 0, -.072, 0); k.cyl('cuir', poignee, .011, .011, .055, 8, 0, -.128, 0); k.boule('or', garde, .017, 0, -.135, 0, { n: 10 }); k.tire(); }
}

export function casque(P = {}) {
  const o = { forme: 'ouvert', A: .54, B: .6, C: .58, ep: .035, cou: .46, nuque: .06, evase: 0, galbe: 0, doux: 0, nuqueHaut: 0,
    matiere: 'acier', metal: '#b9c1ca', sombre: '#5f6874', reflet: 1.22, dedans: '#16121a', liseré: null, lisMat: 'or', lisR: .02, pas: .011, ...P };
  const { A, B, C } = o, R0 = Math.min(A, C), M = [rgb(o.metal), rgb(o.sombre)], D = rgb(o.dedans);
  const sb = y => y >= 0 ? Math.sqrt(Math.max(0, 1 - (y / B) ** 2)) : 1 + o.evase * Math.min(1, -y / o.cou) + o.galbe * Math.sin(Math.PI * Math.min(1, -y / o.cou));
  const pointe = o.pointe || 0, sommet = B + pointe;   // pointe : calotte en ogive (bassinet)
  const ext = (x, y, z) => y >= 0 ? (pointe ? uni(oeuf(x, y, z, A, B, C), os2(x, y, z, [0, B * .2, 0], [0, sommet - .02, 0], R0 * .8, .02), .16) : oeuf(x, y, z, A, B, C)) : (Math.hypot(x / A, z / C) - sb(y)) * R0;
  const zFace = (x, y) => C * Math.sqrt(Math.max(0, y >= 0 ? 1 - (x / A) ** 2 - (y / B) ** 2 : sb(y) ** 2 - (x / A) ** 2));
  const bas = a => { const u = Math.abs(a);
    if (o.forme === 'ferme') return -o.cou + o.nuqueHaut * pas01(1.6, 3, u);
    if (o.forme === 'joues') return -o.cou * pas01(o.joue0 ?? .3, o.joue1 ?? .85, u) * (1 - (o.nuqueJoue ?? .4) * pas01(1.9, 2.9, u));
    return -o.nuque * pas01(1.1, 3, u); };
  // bandes rivetées : plans méridiens (angle a : 0 = devant-derrière) et cercle au bord
  const Bd = o.bandes, plan = (x, z) => { let m = 9; for (const a of Bd.angles) m = Math.min(m, Math.abs(x * Math.cos(a) - z * Math.sin(a))); return m; };
  const bosse = (x, y, z) => { let b = 0;
    if (Bd) { b = Bd.h * (1 - pas01(Bd.l - .008, Bd.l, plan(x, z))) * pas01(-.02, .06, y - (o.forme === 'ouvert' ? -1 : Bd.y0 ?? -1)); if (Bd.cercle) b = Math.max(b, Bd.h * (1 - pas01(Bd.cercle - .008, Bd.cercle, y - bas(Math.atan2(x, z))))); }
    if (o.coutures) { const u = Math.atan2(x, z) * o.coutures / (2 * Math.PI); b -= .008 * Math.exp(-(((u - Math.round(u)) * 2 * Math.PI / o.coutures * Math.hypot(x, z) / .011) ** 2)) * pas01(.03, .12, y); }
    return b; };
  const F = o.fente, fente = (x, y, z) => { let s = Math.max(Math.abs(y - F.y) - F.h / 2, Math.abs(x) - F.l / 2); if (F.croix) s = Math.min(s, Math.max(Math.abs(x) - F.w / 2, Math.abs(y - F.y + F.croix / 2) - F.croix / 2)); return Math.max(s, .08 - z); };
  const Y = o.yeux, yeux = (x, y, z) => { const X = Math.abs(x) - Y.x, V = y - Y.y - Y.pente * X, q = Math.min(Y.l, Y.h); return Math.max((Math.hypot(X / Y.l, V / Y.h) - 1) * q, .1 - z); };
  const W = o.bord, rr = (x, z) => (Math.hypot(x / A, z / C) - 1) * R0, brim = (x, y, z) => { const r = rr(x, z), a = Math.atan2(x, z), l = W.l * (1 + (W.avant || 0) * Math.cos(a) ** 2), yb = W.y - W.pente * Math.max(0, r) + (W.releve || 0) * r * r; return Math.max(Math.abs(y - yb) - W.e, r - l, -r - .03); };
  const Fo = o.fourrure, fur = (x, y, z) => { const a = Math.atan2(x, z), g = Fo.r * (1 + (Fo.avant || 0) * Math.max(0, Math.cos(a)) ** 3), yc = bas(a) + g * .85, r = (Math.hypot(x / A, z / C) - sb(Math.min(yc, 0))) * R0; return Math.hypot(r - g * .35, (y - yc) * .9) - g - Fo.poil * (bruit3(x * 34, y * 34, z * 34) - .45); };
  const Or = o.oreillettes, flap = (x, y, z) => oeuf(Math.abs(x) - A * .92, y + Or.h * .55, z - .02, Or.e, Or.h, Or.l);
  const Ar = o.arete, Bc = o.bec;
  const coque = (x, y, z) => {
    const e = ext(x, y, z), a = Math.atan2(x, z);
    let d = Math.max(e - bosse(x, y, z), -(e + o.ep));
    d = o.doux ? inter(d, bas(a) - y, o.doux) : Math.max(d, bas(a) - y);
    if (Ar) d = uni(d, Math.max(Math.abs(x) - Ar.l, oeuf(x, y, z, A + Ar.h, B + Ar.h, C + Ar.h), -e - o.ep * .5, (Ar.y0 ?? .05) - y), .012);
    if (Bc) d = uni(d, os2(x, y, z, [0, Bc.y0, zFace(0, Bc.y0) - .03], [0, Bc.y1, zFace(0, Bc.y1) + Bc.saillie], Bc.r, .012), .03);
    if (F) d = moins(d, fente(x, y, z), .007);
    if (Y) d = moins(d, yeux(x, y, z), .008);
    if (W) d = uni(d, brim(x, y, z), .022);
    if (Or) d = uni(d, flap(x, y, z), .05);
    if (Fo) d = uni(d, fur(x, y, z), .015);
    return d;
  };
  const cFo = Fo && [rgb(Fo.couleur), rgb(Fo.clair || Fo.couleur)], cAr = Ar && rgb(Ar.couleur), cBd = Bd && rgb(Bd.couleur), cW = W && rgb(W.couleur || o.metal);
  const teinte = (x, y, z, nx, ny, nz) => {
    if (Fo && fur(x, y, z) < .02) return mele(cFo[0], cFo[1], .25 + .6 * bruit3(x * 30, y * 30, z * 30));
    if (Or && flap(x, y, z) < .012 && Fo && (nx * Math.sign(x) < .25 || ny < -.55)) return mele(cFo[0], cFo[1], .3 + .5 * bruit3(x * 30, y * 30, z * 30));
    const e = ext(x, y, z);
    if (e < -o.ep * .55 && !(Or && flap(x, y, z) < .01)) return D;
    if (W && brim(x, y, z) < .008 && rr(x, z) > .012) return ny < -.3 ? fois(cW, .62) : mele(cW, fois(cW, 1.2), .4 * Math.max(0, ny));
    if (Ar && Math.abs(x) < Ar.l + .004 && e > .004 && y > (Ar.y0 ?? .05)) return mele(cAr, fois(cAr, 1.25), .5 * Math.max(0, ny));
    if (Bd && e < .02 && (plan(x, z) < Bd.l - .002 && y > (o.forme === 'ouvert' ? -1 : Bd.y0 ?? -1) || Bd.cercle && y - bas(Math.atan2(x, z)) < Bd.cercle - .002)) return mele(cBd, fois(cBd, 1.25), .45 * Math.max(0, ny));
    let c = mele(M[0], M[1], .12 + .32 * bruit3(x * 4.5, y * 4.5, z * 4.5));
    if (o.motif) c = o.motif(x, y, z, c);
    return mele(c, fois(M[0], o.reflet), .35 * Math.max(0, ny));
  };
  const m = .06 + (Fo ? Fo.r * 2.2 : 0) + (W ? W.l * (1 + (W.avant || 0)) : 0) + (Ar ? Ar.h : 0) + (Bc ? Bc.saillie : 0);
  const yBas = Math.min(-o.cou, Or ? -Or.h * 1.6 : 0, W ? W.y - W.pente * W.l - .05 : 0) - .03;
  const g = new THREE.Group(); g.add(piece(o.matiere, sculpte(coque, [-A - m, o.forme === 'ouvert' && !Or ? -o.nuque - .06 - (W ? W.pente * W.l * (1 + (W.avant || 0)) : 0) - (Fo ? .02 : 0) : yBas, -C - m, A + m, sommet + m, C + m], o.pas, { couleur: teinte, ombre: o.ombre ?? .55 })));
  if (o.visiere) { // plaque de visage posée sur la coque (miroir poli)
    const V = o.visiere, cv = rgb(V.couleur), vis = (x, y, z) => { let d = Math.abs(ext(x, y, z) - .02) - .011; d = inter(d, Math.max(Math.abs(x) - V.l, y - V.haut, -o.cou + (V.bas ?? .05) - y, .14 - z), .02); return F ? moins(d, fente(x, y, z) - .008, .006) : d; };
    g.add(piece(V.matiere || 'miroir', sculpte(vis, [-V.l - .05, -o.cou - .02, 0, V.l + .05, V.haut + .05, C + .1], .009, { couleur: (x, y, z, nx, ny) => mele(cv, fois(cv, .78), .5 * Math.max(0, -ny)), ombre: .25 })));
  }
  const k = new Kit(o.graine || 61); k.varie = .035;
  const surPt = (a, y, off = 0) => { const [q, n] = surface(ext, [Math.sin(a) * 1.6, y, Math.cos(a) * 1.6], [-Math.sin(a), 0, -Math.cos(a)]); return [[q[0] + n[0] * off, q[1] + n[1] * off, q[2] + n[2] * off], n]; };
  const poser = (a, y, off, f) => { const [q, n] = surPt(a, y, off), v = vers(n); k.pousse(q[0], q[1], q[2], v.ry, 1, v.rx); f(k); k.tire(); };
  if (o.liseré) { const p = []; for (let i = 0; i < 260; i++) { const a = i / 260 * Math.PI * 2 - Math.PI, y = bas(a), s = sb(y); p.push([Math.sin(a) * (A * s - o.ep * .35), y + .003, Math.cos(a) * (C * s - o.ep * .35)]); } k.tube(o.lisMat, o.liseré, p, o.lisR, 520, 8, true); }
  if (o.bandeau) { // bandeau de cuir (ou d'étoffe) qui ceint la calotte
    const Bn = o.bandeau, y0 = Bn.y, y1 = Bn.y + Bn.h, ym = (y0 + y1) / 2, r = y => A * sb(y) + (Bn.ecart || 0);
    k.tour(Bn.mat || 'cuir', Bn.couleur, [[r(y0) - .012, y0], [r(y0) + .012, y0 + .003], [r(ym) + .02, ym], [r(y1) + .012, y1 - .003], [r(y1) - .012, y1]], 72, 0, 0, 0, { sz: C / A });
    if (Bn.filet) for (const y of [y0 + .014, y1 - .014]) { const q = r(y) + .016; k.tube(Bn.mat || 'cuir', Bn.filet, Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2; return [Math.sin(a) * q, y, Math.cos(a) * q * C / A]; }), .006, 144, 5, true); }
  }
  if (F && F.liseré) { const p = []; for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), x = Math.sign(c) * Math.abs(c) ** .35 * (F.l / 2 + .012), y = F.y + Math.sign(s) * Math.abs(s) ** .35 * (F.h / 2 + .012); p.push([x, y, zFace(x, y) + .004]); } k.tube(o.lisMat, F.liseré, p, .011, 128, 6, true); }
  if (F && F.lueur) k.boite('lumineux', F.lueur, F.l * .9, F.h * .7, .01, 0, F.y - F.h * .35, zFace(0, F.y) - o.ep - .03);
  if (Y && Y.lueur) for (const s of [1, -1]) k.boule('lumineux', Y.lueur, 1, s * Y.x, Y.y, zFace(s * Y.x, Y.y) - o.ep - .02, { sx: Y.l * .9, sy: Y.h * .9, sz: .01, rz: s * Math.atan(Y.pente), n: 16 });
  if (o.etoiles) for (const [x, y, r] of o.etoiles.liste) k.plaque('lumineux', o.etoiles.couleur, etoile(r, r * .22, 4), .004, x, y, zFace(x, y) - o.ep - .05);
  if (o.visiere && o.visiere.eclat) { const tr = (x0, y0, x1, y1, r) => k.tube('lumineux', '#f2f8ff', Array.from({ length: 9 }, (_, i) => { const t = i / 8, x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t; return [x, y, zFace(x, y) + .032]; }), r, 16, 6); for (const [x0, y0, x1, y1, r] of o.visiere.eclat) tr(x0, y0, x1, y1, r); }
  if (W && W.liseré) { const p = []; for (let i = 0; i < 160; i++) { const a = i / 160 * Math.PI * 2, l = W.l * (1 + (W.avant || 0) * Math.cos(a) ** 2), q = R0 + l; p.push([Math.sin(a) * (A / R0) * q, W.y - W.pente * l + (W.releve || 0) * l * l, Math.cos(a) * (C / R0) * q]); } k.tube(o.lisMat, W.liseré, p, W.e * 1.25, 320, 7, true); }
  if (Bd && Bd.rivets) for (const a0 of Bd.angles) for (const a of [a0, a0 + Math.PI]) for (const y of Bd.rivets.y) { const [q, n] = surPt(a, y, Bd.h + .004); k.boule(Bd.rivets.mat || 'bronze', Bd.rivets.couleur, Bd.rivets.r || .017, ...q, { n: 10 }); }
  if (Bd && Bd.cercle && Bd.rivets) for (let i = 0; i < (Bd.rivets.n || 16); i++) { const a = (i + .5) / (Bd.rivets.n || 16) * Math.PI * 2, y = bas(a) + Bd.cercle * .5, [q] = surPt(a, y, Bd.h + .004); k.boule(Bd.rivets.mat || 'bronze', Bd.rivets.couleur, Bd.rivets.r || .017, ...q, { n: 10 }); }
  if (o.rivets) for (const R of o.rivets) for (let i = 0; i < R.n; i++) { const a = (R.a0 ?? 0) + (R.de ?? -Math.PI) + ((R.a ?? Math.PI) - (R.de ?? -Math.PI)) * (i + .5) / R.n, [q] = surPt(a, R.y, .004); k.boule(R.mat || 'or', R.couleur, R.r || .016, ...q, { n: 10 }); }
  if (o.cimier) { // crête découpée posée dans l'axe, du front à la nuque
    const Ci = o.cimier, n = 30, f0 = Ci.de ?? .5, f1 = Ci.a ?? 2.6, haut = [], pied = [];
    for (let i = 0; i <= n; i++) { const t = i / n, f = f0 + (f1 - f0) * t, hh = Ci.h * (.35 + .65 * Math.sin(Math.PI * Math.min(1, t * 1.15))) * (1 - (Ci.dents || 0) * (.5 + .5 * Math.cos(t * Math.PI * 2 * (Ci.nDents || 7)))); haut.push([Math.cos(f) * (C + hh), Math.sin(f) * (B + hh)]); pied.unshift([Math.cos(f) * (C - .04), Math.sin(f) * (B - .04)]); }
    k.plaque(Ci.mat || 'or', Ci.couleur, [...haut, ...pied], Ci.e || .032, 0, 0, 0, { ry: -Math.PI / 2, bord: .007 });
    if (Ci.filet) k.tube(Ci.mat || 'or', Ci.filet, haut.map(([z, y]) => [0, y + .004, z]), (Ci.e || .032) * .62, 90, 6);
  }
  if (o.cornes) { // cornes en dégradé, de la base sombre à la pointe claire, bague à la racine
    const Co = o.cornes, N = 7, cb = rgb(Co.couleur), ct = rgb(Co.bout || Co.couleur), rad = t => Co.r * (1 - t) ** .75 + .007 * t;
    for (const s of [1, -1]) { const P0 = [s * (A - .06), Co.y0 ?? .2, .04], cu = new THREE.CatmullRomCurve3([P0, ...Co.chemin.map(([x, y, z]) => [s * x, y, z])].map(p => new THREE.Vector3(...p)));
      for (let i = 0; i < N; i++) { const t0 = i / N, t1 = (i + 1) / N; corne(k, Co.mat || 'os', new THREE.Color(...mele(cb, ct, Math.pow(i / (N - 1), 1.5))), [t0, (t0 + t1) / 2, t1].map(t => cu.getPointAt(t).toArray()), rad(t0), rad(t1), 6, 12); }
      if (Co.bague) { const q = cu.getPointAt(.1), d = cu.getTangentAt(.1); k.pousse(q.x, q.y, q.z, Math.atan2(d.x, d.z), 1, -Math.asin(d.y)); k.tore('bronze', Co.bague, rad(.1) * 1.05, Co.r * .2, 0, 0, 0, { n: 20 }); k.tire(); } } }
  if (o.pics) for (const [a, y, h, r] of o.pics.liste) poser(a, y, -.005, k => k.cone(o.pics.mat || 'acier', o.pics.couleur, r || .04, h || .12, 10, 0, -(h || .12) / 2, (h || .12) / 2, { rx: Math.PI / 2 }));
  if (o.lueur) { const Lu = o.lueur; for (const ch of Lu.chemins) { const p = ch.map(([a, y]) => surPt(a, y, .003)[0]); k.tube('acier', Lu.fond || '#120808', p, Lu.r * 2, 40, 6); k.tube('lumineux', Lu.couleur, ch.map(([a, y]) => surPt(a, y, Lu.r * 1.3)[0]), Lu.r, 40, 5); } }
  for (const E of o.emblemes || []) poser(E.a || 0, E.y, E.off ?? .006, k => embleme(k, g, E));
  if (o.haut) { k.pousse(0, sommet + (o.haut.off ?? -.01) + (Ar ? Ar.h * .6 : 0), 0); embleme(k, g, o.haut); k.tire(); }
  if (o.panache) for (const p of o.panache) plume(k, g, p);
  if (o.plumes) for (const p of o.plumes) plume(k, g, p);
  if (Object.keys(k.lots).length) g.add(monter(k));
  return g;
}

/* Ornement posé dans le repère courant (face +z, ou debout sur y = 0 pour le sommet) */
export function embleme(k, g, E) {
  const s = E.s || 1; k.pousse(0, 0, 0, 0, s, E.rx || 0, E.rz || 0);
  switch (E.type) {
    case 'gemme': if (E.fleuron) { for (const sg of [1, -1]) k.plaque('or', E.fleuron, [[0, -.03], [sg * .09, .02], [sg * .2, .11], [sg * .16, .04], [sg * .26, .03], [sg * .14, -.04], [0, -.1]], .022, 0, 0, -.006, { bord: .006 }); }
      serti(k, E.or || '#e0b44e', E.couleur, E.r || .06, 0, 0, 0, { sy: E.sy || 1 }); break;
    case 'badge': k.cyl(E.mat || 'bronze', E.couleur, E.r || .07, E.r || .07, .02, 28, 0, -.01, 0, { rx: Math.PI / 2 }); k.tore(E.mat || 'bronze', E.clair || E.couleur, E.r || .07, .011, 0, 0, .008, { n: 28 }); if (E.etoile) k.plaque(E.mat || 'bronze', E.etoile, etoile((E.r || .07) * .72, (E.r || .07) * .26, E.branches || 4), .012, 0, 0, .014, { bord: .003 }); if (E.centre) k.boule(E.mat || 'bronze', E.centre, .016, 0, 0, .022, { n: 10, sz: .6 }); break;
    case 'sablierPlat': { const h = .085; k.plaque(E.mat || 'acier', E.couleur, [[-.06, -h], [.06, -h], [.06, -h + .02], [.012, 0], [.06, h - .02], [.06, h], [-.06, h], [-.06, h - .02], [-.012, 0], [-.06, -h + .02]], .018, 0, 0, 0, { bord: .004 }); k.plaque(E.mat2 || 'bronze', E.sable, [[-.032, -h + .024], [.032, -h + .024], [0, -.028]], .012, 0, 0, .012); k.plaque(E.mat2 || 'bronze', E.sable, [[-.016, .03], [.016, .03], [0, .006]], .012, 0, 0, .012); break; }
    case 'sablier': sablier(k, E); break;
    case 'horloge': horloge(k, E); break;
    case 'rouage': rouage(k, E.mat || 'bronze', E.couleur, E.R || .09, E.dents || 10, E.e || .025); if (E.centre) k.boule('gemme', E.centre, .025, 0, 0, .02, { n: 6, sz: .6 }); else k.cyl(E.mat || 'bronze', E.couleur, .025, .025, .03, 12, 0, -.015, .01, { rx: Math.PI / 2 }); break;
    case 'epees': epees(k, E); break;
    case 'piece': k.cyl('or', E.couleur, E.r || .07, E.r || .07, .022, 30, 0, -.011, 0, { rx: Math.PI / 2 }); k.tore('or', E.clair || E.couleur, (E.r || .07) * .96, .009, 0, 0, .012, { n: 30 }); k.plaque('or', E.clair || E.couleur, etoile((E.r || .07) * .55, (E.r || .07) * .22, 5), .01, 0, 0, .014); break;
    case 'pompon': for (let i = 0; i < 26; i++) { const a = i * 2.4, b = Math.acos(1 - 2 * (i + .5) / 26); k.boule(E.mat || 'tissu', i % 3 ? E.couleur : E.clair || E.couleur, (E.r || .06) * .45, Math.sin(b) * Math.cos(a) * (E.r || .06) * .7, (E.r || .06) + Math.cos(b) * (E.r || .06) * .7, Math.sin(b) * Math.sin(a) * (E.r || .06) * .7, { n: 8 }); } break;
    case 'boussole': { const r = E.r || .085, L = E.laiton || '#c9a24a';   // boîtier de laiton, rose des vents émaillée, aiguille, verre bombé
      k.cyl('bronze', L, r, r, .03, 36, 0, -.015, 0, { rx: Math.PI / 2 }); k.tore('bronze', E.clair || L, r, r * .15, 0, 0, .016, { n: 36 }); k.cyl('email', E.fond || '#efe2c0', r * .84, r * .84, .01, 36, 0, -.005, .014, { rx: Math.PI / 2 });
      k.plaque('email', E.bleu || '#2f5f9e', etoile(r * .74, r * .15, 4), .006, 0, 0, .022); k.plaque('bronze', L, etoile(r * .5, r * .11, 4, Math.PI / 4), .006, 0, 0, .025);
      k.plaque('email', E.rouge || '#c4302a', [[-r * .1, 0], [r * .1, 0], [0, r * .66]], .005, 0, 0, .03, { rz: -.5 }); if (E.gemme) k.boule('gemme', E.gemme, r * .15, 0, 0, .033, { n: 7, sz: .6 });
      k.tore('bronze', L, r * .17, r * .05, 0, r * 1.13, 0, { ry: Math.PI / 2, n: 12 }); break; }
    case 'cocarde': { const R = E.R || .1;   // rosette de ruban plissé, deux pans, pièce d'or au cœur
      for (const sg of [1, -1]) k.plaque(E.mat || 'tissu', E.ruban2 || E.ruban, [[-R * .2, 0], [R * .2, 0], [R * .26, -R * 1.5], [0, -R * 1.25], [-R * .26, -R * 1.5]], .012, sg * R * .22, -R * .2, -.012, { rz: sg * .32 });
      k.plaque(E.mat || 'tissu', E.ruban, Array.from({ length: 72 }, (_, i) => { const a = i / 72 * Math.PI * 2, q = R * (1 + .1 * Math.cos(a * 18)); return [Math.cos(a) * q, Math.sin(a) * q]; }), .02, 0, 0, 0, { bord: .006 });
      if (E.ruban2) k.plaque(E.mat || 'tissu', E.ruban2, cercle(R * .74, 36), .012, 0, 0, .014);
      k.pousse(0, 0, .03); embleme(k, g, { type: 'piece', couleur: E.or || '#e2b04a', clair: E.clair || '#ffd77a', r: E.rPiece || R * .62 }); k.tire(); break; }
    case 'broche': { const r = E.r || .05, Mt = E.mat || 'argent';   // broche ovale perlée, pierre au centre
      k.plaque(Mt, E.metal, Array.from({ length: 40 }, (_, i) => { const a = i / 40 * Math.PI * 2; return [Math.cos(a) * r * 1.55, Math.sin(a) * r * 1.3]; }), .016, 0, 0, 0, { bord: .005 });
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; k.boule(Mt, E.clair || E.metal, r * .17, Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.25, .012, { n: 8 }); }
      serti(k, E.metal, E.couleur, r, 0, 0, .008, { mat: Mt }); break; }
    case 'etoile': k.plaque(E.mat || 'or', E.couleur, etoile(E.r || .04, (E.r || .04) * .42, E.branches || 5), .012, 0, 0, 0, { bord: .003 }); break;
    case 'rivet': k.boule(E.mat || 'bronze', E.couleur, E.r || .018, 0, 0, 0, { n: 10, sz: .6 }); break;
    case 'bouton': k.boule(E.mat || 'bronze', E.couleur, E.r || .04, 0, (E.r || .04) * .5, 0, { n: 14, sy: .6 }); break;
  }
  k.tire();
}
