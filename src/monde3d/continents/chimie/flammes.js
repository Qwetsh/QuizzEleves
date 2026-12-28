/* TESTS DE FLAMME : quatre becs, quatre sels, quatre couleurs. Lithium rouge, sodium jaune, cuivre vert, potassium violet pâle. L'écran d'ardoise sombre les fait ressortir. */
import { C, Kit, perso, barre } from './communs.js';
import { bec, flamme } from './verrerie.js';
import { trace } from './lettres.js';
import { L } from './plan.js';
const SELS = [['Li', '#ff1f3c', '#ff9aa0', '#f4f0f0'], ['Na', '#ffb400', '#fff0a8', '#ffffff'], ['Cu', '#16d86c', '#b8ffd0', '#3f9fd8'], ['K', '#a874f0', '#ead8ff', '#f6f2ff']];
export function testsDeFlamme(k, G, sol) {
  const [X, Z] = L.flammes, y = sol(X, Z) - .02, bouge = []; k.pousse(X, y, Z);
  k.boite('pierre', C.pierreF, 3.7, .62, .8, 0, -.14, 0); k.boite('lisse', C.ardoiseF, 3.9, .08, .98, 0, .48, 0); k.boite('ardoise', '#2a3350', 3.7, 1.0, .1, 0, .5, -.42); k.boite('platre', C.creme2, 3.9, .1, .22, 0, 1.48, -.42); for (const s of [-1, 1]) { k.boite('platre', C.creme, .24, 1.75, .3, s * 1.95, -.12, -.42); k.boule('metal', C.cuivre, .14, s * 1.95, 1.75, -.42, { n: 12 }); }
  SELS.forEach(([s, c, coeur, sel], i) => { const x = -1.35 + i * .9, yf = bec(k, x, .56, 0, .52); bouge.push(flamme(Kit, G, X + x, y + yf, Z, { c, coeur, h: .82, r: .17, ph: i * 1.7 })); k.tour('lisse', C.blanc, [[.08, .56], [.14, .6], [.15, .63]], 14, x + .26, 0, .28); k.cone('neige', sel, .12, .08, 10, x + .26, .6, .28); k.boite('metal', C.cuivre, .46, .32, .03, x, .1, .41); k.boite('lisse', C.blanc, .4, .26, .03, x, .13, .42); trace(k, 'lisse', C.encre, s, .17, { x, y: .175, z: .445, e: .17 }); barre(k, 'metal', C.acier, [x + .3, .66, .2], [x + .06, 1.0, .02], .014, 4); });
  k.tire(); perso(k, X - 2.15, y, Z + .75, 2.3, { bras: [.3, 1.6], peau: '#e0a57c', cheveux: '#4a2f22' }); perso(k, X + 2.2, y, Z + .55, -2.2, { bras: [.9, .9], peau: '#8a5a3c', cheveux: '#1f1a22', long: true, tient: q => q.boite('lisse', C.blanc, .2, .26, .02, -.12, -.02, .03, 0, -.6) });
  return t => { for (const f of bouge) f(t); };
}

