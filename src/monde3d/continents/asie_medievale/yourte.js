/* Trois moutons qui ont décidé que la route de la soie, c'était de l'herbe */
export const moutons = k => { for (const [x, z, r] of [[-.45, -.1, .5], [.45, .1, 2.2], [-.05, -.75, 1.2]]) { k.dans(x, -.02, z, r, .8, () => mouton(k.fins)); k.boule('lisse', '#efe6d6', .2, x, .36, z, { n: 7 }); } };
/* LE PALAIS ROULANT DU GRAND KHAN. Une yourte géante, blanche, bleue et or, posée sur un chariot à grandes roues que tirent six bœufs (les voyageurs en comptaient vingt-deux). Aujourd'hui les bœufs font grève : l'un s'est assis, le bouvier s'arrache les cheveux, et Gengis Khan, sur le pas de sa porte, demande quand on repart. Autour, trois cavaliers au galop tirent à l'arc en se retournant sur leur selle. */
import { A, THREE, PI, TAU, sin, cos, abs, mix, lisse, perche, barre, tore, rev, yourte, tug, monture, arc, mobile, vif, corde, tour, ancre, fonce, allege } from './base.js';
import { scene, pose, mongol, mongole, cavalier, H, ASTRIDE, quidam, enfant } from './gens.js';
import { boeuf } from '../egypte_antique/betes.js';
import { mouton } from '../livre_epopees/cyclope.js';
const X0 = -1.35, Y = 1.02, RY = 2.35;
const roue = (k, x, z) => { const f = k.fins; k.pousse(x, .74, z); tore(k, 'lisse', A.bois, .66, .085, 0, 0, 0, { n: 26 }); tore(f, 'lisse', A.orF, .74, .03, 0, 0, 0, { n: 26, f: 4 }); for (let i = 0; i < 6; i++) f.boite('lisse', A.boisC, .07, 1.3, .06, 0, -.65, 0, 0, 0, i * PI / 6); k.cyl('lisse', A.or, .15, .15, .2, 10, 0, -.1, 0, { rx: PI / 2 }); k.tire(); };
export function chariot(k) {
  const f = k.fins; for (const x of [X0 - 1.55, X0, X0 + 1.55]) { for (const z of [-2.3, 2.3]) roue(k, x, z); k.cyl('lisse', A.boisF, .08, .08, 4.6, 7, x, .74 - 2.3, 0, { rx: PI / 2 }); }
  k.boite('lisse', A.bois, 5.4, .2, 4.3, X0, .84, 0); for (let i = 0; i < 9; i++) f.boite('lisse', i % 2 ? A.boisC : '#b87c46', .58, .05, 4.34, X0 - 2.36 + i * .59, 1.02, 0); f.boite('lisse', A.laque, 5.46, .12, .06, X0, .88, 2.18); for (let i = 0; i < 11; i++) f.boule('lisse', A.or, .055, X0 - 2.5 + i * .5, .94, 2.22, { n: 7, sz: .5 });
  k.dans(X0, Y + .04, -.18, 0, 1, () => yourte(k, 1.95, 1.3)); k.dans(X0 - 1.2, 0, 2.3, 0, 1, () => { });
  /* l'escalier et l'estrade du Khan, les fanions et les étendards de crins */
  for (let i = 0; i < 4; i++) k.boite('lisse', A.boisC, .8, .1, .24, X0, .12 + i * .25, 3.25 - i * .25); for (const v of [-1, 1]) barre(k, 'lisse', A.bois, [X0 + v * .42, .05, 3.35], [X0 + v * .42, 1.0, 2.3], .05);
  for (const v of [-1, 1]) tug(k, X0 + v * 2.35, Y, 1.9, 2.5, v > 0 ? A.blanc : '#2c2430');
  /* timons et joug : deux files de bœufs */
  for (const v of [-1, 1]) { perche(k, A.bois, [1.1, .9, v * .25], [6.5, .76, v * .25], .07, .05, 'lisse', 7); } for (let i = 0; i < 3; i++) { const x = 3.05 + i * 1.5; k.boite('lisse', A.boisF, .1, .1, 1.7, x + .1, .84, 0); for (const v of [-1, 1]) tore(f, 'lisse', A.laque, .15, .022, x + .1, .72, v * .62, { ry: PI / 2, n: 12, f: 4, sy: 1.2 }); }
  for (let i = 0; i < 3; i++) for (const v of [-1, 1]) { const assis = i === 1 && v > 0; k.dans(2.62 + i * 1.5 + .08 * v, assis ? -.3 : 0, v * .64, v * .03, .86, () => { if (assis) { k.pousse(0, .05, 0, 0, 1, 0, .1); } boeuf(f, (i + (v > 0)) % 2); k.boite('lisse', '#8a5a3a', .9, .32, .3, -.05, .5, 0); for (const q of [-.4, .34]) k.boite('lisse', '#8a5a3a', .08, .5, .08, q, .02, .1); if (assis) k.tire(); }); for (const q of [0]) f.boule('lisse', A.or, .05, 2.62 + i * 1.5 + .62, (assis ? -.3 : 0) + .48, v * .64, { n: 6 }); }

}
/* Le Khan, son épouse Börte, le bouvier, un gamin qui pousse le bœuf assis */
export const maisonnee = k => scene(k, [
  [X0, Y + .02, 2.02, .1, mongol({ p: 5, c: A.blanc, s: A.or, b: A.or, barbe: 'longue', cv: 'gris', tete: H.khan, bouche: 'crie', sourcils: .5 }), t => pose('hanches', { md: [-.2, .34 + .07 * sin(t * 4), .2], coude: [[-1, .1, 0], [1, 0, -.3]], t: [.5 + .15 * sin(t * .8), .05] }), 1.45],
  [X0 - .95, Y + .02, 2.0, .2, mongole({ p: 0, bouche: 'sourire', yeux: 'plisses' }), t => pose('croise', { t: [.7 + .1 * sin(t * .7), .1] }), 1.25],
  [4.4, 0, 1.9, 2.9, mongol({ p: 1, c: '#a8622c', s: A.laque, bouche: 'moue', tete: H.bonnet('#7a5a3a') }), t => pose('tete', { pen: .1 * sin(t * 1.7), t: [.25 * sin(t * 3.1), .1] }), 1.15],
  [2.72, 0, 1.2, 1.35, mongol({ enfant: true, barbe: null, p: 5, c: A.vert, coif: 'tresses', tete: null, bouche: 'serre' }), t => { const q = .5 + .5 * sin(t * 3); return { h: .33, pen: .45 + .1 * q, pd: [-.07, .05, -.28], pg: [.07, .045, -.05], md: [-.07, .2, .3], mg: [.07, .2, .3], t: [0, -.3] }; }, 1.15],
  [7.5, 0, .1, -PI / 2, mongol({ p: 2, c: A.turq, s: A.laque, tete: H.bonnet(A.laque), bouche: 'crie', tient: q => { for (let i = 0; i < 9; i++) perche(q, i % 2 ? '#8ac04a' : '#5f9a3a', [0, -.05, 0], [sin(i * 2.4) * .1, .24 + .03 * (i % 3), cos(i * 2.4) * .1], .012, .006, 'lisse', 3); } }), t => ({ h: .32, pen: .3, pd: [-.1, .045, .08], pg: [.1, .045, -.12], md: [-.06, .2 + .03 * sin(t * 3), .33], mg: [.2, .05, .05], od: { d: [0, .5, .8] }, t: [0, -.25] }), 1.15]
]);
/* Galop : trois archers autour de l'étendard, le dernier tire derrière lui (le tir « à la parthe ») */
export function galop(k) {
  const f = k.fins, G = ancre(k); tug(k, 0, 0, -.05, 2.3, '#2c2430'); for (const [x, z] of [[-4.5, .1], [4.6, -.25]]) { perche(k, A.boisF, [x, 0, z], [x, .9, z], .035, .035, 'lisse', 6); k.cyl('lisse', A.papier, .34, .34, .08, 16, x, .9 - .04, z + .03, { rx: PI / 2, rz: 0 }); for (const [r, c] of [[.27, A.laque], [.18, A.papier], [.09, A.or]]) f.cyl('lisse', c, r, r, .02, 14, x, .9 - .01, z + .08 + (.3 - r) * .05, { rx: PI / 2 }); for (let i = 0; i < 4; i++) barre(f, 'lisse', A.boisC, [x + .1 * sin(i * 2), .9 + .1 * cos(i * 2), z + .08], [x + .14 * sin(i * 2), .96 + .1 * cos(i * 2), z + .42], .014); }
  const L = [[0, A.laque, A.bleu, 0], [1, A.cobalt, A.laque, 1], [3, A.turqF, A.orF, 2]].map(([rob, c, b, i]) => { const m = monture(G, rob, .82, c), a = (o => o)(null); void a; return { m, i, c, b }; });
  const S = L.map(({ m, i, c, b }) => { const s = scene(ancreNulle, [[0, .62, 0, PI / 2, cavalier({ p: [5, 1, 5][i], c, s: A.or, tete: H.bonnet(b), bouche: ['crie', 'rit', 'serre'][i], porte: q => arc(q, 1, true) }), t => pose('debout', { ...ASTRIDE, vr: i === 2 ? 2.3 : -1.0 + .0, pen: i === 2 ? .05 : .1, mg: [.12, .27, .34], md: [-.14, .28, .1], og: { d: [0, 1, 0], n: [0, 0, 1] }, coude: [[-1, .3, 0], null], t: [0, -.05] }), 1.1]]); m.g.add(s.groupe); return s; });
  return { groupe: G, maj(t) { L.forEach(({ m, i }, j) => { const u = -t * .62 + i * 2.09 + .1 * sin(t * .3 + i), x = 3.75 * cos(u), z = -.05 + .72 * sin(u) + .1, dx = 3.75 * sin(u), dz = -.72 * cos(u); m.g.position.set(x, 0, z); m.g.rotation.y = Math.atan2(-dz, dx); m.galop(t * 11 + i * 2); S[j].maj(t); }); } };
}
const ancreNulle = { pousse() { return this; }, tire() { return this; }, M: [new THREE.Matrix4()] };
void TAU; void abs; void mix; void lisse; void rev; void mobile; void vif; void corde; void tour; void fonce; void allege; void quidam; void enfant;
