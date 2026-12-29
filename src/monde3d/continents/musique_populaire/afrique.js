/* LA SCÈNE DES PERCUSSIONS ET DE L'AFROBEAT : sous une toile à motifs, un cercle de terre battue ; trois djembés, trois doundouns, balafon à 19 lames, kora à 21 cordes ; à côté, saxophone, congas, shekeré et voix.
   Repère : centre du cercle. */
import { THREE, Kit, M, une, geo, revG, barre, perche, disque, extrude, nappe, tourne, tabouret, mobile, TOUT, micro, pied, coul, allege, PI, TAU, sin, cos, mix, abs, max, atan2, feuillage, enceinte } from './communs.js';
import { perso, musicien } from './corps.js';
import { djembe, doundoun, balafon, kora, shekere, congas, saxo, tenue, baguette } from './instruments.js';
import { tous } from './rock.js';
const TOILE = ['#f2664f', '#ffc548', '#27b8bd', '#8d5ae0', '#ff62a8'];
/* Toile tendue entre quatre mâts, motifs géométriques d'étoffe imprimée */
export function toile(k) {
  const C = [[-2.05, 1.85, -1.35], [2.05, 2.2, -1.5], [1.95, 1.6, .15], [-1.95, 1.45, .2]], at = (u, v) => { const e = i => mix(mix(C[0][i], C[1][i], u), mix(C[3][i], C[2][i], u), v); return [e(0) * (1 - .1 * sin(PI * v)), e(1) - .2 * sin(PI * u) * sin(PI * v), e(2) + (v - .5) * -.18 * sin(PI * u)]; };
  k.varie = 0; const nu = allege() ? 12 : 24, nv = allege() ? 6 : 12, c = new THREE.Color(), g = nappe(at, nu, nv).toNonIndexed(), T = TOILE.map(q => coul(q)); k.peindre('tissu', g, (x, y, z, n, i) => { const t = Math.floor(i / 6), u = Math.floor(t / nv), v = t % nv, d = (u + v) % 4, b = Math.floor(v / 3); return c.copy(d === 0 ? coul('#fff0dc') : d === 2 ? coul('#3a2a5c') : T[(b + (u % 8 < 4 ? 0 : 2)) % 5]); }); k.varie = .05;
  for (const [x, y, z] of C) { perche(k, M.boisF, [x * 1.02, -.1, z * 1.03], [x, y + .08, z], .05, .035, 'bois', 7); k.boule('metal', M.or, .05, x, y + .12, z, { n: 7 }); perche(k, M.creme, [x, y, z], [x * 1.25, .02, z + (z < -1 ? -.35 : .3)], .008, .008, 'lisse', 3); }
}
/* Instruments posés et musiciens fixes */
export function cercle(k) {
  k.cyl('lisse', '#e0a86a', 2.12, 2.18, .08, 40, 0, -.04, 0); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; k.boite('lisse', TOILE[i % 5], .2, .05, .09, cos(a) * 2.06, .02, sin(a) * 2.06, -a + PI / 2); }
  k.dans(-1.25, .04, -.45, .5, 1.05, () => { balafon(k); }); k.dans(1.15, .04, -.75, -.3, 1, () => { for (const [x, z, r, l, c] of [[-.42, 0, .105, .26, '#ffc548'], [0, .02, .135, .32, '#f2664f'], [.46, 0, .17, .38, '#27b8bd']]) doundoun(k, x, 0, z, r, l, { c, ry: PI / 2 - x * .5 }); });
  k.dans(1.45, .04, .62, -.7, 1.02, () => congas(k, 0, 0, .16, 0, 2)); pied(k, .55, .04, .78, .82, { ry: -.2, c: '#8a80a8' });
  /* joueuse de kora assise : la caisse contre elle, le manche dressé devant */
  k.dans(-1.45, .04, .62, .75, 1.05, () => { tabouret(k, 0, 0, 0, .24, M.bois); perso(k, 0, 0, 0, 0, { assis: true, bassin: [0, .27, 0], pd: [-.13, .04, .18], pg: [.13, .04, .18], genoux: [0, 1, .5], peau: 5, coiffe: 'foulard', couvre: '#f2664f', haut: '#ffc548', bas: '#8d5ae0', md: [-.06, .4, .2], mg: [.06, .4, .2], cd: [-1, -.4, .1], cg: [1, -.4, .1] }); k.pousse(0, .16, .27, 0, .95, -.06); kora(k); k.tire(); });
  k.dans(-.02, .04, -1.15, 0, 1, () => { for (const v of [-1, 1]) enceinte(k, .4, .62, .34, v * .0 + v * 1.0 - .0, 0, -.42, v * -.2, { c: '#8c2338', bord: M.or }); });
}
export function vie(k) {
  const L = [], S = 1.05, dj = (x, z, ry, o, ph, c) => { k.dans(x, .04, z, ry, S, () => { djembe(k, 0, .06, .16, .4, { tissu: c, rx: -.12 }); }); L.push(musicien(k, x, .04, z, ry, { s: S, pd: [-.1, .03, 0], pg: [.1, .03, 0], md: [-.07, .485, .2], mg: [.07, .485, .2], cd: [-1, -.2, -.3], cg: [1, -.2, -.3], ...o }, { danse: .05, vit: 2.6, ph, battre: { d: [2.6, .32, ph], g: [2.6, .32, ph + PI] } })); };
  dj(-.5, .5, .1, { peau: 3, coiffe: 'crane', chev: 3, haut: '#27b8bd', bas: '#fbf2e2' }, 0, '#ffc548'); dj(0, .05, 0, { peau: 5, coiffe: 'tresses', chev: 3, haut: '#ff62a8', bas: '#4c3180' }, 1.6, '#27b8bd'); dj(-.28, -.62, .1, { peau: 0, coiffe: 'queue', chev: 1, haut: '#8fdcb4', bas: '#3c4f86' }, 3, '#f2664f');
  k.dans(-1.25, .04, -.45, .5, 1.05, () => L.push(musicien(k, 0, 0, -.32, 0, { s: 1, peau: 3, coiffe: 'bonnet', couvre: '#8d5ae0', haut: '#fbf2e2', bas: '#f2664f', md: [-.13, .4, .2], mg: [.13, .4, .2] }, { danse: .05, vit: 2.6, battre: { d: [2.6, .3, .5], g: [2.6, .3, .5 + PI] }, outil: (q, c) => { const v = c === 'd' ? -1 : 1; perche(q, M.boisC, [v * .13, .4, .19], [v * .1, .3, .36], .007, .007, 'lisse', 4); q.boule('lisse', '#2b2540', .022, v * .1, .3, .36, { n: 6 }); } })));
  k.dans(1.15, .04, -.75, -.3, 1, () => L.push(musicien(k, 0, 0, -.42, 0, { s: 1.05, peau: 5, coiffe: 'court', chev: 3, haut: '#f2664f', bas: '#3a2a5c', md: [-.17, .46, .22], mg: [.15, .52, .2] }, { danse: .05, vit: 2.6, ph: 1, battre: { d: [2.6, .3, 1.2], g: [1.3, .3, 0] }, outil: (q, c) => baguette(q, c === 'd' ? [-.17, .46, .2] : [.15, .52, .18], c === 'd' ? [-.15, .42, .42] : [.1, .5, .38], M.bois) })));
  k.dans(1.45, .04, .62, -.7, 1.02, () => L.push(musicien(k, 0, 0, -.1, 0, { s: 1, peau: 1, coiffe: 'long', chev: 0, haut: '#ffc548', bas: '#27b8bd', md: [-.1, .42, .2], mg: [.12, .42, .2], cd: [-1, -.2, -.3], cg: [1, -.2, -.3] }, { danse: .06, vit: 2.6, ph: 2, battre: { d: [2.6, .3, .8], g: [2.6, .3, 3.6] } })));
  /* voix et shekeré, saxophone : la section d'afrobeat */
  L.push(musicien(k, .5, .04, .45, -.2, { s: 1.12, peau: 3, coiffe: 'afro', chev: 3, haut: '#8d5ae0', robe: '#ffc548', chante: true, md: [-.2, .5, .17], mg: [.2, .56, .15], tient: q => shekere(q, .2, .6, .17, .95, 2.7) }, { danse: .16, vit: 2.6, saut: .02 }));
  L.push(musicien(k, .02, .04, 1.28, -.05, { s: 1.12, peau: 5, coiffe: 'chapeau', couvre: '#27b8bd', chev: 3, haut: '#ffc548', bas: '#8d5ae0', md: [-.04, .4, .235], mg: [.035, .54, .235], cd: [-1, -.4, -.2], cg: [1, -.5, 0], tient: q => { q.pousse(0, .668, .098); saxo(q, 1.1); q.tire(); } }, { danse: .12, vit: 2.6, ph: 1 }));
  return { groupe: tous(L), maj(t) { for (const m of L) m.maj(t); } };
}
