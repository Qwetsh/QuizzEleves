// Passerelle entre la scène 3D (montée dans le cadre du plateau) et le tableau de bord, posé
// ailleurs dans la page : les vues, le zoom et le cadrage pendant une question passent par ici.
import { useSyncExternalStore } from 'react';

let scene = null; const abonnes = new Set();
export function poserScene(s) { scene = s; for (const f of abonnes) f(); }
const abonner = (f) => { abonnes.add(f); return () => abonnes.delete(f); };
export const useScene = () => useSyncExternalStore(abonner, () => scene);
