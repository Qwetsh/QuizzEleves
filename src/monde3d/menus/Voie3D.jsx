// Choix de voie d'un pouvoir (niveaux 5 et 10) : trois parchemins posés sur la table. Mêmes règles que la
// fenêtre classique : on ne peut pas refuser, le choix est définitif. S'ouvre au-dessus de l'échoppe.
import { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { locName, locDesc } from '../../i18n/content';
import { POWERS } from '../../data/powers';
import { specOptionsFor } from '../../logic/powerEffects';
import '../hud/habit.css';
import './voie.css';

export default function Voie3D() {
  const T = useT(); const boite = useRef(null);
  const choix = useGameStore((s) => s.showSpecPicker); const chooseSpec = useGameStore((s) => s.chooseSpec); const team = useGameStore((s) => s.teams[s.showSpecPicker?.teamIdx]);
  const O = choix ? POWERS[choix.powerKey] : null;
  useEffect(() => {
    if (!O) return undefined; const avant = document.activeElement; boite.current?.querySelector('button')?.focus({ preventScroll: true });
    return () => { if (avant?.isConnected) avant.focus?.({ preventScroll: true }); };
  }, [O]);
  if (!O) return null;
  const palier = choix.slot === 'spec10' ? 10 : 5;
  const touche = (e) => { // Tab et flèches tournent entre les trois parchemins
    const pas = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Tab: e.shiftKey ? -1 : 1 }[e.key]; if (!pas) return;
    e.preventDefault(); const L = [...boite.current.querySelectorAll('button')]; L[(L.indexOf(document.activeElement) + pas + L.length) % L.length]?.focus();
  };
  return (
    <div className="voie3 habit" role="dialog" aria-modal="true" aria-labelledby="voie3-titre" ref={boite} onKeyDown={touche}>
      <h2 id="voie3-titre" className="plaque">{T('m3d.voie.titre', { nom: locName(O), n: palier })}</h2>
      <span className="gemme" data-pouvoir={choix.powerKey} aria-hidden="true" />
      <p className="consigne">{T('m3d.voie.consigne', { equipe: `${team?.emoji || ''} ${team?.name || ''}`.trim() })}</p>
      <div className="voies">
        {specOptionsFor(choix.powerKey, choix.slot).map((o, i) => (
          <button key={o.key} type="button" className="parchemin" style={{ '--i': i }} onClick={() => chooseSpec(o.key)}>
            <span className="signe" aria-hidden="true">{o.icon}</span><b>{locName(o)}</b><span>{locDesc(o)}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
