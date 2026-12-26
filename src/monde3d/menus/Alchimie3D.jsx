// Le laboratoire en 3D : même état et mêmes commandes que la fenêtre classique (useAlchimie), en ligne comme hors ligne.
// Le mélange et le grimoire viennent de useMarmite ; la scène n'écrit jamais elle-même dans la partie.
import { ITEMS } from '../../data/items';
import { locName } from '../../i18n/content';
import { useAlchimie, useMarmite } from '../../components/Modals/useAlchimie';
import Ecran from './useEcran';
import alchimie from './alchimie';

const nomDe = (cle) => locName(ITEMS[cle]) || cle;
const rarete = (cle) => ITEMS[cle]?.rarity || 'commun';

export default function Alchimie3D({ dock = null, echec }) {
  const atelier = useAlchimie({ dock }); const marmite = useMarmite(atelier);
  const jeu = { ...atelier, ...marmite, nomDe, rarete };
  return <Ecran D={alchimie} ouvert={!!atelier.show && !!atelier.team} jeu={jeu} fermer={atelier.close} echec={echec} />;
}
