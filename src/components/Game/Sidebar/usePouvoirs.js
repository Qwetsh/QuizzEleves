// Pouvoirs utilisables MAINTENANT par l'équipe active, communs aux deux habillages
// (boutons de la colonne classique, ceinture du Monde 3D).
import { useGameStore } from '../../../store/gameStore';
import { getAvailablePowers, canUsePowerInContext } from '../../../logic/powerActivator';
import { relanceSwapInfo, shieldImmunityInfo, clairvoyanceInfo, foudreBanishInfo, sablierBrokenInfo } from '../../../store/powerHandlers';
import { POWERS } from '../../../data/powers';
import { useT } from '../../../i18n';

export function usePouvoirs() {
  const T = useT();
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const usePower = useGameStore((s) => s.usePower);
  const confirmLanding = useGameStore((s) => s.confirmLanding);
  const rolling = useGameStore((s) => s.rolling);
  const finished = useGameStore((s) => s.finished);
  const diceValue = useGameStore((s) => s.diceValue);
  const showQuestion = useGameStore((s) => s.showQuestion);
  const showEvent = useGameStore((s) => s.showEvent);
  const awaitingChoice = useGameStore((s) => s.awaitingChoice);
  const pendingLanding = useGameStore((s) => s.pendingLanding);
  const showChargePicker = useGameStore((s) => s.showChargePicker);
  const showTargetPicker = useGameStore((s) => s.showTargetPicker);

  const team = teams[currentTeam];
  if (!team?.powers) return { ultimes: [], castable: [], showContinue: false, confirmLanding, usePower, powersBlocked: false };

  const ctx = { diceValue, showQuestion, rolling, showEvent, awaitingChoice, finished, pendingLanding };

  // Blocage des pouvoirs (objet/effet adverse) : aucun bouton de cast ce tour-ci.
  const powersBlocked = (team.powersBlockedTurns ?? 0) > 0;

  // Pouvoirs OFFENSIFS utilisables MAINTENANT (fenetre de cast).
  // Le Bouclier (passif) et l'Indice (reserve aux questions) ne s'affichent pas ici ;
  // la Relance a son propre bouton sous le de.
  const castable = powersBlocked ? [] : getAvailablePowers(team).filter(
    (p) => p.category === 'off' && canUsePowerInContext(p.key, ctx)
  );

  // Show "Continuer" when waiting for player action after dice roll
  const showContinue = pendingLanding && !rolling && !showChargePicker && !showTargetPicker && !showQuestion && !showEvent;

  // Ultime « Échange de place » (Relance L10) : bouton actif, dispo à son tour hors
  // modale/lancer, si l'équipe a la voie et assez de charges, et qu'un leader existe.
  const swap = relanceSwapInfo(useGameStore.getState, currentTeam);
  const showSwap = swap?.canUse && !powersBlocked && !rolling && !showQuestion && !showEvent && !showChargePicker && !showTargetPicker && !finished;
  const relColor = POWERS.relance?.color || '#8745d4';
  // Ultime « Immunité totale » (Bouclier L10) : bouton actif, mêmes conditions de fenêtre.
  const immune = shieldImmunityInfo(useGameStore.getState, currentTeam);
  const showImmune = immune?.canUse && !powersBlocked && (team.totalImmuneTurns ?? 0) <= 0 && !rolling && !showQuestion && !showEvent && !showChargePicker && !showTargetPicker && !finished;
  const shieldColor = POWERS.bouclier?.color || '#3b6cb3';
  // Ultime « Clairvoyance » (Indice L10) : actif PENDANT une question (révèle la
  // bonne réponse de tout le tour). Dispo si voie + 5 charges et pas déjà actif.
  const clair = clairvoyanceInfo(useGameStore.getState, currentTeam);
  const showClair = clair?.canUse && !powersBlocked && !!showQuestion && !team.clairvoyanceTurn && !finished;
  const indiceColor = POWERS.indice?.color || '#e8b117';
  // Ultimes offensifs actifs (5 charges) : mêmes conditions de fenêtre que les
  // autres offensifs (à son tour, hors question/lancer/picker).
  const offWindow = !powersBlocked && !rolling && !showQuestion && !showEvent && !showChargePicker && !showTargetPicker && !finished;
  const banish = foudreBanishInfo(useGameStore.getState, currentTeam);
  const showBanish = banish?.canUse && offWindow;
  const foudreColor = POWERS.foudre?.color || '#e85d6b';
  const broken = sablierBrokenInfo(useGameStore.getState, currentTeam);
  const showBroken = broken?.canUse && offWindow;
  const sablierColor = POWERS.sablier?.color || '#a83e7f';

  // Ultimes proposés maintenant, dans l'ordre d'affichage.
  const S = useGameStore.getState;
  const ultimes = [
    showSwap && { cle: 'swap', pouvoir: 'relance', icone: '🔄', cout: swap.cost, couleur: relColor, nom: T('game.relanceSwap'), aide: T('game.relanceSwapHint', { cost: swap.cost }), agir: () => S().useRelanceSwap() },
    showImmune && { cle: 'immune', pouvoir: 'bouclier', icone: '🛡️', cout: immune.cost, couleur: shieldColor, nom: T('game.shieldImmunity'), aide: T('game.shieldImmunityHint', { cost: immune.cost, turns: immune.turns }), agir: () => S().useShieldImmunity() },
    showBanish && { cle: 'banish', pouvoir: 'foudre', icone: '⏮️', cout: banish.cost, couleur: foudreColor, nom: T('game.foudreBanish'), aide: T('game.foudreBanishHint', { cost: banish.cost }), agir: () => S().openFoudreBanish() },
    showBroken && { cle: 'broken', pouvoir: 'sablier', icone: '⏱️', cout: broken.cost, couleur: sablierColor, nom: T('game.sablierBroken'), aide: T('game.sablierBrokenHint', { cost: broken.cost, floor: broken.floor }), agir: () => S().useSablierBroken() },
    showClair && { cle: 'clair', pouvoir: 'indice', icone: '🔮', cout: clair.cost, couleur: indiceColor, nom: T('game.clairvoyance'), aide: T('game.clairvoyanceHint', { cost: clair.cost }), agir: () => S().useClairvoyance() },
  ].filter(Boolean);

  return { ultimes, castable, showContinue, confirmLanding, usePower, powersBlocked };
}
