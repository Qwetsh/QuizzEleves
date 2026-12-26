// Résolution du tour piraté (événement Hacking) : ~4,5 s de « tour perdu » puis on enchaîne.
// Monté par le tableau de bord affiché, classique ou Monde 3D : un seul des deux à la fois.
import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';

export function useTourPirate() {
  const hackOverlay = useGameStore((s) => s.hackOverlay);
  const endHackedTurn = useGameStore((s) => s.endHackedTurn);

  useEffect(() => {
    if (!hackOverlay) return undefined;
    const id = setTimeout(() => endHackedTurn(), 4500);
    return () => clearTimeout(id);
  }, [hackOverlay, endHackedTurn]);
}
