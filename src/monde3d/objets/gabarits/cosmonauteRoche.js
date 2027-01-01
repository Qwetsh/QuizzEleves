/* ROCHE DE LUNE : un éclat de basalte lunaire (grêlé de bulles, veiné d'une lueur bleue) tenu par trois griffes sous une cloche de verre ;
   socle tourné à bande bleue et filet orange, plaque gravée d'un croissant, couronne à trois griffes qui sertit le dôme, anneau et mousqueton pour la pendre.
   cosmonauteRoche({ orange, bleu, lueur, mousqueton })
   Repère : axe de la capsule vertical, centrée en 0 ; face +z ; l'anneau vers +y. */
import { THREE, Kit } from '../../socle/index.js';
import { etoile } from '../../plateau/pieces/formes.js';
import { sculpte, pas01, rgb, mele, fois, bruit3, moins, finesse } from '../../menus/inventaire/sculpture.js';
import { monter } from '../matieres.js';
import { COSMO, habillerCosmo, pieceCosmo, nappe } from './cosmonauteOutils.js';

const TAU = Math.PI * 2, PI2 = Math.PI / 2;

export function cosmonauteRoche(P = {}) {
  const o = { ...COSMO, lueur: '#2f9dff', mousqueton: true, ...P }, g = new THREE.Group(), k = new Kit(47); k.varie = .02;
  const R = .235, H = .27;                                                                            // rayon et demi-hauteur du verre
  // l'éclat : un bloc cassé par des plans, creusé de bulles (gaz échappé de la lave), veines bleues
  const PL = [[.95, .22, .3, .112], [-.85, .42, .3, .1], [.1, .8, -.5, .15], [-.25, .55, .8, .118], [.5, .05, .87, .098], [-.5, -.3, .8, .108], [.2, .3, -.93, .1], [-.85, -.2, -.5, .108], [.75, -.5, -.4, .115], [0, -1, .1, .165], [.75, .66, .1, .135], [.4, -.6, .7, .135]].map(([x, y, z, d]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, d]; });
  const trous = Array.from({ length: 46 }, (_, i) => { const y = 1 - 2 * (i + .5) / 46, a = i * 2.399, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r, .007 + .019 * ((i * 7919 % 97) / 97) ** 2.4]; });
  const bloc = (x, y, z) => { let d = -9; for (const [a, b, c, e] of PL) d = Math.max(d, a * x + b * y + c * z - e); return d * .9 - .02 * (bruit3(x * 14, y * 14, z * 14) - .5) - .008 * (bruit3(x * 34, y * 34, z * 34) - .5); };
  const T = trous.map(([a, b, c, r]) => { let t = .3; for (let i = 0; i < 30; i++) t -= bloc(a * t, b * t, c * t) * .8; return [a * t, b * t, c * t, r]; });
  const veine = (x, y, z) => Math.abs(bruit3(x * 6.5 + 3, y * 6.5, z * 6.5) - .42) * .12 + .012 * pas01(.5, .38, bruit3(x * 5 + 40, y * 5, z * 5));
  const roche = (x, y, z) => { let d = bloc(x, y, z) + .007 * pas01(.007, 0, veine(x, y, z)); for (const [a, b, c, r] of T) { const q = Math.hypot(x - a, y - b, z - c); if (q < r + .02) d = moins(d, q - r, .005); } return d; };
  const G1 = rgb('#74767b'), G2 = rgb('#3a3c42'), G3 = rgb('#a9a8a4'), L = rgb(o.lueur);
  const geo = sculpte(roche, [-.2, -.2, -.2, .2, .22, .2], .0062, { ombre: .7, couleur: (x, y, z) => { const v = veine(x, y, z); if (v < .0034) return mele([.22, .75, 1.2], fois(L, .8), pas01(0, .003, v)); const b = bruit3(x * 11 + 5, y * 11, z * 11); return mele(mele(G1, G2, pas01(.35, .7, b)), G3, .7 * pas01(.66, .76, bruit3(x * 26, y * 26, z * 26 + 4))); } });
  const ro = pieceCosmo('cosmoRoche', geo); ro.rotation.set(.08, 2.35, .16); ro.position.y = .012; ro.scale.set(1.1, 1.26, 1.1); g.add(ro);
  const YD = .09, dome = (f, d = 0) => [Math.cos(f) * (R + d), YD + Math.sin(f) * (R + d)], SOM = YD + R, cloche = d => [[R * .99 + d, -H + .015], [R + d, -.1], [R + d, YD], ...Array.from({ length: 14 }, (_, i) => dome((i + 1) / 14 * 1.5, d))];   // naissance et sommet du dôme, son profil
  const fond = new Kit(1); fond.varie = 0; fond.tour('cosmoNuit', o.lueur, cloche(-.006), finesse(56, 28)); g.add(habillerCosmo(monter(fond)));
  for (const [x, y, z, r] of [[-.13, .17, .08, .02], [.15, .12, .06, .014], [.13, -.14, .12, .015], [-.16, -.07, .09, .012]]) k.plaque('cosmoLampe', '#dff1ff', etoile(r, r * .2, 4), .002, x, y, z, { ry: .35 });      // paillettes de lumière

  // socle tourné : bande émaillée, filet orange, cannelures
  k.pousse(0, -H, 0, 0, 1, Math.PI);
  k.tour('argent', o.acier, [[.02, -.012], [.2, -.012], [.272, -.022], [.28, -.012], [.28, .006], [.262, .014]], finesse(64, 32)); k.tour('cosmoCoque', o.bleu, [[.262, .012], [.265, .016], [.265, .058], [.262, .062]], finesse(64, 32));
  k.tour('argent', o.acier, [[.262, .06], [.28, .066], [.28, .08], [.268, .088]], finesse(64, 32)); k.tour('cosmoCoque', o.orange, [[.266, .086], [.268, .089], [.262, .106], [.25, .108]], finesse(64, 32)); k.tour('argent', o.acier, [[.25, .106], [.235, .118], [.2, .124], [.001, .126]], finesse(64, 32));
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU; k.boite('cosmoCoque', o.bleu, .022, .034, .008, Math.sin(a) * .267, .02, Math.cos(a) * .267, a); } k.tire();
  // joint, cloche de verre, couronne et ses griffes
  k.tore('cosmoGomme', o.noir, R, .015, 0, -H + .024, 0, { rx: PI2, n: 52 });
  k.tour('cosmoVerre', '#e8f4ff', cloche(0), finesse(64, 32));
  for (let i = 0; i < 3; i++) { const a = (80 + 120 * i) / 180 * Math.PI, c = Math.sin(a), d = Math.cos(a), p = ([r, y]) => [c * r, y, d * r], L = []; for (let j = 0; j <= 10; j++) L.push(p(dome(1.35 - 1.35 * j / 10, .009))); L.push(p([R + .009, YD - .07]), p([R + .012, YD - .12]));
    k.tube('argent', o.acier, L, .0125, 40, 8); k.boule('argent', o.acier, .021, ...p([R + .012, YD - .125]), { n: 14, sy: 1.25 }); }
  k.tour('argent', o.acier, [[.001, SOM - .02], [.1, SOM - .03], [.108, SOM - .018], [.104, SOM - .006]], finesse(48, 24)); k.tour('cosmoCoque', o.bleu, [[.098, SOM - .008], [.099, SOM + .022], [.096, SOM + .026]], finesse(48, 24)); k.tour('argent', o.acier, [[.097, SOM + .024], [.104, SOM + .03], [.1, SOM + .042], [.06, SOM + .056], [.001, SOM + .06]], finesse(48, 24));
  for (let i = 0; i < 20; i++) { const a = i / 20 * TAU; k.boite('cosmoCoque', o.bleu, .015, .022, .007, Math.sin(a) * .1, SOM - .004, Math.cos(a) * .1, a); }
  const reflet = (a0, da, y0, y1, c) => g.add(pieceCosmo('cosmoReflet', nappe(14, 4, (u, v) => { const y = y0 + (y1 - y0) * u, a = a0 + da * (v - .5), r = y < YD ? R + .004 : Math.sqrt(Math.max(0, (R + .004) ** 2 - (y - YD) ** 2)), f = Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** .4 * (1 - Math.abs(v * 2 - 1) ** 3); return [[Math.sin(a) * r, y, Math.cos(a) * r], fois(rgb(c), f)]; })));
  reflet(-.5, .2, -.2, .22, '#cfe2fb'); reflet(-.27, .05, -.1, .2, '#9dbde6'); reflet(1.2, .1, -.18, .14, '#7fa4d4');
  // socle à trois griffes, poussière et miettes de régolithe
  k.tour('cosmoGomme', '#57555a', [[.001, -.212], [.06, -.214], [.14, -.226], [.2, -.243], [.226, -.25]].reverse(), 40); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = .11 + .07 * (i % 3) / 2; k.roc('galet', i % 2 ? '#8d8b88' : '#5c5c60', .014 + .006 * (i % 3), Math.cos(a) * r, -.222, Math.sin(a) * r, i); }
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .1, c = Math.sin(a), d = Math.cos(a); k.tube('argent', o.acier, [[c * .12, -.24, d * .12], [c * .155, -.17, d * .155], [c * .148, -.09, d * .148], [c * .112, -.045, d * .112]], .0095, 18, 7); k.boule('argent', o.acier, .0135, c * .11, -.043, d * .11, { n: 10 }); }
  // plaque gravée : croissant et étoile, sans lettre
  { const a = .28, r = .272; k.pousse(Math.sin(a) * r, -H - .04, Math.cos(a) * r, a); k.plaque('bronze', '#d9a441', [[-.085, -.034], [.085, -.034], [.085, .034], [-.085, .034]], .01, 0, 0, .004, { bord: .003 }); const cr = []; for (let i = 0; i <= 16; i++) { const t = .9 + 4.5 * i / 16; cr.push([Math.cos(t) * .022, Math.sin(t) * .022]); } for (let i = 16; i >= 0; i--) { const t = 1.25 + 3.8 * i / 16; cr.push([.009 + Math.cos(t) * .018, Math.sin(t) * .018]); } k.plaque('acierFin', '#33210c', cr, .003, -.02, 0, .0125); for (const [x, y] of [[.03, .008], [.05, -.01], [.014, -.014]]) k.boule('acierFin', '#33210c', .0045, x, y, .012, { n: 8, sz: .4 }); for (const s of [1, -1]) k.boule('bronze', '#8a6224', .0055, s * .073, 0, .012, { n: 8 }); k.tire(); }
  // anneau, mousqueton orange, bout de sangle
  const Y = SOM + .055; k.cyl('argent', o.acier, .03, .045, .03, 24, 0, Y - .004, 0); k.tore('argent', o.acier, .048, .013, 0, Y + .066, 0, { n: 28 });
  if (o.mousqueton) { const q = .74, y0 = Y + .098, pts = [[0, 0], [.055, .03], [.078, .1], [.07, .19], [.02, .245], [-.045, .235], [-.078, .18], [-.07, .08], [-.045, .02]].map(([x, y]) => [x * .8 * q, y0 + y * .82 * q, 0]);
    k.pousse(0, 0, 0, .5); k.tube('cosmoCoque', o.orange, pts, .0135, 80, 10, true); k.cyl('argent', o.acier, .0148, .0148, .056, 16, -.0605 * q, y0 + .05, 0, { rz: -.05 }); for (const y of [.05, .104]) k.tore('argent', o.acier, .0148, .0045, -.0605 * q, y0 + y, 0, { rx: PI2, n: 16 }); k.tire(); }
  g.add(habillerCosmo(monter(k))); return g;
}
