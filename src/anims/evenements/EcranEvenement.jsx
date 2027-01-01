// L'écran d'un événement : un boîtier, une vitre, et l'animation de l'événement qui tourne dedans.
// habit : 'hud' (fenêtre classique, cadre sci-fi) · 'or' (téléphone, cadre doré) · 'nu' (vitre seule).
import { useEffect, useRef, useState } from 'react';
import { animerToile, chargerScene, sceneEnCache } from './moteur';
import './ecran.css';

export default function EcranEvenement({ cle, icone, couleur, habit = 'hud', fige = null, vitesse = 1, className = '', style }) {
  const toile = useRef(null);
  const [vue, setVue] = useState(() => ({ cle, scene: sceneEnCache(cle) }));
  const scene = vue.cle === cle ? vue.scene : null;

  useEffect(() => {
    let vivant = true;
    const s = sceneEnCache(cle);
    if (s) setVue({ cle, scene: s });
    else chargerScene(cle).then((sc) => { if (vivant) setVue({ cle, scene: sc }); });
    return () => { vivant = false; };
  }, [cle]);

  useEffect(() => {
    if (!scene || !toile.current) return undefined;
    return animerToile(toile.current, scene, { opts: { icone, couleur }, fige, vitesse });
  }, [scene, icone, couleur, fige, vitesse]);

  return (
    <div className={`ecr ecr--${habit} ${className}`} style={style}>
      <div className="ecr-boitier">
        <canvas ref={toile} className="ecr-toile" aria-hidden="true" />
        <i className="ecr-verre" aria-hidden="true" />
      </div>
      {habit === 'hud' && <i className="ecr-led" aria-hidden="true" />}
    </div>
  );
}
