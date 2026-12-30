/* LA CATHÉDRALE DU ROMAN : deux tours carrées sans flèche, la grande rosace, la galerie des rois, les gargouilles. Dans la tour de gauche, le sonneur bossu
   s'envole avec sa cloche ; sur le parvis, la bohémienne danse au tambourin avec sa chèvre aux cornes dorées. Façade vers +z, pied à y = 0. */
import { PI, TAU, sin, cos, perche, barre, baie, vitre, archivolte, colonne, eclat, mobile, quidam, bete, MAT } from './outils.js';
const P1 = '#ead9b6', P2 = '#cdbb96', P3 = '#a9987c', ARD = '#5f7396', ARD2 = '#47587a', NUIT = '#1d2036', ZF = 1.22, TX = 1.02, BEF = 2.95;
export const CLOCHE = [-TX, BEF + 1.2, .68];
function cloche(k) { k.boite('bois', '#6a4430', .6, .1, .12, 0, -.08, 0); k.tour('metal', '#c9983a', [[.27, -.74], [.28, -.69], [.22, -.56], [.16, -.34], [.15, -.2], [.1, -.11], [0, -.09]], 12); k.cyl('lisse', '#3a2a1a', .24, .24, .02, 12, 0, -.7, 0); k.boule('metal', '#8a6a2a', .06, 0, -.78, 0, { n: 6 }); }
export function cathedrale(k) {
  /* nef, bas-côtés, transept, chevet */
  k.boite('pierre', P1, 1.5, 2.6, 2.5, 0, 0, -.75); k.prisme('ardoise', ARD, 1.72, 1.0, 2.6, 0, 2.6, -.75); k.boite('pierre', P1, 2.9, 1.45, 2.3, 0, 0, -.85); for (const v of [-1, 1]) k.boite('ardoise', ARD2, .8, .07, 2.3, v * 1.1, 1.5, -.85, 0, 0, -v * .32);
  k.boite('pierre', P1, 2.7, 2.35, .8, 0, 0, -.9); k.prisme('ardoise', ARD, .98, .85, 2.8, 0, 2.35, -.9, PI / 2); for (const v of [-1, 1]) { eclat(k, 1.4, () => k.cyl('lumineux', '#ff9fc4', .26, .26, .02, 14, v * 1.36, 1.69, -.9, { rz: PI / 2 })); k.tore('pierre', P2, .28, .045, v * 1.37, 1.7, -.9, { ry: PI / 2, n: 14 }); }
  k.cyl('pierre', P1, .75, .75, 2.6, 12, 0, 0, -2.0); k.cone('ardoise', ARD, .84, .95, 12, 0, 2.6, -2.0); for (let i = 0; i < 5; i++) { const a = PI / 2 + (i - 2) * .52; vitre(k, 'lisse', NUIT, .2, .7, 'ogive', cos(a) * .76, 1.2, -2.0 - sin(a) * .76, a + PI / 2); }
  for (const v of [-1, 1]) for (const z of [-1.85, -1.38, -.35]) { k.boite('pierre', P2, .14, 2.1, .2, v * 1.52, 0, z); k.cone('pierre', P2, .1, .34, 4, v * 1.52, 2.1, z, { ry: PI / 4 }); barre(k, 'pierre', P1, [v * 1.5, 2.0, z], [v * .76, 2.42, z], .08, .1); }
  /* la flèche de la croisée */
  k.cyl('ardoise', ARD2, .15, .2, .4, 8, 0, 3.4, -.9); k.cone('ardoise', ARD2, .15, 2.1, 8, 0, 3.8, -.9); k.boule('metal', '#f0bf3e', .05, 0, 5.92, -.9, { n: 6 }); for (let i = 0; i < 4; i++) k.cone('ardoise', ARD2, .05, .36, 4, sin(i * PI / 2 + PI / 4) * .17, 3.7, -.9 + cos(i * PI / 2 + PI / 4) * .17);
  /* les deux tours : souche pleine, beffroi ouvert, terrasse */
  for (const v of [-1, 1]) { const x = v * TX;
    k.boite('pierre', P1, 1.08, BEF, 1.08, x, 0, .68); for (const a of [-1, 1]) for (const b of [-1, 1]) k.boite('pierre', P2, .17, BEF + 1.3, .17, x + a * .5, 0, .68 + b * .5);
    for (let i = 0; i < 4; i++) { const a = i * PI / 2; baie(k, 'pierre', P1, 1.0, 1.35, .13, { lo: .62, hs: .68, type: 'ogive', dos: true, dessus: true }, x + sin(a) * .54, BEF, .68 + cos(a) * .54, a); archivolte(k, 'pierre', P2, .62, .68, 'ogive', .05, .03, x + sin(a) * .54, BEF, .68 + cos(a) * .54, a); if (i % 2 || v > 0) k.boite('pierre', P2, .05, 1.0, .05, x + sin(a) * .5, BEF, .68 + cos(a) * .5); }
    k.boite('pierre', P2, 1.24, .12, 1.24, x, BEF + 1.35, .68); for (let i = 0; i < 4; i++) { const a = i * PI / 2; k.boite('pierre', P1, 1.2, .2, .06, x + sin(a) * .58, BEF + 1.47, .68 + cos(a) * .58, a); k.cone('pierre', P2, .08, .36, 4, x + sin(a + PI / 4) * .82, BEF + 1.47, .68 + cos(a + PI / 4) * .82, { ry: PI / 4 }); }
    k.boite('lisse', '#2c2a3a', .96, .05, .96, x, BEF + .02, .68);
    /* fenêtres hautes de la souche, portail */
    for (const u of [-.21, .21]) { archivolte(k, 'pierre', P2, .22, .62, 'ogive', .04, .03, x + u, 1.7, ZF); eclat(k, 1.25, () => vitre(k, 'lumineux', u * v > 0 ? '#ffb96a' : '#8fb4ff', .22, .62, 'ogive', x + u, 1.7, ZF + .012)); }
  }
  k.boite('pierre', P1, 1.0, BEF, .62, 0, 0, .9); k.plaque('pierre', P1, [[-.75, 0], [.75, 0], [0, 1.0]], .1, 0, 2.6, .5);
  for (const [x, l, hs] of [[0, .56, .5], [-TX, .48, .42], [TX, .48, .42]]) { archivolte(k, 'pierre', P2, l, hs, 'ogive', .08, .07, x, 0, ZF); archivolte(k, 'pierre', P3, l + .16, hs, 'ogive', .05, .04, x, 0, ZF); vitre(k, 'lisse', '#e0b64e', l, hs, 'ogive', x, 0, ZF + .012); for (const u of [-1, 1]) { k.boite('planches', '#9a2f3c', l * .46, hs + .04, .03, x + u * l * .24, 0, ZF + .01); k.boule('metal', '#f0bf3e', .02, x + u * l * .05, hs * .55, ZF + .05, { n: 5 }); } }
  /* la galerie des rois, les bandeaux, la rosace */
  k.boite('pierre', P3, 3.1, .3, .06, 0, 1.2, ZF); for (let i = 0; i < 16; i++) { const x = -1.41 + i * .188; k.boite('pierre', P1, .09, .2, .05, x, 1.22, ZF + .04); k.boule('pierre', P1, .045, x, 1.45, ZF + .04, { n: 5 }); } for (const y of [1.14, 1.52, BEF - .06]) k.boite('pierre', P2, 3.2, .07, .14, 0, y, ZF - .03);
  k.tore('pierre', P2, .47, .07, 0, 2.2, ZF + .03, { n: 22 }); eclat(k, 1.5, () => { k.cyl('lumineux', '#ff86b8', .43, .43, .02, 22, 0, 2.19, ZF + .02, { rx: PI / 2 }); k.cyl('lumineux', '#7fc0ff', .2, .2, .02, 16, 0, 2.19, ZF + .035, { rx: PI / 2 }); k.cyl('lumineux', '#ffe08a', .07, .07, .02, 10, 0, 2.19, ZF + .05, { rx: PI / 2 }); }); for (let i = 0; i < 6; i++) k.boite('pierre', P2, .028, .86, .03, 0, 1.77, ZF + .05, 0, 0, i * PI / 6); k.tore('pierre', P2, .21, .022, 0, 2.2, ZF + .055, { n: 14 });
  /* la galerie à jour entre les tours, et les gargouilles qui tendent le cou */
  for (let i = 0; i < 8; i++) colonne(k, 'pierre', P1, -.42 + i * .12, BEF, 1.14, .42, .028, 6); k.boite('pierre', P2, 1.0, .06, .12, 0, BEF + .42, 1.14);
  for (const [x, dx] of [[-1.5, -.3], [-.52, .08], [.52, -.08], [1.5, .3]]) { perche(k, P3, [x, BEF - .02, ZF - .05], [x + dx, BEF + .08, ZF + .5], .06, .04, 'pierre', 5); k.boule('pierre', P3, .075, x + dx * 1.1, BEF + .1, ZF + .55, { n: 6, sz: 1.3 }); for (const u of [-1, 1]) k.cone('pierre', P3, .025, .09, 4, x + dx * 1.1 + u * .05, BEF + .15, ZF + .5); }
  /* la cloche de la tour de droite, immobile */
  k.dans(TX, BEF + 1.2, .68, 0, 1, () => cloche(k));
  /* le parvis : quelques marches */
  for (let i = 0; i < 3; i++) k.boite('pierre', i % 2 ? P2 : P1, 3.4 + i * .2, .1, .3, 0, -.12 - i * .1, ZF + .2 + i * .26);
}
/* La bohémienne : robe rouge, châle vert, sequins d'or, tambourin levé ; la petite chèvre blanche se dresse */
export function parvis(k) {
  quidam(k, .75, 0, 2.55, -.25, { s: 1.08, corps: 'f', p: 2, ch: 3, coif: 'long', humeur: 'ravi', haut: { t: 'robe', c: '#d8362c' }, cape: '#2f8a5a', ceinture: '#f0bf3e', pieds: '#c58a5c', jambes: 'danse', d: [.2, 1.02, .08], g: 'ecarte', roule: -.12, incline: .15,
    chapeau: q => q.tore('metal', '#f0bf3e', .9, .07, 0, .5, -.02, { rx: PI / 2, n: 14 }), tient: q => { q.cyl('lisse', '#f6e7c4', .1, .1, .03, 12, 0, .03, 0, { rx: PI / 2 - .3 }); for (let i = 0; i < 6; i++) q.boule('metal', '#f0bf3e', .016, cos(i * 1.05) * .1, .045 + sin(i * 1.05) * .1, 0, { n: 4 }); } });
  k.dans(-.2, 0, 2.75, .9, 1, () => bete(k, { c: '#fbf8f0', c2: '#e6dccb', L: .5, H: .3, r: .12, cou: [.08, .2], tete: .17, baisse: .2, oreille: .08, queue: 'courte', cornes: '#f0bf3e', barbiche: '#fbf8f0', criniere: false, pose: [[1, .1, .12], [1, 0, 0], [-1, 0, 0], [-1, -.06, 0]] }));
}
/* Le sonneur : accroché à sa cloche, il part avec elle par la baie de la tour */
export function sonneur() {
  const g = mobile(k => { cloche(k); k.dans(0, -.76, .2, 0, 1, () => quidam(k, 0, 0, 0, 0, { s: .8, corps: 'g', ch: 2, coif: 'fou', nez: 'rond', humeur: 'rire', haut: { t: 'tshirt', c: '#5f8f3a' }, manches: 'longue', bas: { t: 'short', c: '#7a5a3a' }, collants: '#8a6a4a', pieds: '#5a3c28', d: [.1, 1.02, -.12], g: [-.1, 1.02, -.12], roule: .14, incline: -.2, jambes: { b: .4, p: [[.1, .12, -.1], [-.1, .1, -.12]] }, dos: q => q.boule('tissu', '#5f8f3a', .1, .05, .09, -.02, { n: 8, sy: .85 }) })); }, { fondre: MAT });
  return { groupe: g, maj(t) { g.rotation.x = -.62 * sin(t * 1.7); } };
}
