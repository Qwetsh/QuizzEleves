// Aiguillage du plateau : classique (SVG peint, par défaut) ou Monde 3D. La 3D n'est
// téléchargée que si on la choisit ; au moindre problème, on retombe sur le classique,
// la partie étant tout entière dans le store.
import { lazy, Suspense, useCallback, useLayoutEffect } from 'react';
import BoardSVG from './BoardSVG';
import AttentePlateau from './AttentePlateau';
import Filet from './Filet';
import { useUiStore } from '../../store/uiStore';
import { useT } from '../../i18n';
import '../../styles/affichage.css';

const Monde3D = lazy(() => import('../../monde3d/Monde3D'));

export default function Plateau() {
  const T = useT();
  const affichage = useUiStore((s) => s.affichage);
  const panne = useUiStore((s) => s.panne3d);
  const setPanne = useUiStore((s) => s.setPanne3d);
  const surPanne = useCallback(() => setPanne(true), [setPanne]);
  const attente = useUiStore((s) => s.plateauEnAttente);
  const setAttente = useUiStore((s) => s.setPlateauEnAttente);
  // L'attente commence AVANT la première image, dès le téléchargement ; Monde3D y met fin quand il est prêt.
  useLayoutEffect(() => {
    if (affichage === 'classique') return undefined;
    setAttente(true); return () => setAttente(false);
  }, [affichage, setAttente]);

  if (affichage === 'classique') {
    return (
      <>
        <BoardSVG />
        {panne && (
          <div className="m3d-avis" role="status">
            {T('game.world3dFailed')}
            <button onClick={() => setPanne(false)}>{T('common.close')}</button>
          </div>
        )}
      </>
    );
  }
  return (
    <>
      <Filet key={affichage} surPanne={surPanne}>
        <Suspense fallback={null}>
          <Monde3D leger={affichage === 'allege'} surPanne={surPanne} />
        </Suspense>
      </Filet>
      {attente && <AttentePlateau />}
    </>
  );
}
