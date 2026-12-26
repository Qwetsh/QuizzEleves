import { useEffect, useState } from 'react';
import { tFor } from '../../../i18n';
import { image } from '../../../monde3d/hud/images';
import { Feuille } from './pieces';

const IMAGES = { team: 'besace', powers: 'pouvoir-foudre', shop: 'echoppe', trade: 'troc', alchemy: 'alchimie', scribe: 'enchantement', forge: 'forge', magic: 'grimoire', history: 'boussole', plus: 'outils' };
const NOMS = { team: 'Team', powers: 'Powers', shop: 'Shop', trade: 'Trade', alchemy: 'Alchemy', scribe: 'Scribe', forge: 'Forge', magic: 'Magic', history: 'History' };

// La planche de bois du bas : cinq places au plus ; au-delà, le reste se range dans « Plus ».
export function TabBar({ tab, setTab, hasShop, hasTrade, hasAlchemy, hasScribe, hasForge, hasMagic, tradeAlert = 0, T = tFor(false) }) {
  const [plus, setPlus] = useState(false);
  const ids = ['team', 'powers', hasShop && 'shop', hasTrade && 'trade', hasForge && 'forge', hasAlchemy && 'alchemy', hasScribe && 'scribe', hasMagic && 'magic', 'history'].filter(Boolean);
  const bas = ids.length > 5 ? ids.slice(0, 4) : ids, reste = ids.slice(bas.length), actif = ids.includes(tab) ? tab : 'team';
  useEffect(() => setPlus(false), [tab]);
  const nom = (id) => (id === 'alchemy' ? T('tel.alchimie') : T(`mobile.tab${NOMS[id]}`));
  const badge = (id) => id === 'trade' && tradeAlert > 0 && <em className="mn-jeton" aria-label={T.plural('tel.alertes', tradeAlert)}>{tradeAlert > 9 ? '9+' : tradeAlert}</em>;
  return (<>
    <nav className="mn tl-barre">
      {bas.map((id) => (
        <button key={id} type="button" data-onglet={id} aria-current={!plus && actif === id ? 'page' : undefined} onClick={() => setTab(id)}><img src={image(IMAGES[id])} alt="" />{badge(id)}<b>{nom(id)}</b></button>
      ))}
      {reste.length > 0 && <button type="button" data-onglet="plus" aria-expanded={plus} aria-current={reste.includes(actif) ? 'page' : undefined} onClick={() => setPlus(!plus)}><img src={image(IMAGES[reste.includes(actif) ? actif : 'plus'])} alt="" /><b>{reste.includes(actif) ? nom(actif) : T('tel.plus')}</b></button>}
    </nav>
    {plus && <Feuille titre={T('tel.plusTitre')} onFerme={() => setPlus(false)} T={T} className="tl-carte">
      <h2>{T('tel.plusTitre')}</h2>
      <div className="tl-lieux">{reste.map((id) => <button key={id} type="button" data-onglet={id} aria-current={actif === id ? 'page' : undefined} onClick={() => { setTab(id); setPlus(false); }}><img src={image(IMAGES[id])} alt="" /><b>{nom(id)}</b></button>)}</div>
    </Feuille>}
  </>);
}
