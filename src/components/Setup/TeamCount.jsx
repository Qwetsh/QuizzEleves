import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import '../../styles/menu.css';

// Nombre d'équipes : rangée de grosses touches 2→6 (accordée à la console).
export default function TeamCount() {
  const T = useT();
  const nbTeams = useGameStore((s) => s.nbTeams);
  const setNbTeams = useGameStore((s) => s.setNbTeams);

  return (
    <div className="cu-nb">
      <span>{T('setup.teamsInPlay', { n: nbTeams })}</span>
      <span className="cu-choix">
        {[2, 3, 4, 5, 6].map((n) => (
          <button key={n} type="button" aria-pressed={n === nbTeams} onClick={() => setNbTeams(n)}>{n}</button>
        ))}
      </span>
    </div>
  );
}
