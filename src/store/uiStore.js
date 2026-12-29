// Petit store d'UI TRANSITOIRE (non persisté, hors gameStore) : pilote la fiche
// d'info flottante « façon BG3 » partagée par le HUD (effets) et le journal
// (mots-clés cliquables). Garder ça hors de gameStore évite de polluer la
// sauvegarde et les re-rendus du jeu.
import { create } from 'zustand';
import { lireAffichage, retenirAffichage, AFFICHAGES } from '../logic/affichage.js';

// info = { anchorId, descriptor, rect, pinned } | null
//   descriptor : soit { type:'item'|'power'|'set'|'subject'|'term', key }
//                soit { type:'effect', name, desc, icon, color, lines? } (effet HUD ad hoc)
//   pinned : ouverte au clic (reste jusqu'au clic extérieur) vs survol (suit la souris)
export const useUiStore = create((set, get) => ({
  info: null,
  openInfo: (info) => set({ info }),
  closeInfo: () => set({ info: null }),

  // Affichage du plateau sur cet appareil ('classique' | 'beau' | 'allege' ; « beau » par défaut, voir logic/affichage).
  affichage: lireAffichage(),
  setAffichage: (v) => {
    if (!AFFICHAGES.includes(v)) return;
    retenirAffichage(v);
    set({ affichage: v });
  },
  // Voies que donneraient les thèmes posés dans le Curioscope : leurs îles se fabriquent d'avance.
  sujetsPoses: [],
  setSujetsPoses: (l) => set({ sujetsPoses: l }),
  // Duels lancés depuis le menu : on y revient après chacun.
  duelsLibres: false,
  setDuelsLibres: (v) => set({ duelsLibres: !!v }),
  // « Explorer » : les îles de la cassette que l'on visite ([{ modele, nom }]), ou null.
  visite: null,
  setVisite: (iles) => set({ visite: iles?.length ? iles : null }),
  // Le Monde 3D ou son tableau de bord a échoué : on est revenu au classique, un avis le dit.
  panne3d: false,
  setPanne3d: (v) => { if (v) get().setAffichage('classique'); set({ panne3d: !!v }); },
  // Vrai tant que le Monde 3D n'est pas prêt : un écran de chargement couvre le jeu, ses fenêtres
  // ne s'ouvrent pas et les bots attendent. `avancePlateau` va de 0 à 1.
  plateauEnAttente: false,
  avancePlateau: 0,
  setPlateauEnAttente: (v) => set({ plateauEnAttente: !!v, avancePlateau: 0 }),
  setAvancePlateau: (k) => set({ avancePlateau: k }),
}));
