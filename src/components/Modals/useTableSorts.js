// Table des sorts : ce que partagent la fenêtre classique et la tour du Monde 3D.
// `dock` (jeu en ligne) : table PRIVÉE de MON équipe, incantation envoyée à l'hôte (dock.dispatch) ;
// la cérémonie revient avec l'état diffusé. Sans `dock` : équipe active, commande directe du store.
import { useGameStore } from '../../store/gameStore';
import { magicRegenPerMin, magicMaxOf } from '../../logic/magic';

export function useTableSorts(dock = null) {
  const showSpellTable = useGameStore((s) => s.showSpellTable);
  const closeSpellTable = useGameStore((s) => s.closeSpellTable);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const en = useGameStore((s) => s.englishMode);
  const castSpellFor = useGameStore((s) => s.castSpellFor);
  // Même verrou d'ambiance que le payload mobile (session.locked) : incanter est
  // grisé pendant une résolution — l'hôte refuse de toute façon (double filet).
  const resolving = useGameStore((s) => !!(s.showQuestion || s.showEvent || s.showFight || s.showDuelChoice
    || s.rolling || s.showDiceModal || s.awaitingChoice || s.pendingActions || s.pendingLanding));

  const teamIdx = dock ? dock.teamIdx : currentTeam;
  const team = teams?.[teamIdx];
  return {
    show: dock ? dock.open : showSpellTable,
    close: dock ? dock.onClose : closeSpellTable,
    teamIdx, team, en,
    locked: dock ? resolving : false,
    // Même contrat de données que le payload mobile : barre + taux/plafond résolus.
    magic: team && {
      stored: team.magic?.stored ?? 0,
      lastTs: team.magic?.lastTs ?? Date.now(),
      regenPerMin: magicRegenPerMin(team),
      max: magicMaxOf(team),
      lastCastAt: team.lastCastAt || 0,
    },
    equipes: (teams || []).map((t, idx) => ({ idx, name: t.name, emoji: t.emoji, color: t.color })),
    // Rend la réponse du jeu, ou { ok: true, envoye: true } en ligne : l'issue n'est connue que par l'hôte.
    incanter: (payload) => {
      if (dock) { dock.dispatch('castSpell', payload); return { ok: true, envoye: true }; }
      return castSpellFor(teamIdx, payload);
    },
  };
}
// L'incantation est partie : réussie, découverte ou ratée. Un refus silencieux laisse la table ouverte.
export const partie = (r) => !!(r?.ok || r?.reason === 'fizzle');
