// Socle des onglets du téléphone : un lieu, l'équipe en haut, le contenu qui défile.
// Mêmes matières que la manette (classes `mn-`), mise en page dans styles/telephone.css (`tl-`).
import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ITEMS, SLOTS, RARITIES } from '../../../data/items';
import { itemImg } from '../../../logic/itemAssets';
import { itemEffectLines, enchantEffectLines } from '../../../logic/effectText';
import { locName, locDesc } from '../../../i18n/content';
import { tFor } from '../../../i18n';
import { image } from '../../../monde3d/hud/images';
import Portrait from '../../../monde3d/hud/Portrait';
import SetBonusInfo from '../../Modals/SetBonusInfo';
import { Bouton, Prix } from '../../Manette/pieces';
import { slotEnchants } from './communs';
import '../../../styles/pouvoirs.css';
import '../../../styles/manette.css';
import '../../../styles/telephone.css';

const D = import.meta.glob('../../../assets/telephone/*.webp', { eager: true, query: '?url', import: 'default' });
export const decor = (nom) => D[`../../../assets/telephone/${nom}.webp`];
export { Bouton, Prix, image };

// Un onglet. `lieu` : nom d'un décor de assets/telephone, ou une adresse d'image ; `fixe` : rien ne défile (atelier plein écran).
export function Page({ session, teamIdx, lieu = 'bivouac', className = '', fixe, children }) {
  const T = tFor(session?.englishMode), t = session.teams[teamIdx];
  const fini = session.status === 'finished', aMoi = session.currentTeam === teamIdx && !fini;
  return (
    <div className={`mn tl ${className}`} style={{ '--c': t.color }}>
      <div className="tl-lieu" style={{ backgroundImage: `url(${decor(lieu) || lieu})` }} aria-hidden="true" />
      <header className="mn-equipe">
        <span className="mn-rosace"><i /><Portrait team={t} /></span><span className="mn-ruban"><i /><b className={t.name?.length > 13 ? 'mn-long2' : undefined}>{t.name}</b></span>
        <span className="mn-or"><img src={image('bourse')} alt={T('mobile.ctrlCoinsAlt')} /><b>{t.money}</b></span>
        <span className={`tl-tour${aMoi ? ' tl-a-moi' : ''}`}>{fini ? T('tel.fini') : aMoi ? T('tel.monTour') : T('mobile.turnOf', { name: session.teams[session.currentTeam]?.name || '…' })}</span>
      </header>
      <main className={fixe ? 'tl-fixe' : 'tl-corps'}>{children}</main>
    </div>
  );
}

export const Enseigne = ({ children }) => <h1 className="tl-enseigne"><span>{children}</span></h1>;
export const Croix = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>;

// Un objet dans sa case, avec son nombre et sa marque d'enchantement. Sans `item` : la case vide.
export function Case({ item, n = 0, enchants = 0, vide, className = '', ...p }) {
  const Balise = p.onClick ? 'button' : 'span';
  return (
    <Balise {...(p.onClick ? { type: 'button' } : {})} className={`mn-case mn-${item?.rarity || 'commun'} ${item ? '' : 'tl-vide '}${className}`} {...p}>
      {item ? (itemImg(item) ? <img src={itemImg(item)} alt="" /> : <i>{item.icon || '🎁'}</i>) : vide}
      {n > 1 && <span className="mn-jeton">{n}</span>}
      {enchants > 0 && <span className="tl-rune"><img src={image('enchantement')} alt="" />{enchants > 1 && <b>{enchants}</b>}</span>}
    </Balise>
  );
}

// Une feuille de parchemin qui monte du bas. Rendue dans <body> : elle passe au-dessus de tout l'onglet.
export function Feuille({ titre, onFerme, className = '', T = tFor(false), children }) {
  const ferme = useRef(null), fin = useRef(onFerme);
  fin.current = onFerme;
  useEffect(() => {
    const avant = document.activeElement;
    ferme.current?.focus({ preventScroll: true });
    const f = (e) => { if (e.key === 'Escape') fin.current(); };
    addEventListener('keydown', f);
    return () => { removeEventListener('keydown', f); avant?.focus?.({ preventScroll: true }); };
  }, []);
  return createPortal(
    <div className={`mn tl-dessus ${className}`}>
      <div className="mn-voile" onClick={onFerme} />
      <section className="tl-feuille" role="dialog" aria-modal="true" aria-label={titre}>
        <button ref={ferme} type="button" className="mn-ferme" aria-label={T('common.close')} onClick={onFerme}><Croix /></button>
        <div className="tl-lire">{children}</div>
      </section>
    </div>, document.body);
}

// Ce que dit un objet : image, nom, rang, phrase, effets, enchantement, panoplie.
export function DetailObjet({ itemKey, team, enchants = [], T = tFor(false), fin }) {
  const item = ITEMS[itemKey];
  if (!item) return null;
  const fx = itemEffectLines(item, { key: itemKey, knownIngredients: team?.knownIngredients || [] }), magie = enchantEffectLines(enchants);
  return (
    <div className="tl-detail">
      <header><Case item={item} enchants={enchants.length} />
        <div><h2>{locName(item)}</h2><p className={`tl-rang tl-${item.rarity || 'commun'}`}>{T(`tel.rang.${RARITIES[item.rarity] ? item.rarity : 'commun'}`)}{', '}{item.slot === 'consumable' || !SLOTS[item.slot] ? T('mobile.consumable').toLowerCase() : T(`tel.place.${item.slot}`).toLowerCase()}</p></div>{fin}
      </header>
      {item.desc && <p className="tl-phrase">{locDesc(item)}</p>}
      {fx.length > 0 && <ul className="tl-effets">{fx.map((l, i) => <li key={i}>{l}</li>)}</ul>}
      {magie.length > 0 && <><h3>{T('mobile.enchantEffects')}</h3><ul className="tl-effets tl-magie">{magie.map((l, i) => <li key={i}>{l}</li>)}</ul></>}
      <SetBonusInfo item={item} team={team} />
    </div>
  );
}

const cle = (v) => (typeof v === 'string' ? v : v?.key);
// La fiche d'un objet et ses gestes. loc : { kind:'equip', slot } | { kind:'bag', key } | { kind:'shop' }
export function FicheObjet({ itemKey, loc, team, owned, locked, onAction, onClose, enchants, T = tFor(false) }) {
  const item = ITEMS[itemKey];
  if (!item) return null;
  const boutique = loc?.kind === 'shop', edite = owned && !locked && loc && !boutique, pauvre = (team?.money ?? 0) < item.price;
  const portees = ['head', 'body', 'feet'].filter((s) => ITEMS[cle(team?.equipment?.[s])]);
  return (
    <Feuille titre={locName(item)} onFerme={onClose} T={T}>
      <DetailObjet itemKey={itemKey} team={team} enchants={enchants ?? slotEnchants(team, loc?.kind === 'equip' ? loc.slot : null)} T={T} fin={boutique && <Prix n={item.price} />} />
      {boutique && owned && <div className="tl-gestes">
        <Bouton disabled={locked || pauvre} onClick={() => onAction('buy', { key: itemKey })}>{T('tel.acheter')}</Bouton>
        {(pauvre || locked) && <p className="tl-non">{pauvre ? T('mobile.notEnoughGold') : T('tel.attends')}</p>}
      </div>}
      {edite && item.family === 'parchment' && loc.kind === 'bag' && <div className="tl-graver">
        <h3>{T('tel.enchanter')}</h3>
        {portees.length ? <div>{portees.map((s) => (
          <button key={s} type="button" onClick={() => onAction('enchant', { key: itemKey, slot: s })}><Case item={ITEMS[cle(team.equipment[s])]} enchants={slotEnchants(team, s).length} /><b>{T(`tel.place.${s}`)}</b></button>
        ))}</div> : <p>{T('mobile.noPieceToEnchant')}</p>}
      </div>}
      {edite && <div className="tl-gestes">
        {loc.kind === 'bag' && item.slot !== 'consumable' && <Bouton onClick={() => onAction('equip', { key: itemKey })}>{T('tel.equiper')}</Bouton>}
        {loc.kind === 'equip' && <Bouton onClick={() => onAction('unequip', { slot: loc.slot })}>{T('tel.ranger')}</Bouton>}
        <Bouton bois onClick={() => (loc.kind === 'equip' ? onAction('sellEquip', { slot: loc.slot }) : onAction('sellBag', { key: itemKey }))}>{T('tel.vendre')}</Bouton>
      </div>}
      {owned && locked && loc && !boutique && <p className="tl-non">{T('tel.verrou')}</p>}
    </Feuille>
  );
}
