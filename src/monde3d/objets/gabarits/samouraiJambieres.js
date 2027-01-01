/* JAMBIÈRES DU SAMOURAÏ : grève à lattes laquées (shino-suneate) nouée sur une guêtre bleu nuit, haute plaque de genou au mon du set,
   chaussette à gros orteil séparé (tabi) et sandale de paille tressée (waraji), ses brides passées entre les orteils.
   samouraiJambieres({ laque, noir, or, clair, tabi, paille, orange, hauteur, paire, seule, grain })
   Même repère que botte() : semelle sur y = 0, pointe vers +z ; la seconde en retrait, à droite. seule = ±1 : une seule, ornée du côté ±x ; grain > 1 : maillage plus lâche.
   userData.gaine { sdf, haut, marge } : le volume plein où rentrent les jambes du héros. */
import { THREE, Kit } from '../../socle/index.js';
import { sculpte as sculpter, finesse, grossier, surface, uni, moins, oeuf, os2, pas01, rgb, mele, fois, bruit3, vers } from '../../menus/inventaire/sculpture.js';
import { monter, piece } from '../matieres.js';
import { SAMOURAI as T, samouraiEtabli, samouraiPeau, samouraiLame, samouraiBord, samouraiMon, samouraiNoeud } from './samouraiOutils.js';

const TAU = Math.PI * 2;

export function samouraiJambieres(P = {}) {
  const o = { laque: T.rouge, noir: T.noir, or: T.or, clair: T.clair, tabi: T.nuit, paille: T.paille, orange: T.orange, hauteur: .86, paire: true, ...P };
  if (o.grain > 1) return grossier(o.grain, () => samouraiJambieres({ ...o, grain: 0 }));
  const top = o.hauteur, tissuHaut = top - .1, axe = y => -.045 - .03 * pas01(.2, top, y), rj = y => .094 + .036 * Math.max(0, Math.min(1, (y - .2) / (top - .2)));
  const plein = (x, y, z) => { let d = uni(oeuf(x, y - .125, z - .135, .112, .09, .24), oeuf(x, y - .155, z + .055, .108, .13, .125), .07); return uni(d, os2(x, y, z, [0, .2, axe(.2)], [0, top, axe(top)], rj(.2), rj(top)), .1); };
  const gaine = (x, y, z) => Math.max(Math.min(plein(x, y, z), Math.max(Math.hypot(x, z - axe(top)) - rj(top), top - .06 - y)), -y);
  const KT = rgb(o.tabi), KP = rgb(o.paille), KL = rgb(o.laque);
  const une = cote => {
    const g = new THREE.Group(), E = samouraiEtabli(), k = new Kit(cote > 0 ? 73 : 74); k.varie = .03;
    // --- tabi et guêtre : gros orteil à part (côté intérieur)
    const xo = -cote * .034, fente = (x, y, z) => Math.max(Math.abs(x - xo + cote * .1 * (z - .3)) - .005 - .09 * Math.max(0, z - .25), .22 - z);
    const f = (x, y, z) => { let d = plein(x, y, z); d = moins(d, fente(x, y, z), .03); d = moins(d, Math.max(plein(x, y, z) + .024, tissuHaut - .2 - y), .012); d -= .005 * Math.exp(-(((y - .27) / .06) ** 2)) * Math.sin(y * 80 + 6 * bruit3(x * 7, y * 5, z * 7)); return Math.max(d, y - tissuHaut, .04 - y); };
    g.add(piece('tissu', sculpter(f, [-.18, .03, -.22, .18, tissuHaut + .02, .42], .0125, { ombre: .55, couleur: (x, y, z, nx, ny, nz) => { const Rr = Math.hypot(x, z - axe(y)); if (y > tissuHaut - .22 && (nx * x + nz * (z - axe(y))) / (Rr + 1e-6) < -.15) return fois(KT, .4); return mele(KT, fois(KT, 1.9), .2 + .3 * bruit3(x * 7, y * 7, z * 7) + .3 * Math.max(0, ny)); } })));
    // --- sandale de paille : semelle tissée en travers, tresse tout autour
    const bordS = (a, r = 0) => { const s = Math.sin(a), c = Math.cos(a), R = 1 / Math.hypot(s / (.128 + r + .012 * c), c / ((c > 0 ? .315 : .285) + r)); return [s * R, .078 + c * R]; };   // contour, autour du milieu du pied
    for (const [y, sens] of [[.045, -1], [.004, 1]]) E.nappe('plume', finesse(72), finesse(20), (u, v) => { const [x, zz] = bordS(u * TAU), z = .078 + (zz - .078) * v, X = x * v, w = Math.sin(z * TAU / .034 + (Math.sin(X * TAU / .05) > 0 ? Math.PI : 0)); return [[X, y + .004 * w * -sens, z], fois(KP, .72 + .22 * w)]; }, { sens, boucle: true });
    for (const [y, r] of [[.033, .02], [.012, .016]]) E.corde('plume', KP, Array.from({ length: 48 }, (_, i) => { const [x, z] = bordS(i / 48 * TAU, -.004); return [x, y, z]; }), r, { ferme: true, pas: .07, creux: .28, lobe: 3 });
    // brides : entre les orteils, vers les boucles des flancs, puis croisées autour de la cheville
    const peau = (p, d, h = .008) => { const [q, n] = surface(plein, p, d); return q.map((v, i) => v + n[i] * h); }, bride = (L, r = .0125) => { // tendue sur le pied : tout point qui y rentrerait est repoussé à sa surface
      const e = .004, C = new THREE.CatmullRomCurve3(L.map(p => new THREE.Vector3(...p))).getSpacedPoints(Math.max(8, L.length * 6)).map(p => { for (let i = 0; i < 3; i++) { const d = plein(p.x, p.y, p.z) - r * .98; if (d >= 0) break; const n = [plein(p.x + e, p.y, p.z) - plein(p.x - e, p.y, p.z), plein(p.x, p.y + e, p.z) - plein(p.x, p.y - e, p.z), plein(p.x, p.y, p.z + e) - plein(p.x, p.y, p.z - e)], l = Math.hypot(...n) || 1; p.x -= n[0] / l * d; p.y -= n[1] / l * d; p.z -= n[2] / l * d; } return [p.x, p.y, p.z]; });
      E.corde('plume', KP, C, r, { pas: .05, creux: .17, maille: 3 }); };
    const nez = peau([xo, .5, .315], [0, -1, 0], .006);
    for (const s of [1, -1]) {
      const boucle = [s * .128, .1, .07], tal = [s * .112, .1, -.075];
      bride([[xo, .05, .35], [xo + s * .004, nez[1] - .014, .345], nez, peau([xo * .6 + s * .05, .5, .235], [0, -1, 0]), peau([s * .2, .3, .15], [-s * .8, -.8, 0]), boucle], .0135);
      bride([[s * .12, .035, .088], [s * .14, .075, .088], boucle, [s * .132, .07, .05], [s * .118, .035, .05]], .0115);
      bride([boucle, peau([s * .3, .14, .03], [-s, 0, 0]), peau([s * .3, .205, -.03], [-s, 0, 0], .012)]);
    }
    E.corde('plume', KP, Array.from({ length: 28 }, (_, i) => { const a = i / 28 * TAU, y = .212 + .03 * Math.cos(a); return peau([Math.sin(a) * .45, y, axe(y) + Math.cos(a) * .45], [-Math.sin(a), 0, -Math.cos(a)], .012); }), .0145, { ferme: true, pas: .055, creux: .18, maille: 3 });
    // --- lattes laquées (shino) autour du tibia, pointe du bas arrondie, rivets, deux liens de soie
    const jambe = (a, y, h) => { const r = rj(y) + h; return [Math.sin(a) * r, y, axe(y) + Math.cos(a) * r]; }, NL = 7, y0 = .285, y1 = top - .245;
    for (let j = 0; j < NL; j++) { const c = (j - (NL - 1) / 2) * .5, dy = .012 * Math.abs(j - 3), demi = .218;
      for (const [s2, sens] of [[1, -1], [0, 1]]) E.nappe('email', finesse(20, 12), finesse(8, 6), (u, v) => { const x = u * 2 - 1, n = v * 2 - 1, L = y1 - y0 - dy, t = (v * L), bout = Math.min(t, L - t) / .022, larg = bout < 1 ? Math.sqrt(Math.max(0, 1 - (1 - bout) ** 2)) : 1, h = s2 * (.006 + (.011 * (1 - Math.abs(x) ** 3) + .006 * Math.exp(-((x / .16) ** 2))) * Math.min(1, larg + .1)); return [jambe(c + x * demi * (.25 + .75 * larg), y0 + dy + v * L, .006 + h), mele(KL, fois(KL, 1.5), .5 * Math.exp(-((x / .2) ** 2)))]; }, { sens: -sens });
      for (const y of [y0 + dy + .034, y1 - .03]) k.boule('or', o.clair, .0095, ...jambe(c, y, .024), { n: 10 }); }
    for (const y of [y0 + .1, y1 - .085]) { E.corde('plume', o.orange, Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU; return jambe(a, y + .006 * Math.cos(a), Math.abs(a > Math.PI ? a - TAU : a) < 1.78 ? .03 : .009); }), .0105, { ferme: true }); }
    { const yn = y1 - .085, a = cote * 1.95, c = jambe(a, yn, .02), v = vers([Math.sin(a), 0, Math.cos(a)]), cs = Math.cos(v.ry), sn = Math.sin(v.ry); samouraiNoeud(E, k, { c: o.orange, s: .8, r: .0125, coque: .085, pan: .17, pose: (x, y, z) => [c[0] + x * cs + z * sn, c[1] + y, c[2] - x * sn + z * cs] }); }
    // --- plaque de genou (tateage) : haute, évasée, bord roulé d'or, mon ; une lame lacée à sa base
    { const am = 1.28, S = (u, v) => { const x = u * 2 - 1, a = x * am * (1 - .12 * (1 - v)), t = 1 - v, y = top - .215 + .215 * t * (1 - .34 * Math.abs(x) ** 2.6) + .02 * (1 - v); return jambe(a, y, .03 + .028 * t * t + .012 * (1 - x * x)); };
      const Lm = (u, v) => jambe((u * 2 - 1) * 1.2, top - .185 - .095 * v, .024 + .022 * v); samouraiLame(E, Lm, { W: .36, H: .095, mu: 20, laque: o.noir, soie: null, croix: o.orange, rangsCroix: 1, sens: -1, e: .006, pas: .03, vCroix: .6 }); k.tube('or', o.or, samouraiBord(Lm, -1, Array.from({ length: 15 }, (_, i) => [i / 14, 1]), .004), .009, finesse(40), 6);
      samouraiLame(E, S, { W: .4, H: .2, laque: o.laque, soie: null, sens: -1, pas: .3, e: .009, mu: 24, mv: 3 });
      const t = []; for (let i = 0; i <= 16; i++) t.push([i / 16, 0]); for (let i = 1; i <= 4; i++) t.push([1, i / 4]); for (let i = 15; i >= 0; i--) t.push([i / 16, 1]); for (let i = 3; i >= 1; i--) t.push([0, i / 4]); k.tube('or', o.or, samouraiBord(S, -1, t, .004), .0125, finesse(90), 8, true);
      k.tube('or', o.clair, samouraiBord(S, -1, t.map(([u, v]) => [.08 + .84 * u, .14 + .72 * v]), .011), .0038, finesse(80), 5, true);
      const p = samouraiPeau(S, -1)(.5, .5, .014), v = vers(p[3]); k.pousse(p[0], p[1], p[2], v.ry, 1, v.rx); samouraiMon(k, .066, { or: o.or, clair: o.clair }); k.tire();
      for (const u of [.2, .8]) { const q = samouraiPeau(S, -1)(u, .5, .01); k.boule('or', o.clair, .012, q[0], q[1], q[2], { n: 10 }); } }
    E.corde('plume', o.orange, Array.from({ length: 24 }, (_, i) => jambe(i / 24 * TAU, tissuHaut - .004, .002)), .0125, { ferme: true });
    for (const q of [...E.groupe().children]) g.add(q); g.add(monter(k));
    g.userData.gaine = { sdf: gaine, haut: top - .04, marge: .03 }; return g;
  };
  if (o.seule) return une(o.seule);
  const tout = new THREE.Group(); tout.add(une(1));
  if (o.paire) { const b = une(-1); b.position.set(.37, 0, -.25); b.rotation.y = .3; tout.add(b); }
  return tout;
}
