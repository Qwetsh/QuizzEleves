// Polices décoratives (grimoire, laboratoire, Nordlys) prises chez Google Fonts.
//
// Elles sont ajoutées APRÈS l'affichage, hors des feuilles de style du jeu : avec
// un @import, un réseau qui refuse Google Fonts (filtre d'établissement) faisait
// échouer la feuille entière, donc le chargement de l'écran : page blanche.
// Ici, un refus laisse simplement la police de repli.
import { OFFLINE } from './offline.js';

export const FEUILLES = [
  'https://fonts.googleapis.com/css2?family=Grenze+Gotisch:wght@500;700&family=Noto+Sans+Runic&display=swap',
  'https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,600&display=swap',
  'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;700;800&family=Cormorant+Garamond:ital,wght@0,600;1,600&family=Nunito:wght@400;600;700;800&display=swap',
];

export function chargerPolicesDecoratives(doc = globalThis.document, horsLigne = OFFLINE) {
  if (horsLigne || !doc) return 0;
  for (const href of FEUILLES) {
    const lien = doc.createElement('link');
    lien.rel = 'stylesheet';
    lien.href = href;
    // « print » : téléchargée sans retenir l'affichage, appliquée une fois arrivée.
    lien.media = 'print';
    lien.onload = () => { lien.media = 'all'; };
    doc.head.append(lien);
  }
  return FEUILLES.length;
}
