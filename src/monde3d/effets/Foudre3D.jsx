// Foudre, bouclier, piège, renvoi, téléportation : joués dans le monde, sur le pion. Mêmes durées que l'habillage classique pour le jeu.
import { useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useScene } from '../pont';
import { calme } from './cibles';

const DUREE = { lightning: 750, shield: 600, trap: 920, reflect: 780, warp: 640 };
export default function Foudre3D() {
  const vfx = useGameStore((s) => s.vfx); const clearVfx = useGameStore((s) => s.clearVfx); const scene = useScene();
  useEffect(() => {
    if (!vfx || !DUREE[vfx.type]) return undefined;
    try { scene?.effets.jouer(vfx.type, vfx.teamIndex); } catch (e) { console.error('[effets]', e); }
    const t = setTimeout(() => clearVfx(), calme() ? 380 : DUREE[vfx.type]); return () => clearTimeout(t);
  }, [vfx?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}
