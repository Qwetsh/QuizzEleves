// La ceinture : les six pouvoirs, les objets à utiliser du sac, et les ultimes quand ils sont prêts.
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useGameStore } from '../../store/gameStore';
import { POWERS } from '../../data/powers';
import { itemImg } from '../../logic/itemAssets';
import { canUsePowerInContext } from '../../logic/powerActivator';
import { locName, locDesc } from '../../i18n/content';
import { useT } from '../../i18n';
import { consommables } from '../../components/Game/Sidebar/ConsumableBar';
import ItemActionCard from '../../components/Modals/ItemActionCard';
import { useBulle, useElan } from './bulle';

const ORDRE = ['bouclier', 'indice', 'relance', 'foudre', 'sablier', 'double'];
const POCHES = 3;

function Gemme({ id, p, prete, bloque, agir }) {
  const T = useT(); const info = POWERS[id]; const n = p?.charges ?? 0; const niveau = p?.level ?? 1; const ref = useElan(p ? n : null);
  const detail = () => {
    const paliers = (T.lang === 'en' && info.tree?.scaleDesc_en) || info.tree?.scaleDesc;
    return { titre: p ? `${locName(info)}, ${T('game.hud.level', { n: niveau }).toLowerCase()}` : locName(info), texte: p ? `${bloque ? `${T('game.hud.blocked')} ` : ''}${paliers?.[niveau - 1] || locDesc(info)}` : `${T('game.hud.notOwned')} ${paliers?.[0] || locDesc(info)}` };
  };
  const b = useBulle(detail, { clic: prete ? agir : undefined });
  return (
    <button ref={ref} type="button" className={`gemme${p ? '' : ' eteinte'}${prete ? ' prete' : ''}${p && !n ? ' vide' : ''}${bloque ? ' bloquee' : ''}`} data-pouvoir={id} style={{ '--c': info.color }}
      aria-label={p ? `${locName(info)}, ${n} ${T.plural('game.charge', n)}` : `${locName(info)}, ${T('game.hud.notOwned')}`} {...b}>
      <span className="feux">{Array.from({ length: Math.min(5, n) }, (_, i) => <i key={i} style={{ '--a': `${(i - (Math.min(5, n) - 1) / 2) * 21}deg` }} />)}</span>
    </button>
  );
}

function Poche({ c, bloque, ouvrir }) {
  const T = useT(); const img = c && itemImg(c.item); const ref = useElan(c?.n ?? 0);
  const b = useBulle(() => (c ? { titre: locName(c.item), texte: bloque || locDesc(c.item) } : { titre: T('game.hud.pocketEmpty'), texte: T('game.hud.pocketHint') }), { clic: c ? ouvrir : undefined });
  return <button ref={ref} type="button" className={`poche${c ? '' : ' vide'}${bloque ? ' bloquee' : ''}`} aria-label={c ? locName(c.item) : T('game.hud.pocketEmpty')} {...b}>{c && (img ? <img src={img} alt="" draggable={false} /> : <em>{c.item.icon}</em>)}<i />{c?.n > 1 && <span className="jeton">{c.n}</span>}</button>;
}

export default function Ceinture({ P, D }) {
  const T = useT(); const team = useGameStore((s) => s.teams[s.currentTeam]); const itemsOn = useGameStore((s) => s.itemsEnabled());
  const showQuestion = useGameStore((s) => s.showQuestion); const rolling = useGameStore((s) => s.rolling); const indiceUsed = useGameStore((s) => s.indiceUsed);
  const useConsumable = useGameStore((s) => s.useConsumable); const sellBagItem = useGameStore((s) => s.sellBagItem);
  const [pop, setPop] = useState(null); const [tout, setTout] = useState(false);
  if (!team) return null;
  const lances = new Set(P.castable.map((p) => p.key)); if (D.canRelance) lances.add('relance');
  if (showQuestion && !showQuestion.answerRevealed && !indiceUsed && team.powers?.indice?.charges > 0 && canUsePowerInContext('indice', { showQuestion, rolling })) lances.add('indice');
  const sac = itemsOn ? consommables(team) : []; const trop = sac.length > POCHES; const bloque = (team.consumablesBlockedTurns ?? 0) > 0 ? T('game.consumablesBlocked', { n: team.consumablesBlockedTurns }) : null;
  const ouvrir = (c) => { setTout(false); setPop({ cellKey: `bag:${c.i}`, itemKey: c.key }); };
  return (
    <>
      {P.ultimes.length > 0 && !showQuestion && (
        <div className="ultimes">{P.ultimes.map((u) => <button key={u.cle} type="button" className="ultime bouton sombre" style={{ '--c': u.couleur }} title={u.aide} onClick={u.agir}><i className="gemme" data-pouvoir={u.pouvoir} /><span>{u.nom}<small>{u.cout} {T.plural('game.charge', u.cout)}</small></span></button>)}</div>
      )}
      <section className="ceinture" aria-label={T('game.hud.belt')}>
        {ORDRE.map((id) => <Gemme key={id} id={id} p={team.powers?.[id]} prete={lances.has(id)} bloque={P.powersBlocked} agir={() => P.usePower(id)} />)}
        {itemsOn && !showQuestion && (<>
          {Array.from({ length: trop ? POCHES - 1 : POCHES }, (_, k) => <Poche key={sac[k] ? `${sac[k].i}-${sac[k].key}` : `v${k}`} c={sac[k]} bloque={bloque} ouvrir={() => ouvrir(sac[k])} />)}
          {trop && <button type="button" className="poche reste" aria-expanded={tout} aria-label={T('game.itemsToUse')} onClick={() => setTout((v) => !v)}><em>+{sac.length - POCHES + 1}</em><i /></button>}
        </>)}
      </section>
      {tout && trop && !showQuestion && (
        <div className="sacoche parchemin"><h4>{T('game.itemsToUse')}</h4>{bloque && <p className="defense">{bloque}</p>}
          <div>{sac.map((c) => <button key={c.i} type="button" onClick={() => ouvrir(c)}>{itemImg(c.item) ? <img src={itemImg(c.item)} alt="" /> : <em>{c.item.icon}</em>}<span>{locName(c.item)}{c.n > 1 ? ` ×${c.n}` : ''}</span></button>)}</div></div>
      )}
      {pop && (
        <ItemActionCard pop={pop}
          // la carte se ferme AVANT que l'objet n'ouvre un éventuel choix de cible
          onUse={(p) => { flushSync(() => setPop(null)); useConsumable(+p.cellKey.slice(4)); }}
          onSell={(p) => { setPop(null); sellBagItem(+p.cellKey.slice(4)); }} onClose={() => setPop(null)} />
      )}
    </>
  );
}
