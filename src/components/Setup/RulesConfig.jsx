// Règles de partie (Setup). Pour l'instant : duels forcés on/off.
//  - OFF (défaut) : l'équipe qui arrive sur une case occupée CHOISIT de défier
//    (et qui) ou de jouer la case normalement.
//  - ON : duel automatique avec l'adversaire présent (comportement historique).
// NB : la « manette téléphone » n'est PAS ici : c'est un MODE DE JEU, choisi à
// l'accueil (il pilote phoneController).
import { useGameStore } from '../../store/gameStore';
import { EVENT_IMG } from '../../data/eventAssets';
import { useT } from '../../i18n';
import { Bascule, Etiqueteuse, sansEmoji } from './console/Pieces';

export default function RulesConfig() {
  const T = useT();
  const forcedDuels = useGameStore((s) => s.forcedDuels);
  const setForcedDuels = useGameStore((s) => s.setForcedDuels);
  return (
    <div className="rg rg-regles">
      <div className="rg-tele rg-tele--duel"><div style={{ backgroundImage: `url("${EVENT_IMG.duel}")` }} /></div>
      <div className="rg-module">
        <Etiqueteuse>{sansEmoji(T('setup.duelRules'))}</Etiqueteuse>
        <button type="button" className="rg-levier" aria-pressed={forcedDuels} onClick={() => setForcedDuels(!forcedDuels)}>
          <Bascule on={forcedDuels} grande /><b>{T('setup.forcedDuels')}</b>
        </button>
        <p className="rg-lcd rg-lcd--texte" role="status">{forcedDuels ? T('setup.forcedDuelsOn') : T('setup.forcedDuelsOff')}</p>
      </div>
    </div>
  );
}
