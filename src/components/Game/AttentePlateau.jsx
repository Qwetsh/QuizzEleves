// Écran de chargement du Monde 3D : il couvre TOUT le jeu, du téléchargement à la première image.
// Le plateau classique et ses fenêtres ne se voient donc jamais en attendant. Si l'attente devient
// anormale (connexion coupée…), on propose le plateau classique ; il ne s'ouvre jamais tout seul.
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useUiStore } from '../../store/uiStore';
import { useT } from '../../i18n';

const TROP_LONG = 40000;

export default function AttentePlateau() {
  const T = useT();
  const avance = useUiStore((s) => s.avancePlateau);
  const setAffichage = useUiStore((s) => s.setAffichage);
  const [long, setLong] = useState(false);
  useEffect(() => { const t = setTimeout(() => setLong(true), TROP_LONG); return () => clearTimeout(t); }, []);
  return createPortal(
    <div className="m3d-attente" role="status">
      <i className="m3d-navire" aria-hidden="true" />
      <strong>{T('game.world3dOpening')}</strong>
      <div className="m3d-barre"><i style={{ width: `${6 + avance * 94}%` }} /></div>
      {long && <p>{T('game.world3dLongWait')} <button type="button" onClick={() => setAffichage('classique')}>{T('game.world3dUseClassic')}</button></p>}
    </div>, document.body);
}
