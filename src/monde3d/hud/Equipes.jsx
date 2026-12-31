// Médaillon de l'équipe qui joue, médaillons des autres, fiche d'équipe.
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { SUBJECTS } from '../../data/subjects';
import { POWERS } from '../../data/powers';
import { ITEMS, SLOTS } from '../../data/items';
import { cellKey, cellN, cellEnchants } from '../../store/itemHandlers';
import { getTeamEffects } from '../../logic/teamStatus';
import { magicMaxOf } from '../../logic/magic';
import { extOn } from '../../extensions/registry';
import { loc, locName } from '../../i18n/content';
import { useT } from '../../i18n';
import { useInfoTrigger } from '../../components/Game/useInfoTrigger';
import { useMagicValue } from '../../components/Game/MagicGauge';
import ItemIcon from '../../components/Modals/ItemIcon';
import Portrait from './Portrait';
import { rangs } from './calculs';
import { useElan } from './bulle';
import { image } from './images';
import { Cadenas, Etiquette, Fracture, estPiratee, phrase } from './Pirate';

// Un nom long passe sur deux lignes là où le ruban est court.
export const Ruban = ({ className = '', children }) => <span className={`ruban ${className}${typeof children === 'string' && children.length > 13 ? ' long' : ''}`}><i /><b>{children}</b></span>;

function Effet({ fx }) {
  const t = useInfoTrigger(fx.link || { type: 'effect', name: fx.name, desc: fx.desc, icon: fx.icon, color: fx.color });
  return <button type="button" className={`effet ${fx.tone}`} style={{ '--c': fx.color }} aria-label={fx.desc} {...t}><span>{fx.icon}</span>{fx.n ? <small>{fx.n}</small> : null}</button>;
}

// L'or défile jusqu'à sa nouvelle valeur au lieu de sauter
function useDefile(valeur, equipe) {
  const [v, setV] = useState(valeur); const etat = useRef({ v: valeur, equipe });
  useEffect(() => {
    const e = etat.current; if (e.equipe !== equipe || matchMedia('(prefers-reduced-motion:reduce)').matches) { e.equipe = equipe; e.v = valeur; setV(valeur); return undefined; }
    let id = 0; let t0 = performance.now(); const pas = (t) => { const dt = Math.min(0.1, (t - t0) / 1000); t0 = t; const d = valeur - e.v; const p = Math.sign(d) * Math.max(Math.abs(d) * (1 - Math.exp(-dt * 5)), dt * 12); e.v = Math.abs(p) >= Math.abs(d) ? valeur : e.v + p; setV(Math.round(e.v)); if (e.v !== valeur) id = requestAnimationFrame(pas); };
    id = requestAnimationFrame(pas); return () => cancelAnimationFrame(id);
  }, [valeur, equipe]);
  return v;
}

function Active({ team, i, rang, etat, ouvrir }) {
  const T = useT(); const magicOn = useGameStore((s) => extOn(s.extensions, 'magic')) && !!team.magic;
  const magie = useMagicValue(team); const max = magicOn ? magicMaxOf(team) : 1;
  const or = useDefile(team.money ?? 0, i); const sac = useElan(team.money ?? 0); const feu = useElan(team.streak ?? 0); const serie = team.streak ?? 0;
  const rosace = useRef(null); useEffect(() => { const e = rosace.current; e.classList.remove('bat'); void e.offsetWidth; e.classList.add('bat'); }, [i]);
  const effets = getTeamEffects(team, T.lang); const pirate = estPiratee(team);
  return (
    <section className={`equipe${pirate ? ' piratee' : ''}`} style={{ '--c': team.color }} aria-label={team.name}>
      <Ruban>{team.name}</Ruban>
      <p className="etat change" key={etat}>{etat}</p>
      <div className="biens">
        <span className="or" ref={sac} title={T('game.stat.coins')}><img src={image('bourse')} alt="" /><b className="nombre">{or}</b></span>
        <span className={`serie${serie ? '' : ' morte'}`} ref={feu} style={{ '--f': Math.min(1.25, 0.82 + serie * 0.07) }} title={T('game.hud.streak')}><img src={image('flamme')} alt="" /><b className="nombre">{serie}</b></span>
        <div className="reponses">
          <span className="oui" title={T('game.stat.correct')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 6L20 5" /></svg><b>{team.correct ?? 0}</b></span>
          <span className="non" title={T('game.stat.wrong')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg><b>{team.wrong ?? 0}</b></span>
          {effets.length > 0 && <div className="effets">{effets.map((e) => <Effet key={e.key} fx={e} />)}</div>}
        </div>
      </div>
      <div className="rosace" ref={rosace}>
        <i className="fond" /><Portrait team={team} />
        <i className={`anneau${magicOn ? '' : ' sans'}`} />
        {magicOn && <i className="jauge" style={{ '--m': Math.max(0, Math.min(1, magie / max)) }} />}
        {pirate && <div role="img" aria-label={phrase(team, T)}><Fracture /><Cadenas /><Etiquette team={team} /></div>}
        <span className="jeton">{rang}</span>
        <button type="button" className="touche" aria-label={T('game.hud.sheet', { name: team.name })} onClick={ouvrir} />
      </div>
      {magicOn && <span className="magie">✨ {magie}<small>/{max}</small></span>}
    </section>
  );
}

function Autre({ team, rang, k, ouvrir }) {
  const T = useT(); const malus = getTeamEffects(team, T.lang).filter((e) => e.tone === 'malus'); const pirate = estPiratee(team);
  return (
    <button type="button" className={`petit${pirate ? ' piratee' : ''}`} style={{ '--c': team.color, '--k': k }} aria-label={`${T('game.hud.sheet', { name: team.name })} (${rang})${pirate ? `. ${phrase(team, T)}` : ''}`} onClick={ouvrir}>
      <Ruban>{team.name}</Ruban><i className="fond" /><Portrait team={team} /><i className="cercle" /><span className="jeton">{rang}</span>
      {pirate ? <><Fracture /><Cadenas /><Etiquette team={team} /></> : malus.length > 0 && <span className="tourment" aria-hidden="true">{malus[0].icon}</span>}
    </button>
  );
}

function Fiche({ team, rang, total, fermer }) {
  const T = useT(); const board = useGameStore((s) => s.board); const itemsOn = useGameStore((s) => s.itemsEnabled()); const ref = useRef(null);
  useEffect(() => {
    const dehors = (e) => { if (!ref.current?.contains(e.target) && !e.target.closest?.('.petit, .touche, .info-pop')) fermer(); }; const touche = (e) => { if (e.key === 'Escape') fermer(); };
    window.addEventListener('pointerdown', dehors, true); window.addEventListener('keydown', touche); return () => { window.removeEventListener('pointerdown', dehors, true); window.removeEventListener('keydown', touche); };
  }, [fermer]);
  const n = board?.[team.pos]; const sujet = n?.subject && n.subject !== 'multi' ? SUBJECTS[n.subject] : null;
  const lieu = sujet ? loc(sujet, 'biome') || locName(sujet) : n && ['depart', 'arrivee', 'jonction', 'event'].includes(n.type) ? T(`game.tile.${n.type}`) : null;
  const juste = team.correct ?? 0; const faux = team.wrong ?? 0; const sac = (team.bag || []).filter(Boolean); const effets = getTeamEffects(team, T.lang);
  const pouvoirs = Object.entries(team.powers || {}).filter(([k]) => POWERS[k]);
  return (
    <aside className="fiche parchemin" ref={ref} style={{ '--c': team.color }} aria-label={team.name}>
      <div className="corps">
        <Ruban>{team.name}</Ruban>
        <p className="lieu">{T('game.hud.rank', { n: rang, total })}{lieu ? `, ${lieu}` : ''}</p>
        <dl>
          <div><dt>{T('game.stat.coins')}</dt><dd>{team.money ?? 0}</dd></div>
          <div><dt>{T('game.stat.correct')}</dt><dd>{juste}{juste + faux > 0 ? ` (${Math.round((juste / (juste + faux)) * 100)} %)` : ''}</dd></div>
          <div><dt>{T('game.stat.wrong')}</dt><dd>{faux}</dd></div>
          <div><dt>{T('game.hud.streak')}</dt><dd>{team.streak ?? 0}</dd></div>
        </dl>
        {effets.length > 0 && <div className="effets">{effets.map((e) => <Effet key={e.key} fx={e} />)}</div>}
        <h4>{T('game.section.powers')}</h4>
        {pouvoirs.length ? <ul>{pouvoirs.map(([k, p]) => <li key={k}><i className="gemme" data-pouvoir={k} /><span>{locName(POWERS[k])}<small>{T('game.hud.level', { n: p.level ?? 1 })}, {p.charges ?? 0} {T.plural('game.charge', p.charges ?? 0)}</small></span></li>)}</ul> : <p>{T('game.noPower')}</p>}
        {itemsOn && (<>
          <h4>{T('game.section.equipment')}</h4>
          <ul>{Object.keys(SLOTS).map((s) => { const c = team.equipment?.[s]; const it = ITEMS[cellKey(c)]; const e = it ? cellEnchants(c).length : 0; return <li key={s} className={it ? '' : 'vide'}>{it ? <ItemIcon item={it} size={34} /> : <i className="creux">{SLOTS[s].icon}</i>}<span>{it ? locName(it) : T('game.slotEmpty', { slot: locName(SLOTS[s]) })}{e > 0 && <small>{T('game.enchanted', { n: e })}</small>}</span></li>; })}</ul>
          {sac.length > 0 && <p className="sac"><b>{T('game.bagLabel')}</b> {sac.map((c, k) => { const it = ITEMS[cellKey(c)]; return it ? <Fragment key={k}>{k ? ', ' : ''}{locName(it)}{cellN(c) > 1 ? ` ×${cellN(c)}` : ''}</Fragment> : null; })}</p>}
        </>)}
      </div>
    </aside>
  );
}

export default function Equipes({ etat }) {
  const teams = useGameStore((s) => s.teams); const actif = useGameStore((s) => s.currentTeam); const board = useGameStore((s) => s.board);
  const positions = teams.map((t) => t.pos).join('|'); const R = useMemo(() => rangs(board, positions.split('|')), [board, positions]);
  const [vue, setVue] = useState(null); const bascule = (i) => setVue((v) => (v === i ? null : i)); const fermer = useRef(() => setVue(null)).current;
  const autres = teams.map((t, i) => i).filter((i) => i !== actif);
  return (
    <>
      {/* Repères invisibles, une équipe après l'autre : pièces volantes, malédictions et sabliers visent ces cadres,
          exactement comme les cartes de la bande classique. */}
      <div className="reperes" aria-hidden="true">
        {teams.map((t, i) => <i key={i} className={`ts-card${i === actif ? ' grand' : ''}`} style={{ '--k': autres.indexOf(i) }}><b className="ts-stat--coin" /></i>)}
      </div>
      {teams[actif] && <Active team={teams[actif]} i={actif} rang={R[actif]} etat={etat} ouvrir={() => bascule(actif)} />}
      <section className={`autres n${autres.length}`}>{autres.map((i, k) => <Autre key={i} team={teams[i]} rang={R[i]} k={k} ouvrir={() => bascule(i)} />)}</section>
      {vue != null && teams[vue] && <Fiche key={vue} team={teams[vue]} rang={R[vue]} total={teams.length} fermer={fermer} />}
    </>
  );
}
