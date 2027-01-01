/* LES DEUX GENTLEMEN : l'espion tiré à quatre épingles, costume croisé et grosses lunettes noires, ouvre son parapluie comme un bouclier et les balles y rebondissent en étincelles ;
   l'homme en noir aux cheveux longs et à la barbe promène tranquillement son petit chiot beagle en rond. Repère : entre les deux. */
import { THREE, PI, sin, cos, bx, barre, perle, lum, acteur, phase, ENCRE, BLANC } from './communs.js';
const V = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
const lunettes = (q, a) => { for (const v of [-1, 1]) bx(q, 'lisse', '#0c0b10', .07, .045, .02, v * .048, a.T + .0, .118); bx(q, 'lisse', '#0c0b10', .04, .015, .015, 0, a.T + .012, .122); };
function chiot(q) { q.boule('lisse', '#f2ece0', .12, 0, .14, 0, { sx: .75, sy: .7, sz: 1.2 }); q.boule('lisse', '#a8682a', .1, 0, .18, -.04, { sx: .8, sy: .6, sz: 1.1 }); q.boule('lisse', '#a8682a', .08, 0, .23, .14); q.boule('lisse', '#f2ece0', .045, 0, .21, .21); perle(q, 'lisse', ENCRE, .018, 0, .22, .25); for (const v of [-1, 1]) { q.boule('lisse', '#6a3a1a', .04, v * .07, .2, .12, { sy: 1.6, sx: .5 }); perle(q, 'lisse', ENCRE, .012, v * .03, .25, .2); for (const z of [-.08, .08]) q.cyl('lisse', '#f2ece0', .022, .02, .1, 5, v * .05, 0, z); } barre(q, 'lisse', '#f2ece0', [0, .2, -.13], [0, .3, -.2], .015, 4); }
export function costumes(k, T) {
  const n = T.ici(k);
  /* l'espion au parapluie : il pivote un peu, les étincelles crépitent sur la toile */
  const E = acteur(T, n, { x: -.5, z: .1, ry: PI / 2 }, { haut: '#2a3452', bas: '#2a3452', veste: '#2a3452', p: 2, ch: 3, coupe: 'court', noeud: '#5a1a2a', g: 'hanche', d: [[.14, .62, .2], [.08, .66, .36]], plus: lunettes }).corps;
  const P = T.piece(E, q => { barre(q, 'lisse', '#2a2024', [0, 0, 0], [0, 0, .5], .012, 4); q.dome('tissu', '#121014', .36, 0, 0, .5, { rx: PI / 2, sy: .45, n: 16 }); for (let i = 0; i < 8; i++) perle(q, 'metal', '#c8ccd4', .018, cos(i * PI / 4) * .355, sin(i * PI / 4) * .355, .5); bx(q, 'bois', '#6a3a1a', .02, .02, .12, 0, -.02, -.1); }, { x: .08, y: .66, z: .36 }), Z = T.piece(P, q => lum(q, 2.6, () => { for (let i = 0; i < 5; i++) perle(q, 'lumineux', '#ffe27a', .03, cos(i * 1.3) * .2, sin(i * 2.1) * .2, .7, { sz: 2 }); }), { s: .001 });
  T.anime(t => { E.rotation.y = PI / 2 + .15 * sin(t * .8); const u = phase(t, .6); Z.scale.setScalar(u < .35 ? 1 : .001); Z.rotation.z = Math.floor(t / .6) * 2.3; });
  /* l'homme en noir et son chiot, en rond */
  const W = acteur(T, n, {}, { haut: ENCRE, bas: ENCRE, veste: ENCRE, p: 1, ch: 0, coupe: 'long', chev: '#1a1410', pas: .06, g: 'bas', d: [[.14, .55, .1], [.18, .45, .22]], plus: (q, a) => { q.boule('lisse', '#1a1410', .1, 0, a.T - .07, .05, { sy: .7, sz: .8 }); bx(q, 'lisse', BLANC, .06, .1, .01, 0, .6, .108); } }).corps, C = T.piece(n, chiot), L = T.piece(n, q => q.cyl('lisse', '#c8302a', .007, .007, 1, 3, 0, 0, 0));
  T.anime(t => { const a = t * .3, x = .7 + cos(a) * .75, z = sin(a) * .75, b = a + .55, cx = .7 + cos(b) * .75, cz = sin(b) * .75; W.position.set(x, .02 * Math.abs(sin(t * 5)), z); W.rotation.y = -a; C.position.set(cx, .01 * Math.abs(sin(t * 9)), cz); C.rotation.y = -b;
    const r = -a, hx = x + .18 * cos(r) + .22 * sin(r), hz = z - .18 * sin(r) + .22 * cos(r), d = V.set(cx - hx, -.23, cz - hz), l = d.length(); L.position.set(hx, .45, hz); L.quaternion.setFromUnitVectors(Y, d.normalize()); L.scale.set(1, l, 1); });
}
