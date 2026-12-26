// TABLEAU DE BORD DU MONDE 3D : même rôle que la colonne de droite et la bande du bas du
// classique, avec les pièces sculptées de la maquette posées au bord du monde. Il lit le store
// et lance les mêmes actions ; les règles « qui peut agir » viennent de GameLayout.
import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import { isBot } from '../../logic/botBrain';
import { useT } from '../../i18n';
import { useDe } from '../../components/Game/useDe';
import { usePouvoirs } from '../../components/Game/Sidebar/usePouvoirs';
import { useTourPirate } from '../../components/Game/useTourPirate';
import { Bulles } from './bulle';
import Equipes from './Equipes';
import Piratage from './Pirate';
import Traversee from './Traversee';
import Ceinture from './Ceinture';
import De from './De';
import Objets from './Objets';
import Boussole from './Boussole';
import { Fil, Journal } from './Journal';
import './habit.css';
import './hud.css';
import './de.css';
import './telephone.css';

// Ce que fait l'équipe, en deux mots au-dessus de son nom
function useEtat(aMoi) {
  const T = useT(); const S = useGameStore; const bot = S((s) => isBot(s.teams?.[s.currentTeam]));
  const fini = S((s) => s.finished); const pirate = S((s) => !!s.hackOverlay); const marche = S((s) => !!s.movePath?.length); const roule = S((s) => s.rolling || !!s.showDiceModal); const voie = S((s) => !!s.awaitingChoice); const question = S((s) => s.showQuestion); const pose = S((s) => !!s.pendingLanding); const evenement = S((s) => !!s.showEvent);
  if (fini) return T('game.hud.over'); if (pirate) return T('game.hud.lostTurn');
  if (roule) return T('game.diceSpinning'); if (question) return question.answerRevealed ? T('game.hud.answered') : T('game.hud.answering');
  if (evenement) return T('game.tile.event'); if (voie && !marche) return T('game.hud.choosing'); if (marche || pose) return T('game.onTheWay');
  if (bot) return T('game.hud.botTurn'); return aMoi ? T('game.yourTurn') : T('game.hud.theirTurn');
}

export default function Hud3D({ turnUi, onlineMode, aMoi, isFs, toggleFs }) {
  const T = useT(); useTourPirate(); const D = useDe(); const P = usePouvoirs(); const etat = useEtat(aMoi);
  const attente = useUiStore((s) => s.plateauEnAttente); const question = useGameStore((s) => !!s.showQuestion);
  const [nu, setNu] = useState(false); const [journal, setJournal] = useState(false);
  // Hors de son tour, ou pendant celui d'un bot : on regarde, on ne touche pas
  const sourd = turnUi?.pointerEvents === 'none';
  return (
    <div className={`hud3 habit${attente ? ' attente' : ''}${question ? ' en-question' : ''}${nu ? ' nu' : ''}`}>
      {/* Interface cachée : tout reste monté (le suivi sur téléphone continue), seul ce bouton se voit */}
      {nu && <button type="button" className="montrer bouton sombre" onClick={() => setNu(false)}>{T('game.hud.show')}</button>}
      <Bulles>
        <Equipes etat={etat} />
        <Piratage />
        <Traversee />
        <div className={`gestes${sourd ? ' sourd' : ''}`}>
          <Ceinture P={P} D={D} />
          {!question && <De D={D} P={P} />}
          {!onlineMode && <Objets gele={!!D.disabled} />}
        </div>
        <Boussole journal={journal} setJournal={setJournal} cacher={() => setNu(true)} isFs={isFs} toggleFs={toggleFs} onlineMode={onlineMode} />
        {journal && !question ? <Journal fermer={() => setJournal(false)} /> : <Fil ouvrir={() => setJournal(true)} />}
      </Bulles>
    </div>
  );
}
