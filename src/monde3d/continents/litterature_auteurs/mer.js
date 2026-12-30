/* LA MER DU GRAND LIVRE EN RELIEF : sur la page de gauche, la baleine blanche bondit, hérissée de harpons, devant la baleinière du capitaine à la jambe d'ivoire ;
   sur la page de droite, le sous-marin à éperon se débat dans les bras d'une pieuvre géante. Tout est mobile : la houle, la baleine, le sous-marin, les tentacules.
   Repère : celui du livre (x le long des pages, z vers le lecteur), origine un peu au-dessus du papier. */
import { THREE, PI, TAU, sin, cos, min, mobile, tuyau, perche, eclat, MAT } from './outils.js';
import { papier, vague } from './lieux.js';
const BLANC = '#fbf7ee', FER = '#56607a', LAITON = '#f0bf3e', POULPE = '#d8443c', POULPE2 = '#f2a08a';
const un = (f, o = {}) => mobile(f, { ombre: true, graine: 5, ...o });
/* Le cachalot blanc, de profil, tête à gauche */
const CACHALOT = [[-1.06, .04], [-1.09, .3], [-1.01, .5], [-.8, .6], [-.3, .64], [.1, .57], [.3, .52], [.38, .59], [.47, .47], [.75, .31], [.93, .31], [1.06, .52], [1.24, .62], [1.14, .4], [1.26, .2], [1.03, .21], [.9, .14], [.6, .02], [.2, -.12], [-.3, -.17], [-.6, -.15], [-.96, -.11], [-.64, -.01]];
const JET = [[-.03, 0], [-.05, .22], [-.2, .4], [-.27, .34], [-.24, .52], [-.1, .44], [-.06, .62], [.03, .48], [.12, .6], [.14, .42], [.27, .5], [.25, .32], [.16, .38], [.05, .22], [.03, 0]];
export function mer() {
  const G = new THREE.Group(); G.userData.vif = true;
  const V = [[-.55, .62, '#2f7fb0', 4.7, .1], [.3, .5, '#46a3c9', 4.9, .4], [.85, .38, '#7fcbdc', 4.7, .75]].map(([z, h, c, l, ph]) => { const g = un(k => { k.varie = .02; papier(k, c, vague(l, h, 10, ph), 0, 0, 0); }); g.position.set(0, .2, z); G.add(g); return g; });
  /* la baleine blanche */
  const baleine = un(k => { papier(k, BLANC, CACHALOT, 0, 0, 0, .05); k.boule('lisse', '#1c1820', .035, -.74, .2, .06, { n: 6 }); for (const [a, b] of [[[-.95, .36], [-.7, .42]], [[-.5, .3], [-.2, .36]], [[.0, .2], [.3, .24]]]) perche(k, '#c9c2b6', [a[0], a[1], .055], [b[0], b[1], .055], .008, .008, 'lisse', 4); k.plaque('lisse', '#e3dccd', [[-1.0, .0], [-.66, .0], [-.95, -.07]], .012, 0, 0, .06);
    /* harpons plantés dans le dos, leurs lignes qui pendent */
    for (const [x, y, a] of [[-.15, .6, .5], [.12, .55, -.25], [-.45, .6, .15]]) { const B = [x + sin(a) * .62, y + cos(a) * .62, 0]; perche(k, '#6a4430', [x, y - .04, 0], B, .016, .014, 'bois', 5); perche(k, '#3a3a44', B, [B[0] + sin(a) * .1, B[1] + cos(a) * .1, 0], .012, .012, 'metal', 5); k.add('lisse', tuyau([B, [x + .2, y + .2, .08], [x + .3, y - .25, .09]], .007, { n: 6, rad: 4 }), '#e8d5a8'); }
  }), jet = un(k => papier(k, '#dff3fa', JET, 0, 0, 0, .03));
  baleine.add(jet); jet.position.set(-.86, .6, -.01); baleine.scale.setScalar(1.14); G.add(baleine);
  /* la baleinière : le capitaine en noir, debout à la proue, sa jambe d'ivoire et son harpon levé */
  const barque = un(k => { papier(k, '#8a4a2c', [[-.6, .2], [-.52, .02], [.5, .02], [.66, .24], [.5, .16], [-.46, .16]], 0, 0, 0, .05); k.boite('lisse', '#f1e2c2', 1.0, .03, .02, .02, .13, .075);
    for (const x of [-.25, .02]) { k.boule('lisse', '#e3a77c', .055, x, .32, .03, { n: 7 }); k.boite('lisse', x < -.1 ? '#b0563c' : '#3f6fb0', .1, .14, .05, x, .16, .03); perche(k, '#d9b77a', [x + .04, .22, .09], [x + .3, -.02, .12], .012, .02, 'bois', 4); }
    k.pousse(.36, .2, .03, 0, 1.25); perche(k, '#1c1a24', [-.035, 0, 0], [-.035, .17, 0], .024, .028, 'lisse', 5); perche(k, '#fffdf4', [.04, 0, 0], [.04, .18, 0], .013, .02, 'lisse', 5); k.plaque('lisse', '#1c1a24', [[-.1, .14], [-.075, .48], [.075, .48], [.1, .14]], .07, 0, 0, -.035); k.boule('lisse', '#e3a77c', .058, 0, .55, 0, { n: 7 }); k.boule('lisse', '#f3f0ee', .045, .01, .5, .03, { n: 6, sy: 1.2 }); k.cyl('lisse', '#1c1a24', .1, .1, .014, 10, 0, .59, 0); k.cyl('lisse', '#1c1a24', .055, .06, .13, 9, 0, .6, 0);
    perche(k, '#1c1a24', [.07, .44, 0], [.17, .6, .02], .025, .02, 'lisse', 5); perche(k, '#6a4430', [.34, .5, .03], [-.2, .76, .03], .012, .012, 'bois', 4); perche(k, '#cfd6e2', [-.2, .76, .03], [-.3, .81, .03], .022, .002, 'metal', 4); k.tire(); }, { fondre: MAT });
  G.add(barque);
  /* le sous-marin : fuseau de fer riveté, éperon, hublot qui luit, kiosque, hélice */
  const sub = un(k => { const fus = u => .03 + .27 * sin(PI * min(1, .04 + u * .96)) ** .62; k.add('metal', tuyau([[-1, 0, 0], [0, 0, 0], [1, 0, 0]], fus, { n: 18, rad: 12 }), FER);
    for (const x of [-.62, -.3, .02, .34, .64]) k.tore('metal', LAITON, fus((x + 1) / 2) + .004, .014, x, 0, 0, { ry: PI / 2, n: 14 }); for (const x of [-.46, -.14, .18, .5]) for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, r = fus((x + 1) / 2) + .003; k.boule('metal', '#8f99ab', .016, x, sin(a) * r, cos(a) * r, { n: 4 }); }
    k.cone('metal', '#dfe6f2', .07, .56, 7, 1.2, -.28, 0, { rz: -PI / 2 }); for (let i = 0; i < 6; i++) k.cone('metal', '#3f4860', .045, .13, 4, -.5 + i * .17, .26 + .02 * sin(i * 1.2), 0, { rz: -.4 });
    k.cyl('metal', FER, .13, .17, .16, 10, .42, .22, 0); k.dome('metal', FER, .13, .42, .38, 0, { n: 10, sy: .6 }); eclat(k, 2.2, () => { for (const a of [-.6, 0, .6]) k.boule('lumineux', '#ffe28a', .035, .42 + sin(a + PI / 2) * .14, .3, cos(a + PI / 2) * .14, { n: 6 }); for (const [x, r] of [[.02, .15], [-.4, .09]]) k.cyl('lumineux', '#ffe28a', r, r, .03, 14, x, .01, fus((x + 1) / 2) - .012, { rx: PI / 2 }); });
    for (const [x, r] of [[.02, .15], [-.4, .09]]) { k.tore('metal', LAITON, r + .01, .022, x, .01, fus((x + 1) / 2) + .008, { n: 14 }); k.boite('metal', LAITON, r * 2, .016, .012, x, .002, fus((x + 1) / 2) + .01); k.boite('metal', LAITON, .016, r * 2, .012, x, .01 - r, fus((x + 1) / 2) + .01); }
    for (const a of [0, PI / 2, PI, -PI / 2]) k.penche(-.82, 0, 0, a, 0, 0, () => k.plaque('metal', '#3f4860', [[-.18, .06], [.14, .08], [.02, .3], [-.16, .26]], .02, 0, 0, -.01)); for (let i = 0; i < 3; i++) k.penche(-1.02, 0, 0, i * TAU / 3, 0, 0, () => k.boule('metal', LAITON, 1, 0, .1, 0, { n: 6, sx: .012, sy: .1, sz: .045 }));
    /* la pieuvre : sa tête ronde derrière la coque, six bras qui l'enserrent */
    k.boule('lisse', POULPE, 1, .12, .5, -.34, { n: 14, sx: .4, sy: .5, sz: .38 }); for (let i = 0; i < 7; i++) k.boule('lisse', '#b82f30', .05, .12 + sin(i * 2.3) * .26, .7 + cos(i * 1.7) * .16, -.32 + .3 * cos(i * .9) * .5, { n: 5, sy: .5 });
    for (const v of [-1, 1]) { k.boule('lisse', '#ffe36a', .1, .12 + v * .17, .46, -.02, { n: 8 }); k.boule('lisse', '#1c1418', .05, .12 + v * .17, .45, .07, { n: 6, sx: .5 }); k.boite('lisse', '#a82a2c', .2, .035, .05, .12 + v * .17, .56, .03, 0, 0, -v * .35); }
    for (const [x, d, f] of [[-.62, .1, 1], [-.2, -.08, 1.1], [.3, .06, 1], [.72, -.1, .9]]) { const r = fus((x + 1) / 2) + .05; k.add('lisse', tuyau([[.12 + (x - .12) * .25, .25, -.4], [x - d, r * .8, -r * .75], [x, r * 1.06, 0], [x + d, r * .35, r * 1.02], [x + d * 2, -r * .85, r * .7], [x + d, -r * 1.1, 0]], [.085 * f, .03], { n: 16, rad: 7 }), POULPE); for (let j = 0; j < 4; j++) { const a = .3 + j * .42; k.boule('lisse', POULPE2, .026 - j * .003, x + d * (.4 + j * .35), cos(a) * r * 1.02 + .0, sin(a) * r * 1.02 + .045, { n: 5 }); } }
  }, { fondre: MAT });
  /* deux bras libres qui fouettent l'air */
  const bras = [[-.78, .2, -.3, .5], [.95, .3, -.28, -.45]].map(([x, y, z, a]) => { const b = un(k => { k.add('lisse', tuyau([[0, -.3, 0], [.02, .25, .02], [-.1, .7, .06], [.08, 1.05, .1], [.3, 1.12, .12], [.36, .95, .12]], [.095, .022], { n: 16, rad: 7 }), POULPE); for (let j = 0; j < 6; j++) k.boule('lisse', POULPE2, .028 - j * .003, .06 - .1 * sin(j * .55), .1 + j * .16, .08 + j * .012, { n: 5 }); }); b.position.set(x, y, z); b.rotation.z = a; b.userData.a = a; sub.add(b); return b; });
  G.add(sub);
  return { groupe: G, maj(t) {
    V.forEach((v, i) => { v.position.x = .09 * sin(t * .9 + i * 2.1); v.position.y = .2 + .03 * sin(t * 1.3 + i * 1.7); });
    const q = sin(t * .7); baleine.position.set(-1.15 + .05 * sin(t * .5), .82 + .12 * q, -.12); baleine.rotation.z = .3 + .09 * cos(t * .7); jet.scale.setScalar(.85 + .3 * (.5 + .5 * sin(t * 2.3))); jet.rotation.z = -.2;
    barque.position.set(-.62 + .06 * sin(t * .8 + 1), .5 + .04 * sin(t * 1.3 + .5), .58); barque.rotation.z = .07 * sin(t * 1.1 + .4);
    sub.position.set(1.12 + .05 * sin(t * .6), .92 + .05 * sin(t * 1.1), -.1); sub.rotation.z = .1 + .07 * sin(t * .8); sub.rotation.x = .05 * sin(t * .9 + 1); bras.forEach((b, i) => { b.rotation.z = b.userData.a + .32 * sin(t * 1.6 + i * 2); b.rotation.x = .25 * sin(t * 1.1 + i); });
  } };
}
