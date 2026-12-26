// Prend de l'avance sur l'ouverture du plateau en 3D, quand cet affichage est choisi : on télécharge
// son code dès le menu, puis on fabrique le monde pendant le choix des pouvoirs, ou devant le menu
// si une partie sauvegardée attend. Rien en classique.
import { useEffect, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useUiStore } from '../../store/uiStore';
import { loadGame } from '../../store/persistence';

const charger = () => import('../../monde3d/preparation');

/** La partie que « Reprendre » ouvrirait, ou null. */
function sauvegarde() {
  const s = loadGame();
  return s?.phase === 'game' && s.board && Array.isArray(s.teams) && s.teams.length ? { ...useGameStore.getState(), ...s } : null;
}

export default function AvancePlateau() {
  const phase = useGameStore((s) => s.phase);
  const board = useGameStore((s) => s.board);
  const affichage = useUiStore((s) => s.affichage);
  const voulu = affichage !== 'classique';
  const faite = useRef(null); // le module, une fois demandé

  useEffect(() => {
    if (!voulu || phase === 'game') return undefined;
    const t = setTimeout(() => { charger().catch(() => {}); import('../../monde3d/Monde3D').catch(() => {}); }, 2500);
    return () => clearTimeout(t);
  }, [voulu, phase]);

  useEffect(() => {
    if (voulu && phase === 'game') return undefined; // Monde3D prend le relais
    const lire = phase === 'powerSelect' && board ? useGameStore.getState : phase === 'home' ? sauvegarde : null;
    if (!voulu || !lire || phase === 'home') faite.current?.then((p) => p.abandonner()).catch(() => {}); // ce qui était en route ne servira pas
    if (!voulu || !lire) return undefined;
    let vivant = true;
    const t = setTimeout(() => { // l'écran s'installe d'abord
      const s = lire(); if (!s) return;
      faite.current = charger(); faite.current.then((p) => { if (vivant) p.preparer(s, affichage === 'allege'); }).catch(() => {});
    }, phase === 'home' ? 3500 : 1200);
    return () => { vivant = false; clearTimeout(t); };
  }, [voulu, phase, board, affichage]);
  return null;
}
