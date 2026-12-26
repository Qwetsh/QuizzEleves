import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { Etiqueteuse, Touche } from './console/Pieces';

// Nombre d'équipes : rangée de touches liées, de 2 à 6.
export default function TeamCount() {
  const T = useT();
  const nbTeams = useGameStore((s) => s.nbTeams);
  const setNbTeams = useGameStore((s) => s.setNbTeams);
  return (
    <div className="rg rg-nb">
      <Etiqueteuse>{T('setup.teamsInPlay', { n: nbTeams }).replace(' — ', ' : ')}</Etiqueteuse>
      <div className="rg-touches">
        {[2, 3, 4, 5, 6].map((n) => <Touche key={n} on={n === nbTeams} onClick={() => setNbTeams(n)}>{n}</Touche>)}
      </div>
    </div>
  );
}
