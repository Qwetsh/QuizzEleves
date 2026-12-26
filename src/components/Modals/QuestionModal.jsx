import { AnimatePresence, motion } from 'framer-motion';
import TeamAvatar from '../TeamAvatar';
import { locName, loc } from '../../i18n/content';
import { useQuestion } from './useQuestion';
import ModalOverlay from './ModalOverlay';
import '../../styles/temple-modal.css';

// Cadre de pierre (panelStyle de ModalOverlay) — rappelle l'inventaire
const STONE_PANEL = { background: 'transparent', border: 'none', boxShadow: 'none', borderRadius: 24, overflow: 'visible' };

// Réponse éliminée (pouvoir Indice ou objet) : le coup de katana joue À LA POSE
// (montage du composant = instant où la réponse entre dans indiceHidden).
function EliminatedAnswer({ idx, answer }) {
  const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return (
    <motion.div
      className="quiz-answer-eliminated"
      initial={{ scale: reduce ? 1 : 1.02 }}
      animate={{ scale: 1 }}
      transition={{ duration: 0.25 }}
      style={{
        position: 'relative', overflow: 'hidden',
        padding: '18px 20px', borderRadius: 14,
        border: '2px solid rgba(122,94,58,0.12)', background: 'var(--parch-100)',
        fontSize: 22, color: 'var(--ink-500)',
        display: 'flex', alignItems: 'center', gap: 12,
      }}
    >
      {!reduce && (
        <>
          {/* lame brillante qui balaie en diagonale */}
          <motion.span
            aria-hidden
            initial={{ left: '-65%', opacity: 0 }}
            animate={{ left: '125%', opacity: [0, 1, 1, 0] }}
            transition={{ duration: 0.34, ease: 'easeIn' }}
            style={{
              position: 'absolute', top: '-40%', height: '180%', width: '42%',
              transform: 'rotate(18deg)', pointerEvents: 'none', mixBlendMode: 'screen',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.95) 50%, transparent)',
              filter: 'drop-shadow(0 0 7px #fff)',
            }}
          />
          {/* trait de coupe rouge qui reste après le passage de la lame */}
          <motion.span
            aria-hidden
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ delay: 0.17, duration: 0.16 }}
            style={{
              position: 'absolute', left: 10, right: 10, top: '52%', height: 2,
              transformOrigin: 'left', pointerEvents: 'none',
              background: 'linear-gradient(90deg, #c9472f, #e89898)',
              boxShadow: '0 0 6px #c9472f',
            }}
          />
        </>
      )}
      <span style={{
        width: 38, height: 38, borderRadius: 9, background: 'var(--parch-200)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--ink-400)', flexShrink: 0,
      }}>
        {String.fromCharCode(65 + idx)}
      </span>
      <motion.span
        initial={{ x: 0 }}
        animate={reduce ? { x: 0 } : { x: [0, -3, 4, -2, 0] }}
        transition={{ delay: 0.16, duration: 0.24 }}
        style={{ textDecoration: 'line-through' }}
      >
        {answer}
      </motion.span>
    </motion.div>
  );
}

export default function QuestionModal() {
  const {
    usePower, useQuestionReroll, selected, revealed, timeLeft, showTrans, setShowTrans,
    modeleur, hintReveal, order, question, qText, ansText, eText, otherQ, otherA, otherE,
    hasTranslation, L, timerHalved, itemBonusTime, team, duration, multiIndex, multiTotal,
    isBurst, canUseIndice, rerollOptions, blurStmt, timerRatio, hasBonus, baseFrac,
    bonusSeconds, isOpen, bgColor, subjectInfo, isCorrect, isWrong, isHardcore, indiceHidden,
    handleAnswer, handleContinue,
  } = useQuestion();

  // Barres d'égaliseur du timer (habillage rétro) : hauteurs pseudo-aléatoires
  // stables par index, allumées jusqu'au ratio restant, dorées dans la zone bonus.
  const BAR_COUNT = 22;
  const bars = Array.from({ length: BAR_COUNT }, (_, i) => {
    const h = 30 + ((i * 29) % 70);
    const on = i < Math.ceil(timerRatio * BAR_COUNT);
    const frac = i / BAR_COUNT;
    let color = '#3a3f45';
    if (on) {
      if (hasBonus && frac >= baseFrac) color = '#f3c969';
      else if (frac < 0.5) color = '#57c84d';
      else if (frac < 0.78) color = '#e8a13a';
      else color = '#e14b3a';
    }
    return { h: `${h}%`, color };
  });
  const feedColor = !revealed ? '#8b9096' : (isCorrect ? '#57c84d' : '#e8574b');
  const feedText = !revealed ? L.choose : (isCorrect ? `✓ ${L.correct}` : (selected != null ? `✕ ${L.wrong}` : `✕ ${L.timeout}`));

  return (
    <AnimatePresence>
      {isOpen && (
        <ModalOverlay className={`max-w-[820px] ${isCorrect ? 'quiz-correct' : ''} ${isWrong ? 'quiz-wrong' : ''} ${isBurst ? 'quiz-cursed' : ''} ${isHardcore ? 'quiz-hardcore' : ''}`} panelStyle={STONE_PANEL}>
          <div className="rq-frame">
          {/* Barre du haut : bandeau LED catégorie + équipe */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12, flexWrap: 'wrap' }}>
            <div className="rq-lcd" style={{ maxWidth: '68%' }}>
              <span className="rq-lcd__led" style={{ background: bgColor, boxShadow: `0 0 8px ${bgColor}` }} />
              <span className="rq-lcd__txt">
                {subjectInfo.icon} {locName(subjectInfo)}{subjectInfo.biome ? ` · ${loc(subjectInfo, 'biome')}` : ''}
              </span>
            </div>
            <div className="rq-teamchip"><TeamAvatar team={team} size={22} />{team?.name}</div>
          </div>
          <div className="rq-topbadges">

            {isBurst && (
              <div className="quiz-curse-badge">
                <span className="quiz-curse-skull">{'\u{1F480}'}</span>
                Malédiction · Question {multiIndex} / {multiTotal}
              </div>
            )}

            {isHardcore && (
              <div className="quiz-hell-badge">
                <span className="quiz-hell-flame">{'\u{1F525}'}</span>
                Épreuve infernale · niveau lycée
              </div>
            )}

          </div>

          {/* Ecran creme : enonce (+ confusion, traduction) */}
          <div className="rq-screen">
            <div className="rq-screen__kicker">
              {subjectInfo.icon} QUESTION{isBurst ? ` ${multiIndex}/${multiTotal}` : ''} {'\u00b7'} {team?.name}
            </div>
            <div className="rq-screen__text" style={{ filter: blurStmt ? 'blur(8px)' : 'none', transition: 'filter 0.4s ease', userSelect: blurStmt ? 'none' : 'auto' }}>
              {qText}
            </div>
            {blurStmt && <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>🌀 Confusion… l'énoncé se précise.</div>}
            {/* Traduction de la question (autre langue) — bouton + ligne révélée */}
            {hasTranslation && !blurStmt && (
              <button type="button" className="rq-transbtn" onClick={() => setShowTrans((v) => !v)}>
                {showTrans ? L.hideTrans : L.showTrans}
              </button>
            )}
            {showTrans && otherQ && (
              <div className="rq-screen__trans">{otherQ}</div>
            )}

            {/* Image de la question (ex. drapeau à identifier). Floutée aussi
                pendant la Confusion pour rester cohérent avec l'énoncé.
                Mode 'silhouette' (« Qui est ce Pokémon ? ») : l'image est masquée
                en noir (brightness 0) jusqu'à la révélation, puis fond en couleur
                avec un petit « pop ». L'URL du bucket est opaque → jamais de spoil. */}
            {question.img && (() => {
              const silhouette = question.render === 'silhouette';
              const masked = silhouette && !revealed; // encore en ombre chinoise
              return (
                <div className="rq-media" style={{ marginTop: 12, textAlign: 'center', filter: blurStmt ? 'blur(8px)' : 'none', transition: 'filter 0.4s ease' }}>
                  <img
                    src={question.img}
                    alt=""
                    style={{
                      maxWidth: '100%', maxHeight: 260, objectFit: 'contain', borderRadius: 10,
                      boxShadow: masked ? 'none' : '0 4px 14px rgba(0,0,0,0.18)',
                      filter: masked ? 'brightness(0)' : 'brightness(1)',
                      transform: silhouette && revealed ? 'scale(1.05)' : 'scale(1)',
                      transition: 'filter 0.6s ease, transform 0.45s cubic-bezier(.2,1.4,.4,1)',
                    }}
                  />
                </div>
              );
            })()}

            {/* Média AUDIO de l'énoncé (hymnes, cris d'animaux). L'audio EST la
                question → lecteur bien visible, relançable. `key` = URL pour que
                l'extrait se recharge (et rejoue) quand on change de question.
                Nom de fichier opaque → l'URL ne trahit pas la réponse. */}
            {question.audio && (
              <div className="rq-media rq-audio" style={{ marginTop: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 40, lineHeight: 1, marginBottom: 6 }}>🔊</div>
                <audio key={question.audio} src={question.audio} autoPlay controls controlsList="nodownload noplaybackrate" style={{ width: '100%', maxWidth: 420 }} />
              </div>
            )}

          </div>

          {/* Choices - 2x2 grid */}
          <div className={'grid gap-3 grid-cols-1 sm:grid-cols-2' + (modeleur ? ' quiz-modeleur' : '')} style={{ marginTop: 14 }}>
            {(order || question.a.map((_, i) => i)).map((idx, pos) => {
              const shown = ansText(idx); // texte affiché (EN si dispo, sinon FR)
              if (indiceHidden.includes(idx)) {
                return <EliminatedAnswer key={idx} idx={idx} answer={shown} />;
              }

              // Base = .tm-choice (parchemin + liseré pierre) ; surcharge à la révélation
              let choiceStyle = null;
              let letterStyle = null;
              // Clairvoyance : surligne la bonne réponse avant de répondre (clic gardé).
              if (!revealed && hintReveal && idx === question.c) {
                choiceStyle = { border: '2px solid #5b8c3a', background: 'linear-gradient(180deg, #d1f0b8, #a8d889)', color: '#1f3d10' };
                letterStyle = { background: '#5b8c3a', color: '#fff' };
              }
              if (revealed) {
                if (idx === question.c) {
                  choiceStyle = { border: '2px solid #5b8c3a', background: 'linear-gradient(180deg, #d1f0b8, #a8d889)', color: '#1f3d10' };
                  letterStyle = { background: '#5b8c3a', color: '#fff' };
                } else if (idx === selected && idx !== question.c) {
                  choiceStyle = { border: '2px solid #c9472f', background: 'linear-gradient(180deg, #f7c8c8, #e89898)', color: '#5f1a10' };
                  letterStyle = { background: '#c9472f', color: '#fff' };
                } else {
                  choiceStyle = { opacity: 0.4 };
                }
              }

              const letter = String.fromCharCode(65 + idx);
              // Modeleur : ondulation « bourré » en vague, déphasée par position.
              const modeleurStyle = modeleur ? { animationDelay: `${(pos % 4) * 0.4}s`, animationDuration: `${1.4 + (modeleur - 2) * 0.25}s` } : null;
              return (
                <button
                  key={idx}
                  className={'rq-choice' + (modeleur ? ' tm-choice--modeleur' : '')}
                  onClick={() => handleAnswer(idx)}
                  disabled={revealed}
                  aria-label={`Option ${letter}: ${shown}`}
                  style={(choiceStyle || modeleurStyle) ? { ...choiceStyle, ...modeleurStyle } : undefined}
                >
                  <span className="rq-choice-letter" style={letterStyle || undefined}>
                    {letter}
                  </span>
                  <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                    {/* Média de la réponse (ex. drapeau à choisir), aligné sur l'index. */}
                    {question.a_img?.[idx] && (
                      <img src={question.a_img[idx]} alt="" style={{ maxWidth: '100%', maxHeight: 96, objectFit: 'contain', borderRadius: 6 }} />
                    )}
                    {shown && <span>{shown}</span>}
                    {showTrans && otherA(idx) && <span style={{ fontSize: 12.5, fontStyle: 'italic', opacity: 0.72 }}>{otherA(idx)}</span>}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Timer egaliseur + feedback */}
          <div className="rq-timer">
            <span className="rq-timer__label">{L.time}</span>
            <div className="rq-bars">
              {bars.map((b, i) => <div key={i} className="rq-bar" style={{ height: b.h, background: b.color }} />)}
              {hasBonus && <div className="rq-bars__tick" style={{ left: `${baseFrac * 100}%` }} />}
            </div>
            <span className="rq-timer__secs" aria-live="polite">{timeLeft}s</span>
            <span className="rq-timer__feed" style={{ color: feedColor }}>{feedText}</span>
          </div>
          <div>
            {hasBonus && <span className="rq-chip" style={{ color: '#f3c969' }}>{`+${bonusSeconds}s bonus`}</span>}
            {timerHalved && <span className="rq-chip">{`Sablier actif : ${duration}s`}</span>}
            {itemBonusTime > 0 && <span className="rq-chip">{`Equipement : +${itemBonusTime}s`}</span>}
          </div>

          {/* Actions bar */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, minHeight: 40 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              {canUseIndice && !revealed && (
                <button
                  onClick={() => usePower('indice')}
                  className="quiz-indice-btn"
                >
                  <span className="quiz-indice-bulb">{'\u{1F4A1}'}</span>
                  <span className="quiz-indice-label">Indice</span>
                  <span className="quiz-indice-count">x{team.powers.indice.charges}</span>
                </button>
              )}
              {rerollOptions.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => useQuestionReroll(opt)}
                  className="quiz-reroll-btn"
                  title={`Changer la question (${opt.itemName})`}
                >
                  <span style={{ fontSize: 17 }}>{'\u{1F504}'}</span>
                  <span>Changer</span>
                </button>
              ))}
            </div>
            {revealed && (
              <button className="rg-btn" onClick={handleContinue}>
                {L.continue}
              </button>
            )}
          </div>

          {/* Explanation */}
          {revealed && eText && (
            <div className="rq-explain">
              <strong>{L.explanation}</strong> {eText}
              {showTrans && otherE && <div style={{ fontSize: 14, fontStyle: 'italic', opacity: 0.78, marginTop: 4 }}>{otherE}</div>}
            </div>
          )}
          </div>
        </ModalOverlay>
      )}
    </AnimatePresence>
  );
}
