/* OÙ SE POSENT LES MARCHANDISES, et les arrêts de la caméra.
   Une place : genre (ce qu'elle reçoit de préférence), x, y, z (pied de l'objet, ou crochet si suspendu), l, h (taille au plus), pied (étiquette), P (coin en écran haut). */
import { PAS } from './decor.js';

const place = (genre, x, y, z, l, h, pied, P, suspendu = false) => ({ genre, x, y, z, l, h, pied, P, suspendu });
export const PLACES = [
  ...Array.from({ length: 8 }, (_, i) => { const x = -5.4 + (i % 4) * 0.95; const y = i < 4 ? 2.74 : 1.26; return place('consumable', x, y, -0.8, 0.86, 1.12, [x, y - 0.2, -0.4], 'objets'); }),
  ...[-3.72, -2.56].map((x) => place('head', x, 4.22, -0.62, 1.1, 0.98, [x, 4.0, -0.4], 'objets')),
  ...[2.75, 4.1, 5.45].map((x) => place('body', x, 1.16, -0.68, 1.32, 1.7, [x, 1.02, -0.28], 'equip')),
  ...[2.8, 4.05, 5.3].map((x) => place('feet', x, 4.7, -0.46, 1.02, 1.42, [x, 3.12, -0.4], 'equip', true)),
  // bottes : debout sur l'étagère du haut, entre les livres et les coiffes (une paire ; les suivantes prennent une place libre d'un autre genre, voir choisirPlace)
  place('boots', -4.8, 4.22, -0.62, 0.76, 0.9, [-4.8, 4.0, -0.4], 'objets'),
];
/* Six faces de dé sur le velours incliné : trois en haut, trois en bas. */
export const PLACES_FACE = Array.from({ length: 6 }, (_, i) => { const x = PAS + 1.2 + (i % 3 - 1) * 1.88; const Y = i < 3 ? 2.14 : 0.86; const sur = (v, d) => [x, 1.15 + v * 0.966, 0.5 - v * 0.257 + d]; return { repos: sur(Y, 0.25), pied: sur(Y - 0.63, 0.34) }; });

/** La meilleure place libre pour un objet : celle de son genre, puis celle d'un genre voisin, puis n'importe laquelle. */
export function choisirPlace(genre, places, etat) { // etat(place) → 'pris' | 'vendu' | 'libre'
  let mieux = null; let note = 1e9;
  places.forEach((p, i) => { const e = etat(p); if (e === 'pris') return; const g = p.genre === genre ? 0 : (p.genre === 'consumable') === (genre === 'consumable') ? 1 : 2; const n = g * 100 + (e === 'vendu' ? 0 : 50) + i; if (n < note) { note = n; mieux = p; } });
  return mieux;
}

/* Arrêts de la caméra. m = place du marchand, b = bourse et besace par rapport à lui. En hauteur (téléphone), chaque coin large se coupe en deux. */
export const LARGE = [
  { id: 'pouvoirs', x: -PAS, y: 2.62, l: 5.95, h: 3.3, az: 5, m: -PAS, b: [-2.85, 2.9] },
  { id: 'objets', x: 0, y: 2.62, l: 5.95, h: 3.3, az: 0, m: 0, b: [-1.5, 2.0] },
  { id: 'faces', x: PAS, y: 2.62, l: 5.95, h: 3.3, az: -5, m: PAS - 2.85, b: [0.95, 2.2] },
];
export const HAUTE = [
  { id: 'defense', x: -PAS - 3.15, y: 2.5, l: 2.45, h: 3, az: 0, m: -PAS, b: [-3.9, -2.5] },
  { id: 'attaque', x: -PAS + 3.15, y: 2.5, l: 2.45, h: 3, az: 0, m: -PAS, b: [2.5, 3.9] },
  { id: 'objets', x: -3.87, y: 2.5, l: 2.35, h: 3, az: 0, m: 0, b: [-4.4, -3.2] },
  { id: 'equip', x: 4.0, y: 2.5, l: 2.4, h: 3, az: 0, m: 0, b: [3.3, 4.6] },
  { id: 'faces', x: PAS + 1.2, y: 2.4, l: 3.05, h: 3, az: 0, m: PAS - 2.85, b: [3.4, 4.8] },
];
export const VOISIN = { pouvoirs: 'defense', defense: 'pouvoirs', attaque: 'pouvoirs', equip: 'objets' };
