/* LES ÉQUIPES : maillots, et des corps, des peaux et des coiffures qui changent d'une personne à l'autre. Équipes mixtes. */
import { C } from './communs.js';
import { PEAUX, POILS } from './effectif.js';
const COIF = ['court', 'queue', 'boucles', 'court', 'chignon', 'court', 'foulard', 'long', 'court', 'queue', null, 'court', 'boucles', 'queue', 'court'];
/* m : { maillot, short, bas, gardien, raye, manches } ; n joueurs de taille s ; g : graine */
export function equipe(E, n, s, m, g = 0, gardien = true) {
  return Array.from({ length: n }, (_, i) => { const j = i + g, k = COIF[(j * 7 + g) % COIF.length], G = gardien && i === 0, haut = 1 + .05 * Math.sin(j * 2.3 + g) + (m.haut?.[i] || 0);
    return E.ajouter({ s: s * haut, l: (m.carrure?.[i] ?? 1) * (1 + .07 * Math.sin(j * 4.1)), maillot: G ? m.gardien : m.maillot, short: G ? m.shortG || C.nuit : m.short, bas: G ? m.gardien : m.bas || m.short, peau: PEAUX[(j * 5 + g * 3) % 8], poil: POILS[(j * 3 + g) % 8], coiffe: k, couvre: k === 'foulard' ? (m.foulard || m.short) : null, gants: G && m.gants !== false ? '#f7f3e8' : null, manches: G || !!m.manches, raye: !!m.raye && !G, ch: ['#f7f3e8', '#2b2733', '#e8503a', '#f4e04a'][j % 4] }); });
}
export const arbitre = (E, s, g = 0, c = '#26232e', o = {}) => E.ajouter({ s, maillot: c, short: '#26232e', bas: '#26232e', peau: PEAUX[(g * 3 + 1) % 8], poil: POILS[g % 8], coiffe: ['court', 'queue', 'chignon', 'court', 'boucles'][g % 5], ch: '#26232e', ...o });
