/* LA BRODERIE DE BAYEUX, géante, tendue entre des aiguilles plantées dans le pré. La comète passe, la foule la montre du doigt, le drakkar du duc traverse la Manche… et la charge d'Hastings galope pour de bon : au bout de la toile, les cavaliers de laine sautent dans l'herbe et font le tour par derrière.
   Devant, les brodeuses tirent le fil rouge avec une aiguille plus haute qu'elles. C'est ici que le fil commence. */
import { THREE, K, PI, TAU, sin, cos, abs, max, mix, lisse, hypot, atan2, rev, tore, perche, barre, peau, poser, vif, mobile, montre, cycle, pelote, fonce, hach, allege, brin } from './base.js';
import { scene, pose, acteur, dame, enfant, quidam } from './gens.js';
const L = 10.6, Y0 = .24, HT = 1.72, X = s => -L / 2 + L * s, Zs = s => .34 * sin(s * TAU * 1.15 + .4), ANG = s => atan2(-(Zs(s + .01) - Zs(s - .01)), L * .02);
export const W = { terre: '#b8452c', bleu: '#2f5f8f', vert: '#4f8a5f', or: '#dca032', brun: '#6a4a34', lin: '#f4e4bd', noir: '#3a2c38' };
/* sur la toile : place un groupe (fixe, dans le kit) à l'abscisse s, hauteur y, à e devant */
const coud = (k, s, y, f, e = .03, r = 1) => k.dans(X(s) + sin(ANG(s)) * e, Y0 + y, Zs(s) + cos(ANG(s)) * e, ANG(s), r, () => f(k.fins || k));
/* Cavalier de laine, plat : i couleurs ; galop par deux paires de pattes */
const plat = (q, c, sx, sy, x, y, z = 0, rz = 0, n = 9) => q.boule('lisse', c, 1, x, y, z, { n, sx, sy, sz: .022, rz });
const fil = (q, c, a, b, r = .022) => perche(q, c, [a[0], a[1], a[2] || 0], [b[0], b[1], b[2] || 0], r, r, 'lisse', 5);
const MONT = [[W.terre, W.bleu], [W.bleu, W.or], [W.or, W.terre], [W.vert, W.terre], [W.noir, W.or]];
function monture(q, i) {
  const [c, c2] = MONT[i % 5]; plat(q, c, .33, .15, 0, .46); plat(q, c, .14, .16, .22, .5); plat(q, c, .15, .17, -.23, .49); for (const r of [.035, 0, -.035]) fil(q, c, [.26 + r, .55], [.47 + r, .82], .05); plat(q, c, .16, .062, .56, .83, 0, -.45); fil(q, c, [.47, .9], [.5, .99], .02); for (let j = 0; j < 5; j++) fil(q, c2, [.27 + j * .045, .68 + j * .055], [.2 + j * .045, .72 + j * .055], .02); q.tube('lisse', c2, [[-.36, .56, 0], [-.52, .6, 0], [-.62, .46, 0], [-.7, .48, 0]], .032, 8, 4); q.boite('lisse', c2, .24, .05, .03, -.03, .57, .01);
  /* le chevalier : haubert à mailles, casque à nasal, écu en amande, lance à flamme */
  const m = i % 2 ? W.or : W.bleu; plat(q, m, .1, .17, -.03, .78, .015, -.1); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) tore(q, 'lisse', W.lin, .018, .006, -.07 + a * .045, .69 + b * .07, .04, { n: 6, f: 3 }); fil(q, W.brun, [-.02, .6, .03], [.07, .34, .03], .035); fil(q, W.brun, [.07, .34, .03], [.14, .33, .03], .03); plat(q, '#f0c79c', .06, .07, 0, 1.0, .015); q.add('lisse', new THREE.ConeGeometry(.085, .17, 4), W.brun, { x: -.01, y: 1.12, z: .015, sz: .3 }); q.boite('lisse', W.brun, .018, .08, .03, .055, .98, .02);
  q.plaque('lisse', c2, [[-.1, .1], [-.05, .17], [.05, .17], [.1, .1], [.06, -.12], [0, -.26]], .025, -.11, .76, .05, { rz: .25 }); q.boule('lisse', W.lin, .035, -.11, .8, .07, { n: 6, sz: .4 }); fil(q, W.brun, [-.32, .74, .05], [.72, 1.08, .05], .016); q.plaque('lisse', W.terre, [[0, 0], [-.2, .12], [-.14, .02], [-.22, -.04]], .018, .66, 1.1, .05, { rz: .3 }); fil(q, m, [0, .88, .04], [.14, .9, .05], .03);
}
const pattes = (q, i, av) => { const c = MONT[i % 5][0], c2 = W.noir; if (av) { fil(q, c, [0, 0], [.17, -.17], .035); fil(q, c, [.17, -.17], [.13, -.36], .026); fil(q, c2, [.13, -.36], [.19, -.38], .03); fil(q, c, [-.06, 0], [.06, -.2], .033); fil(q, c, [.06, -.2], [-.03, -.36], .024); } else { fil(q, c, [0, 0], [-.1, -.19], .04); fil(q, c, [-.1, -.19], [-.24, -.33], .026); fil(q, c2, [-.24, -.33], [-.18, -.37], .028); fil(q, c, [.07, 0], [.03, -.2], .036); fil(q, c, [.03, -.2], [-.08, -.36], .024); } };
export function toile(k) {
  const n = allege() ? 36 : 56, T = (u, v) => { const b = v < .15 || v > .85; return b ? (v < .03 || v > .97 || abs(v - .15) < .02 || abs(v - .85) < .02 ? W.terre : '#ecd29a') : W.lin; }; for (const inverse of [false, true]) poser(k, 'lisse', peau((u, v) => [X(u), Y0 + HT * v + .035 * sin(u * 60) * (1 - v), Zs(u) - (inverse ? .012 : 0)], n, 20, { teinte: T, inverse }));
  /* aiguilles géantes : chas en haut, pointe au sol */
  for (let i = 0; i <= 5; i++) { const s = i / 5, x = X(s), z = Zs(s) - .07; k.cone('lisse', K.fer, .05, .3, 7, x, -.06, z, { rx: PI }); k.cyl('lisse', K.fer, .05, .05, 2.1, 8, x, .2, z); tore(k, 'lisse', K.fer, .1, .035, x, 2.42, z, { n: 14, sy: 1.5 }); (k.fins || k).tube('lisse', i % 2 ? K.azur : K.laine, [[x, 2.4, z + .1], [x + .04, 2.3, z + .05], [x - .05, 2.05, z + .09], [x + .03, 1.9, z + .09]], .02, 8, 4); }
  /* bordures : chevrons et petites bêtes */
  for (let i = 0; i < 46; i++) { const s = (i + .5) / 46; for (const y of [.12, HT - .13]) coud(k, s, y, f => { i % 4 === 2 ? (plat(f, [W.bleu, W.terre, W.vert][i % 3], .07, .035, 0, 0), plat(f, [W.bleu, W.terre, W.vert][i % 3], .03, .03, .08, .04)) : fil(f, [W.terre, W.bleu, W.or, W.vert][i % 4], [-.06, -.06], [.06, .06], .014); }, .02); }
  /* la foule qui montre la comète ; un toit ; l'arbre tressé */
  for (let i = 0; i < 5; i++) coud(k, .045 + i * .028, .3, f => { const c = [W.terre, W.bleu, W.or, W.vert, W.terre][i]; plat(f, c, .07, .18, 0, .3); plat(f, '#f0c79c', .05, .06, 0, .54); plat(f, W.brun, .05, .03, 0, .6); for (const v of [-1, 1]) fil(f, c, [v * .03, .16], [v * .04, 0], .022); fil(f, c, [.03, .4], [.15, .6], .02); fil(f, '#f0c79c', [.15, .6], [.18, .66], .016); }, .03);
  coud(k, .2, .28, f => { fil(f, W.brun, [0, 0], [0, .5], .04); for (let i = 0; i < 5; i++) f.tube('lisse', i % 2 ? W.vert : W.bleu, [[0, .35, 0], [(i - 2) * .11, .6, 0], [(i - 2) * .07, .85, .0], [(i - 2) * .15, 1.0, 0]], .024, 9, 4); }, .03);
  /* la mer et la nef du duc */
  coud(k, .315, .27, f => { for (let j = 0; j < 3; j++) f.tube('lisse', [W.bleu, W.vert, W.bleu][j], Array.from({ length: 15 }, (_, i) => [-.72 + i * .1, .03 + j * .06 + .025 * (i % 2 ? 1 : -1), 0]), .016, 28, 4); });
  coud(k, .03, 1.3, () => {});
}
/* la nef qui tangue, la comète qui file, les cavaliers */
export function charge(k) {
  return scene(k, [], G => {
    const pl = (o, s, y, e = .05) => { o.position.set(X(s) + sin(ANG(s)) * e, Y0 + y, Zs(s) + cos(ANG(s)) * e); o.rotation.set(0, ANG(s), 0); };
    const b = vif(G); b.add(mobile(q => { const C = [W.terre, W.or, W.bleu]; for (let j = 0; j < 3; j++) q.tube('lisse', C[j], Array.from({ length: 9 }, (_, i) => { const a = (i - 4) / 4; return [a * (.5 + .05 * j), .08 + .07 * j + .22 * a * a, 0]; }), .036, 16, 4); for (const v of [-1, 1]) { q.tube('lisse', W.terre, [[v * .58, .42, 0], [v * .68, .6, 0], [v * .6, .74, 0], [v * .74, .76, 0]], .03, 10, 4); } fil(q, W.brun, [0, .2], [0, .98], .022); q.plaque('lisse', W.or, [[-.3, .9], [.3, .9], [.16, .36], [-.1, .36]], .02, 0, 0, .01); for (const x of [-.12, .06]) q.plaque('lisse', W.terre, [[x - .05, .9], [x + .06, .9], [x + .05, .36], [x - .02, .36]], .02, 0, 0, .018); for (let i = 0; i < 4; i++) { plat(q, '#f0c79c', .04, .045, -.4 + i * .24, .4, .02); q.boule('lisse', [W.bleu, W.or, W.vert, W.terre][i], .07, -.36 + i * .24, .22, .03, { n: 8, sz: .3 }); } }));
    const c = vif(G), cm = mobile(q => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; q.cone('lisse', i % 2 ? W.terre : W.or, .035, .12, 4, cos(a) * .06, sin(a) * .06 - .0, 0, { rz: a - PI / 2, sz: .4 }); } plat(q, W.or, .08, .08, 0, 0, .01); for (let i = 0; i < 5; i++) fil(q, [W.terre, W.or, W.terre, W.or, W.terre][i], [-.1, (i - 2) * .03], [-.55 - .1 * (i % 2), (i - 2) * .09 + .05], .016); }); c.add(cm);
    const N = Array.from({ length: 5 }, (_, i) => { const g = vif(G), m = mobile(q => monture(q, i), { ombre: true }); g.add(m); const J = [[.25, 1], [-.24, 0]].map(([x, a]) => { const j = mobile(q => pattes(q, i, a)); j.position.set(x, .42, 0); g.add(j); return j; }); return [g, J, i]; });
    return t => {
      pl(b, .315, .36 + .03 * sin(t * 1.6)); b.rotation.z = .08 * sin(t * 1.3); const u = cycle(t, 9); pl(c, mix(.02, .2, u), 1.15 + .12 * sin(u * PI)); montre(c, u > .03 && u < .97, min3(u * 12, (1 - u) * 12, 1)); c.rotation.z += -.1;
      for (const [g, J, i] of N) { const w = cycle(t, 15, i * .2), m = t * 9 + i * 2; let s, y, e = .06, r = 1; J[0].rotation.z = .5 * sin(m); J[1].rotation.z = -.5 * sin(m + .7); const bo = .05 * abs(sin(m * .5 + .6));
        if (w < .68) { s = mix(.39, .985, w / .68); pl(g, s, .21 + bo, e); r = lisse(0, .05, w); g.rotation.z = .06 * sin(m); } else { const q = (w - .68) / .32, a = lisse(0, .22, q); if (q < .22) { const z = q / .22; g.position.set(mix(X(.985), X(1) + .75, z), mix(Y0 + .21, .02, z * z) + .5 * z * (1 - z) * 2, mix(Zs(1), Zs(1) + .15, z)); g.rotation.set(0, mix(ANG(1), .4, z), -.5 * (z - .3)); } else { const z = (q - .22) / .78, th = z * PI * 1.0; if (z < .3) { const h = z / .3 * PI; g.position.set(X(1) + .75 + .45 * sin(h), .02 + bo, Zs(1) - .25 + .4 * cos(h)); g.rotation.set(0, .4 + h * .95, 0); } else { const h = (z - .3) / .7; g.position.set(mix(X(1) + .75, X(.72), h), .02 + bo, mix(Zs(1) - .65, Zs(.72) - .55, h)); g.rotation.set(0, PI + .1, 0); r = 1 - lisse(.8, 1, h); } void th; } void a; }
        g.scale.setScalar(max(1e-4, r)); }
    };
  });
}
const min3 = (a, b, c) => Math.min(a, b, c);
/* ---------- Les brodeuses ---------- */
export const PANIER = [-.1, 1.75], AIG = [X(.4), 1.2];
export function corbeille(k) { const f = k.fins; rev(k, 'lisse', '#dcb560', [[.3, 0], [.38, .28], [.34, .28], [.28, .1], [0, .08]], 14, PANIER[0], 0, PANIER[1]); for (const [x, y, z, r, c] of [[-.12, .3, .05, .17, K.azur], [.14, .3, .08, .16, K.or], [0, .32, -.14, .17, K.vert]]) f.boule('lisse', c, r, PANIER[0] + x, y, PANIER[1] + z, { n: 9 }); k.dans(-2.35, 0, 1.05, 0, 1, () => { k.boite('lisse', K.bois, .5, .06, .34, 0, .42, 0); for (const a of [-1, 1]) for (const b of [-1, 1]) perche(f, K.boisF, [a * .24, 0, b * .15], [a * .2, .43, b * .12], .025, .025, 'lisse', 5); }); }
export const brodeuses = k => scene(k, [
  [X(.4), 0, 1.35, PI + .2, dame({ p: 0, c: K.azur, voile: K.blanc, sourcils: .2 }), t => { const a = .5 + .5 * sin(t * 1.5); return pose('ferme', { md: [-.1, .22 + .05 * a, .2 - .06 * a], mg: [.1, .28 + .05 * a, .2 - .06 * a], pen: -.08 * (1 - a), t: [0, -.1] }); }],
  [-2.35, .49, 1.05, PI - .15, dame({ p: 4, c: K.safran, voile: '#fbe3b0' }), t => { const a = .5 + .5 * sin(t * 2.3 + 1); return pose('debout', { md: [-.06, .42 + .06 * a, .24 - .08 * a], mg: [.1, .36, .22], t: [0, -.35] }); }],
  [.55, 0, 1.75, -1.0, dame({ p: 1, c: K.rouge, voile: K.blanc, bouche: 'rit' }), t => pose('debout', { md: [-.13, .15 + .05 * sin(t * 5), .2 + .05 * cos(t * 5)], mg: [.13, .15 - .05 * sin(t * 5), .2 - .05 * cos(t * 5)], t: [.25 * sin(t * .7), .1] })],
  [1.5, 0, 1.25, PI - .3, enfant({ p: 2, c: K.vert, cv: 'noir', bouche: 'oh' }), t => pose('montre', { md: [-.06, .34, .28], t: [.3 * sin(t * .8), -.25] })]
], G => { const a = mobile(q => { q.pousse(0, 0, 0, 0, 1, PI / 2); q.cyl('lisse', K.fer, .03, .035, 1.25, 8, 0, -.45, 0); q.cone('lisse', K.fer, .03, .16, 7, 0, -.61, 0, { rx: PI }); tore(q, 'lisse', K.fer, .07, .024, 0, .88, 0, { n: 12, sy: 1.5 }); q.tire(); }); G.add(a); return t => { const u = .5 + .5 * sin(t * 1.5); a.position.set(X(.4), .78 + .08 * u, 1.0 + .1 * (1 - u) - .15 * u); a.rotation.set(.12, .2, 0); }; });
void hypot; void HT; void hach; void fonce; void pelote; void brin; void barre; void quidam; void acteur;
