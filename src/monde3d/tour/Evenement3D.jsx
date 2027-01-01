// Les événements : le grand miroir tourbillonne, montre la scène, et tout se décide à côté de lui.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { locName, locDesc } from '../../i18n/content';
import { SUBJECTS, SUBJECT_KEYS } from '../../data/subjects';
import { POWERS } from '../../data/powers';
import { ITEMS, SLOTS } from '../../data/items';
import { EVENTS } from '../../data/events';
import { EVENT_IMG } from '../../data/eventAssets';
import { getMinigame } from '../../components/Fight/minigames';
import { merchantPrice } from '../../store/eventHandlers';
import { canReceiveItem, cellKey } from '../../store/itemHandlers';
import { soundClick, soundHyperspace } from '../../logic/sounds';
import { eclaircir } from '../couleurs';
import ItemIcon from '../../components/Modals/ItemIcon';
import { Ruban } from '../hud/Equipes';
import { image } from '../hud/images';
import Cadre, { net } from './Cadre';
import Volume from './Volume';
import Equipe, { rangee } from './Equipe';
import ObjetChoix from './ObjetChoix';
import Gemmes from './Gemmes';
import { Panneaux } from './Theme3D';

const ATTENTE = 2200; // même durée que la révélation classique
const clic = (f) => (...a) => { soundClick(); f(...a); };
const estImage = (v) => typeof v === 'string' && v.includes('/');
const Prix = ({ avant, prix }) => <span className="prix"><s>{avant}</s> {prix} <img src={image('piece')} alt="" /></span>;

/* Jusqu'à quatre objets : en relief. Au-delà (un sac entier) : des cases dans un parchemin qui défile. */
function Objets({ liste, choisir }) { // [{ id, cle, prix, refus, note }]
  if (liste.length <= 4) return <div className="etal" style={{ '--col': liste.length, '--colv': Math.min(3, liste.length) }}>{liste.map((o, i) => <ObjetChoix key={o.id} cle={o.cle} rang={i} pied={o.prix} refus={o.refus} choisir={() => choisir(o.id)} />)}</div>;
  return <div className="parchemin sac-ouvert"><div>{liste.map((o) => { const it = ITEMS[o.cle]; return <button key={o.id} type="button" onClick={() => choisir(o.id)}><ItemIcon item={it} size={54} /><span><b>{locName(it)}</b><small>{o.note || (it.slot === 'consumable' ? null : locName(SLOTS[it.slot]))}</small></span></button>; })}</div></div>;
}

function Question({ data, repondre }) {
  const T = useT(); const q = data?.eventQuestion; if (!q) return <p className="consigne">{T('modal.loading')}</p>; const s = SUBJECTS[data.eventSubject] || {}; const vu = data.questionRevealed; const pris = data.questionSelected;
  return (
    <div className="parchemin quiz" style={{ '--c': s.color ? eclaircir(s.color) : '#d9a441' }}>
      <Ruban>{locName(s)}</Ruban><h3>{q.q}</h3>
      <div className="choix-q">{q.a.map((a, i) => <button key={i} type="button" className={vu ? (i === q.c ? 'juste' : i === pris ? 'faux' : 'terne') : ''} disabled={vu} onClick={() => repondre(i)}><i>{String.fromCharCode(65 + i)}</i><span>{a}</span></button>)}</div>
      {vu && q.e && <p className="explication">{q.e}</p>}
    </div>
  );
}

function Choix({ cle, team, teams, data }) {
  const T = useT(); const S = useGameStore.getState(); const [vole, setVole] = useState(null); const passer = clic(S.declineEvent);
  const bloc = (mot, corps, fin) => <><p className="consigne">{mot}</p>{corps}{fin && <button type="button" className="bouton sombre" onClick={fin[1]}>{fin[0]}</button>}</>;
  const cible = teams[data?.targetIndex]; const or = team.money ?? 0; const possede = Object.entries(team.powers || {}).filter(([k]) => POWERS[k]);
  if (cle === 'bossProf') return bloc(net(T('modal.event.boss.chooseWeapon')), <Panneaux cles={SUBJECT_KEYS} nom={(s, k) => net(T(getMinigame(k).name))} choisir={clic(S.startBossFight)} />);
  if (cle === 'recharge') return bloc(T('modal.event.recharge.which'), <Gemmes liste={possede} choisir={clic(S.eventRechargeChoice)} />);
  if (cle === 'vol') {
    if (!cible) return null;
    if (!vole) return bloc(net(T('modal.event.vol.whichSteal', { team: cible.name })), <Gemmes liste={Object.entries(cible.powers || {}).filter(([k, p]) => POWERS[k] && p?.charges > 0)} choisir={clic(setVole)} />);
    return bloc(T('modal.event.vol.whichRecharge', { power: locName(POWERS[vole]) }), <Gemmes key="mien" liste={possede} choisir={clic((k) => S.eventVolApply(vole, k))} />, [T('modal.event.vol.changeTarget').replace(/^←\s*/, ''), () => setVole(null)]);
  }
  if (cle === 'marcheNoir') return bloc(<>{T('modal.event.marcheNoir.title', { n: or })}<img className="mini-piece" src={image('piece')} alt="" /></>, <Gemmes liste={possede} choisir={clic(S.eventMarcheNoirBuy)} option={(k) => { const prix = Math.ceil(POWERS[k].price / 2); return { prix: <Prix avant={POWERS[k].price} prix={prix} />, refus: or < prix && T('m3d.tour.tropCher') }; }} />, [T('modal.event.passMyWay'), passer]);
  if (cle === 'marchandAmbulant') return bloc(<>{T('modal.event.merchant.title', { n: or })}<img className="mini-piece" src={image('piece')} alt="" /></>, <Objets choisir={clic(S.eventMerchantBuy)} liste={(data?.merchandise || []).filter((k) => ITEMS[k]).map((k) => { const prix = merchantPrice(ITEMS[k]); return { id: k, cle: k, prix: <Prix avant={ITEMS[k].price} prix={prix} />, refus: !canReceiveItem(team, k) ? T('modal.event.bagFull') : or < prix ? T('m3d.tour.tropCherPrix', { n: prix }) : null }; })} />, [T('modal.event.passMyWay'), passer]);
  if (cle === 'troisCoffres') return bloc(T('modal.event.chests.title'), <Objets choisir={clic(S.eventChooseGift)} liste={(data?.gifts || []).filter((k) => ITEMS[k]).map((k) => ({ id: k, cle: k }))} />);
  const ranger = (e, lire) => [...Object.entries(e.equipment || {}).map(([slot, c]) => ({ id: `e|${slot}`, cle: lire(c), pris: { kind: 'equipment', slot } })), ...(e.bag || []).map((c, index) => ({ id: `s|${index}`, cle: cellKey(c), pris: { kind: 'bag', index } }))].filter((o) => o.cle && ITEMS[o.cle]);
  // Le troc refuse une pièce enchantée (règle du jeu) : elle n'est donc pas proposée. Le pillage, lui, peut l'emporter.
  if (cle === 'troc') { const L = ranger(team, (c) => (typeof c === 'string' ? c : null)); return bloc(T('modal.event.trade.which'), <Objets liste={L} choisir={clic((id) => S.eventTrade(L.find((o) => o.id === id).pris))} />, [T('modal.event.trade.cancel'), passer]); }
  if (cle === 'pillage' && cible) { const L = ranger(cible, cellKey); return bloc(net(T('modal.event.pillage.which', { team: cible.name })), <Objets liste={L} choisir={clic((id) => S.eventPillageApply(L.find((o) => o.id === id).pris))} />); }
  return null;
}

const CIBLES = ['decharge', 'sacrifice', 'duel', 'don', 'vol', 'echange', 'pillage'];
function Evenement({ e, team, teams, currentTeam }) {
  const T = useT(); const S = useGameStore.getState(); const { event, key, phase, data } = e; const tourbillon = phase === 'roulette';
  useEffect(() => { if (!tourbillon) return undefined; soundHyperspace(ATTENTE / 1000); const m = setTimeout(() => useGameStore.getState().revealEvent(), ATTENTE); return () => clearTimeout(m); }, [tourbillon]);
  const img = EVENT_IMG[key]; const autres = teams.map((t, i) => [t, i]).filter(([, i]) => i !== currentTeam); let corps = null; let titre = net(locName(event)); let gestes = null;
  if (tourbillon) { titre = null; corps = <p className="invite" role="status">{T('modal.event.brewing')}</p>; }
  else if (phase === 'intro') { corps = <div className="parchemin mot"><p>{locDesc(event)}</p></div>; gestes = event?.optional ? <><button type="button" className="bouton" onClick={S.acceptEvent}>{T('modal.event.accept')}</button><button type="button" className="bouton sombre" onClick={S.declineEvent}>{T('modal.event.decline')}</button></> : <button type="button" className="bouton" onClick={S.acceptEvent}>{T('modal.ok')}</button>; }
  else if (phase === 'dice') { const v = data?.diceValue; corps = <><Volume genre="de" className="de-evt" v={{ valeur: v || 1, roule: !!data?.diceRolling, attend: !v && !data?.diceRolling }} /><p className="consigne" aria-live="polite">{!data?.diceRolling && v ? T('modal.event.diceResult', { n: v }) : T('modal.dice.rolling')}</p></>; }
  else if (phase === 'question') corps = <Question data={data} repondre={S.eventAnswerQuestion} />;
  else if (phase === 'target') corps = <><p className="consigne">{CIBLES.includes(key) ? T(`modal.event.target.${key}`) : T('modal.event.chooseTarget')}</p><div className="rangee" style={rangee(autres.length)}>{autres.map(([t, i], k) => <Equipe key={i} team={t} rang={k} choisir={clic(() => S.eventSelectTarget(i))} />)}</div></>;
  else if (phase === 'choice') corps = <Choix cle={key} team={team} teams={teams} data={data} />;
  else if (phase === 'vaToutChoice') { const suivant = ((data?.vaToutStreak || 0) + 1) * (EVENTS.vaTout?.params?.step ?? 5); const pot = data?.vaToutPot || 0; corps = <><p className="consigne">{net(T('modal.event.vatout.goodAnswer'))} +{data?.lastGain || 0}</p><figure className="tas seul"><Volume genre="piles" v={{ n: Math.min(60, pot) }} /><figcaption><strong>{T('modal.event.vatout.pot', { n: pot })}</strong></figcaption></figure><div className="parchemin mot"><p>{T('modal.event.vatout.warn', { n: suivant })}</p></div></>; gestes = <><button type="button" className="bouton" onClick={S.eventVaToutCashOut}>{net(T('modal.event.vatout.cashOut', { n: pot }))}</button><button type="button" className="bouton sombre" onClick={S.eventVaToutContinue}>{net(T('modal.event.vatout.continue', { n: suivant }))}</button></>; }
  else if (phase === 'result') { corps = <div className="parchemin mot"><p>{data?.message}</p></div>; gestes = <button type="button" className="bouton" onClick={S.closeEvent}>{T('modal.ok')}</button>; }
  const large = phase === 'choice' || phase === 'target';
  return (
    <Cadre nom="evt" titre={titre}>
      <div className={`scene-evt${tourbillon ? ' tourbillon' : ''}${large ? ' large' : ''}`}>
        <Volume genre="miroir" className="miroir" v={{ anim: { cle: key, icone: event?.icon }, image: estImage(img) ? img : null, signe: event?.icon, ouvert: tourbillon ? 0 : 1, glisse: true }} />
        <div className="cote" key={phase}>{corps}{gestes && <footer>{gestes}</footer>}</div>
      </div>
    </Cadre>
  );
}
export default function Evenement3D() {
  const e = useGameStore((s) => s.showEvent); const teams = useGameStore((s) => s.teams); const currentTeam = useGameStore((s) => s.currentTeam); const team = teams?.[currentTeam];
  return e && team ? <Evenement e={e} team={team} teams={teams} currentTeam={currentTeam} /> : null;
}
