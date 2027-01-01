// Graver un parchemin sur une pièce portée.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { ITEMS, SLOTS } from '../../data/items';
import { itemKeyOf } from '../../logic/itemEffects';
import { cellKey } from '../../store/itemHandlers';
import { locName, locDesc } from '../../i18n/content';
import Cadre from './Cadre';
import Volume from './Volume';
import ObjetChoix from './ObjetChoix';

export default function Enchant3D() {
  const T = useT(); const choix = useGameStore((s) => s.showEnchantPicker); const team = useGameStore((s) => s.teams[s.currentTeam]); const graver = useGameStore((s) => s.chooseEnchantSlot); const annuler = useGameStore((s) => s.cancelEnchant);
  const parchemin = choix && ITEMS[cellKey(team?.bag?.[choix.bagIndex])]; if (!parchemin) return null;
  const pieces = (choix.slots || []).map((slot) => [slot, itemKeyOf(team.equipment?.[slot])]).filter(([, k]) => ITEMS[k]);
  return (
    <Cadre nom="enchant" titre={locName(parchemin)} sous={locDesc(parchemin)} fermer={annuler}>
      <Volume genre="rouleau" className="scene" />
      <div className="bas"><p className="consigne">{T('modal.enchant.onWhich')}</p><div className="etal" style={{ '--col': Math.min(6, pieces.length), '--colv': Math.min(3, pieces.length) }}>{pieces.map(([slot, k], i) => <ObjetChoix key={slot} cle={k} rang={i} sous={locName(SLOTS[slot])} bref choisir={() => graver(slot)} />)}</div><button type="button" className="bouton sombre" onClick={annuler}>{T('common.cancel')}</button></div>
    </Cadre>
  );
}
