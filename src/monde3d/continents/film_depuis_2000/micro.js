/* LONDRES ET « LE DISCOURS D'UN ROI » : un micro de radio d'autrefois, géant, suspendu par ses ressorts dans son anneau chromé ; devant lui le roi en uniforme de marine cherche ses mots
   pendant que son orthophoniste, derrière, lui bat la mesure des deux mains. Les ondes partent par à-coups, comme les phrases ; la lampe rouge de l'antenne s'allume ; à côté, la cabine téléphonique rouge.
   Repère : le pied du micro, l'orateur vers +z. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, acteur, NOIRS, OR2, MARINE } from './communs.js';
const CHROME = '#e4e6ee', ROUGE = '#d0202a';
export function micro(k, T) {
  const n = T.ici(k);
  /* l'estrade, le tapis, le pied et l'anneau à ressorts, la capsule à grille */
  k.cyl('bois', '#5a3a2a', .72, .76, .1, 20, 0, 0, .15); k.cyl('tissu', '#8a1f2a', .6, .6, .02, 20, 0, .1, .15);
  k.cyl('metal', CHROME, .22, .28, .06, 16, 0, .1, -.2); barre(k, 'metal', CHROME, [0, .15, -.2], [0, .95, -.2], .06); k.dans(0, 1.28, -.2, .7, .8, () => { k.tore('metal', CHROME, .42, .035, 0, 0, 0, { n: 32 }); for (let i = 0; i < 8; i++) { const a = i * TAU / 8; for (let j = 0; j < 5; j++) perle(k, 'metal', '#b8bcc8', .022, cos(a) * (.4 - j * .045), sin(a) * (.4 - j * .045), 0); }
    perle(k, 'metal', CHROME, .2, 0, 0, 0, { sy: 1.25, sz: .75 }); for (let i = 0; i < 6; i++) bx(k, 'lisse', '#3a3a44', .3 - Math.abs(i - 2.5) * .05, .018, .02, 0, -.14 + i * .055, .14); bx(k, 'metal', CHROME, .08, .1, .06, 0, -.42, 0); });
  /* le roi en uniforme de marine, de profil devant le micro ; l'orthophoniste qui bat la mesure */
  const r = acteur(T, n, { x: .42, y: .1, z: .22, ry: -PI / 2 - .75, s: .9 }, { haut: MARINE, veste: MARINE, bas: MARINE, p: 2, ch: 3, coupe: 'court', pieds: '#111', g: 'bas', plus: (q, a) => { for (let i = 0; i < 4; i++) perle(q, 'metal', OR2, .018, (i % 2 ? .05 : -.05), .45 + (i >> 1) * .12, .115); for (let i = 0; i < 3; i++) bx(q, 'lisse', ['#c8302c', '#3a6ad0', '#f2c43a'][i], .035, .05, .02, -.05 + i * .04, .62, .12); for (const v of [-1, 1]) bx(q, 'metal', OR2, .07, .02, .07, v * .13, .74, 0); } }, 'd');
  const l = acteur(T, n, { x: -.35, y: .1, z: .55, ry: 2.2, s: .86 }, { haut: '#6a6a5a', veste: '#5a5446', bas: '#5a5446', p: 2, ch: 4, coupe: 'court' }, 'gd');
  /* les ondes qui partent par à-coups */
  const O = [0, 1, 2].map(() => T.piece(n, q => q.tore('lisse', '#9ae8ff', 1, .03, 0, 0, 0, { n: 32, arc: PI * .7 }), { x: 0, y: 1.28, z: -.2, ry: .7 }));
  /* le mât de l'antenne et sa lampe rouge, la cabine téléphonique */
  barre(k, 'metal', '#3a3a44', [.7, 0, -.55], [.7, 1.2, -.55], .05); const la = T.piece(n, q => lum(q, 2.4, () => perle(q, 'lumineux', '#ff3020', .09, 0, 0, 0)), { x: .7, y: 1.27, z: -.55 });
  k.dans(-.9, 0, .6, .6, .9, () => { k.boite('laque', ROUGE, .5, 1.25, .5, 0, 0, 0); k.boule('laque', ROUGE, .27, 0, 1.25, 0, { n: 12, sy: .35 }); for (const v of [-1, 1]) { k.dans(0, 0, 0, v > 0 ? 0 : PI / 2, 1, () => { lum(k, .8, q => bx(q, 'lumineux', '#fff2c0', .32, .7, .02, 0, .35, .255)); for (let i = 0; i < 3; i++) bx(k, 'laque', ROUGE, .34, .025, .03, 0, .5 + i * .18, .26); bx(k, 'laque', ROUGE, .025, .7, .03, 0, .35, .26); }); } bx(k, 'lumineux', '#f4f0e6', .3, .07, .02, 0, 1.12, .26); });
  T.anime(t => {
    const bout = sin(t * 7) > .2 && sin(t * 1.3) > -.4; O.forEach((o, i) => { const u = (t * .7 + i / 3) % 1; o.scale.setScalar(bout ? .35 + 1.2 * u : .001); o.rotation.set(0, .7, PI * .15 + .3 * sin(t + i)); });
    la.scale.setScalar(bout ? 1 : .55); r.d.rotation.set(-.5 - .25 * (bout ? 0 : 1) + .1 * sin(t * 2), 0, .15);
    l.g.rotation.set(-1.6 + .5 * sin(t * PI * 1.8), 0, -.3); l.d.rotation.set(-1.6 - .5 * sin(t * PI * 1.8), 0, .3);
  });
}
