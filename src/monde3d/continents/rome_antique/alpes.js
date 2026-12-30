/* LES ALPES, LA SOURCE DE TOUT. Hannibal franchit le col avec ses éléphants (218 av. J.-C.) : l'un hésite, l'autre descend assis, ravi. Devant, les guetteurs romains regardent du mauvais côté. En haut, la neige fond, la source emplit le canal : un enfant y met à l'eau son petit bateau. */
import { THREE, ombreMont, montre, avecOmbre, R, PI, TAU, sin, cos, abs, max, min, mix, lisse, fbm, coul, mont, mobile, vif, caillou, perche, barre, tour, fumee, Kit, allege, tore } from './base.js';
import { ALPES, COL, AQ, alpes, auCol, vesuve } from './plan.js';
import { elephant, oreille } from './betes.js';
import { acteur, quidam, homme, enfant, soldat, cape, pose, pas, T } from './gens.js';
import { cascade } from '../../socle/index.js';
const ne = coul('#f2f7ff'), ro = coul('#7f86ae'), ro2 = coul('#4f5684'), her = coul('#7fa85a'), bl = coul('#b9d6f4');
export const sommet = (ile, x, z) => max(ile.hauteur(x, z) - .1, alpes(x, z));
export function montagne(k, ile, s = k) { // s : lot texturé sans ombre ; l'ombre vient d'un relief grossier
  ombreMont(k, ile, ALPES[0], ALPES[1], 6.0, alpes);
  mont(s, ile, ALPES[0], ALPES[1], 6.2, alpes, (c, x, y, z, n) => { const b = fbm(x * .9 + 3, y * .8 + z, 3), v = fbm(x * 2.2, y * 2.6 + 4, 2); c.copy(ro).lerp(ro2, lisse(.35, .7, b)).multiplyScalar(.86 + .3 * v); c.lerp(her, lisse(.5, .7, n) * lisse(.9, .3, y)); return c.lerp(b > .52 ? ne : bl, lisse(.42, .6, n + .55 * (v - .5) + .35 * (b - .5)) * lisse(.35, .9, y)); }, { na: 128, nr: 36 });
  for (const [x, z, s, g] of [[-11.5, -6.3, .5, 1], [-11.0, -5.4, .3, 2], [-18.6, -3.1, .42, 3], [-16.6, -2.9, .3, 4]]) caillou(k, g % 2 ? '#9aa2c0' : '#7d86a8', s, x, ile.hauteur(x, z) + s * .3, z, g);
  /* congère au bas du col : c'est là que tout le monde finit */
  for (const [x, z, s] of [[-10.95, -3.6, .62], [-11.3, -3.05, .42], [-10.6, -4.3, .4]]) k.boule('lisse', '#f8fbff', s, x, ile.hauteur(x, z) + s * .12, z, { n: 14, sy: .62 });
}
const punique = (o = {}) => homme({ p: 3, c: '#7a3fa0', g: R.or, cv: 'noir', barbe: 'courte', bas: '#7a3fa0', plus: q => cape(q, '#3a8f8a'), tete: q => { q.cone('lisse', R.or, 1.12, 1.5, 10, 0, .15, -.08); }, ...o });
export function hannibal(ile) {
  const G = new THREE.Group(), E = [];
  /* deux éléphants à la marche, un en glissade */
  const pied = (u) => { const [x, y, z, ry] = auCol(u); return [x, max(y, sommet(ile, x, z)), z, ry]; };
  for (const [u, s, gl] of [[.2, .82, 0], [.43, .68, 0]]) { const g = vif(G); g.add(avecOmbre(q => { elephant(q, { tapis: s > .8 ? R.rouge : '#3a8f8a', tour: s > .8 }); if (s > .8) quidam(q, -.05, 1.44, 0, PI / 2, pose('montre', { t: [0, 0] }), punique({ c: R.pourpre, bouche: 'crie', sourcils: .7, s: 1.35 })); }, q => { q.boule('lisse', '#8d92aa', .36, 0, .95, 0, { n: 8, sx: 1.7 }); q.boule('lisse', '#8d92aa', .24, .62, 1.16, 0, { n: 7, sx: 1.6 }); for (const x of [-.38, .34]) for (const v of [-.19, .19]) q.cyl('lisse', '#8d92aa', .1, .1, .7, 5, x, .05, v); })); const O = [-1, 1].map(v => { const o = mobile(q => oreille(q, v)); o.position.set(.66, 1.22, v * .2); g.add(o); return o; }); const [x, y, z, ry] = pied(u); g.position.set(x, y - .03, z); g.rotation.y = ry; g.scale.setScalar(s); E.push([g, O, y, ry, u]); }
  const S = vif(G), so = [-1, 1].map(v => { const o = mobile(q => oreille(q, v)); o.position.set(.5, 1.3, v * .2); return o; }); S.add(avecOmbre(q => elephant(q, { glisse: true }), q => { q.boule('lisse', '#8d92aa', .36, 0, .65, 0, { n: 8, sy: 1.4 }); perche(q, '#8d92aa', [.1, .8, 0], [.6, 1.35, 0], .26, .2, 'lisse', 6); }), ...so); S.scale.setScalar(.72);
  const cor = acteur(punique({ c: '#e08a2e', bouche: 'crie', yeux: 'ronds', tete: null, coif: 'boucles' }), { s: 1.0 }); G.add(cor.g);
  const M = [.07, .3].map((u, i) => { const a = acteur(punique({ p: 4 - i, c: ['#c8782e', '#7a3fa0', '#d6b04a'][i], tient: T.baton, bouche: 'serre' }), { s: .95 }); const [x, y, z, ry] = pied(u); a.g.position.set(x, y - .02, z + .1); a.g.rotation.y = ry + PI / 2; G.add(a.g); return a; });
  return { groupe: G, maj(t) {
    for (const [g, O, y, ry, u] of E) { const b = sin(t * 1.6 + u * 20); g.position.y = y - .02 + .02 * abs(b); g.rotation.set(.03 * b, ry + .05 * sin(t * .5 + u * 9), 0); O.forEach((o, j) => { o.rotation.y = (j ? -1 : 1) * (.35 + .25 * sin(t * 2.2 + u * 5)); }); }
    const w = tour(t, 9), d = min(1, w / .55), e = .6 + .4 * (d * d * .7 + d * .3), [x, y, z, ry] = auCol(e), fin = lisse(.55, .62, w), sh = w > .55 && w < .9 ? sin(t * 14) * .06 * (1 - fin) : 0;  const q = lisse(.0, .05, w) * (1 - lisse(.88, .93, w)); S.scale.setScalar(max(.01, .72 * q)); S.position.set(x + sh, max(y, sommet(ile, x, z)) + .02, z); S.rotation.set(0, ry + .35 * sin(d * 9) * (1 - fin), -.22 * (1 - fin)); so.forEach((o, j) => { o.rotation.y = (j ? -1 : 1) * (.9 - .5 * fin + .15 * sin(t * 9)); });
    { const e2 = max(.6, e - .13), v2 = lisse(.72, .76, e), [x2, y2, z2, r2] = auCol(e2), m = t * 9; cor.g.position.set(x2, max(y2, sommet(ile, x2, z2)), z2); cor.g.rotation.y = r2 + PI / 2; montre(cor.g, w < .93 && v2 > .02, v2); cor.place(w < .56 ? pas(m, .15, { md: [-.2, .42, .1], mg: [.2, .42, .1] }) : pose('tete', { t: [0, .3, .1 * sin(t * 5)] })); }
    M.forEach((a, i) => { const m = t * 2.4 + i; a.place({ ...pas(m, .07), pen: .2, md: [-.14, .22, .16], mg: [.05, .12, .14], t: [0, .05, .06 * sin(t * 17 + i)] }); });
  } };
}
/* Les guetteurs : on surveille la mer */
export const guetteurs = ile => k => { void ile; quidam(k, 0, 0, 0, 0, pose('leve', { md: [-.06, .38, .14], mg: [.17, .08, .1], t: [0, -.05] }), soldat({ p: 1, crete: R.rouge })); quidam(k, .55, 0, .1, .4, pose('hanches'), soldat({ p: 4 })); };
/* La source : l'eau de fonte tombe dans le bassin de captage, au départ du canal */
export function source(k, ile, G, B) {
  const [x, z] = AQ.a, y = AQ.y0; k.dans(x - .35, y - .55, z, 0, 1, () => { k.boite('pierre', R.trav2, 1.5, .5, 1.3, 0, 0, 0); for (const v of [-1, 1]) { k.boite('lisse', R.trav, 1.6, .28, .18, 0, .5, v * .58); } k.boite('lisse', R.trav, .18, .28, 1.3, -.72, .5, 0); for (let i = 0; i < 6; i++) caillou(k, i % 2 ? '#f4f8ff' : '#98a0bf', .26 + .06 * (i % 3), -.8 + .12 * i, -.05 - .1 * (i % 2), .72 + .05 * (i % 2), i + 1); });
  k.boite('pierre', R.trav2, 1.3, y - .6 - alpes(x, z) + 1.2, 1.0, x - .3, alpes(x, z) - 1.0, z); B.rect(k, x - .3, y + .12, z, 1.35, 1.0);
  cascade(G, { x: x - 1.15, y: y + 1.0, z: z + .1, dx: 1, dz: .25, largeur: .55, hauteur: 1.1, couleur: '#7fd4f0', fond: '#3a8fc8', graine: 4, jet: .8, brume: false });
}
export function petitMarin(G) { const [x, z] = AQ.a, a = acteur(enfant({ p: 1, c: R.rouge, cv: 'brun' }), { s: 1.25 }); a.g.position.set(x - .1, AQ.y0 + .22, z + .6); a.g.rotation.y = .5; G.add(a.g); return { groupe: a.g, maj(t) { a.place(pose('leve', { h: .35 + .03 * abs(sin(t * 5)), md: [-.2 + .06 * sin(t * 8), .48, .06], mg: [.16, .1, .12], t: [.6, 0] })); } }; }
void TAU; void cos; void mix; void perche; void barre; void fumee; void Kit; void allege; void tore; void COL; void vesuve;
