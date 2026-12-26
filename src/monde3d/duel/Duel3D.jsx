// LE DUEL DANS L'ARÈNE. Le lieu en 3D (menus/arene.js) montre les champions, la foule, les récompenses ; ici, les textes, les boutons et
// le cadre du mini-jeu. Les règles, les mini-jeux et leurs scènes sont ceux de la fenêtre classique (components/Fight), sans copie.
import { useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { useGameStore } from '../../store/gameStore';
import { FIGHT_ROUNDS_TO_WIN } from '../../store/fightHandlers';
import { SUBJECTS } from '../../data/subjects';
import { characterById } from '../../data/characters';
import { locName } from '../../i18n/content';
import { useT } from '../../i18n';
import { soundEvent, soundClick } from '../../logic/sounds';
import { resolveMinigame, SceneDuel, MiniJeu, HostDuelRace } from '../../components/Fight/FightModal';
import { DemoScreen } from '../../components/Fight/FightBriefing';
import Ecran from '../menus/useEcran';
import arene from '../menus/arene';
import { net } from '../tour/Cadre';
import { Ruban } from '../hud/Equipes';
import Portrait from '../hud/Portrait';
import Course from './Course';
import { useCommandes } from './commandes';
import '../hud/habit.css';
import './duel.css';

const PROF = { id: 'prof' };
const cote = (team) => ({ perso: team.character ? characterById(team.character) : PROF, couleur: team.color, emoji: team.emoji, nom: team.name });
// La couleur du Prof (rouge sombre) se confond avec celle d'une équipe rouge ou rose : il prend alors le violet
const teinte = (hex) => { const [r, v, b] = [1, 3, 5].map((i) => parseInt(String(hex).slice(i, i + 2), 16) / 255); const M = Math.max(r, v, b); const d = M - Math.min(r, v, b); if (!d) return null; return ((M === r ? (v - b) / d : M === v ? 2 + (b - r) / d : 4 + (r - v) / d) * 60 + 360) % 360; };
const adversaire = (boss, face) => { const a = teinte(boss.color); const b = teinte(face.color); const e = a == null || b == null ? 180 : Math.abs(((a - b + 540) % 360) - 180); return e < 32 ? { ...boss, color: '#7a35c9' } : boss; };
const tete = (team) => (team.character ? team : { ...team, character: 'prof' });

/* --- l'affiche --- */
function Affiche({ fight, suivant, lancer, attente, inerte }) {
  const T = useT(); const jeu = resolveMinigame(fight); const matiere = SUBJECTS[fight.subject] || {}; const nee = useRef(performance.now());
  const passer = () => { if (performance.now() - nee.current > 500) suivant?.(); };
  return (
    <div className={`affiche${suivant ? ' agit' : ''}`} onPointerDown={suivant ? passer : undefined}>
      <div className="programme">
        <h2 className="plaque">{T(jeu.name)}</h2><div className="parchemin"><p className="de">{T('fight.versus.duelOf', { subject: locName(matiere) || fight.subject })}</p><p>{T(jeu.rules)}</p><p className="but">{jeu.winLabel ? T(jeu.winLabel) : T('fight.versus.firstToRounds', { n: FIGHT_ROUNDS_TO_WIN })}</p></div>
        {lancer ? <button type="button" className="bouton agit" onClick={lancer}>{T('m3d.duel.commencer')}</button>
          : attente ? <p className="consigne">{T('m3d.duel.attenteLancement')}</p>
            : suivant && !inerte ? <button type="button" className="consigne toucher agit" onClick={suivant}>{T('m3d.duel.voirRegles')}</button> : null}
      </div>
    </div>
  );
}

/* --- la présentation du jeu --- */
function Presentation({ fight, camps, prets, dire, go }) {
  const T = useT(); const jeu = resolveMinigame(fight); const regle = jeu.howto || { demo: null, goal: jeu.rules, steps: [] }; const premier = useRef(null);
  useEffect(() => { premier.current?.focus({ preventScroll: true }); }, []);
  return (
    <div className="presentation">
      <section className="parchemin regles agit" aria-label={T('fight.briefing.howToPlay')}>
        <div className="dedans"><h2>{T(jeu.name)}</h2><p className="but">{T(regle.goal)}</p>
        <div className="deux"><div className="demo"><DemoScreen type={regle.demo} /></div><ol>{(regle.steps || []).map((e, i) => <li key={i} style={{ '--i': i }}><i>{i + 1}</i><span>{T(e)}</span></li>)}</ol></div>
        <p className="manches">{jeu.winLabel ? T(jeu.winLabel) : T('fight.briefing.firstToWin', { n: FIGHT_ROUNDS_TO_WIN })}</p></div>
      </section>
      {camps.map((t, i) => (
        <div key={i} className={`pret camp${i}`} style={{ '--c': t.color }}><Ruban>{t.name}</Ruban>
          <button ref={i ? undefined : premier} type="button" className={`bouton agit${prets[i] ? ' fait' : ''}`} disabled={prets[i]} onClick={() => dire(i)} aria-label={`${t.name} : ${net(T('fight.briefing.ready'))}`}>{net(T(prets[i] ? 'fight.briefing.readyDone' : 'fight.briefing.ready')).replace(/^✓\s*/, '')}</button></div>
      ))}
      {!go && <p className="consigne">{T('fight.briefing.bothMustBeReady')}</p>}
      {go && <strong className="go" role="status">{T('fight.briefing.go')}</strong>}
    </div>
  );
}

// Sur un téléphone couché, duel.css réduit l'arène d'un bloc : ce qu'on fait glisser dans un mini-jeu doit rester sous le doigt
const sousLeDoigt = (p) => { const e = document.querySelector('.cadre-jeu'); const z = (e?.offsetWidth && e.getBoundingClientRect().width / e.offsetWidth) || 1; return z === 1 ? p : { x: p.x / z, y: p.y / z }; };
/* --- autour du mini-jeu : le bandeau des scores et le cadre --- */
const Etoiles = ({ n, nom }) => { const T = useT(); return <span className="etoiles" role="img" aria-label={T('m3d.duel.manches', { nom, n })}>{Array.from({ length: FIGHT_ROUNDS_TO_WIN }, (_, i) => <i key={i} className={i < n ? 'gagnee' : ''} />)}</span>; };
function Bandeau({ fight, attacker, defender }) {
  const T = useT(); const camp = (t, i, n) => <div className={`camp camp${i}`} style={{ '--c': t.color }}><i className="medaillon"><Portrait team={tete(t)} /></i><Ruban>{t.name}</Ruban><Etoiles n={n} nom={t.name} /></div>;
  return <header className="scores">{camp(attacker, 0, fight.wins.attacker)}<span className="plaque nue">{T('fight.round', { n: fight.round })}</span>{camp(defender, 1, fight.wins.defender)}</header>;
}
function Jeu({ fight, attacker, defender }) { // les jeux à points affichent eux-mêmes leur score
  return <>{!resolveMinigame(fight).pointsBased && <Bandeau fight={fight} attacker={attacker} defender={defender} />}<div className="cadre-jeu"><MotionConfig transformPagePoint={sousLeDoigt}><MiniJeu fight={fight} attacker={attacker} defender={defender} /></MotionConfig></div></>;
}

/* --- la récompense --- */
function Recompense({ fight, gagnant, boss, choisit, fermer }) {
  const T = useT(); const r = fight.reward; const des = r?.dice?.length ? r.dice : null; const bouton = useRef(null);
  useEffect(() => { if (fight.phase === 'result') bouton.current?.focus({ preventScroll: true }); }, [fight.phase]);
  return (
    <div className={`recompense ${fight.phase}`}>
      <h2 className="plaque" role="status">{T(boss ? 'm3d.duel.gagneBoss' : 'm3d.duel.gagne', { nom: gagnant.name })}</h2>
      {fight.phase === 'reward' && !r && <p className="consigne">{choisit ? net(T('fight.reward.choose')).replace(/\s*:$/, '') : T('m3d.duel.attenteChoix', { nom: gagnant.name })}</p>}
      {fight.phase === 'reward' && des && <p className={`somme${r.rolling ? '' : ' montre'}`} aria-live="polite">{!r.rolling && <strong>{des.reduce((a, b) => a + b, 0)}</strong>}</p>}
      {fight.phase === 'result' && <div className="issue"><p className="parchemin">{net(String(fight.resultMessage ?? '').replace(/(\d+)\s*\u{1F4B0}/gu, (_, n) => T('m3d.duel.pieces', { n })))}</p>{fermer && <button ref={bouton} type="button" className="bouton agit" onClick={fermer}>{T('fight.reward.backToBoard')}</button>}</div>}
    </div>
  );
}

export default function Duel3D({ echec }) {
  const T = useT(); const duel = useGameStore((s) => s.showFight); const teams = useGameStore((s) => s.teams); const surface = useGameStore((s) => s.connectionMode); const miroir = useGameStore((s) => !!s._mirror); const objets = useGameStore((s) => s.itemsEnabled()); const chemin = useGameStore((s) => !!s.movePath?.length);
  const fightBegin = useGameStore((s) => s.fightBegin); const fightStart = useGameStore((s) => s.fightStart); const fightChooseReward = useGameStore((s) => s.fightChooseReward); const closeFight = useGameStore((s) => s.closeFight); const cmd = useCommandes((s) => s.cmd);
  const attaquant = duel && teams[duel.attackerIndex]; const defenseur = duel && (teams[duel.defenderIndex] ?? (duel.boss && attaquant ? adversaire(duel.boss, attaquant) : duel.boss)); const fight = attaquant && defenseur ? duel : null; 
  const phase = cmd && fight?.phase === 'briefing' ? 'versus' : fight?.phase; // en ligne, le duelliste lance le duel depuis l'affiche
  const [vu, setVu] = useState(false); const [prets, setPrets] = useState([false, false]); const [reponses, setReponses] = useState([false, false]); const go = prets[0] && prets[1];
  useEffect(() => { useCommandes.setState({ vivant: true }); return () => useCommandes.setState({ vivant: false }); }, []);
  useEffect(() => { if (fight) soundEvent(); else setVu(false); }, [!!fight]);
  useEffect(() => { setPrets([false, false]); }, [phase, !!fight]);
  // L'affiche avance seule, une fois l'arène visible ; jamais sur un miroir : l'hôte mène le duel
  useEffect(() => { if (phase !== 'versus' || !vu || miroir) return undefined; const h = setTimeout(fightBegin, 4200); return () => clearTimeout(h); }, [phase, vu, miroir, fightBegin]);
  useEffect(() => { if (!go || phase !== 'briefing' || miroir) return undefined; soundEvent(); const h = setTimeout(fightStart, 1200); return () => clearTimeout(h); }, [go, phase, miroir, fightStart]);
  // Ce qui s'est vraiment passé, pour ne pas montrer un vol ou un recul qui n'a pas eu lieu
  const avant = useRef(null); const fait = useRef(null); const suite = useRef({ n: 0, en: false }); if (!!fight !== suite.current.en) suite.current = { n: suite.current.n + (fight ? 1 : 0), en: !!fight };
  const gagne = fight?.winnerSide === 'attacker' ? 0 : fight?.winnerSide === 'defender' ? 1 : null; const camps = fight ? [attaquant, defenseur] : [];
  if (fight && phase !== 'result') { avant.current = camps.map((t) => t.money ?? 0); fait.current = null; }
  if (phase === 'result' && !fait.current) { const c = fight.reward?.choice; const or = gagne != null && (camps[gagne].money ?? 0) > (avant.current?.[gagne] ?? Infinity); fait.current = fight.bossFight ? (gagne === 0 ? 'butin' : chemin ? 'recul' : 'rien') : c === 'steal' ? (or ? 'or' : 'rien') : c === 'knockback' ? (chemin ? 'recul' : 'rien') : c === 'loot' ? 'butin' : 'rien'; }

  const moi = cmd && fight ? (cmd.myTeamIdx === fight.attackerIndex ? 0 : cmd.myTeamIdx === fight.defenderIndex ? 1 : null) : null;
  const inerte = miroir && !cmd; const choisit = !!fight && phase === 'reward' && !fight.reward && (cmd ? moi === gagne && !cmd.fight.rewardChosen : !miroir); const butin = cmd ? cmd.fight.itemsOn !== false : objets; const choisir = cmd ? cmd.onReward : fightChooseReward;
  const course = !!cmd || (!!fight?.race && !(fight.wtp && surface !== 'online')); // en ligne, la question peut arriver un instant après
  const VueCourse = useMemo(() => function Vue(p) { // la course de l'hôte ou du spectateur ; en ligne, celle du duelliste (cmd) la remplace
    const c = useCommandes((s) => s.cmd); const v = c || p; const r = v.fight.race?.answered; const a = !!r?.attacker; const d = !!r?.defender;
    useEffect(() => { setReponses([a, d]); }, [a, d]); useEffect(() => () => setReponses([false, false]), []);
    const G = useGameStore.getState(); return <Course fight={v.fight} teams={v.teams || p.teams} myTeamIdx={v.myTeamIdx} onAnswer={v.onAnswer} nomDe={(q) => { const f = G.showFight; return (q === 'attacker' ? p.teams[p.fight.attackerIndex] : p.teams[p.fight.defenderIndex] ?? f?.boss)?.name; }} />;
  }, []);
  const VueHote = useMemo(() => (p) => <HostDuelRace {...p} Vue={VueCourse} />, [VueCourse]);

  const jeu = fight ? {
    duel: suite.current.n, phase, course, cotes: camps.map(cote), gagnant: gagne, faits: phase === 'briefing' ? prets : phase === 'minigame' && course ? reponses : [false, false], manches: [fight.wins?.attacker ?? 0, fight.wins?.defender ?? 0],
    choix: fight.reward?.choice || null, des: fight.reward?.dice, roule: !!fight.reward?.rolling, suite: phase === 'result' ? fait.current : null,
    options: ['steal', 'knockback', ...(butin ? ['loot'] : [])].map((rw) => ({ rw, nom: T(`fight.reward.${rw}.name`), tag: T(`fight.reward.${rw}.tag`) })),
    choisir: (rw) => { if (choisit) { soundClick(); choisir(rw); } }, pret: () => setVu(true),
  } : null;
  const plein = phase === 'minigame' && !course;
  return (
    <>
      <span style={{ pointerEvents: choisit ? 'auto' : 'none' }}><Ecran D={arene} ouvert={!!fight} jeu={jeu} echec={echec} /></span>
      {fight && (vu || phase === 'minigame') && (
        <div className={`duel3 habit ${phase}${plein ? ' plein' : ''}${inerte ? ' inerte' : ''}`} data-vu={vu || undefined}>
          {phase === 'versus' && <Affiche fight={fight} inerte={inerte} suivant={miroir ? null : fightBegin} lancer={cmd && moi === 0 ? cmd.onBegin : null} attente={!!cmd && moi !== 0} />}
          {phase === 'briefing' && <Presentation fight={fight} camps={camps} prets={prets} go={go} dire={(i) => { soundClick(); setPrets((p) => p.map((x, j) => x || j === i)); }} />}
          {phase === 'minigame' && course && camps.map((t, i) => <div key={i} className={`pret camp${i}`} style={{ '--c': t.color }}><Etoiles n={fight.wins?.[i ? 'defender' : 'attacker'] ?? 0} nom={t.name} /><Ruban>{t.name}</Ruban></div>)}
          {phase === 'minigame' && cmd && <VueCourse fight={cmd.fight} teams={teams} />}
          {phase === 'minigame' && !cmd && <SceneDuel fight={fight} attacker={attaquant} defender={defenseur} teams={teams} connectionMode={surface} Stage={Jeu} Course={VueHote} />}
          {(phase === 'reward' || phase === 'result') && gagne != null && <Recompense fight={fight} gagnant={camps[gagne]} boss={gagne === 1 && fight.bossFight} choisit={choisit} fermer={cmd ? cmd.onClose : miroir ? null : closeFight} />}
        </div>
      )}
    </>
  );
}
