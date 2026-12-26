// Le déplacement et les choix qu'il ouvre : croisement, arrivée, cible, thème, recharge, case, duel.
import { useEffect, useRef, useState } from 'react';
import { ITEMS } from '../../data/items';
import { POWERS } from '../../data/powers';
import { locDesc, locName } from '../../i18n/content';
import { image } from '../../monde3d/hud/images';
import { sansAnimation } from '../Menu/useScene';
import { IMG, dessine, plancheObjet, tourneObjet } from '../Pouvoirs/planches';
import { dodo, eclat, file } from '../Attente/effets';
import { Bouton, Equipes, Gemme, Heros1, LUEUR, Lot, Pastille, Themes, Titre, VuePouvoir, lieu, nomTheme, useTour, vibre } from './pieces';

export function Croisement({ turn }) {
  const { T, en, team, teamIdx, act, busy, calque, tiens } = useTour();
  const [oui, setOui] = useState(null), moi = useRef(null);
  const { options = [], remaining = 1 } = turn.junction || {};
  useEffect(() => { if (!busy) setOui(null); }, [busy]);
  const va = async (o, bouton) => {
    if (busy || oui) return;
    setOui(o.id); act('turnChooseJunction', { nodeId: o.id }); tiens(1250);
    const c = moi.current?.querySelector('.cp-toile'), A = c?.getBoundingClientRect(), B = bouton.getBoundingClientRect();
    if (sansAnimation() || !A?.width) return;
    const v = document.createElement('canvas');
    dessine(v, c);
    moi.current.classList.add('mn-envole');
    const x = B.x + B.width / 2, y = B.y + B.height / 2;
    await file(calque.current, [v], A, new DOMRect(x - A.width * 0.3, y - A.height * 0.62, A.width * 0.6, A.height * 0.6), 850);
    if (calque.current) eclat(calque.current, x, y, '#ffd36a', 14, calque.current.offsetWidth * 0.25);
    // Choix perdu en route : l'équipe revient à sa place.
    await dodo(3600);
    moi.current?.classList.remove('mn-envole');
  };
  const deux = options.length === 2;
  return (<>
    <Titre dit={remaining > 1 ? T('mobile.ctrlStepsLeft', { n: remaining }) : null}>{T('mobile.ctrlJunction')}</Titre>
    <div className={`mn-voies${deux ? ' mn-deux' : ''}`}>
      {deux && <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M17 79C4 66 5 48 20 36" /><path d="M50 86C64 88 73 82 70 70" /></svg>}
      {options.map((o) => {
        const l = lieu(o, en, T);
        return <button key={o.id} type="button" className={`mn-voie${oui === o.id ? ' mn-oui' : oui ? ' mn-non' : ''}`} disabled={busy} onClick={(e) => va(o, e.currentTarget)}><img className={l.fondu ? 'mn-fondu' : ''} src={l.img} alt="" /><b>{l.nom}</b></button>;
      })}
      <div ref={moi} className="mn-moi"><Heros1 team={team} index={teamIdx} /></div>
    </div>
  </>);
}

export function Arrivee({ turn }) {
  const { T, en, team, teamIdx, act, busy, dit, sac } = useTour();
  const heros = useRef(null), [arme, setArme] = useState(false), l = lieu(turn.landing, en, T);
  const bloques = team.powersBlockedTurns || 0;
  useEffect(() => { const t = setTimeout(() => heros.current?.saute(), 420); return () => clearTimeout(t); }, []);
  const pouvoirs = Object.entries(team.powers || {}).filter(([k, p]) => POWERS[k] && (p?.charges || 0) > 0 && (k === 'relance' || POWERS[k].category === 'off'));
  const conso = (team.bag || []).some((k) => ITEMS[k?.key || k]?.slot === 'consumable');
  const use = (k) => {
    if (bloques) { dit(T('mobile.ctrlPowersBlocked', { n: bloques })); return; }
    // Relancer annule le déplacement : on demande deux touches.
    if (k === 'relance' && !arme) { setArme(true); return; }
    setArme(false); act('turnUsePower', { key: k });
  };
  return (<>
    <Titre dit={T('mobile.ctrlLanding')}>{l.nom}</Titre>
    <div className="mn-scene mn-arrivee"><img className={`mn-lieu${l.fondu ? ' mn-fondu' : ''}`} src={l.img} alt="" /><Heros1 ref={heros} team={team} index={teamIdx} /></div>
    <Bouton disabled={busy} onClick={() => act('turnConfirmLanding')}>{T('mobile.ctrlContinue')}</Bouton>
    {(pouvoirs.length > 0 || conso) && (
      <div className="mn-rang">
        {pouvoirs.map(([k, p]) => <Gemme key={k} k={k} n={p.charges} arme={k === 'relance' && arme} nom={k === 'relance' && arme ? T('mobile.ctrlConfirm') : null} disabled={busy} aria-disabled={bloques > 0} onClick={() => use(k)} />)}
        {conso && <button type="button" className="mn-gemme" onClick={sac}><img src={image('besace')} alt="" /><span>{T('mobile.ctrlBag')}</span></button>}
      </div>
    )}
  </>);
}

export function Cibles({ turn }) {
  const { T, session, teamIdx, act, busy, calque, racine, tiens } = useTour();
  const tp = turn.targetPicker, p = POWERS[tp.powerKey], [trahi, setTrahi] = useState(null);
  const ids = session.teams.map((_, i) => i).filter((i) => i !== teamIdx || tp.allowSelf);
  useEffect(() => { if (p && IMG[`objet-${tp.powerKey}`]) plancheObjet(tp.powerKey).catch(() => {}); }, [p, tp.powerKey]);
  const envoie = async (i, bouton) => {
    act('turnSelectTarget', { index: i });
    vibre([90, 40, 160]);
    const cible = (bouton.querySelector('.cp-toile') || bouton.querySelector('.mn-pastille'))?.getBoundingClientRect();
    if (!p || !IMG[`objet-${tp.powerKey}`] || !cible?.width || sansAnimation()) return;
    tiens(1500);
    const v = document.createElement('canvas'), E = calque.current.getBoundingClientRect(), l = Math.max(90, cible.width * 1.05);
    dessine(v, plancheObjet(tp.powerKey).images?.[0]);
    tourneObjet(v, tp.powerKey, 620);
    await file(calque.current, [v], new DOMRect(E.x + E.width / 2 - l / 2, E.y + E.height, l, l), new DOMRect(cible.x + cible.width / 2 - l / 2, cible.y - l * 0.45, l, l), 620);
    if (!calque.current) return;
    if (tp.powerKey === 'foudre') racine.current?.querySelector('.mn-eclair').animate([{ opacity: 0.85 }, { opacity: 0.1, offset: 0.3 }, { opacity: 0.6, offset: 0.4 }, { opacity: 0 }], { duration: 460 });
    eclat(calque.current, cible.x + cible.width / 2, cible.y + cible.height * 0.55, LUEUR[tp.powerKey] || '#ffd36a', 20, cible.width);
  };
  const touche = (i, bouton) => {
    // Un pacte se trahit en deux touches.
    if (tp.pact?.includes(i) && trahi !== i) { setTrahi(i); return false; }
    setTrahi(null); envoie(i, bouton);
    return true;
  };
  return (<>
    <Titre dit={p ? locDesc(p) : null}>{p ? T('mobile.ctrlTargetWho', { power: locName(p) }) : T('mobile.ctrlPickTarget')}</Titre>
    <Equipes ids={ids} off={(i) => !!tp.immune?.includes(i)} rouge={(i) => trahi === i} onChoisir={touche}
      detail={(i) => (tp.immune?.includes(i) ? T('mobile.ctrlImmune') : trahi === i ? T('mobile.ctrlBetray') : tp.pact?.includes(i) ? T('mobile.ctrlPact') : i === teamIdx ? T('mobile.ctrlSelf') : T('mobile.ctrlCoins', { n: session.teams[i].money ?? 0 }))} />
    <Bouton bois disabled={busy} onClick={() => act('turnCancelTarget')}>{T('mobile.ctrlCancel')}</Bouton>
  </>);
}

export function Theme({ turn }) {
  const { T, act } = useTour();
  return <><Titre>{T('mobile.ctrlPickSubject')}</Titre><Themes cles={turn.subjectPicker?.choices} onChoisir={(key) => act('turnSelectSubject', { key })} /></>;
}

export const mesPouvoirs = (team) => Object.entries(team?.powers || {}).filter(([k]) => POWERS[k]);
export const enChoix = (l, T, plus = () => ({})) => l.map(([k, p]) => ({ id: k, vue: <VuePouvoir k={k} />, nom: locName(POWERS[k]), detail: T('mobile.ctrlCharges', { n: p?.charges ?? 0 }), ...plus(k) }));

export function Charge({ turn }) {
  const { T, team, act } = useTour();
  return (<>
    <Titre>{T('mobile.ctrlPickCharge', { n: turn.chargePicker?.amount ?? 1 })}</Titre>
    <Lot choix={enChoix(mesPouvoirs(team), T)} valider={T('mobile.ctrlChargeIt')} onValider={(key) => act('turnChargePick', { key })} refus={T('mobile.ctrlSkip')} onRefus={() => act('turnChargeSkip')} />
  </>);
}

export function Case({ turn }) {
  const { T, en, session, team, act } = useTour(), tp = turn.tilePicker;
  return (<>
    <Titre dit={T('mobile.ctrlTilePickHint')}>{(!en && tp.label) || T('mobile.ctrlTilePicker')}</Titre>
    <Lot vers={team.pos} valider={T('mobile.ctrlTileHere')} onValider={(nodeId) => act('turnSelectTile', { nodeId })} refus={T('mobile.ctrlCancel')} onRefus={() => act('turnCancelTile')}
      choix={(tp.nodes || []).map((n) => ({
        id: n.id, vue: <span className="mn-numero">{n.order}</span>, nom: lieu(n, en, T).nom, detail: n.trap ? T('mobile.ctrlTileTrap') : null,
        fin: n.occupants?.length > 0 && <span className="mn-la">{n.occupants.slice(0, 3).map((i) => session.teams[i] && <Pastille key={i} team={session.teams[i]} />)}{n.occupants.length > 3 && <b>+{n.occupants.length - 3}</b>}</span>,
      }))} />
  </>);
}

// Deux équipes face à face ; `b` absent : un boss, dont on montre l'image.
export function Face({ a, b, vue }) {
  const { session } = useTour(), t = session.teams;
  return (
    <div className="mn-face">
      {t[b] ? <Heros1 team={t[b]} index={b} ile={2} retour /> : <span className="mn-ile">{vue}</span>}
      {t[a] && <Heros1 team={t[a]} index={a} />}
      {t[b] && <b className="mn-n1">{t[b].name}</b>}{t[a] && <b className="mn-n2">{t[a].name}</b>}
    </div>
  );
}
export function Duel({ turn }) {
  const { T, en, session, teamIdx, act, busy } = useTour(), { defenders = [], blocked = [], subject } = turn.duel;
  const seul = defenders.length === 1 && !blocked.length && session.teams[defenders[0]] ? defenders[0] : null;
  return (<>
    <Titre dit={subject ? nomTheme(subject, en) : null}>{T('mobile.ctrlDuelTitle')}</Titre>
    {seul != null ? <Face a={teamIdx} b={seul} />
      : <Equipes ids={[...defenders, ...blocked].filter((i) => session.teams[i])} off={(i) => blocked.includes(i)} detail={(i) => T(blocked.includes(i) ? 'mobile.ctrlImmune' : 'mobile.ctrlDuelTap')} onChoisir={(index) => act('turnDuelChoose', { index })} />}
    <div className="mn-bas">
      {seul != null && <Bouton disabled={busy} onClick={() => act('turnDuelChoose', { index: seul })}>{T('mobile.ctrlDuelGo')}</Bouton>}
      <Bouton bois disabled={busy} onClick={() => act('turnDuelDecline')}>{T('mobile.ctrlDuelDecline')}</Bouton>
    </div>
  </>);
}
