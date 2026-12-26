// L'autel du scribe en 3D : même état et mêmes commandes que la fenêtre classique (useAutel), en ligne comme hors ligne.
import { useAutel } from '../../components/Modals/useAutel';
import Ecran from './useEcran';
import autel from './autel';

export default function Autel3D({ dock = null, echec }) {
  const a = useAutel(dock);
  return <Ecran D={autel} ouvert={!!a.show && !!a.team} jeu={a} fermer={a.close} echec={echec} />;
}
