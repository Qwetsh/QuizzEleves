/* LA VÉGÉTATION DU MONDE, les réverbères de la route, les promeneurs. Des arbres de tous les climats, groupés par essence, surtout derrière la route et sur les bords : ils ne cachent aucun pion. */
import { semer, modele, hasard } from '../../socle/index.js';
import { allege, PI, sin, cos } from './base.js';
import { reverbere } from './base.js';
import { touffe } from './facades.js';
import { quidam, valise, telephone, carteEnMain } from './gens.js';
import { nain } from './gags.js';
import { respire } from '../../socle/respire.js';
const L = { // essence, variante : [x, z, taille]…
  'cerisier|0': [[-8.2, -5.0, .8], [-19.0, -4.4, .85], [19.4, 1.0, .75], [18.9, -3.4, .8], [-6.9, -10.2, .85]], 'palmier|0': [[-19.4, 1.0, .85], [9.0, -10.4, .95], [19.4, 6.0, .8], [-8.6, -9.4, 1.0], [18.6, 8.2, .75], [-20.0, .2, .7]],
  'sapin|0': [[-18.7, 7.8, .62], [-18.4, 3.4, .6], [-19.6, 5.6, .72], [-18.9, 9.6, .5], [-17.6, 9.2, .62]], 'cypres|0': [[-9.0, -7.4, .8], [-9.9, -9.0, .7], [18.6, -5.6, .72], [17.8, -9.4, .8]], 'erable|0': [[-17.6, -8.6, .8], [-3.8, -11.2, .75]]
};
export function arbres(ile) { for (const [cle, P] of Object.entries(L)) { const [e, v] = cle.split('|'); semer(ile, modele(e, +v), P.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.1 + +v })), { enfonce: .06 }); for (const [x, z, s] of P) ile.reserver(x, z, .4 * s); } }
/* Massifs bas : boules de feuillage à facettes et fleurs, versées dans le grand lot */
export async function buissons(k, H) { await respire(); const r = hasard(14), C = ['#5d8a2e', '#7a9a38', '#4c7a30', '#8aa844'], F = ['#e8628a', '#ffffff', '#ffd24a', '#8f7fd8']; await respire(); [[-3.0, 11.0], [3.6, 9.2], [5.8, 9.2], [11.6, 10.8], [17.4, 7.4], [10.9, 2.6], [11.2, 7.6], [-14.2, 12.0], [-8.4, 12.8], [2.9, 4.4], [7.4, 8.6], [16.4, 9.6], [-1.4, 12.8], [9.6, 4.4], [-18.6, 10.6], [18.4, 3.4], [10.9, 11.9], [6.2, 12.2], [-18.9, -1.6]].forEach(([x, z], i) => { for (let j = 0; j < 4; j++) { const X = x + r(-.5, .5), Z = z + r(-.35, .35), s = r(.2, .38), y = H(X, Z); touffe(k, C[(i + j) % 4], s, X, y + s * .55, Z, j); if (j < 3) for (let q = 0; q < 4; q++) { const a = r(0, 6.28), e = r(.35, .9); k.fins.boule('lisse', F[i % 4], .035, X + cos(a) * s * e * .9, y + s * (.55 + Math.sqrt(1 - e * e) * .78), Z + sin(a) * s * e * .9, { n: 5 }); } } }); }
/* Réverbères de la route, toujours du côté du fond */
export function lampes(k, H, zR) { for (const x of [-19, -9.4, -3.6, 4.4, 10.4, 18.4]) { const z = zR(x) - 1.35; reverbere(k, x, H(x, z), z, 1.5, '#3f5f6a'); } }
/* Promeneurs des bords de route : jamais sur la route */
export async function flaneurs(k, H) { const q = (x, z, ry, o) => quidam(k, x, H(x, z), z, ry, o);
  await respire(); q(9.9, -2.4, .6, { p: 5, coif: 'boucles', cv: 'noir', c: '#ffc53a', manche: 'courte', bas: '#33415f', bandouliere: '#d8402f', d: 'leve', bouche: 'rit' }); await respire(); q(-7.6, -4.6, .3, { p: 7, coif: 'long', cv: 'noir', c: '#d8402f', jupe: '#ffc53a', ourlet: .13, drape: '#e8803a', d: 'montre', g: 'bas', hoche: -.4, bouche: 'oh' }); await respire(); q(-7.0, -4.35, -.5, { p: 7, coif: 'raie', cv: 'noir', enfant: true, c: '#5fc0e8', bas: '#6a4f9a', d: 'haut', g: 'haut', hoche: -.5, bouche: 'crie', jambes: 'saute' });
  await respire(); q(11.0, 9.0, -.9, { p: 6, coif: 'chauve', cv: 'gris', barbe: 'longue', c: '#7a9a5a', veste: '#5a6a4a', bas: '#4a4a5a', d: 'nuque', g: 'carte', porte: carteEnMain }); await respire(); q(17.6, .8, -1.2, { p: 3, coif: 'queue', cv: 'noir', c: '#e85a8a', bas: '#2f4f7a', sac: '#2f8f8f', jambes: 'marche', g: 'photo', porte: telephone }); nain(k, 9.75, H(9.75, 12.0), 12.0, -.3, .95); }
