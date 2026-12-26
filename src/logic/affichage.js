// Affichage du plateau choisi sur CET appareil : 'classique' (plateau peint), 'beau' ou
// 'allege' (Monde 3D). Rangé à part de la sauvegarde et de l'instantané en ligne : une
// même partie peut être vue en 3D au tableau et en classique sur un petit ordinateur.
const CLE = 'curioscope-affichage';
export const AFFICHAGES = ['classique', 'beau', 'allege'];

export function lireAffichage() {
  try {
    const v = localStorage.getItem(CLE);
    return AFFICHAGES.includes(v) ? v : 'classique';
  } catch { return 'classique'; }
}

export function retenirAffichage(v) {
  try { localStorage.setItem(CLE, v); } catch { /* rangement interdit : valable jusqu'à la fermeture */ }
}
