// Une fenêtre du jeu, deux habillages : le classique, ou le lieu en 3D quand le Monde 3D est ouvert.
// Le lieu 3D n'est téléchargé que dans cet affichage. S'il échoue, la fenêtre classique reprend la
// main à l'instant : l'état ouvert ou fermé vit dans le store, rien n'est perdu.
// Pendant le chargement du monde, aucune des deux ne s'ouvre : on ne joue pas en classique en attendant.
import { lazy, Suspense, useCallback, useState } from 'react';
import { useUiStore } from '../../store/uiStore';
import Filet from '../Game/Filet';

export function aiguiller(Classique, importer) {
  const Lieu = lazy(importer);
  return function Fenetre(props) {
    const affichage = useUiStore((s) => s.affichage); const attente = useUiStore((s) => s.plateauEnAttente);
    const [rompu, setRompu] = useState(false); const surPanne = useCallback(() => setRompu(true), []);
    if (affichage === 'classique' || rompu) return <Classique {...props} />;
    if (attente) return null;
    return <Filet surPanne={surPanne}><Suspense fallback={null}><Lieu {...props} echec={surPanne} /></Suspense></Filet>;
  };
}
