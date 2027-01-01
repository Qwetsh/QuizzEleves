/* LE CAMION QUI SE RETOURNE : dans la rue de Gotham, le semi-remorque du clown bascule sur le nez, passe par-dessus et retombe sur le toit… puis la pellicule
   se rembobine et il revient sur ses roues, pour une nouvelle prise. En face, l'homme chauve-souris l'attend, couché sur sa moto aux roues énormes. */
import { PI, sin, bx, barre, perle, lum, acteur, batman, NUITC, CHAUVE } from './communs.js';
const H = 1.29, P = 8;
/* Le semi-remorque, nez en x = 0, posé en y = 0, tourné vers +x */
const camion = q => {
  q.boite('laque', '#b8262a', .85, .95, .9, -.43, .25, 0); q.boite('laque', '#b8262a', .5, .45, .88, .02, .25, 0); bx(q, 'lisse', '#9fd0f0', .04, .32, .74, -.01, .72, 0); bx(q, 'lisse', '#d8dce4', .06, .18, .8, .26, .3, 0);
  for (const v of [-1, 1]) { lum(q, 2, r => bx(r, 'lumineux', '#fff4c0', .02, .08, .12, .275, .52, v * .3)); q.cyl('metal', '#a8b0bc', .04, .04, .7, 6, -.88, .5, v * .4); }
  q.boite('lisse', '#f2f0ea', 1.95, 1.0, .95, -1.92, .28, 0); for (const v of [-1, 1]) { bx(q, 'lisse', '#e23a4a', 1.7, .12, .02, -1.92, .55, v * .485); bx(q, 'lisse', '#3a9a4a', 1.7, .06, .02, -1.92, .7, v * .485); }
  bx(q, 'metal', '#3a3c48', 2.9, .1, .7, -1.45, .18, 0); for (const x of [-.15, -.75, -2.2, -2.6]) for (const v of [-1, 1]) { q.cyl('lisse', '#1c1c22', .19, .19, .16, 12, x, .11, v * .42, { rx: PI / 2 }); q.cyl('metal', '#b8bcc8', .08, .08, .17, 8, x, .105, v * .42, { rx: PI / 2 }); }
};
/* La moto aux roues énormes, nez vers -x */
const moto = q => { for (const x of [-.42, .42]) { q.cyl('lisse', '#16161c', .3, .3, .26, 16, x, .17, 0, { rx: PI / 2 }); q.cyl('metal', '#4a4c58', .12, .12, .27, 10, x, .165, 0, { rx: PI / 2 }); } q.boite('metal', '#2a2c34', .7, .16, .2, 0, .32, 0); barre(q, 'metal', '#2a2c34', [-.42, .45, 0], [.1, .55, 0], .12); bx(q, 'metal', '#2a2c34', .3, .06, .5, -.32, .6, 0); };
const lisse = u => u * u * (3 - 2 * u), seg = (u, a, b) => lisse(Math.min(1, Math.max(0, (u - a) / (b - a))));
export function camionRetourne(k, T) {
  const n = T.ici(k), A = T.noeud(n); A.position.set(.7, 0, 0); const B = T.noeud(A); B.position.set(0, H, 0); T.piece(B, camion, { y: -H });
  T.anime(t => { const u = t / P % 1, a = u < .6 ? seg(u, .12, .3) ** 1.4 : 1 - seg(u, .72, .86), b = u < .6 ? seg(u, .3, .44) : 1 - seg(u, .62, .74); A.rotation.z = -PI / 2 * a; B.rotation.z = -PI / 2 * b; A.position.y = .04 * sin(t * 30) * (u < .12 ? 1 : 0); });
  /* la moto et son pilote, couché dessus */
  const M = T.piece(n, moto, { x: 3.3, z: .3, ry: -.25, s: 1.2 });
  const B2 = acteur(T, M, { x: .05, y: .3, ry: -PI / 2, rx: 1.05, s: .95 }, batman({ vent: .6, d: 'devant', g: 'devant' }), 'gd'); B2.g.rotation.set(-1.4, 0, .2); B2.d.rotation.set(-1.4, 0, -.2);
  T.anime(t => { M.rotation.x = .03 * sin(t * 2); });
}
