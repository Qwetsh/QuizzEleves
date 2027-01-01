/* LES CASCADEURS : du haut d'une tour d'échafaudage de cinq étages, un cascadeur se jette en arrière et tombe à plat dos sur un énorme matelas d'air jaune, qui s'écrase sous lui ; il lève le pouce et remonte.
   Le régleur hurle dans son porte-voix, la caméra filme d'en bas. Plus loin, l'homme-torche court en rond, le dos en flammes, poursuivi par un pompier et son extincteur. Repères : le pied de la tour ; le centre de la piste de l'homme-torche. */
import { PI, TAU, sin, cos, abs, bx, barre, perle, lum, equipier, acteur, echelle, caisse, phase, lisse, LEVE, camera, trepied, NOIRM, GRISM, ACIERC, ROUGEV, JAUNEV, BLEUV, ORANGEV } from './communs.js';
const HT = 5.0, BARRE = '#d8dbe6', CROIX = '#ffb52a';
export function cascade(k, T) {
  const n = T.ici(k);
  /* la tour : quatre poteaux, ceintures, croix de Saint-André, plateforme, garde-corps, échelle et manche à air */
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { barre(k, 'metal', BARRE, [a * .75, 0, b * .75], [a * .75, HT + 1.0, b * .75], .07, 8); bx(k, 'metal', GRISM, .2, .04, .2, a * .75, 0, b * .75); }
  for (let e = 1; e <= HT; e++) { for (const v of [-1, 1]) { barre(k, 'metal', BARRE, [-.75, e, v * .75], [.75, e, v * .75], .05, 6); barre(k, 'metal', BARRE, [v * .75, e, -.75], [v * .75, e, .75], .05, 6); } for (const v of [-1, 1]) { barre(k, 'metal', CROIX, [v * .75, e - 1 + .05, -.75], [v * .75, e - .05, .75], .04, 5); barre(k, 'metal', CROIX, [-.75, e - 1 + .05, -.75], [.75, e - .05, -.75], .04, 5); } }
  k.boite('planches', '#c9965c', 1.7, .08, 1.7, 0, HT - .04, 0); bx(k, 'planches', '#c9965c', .5, .06, .55, 0, HT - .03, 1.05); for (const v of [-1, 1]) barre(k, 'metal', ROUGEV, [-.75, HT + .95, v * .75], [.75, HT + .95, v * .75], .05, 6); for (const v of [-1, 1]) barre(k, 'metal', ROUGEV, [v * .75, HT + .95, -.75], [v * .75, HT + .95, .75], .05, 6);
  echelle(k, [.3, 0, -.85], [.3, HT, -.85], .34, '#c9965c'); barre(k, 'metal', GRISM, [-.75, HT + 1.0, -.75], [-.75, HT + 1.7, -.75], .035, 5); const ma = T.piece(n, q => { for (let i = 0; i < 4; i++) q.cyl('tissu', i % 2 ? '#ffffff' : ORANGEV, .09 - i * .012, .1 - i * .012, .14, 10, 0, i * .14, 0, { rz: 0 }); }, { x: -.75, y: HT + 1.62, z: -.75, rz: -PI / 2 + .25 }); T.anime(t => { ma.rotation.y = .5 + .3 * sin(t * .7); ma.rotation.z = -PI / 2 + .2 + .1 * sin(t * 2.3); });
  /* le matelas d'air : base bleue, coussin jaune boudiné, évents, poignées ; il s'écrase à l'impact */
  const M = T.piece(n, q => { q.boite('tissu', BLEUV, 2.7, .62, 2.3, 0, 0, 0); q.boite('tissu', JAUNEV, 2.6, .28, 2.2, 0, .6, 0); q.tube('tissu', JAUNEV, [[-1.22, 0, -1.02], [1.22, 0, -1.02], [1.22, 0, 1.02], [-1.22, 0, 1.02]].map(([x, y, z]) => [x, .78, z]), .14, 40, 8, true); for (const v of [-1, 1]) for (let i = 0; i < 3; i++) { q.cyl('lisse', NOIRM, .08, .08, .02, 10, -.7 + i * .7, .32 - .01, v * 1.15, { rx: PI / 2 }); bx(q, 'tissu', ROUGEV, .5, .06, .02, -.7 + i * .7, .1, v * 1.16); } }, { z: 2.05 });
  k.dans(1.75, 0, 3.0, -.6, 1, () => { k.boite('lisse', ROUGEV, .5, .45, .45); k.cyl('lisse', GRISM, .2, .2, .08, 14, 0, .2, .25, { rx: PI / 2 }); k.tube('tissu', '#3a3a48', [[0, .22, -.25], [-.1, .1, -.6], [-.25, .25, -.9]], .07, 10, 6); });
  /* le cascadeur : attente au bord, chute à la renverse, impact, pouce levé, puis il disparaît et revient en haut */
  const c = acteur(T, n, { y: HT, z: .95 }, { haut: '#2f6fd0', bas: '#1c2a4a', p: 3, ch: 3, pieds: '#d8dbe6' }, 'gd');
  T.anime(t => {
    const u = phase(t, 7), s = Math.min(1, Math.max(0, (u - .22) / .14)), sq = u > .36 && u < .44 ? sin(PI * (u - .36) / .08) : 0, vis = u < .62 ? 1 : u < .68 ? 1 - (u - .62) / .06 : u < .8 ? 0 : Math.min(1, (u - .8) / .06);
    M.scale.y = 1 - .3 * sq; const sur = u >= .36 && u < .68;
    if (u < .22 || u >= .8) { c.corps.position.set(0, HT, .95); c.corps.rotation.set(.04 * sin(t * 3), 0, 0); c.g.rotation.set(LEVE + .3 * sin(t * 4), 0, -.3); c.d.rotation.set(LEVE + .3 * sin(t * 4 + 1), 0, .3); }
    else if (!sur) { c.corps.position.set(0, HT - (HT - 1.05) * s * s, .95 + 1.65 * s); c.corps.rotation.set(-PI / 2 * s, 0, .2 * sin(s * 5)); c.g.rotation.set(LEVE + 1.5 * sin(t * 14), 0, -.6); c.d.rotation.set(LEVE + 1.5 * sin(t * 14 + 2), 0, .6); }
    else { const b = .3 * sin(Math.min(1, (u - .36) / .1) * PI) * (1 - sq); c.corps.position.set(0, 1.05 - .26 * sq + b, 2.6); c.corps.rotation.set(-PI / 2, 0, 0); c.g.rotation.set(-.3, 0, -.9); const pouce = lisse(.48, .52, u); c.d.rotation.set(-.3 - 2.6 * pouce, 0, .9 * (1 - pouce)); }
    c.corps.scale.setScalar(Math.max(.001, vis));
  });
  /* au sol : le régleur au porte-voix, la caméra braquée vers le haut, la pile de cartons de secours */
  equipier(k, 2.0, 0, 1.7, -PI / 2 - .5, { haut: '#e8582a', bas: NOIRM, p: 5, ch: 3, coiffe: 'casquette', cc: NOIRM, d: 'bouche', tient: 'porte-voix', g: 'hanche' });
  k.dans(-1.75, 0, 3.4, PI + .25, 1, () => { trepied(k, .7); k.dans(0, .7, 0, 0, 1, () => { k.pousse(0, 0, 0, 0, 1, -.55); camera(k); k.tire(); }); }); equipier(k, -1.85, 0, 4.05, PI + .2, { haut: '#3a3a48', bas: '#6a5a48', p: 0, ch: 1, coiffe: 'casquette', cc: ROUGEV, g: 'devant', d: 'devant' });
  for (const [x, y, z, ry] of [[-2.1, 0, .9, .1], [-2.6, 0, 1.3, .5], [-2.2, .45, 1.15, .3], [-2.7, 0, .5, -.2]]) caisse(k, x, y, z, .55, .45, .5, ry, '#c9965c');
}
/* L'HOMME-TORCHE : combinaison argentée, cagoule à visière, le dos en flammes ; il court en rond, bras en l'air, un pompier derrière lui l'arrose d'extincteur ; un collègue attend avec la couverture */
export function torche(k, T) {
  const n = T.ici(k), suit = { haut: '#c9ccd8', bas: '#c9ccd8', pieds: '#6a6e80', p: 0, coupe: 'aucun', plus: (q, a) => { q.boule('metal', '#c9ccd8', .14, 0, a.T + .01, 0, { n: 12, sy: 1.08 }); bx(q, 'lisse', '#2a2a34', .18, .08, .03, 0, a.T - .02, .125); } };
  k.cyl('lisse', '#4a4a58', 1.5, 1.55, .03, 32, 0, 0, 0); k.tore('lisse', ROUGEV, 1.5, .03, 0, .03, 0, { rx: PI / 2, n: 40 });
  const h = acteur(T, n, {}, suit, 'gd'), F = [[0, .9, -.12, .13, .55], [-.11, .72, -.1, .1, .42], [.11, .72, -.1, .1, .42], [0, .55, -.14, .12, .4], [0, 1.08, -.04, .09, .38]].map(([x, y, z, r, l], i) => [T.piece(h.corps, q => { q.cone('lumineux', i % 2 ? '#ff8a2a' : '#ffb52a', r, l, 7, 0, 0, 0); q.cone('lumineux', '#fff0a0', r * .5, l * .55, 6, 0, 0, .02); }, { x, y, z, rx: -.35, eclat: 2.2 }), l]);
  const p = acteur(T, n, {}, { haut: ROUGEV, bas: ROUGEV, pieds: NOIRM, p: 1, coupe: 'court', ch: 3, plus: (q, a) => { q.dome('lisse', JAUNEV, .15, 0, a.T + .02, -.01, { n: 12 }); q.cyl('lisse', JAUNEV, .2, .2, .015, 14, 0, a.T + .01, -.03, { sz: 1.15 }); bx(q, 'lisse', JAUNEV, .25, .05, .03, 0, .45, .11); }, main: (q, v) => { if (v > 0) { q.cyl('lisse', ROUGEV, .07, .07, .32, 10, .06, -.55, .1); barre(q, 'lisse', NOIRM, [.06, -.24, .1], [.05, -.36, .3], .03, 5); } } }, 'd'), jet = T.piece(p.corps, q => q.cyl('lumineux', '#f4f8ff', .24, .02, .9, 9, 0, 0, 0, { ouvert: true }), { x: .2, y: .55, z: .55, rx: PI / 2 - .1, eclat: 1.2 });
  T.anime(t => {
    const a = t * 1.25, ac = a - .9, R = [1.05, .8];
    h.corps.position.set(cos(a) * R[0], .06 * abs(sin(t * 9)), sin(a) * R[1]); h.corps.rotation.set(.18, Math.atan2(-sin(a) * R[0], cos(a) * R[1]), .06 * sin(t * 9)); h.g.rotation.set(LEVE + .35 * sin(t * 11), 0, -.45); h.d.rotation.set(LEVE + .35 * sin(t * 10 + 2), 0, .45);
    F.forEach(([o, l], i) => { const s = .75 + .3 * sin(t * (17 + i * 3) + i) + .15 * sin(t * 31 + i * 2); o.scale.set(1, s, 1); o.rotation.z = .15 * sin(t * 13 + i); });
    p.corps.position.set(cos(ac) * R[0], .05 * abs(sin(t * 9 + 1)), sin(ac) * R[1]); p.corps.rotation.set(.12, Math.atan2(-sin(ac) * R[0], cos(ac) * R[1]) - .35, 0); p.d.rotation.set(-1.25, 0, .1); jet.scale.setScalar(.7 + .3 * abs(sin(t * 19)));
  });
  equipier(k, 1.9, 0, .5, -PI / 2, { haut: '#3a3a48', bas: '#3a3a48', p: 2, ch: 0, coiffe: 'casquette', cc: ORANGEV, g: 'devant', d: 'devant', plus: (q, a) => bx(q, 'tissu', '#8f8a99', .5, .5, .04, 0, .3, .26) });
  k.dans(-1.9, 0, -.4, 0, 1, () => { k.cyl('metal', '#3a6a9a', .26, .26, .7, 14); k.cyl('lisse', '#5ab8f0', .24, .24, .02, 14, 0, .66, 0); for (let i = 0; i < 2; i++) { k.cyl('lisse', ROUGEV, .08, .08, .45, 10, .45 + i * .2, 0, .1); perle(k, 'lisse', NOIRM, .04, .45 + i * .2, .5, .1); } });
}
