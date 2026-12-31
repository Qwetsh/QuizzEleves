/* LA FLORE : de vrais arbres sur le pourtour (cerisiers roses, érables rouges, palmiers de studio), et entre les ateliers des arbres de décor en contreplaqué peint, tenus par un étai et lestés d'un sac de sable :
   même la nature est un accessoire. Des fleurs vives dans l'herbe. */
import { semer, modele, fleurs } from '../../socle/index.js';
import { PI, sin, cos, bx, barre, perle, disque, allege } from './communs.js';
const ARBRES = { cerisier: [[-15.0, -8.6, .7], [3.4, 12.6, .55], [14.0, 9.8, .6], [-8.8, 11.4, .6], [6.8, -11.4, .8]], erable: [[-8.0, -11.0, .8], [12.8, -10.6, .85], [-14.8, 9.6, .6], [-20.3, -1.0, .75], [-2.4, -11.6, .85]], palmier: [[18.6, -7.2, .8], [19.2, 5.8, .65], [9.0, 12.0, .55], [-20.0, 2.6, .7], [.8, -11.4, .75]] };
export function arbres(ile) { for (const [e, L] of Object.entries(ARBRES)) { const P = L.filter(([x, z]) => ile.dedans(x, z) > .03 && ile.route.dist(x, z) > 1.5); P.forEach(([x, z]) => ile.reserver(x, z, .5)); semer(ile, modele(e, 0), P.map(([x, z, s], i) => ({ x, z, s, ry: i * 2.3 + x })), { enfonce: .04 }); } }
/* Les arbres de décor : une silhouette ronde ou un sapin découpé, une face peinte, l'étai et le sac derrière */
const DECORS = [[-8.6, -4.0, .15, 0], [7.0, -3.8, -.2, 1], [-8.8, 3.6, .3, 1], [5.0, 6.0, -.25, 0], [14.0, 1.0, -.4, 0], [-3.2, -3.6, .1, 1]];
export function decors(k, ile) {
  for (const [x, z, ry, f] of DECORS) { if (ile.dedans(x, z) < .05) continue; ile.reserver(x, z, .7); k.dans(x, ile.hauteur(x, z) - .02, z, ry, 1, () => {
    if (f) { k.plaque('planches', '#3a9a4a', [[-.55, .35], [.55, .35], [.22, .8], [.42, .8], [.12, 1.25], [.3, 1.25], [0, 1.75], [-.3, 1.25], [-.12, 1.25], [-.42, .8], [-.22, .8]], .04, 0, 0, 0); bx(k, 'bois', '#8a5030', .14, .36, .04, 0, 0, 0); for (const [a, b, l] of [[0, .36, 1.1], [0, .81, .84], [0, 1.26, .6]]) bx(k, 'lisse', '#2f7a3a', l, .04, .045, a, b, .005); }
    else { k.plaque('planches', '#5ab84a', disque(.55, 18, 0, 1.15), .04, 0, 0, 0); k.plaque('lisse', '#7ad85a', disque(.3, 14, -.15, 1.3), .01, 0, 0, .04); k.plaque('lisse', '#3f8f3a', disque(.2, 12, .2, .95), .01, 0, 0, .04); bx(k, 'bois', '#8a5030', .16, .65, .04, 0, 0, 0); for (const [a, b] of [[-.25, 1.05], [.3, 1.35], [.05, 1.5]]) perle(k, 'lisse', '#ff4a3a', .05, a, b, .03); }
    barre(k, 'bois', '#c9965c', [0, .9, -.03], [0, 0, -.6], .04); barre(k, 'bois', '#c9965c', [0, .02, -.03], [0, .02, -.65], .04); k.boule('tissu', '#c9b48a', .1, 0, .06, -.58, { n: 8, sy: .6, sx: 1.3 }); }); }
}
export function semis(ile, PRIS) {
  const loin = (x, z) => PRIS.every(([a, b, r]) => Math.hypot(x - a, z - b) > r + .2);
  const g = (c, zone, graine, n) => fleurs(ile, { n: allege() ? n >> 1 : n, couleurs: c, graine, zone }); g(['#ff5c9a', '#ffd23a', '#ffffff', '#8a5cff', '#ff7a2a', '#3ad8ff'], (x, z) => loin(x, z) ? .9 : 0, 6, 320);
}
