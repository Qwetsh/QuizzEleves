/* LA SALLE DE BAINS DE LAS VEGAS, AU LENDEMAIN DE LA FÊTE : un coin de salle de bains de palace posé dans l'herbe, carrelage en damier, baignoire, lavabo et grand miroir ;
   au milieu, un tigre royal bien réel fait les cent pas en balançant la queue, et dans la baignoire dort un bébé à lunettes noires. Repère : le milieu du carrelage. */
import { PI, sin, cos, bx, barre, perle, lunettes } from './communs.js';
const OR4 = '#f29a2a', RAYURE = '#1a1416';
/* Le tigre, museau vers +x */
const tigre = q => { q.boule('lisse', OR4, .3, 0, .42, 0, { n: 14, sx: 1.6, sy: .82, sz: .78 }); for (let i = 0; i < 6; i++) q.tore('lisse', RAYURE, .24, .022, -.36 + i * .14, .42, 0, { ry: PI / 2, n: 14, sx: 1, sy: .95 - .1 * Math.abs(i - 2.5) / 2.5, arc: PI * 1.1, rz: PI * -.05 });
  q.boule('lisse', OR4, .2, .5, .58, 0, { n: 12, sx: 1.05 }); q.boule('lisse', '#fbf4e8', .12, .64, .52, 0, { n: 10, sx: .9, sy: .7 }); perle(q, 'lisse', '#2a1a18', .035, .74, .56, 0); for (const v of [-1, 1]) { q.boule('lisse', OR4, .065, .46, .76, v * .12, { n: 8, sz: .5 }); perle(q, 'lisse', '#e8d838', .025, .66, .64, v * .07); bx(q, 'lisse', RAYURE, .1, .02, .02, .5, .7, v * .14, 0, 0, v * .4); }
  for (const [x, v] of [[-.32, -1], [-.32, 1], [.3, -1], [.3, 1]]) { barre(q, 'lisse', OR4, [x, .38, v * .14], [x + .02, .04, v * .15], .085, 7); q.boule('lisse', '#fbf4e8', .065, x + .05, .04, v * .15, { n: 8, sy: .6, sx: 1.3 }); } };
export function bainTigre(k, T) {
  const n = T.ici(k);
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) bx(k, 'lisse', (i + j) % 2 ? '#1a1820' : '#f4f2ee', .34, .05, .34, -.85 + i * .34, 0, -.68 + j * .34);
  k.boite('lisse', '#e8dcd0', 2.1, 1.3, .1, 0, 0, -.9); bx(k, 'lisse', '#bfe0f0', 1.0, .6, .02, -.3, .55, -.84); bx(k, 'metal', '#e8c86a', 1.08, .68, .015, -.3, .51, -.845);
  k.dans(.55, .05, -.55, 0, 1, () => { k.boite('lisse', '#fbfaf6', .9, .35, .5, 0, 0, 0); k.boite('lisse', '#bfe8ff', .78, .02, .38, 0, .3, 0); for (const v of [-1, 1]) perle(k, 'metal', '#e8c86a', .04, v * .38, .02, v * .2); });
  k.dans(-.3, .05, -.68, 0, 1, () => { k.cyl('lisse', '#fbfaf6', .06, .08, .5, 10); k.boule('lisse', '#fbfaf6', .2, 0, .55, .05, { n: 12, sy: .35 }); barre(k, 'metal', '#e8c86a', [0, .62, -.08], [0, .72, .08], .02); });
  const b = T.piece(n, q => { q.boule('lisse', '#f2cba8', .09, 0, .1, 0, { n: 10 }); lunettes(q, .1, '#1a1820'); q.boule('lisse', '#8ab8ff', .11, 0, 0, -.16, { n: 10, sx: .9, sz: 1.3, sy: .7 }); }, { x: .55, y: .3, z: -.52, s: 1.1 });
  const t = T.piece(n, tigre, { s: 1.15 }), queue = T.piece(t, q => { q.tube('lisse', OR4, [[0, 0, 0], [-.2, .05, 0], [-.4, .2, 0], [-.48, .4, 0]], .035, 10, 6); for (let i = 0; i < 3; i++) perle(q, 'lisse', RAYURE, .042, -.15 - i * .12, .04 + i * .1, 0, { sy: .5 }); }, { x: -.46, y: .5 });
  T.anime(s => { const a = s * .5, x = .55 * sin(a), z = .15 + .12 * sin(2 * a); t.position.set(x, .05, z); t.rotation.y = Math.atan2(-.24 * cos(2 * a), .55 * cos(a)); t.position.y = .05 + .015 * Math.abs(sin(s * 4)); queue.rotation.y = .5 * sin(s * 2.2); queue.rotation.z = .2 * sin(s * 1.3); b.rotation.z = .05 * sin(s * 1.5); });
}
