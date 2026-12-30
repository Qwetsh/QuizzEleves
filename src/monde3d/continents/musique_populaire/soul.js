/* LE CLUB DE SOUL : façade arrondie bleu nuit et or, un saxophone d'or sur le toit, rideau de velours ; sur la terrasse, trois voix, trois cuivres et un orgue à deux claviers.
   Repère : façade à z = 0, la terrasse devant (+z). */
import { THREE, M, une, geo, revG, rev, barre, perche, disque, extrude, roundBox, pied, micro, plan, tabouret, mobile, allege, PI, TAU, sin, cos, mix, abs, max, round, nappe, enceinte } from './communs.js';
import { perso, musicien } from './corps.js';
import { trompette, trombone, saxo, clavier } from './instruments.js';
import { tous } from './rock.js';
const B = '#2d3f8f', B2 = '#3b52ad', L = 4.0;
export function club(k) {
  k.boite('pierre', '#cdb3c6', L + .5, .2, 5.0, 0, -.1, .55); k.boite('platre', B, L, 2.5, .2, 0, .1, -1.95); for (const v of [-1, 1]) { k.boite('platre', B, .2, 2.5, 2.0, v * (L / 2 - .1), .1, -.95); k.cyl('platre', B2, .42, .42, 2.5, 20, v * (L / 2 - .2), .1, -.05); for (const y of [.3, 1.2, 2.1]) k.cyl('metal', M.or, .435, .435, .06, 20, v * (L / 2 - .2), y, -.05); }
  /* bandeau galbé, ampoules fixes, toit-terrasse */
  k.boite('platre', B2, L - .7, .62, .3, 0, 1.98, 0); for (const y of [1.98, 2.56]) k.boite('metal', M.or, L - .6, .06, .36, 0, y, 0); for (let i = 0; i < 13; i++) k.boule('lumineux', '#ffd58a', .05, -1.5 + i * .25, 2.28 + .1 * abs(6 - i) * -.12, .17, { n: 7 }); k.boite('lisse', '#263577', L - .2, .1, 2.0, 0, 2.56, -.95);
  k.cyl('lisse', M.or, .7, .8, .16, 28, 0, 2.62, -.6); k.cyl('lisse', M.rose, .6, .6, .08, 28, 0, 2.78, -.6);
  /* rideau, piste de lumière au sol, boule de verre au plafond */
  k.add('tissu', nappe((u, v) => [(u - .5) * 3.2, .12 + 1.9 * v, -1.72 + .07 * sin(u * 46)], allege() ? 40 : 92, 2), '#c22c58'); for (const v of [-1, 1]) k.add('tissu', nappe((u, w) => [v * (1.1 + .55 * u + .22 * (1 - u) * (w > .4 ? (w - .4) / .6 : (.4 - w) / .5) - .1), .12 + 1.9 * w, -.42 + .06 * sin(u * 20)], 16, 5, v < 0), '#d83a68', {}); k.boite('metal', M.or, 3.4, .08, .1, 0, 1.98, -.4); k.boite('planches', '#b8743e', 3.4, .06, 1.5, 0, .1, -1.05); k.boule('metal', M.argent, .2, 0, 1.62, -.95, { n: 14 }); perche(k, M.or, [0, 1.8, -.95], [0, 2.4, -.95], .012, .012, 'metal', 4);
}
/* L'enseigne : un saxophone d'or, sans mot */
export function enseigne(k) { k.dans(-.2, 4.75, -.7, .75, 6.4, () => saxo(k, 1, '#ffc24a', 'lisse')); perche(k, M.or, [0, 2.8, -.95], [.42, 3.4, -.3], .04, .04, 'metal', 6); for (const v of [-1, 1]) for (const [y, r] of [[3.1, .1], [3.6, .13]]) k.boule('lumineux', '#ffcf86', r * .5, v * (1.15 + y * .05), y, -.6, { n: 8 }); }
/* Terrasse : plancher, orgue à deux claviers de 61 touches et son haut-parleur tournant, petites tables */
export function terrasse(k) {
  k.boite('planches', '#c98d54', 4.2, .12, 2.7, 0, .06, 1.55); for (let i = 0; i < 15; i++) k.boite('lisse', i % 2 ? M.or : '#c22c58', .28, .1, .03, -1.96 + i * .28, .07, 2.91);
  k.dans(1.45, .18, .75, -.55, 1.12, () => { k.boite('bois', '#7a4728', .82, .5, .06, 0, 0, .2); for (const v of [-1, 1]) k.boite('bois', '#7a4728', .05, .5, .34, v * .39, 0, .05); k.boite('bois', '#8c5230', .9, .05, .4, 0, .36, .03); clavier(k, 61, 0, .72, .1, 0, .41, -.12, { ry: PI, h: .014 }); k.boite('bois', '#8c5230', .8, .05, .12, 0, .42, .06); clavier(k, 61, 0, .72, .09, 0, .47, -.0, { ry: PI, h: .014 }); k.boite('bois', '#7a4728', .84, .1, .14, 0, .46, .16); for (let i = 0; i < 18; i++) k.boite('lisse', i % 3 ? M.creme : '#c22c58', .022, .012, .05 + .02 * (i % 4), -.34 + i * .04, .565, .1); k.boite('bois', '#7a4728', .7, .02, .16, 0, .24, -.22); });
  k.dans(-1.72, .18, .62, .4, 1, () => { k.boite('bois', '#7a4728', .62, .95, .46); for (const y of [.68, .2]) for (let i = 0; i < 4; i++) k.boite('lisse', '#4a2a1c', .46, .025, .02, 0, y + i * .05, .235); });
  for (const x of [-.62, 0, .62]) pied(k, x, .12, 2.42, .8, { c: '#8a80a8' });
}
export function vie(k) {
  const S = 1.12, voix = [['#ffc548', 2, 'afro', 3], ['#ffc548', 5, 'chignon', 3], ['#ffc548', 1, 'long', 0]], L = voix.map(([h, p, co, ch], i) => musicien(k, -.62 + i * .62, .12, 2.12, 0, { s: S, peau: p, coiffe: co, chev: ch, haut: h, robe: true, chante: true, md: [-.17, .72, .12], mg: [.1, .5, .17], pd: [-.05, .03, 0], pg: [.05, .03, .03] }, { danse: .16, vit: 1.6, saut: .012 })); // les trois voix font le même geste, ensemble
  /* cuivres : lèvres du joueur vers (0 ; 0,665 ; 0,1) dans son repère */
  const cu = (x, z, ry, o, f, ph) => musicien(k, x, .12, z, ry, { s: S, haut: '#4c3180', bas: '#2f2a44', ...o, tient: q => { q.pousse(0, .668, .098, 0, 1, f.rx || 0); f.d(q); q.tire(); o.tient0?.(q); } }, { danse: o.tient0 ? .2 : .08, vit: o.tient0 ? 3.2 : 1.6, ph, saut: o.tient0 ? .02 : .01 });
  const duo = (l, s) => ({ peau: 0, coiffe: 'feutre', couvre: '#15121a', ruban: '#2b2540', teinte: '#15121a', haut: '#15121a', bas: '#15121a', chauss: '#15121a', manches: true, lunettes: '#0c0a12', large: l, s, tient0: q => { q.boite('lisse', '#fbf7ee', .06, .13, .02, 0, .43, .084 * l); q.boite('lisse', '#15121a', .02, .12, .02, 0, .42, .09 * l); } }); // le grand maigre et le petit rond
  L.push(cu(-1.35, 1.72, .3, { ...duo(.88, 1.3), md: [-.03, .635, .24], mg: [.035, .63, .2], cd: [-1, -.3, .1], cg: [1, -.3, .1] }, { rx: -.05, d: q => trompette(q, M.laiton, .32) }, .2));
  L.push(cu(-.95, 1.05, .25, { ...duo(1.3, 1.02), md: [-.02, .62, .3], mg: [.03, .64, .17], cd: [-1, -.2, .2], cg: [1, -.3, .1] }, { rx: .05, d: q => trombone(q, .06) }, .3));
  L.push(cu(-.35, .8, .1, { peau: 5, coiffe: 'chapeau', chev: 3, couvre: '#fbf2e2', md: [-.04, .4, .235], mg: [.035, .54, .235], cd: [-1, -.4, -.2], cg: [1, -.5, 0] }, { d: q => saxo(q, 1.05) }, .1));
  k.dans(1.45, .18, .75, -.55, 1.12, () => { tabouret(k, 0, 0, -.42, .3); L.push(musicien(k, 0, 0, -.42, 0, { s: 1, assis: true, bassin: [0, .33, 0], peau: 3, coiffe: 'tresses', chev: 3, lunettes: '#0c0a12', grosses: true, haut: '#d8342c', manches: true, pd: [-.07, .06, .2], pg: [.07, .06, .24], md: [-.13, .47, .27], mg: [.14, .52, .35] }, { danse: .3, vit: 1.6, saut: .002 })); });
  return { groupe: tous(L), maj(t) { for (const m of L) m.maj(t); } };
}
