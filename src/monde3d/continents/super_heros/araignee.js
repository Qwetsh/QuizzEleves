/* L'HOMME-ARAIGNÉE : accroché à sa toile, tendue depuis l'angle de la tour, il se balance au-dessus de la rue, bras tendu vers le fil, jambes repliées dans l'élan.
   Se pose au repère de la tour des Avengers (le point d'attache est sur sa façade ouest). */
import { sin, barre, acteur, araignee } from './communs.js';
const L = 2.5, S = 1.35;
export function toile(k, T) {
  const n = T.ici(k), A = T.noeud(n); A.position.set(-1.18, 5.1, .92);
  T.piece(A, q => { barre(q, 'lisse', '#f4f6fa', [0, 0, 0], [0, -L, 0], .022, 4); for (const a of [-1, 1]) barre(q, 'lisse', '#f4f6fa', [0, 0, 0], [a * .14, .12, -.06], .012, 3); });
  const P = acteur(T, A, { y: -L - 1.07 * S, s: S }, araignee({ pas: .16 }), 'gd'); P.d.rotation.set(-3.1, 0, .12); P.g.rotation.set(-.6, 0, -.7);
  T.anime(t => { const u = sin(t * 1.45); A.rotation.z = -.62 - .46 * u; P.corps.rotation.x = .25 * u; P.corps.rotation.y = .3 + .15 * u; });
}
