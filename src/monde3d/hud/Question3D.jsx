// Une question du jeu sur un parchemin, à droite du monde : énoncé, image, son, réponses,
// minuteur, indices. La logique (temps, sons, triche des pouvoirs) est celle du classique : useQuestion.
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useQuestion } from '../../components/Modals/useQuestion';
import { locName } from '../../i18n/content';
import { useT } from '../../i18n';
import { usePouvoirs } from '../../components/Game/Sidebar/usePouvoirs';
import { eclaircir } from '../couleurs';
import { useScene } from '../pont';
import { image } from './images';
import Portrait from './Portrait';
import { Ruban } from './Equipes';
import './habit.css';
import './question.css';

// Les cadres juste et faux ne servent qu'au verdict : on les charge et on les décode dès l'ouverture du plateau, dans un moment creux.
const cadres = [];
const chargerCadres = () => { if (!cadres.length) for (const n of ['plaquette-juste', 'plaquette-faux', 'medaille-juste', 'medaille-faux']) { const i = new Image(); i.src = image(n); i.decode?.().catch(() => {}); cadres.push(i); } };

const lettre = (i) => String.fromCharCode(65 + i);

function Reponse({ i, q, pos }) {
  const { question, ansText, otherA, showTrans, revealed, selected, hintReveal, modeleur, indiceHidden, handleAnswer } = q;
  const texte = ansText(i); const image = question.a_img?.[i]; const otee = indiceHidden.includes(i); const bonne = i === question.c;
  const etat = revealed ? (bonne ? ' juste' : i === selected ? ' faux' : '') : hintReveal && bonne ? ' devinee' : '';
  return (
    <button type="button" className={`reponse${etat}${otee ? ' otee' : ''}${image ? ' imagee' : ''}${modeleur ? ' ivre' : ''}`} disabled={revealed || otee} onClick={() => handleAnswer(i)}
      aria-label={`${lettre(i)} : ${texte || ''}`} style={modeleur ? { animationDelay: `${(pos % 4) * 0.4}s`, animationDuration: `${1.4 + (modeleur - 2) * 0.25}s` } : undefined}>
      <i className="lettre">{lettre(i)}</i>
      <span>{image && <img src={image} alt="" />}{texte && <b>{texte}</b>}{showTrans && otherA(i) && <small>{otherA(i)}</small>}</span>
    </button>
  );
}

function Minuteur({ q }) {
  const { timeLeft, timerRatio, hasBonus, baseFrac, revealed, L } = q; const presse = !revealed && timeLeft <= 5;
  return (
    <div className={`minuteur${presse ? ' presse' : ''}`} role="timer" aria-label={L.time}>
      <div className="tube"><i style={{ width: `${timerRatio * 100}%`, '--teinte': timerRatio > 0.5 ? '#7bdc3f' : timerRatio > 0.22 ? '#ffb52e' : '#ff4a32' }} />{hasBonus && <u style={{ left: `${baseFrac * 100}%` }} />}</div>
      <b aria-live="polite">{timeLeft}</b>
    </div>
  );
}

function Carte({ q, sourd }) {
  const T = useT(); const scene = useScene(); const corps = useRef(null); const dedans = useRef(null); const ref = useRef(null);
  const { question, qText, eText, otherQ, otherE, hasTranslation, showTrans, setShowTrans, L, subjectInfo, bgColor, team, blurStmt, revealed, selected, isCorrect, isBurst, multiIndex, multiTotal, isHardcore, order,
    canUseIndice, usePower, rerollOptions, useQuestionReroll, handleContinue, hasBonus, bonusSeconds, timerHalved, duration, itemBonusTime } = q;
  const choix = order || question.a.map((_, i) => i); const visuel = !!question.img || question.a_img?.some(Boolean);
  const long = (qText?.length || 0) > 190 || Math.max(...question.a.map((_, i) => (q.ansText(i) || '').length)) > 58; const large = visuel || long || question.a.length > 4;
  // Le temps court : aucune réponse ne doit se cacher sous le pli. Le contenu rétrécit juste ce qu'il faut.
  useLayoutEffect(() => {
    const e = corps.current; const c = dedans.current; if (!e || !c) return undefined;
    const ajuster = () => { for (let z = 1; z >= 0.62; z -= 0.04) { c.style.zoom = z; if (e.scrollHeight <= e.clientHeight + 1) break; } };
    ajuster(); const images = [...c.querySelectorAll('img')]; images.forEach((i) => i.addEventListener('load', ajuster)); window.addEventListener('resize', ajuster); document.fonts?.ready.then(ajuster);
    return () => { images.forEach((i) => i.removeEventListener('load', ajuster)); window.removeEventListener('resize', ajuster); };
  }, [question, showTrans]);
  // Le monde glisse sur le côté : l'équipe reste visible à gauche du parchemin
  useEffect(() => { if (!scene) return undefined; const e = ref.current?.getBoundingClientRect(); scene.decaler(e ? Math.min(0.55, (window.innerWidth - e.left) / window.innerWidth) : 0.3); return () => scene.decaler(0); }, [scene, large]);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, [question]);
  // À la révélation, l'explication vient sous les yeux et « Continuer » prend la main
  useEffect(() => { if (!revealed) { corps.current?.scrollTo(0, 0); return; } ref.current?.querySelector('.suite')?.focus({ preventScroll: true }); const e = corps.current; if (e) e.scrollTo({ top: e.scrollHeight, behavior: 'smooth' }); }, [revealed]);
  const verdict = isCorrect ? L.correct : selected != null ? L.wrong : L.timeout;
  return (
    <div ref={ref} className={`parchemin feuille${large ? ' large' : ''}${isBurst ? ' maudite' : ''}${isHardcore ? ' enfer' : ''}${revealed ? (isCorrect ? ' gagnee' : ' ratee') : ''}`} role="dialog" tabIndex={-1} aria-modal="false" aria-label={L.choose} style={sourd ? { pointerEvents: 'none' } : undefined}>
      <header style={{ '--c': eclaircir(bgColor) }}>
        <Ruban>{locName(subjectInfo)}</Ruban>
        <span className="equipe-q" style={{ '--c': team?.color }}><i><Portrait team={team} /></i>{team?.name}</span>
      </header>
      {(isBurst || isHardcore) && <p className="sceau">{isBurst ? T('game.q.curse', { i: multiIndex, n: multiTotal }) : T('game.q.hell')}</p>}
      <div className="corps" ref={corps} tabIndex={-1}><div ref={dedans}>
        <div className={`enonce${blurStmt ? ' brouille' : ''}`}><h3>{qText}</h3>{showTrans && otherQ && <p className="autre-langue">{otherQ}</p>}</div>
        {blurStmt && <p className="autre-langue">{T('game.q.blur')}</p>}
        {hasTranslation && !blurStmt && <button type="button" className="traduire" onClick={() => setShowTrans((v) => !v)}>{(showTrans ? L.hideTrans : L.showTrans).replace(/^\S+ /, '')}</button>}
        {question.audio && <div className="ecoute"><span aria-hidden="true">🔊</span><audio key={question.audio} src={question.audio} autoPlay controls controlsList="nodownload noplaybackrate" /></div>}
        <div className={question.img ? 'cote' : undefined}>
          {question.img && <figure className={`${blurStmt ? 'brouille ' : ''}${question.render === 'silhouette' ? 'silhouette' : ''}`}><img src={question.img} alt="" /></figure>}
          <div className="reponses-q">{choix.map((i, pos) => <Reponse key={i} i={i} q={q} pos={pos} />)}</div>
        </div>
        {revealed && eText && <p className="explication">{eText}{showTrans && otherE && <em>{otherE}</em>}</p>}
      </div></div>
      <footer>
        {revealed ? (<><strong className="verdict">{verdict}</strong><button type="button" className="suite bouton" onClick={handleContinue}>{L.continue}</button></>) : (<>
          <Minuteur q={q} />
          <div className="aides">
            {hasBonus && <span className="note">{T('game.q.bonus', { n: bonusSeconds })}</span>}{timerHalved && <span className="note mal">{T('game.q.halved', { n: duration })}</span>}{itemBonusTime > 0 && !hasBonus && <span className="note">{T('game.q.gear', { n: itemBonusTime })}</span>}
            {canUseIndice && <button type="button" className="aide" onClick={() => usePower('indice')}><i className="gemme" data-pouvoir="indice" />{T('game.q.hint')} <small>×{team.powers.indice.charges}</small></button>}
            {q.clairvoyance && <button type="button" className="aide" title={q.clairvoyance.aide} onClick={q.clairvoyance.agir}><i className="gemme" data-pouvoir="indice" />{q.clairvoyance.nom} <small>×{q.clairvoyance.cout}</small></button>}
            {rerollOptions.map((o, k) => <button key={k} type="button" className="aide" title={o.itemName} onClick={() => useQuestionReroll(o)}><i className="gemme" data-pouvoir="relance" />{T('game.q.reroll')}</button>)}
          </div></>)}
      </footer>
    </div>
  );
}

export default function Question3D({ sourd }) {
  const q = useQuestion(); const clairvoyance = usePouvoirs().ultimes.find((u) => u.cle === 'clair');
  useEffect(() => { // au plus tard quand une question s'ouvre
    if (q.isOpen || !window.requestIdleCallback) { chargerCadres(); return undefined; }
    const attente = requestIdleCallback(chargerCadres, { timeout: 4000 }); return () => cancelIdleCallback(attente);
  }, [q.isOpen]);
  if (!q.isOpen) return null;
  return <div className="q3 habit"><Carte q={{ ...q, clairvoyance }} sourd={sourd} /></div>;
}
