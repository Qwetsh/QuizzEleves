// Relie un lieu en 3D à React : `ouvert` et `jeu` viennent du hook partagé avec la fenêtre classique.
// Le composant ne dessine rien d'autre qu'un repère, qui dit si l'on a le droit de toucher : il hérite
// du `pointer-events` posé autour des fenêtres (en ligne, seul le joueur dont c'est le tour agit).
import { useEffect, useRef } from 'react';
import { useScene } from '../pont';
import './theatre.css';

export default function Ecran({ D, ouvert, jeu, fermer, arg, echec }) {
  const scene = useScene(); const theatre = scene?.theatre; const repere = useRef(null);
  const vif = useRef({}); vif.current = { jeu, fermer, arg, echec };
  useEffect(() => {
    if (!theatre || !ouvert) return undefined; const v = vif.current;
    theatre.demander({ D, jeu: v.jeu, arg: v.arg, fermer: v.fermer && (() => vif.current.fermer?.()), echec: (e) => vif.current.echec?.(e) });
    return () => theatre.laisser(D);
  }, [theatre, ouvert, D]);
  useEffect(() => { if (theatre && ouvert) { theatre.donner(D, jeu, fermer && (() => vif.current.fermer?.())); theatre.sourd(repere.current && getComputedStyle(repere.current).pointerEvents === 'none'); } });
  return <i ref={repere} hidden />;
}
