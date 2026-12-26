// L'arrivée : le vainqueur sur la plus haute marche, sa coupe, les confettis, et le classement sur un parchemin.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { soundVictory } from '../../logic/sounds';
import { OFFLINE } from '../../logic/offline';
import { finalRanking, winnerIndex } from '../../logic/finalRanking';
import { analyseUrl } from '../../components/Modals/VictoryModal';
import Portrait from '../hud/Portrait';
import { image } from '../hud/images';
import Cadre, { net } from './Cadre';
import Volume from './Volume';
import { heroDe } from './Equipe';

export default function Victoire3D() {
  const T = useT(); const fini = useGameStore((s) => s.finished); const teams = useGameStore((s) => s.teams); const actif = useGameStore((s) => s.currentTeam); const reset = useGameStore((s) => s.reset); const plateau = useGameStore((s) => s.board); const [ferme, setFerme] = useState(false); const gagne = teams[winnerIndex({ teams, currentTeam: actif, board: plateau })];
  useEffect(() => { if (fini && !ferme) soundVictory(); }, [fini, ferme]);
  if (!fini || ferme || !gagne) return null; const L = finalRanking({ teams, currentTeam: actif, board: plateau }); const marches = L.slice(0, 3);
  return (
    <Cadre nom="victoire" voile={0.62} titre={T('modal.victory.title')} sous={<><b>{gagne.name}</b> {T('modal.victory.wins')}</>}>
      <Volume genre="confettis" className="pluie" v={{ sec: true }} />
      <div className="arrivee">
        <Volume genre="podium" className="scene" v={{ equipes: marches.map(heroDe) }} />
        <section className="parchemin classement"><h3>{T('modal.victory.ranking')}</h3><ol>{L.map((t, i) => (
          <li key={t.name + i} style={{ '--c': t.color }}><b className="rg">{i + 1}</b><span className="rond"><Portrait team={t} /></span><b>{t.name}</b><span className="juste" title={T('game.stat.correct')}>{t.correct}</span><span className="faux" title={T('game.stat.wrong')}>{t.wrong}</span><span className="sous-or"><img src={image('piece')} alt="" />{t.money}</span></li>))}</ol></section>
      </div>
      <footer><button type="button" className="bouton" onClick={reset}>{net(T('modal.victory.newGame'))}</button><button type="button" className="bouton sombre" onClick={() => setFerme(true)}>{T('modal.victory.reviewBoard')}</button>{!OFFLINE && <button type="button" className="bouton sombre" onClick={() => window.open(analyseUrl(), '_blank', 'noopener')}>{net(T('modal.victory.analysis'))}</button>}</footer>
    </Cadre>
  );
}
