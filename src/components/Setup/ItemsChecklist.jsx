import { useGameStore } from '../../store/gameStore';
import { ITEMS, RARITIES } from '../../data/items';
import { itemImg } from '../../logic/itemAssets';
import { locName, locDesc } from '../../i18n/content';
import { useT } from '../../i18n';
import { Rangee, Touche, Tranche } from './console/Pieces';

const GROUPS = [
  { slot: 'head', label: 'Coiffes', couleur: '#c23a24' },
  { slot: 'body', label: 'Armures', couleur: '#2f6bb8' },
  { slot: 'boots', label: 'Bottes', couleur: '#8a5a2b' },
  { slot: 'feet', label: 'Accessoires', couleur: '#7450b8' },
  { slot: 'consumable', label: 'Consommables', couleur: '#3f9d5a' },
];

// Clés des objets « équipement + consommables purs » (exclut l'alchimie/parchemins,
// gérés dans l'éditeur). Partagé avec Setup (résumé + action « tout cocher »).
export const equipmentItemKeys = () => Object.keys(ITEMS).filter((k) => !ITEMS[k].family);

export default function ItemsChecklist() {
  const T = useT();
  const enabledItems = useGameStore((s) => s.enabledItems);
  const toggleItem = useGameStore((s) => s.toggleItem);
  const setAllItems = useGameStore((s) => s.setAllItems);

  const allKeys = equipmentItemKeys();
  const allChecked = allKeys.every((k) => enabledItems.includes(k));

  return (
    <div className="rg">
      <div className="rg-tete">
        <b className="rg-nom">{`Objets (${enabledItems.filter((k) => allKeys.includes(k)).length}/${allKeys.length})`}</b>
        <Touche className="rg-touche--petite" onClick={() => setAllItems(!allChecked)}>{T(allChecked ? 'setup.eventsUncheckAll' : 'setup.eventsCheckAll')}</Touche>
      </div>
      {GROUPS.map(({ slot, label, couleur }) => {
        const keys = allKeys.filter((k) => ITEMS[k].slot === slot);
        return (
          <Rangee key={slot} titre={label} compte={`${keys.filter((k) => enabledItems.includes(k)).length}/${keys.length}`}>
            {keys.map((key) => {
              const item = ITEMS[key], rarete = RARITIES[item.rarity];
              return <Tranche key={key} on={enabledItems.includes(key)} couleur={couleur} img={itemImg(item)} icone={item.icon}
                nom={locName(item)} note={locDesc(item)} badges={rarete ? [{ label: rarete.name, color: rarete.color }] : []} onClick={() => toggleItem(key)} />;
            })}
          </Rangee>
        );
      })}
    </div>
  );
}
