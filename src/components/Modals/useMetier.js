// Logique du choix de métier, commune aux deux habillages (fenêtre classique et îlots du
// Monde 3D) : qui choisit, les trois métiers dans la langue du jeu, le choix lui-même.
// NON refusable et DÉFINITIF : aucune action de fermeture n'est fournie, c'est voulu. La
// fenêtre se ferme seule quand le store enregistre le métier, choisi ici ou au téléphone.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { METIERS, metierName, metierTagline, metierDesc } from '../../logic/metier';

// Les trois métiers, textes déjà traduits. L'id est celui de l'extension d'artisanat
// débloquée : 'forge' | 'alchemy' | 'enchant'.
export const metiersAffiches = (lang) => METIERS.map((m) => ({
  id: m.id, icon: m.icon, color: m.color,
  nom: metierName(m, lang), accroche: metierTagline(m, lang), desc: metierDesc(m, lang),
}));

export function useMetier() {
  const T = useT();
  const show = useGameStore((s) => s.showMetierPicker);
  const team = useGameStore((s) => s.teams[s.currentTeam]);
  const chooseMetier = useGameStore((s) => s.chooseMetier);

  return {
    ouvert: !!(show && team),
    team,
    metiers: metiersAffiches(T.lang),
    titre: team ? T('modal.metier.title', { emoji: team.emoji, name: team.name }) : '',
    consigne: T('modal.metier.choose'),
    verrou: T('modal.metier.locked'),
    // En ligne, le miroir remplace `chooseMetier` par un envoi à l'hôte : même appel partout.
    choisir: (id) => chooseMetier(id),
  };
}
