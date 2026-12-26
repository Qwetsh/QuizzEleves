// État du dé de l'équipe active, commun aux deux habillages (colonne classique, coupe du Monde 3D).
import { useGameStore } from '../../store/gameStore';
import { canUsePowerInContext } from '../../logic/powerActivator';
import { extOn } from '../../extensions/registry';
import { craftEnabledFor, metierActive } from '../../logic/metier';
import { getDieFaces } from '../../logic/forge';

export function useDe() {
  const rollDice = useGameStore((s) => s.rollDice);
  const rolling = useGameStore((s) => s.rolling);
  const diceValue = useGameStore((s) => s.diceValue);
  const finished = useGameStore((s) => s.finished);
  const awaitingChoice = useGameStore((s) => s.awaitingChoice);
  const showQuestion = useGameStore((s) => s.showQuestion);
  const showEvent = useGameStore((s) => s.showEvent);
  const showDiceModal = useGameStore((s) => s.showDiceModal);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const usePower = useGameStore((s) => s.usePower);
  const openForge = useGameStore((s) => s.openForge);

  const pendingLanding = useGameStore((s) => s.pendingLanding);
  // Une séquence d'effet d'objet en cours (choix de case, d6, cible...) bloque le dé.
  const pendingActions = useGameStore((s) => s.pendingActions);
  const showChargePicker = useGameStore((s) => s.showChargePicker);
  const showTargetPicker = useGameStore((s) => s.showTargetPicker);
  const showDuelChoice = useGameStore((s) => s.showDuelChoice);
  // « Hacking » : le tour piraté s'auto-résout (cinématique HUD) → dé verrouillé.
  const hackOverlay = useGameStore((s) => s.hackOverlay);
  // VISUEL du dé forgeable : dès que l'extension Forge OU Métiers est active, TOUT
  // le monde (même un non-forgeron dont le dé a été forgé par un autre) voit le dé
  // avec ses faces personnalisables. Le CLIC pour ouvrir la forge, lui, reste
  // réservé à celui qui peut forger (métier forgeron, ou Métiers inactive).
  const dieVisualOn = useGameStore((s) => extOn(s.extensions, 'forge') || metierActive(s.extensions));
  const canOpenForge = useGameStore((s) => craftEnabledFor(s.extensions, s.teams[s.currentTeam], 'forge'));
  const disabled = rolling || finished || awaitingChoice || showQuestion || showEvent || pendingLanding || showDiceModal || !!pendingActions || !!showChargePicker || !!showTargetPicker || !!showDuelChoice || !!hackOverlay;
  const team = teams[currentTeam];
  const faces = dieVisualOn && team ? getDieFaces(team) : null;
  // Faces bénies/maudites (Magie) : marques du dé de l'équipe ACTIVE (badge ✨/☠️).
  const magicOn = useGameStore((s) => extOn(s.extensions, 'magic'));
  const faceMods = magicOn && team ? team.faceMods : null;
  const ctx = { diceValue, showQuestion, rolling, showEvent, awaitingChoice, finished, pendingLanding, pendingActions };
  const canRelance = team?.powers?.relance?.charges > 0 && canUsePowerInContext('relance', ctx);

  const handleRoll = () => {
    rollDice(); // le son de dé est joué par la cérémonie (DiceRollModal)
  };

  return {
    rolling, diceValue, usePower, openForge, pendingLanding, dieVisualOn, canOpenForge, disabled,
    team, faces, faceMods, canRelance, handleRoll,
  };
}
