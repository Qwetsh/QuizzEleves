// Un écran du jeu affiché DANS la télé : réglages, joueurs, duels, petites fenêtres.
// La caméra s'approche tant qu'il est ouvert (Decor.approcher) : l'image devient assez
// grande pour tout lire, et l'on reste dans la chambre.
// Petit écran : la télé y serait illisible, son image prend donc tout l'écran.
import { useLayoutEffect } from 'react';
import '../../styles/tele.css';
import '../../styles/menu.css';
import { Picto } from '../Menu/Picto';
import { useScene } from '../Menu/useScene';
import { Dans, useChambre } from './Decor';

// La caméra s'approche tant que l'écran qui l'appelle est affiché.
export function useApproche(barre) {
  const { approcher, gresiller } = useChambre();
  useLayoutEffect(() => { gresiller(200); return approcher(barre ? 'barre' : 'plein'); }, [approcher, gresiller, barre]);
}

// Surface de conception (px) d'un écran de télé : 20 px ≈ 16 px sur un tableau de 1280.
const FORME_TELE = [1100, 'std'];

/**
 * @param {boolean} fenetre  petite fenêtre : on voit encore l'image de la télé derrière
 * @param {boolean} barre    la barre du haut reste affichée : la télé se place dessous
 * @param {{titre, onTitre?, onRetour, outils?}} entete  titre et retour, dans l'écran
 */
export default function EcranTele({ fenetre = false, barre = false, entete, className = '', children }) {
  const { etroit } = useChambre();
  const { ref, scene, style } = useScene(etroit ? undefined : FORME_TELE);
  useApproche(barre);
  const classes = ['cu-root', 'tv', fenetre && 'tv--fenetre', etroit && 'tv--etroit', etroit && !barre && 'tv--seul', className].filter(Boolean).join(' ');
  return (
    <Dans lieu={etroit ? 'dessus' : 'ecran'}>
      <div className={classes} ref={ref}>
        <div className={`cu-scene tv-scene ${scene.mode}`} style={style}>
          {entete && (
            <header className="tv-tete">
              <button type="button" className="tv-retour" onClick={entete.onRetour}><Picto n="back" />Retour</button>
              <h2 onClick={entete.onTitre}>{entete.titre}</h2>
              {entete.outils}
            </header>
          )}
          {children}
        </div>
      </div>
    </Dans>
  );
}
