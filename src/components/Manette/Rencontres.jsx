// Ce qui arrive en route : événements, coffres, boutique, duels.
import { useEffect, useRef, useState } from 'react';
import { ITEMS } from '../../data/items';
import { POWERS } from '../../data/powers';
import { EVENT_IMG } from '../../data/eventAssets';
import { merchantPrice } from '../../store/eventHandlers';
import { locDesc, locName } from '../../i18n/content';
import { image } from '../../monde3d/hud/images';
import { sansAnimation } from '../Menu/useScene';
import { dodo, eclat } from '../Attente/effets';
import { Bouton, Equipes, Heros1, Lot, Prix, Themes, Titre, VueObjet, useTour, vibre } from './pieces';
import { Face, enChoix, mesPouvoirs } from './Chemin';
import { Parchemin } from './Question';
import { COFFRE, faceDe, pendant, poseCoffre, poseDe, prepareDe } from './images';

export function Ailleurs() {
  const { T, team, teamIdx } = useTour();
  return <><Titre dit={T('mobile.ctrlFallback')}>{T('mobile.ctrlWatchBoard')}</Titre><div className="mn-scene"><Heros1 team={team} index={teamIdx} /></div></>;
}

const objets = (cles, plus = () => ({})) => cles.filter((k) => ITEMS[k]).map((k) => ({ id: k, vue: <VueObjet item={ITEMS[k]} />, nom: locName(ITEMS[k]), detail: locDesc(ITEMS[k]), ...plus(k) }));

// Le dé d'un événement : il tourne tant que le tableau le fait rouler.
function DeSeul({ valeur }) {
  const toile = useRef(null);
  useEffect(() => {
    prepareDe();
    if (valeur != null || sansAnimation()) { faceDe(toile.current, valeur ?? 5); return undefined; }
    const h = setInterval(() => poseDe(toile.current, Math.floor(performance.now() / 34)), 34);
    return () => clearInterval(h);
  }, [valeur]);
  return <div className="mn-scene"><canvas ref={toile} className="mn-de-seul" width="360" height="360" /></div>;
}

export function Evenement({ turn }) {
  const { T, en, session, team, teamIdx, act, busy } = useTour(), e = turn.event, d = e.data || {}, argent = team.money ?? 0;
  const [vole, setVole] = useState(null);
  const nom = (en && e.name_en) || e.name || '';
  const vue = <span className="mn-tableau">{EVENT_IMG[e.key] ? <img src={EVENT_IMG[e.key]} alt="" /> : <i>{e.icon || '❔'}</i>}</span>;
  const attend = <><Titre dit={T('mobile.ctrlWatchBoard')}>{nom}</Titre><div className="mn-scene">{vue}</div></>;
  const continuer = <Bouton disabled={busy} onClick={() => act('turnEventClose')}>{T('mobile.ctrlContinue')}</Bouton>;
  if (e.phase === 'roulette') return <><Titre dit={T('mobile.ctrlWatchBoard')}>{T('mobile.ctrlTileEvent')}</Titre><div className="mn-scene"><img className="mn-grand mn-flotte" src={image('navire')} alt="" /></div></>;
  if (e.phase === 'intro') return (<>
    <Titre>{nom}</Titre><div className="mn-scene">{vue}</div><p className="mn-dit mn-long">{(en && e.desc_en) || e.desc || ''}</p>
    <div className="mn-bas"><Bouton disabled={busy} onClick={() => act('turnEventAccept')}>{T('mobile.ctrlEventAccept')}</Bouton><Bouton bois disabled={busy} onClick={() => act('turnEventDecline')}>{T('mobile.ctrlEventDecline')}</Bouton></div>
  </>);
  if (e.phase === 'target') return <><Titre dit={T('mobile.ctrlPickTarget')}>{nom}</Titre><Equipes ids={session.teams.map((_, i) => i).filter((i) => i !== teamIdx)} detail={(i) => T('mobile.ctrlCoins', { n: session.teams[i].money ?? 0 })} onChoisir={(index) => act('turnEventTarget', { index })} /></>;
  if (e.phase === 'dice') { const v = d.diceRolling ? null : d.diceValue; return <><Titre dit={v == null ? T('mobile.ctrlRolling') : T('mobile.ctrlDiceResult', { n: v })}>{nom}</Titre><DeSeul valeur={v ?? null} /></>; }
  if (e.phase === 'question' && d.question) {
    const q = d.question, bon = q.revealed && !!q.result;
    return <Parchemin q={q} revele={!!q.revealed} bon={bon} verdict={T(bon ? 'mobile.ctrlCorrect' : 'mobile.ctrlWrong')} onRepond={(index) => act('turnEventAnswer', { index })} />;
  }
  if (e.phase === 'vaToutChoice') return (<>
    <Titre>{nom}</Titre><div className="mn-scene mn-pot"><img className="mn-grand" src={image('bourse')} alt="" /><b>{d.vaToutPot || 0}</b></div>
    <div className="mn-bas"><Bouton disabled={busy} onClick={() => act('turnEventVaToutContinue')}>{T('mobile.ctrlVaToutContinue', { n: ((d.vaToutStreak || 0) + 1) * 5 })}</Bouton><Bouton bois disabled={busy} onClick={() => act('turnEventVaToutCashOut')}>{T('mobile.ctrlVaToutCashOut', { n: d.vaToutPot || 0 })}</Bouton></div>
  </>);
  if (e.phase === 'result') return <><Titre>{nom}</Titre><div className="mn-scene">{vue}</div>{d.message && <p className="mn-dit mn-long">{d.message}</p>}{continuer}</>;
  if (e.phase !== 'choice') return attend;
  const passe = { refus: T('mobile.ctrlEventPass'), onRefus: () => act('turnEventDecline') };
  if (e.key === 'troisCoffres' && d.gifts) return <><Titre>{nom}</Titre><Lot choix={objets(d.gifts)} valider={T('mobile.ctrlLootTake')} onValider={(itemKey) => act('turnEventGift', { itemKey })} /></>;
  if (e.key === 'recharge') return <><Titre>{nom}</Titre><Lot choix={enChoix(mesPouvoirs(team), T)} valider={T('mobile.ctrlChargeIt')} onValider={(key) => act('turnEventRecharge', { key })} /></>;
  if (e.key === 'marcheNoir') {
    const prix = (k) => Math.ceil(POWERS[k].price / 2);
    return <><Titre>{nom}</Titre><Lot choix={enChoix(mesPouvoirs(team), T, (k) => ({ off: argent < prix(k), fin: <Prix n={prix(k)} /> }))} valider={T('mobile.ctrlBuy')} onValider={(key) => act('turnEventMarcheNoir', { key })} {...passe} /></>;
  }
  if (e.key === 'marchandAmbulant' && d.merchandise) return <><Titre>{nom}</Titre><Lot choix={objets(d.merchandise, (k) => ({ off: argent < merchantPrice(ITEMS[k]), fin: <Prix n={merchantPrice(ITEMS[k])} /> }))} valider={T('mobile.ctrlBuy')} onValider={(itemKey) => act('turnEventBuy', { itemKey })} {...passe} /></>;
  const cible = d.targetIndex != null && session.teams[d.targetIndex];
  if (e.key === 'vol' && cible) {
    return vole
      ? <><Titre>{T('mobile.ctrlVolGive', { power: locName(POWERS[vole]) })}</Titre><Lot key="donne" choix={enChoix(mesPouvoirs(team), T)} valider={T('mobile.ctrlChargeIt')} onValider={(giveKey) => act('turnEventVol', { stealKey: vole, giveKey })} refus={T('mobile.ctrlCancel')} onRefus={() => setVole(null)} /></>
      : <><Titre>{T('mobile.ctrlVolSteal', { name: cible.name })}</Titre><Lot key="vole" choix={enChoix(mesPouvoirs(cible).filter(([, p]) => (p?.charges || 0) > 0), T)} valider={T('mobile.ctrlSteal')} onValider={setVole} /></>;
  }
  if (e.key === 'bossProf') return <><Titre dit={T('mobile.ctrlBossWeapon')}>{nom}</Titre><Themes onChoisir={(subject) => act('turnEventBoss', { subject })} /></>;
  return attend; // troc, pillage : des choix d'emplacement, au tableau
}

// Le coffre : on le touche (ou il s'ouvre seul), il tremble, puis il s'ouvre.
function Malle({ seul, onOuvert }) {
  const { T, calque } = useTour();
  const toile = useRef(null), bouton = useRef(null), vivant = useRef(true), fait = useRef(false), [etat, setEtat] = useState('');
  const ouvre = async () => {
    if (fait.current) return;
    fait.current = true;
    setEtat(' mn-tremble'); vibre(120);
    if (!sansAnimation()) await dodo(620);
    if (!vivant.current) return;
    setEtat('');
    if (!sansAnimation()) await pendant(520, (t) => poseCoffre(toile.current, Math.round((t / 520) * (COFFRE - 1))));
    if (!vivant.current) return;
    poseCoffre(toile.current, COFFRE - 1);
    const R = bouton.current.getBoundingClientRect();
    eclat(calque.current, R.x + R.width / 2, R.y + R.height / 2, '#ffd36a', 22, R.width * 0.6);
    await dodo(420);
    if (vivant.current) onOuvert();
  };
  useEffect(() => {
    vivant.current = true;
    poseCoffre(toile.current, 0);
    const t = seul && setTimeout(ouvre, 500);
    return () => { vivant.current = false; clearTimeout(t); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <button ref={bouton} type="button" className={`mn-malle${etat}`} aria-label={T('mobile.ctrlChestOpen')} onClick={ouvre}><canvas ref={toile} width="440" height="440" /></button>;
}

export function CoffreDepart({ turn }) {
  const { T, act } = useTour(), c = turn.starterChest, [ouvert, setOuvert] = useState(false);
  return (<>
    <Titre dit={ouvert ? T('mobile.ctrlChestPick', { n: c.keep }) : T('mobile.ctrlChestTouch')}>{ouvert ? T('mobile.ctrlChestTitle', { gold: c.gold }) : T('mobile.ctrlChestClosed')}</Titre>
    <div className={`mn-scene${ouvert ? ' mn-ouvert' : ''}`}><Malle onOuvert={() => setOuvert(true)} /></div>
    {ouvert && <Lot choix={objets(c.choices || [])} n={c.keep} valider={T('mobile.ctrlChestTake')} onValider={(k) => act('turnStarterChest', { keys: [].concat(k) })} />}
  </>);
}

export function Butin({ turn }) {
  const { T, act, busy } = useTour(), it = ITEMS[turn.loot.itemKey], [ouvert, setOuvert] = useState(false);
  return (<>
    <Titre dit={ouvert && it ? locDesc(it) : null}>{ouvert && it ? locName(it) : T('mobile.ctrlLoot')}</Titre>
    <div className="mn-scene"><Malle seul onOuvert={() => setOuvert(true)} />{ouvert && it && <span className="mn-sorti"><VueObjet item={it} /></span>}</div>
    <Bouton disabled={busy} onClick={() => act('turnLootDismiss')}>{T('mobile.ctrlLootTake')}</Bouton>
  </>);
}

export function Boutique() {
  const { T, act, busy } = useTour();
  return (<>
    <Titre>{T('mobile.ctrlShopPrompt')}</Titre><div className="mn-scene"><img className="mn-grand mn-flotte" src={image('echoppe')} alt="" /></div>
    <div className="mn-bas"><Bouton disabled={busy} onClick={() => act('turnShopAccept')}>{T('mobile.ctrlShopOpen')}</Bouton><Bouton bois disabled={busy} onClick={() => act('turnShopDismiss')}>{T('mobile.ctrlShopLater')}</Bouton></div>
  </>);
}

export function Combat({ turn }) {
  const { T, act, busy, teamIdx } = useTour(), f = turn.fight || {}, gagne = f.winnerIndex === teamIdx;
  const face = <Face a={f.attackerIndex ?? teamIdx} b={f.boss ? null : f.defenderIndex} vue={<span className="mn-tableau"><img src={EVENT_IMG[f.boss ? 'bossProf' : 'duel'] || EVENT_IMG.duel} alt="" /></span>} />;
  if (f.phase === 'versus') return <><Titre>{T('mobile.ctrlFight')}</Titre>{face}<Bouton disabled={busy} onClick={() => act('turnFightBegin')}>{T('mobile.ctrlFightBegin')}</Bouton></>;
  if (f.phase === 'reward' && gagne && !f.rewardChosen) {
    const prises = [['steal', 'piece', 'Steal'], ['knockback', 'boussole', 'Knockback'], ['loot', 'besace', 'Loot']].filter(([c]) => c !== 'loot' || f.itemsOn !== false);
    return <><Titre>{T('mobile.ctrlFightReward')}</Titre><Lot choix={prises.map(([id, img, t]) => ({ id, vue: <span className="mn-vue-p"><img src={image(img)} alt="" /></span>, nom: T(`mobile.ctrlReward${t}`) }))} valider={T('mobile.ctrlRewardTake')} onValider={(choice) => act('turnFightReward', { choice })} /></>;
  }
  if (f.phase === 'result') return <><Titre>{T('mobile.ctrlFightOver')}</Titre>{face}{f.resultMessage && <p className="mn-dit mn-long">{f.resultMessage}</p>}<Bouton disabled={busy} onClick={() => act('turnFightClose')}>{T('mobile.ctrlContinue')}</Bouton></>;
  return <><Titre dit={T('mobile.ctrlFallback')}>{T('mobile.ctrlWatchBoard')}</Titre>{face}</>;
}
