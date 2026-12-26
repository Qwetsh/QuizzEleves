// La forge en 3D : même état et mêmes commandes que l'atelier classique (useForge), en ligne comme hors ligne.
import { useGameStore } from '../../store/gameStore';
import { numeroCible, refusAchat, useForge } from '../../components/Modals/useForge';
import { carte } from './forge/lecture';
import Ecran from './useEcran';
import forge from './forge';

export default function Forge3D({ dock = null, echec }) {
  const f = useForge(dock); const tour = useGameStore((s) => s.currentTeam); const { team, en } = f;
  const vitrine = f.vitrine.slice(0, 6);
  const jeu = {
    team, numero: dock ? dock.teamIdx : tour, or: f.or, reserveMax: f.reserveMax,
    faces: f.faces.map((q, i) => carte(q, i + 1, { en, posee: true })),
    reserve: f.reserve.map((q) => carte(q, numeroCible(q), { en })),
    vitrine: vitrine.map((q) => ({ ...carte(q, numeroCible(q), { en }), cle: q.key })),
    // Raison d'un refus : null ou [clé de texte, valeurs]. Mêmes conditions que le store, qui refuse sans rien dire.
    refus: (i) => { const r = refusAchat(team, vitrine[i]); if (!r) return null; if (r === 'reserve') return ['m3d.forge.reservePleine', { n: f.reserveMax }]; const n = vitrine[i].price - f.or; return n === 1 ? ['m3d.forge.manqueUne'] : ['m3d.forge.manque', { n }]; },
    acheter: f.acheter, forger: (i) => f.forger(i, { son: false }), // les bruits suivent les gestes de la scène
  };
  return <Ecran D={forge} ouvert={f.ouvert} jeu={jeu} fermer={f.fermer} echec={echec} />;
}
