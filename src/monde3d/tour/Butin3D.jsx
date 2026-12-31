// Un objet gagné : il tourne dans ses rayons au-dessus de sa fiche. Plusieurs gains s'enchaînent.
import { useGameStore } from '../../store/gameStore';
import { canDriveTurn } from '../../logic/onlineSelf';
import { useT } from '../../i18n';
import { ITEMS, SLOTS } from '../../data/items';
import { locName, locDesc } from '../../i18n/content';
import { itemEffectLines } from '../../logic/effectText';
import { soundClick } from '../../logic/sounds';
import Cadre, { net } from './Cadre';
import Volume from './Volume';
import { teinte } from './ObjetChoix';

const nu = (x) => String(x || '').toLowerCase().replace(/[^\p{L}\p{N}+%-]/gu, '');
export default function Butin3D() {
  const T = useT(); const butin = useGameStore((s) => s.lootReveal); const suivant = useGameStore((s) => s.dismissLoot); const mene = useGameStore(canDriveTurn); const team = useGameStore((s) => s.teams[s.currentTeam]);
  const item = butin && ITEMS[butin.itemKey]; if (!item) return null; const prendre = () => { soundClick(); suivant(); };
  const effets = itemEffectLines(item, { key: butin.itemKey, knownIngredients: team?.knownIngredients || [] }).filter((l) => !nu(locDesc(item)).includes(nu(l))); const genre = item.slot === 'consumable' ? T('modal.loot.consumable') : locName(SLOTS[item.slot]); const reste = butin.rest?.length || 0;
  return (
    <Cadre nom="butin" portail sourd={!mene} titre={net(butin.title) || T('modal.loot.title')} fermer={prendre}>
      <Volume genre="objet" key={`${butin.itemKey}${reste}`} className="scene" v={{ cle: butin.itemKey, couleur: teinte(item) }} />
      <div className="bas">
        <div className="parchemin mot"><h3>{locName(item)}</h3><p className="genre" style={{ '--c': teinte(item) }}>{T(`m3d.tour.rarete.${item.rarity || 'commun'}`)}{genre ? `, ${genre.toLowerCase()}` : ''}</p>{locDesc(item) && <p>{locDesc(item)}</p>}{effets.length > 0 && <ul>{effets.map((l, i) => <li key={i}>{l}</li>)}</ul>}{butin.subtitle && <p className="genre">{butin.subtitle}</p>}</div>
        <button type="button" className="bouton" onClick={prendre}>{T('modal.nice')}</button>
      </div>
    </Cadre>
  );
}
