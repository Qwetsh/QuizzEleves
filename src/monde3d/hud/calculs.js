// Calculs du tableau de bord 3D : carte de la traversée, jetons des équipes, classement.
// Module PUR (ni React, ni store, ni DOM), donc testable.
import { distanceToFinish } from '../../logic/botBrain.js';

const X0 = 8.5; const X1 = 91.5;       // départ et portail, en centièmes de la bande
const G0 = 27; const G1 = 81;          // première et dernière île

/** Rang de chaque équipe, de la plus proche de l'arrivée à la plus lointaine ; les ex æquo partagent leur rang. */
export function rangs(board, positions) {
  const d = positions.map((p) => distanceToFinish(board, p));
  return d.map((x) => 1 + d.filter((y) => y < x).length);
}

/**
 * Traduit le plan du monde en une bande de parchemin : les îles y sont réparties à intervalles
 * réguliers, tout le reste (jonctions, îlots, équipes) suit par interpolation.
 */
export function bande(plan, board) {
  const cols = []; for (const x of plan.iles.map((i) => i.x).sort((a, b) => a - b)) if (!cols.length || x - cols.at(-1) > 2) cols.push(x);
  const ecart = cols.length > 1 ? (G1 - G0) / (cols.length - 1) : G1 - G0;
  const debut = plan.places.depart?.x ?? plan.gauche; const fin = plan.places.arrivee?.x ?? plan.droite;
  const reperes = [[debut, X0], ...cols.map((x, k) => [x, cols.length > 1 ? G0 + ecart * k : (G0 + G1) / 2]), [fin, X1]];
  const versBande = (x) => {
    if (x <= reperes[0][0]) return X0;
    for (let k = 1; k < reperes.length; k++) {
      const [a, u] = reperes[k - 1]; const [b, v] = reperes[k];
      if (x <= b) return u + ((v - u) * (x - a)) / (b - a || 1);
    }
    return X1;
  };
  const trois = plan.iles.some((i) => i.cote === 0);
  const iles = plan.iles.map((i) => ({ cle: i.cle, sujet: i.sujet, modele: i.modele, section: i.section, x: versBande(i.x), y: i.cote === 0 ? 50 : 50 + i.cote * (trois ? 27 : 21) }));
  const large = Math.max(8, Math.min(trois ? 11 : 14.4, ecart * 1.34));

  // Sentiers pointillés : une courbe par voie, un trait droit entre deux étapes (hauteur 112)
  let d = ''; let x = X0; const Y = (v) => (v * 1.12).toFixed(1); const n = (v) => v.toFixed(1);
  for (let s = 0; board[`jin_${s}`]; s++) {
    const a = versBande(plan.places[`jin_${s}`].x); const b = versBande(plan.places[`jout_${s}`]?.x ?? plan.droite);
    d += `M${n(x)} 56L${n(a)} 56`;
    for (const i of iles) if (i.section === s) d += `M${n(a)} 56Q${n((a + i.x) / 2)} ${Y(i.y)} ${n(i.x)} ${Y(i.y)}T${n(b)} 56`;
    x = b;
  }
  d += `M${n(x)} 56L${X1} 56`;
  return { iles, large, d, x0: X0, x1: X1, lieu: (id) => (plan.places[id] ? versBande(plan.places[id].x) : X0) };
}

// Dispositions d'un groupe de jetons, en pixels autour de leur centre, de 1 à 6 équipes
const FORMES = [
  [], [[0, 0]], [[-15, 0], [15, 0]], [[-16, 10], [16, 10], [0, -16]],
  [[-16, -14], [16, -14], [-16, 15], [16, 15]],
  [[-27, -14], [0, -14], [27, -14], [-14, 15], [14, 15]],
  [[-27, -14], [0, -14], [27, -14], [-27, 15], [0, 15], [27, 15]],
];

/** Jetons des équipes : ceux qui se toucheraient sont rangés côte à côte autour de leur milieu. */
export function grappes(xs, seuil = 5.4) {
  const ordre = xs.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const groupes = [];
  for (const [x, i] of ordre) { const g = groupes.at(-1); if (g && x - g.at(-1)[0] < seuil) g.push([x, i]); else groupes.push([[x, i]]); }
  const place = [];
  for (const g of groupes) {
    const cx = g.reduce((s, [x]) => s + x, 0) / g.length; const f = FORMES[Math.min(6, g.length)];
    g.forEach(([, i], k) => { const [dx, dy] = f[k % f.length]; place[i] = { x: cx, dx, dy, nb: g.length }; });
  }
  return place;
}
