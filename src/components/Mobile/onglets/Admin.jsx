import { useEffect, useMemo, useState } from 'react';
import { sendIntent } from '../../../logic/sessionConfig';
import { ITEMS, SLOTS } from '../../../data/items';
import { extOn } from '../../../extensions/registry';
import { WEATHER_KEYS, weatherName, weatherDesc, weatherIcon } from '../../../data/weather';
import { tFor } from '../../../i18n';
import { locName } from '../../../i18n/content';
import { Pastille } from '../../Manette/pieces';
import { cellKey, cellN } from './communs';
import { Bouton, Case, Croix, Feuille, Prix, image } from './pieces';
import { insec, piece } from './ForgePieces';
import '../../../styles/tel-admin.css';

// Catégorie d'un objet pour le filtre : équipement (coiffe, armure, bottes, accessoire), composant, potion, ou consommable (parchemins compris).
export function adminItemCat(item) {
  if (item.slot !== 'consumable') return 'equipment';
  return item.family === 'ingredient' || item.family === 'potion' ? item.family : 'consumable';
}
const CATS = [['all', 'mobile.catAll'], ['ingredient', 'mobile.catIngredients'], ['potion', 'mobile.catPotions'], ['consumable', 'mobile.catConsumables'], ['equipment', 'mobile.catEquipment']];
const plat = (s) => (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

// Donner des objets : on touche pour remplir le panier (9 au plus par objet), puis tout part d'un coup, un ordre par objet.
export function AdminItemPicker({ onGive, onClose, teamName, T = tFor(false) }) {
  const [q, setQ] = useState(''), [cat, setCat] = useState('all'), [panier, setPanier] = useState({}), [parti, setParti] = useState(0);
  const cles = useMemo(() => Object.keys(ITEMS).filter((k) => { const i = ITEMS[k]; return (cat === 'all' || adminItemCat(i) === cat) && (!q || plat(locName(i)).includes(plat(q)) || plat(i.name).includes(plat(q))); }), [q, cat]);
  const regle = (k, n) => { setParti(0); setPanier((p) => { const s = { ...p }, v = Math.max(0, Math.min(9, n)); if (v) s[k] = v; else delete s[k]; return s; }); };
  const total = Object.values(panier).reduce((s, n) => s + n, 0);
  const envoyer = () => { if (!total) return; Object.entries(panier).forEach(([k, n]) => onGive(k, n)); setParti(total); setPanier({}); };
  useEffect(() => { const f = (e) => { if (e.key === 'Escape') onClose(); }; addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [onClose]);
  return (
    <div className="ta-tiroir" role="dialog" aria-modal="true" aria-label={teamName ? T('tel.admin.pour', { name: teamName }) : T('mobile.giveItem')}>
      <header><h2>{teamName ? T('tel.admin.pour', { name: teamName }) : T('mobile.giveItem')}</h2><button type="button" className="mn-ferme" aria-label={T('common.close')} onClick={onClose}><Croix /></button></header>
      <div className="ta-tri">{CATS.map(([id, mot]) => <button key={id} type="button" aria-pressed={cat === id} onClick={() => setCat(id)}>{T(mot)}</button>)}</div>
      <input className="ta-champ" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('mobile.searchPlaceholder')} aria-label={T('mobile.searchPlaceholder')} />
      <div className="ta-stock">
        {cles.map((k) => { const n = panier[k] || 0; return (
          <div key={k} className={`ta-objet${n ? ' ta-pris' : ''}`}>
            <button type="button" disabled={n >= 9} onClick={() => regle(k, n + 1)} aria-label={`${T('mobile.cartAdd')} ${locName(ITEMS[k])}`}><Case item={ITEMS[k]} /><b>{locName(ITEMS[k])}</b></button>
            {n > 0 && <span className="mn-jeton">{n}</span>}
            {n > 0 && <button type="button" className="ta-moins" onClick={() => regle(k, n - 1)} aria-label={`${T('common.remove')} ${locName(ITEMS[k])}`}><i /></button>}
          </div>
        ); })}
        {!cles.length && <p>{T('mobile.noItemInCat')}</p>}
      </div>
      <footer>
        {total ? <><Bouton bois onClick={() => setPanier({})}>{T('mobile.cartClear')}</Bouton><Bouton onClick={envoyer}>{T.plural('tel.admin.donner', total)}</Bouton></>
          : <p role="status" className={parti ? 'ta-parti' : ''}>{parti ? T.plural('tel.admin.donnes', parti) : T('mobile.cartEmpty')}</p>}
      </footer>
    </div>
  );
}

// La trousse à outils de l'enseignant : elle agit sur n'importe quelle équipe, à tout moment, sans verrou.
export function AdminPanel({ code, session, onClose }) {
  const T = tFor(session?.englishMode), equipes = session.teams || [];
  const [idx, setIdx] = useState(equipes[0]?.idx), [tiroir, setTiroir] = useState(false), [montant, setMontant] = useState(null);
  const [sur, setSur] = useState(null); // une action à confirmer : { type, payload, titre, dit, oui, vue, fait }
  const [fait, setFait] = useState(null);
  const envoyer = (type, payload, mot) => { sendIntent(code, 'admin', type, payload).catch(() => {}); if (mot) setFait({ mot, cle: Date.now() }); };
  useEffect(() => { if (!fait) return undefined; const id = setTimeout(() => setFait(null), 2600); return () => clearTimeout(id); }, [fait]);

  const t = equipes.find((e) => e.idx === idx) || equipes[0], porte = t ? Object.keys(SLOTS).map((s) => ({ s, key: cellKey(t.equipment?.[s]) })).filter((c) => ITEMS[c.key]) : [];
  const sac = (t?.bag || []).map((c) => ({ key: cellKey(c), n: cellN(c) })).filter((c) => ITEMS[c.key]);
  const or = (delta) => envoyer('adminMoney', { teamIdx: t.idx, delta }, T.plural(delta < 0 ? 'tel.admin.orMoins' : 'tel.admin.orPlus', Math.abs(delta), { name: t.name }));
  const retirer = (key, type, payload, n) => { const nom = locName(ITEMS[key]); setSur({ type, payload, titre: T('tel.admin.retirerQ', { nom }), dit: T(n > 1 ? 'tel.admin.retirerUn' : 'tel.admin.retirerDit', { name: t.name, n }), oui: T('common.remove'), vue: <Case item={ITEMS[key]} n={n} />, fait: T('tel.admin.retire', { nom, name: t.name }) }); };
  const somme = Math.min(9999, parseInt(montant, 10) || 0), libre = (signe) => { if (somme) { or(signe * somme); setMontant(null); } };
  const rang = (L, vide) => (L.length ? <div className="ta-objets">{L}</div> : <p className="ta-vide">{vide}</p>);
  return (
    <div className="mn ta" role="dialog" aria-modal="true" aria-label={T('tel.admin.titre')}>
      <div className="ta-malle">
        <header className="ta-tete"><img src={piece('panoplie')} alt="" /><h1>{T('tel.admin.titre')}<small>{T('tel.admin.partie', { code })}</small></h1><button type="button" className="mn-ferme" aria-label={T('common.close')} onClick={onClose}><Croix /></button></header>
        <main>
          {session.turn?.fight && <section className="ta-casier ta-danger">
            <h2>{T('tel.admin.duel')}</h2><p>{T('mobile.adminFightSkipHint')}</p>
            <button type="button" className="ta-rouge" onClick={() => setSur({ type: 'adminFightSkip', payload: {}, titre: T('tel.admin.duelQ'), dit: T('mobile.adminFightSkipHint'), oui: T('tel.admin.abandonner'), fait: T('tel.admin.duelFini') })}>{T('tel.admin.abandonnerDuel')}</button>
          </section>}
          {!t && <p className="ta-vide">{T('mobile.noTeamYet')}</p>}
          {t && <>
            <div className="ta-equipes" role="group" aria-label={T('tel.admin.quelle')}>{equipes.map((e) => (
              <button key={e.idx} type="button" aria-pressed={e.idx === t.idx} onClick={() => setIdx(e.idx)}><Pastille team={e} /><b>{e.name}</b><Prix n={e.money} /></button>
            ))}</div>
            <section className="ta-casier" style={{ '--c': t.color }}>
              <h2 className="ta-nom">{t.name}</h2>
              <h3><img src={image('bourse')} alt="" />{T('tel.admin.or', { n: t.money })}</h3>
              <div className="ta-or">{[-10, -5, 5, 10].map((d) => <button key={d} type="button" className={d < 0 ? 'ta-ote' : 'ta-met'} aria-label={T.plural(d < 0 ? 'tel.admin.oterN' : 'tel.admin.mettreN', Math.abs(d))} onClick={() => or(d)}>{d < 0 ? `−${-d}` : `+${d}`}</button>)}</div>
              <Bouton bois className="ta-large" onClick={() => setMontant('')}>{T('tel.admin.autre')}</Bouton>
              <h3>{T('tel.admin.porte')}</h3>
              {rang(porte.map(({ s, key }) => <button key={s} type="button" aria-label={`${T('common.remove')} ${locName(ITEMS[key])}`} onClick={() => retirer(key, 'adminRemoveEquip', { teamIdx: t.idx, slot: s }, 1)}><Case item={ITEMS[key]} /><em><Croix /></em><b>{locName(ITEMS[key])}</b></button>), T('tel.admin.rienPorte'))}
              <h3>{T('tel.admin.sac')}</h3>
              {rang(sac.map((c, i) => <button key={`${c.key}${i}`} type="button" aria-label={`${T('common.remove')} ${locName(ITEMS[c.key])}`} onClick={() => retirer(c.key, 'adminRemoveBag', { teamIdx: t.idx, key: c.key }, c.n)}><Case item={ITEMS[c.key]} n={c.n} /><em><Croix /></em><b>{locName(ITEMS[c.key])}</b></button>), T('mobile.bagEmpty'))}
              <Bouton className="ta-large" onClick={() => setTiroir(true)}>{T('mobile.giveItem')}</Bouton>
            </section>
          </>}
          {extOn(session.extensions, 'weather') && <section className="ta-casier ta-ciel">
            <h2>{T('mobile.adminWeather')}</h2><p>{T('tel.admin.meteoDit')}</p>
            <div>{WEATHER_KEYS.map((id) => <button key={id} type="button" onClick={() => setSur({ type: 'adminWeather', payload: { id }, titre: weatherName(id, T.lang) + (T.lang === 'en' ? '?' : '\u00a0?'), dit: insec(weatherDesc(id, T.lang)), oui: T('tel.admin.declencher'), vue: <i className="ta-grand">{weatherIcon(id)}</i>, fait: T('tel.admin.meteoPartie', { nom: weatherName(id, T.lang) }) })}><i>{weatherIcon(id)}</i><b>{weatherName(id, T.lang)}</b></button>)}</div>
          </section>}
        </main>
        {fait && <p key={fait.cle} className="ta-fait" role="status">{fait.mot}</p>}
        {tiroir && t && <AdminItemPicker teamName={t.name} onGive={(key, n) => envoyer('adminGiveItem', { teamIdx: t.idx, key, n })} onClose={() => setTiroir(false)} T={T} />}
      </div>
      {sur && <Feuille titre={sur.titre} onFerme={() => setSur(null)} T={T} className="ta-dessus">
        <div className="ta-sur">{sur.vue}<h2>{sur.titre}</h2><p className="tl-phrase">{sur.dit}</p></div>
        <div className="ta-deux"><Bouton bois onClick={() => setSur(null)}>{T('common.cancel')}</Bouton><button type="button" className="ta-rouge" onClick={() => { envoyer(sur.type, sur.payload, sur.fait); setSur(null); }}>{sur.oui}</button></div>
      </Feuille>}
      {montant != null && t && <Feuille titre={T('tel.admin.autre')} onFerme={() => setMontant(null)} T={T} className="ta-dessus">
        <form className="ta-sur" onSubmit={(e) => { e.preventDefault(); libre(1); }}><h2>{T('tel.admin.combien')}</h2><p className="tl-phrase">{T('tel.admin.combienDit', { name: t.name, n: t.money })}</p>
          <input className="ta-champ" autoFocus inputMode="numeric" maxLength={4} value={montant} onChange={(e) => setMontant(e.target.value.replace(/\D/g, ''))} aria-label={T('tel.admin.combien')} /></form>
        <div className="ta-deux"><Bouton bois disabled={!somme} onClick={() => libre(-1)}>{T('tel.admin.oter')}</Bouton><Bouton disabled={!somme} onClick={() => libre(1)}>{T('tel.admin.mettre')}</Bouton></div>
        {!somme && <p className="tl-non">{T('tel.admin.ecris')}</p>}
      </Feuille>}
    </div>
  );
}
