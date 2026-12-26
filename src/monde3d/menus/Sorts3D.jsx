// La tour des sorts en 3D : même état et mêmes commandes que la fenêtre classique (useTableSorts), en ligne comme hors ligne.
import { useTableSorts } from '../../components/Modals/useTableSorts';
import Ecran from './useEcran';
import sorts from './sorts';

export default function Sorts3D({ dock = null, echec }) {
  const s = useTableSorts(dock);
  return <Ecran D={sorts} ouvert={!!s.show && !!s.team} jeu={s} fermer={s.close} echec={echec} />;
}
