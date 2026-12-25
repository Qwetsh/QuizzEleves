// Salle d'attente : ce que le tableau et les téléphones calculent de la même façon à
// partir des fiches du lobby (table quete_lobby_teams), pour toujours montrer la même
// chose des deux côtés : fiches présentes, couleurs, noms, pouvoirs manquants.
import { TEAM_COLORS } from '../data/teamPresets.js';
import { POWERS } from '../data/powers.js';

export const fichesVives = (rows) => (rows || []).filter((r) => !r.removed);

// Couleur de chaque équipe, dans l'ordre des fiches. Une couleur déjà écrite est
// gardée, sauf si deux téléphones ont pris la même au même instant alors qu'il en
// restait une libre. Au-delà de six équipes, les couleurs resservent à tour de rôle.
export function couleursLobby(vives) {
  const nb = Object.fromEntries(TEAM_COLORS.map((c) => [c, 0]));
  const moins = () => Math.min(...TEAM_COLORS.map((c) => nb[c]));
  const sortie = vives.map((r) => {
    if (!r.color || (nb[r.color] ?? 0) > moins()) return null;
    nb[r.color] = (nb[r.color] ?? 0) + 1;
    return r.color;
  });
  return sortie.map((c) => {
    if (c) return c;
    const m = moins(), libre = TEAM_COLORS.find((x) => nb[x] === m);
    nb[libre] += 1;
    return libre;
  });
}
export const couleurLibre = (vives) => couleursLobby([...vives, {}]).pop();

// Noms affichés : un nom vide devient « Équipe n », un nom déjà pris reçoit un numéro.
export function nomsLobby(vives) {
  const vus = {};
  return vives.map((r, i) => {
    const nom = (r.name || '').trim() || `Équipe ${i + 1}`, cle = nom.toLowerCase();
    vus[cle] = (vus[cle] || 0) + 1;
    return vus[cle] > 1 ? `${nom} ${vus[cle]}` : nom;
  });
}

// Lancement sans attendre tout le monde : les pouvoirs pas encore choisis sont tirés
// au sort, pour que l'équipe joue quand même.
export function completeFiches(vives, hasard = Math.random) {
  const tire = (cat) => { const l = Object.keys(POWERS).filter((k) => POWERS[k].category === cat); return l[Math.floor(hasard() * l.length)]; };
  return vives.map((r) => ({ ...r, power_def: r.power_def || tire('def'), power_off: r.power_off || tire('off') }));
}
