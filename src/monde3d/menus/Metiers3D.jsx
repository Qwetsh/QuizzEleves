// Le choix du métier en 3D : même état et même commande que la fenêtre classique (useMetier).
// Le store ferme le choix dès qu'il est enregistré ; ici le lieu reste ouvert le temps de la
// cérémonie, que le choix vienne de cet écran, d'un téléphone ou d'un adversaire automatique.
import { useCallback, useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { characterById } from '../../data/characters';
import { useMetier } from '../../components/Modals/useMetier';
import Ecran from './useEcran';
import metiers from './metiers';

const MAX = 14000; // au-delà, on rend la main quoi qu'il arrive (onglet caché, animation arrêtée)

export default function Metiers3D({ echec }) {
  const m = useMetier(); const tour = useGameStore((s) => s.currentTeam);
  const [numero, setNumero] = useState(null); // l'équipe que le lieu accompagne jusqu'au bout
  const team = useGameStore((s) => (numero === null ? null : s.teams[numero])) || null;
  const choisi = team?.metier || null; const attend = m.ouvert && !m.team.metier;
  const ouvert = !!team && (!!choisi || (attend && tour === numero));
  if (numero === null ? attend : !ouvert) setNumero(attend ? tour : null);

  const fini = useCallback(() => setNumero(null), []);
  useEffect(() => { if (!choisi) return undefined; const t = setTimeout(fini, MAX); return () => clearTimeout(t); }, [choisi, numero, fini]);

  const jeu = { team, numero, choisi, perso: team ? characterById(team.character) : null, choisir: m.choisir, fini };
  return <Ecran D={metiers} ouvert={ouvert} jeu={jeu} echec={echec} />;
}
