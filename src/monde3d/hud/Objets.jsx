// Les objets du bas : inventaire, boutique, ateliers. Ils ouvrent les menus du jeu.
import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { bagUnitCount } from '../../store/itemHandlers';
import { extOn } from '../../extensions/registry';
import { craftEnabledFor } from '../../logic/metier';
import { useT } from '../../i18n';
import { image } from './images';
import { useElan } from './bulle';

function Objet({ img, nom, badge, or, agir, ...reste }) {
  const ref = useElan(badge); return <button ref={ref} type="button" className="objet" aria-label={or != null ? `${nom}, ${or}` : badge > 0 ? `${nom}, ${badge}` : undefined} onClick={agir} {...reste}><img src={image(img)} alt="" /><span className="nom">{nom}</span>{badge > 0 && <span className="jeton">{badge}</span>}{or != null && <span className="or-a-moi">{or}<img src={image('piece')} alt="" /></span>}</button>;
}

/** La rangée du bas : les objets, puis un atelier seul ou l'éventail des ateliers, puis le reste. */
export function Etagere({ objets, ateliers, suite = [] }) {
  const T = useT(); const [ouvert, setOuvert] = useState(false); const ref = useRef(null);
  useEffect(() => { if (!ouvert) return undefined; const f = (e) => { if (!ref.current?.contains(e.target)) setOuvert(false); }; window.addEventListener('pointerdown', f, true); return () => window.removeEventListener('pointerdown', f, true); }, [ouvert]);
  return (
    <section className="objets" ref={ref}>
      {objets.map((o) => <Objet key={o.img} {...o} />)}
      {ateliers.length === 1 && <Objet {...ateliers[0]} />}
      {ateliers.length > 1 && (<div className="ateliers">
        <Objet img="outils" nom={T('game.hud.workshops')} agir={() => setOuvert((v) => !v)} aria-expanded={ouvert} />
        {ouvert && <div className="eventail">{ateliers.map(({ img, nom, agir, disabled }) => <button key={img} type="button" className="bouton sombre" disabled={disabled} onClick={() => { setOuvert(false); agir(); }}><img src={image(img)} alt="" />{nom}</button>)}</div>}
      </div>)}
      {suite.map((o) => <Objet key={o.img} {...o} />)}
    </section>
  );
}

export default function Objets({ gele }) {
  const T = useT(); const S = useGameStore; const team = S((s) => s.teams[s.currentTeam]); const itemsOn = S((s) => s.itemsEnabled());
  const openInventory = S((s) => s.openInventory); const openShop = S((s) => s.openShop); const openScribe = S((s) => s.openScribe); const openAlchemy = S((s) => s.openAlchemy); const openSpellTable = S((s) => s.openSpellTable); const openForge = S((s) => s.openForge);
  const scribeOn = S((s) => craftEnabledFor(s.extensions, s.teams[s.currentTeam], 'enchant')); const alchemyOn = S((s) => craftEnabledFor(s.extensions, s.teams[s.currentTeam], 'alchemy')); const forgeOn = S((s) => craftEnabledFor(s.extensions, s.teams[s.currentTeam], 'forge')); const magicOn = S((s) => extOn(s.extensions, 'magic'));
  if (!team) return null;
  // Comme dans le classique : la forge attend que le dé soit libre
  const ateliers = [
    forgeOn && { img: 'forge', nom: T('game.forgeBtn'), agir: openForge, disabled: gele },
    itemsOn && scribeOn && { img: 'enchantement', nom: T('game.scribeBtn'), agir: openScribe },
    itemsOn && alchemyOn && { img: 'alchimie', nom: T('game.alchBtn'), agir: openAlchemy },
    magicOn && { img: 'grimoire', nom: T('game.magicBtn'), agir: openSpellTable },
  ].filter(Boolean);
  const objets = itemsOn ? [{ img: 'besace', nom: T('game.hud.inventory'), badge: bagUnitCount(team.bag), agir: openInventory }, { img: 'echoppe', nom: T('game.hud.shop'), agir: openShop }] : [];
  return <Etagere objets={objets} ateliers={ateliers} />;
}
