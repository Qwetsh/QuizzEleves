// Un objet du jeu à choisir : il flotte en relief au-dessus de sa fiche (nom, rareté, effet).
import { useState } from 'react';
import { ITEMS, RARITIES } from '../../data/items';
import { locName, locDesc } from '../../i18n/content';
import { itemEffectLines } from '../../logic/effectText';
import { useT } from '../../i18n';
import Volume from './Volume';

const VIVE = { commun: '#e8d3a8', rare: '#5ab0ff', legendaire: '#ffb52e' };
export const teinte = (item) => VIVE[item?.rarity] || RARITIES[item?.rarity]?.color || '#ffd27a';
export default function ObjetChoix({ cle, rang = 0, choisir, choisi, pied, refus, sous, bref, className = '' }) {
  const T = useT(); const [survol, setSurvol] = useState(false); const item = ITEMS[cle]; if (!item) return null;
  const effet = (locDesc(item) || '').trim() || itemEffectLines(item).join(' · ');
  return (
    <button type="button" className={`objet-choix ${className}${choisi ? ' choisi' : ''}`} style={{ '--c': teinte(item), '--i': rang }} aria-pressed={choisi === undefined ? undefined : choisi} disabled={!!refus} onClick={choisir} onPointerEnter={() => setSurvol(true)} onPointerLeave={() => setSurvol(false)} onFocus={() => setSurvol(true)} onBlur={() => setSurvol(false)}>
      <Volume genre="objet" v={{ cle, couleur: teinte(item), simple: true, rang, survol: (survol || choisi) && !refus }} />
      <span className="fiche-objet"><b>{locName(item)}</b><i>{sous || T(`m3d.tour.rarete.${item.rarity || 'commun'}`)}</i>{effet && !bref && <span className="effet">{effet}</span>}{pied && <span className="pied">{pied}</span>}{refus && <span className="refus">{refus}</span>}</span>
    </button>
  );
}
