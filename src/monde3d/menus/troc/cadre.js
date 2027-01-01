/* MESURES DU PONTON : tout est posé d'après la forme de l'écran. L'écran montre 2·l unités de large ; y monte.
   quai : le rendez-vous (équipes et lettres), autour de x = 0. comptoir : l'échange, autour de x = X0 (mesures prises depuis X0).
   large (16:9, 16:10), quatre (4:3), haute (tablette debout). */
import { THREE } from '../../socle/index.js';
import { SLOT_KEYS } from '../../../data/items';

export const X0 = 22; export const TAN = Math.tan(Math.PI / 12); export const V = (x, y, z) => new THREE.Vector3(x, y, z);
/** Recul de la caméra pour voir l × h (demi-mesures) ; le théâtre recule déjà de lui-même sous 16:10. */
export const recul = (l, h, aspect) => Math.max(h / TAN, l / (TAN * aspect)) / Math.max(1, 1.6 / aspect);

export const CADRES = {
  large: {
    quai: { l: 5.95, h: 3.3, y: 2.42, pas: 2.1, rangs: 1, heros: 1.72, invite: 2.82, lettre: 1, cordes: [{ x: -2.95, dx: 1.1, y: 4.5, l: 5.1, n: 4 }, { x: 2.95, dx: -1.1, y: 4.5, l: 5.1, n: 4 }] },
    comptoir: { l: 5.95, h: 3.3, y: 2.42,
      etal: { x: 4.12, y: 1.3, cols: 5, rangs: 4, pas: 0.685, haut: 0.645 }, // 4 rayons (un par pièce portée) dans la hauteur des 3 d'avant : l'étal garde sa taille enseigne: { x: 4.72, y: 4.46, l: 2.15 }, heros: { x: 2.95, s: 1.06 },
      balance: { pivot: 4.42, bras: 1.14, plat: 2.36, r: 0.86 }, or: 1.68, pacte: { x: 4.12, y: 1, l: 3.4 }, lettre: { y: 0.2, l: 4.45, h: 2.06 } },
  },
  quatre: {
    quai: { l: 5.95, h: 4.3, y: 2.75, pas: 2.1, rangs: 1, heros: 1.95, invite: 3.35, lettre: 1.12, cordes: [{ x: -2.95, dx: 0.2, y: 5.4, l: 5.1, n: 4 }, { x: 2.95, dx: -0.2, y: 5.4, l: 5.1, n: 4 }] },
    comptoir: { l: 5.95, h: 4.3, y: 2.4,
      etal: { x: 4.12, y: 1.05, cols: 4, rangs: 4, pas: 0.86, haut: 0.89 }, enseigne: { x: 4.72, y: 5.28, l: 2.15 }, heros: { x: 2.85, s: 0.98 },
      balance: { pivot: 4.35, bras: 1.14, plat: 2.3, r: 0.86 }, or: 1.6, pacte: { x: 4.12, y: 0.72, l: 3.45 }, lettre: { y: -0.52, l: 4.6, h: 2.62 } },
  },
  haute: {
    quai: { l: 3.65, h: 5.7, y: 3.9, pas: 2.25, rangs: 2, heros: 1.95, invite: -1.12, lettre: 1.02, estrade: 1.95, cordes: [{ x: 0, y: 8.08, l: 6.7, n: 5 }, { x: 0, y: 5.8, l: 6.7, n: 5 }] },
    comptoir: { l: 3.65, h: 5.7, y: 3.6,
      etal: { x: 1.83, y: 3.8, cols: 4, rangs: 4, pas: 0.85, haut: 0.87 }, enseigne: { x: 2.42, y: 7.98, l: 2.1 }, heros: { x: 0.68, s: 0.84 },
      balance: { pivot: 3.46, bras: 1.75, plat: 1.7, r: 0.95, pacte: 0.8 }, or: 1.02, pacte: { x: 1.83, y: 0.46, l: 3.45 }, lettre: { y: -1.26, l: 6.9, h: 1.72 } },
  },
};
export const forme = (l, h) => (l / h < 0.9 ? 'haute' : l / h < 1.5 ? 'quatre' : 'large');

/** Cases de l'étal : l'équipement porté a sa colonne (ou son rang du haut), le sac remplit le reste. Rend { equip: { head, body, boots, feet }, bag: [n places] }, depuis le milieu bas de l'étal.
    Colonne (5 colonnes) : une pièce par rayon, il faut autant de rangs que d'emplacements. Rang du haut (4 colonnes) : les pièces se partagent la largeur. */
export function cases({ cols, rangs, pas, haut }, cote, nSac) {
  const x = (i) => (i - (cols - 1) / 2) * pas; const y = (j) => (rangs - 1 - j) * haut; // j = 0 : rang du haut
  const colonne = cols === 5; const dehors = cote < 0 ? 0 : 4; const slots = SLOT_KEYS; const n = slots.length;
  const equip = Object.fromEntries(slots.map((s, i) => [s, colonne ? [x(dehors), y(Math.min(i, rangs - 1))] : [(i - (n - 1) / 2) * pas * (n > 3 ? 1 : 1.12), y(0)]]));
  const debut = colonne ? (cote < 0 ? 1 : 0) : 0; const bag = [];
  const nRangs = Math.max(1, Math.ceil(nSac / 4)); const haut0 = colonne ? Math.max(0, Math.floor((rangs - nRangs) / 2)) : 1; // un petit sac se pose à mi-hauteur, à hauteur des yeux
  for (let n = 0; n < nSac; n += 1) { const j = Math.floor(n / 4); const ligne = Math.min(4, nSac - j * 4); bag.push([x(debut) + ((n % 4) + (4 - ligne) / 2) * pas, y(haut0 + j)]); }
  return { equip, bag };
}

/** Rangement de n objets sur un plateau de rayon r : [x, y, z, échelle] pour un objet de 0,66 × 0,8. */
export function rangement(n, r, max = 1.5) {
  const large = 2 * r * 0.93; const m = n <= 1 ? 1 : n <= 2 ? 2 : n <= 6 ? 3 : n <= 12 ? 4 : 5; const rangs = Math.max(1, Math.ceil(n / m)); const pas = large / Math.max(m, 1.75);
  const s = Math.min(1.12, (pas / 0.66) * 1.08, max / (0.8 * (1 + 0.66 * (rangs - 1))));
  return Array.from({ length: n }, (_, i) => { const j = Math.floor(i / m); const ligne = Math.min(m, n - j * m); const x = ((i % m) - (ligne - 1) / 2) * pas; return [x, j * 0.8 * s * 0.66, 0.24 - j * 0.17 - Math.abs(x) * 0.08, s]; });
}
