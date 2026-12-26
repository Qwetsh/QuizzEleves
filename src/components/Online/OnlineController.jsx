// Couche « joueur » du client online. Depuis la refonte UX souris, le tour se
// joue DIRECTEMENT sur le plateau (modales interactives + intents via
// onlineMirror, gating par onlineSelf) et la gestion d'équipe vit dans le dock
// privé (OnlinePrivateDock). Il ne reste ici que le DUEL ÉCLAIR : une course
// à deux qui déborde du modèle « équipe active » (le défenseur joue aussi),
// rendue par un overlay dédié — DuelRaceView.
import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { sendIntent, onlineToken } from '../../logic/sessionConfig';
import DuelRaceClassique from './DuelRaceView';
import { aiguiller } from '../Modals/aiguiller';
import CurioPlaceView from '../Fight/CurioPlaceView';
import ChessDuelView from '../Fight/ChessDuelView';
import HackDuelView from '../Fight/HackDuelView';
import WizardDuelView from '../Fight/WizardDuelView';
import MapeventDuelView from '../Fight/MapeventDuelView';

// `host` : monté dans la FENÊTRE DE L'HÔTE (qui est un joueur comme les autres).
// La vue de duel y est sautée : FightModal (plein écran hôte) la rend déjà via
// HostDuelRace.
// En affichage 3D, l'arène (monde3d/duel) porte elle-même les boutons du duelliste.
const DuelRaceView = aiguiller(DuelRaceClassique, () => import('../../monde3d/duel/Relais3D'));

export default function OnlineController({ code, ctrl, host = false }) {
  const teams = useGameStore((s) => s.teams);
  // MÊME résolution de jeton qu'OnlineClient : un lien de test (?token=…&claim=…)
  // a réclamé l'équipe avec le jeton d'URL — lire seulement onlineToken(code)
  // donnerait ownedIdx = -1 (spectateur) et casserait le testeur online.
  const [token] = useState(() => new URLSearchParams(window.location.search).get('token') || onlineToken(code));

  const ownedIdx = (teams || []).findIndex((t) => t && t.token === token);
  if (ownedIdx < 0) return null; // spectateur pur

  // Duel éclair : si je suis un duelliste (attaquant OU défenseur), la vue de
  // duel prend le dessus — même pour le défenseur, dont ce n'est pas le tour.
  const fight = ctrl?.turn?.fight;
  if (!fight || host) return null;
  if (ownedIdx !== fight.attackerIndex && ownedIdx !== fight.defenderIndex) return null;
  // Duel Curioscope (guessr) : je place mon pin sur MA carte — la cible et le
  // pin adverse n'arrivent qu'à la révélation (payload strippé par l'hôte).
  if (fight.curio && fight.phase === 'minigame') {
    return (
      <CurioPlaceView
        fight={fight}
        teams={ctrl.teams}
        mySide={ownedIdx === fight.attackerIndex ? 'attacker' : 'defender'}
        onValidate={(pos) => sendIntent(code, token, 'turnCurioValidate', { x: pos.x, y: pos.y }).catch(() => {})}
        onNext={() => sendIntent(code, token, 'turnCurioNext', {}).catch(() => {})}
      />
    );
  }
  // Duel d'échecs : mon échiquier interactif (mate-in-N). L'hôte arbitre chaque
  // coup ; reward/result gérés par la vue elle-même (comme memory/pkmn).
  if (fight.chess && ['minigame', 'reward', 'result'].includes(fight.phase)) {
    return (
      <ChessDuelView
        fight={fight}
        teams={ctrl.teams}
        myTeamIdx={ownedIdx}
        onMove={(mv) => sendIntent(code, token, 'turnChessMove', { from: mv.from, to: mv.to, promotion: mv.promotion }).catch(() => {})}
        onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
        onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
      />
    );
  }
  // Cyber-duel (hacking) : choix du langage puis remplissage des trous. L'hôte
  // arbitre chaque token ; reward/result gérés par la vue (comme chess/memory).
  if (fight.hack && ['minigame', 'reward', 'result'].includes(fight.phase)) {
    return (
      <HackDuelView
        fight={fight}
        teams={ctrl.teams}
        myTeamIdx={ownedIdx}
        onPickLang={(lang) => sendIntent(code, token, 'turnHackLang', { lang }).catch(() => {})}
        onPick={(tok) => sendIntent(code, token, 'turnHackPick', { token: tok }).catch(() => {})}
        onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
        onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
      />
    );
  }
  // Duel de sorciers (« Priori Incantatem ») : les deux camps répondent à la
  // MÊME question, rai partagé. L'hôte arbitre justesse/vitesse/poussée ;
  // reward/result gérés par la vue (comme chess/hack).
  if (fight.wizard && ['minigame', 'reward', 'result'].includes(fight.phase)) {
    return (
      <WizardDuelView
        fight={fight}
        teams={ctrl.teams}
        myTeamIdx={ownedIdx}
        onHit={(noteId, spellIndex, dt) => sendIntent(code, token, 'turnWizardHit', { noteId, spellIndex, dt }).catch(() => {})}
        onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
        onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
      />
    );
  }
  // Duel « Chroniques de la Terre du Milieu » (lieu → événement) : les deux
  // camps répondent à la carte partagée. L'hôte arbitre justesse/vitesse ;
  // reward/result gérés par la vue (comme chess/hack/wizard).
  if (fight.mapevent && ['minigame', 'reward', 'result'].includes(fight.phase)) {
    return (
      <MapeventDuelView
        fight={fight}
        teams={ctrl.teams}
        myTeamIdx={ownedIdx}
        onAnswer={(choiceId) => sendIntent(code, token, 'turnMapeventAnswer', { choiceId }).catch(() => {})}
        onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
        onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
      />
    );
  }
  return (
    <DuelRaceView
      fight={fight} teams={ctrl.teams} myTeamIdx={ownedIdx}
      onBegin={() => sendIntent(code, token, 'turnFightBegin', {}).catch(() => {})}
      onAnswer={(i) => sendIntent(code, token, 'turnFightAnswer', { index: i }).catch(() => {})}
      onReward={(c) => sendIntent(code, token, 'turnFightReward', { choice: c }).catch(() => {})}
      onClose={() => sendIntent(code, token, 'turnFightClose', {}).catch(() => {})}
    />
  );
}
