/* LE CLUB DE JAZZ DE « WHIPLASH », ET LE PERRON DE « INSIDE LLEWYN DAVIS » : sur l'estrade, le jeune batteur tape comme un forcené pendant que son chef, crâne rasé et tee-shirt noir,
   lève le poing pour couper le tempo… et lui lance une cymbale, que le garçon esquive en rentrant la tête. À côté, devant un perron de brique de Greenwich Village, le chanteur barbu et son étui de guitare
   regarde filer le chat roux qui lui échappe sans cesse. Repère : le milieu de l'estrade, la salle vers +z. */
import { PI, TAU, sin, cos, bx, barre, perle, lum, equipier, acteur, barbe, hor, BRIQUE, BRIQUE2, NOIRS, OR2 } from './communs.js';
const CUIVRE = '#e8b84a', PEAU = '#f2ece0', LAQ = '#b8202c';
const futs = k => {
  k.cyl('bois', '#4a2e24', 1.15, 1.15, .18, 22, 0, 0, -.2);
  hor(k, 'laque', LAQ, .22, .2, 0, .41, .15, 16); k.cyl('lisse', PEAU, .2, .2, .01, 16, 0, .41 - .005, .25, { rx: PI / 2 }); k.tore('metal', '#e8ecf4', .21, .012, 0, .41, .26, { n: 18 });
  for (const v of [-1, 1]) { k.cyl('laque', LAQ, .09, .09, .1, 12, v * .11, .63, .1, { rx: .35 }); k.cyl('lisse', PEAU, .085, .085, .005, 12, v * .11, .68, .12, { rx: .35 }); }
  k.cyl('laque', LAQ, .13, .13, .24, 14, -.38, .26, .05); k.cyl('lisse', PEAU, .125, .125, .005, 14, -.38, .5, .05); for (let i = 0; i < 3; i++) barre(k, 'metal', '#c8ccd8', [-.38 + .12 * cos(i * 2.1), .18, .05 + .12 * sin(i * 2.1)], [-.38, .3, .05], .015);
  k.cyl('metal', '#e8ecf4', .1, .1, .07, 12, .28, .5, .02); k.cyl('lisse', PEAU, .095, .095, .005, 12, .28, .57, .02); barre(k, 'metal', '#c8ccd8', [.28, .18, .02], [.28, .5, .02], .015);
  for (const [x, y, z, r, a] of [[.5, .72, -.05, .12, 0], [-.42, .95, -.2, .17, .25], [.36, 1.0, -.32, .19, -.2]]) { barre(k, 'metal', '#c8ccd8', [x, .18, z], [x, y, z], .016); k.cyl('metal', CUIVRE, r, r * .9, .012, 18, x, y, z, { rz: a }); if (r < .13) k.cyl('metal', CUIVRE, r, r * .9, .012, 18, x, y - .04, z); }
  k.cyl('lisse', NOIRS, .12, .12, .04, 12, 0, .44, -.42); barre(k, 'metal', '#c8ccd8', [0, .18, -.42], [0, .44, -.42], .03);
};
export function batterie(k, T) {
  const n = T.ici(k);
  k.dans(-.55, 0, -.1, 0, 1, () => { futs(k); for (const [x, z] of [[.75, -.7], [1.1, -.55]]) { barre(k, 'metal', NOIRS, [x, .18, z], [x, .75, z], .02); bx(k, 'lisse', NOIRS, .24, .16, .02, x, .72, z + .02, 0, -.5); } });
  /* le batteur, baguettes en main ; le chef, le poing levé, et la cymbale qui vole */
  const b = acteur(T, n, { x: -.55, y: .18, z: -.55, s: .8 }, { assis: true, haut: '#f4f2ec', bas: '#2a2a34', p: 0, ch: 1, coupe: 'court', main: (q, v) => barre(q, 'bois', '#e8d0a0', [v * .05, -.37, .06], [v * .05, -.4, .34], .018) }, 'gd');
  const f = acteur(T, n, { x: .9, y: 0, z: .5, ry: -1.85, s: .86 }, { haut: NOIRS, bas: NOIRS, p: 1, ch: 0, coupe: 'aucun', pieds: '#111', g: 'hanche', main: (q, v) => perle(q, 'lisse', '#e0b090', .055, v * .05, -.38, .06) }, 'd');
  const cy = T.piece(n, q => { q.cyl('metal', CUIVRE, .17, .15, .012, 18, 0, 0, 0); q.cyl('metal', CUIVRE, .04, .04, .03, 8, 0, 0, 0); });
  /* le perron de brique, la porte verte, le chanteur et son étui, le chat roux */
  k.dans(2.0, 0, -.7, -.25, 1, () => { k.boite('brique', BRIQUE, 1.4, 1.5, .25, 0, 0, 0); bx(k, 'lisse', '#2f5a3a', .4, .78, .03, 0, .3, .13); bx(k, 'lisse', '#e8dcc8', .5, .06, .05, 0, 1.1, .14); perle(k, 'metal', CUIVRE, .02, .13, .66, .15); lum(k, 1, q => { bx(q, 'lumineux', '#ffd890', .3, .25, .02, -.45, .8, .13); bx(q, 'lumineux', '#ffd890', .3, .25, .02, .45, .8, .13); });
    for (let i = 0; i < 3; i++) bx(k, 'platre', '#b8b0a4', .6, .1, .2, 0, i * .1, .45 - i * .14); for (const v of [-1, 1]) barre(k, 'metal', NOIRS, [v * .32, .05, .55], [v * .32, .55, .2], .02); bx(k, 'lisse', '#e8e4dc', 1.44, .05, .29, 0, 1.5, 0); });
  equipier(k, 1.65, 0, .25, .3, { haut: '#7a5a3a', veste: '#6a4a2e', bas: '#3a3a44', p: 0, ch: 1, coupe: 'court', d: [[.15, .42, .06], [.17, .3, .1]], plus: (q, a) => { barbe(q, a.T, '#3a2a20', .06); q.pousse(a.md[0] + .1, a.md[1] - .1, a.md[2] + .1, 0, .85); q.plaque('lisse', NOIRS, [[-.28, -.06], [-.12, -.1], [.04, -.07], [.28, -.06], [.32, 0], [.28, .06], [.04, .07], [-.12, .1], [-.28, .06]].map(([x, y]) => [x, y * 1.4]), .09, 0, 0, -.045); bx(q, 'metal', '#c8ccd8', .1, .03, .03, .02, .13, 0); q.tire(); } });
  const ch = T.piece(n, q => { q.boule('lisse', '#f08a2a', .09, 0, .1, 0, { n: 10, sz: 1.6 }); q.boule('lisse', '#f08a2a', .065, 0, .17, .13, { n: 10 }); for (const v of [-1, 1]) { q.cone('lisse', '#f08a2a', .025, .05, 4, v * .035, .23, .13); perle(q, 'lisse', '#2a3a1a', .012, v * .025, .18, .19); } q.tube('lisse', '#d87020', [[0, .12, -.12], [0, .2, -.2], [0, .3, -.2]], .018, 6, 4); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) barre(q, 'lisse', '#f4f0e8', [a * .04, .07, b * .07], [a * .04, 0, b * .07], .025); }, { x: 1.6, z: .7 });
  T.anime(t => {
    const u = t / 4.5 % 1, vol = Math.min(1, Math.max(0, (u - .1) / .25)), esq = Math.max(0, sin(PI * Math.min(1, Math.max(0, (u - .22) / .2))));
    b.g.rotation.x = -1.2 + .35 * sin(t * 15); b.d.rotation.x = -1.2 + .35 * sin(t * 15 + 2.2); b.corps.position.y = .18 - .14 * esq; b.corps.rotation.x = .35 * esq;
    f.d.rotation.set(u < .1 ? -2.9 : u < .2 ? -2.9 + 8 * (u - .1) * 2 : -1.2 + .2 * sin(t * 3), 0, .1);
    if (u > .1 && u < .4) { const x = .8 + (-.55 - .8) * vol, z = .45 + (-.95 - .45) * vol; cy.position.set(x, .95 + .5 * sin(PI * vol) - .4 * vol, z); cy.rotation.set(.3, t * 14, .2); } else { cy.position.set(-.6, .19, -1.15); cy.rotation.set(0, 0, 0); } cy.scale.setScalar(1);
    const a = t * .9; ch.position.set(1.95 + .75 * cos(a), .0 + .03 * Math.abs(sin(t * 12)), .55 + .4 * sin(a)); ch.rotation.y = -a;
  });
}
