// Plein écran du téléphone : cache la barre du navigateur, qui mange la place
// des onglets et de la manette. Un navigateur ne l'accepte qu'après un toucher :
// on le demande donc au premier appui de l'élève.
//   - sortie volontaire (geste « retour ») : on n'insiste pas, un petit bouton
//     au bord de l'écran permet d'y revenir ;
//   - sortie subie (écran verrouillé, autre appli) : on le redemande au retour.
// Sans effet à la souris et sur iPhone/iPad (non autorisé, ou avec une croix
// posée sur la page) : rien ne s'affiche alors.
import { useEffect, useRef, useState } from 'react';

const estPlein = () => !!document.fullscreenElement;
const possible = () => !!document.fullscreenEnabled
  && !!window.matchMedia?.('(pointer: coarse)').matches
  && !/iPhone|iPad|iPod|Mac/.test(navigator.platform || '');
const demande = () => {
  // Refus du navigateur : tant pis, le jeu marche aussi avec la barre.
  document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.catch(() => {});
};

export default function PleinEcran({ T }) {
  const [actif] = useState(possible);
  const [quitte, setQuitte] = useState(false); // l'élève en est sorti lui-même
  const refQuitte = useRef(false);

  useEffect(() => {
    if (!actif) return undefined;
    let attente = 0;
    let cache = 0; // dernier passage en arrière-plan
    const note = (v) => { refQuitte.current = v; setQuitte(v); };
    const onClic = (e) => {
      if (estPlein() || refQuitte.current) return;
      // Pas pendant une saisie : le clavier s'ouvre au même moment.
      if (e.target?.closest?.('input, textarea, select')) return;
      demande();
    };
    const onPlein = () => {
      clearTimeout(attente);
      if (estPlein()) { note(false); return; }
      const sortie = Date.now();
      // Verrouiller l'écran fait aussi sortir du plein écran, juste avant ou
      // juste après le passage en arrière-plan : on attend de savoir.
      attente = setTimeout(() => { if (!document.hidden && cache < sortie - 700) note(true); }, 700);
    };
    const onVue = () => { if (document.hidden) cache = Date.now(); };
    window.addEventListener('click', onClic, true);
    document.addEventListener('fullscreenchange', onPlein);
    document.addEventListener('visibilitychange', onVue);
    return () => {
      clearTimeout(attente);
      window.removeEventListener('click', onClic, true);
      document.removeEventListener('fullscreenchange', onPlein);
      document.removeEventListener('visibilitychange', onVue);
    };
  }, [actif]);

  if (!actif || !quitte) return null;
  return (
    <button type="button" className="tl-plein" onClick={demande} aria-label={T('mobile.fullScreen')}>
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
        <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
