// Un objet en 3D dans une fenêtre de tour : cet élément vide lui réserve sa place, instants.js le peint dessous, sur la toile du monde.
// Rien d'opaque ne doit donc se trouver derrière. `v` : ses réglages, relus à chaque image. `rang` : décalage de l'arrivée.
import { useLayoutEffect, useRef } from 'react';
import { demander, rendre, volumes } from './registre';

export default function Volume({ genre, v = {}, className = '', style }) {
  const ref = useRef(null); const numero = useRef(0);
  useLayoutEffect(() => { numero.current = demander(ref.current, genre, v); return () => rendre(numero.current); }, [genre]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { const d = volumes.get(numero.current); if (d) d.v = v; });
  return <i ref={ref} className={`volume ${className}`} style={style} aria-hidden="true" />;
}
