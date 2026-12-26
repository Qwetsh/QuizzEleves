import { useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { ITEMS, SLOTS } from '../../../data/items';
import { getTeamEffects } from '../../../logic/teamStatus';
import { extOn } from '../../../extensions/registry';
import { tFor } from '../../../i18n';
import { locName } from '../../../i18n/content';
import { POWERS } from '../../../data/powers';
import { itemImg } from '../../../logic/itemAssets';
import Heros from '../../Pouvoirs/Heros';
import { slotEnchantCount, cellKey, cellN, powerKeysOf } from './communs';
import { Page, Case, FicheObjet, image } from './pieces';

// Le bivouac : le héros porte son équipement, la besace est ouverte devant lui.
export function TeamView({ session, teamIdx, owned, code, token }) {
  const T = tFor(session?.englishMode);
  const [sheet, setSheet] = useState(null);
  const t = session.teams[teamIdx], effects = getTeamEffects(t);
  const myTurn = session.currentTeam === teamIdx && session.status !== 'finished';
  // Édition bloquée si la partie est finie, ou pendant une résolution de mon propre tour (verrou publié).
  const editLocked = (myTurn && !!session.locked) || session.status === 'finished';
  const sendAction = (type, payload) => {
    if (code && token) sendIntent(code, token, type, payload).catch(() => {});
    setSheet(null);
  };
  const itemsOn = extOn(session.extensions, 'equipment');
  const bag = (t.bag || []).map((c) => ({ key: cellKey(c), n: cellN(c) })).filter((c) => ITEMS[c.key]);
  const places = Math.max(8, Math.ceil(bag.length / 4) * 4), pKeys = powerKeysOf(t);
  const justes = t.correct ?? 0, fausses = t.wrong ?? 0, total = justes + fausses;
  return (
    <Page session={session} teamIdx={teamIdx} lieu="bivouac" className="tl-equipe">
      <section className="tl-camp">
        <div className="mn-ile"><Heros team={t} index={teamIdx} /></div>
        {itemsOn && Object.keys(SLOTS).map((slot) => {
          const k = cellKey(t.equipment?.[slot]), item = ITEMS[k];
          return (
            <div key={slot} className={`tl-porte tl-${slot}`}>
              <Case item={item} enchants={slotEnchantCount(t, slot)} vide={<b>{T('mobile.empty')}</b>} aria-label={`${T(`tel.place.${slot}`)} : ${item ? locName(item) : T('mobile.empty')}`} {...(item ? { onClick: () => setSheet({ itemKey: k, loc: { kind: 'equip', slot } }) } : {})} />
              <b>{T(`tel.place.${slot}`)}</b>
            </div>
          );
        })}
      </section>
      <div className="tl-score">
        <span className="tl-juste" aria-label={T.plural('tel.equipe.justes', justes)}><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 13l5 5L19 7" /></svg></i><b>{justes}</b></span>
        <span className="tl-faux" aria-label={T.plural('tel.equipe.fausses', fausses)}><i aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" /></svg></i><b>{fausses}</b></span>
        {total > 0 && <small>{T('tel.equipe.taux', { n: Math.round((justes / total) * 100) })}</small>}
      </div>
      {pKeys.length > 0 && <div className="tl-gemmes">
        {pKeys.map((k) => { const n = t.powers[k]?.charges ?? 0; return (
          <span key={k} className={n > 0 ? '' : 'tl-a-sec'} aria-label={`${locName(POWERS[k])} : ${n} ${T.plural('mobile.charges', n)}`}>{image(`pouvoir-${k}`) ? <img src={image(`pouvoir-${k}`)} alt="" /> : <i>{POWERS[k].icon}</i>}<span className="mn-jeton">{n}</span></span>
        ); })}
      </div>}
      {effects.length > 0 && <ul className="tl-etats">{effects.map((e) => <li key={e.key} className={e.tone === 'malus' ? 'tl-malus' : ''}><i aria-hidden="true">{e.icon}</i><span>{e.label}</span></li>)}</ul>}
      {itemsOn && <section className="tl-besace">
        <h2>{T('mobile.bag')}</h2>
        <div className="mn-poches">
          {Array.from({ length: places }, (_, i) => { const c = bag[i], item = c && ITEMS[c.key]; return item ? (
            <button key={i} type="button" className="mn-poche" aria-label={`${locName(item)}${c.n > 1 ? `, ${c.n}` : ''}`} onClick={() => setSheet({ itemKey: c.key, loc: { kind: 'bag', key: c.key } })}>{itemImg(item) ? <img src={itemImg(item)} alt="" /> : <em>{item.icon}</em>}<i />{c.n > 1 && <span className="mn-jeton">{c.n}</span>}</button>
          ) : <span key={i} className="mn-poche mn-creuse"><i /></span>; })}
        </div>
        {!bag.length && <p>{T('mobile.bagEmpty')}</p>}
      </section>}
      {!owned && <p className="tl-lecture">{T('tel.equipe.lecture')}</p>}
      {sheet && <FicheObjet itemKey={sheet.itemKey} loc={sheet.loc} team={t} owned={owned} locked={editLocked} onAction={sendAction} onClose={() => setSheet(null)} T={T} />}
    </Page>
  );
}
