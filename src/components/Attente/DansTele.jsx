// Pose une salle d'attente dans l'écran de la télé de la chambre ; la caméra s'approche.
// Petit écran : la salle prend toute la place (sous la barre du jeu, s'il y en a une).
import { Dans, useChambre } from '../Chambre/Decor';
import { useApproche } from '../Chambre/EcranTele';

export default function DansTele({ barre = false, children }) {
  const { etroit } = useChambre();
  useApproche(barre);
  const classe = !etroit ? 'sa-chambre' : barre ? 'sa-chambre sa-etroit' : 'sa-chambre sa-etroit sa-seul';
  return <Dans lieu={etroit ? 'dessus' : 'ecran'}><div className={classe}>{children}</div></Dans>;
}
