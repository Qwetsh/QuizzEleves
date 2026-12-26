// Jeu en ligne : les objets de MON équipe, en bas à gauche du monde 3D. Mêmes boutons et mêmes gestes que la
// rangée classique (OnlinePrivateDock décide lesquels existent), avec les pièces sculptées du bandeau.
import { useUiStore } from '../../store/uiStore';
import { useT } from '../../i18n';
import { Etagere } from './Objets';
import './habit.css';
import './hud.css';

const IMAGES = { inventory: 'besace', shop: 'echoppe', forge: 'forge', scribe: 'enchantement', alchemy: 'alchimie', spellTable: 'grimoire', trade: 'troc' };
const COURTS = { inventory: 'game.hud.inventory', shop: 'game.hud.shop' };

export default function Dock3D({ boutons, ouvrir }) {
  const T = useT(); const attente = useUiStore((s) => s.plateauEnAttente);
  const prendre = (cles) => cles.map((cle) => boutons.find((b) => b.key === cle)).filter(Boolean)
    .map((b) => ({ img: IMAGES[b.key], nom: COURTS[b.key] ? T(COURTS[b.key]) : b.label, badge: b.nombre, or: b.or, agir: () => ouvrir(b.key) }));
  return (
    <div className={`hud3 habit dock3${attente ? ' attente' : ''}`}>
      <Etagere objets={prendre(['inventory', 'shop'])} ateliers={prendre(['forge', 'scribe', 'alchemy', 'spellTable'])} suite={prendre(['trade'])} />
    </div>
  );
}
