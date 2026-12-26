// Le lancer de dé du tour : chronologie et nombre de cases, communs aux deux habillages.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { extOn } from '../../extensions/registry';
import { metierActive } from '../../logic/metier';
import { getDieFaces, faceEffects, clampFaceValue } from '../../logic/forge';
import { FORGE_EFFECTS } from '../../logic/forgeEffects';
import { buffValue, getEffectValue } from '../../logic/itemEffects';
import { soundDice } from '../../logic/sounds';

export function useLancer() {
  const showDiceModal = useGameStore((s) => s.showDiceModal);
  const diceValue = useGameStore((s) => s.diceValue);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  // Visuel forgeable pour TOUT le monde dès que Forge OU Métiers est active (un
  // non-forgeron peut avoir un dé forgé par un autre via la prestation de forgeage).
  const dieVisualOn = useGameStore((s) => extOn(s.extensions, 'forge') || metierActive(s.extensions));
  const magicOn = useGameStore((s) => extOn(s.extensions, 'magic'));
  const completeDiceRoll = useGameStore((s) => s.completeDiceRoll);

  const [phase, setPhase] = useState('intro');

  const team = teams[currentTeam];
  // Forge : le dé montre les faces forgées ; la face tirée (slot = diceValue)
  // donne la VALEUR de déplacement et l'effet à révéler (≠ adresse du slot).
  const faces = dieVisualOn && team ? getDieFaces(team) : null;
  // Faces bénies/maudites (Magie) : badges ✨/☠️ visibles pendant la cérémonie.
  const faceMods = magicOn && team ? team.faceMods : null;
  const landed = faces && diceValue ? faces[((diceValue - 1) % 6 + 6) % 6] : null;
  // Cases réellement parcourues = valeur de face (bornée) + bonus de dé − malus de
  // dé, plancher 0 — IDENTIQUE à handleDiceResult, pour ne pas annoncer un nombre
  // de cases différent du déplacement effectif quand un buff/passif est actif.
  const faceVal = landed ? clampFaceValue(landed.value) : diceValue;
  const moveVal = team
    ? Math.max(0, faceVal + buffValue(team, 'diceBonus') - getEffectValue(team, 'diceMalus'))
    : faceVal;
  const landedIcons = faceEffects(landed).map((e) => FORGE_EFFECTS[e.type]?.icon).filter(Boolean);

  useEffect(() => {
    if (!showDiceModal) return;
    setPhase('intro');
    const timers = [];
    timers.push(setTimeout(() => { setPhase('rolling'); soundDice(); }, 350));
    timers.push(setTimeout(() => setPhase('reveal'), 350 + 1200));
    timers.push(setTimeout(() => setPhase('outro'), 350 + 1200 + 1100));
    timers.push(setTimeout(() => completeDiceRoll(), 350 + 1200 + 1100 + 280));
    return () => timers.forEach(clearTimeout);
    // `diceValue` dans les deps : une Relance (face Forge) change la valeur en
    // gardant la modale ouverte → la timeline d'animation redémarre (re-spin).
  }, [showDiceModal, diceValue]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ouvert: !!(showDiceModal && team && diceValue), team, diceValue, faces, faceMods, landed, moveVal, faceVal, landedIcons, phase, montre: phase === 'reveal' || phase === 'outro' };
}
