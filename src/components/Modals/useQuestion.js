// Logique d'une question, commune aux deux habillages (fenêtre classique et parchemin du
// Monde 3D) : textes, minuteur, sons, indices, changement de question. Un seul des deux est
// monté à la fois : c'est lui qui tient l'horloge.
import { useState, useEffect, useCallback, useRef } from 'react';
import { useGameStore } from '../../store/gameStore';
import { SUBJECTS } from '../../data/subjects';
import { questionRerollOptions } from '../../store/effectEngine';
import { soundCorrect, soundWrong, soundTimer, soundKatana, soundReveal } from '../../logic/sounds';

const TIMER_DURATION = 30;

export function useQuestion() {
  const showQuestion = useGameStore((s) => s.showQuestion);
  const selectAnswer = useGameStore((s) => s.selectAnswer);
  const continueQuestion = useGameStore((s) => s.continueQuestion);
  const revealQuestionTimeout = useGameStore((s) => s.revealQuestionTimeout);
  const usePower = useGameStore((s) => s.usePower);
  const teams = useGameStore((s) => s.teams);
  const currentTeam = useGameStore((s) => s.currentTeam);
  const indiceUsed = useGameStore((s) => s.indiceUsed);
  const indiceHidden = useGameStore((s) => s.indiceHidden);
  const rerollUsedState = useGameStore((s) => s.rerollUsed);
  const useQuestionReroll = useGameStore((s) => s.useQuestionReroll);
  const englishMode = useGameStore((s) => s.englishMode);

  // Sélection + révélation vivent dans le STORE (manette téléphone : le TBI et
  // le téléphone de l'équipe active doivent voir le même état). `timeLeft` reste
  // un état local d'AFFICHAGE, recalculé depuis la deadline du store (le TBI est
  // l'horloge de référence : c'est lui qui déclenche le timeout).
  const selected = showQuestion?.selected ?? null;
  const revealed = !!showQuestion?.answerRevealed;
  const deadline = showQuestion?.deadline || null;
  const [timeLeft, setTimeLeft] = useState(TIMER_DURATION);
  const [showTrans, setShowTrans] = useState(false); // afficher la traduction (autre langue)
  // Modeleur de l'espace (Sablier voie) : les réponses changent de place toutes
  // les N s (gêne le clic). `order` = ordre d'AFFICHAGE ; les clics gardent l'index réel.
  const modeleur = showQuestion?.modeleur || null;
  // Clairvoyance (Indice ultime) : la bonne réponse est surlignée AVANT de répondre
  // (on peut toujours cliquer ; la série compte normalement).
  const hintReveal = !!showQuestion?.revealHint;
  const [order, setOrder] = useState(null);
  useEffect(() => {
    const q = showQuestion?.question;
    if (!modeleur || !q) { setOrder(null); return undefined; }
    const n = q.a.length;
    const shuffle = () => {
      const a = Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      setOrder(a);
    };
    shuffle();
    const id = setInterval(shuffle, modeleur * 1000);
    return () => clearInterval(id);
  }, [modeleur, showQuestion?.question]);

  const question = showQuestion?.question;
  // Affichage anglais (repli FR par champ si la traduction manque). `c` (index
  // bonne réponse) reste identique → la bonne réponse reste alignée.
  const en = englishMode && !!question;
  const qText = en && question.q_en ? question.q_en : question?.q;
  const ansText = (idx) => (en && question?.a_en?.[idx]) ? question.a_en[idx] : question?.a?.[idx];
  const eText = en && question?.e_en ? question.e_en : question?.e;
  // « Voir la traduction » : l'AUTRE langue que celle affichée (FR si on montre
  // l'EN, EN si on montre le FR). Disponible seulement si cette autre version existe.
  const otherQ = englishMode ? question?.q : question?.q_en;
  const otherA = (idx) => englishMode ? question?.a?.[idx] : question?.a_en?.[idx];
  const otherE = englishMode ? question?.e : question?.e_en;
  const hasTranslation = !!otherQ;
  const L = englishMode
    ? { explanation: 'Explanation:', correct: 'Correct!', wrong: 'Wrong answer', timeout: "Time's up!", choose: 'Choose your answer', continue: 'Continue', time: 'TIME', showTrans: '🇫🇷 Voir en français', hideTrans: '🇫🇷 Masquer le français' }
    : { explanation: 'Explication :', correct: 'Bonne réponse !', wrong: 'Mauvaise réponse', timeout: 'Temps écoulé !', choose: 'Choisis ta réponse', continue: 'Continuer', time: 'TEMPS', showTrans: '🇬🇧 Voir en anglais', hideTrans: '🇬🇧 Masquer l’anglais' };
  const subject = showQuestion?.subject;
  const timerHalved = showQuestion?.timerHalved;
  // Sablier niv.2/3 divise par 3/4 — meme base que le calcul d'argent du store
  const timerDivisor = showQuestion?.timerDivisor || (timerHalved ? 2 : 1);
  const bonusTime = showQuestion?.bonusTime || 0;
  // Bonus d'equipement / consommable (calcule par le store dans askQuestion)
  const itemBonusTime = showQuestion?.itemBonusTime || 0;
  // Chrono partagé (Double L5) : temps de DÉPART imposé pour cette question de rafale.
  const sharedStart = showQuestion?.sharedStart;
  const confused = showQuestion?.confused; // Confusion (Sablier L5) : énoncé brouillé au départ
  const team = teams[currentTeam];
  const subjectInfo = SUBJECTS[subject] || {};
  // Sablier brisé (ultime) : plafonne le timer MAX (showQuestion.timerCap).
  const timerCap = showQuestion?.timerCap || Infinity;
  const duration = Math.min(timerCap, sharedStart != null ? Math.max(1, sharedStart) : Math.floor(TIMER_DURATION / timerDivisor) + itemBonusTime);

  // Rafale de questions (Double cumulable) : « Question X / N » + ambiance maudite
  const multiIndex = showQuestion?.multiIndex;
  const multiTotal = showQuestion?.multiTotal;
  const isBurst = !!multiTotal && multiTotal > 1;

  const canUseIndice = !indiceUsed && !revealed && team?.powers?.indice?.charges > 0;
  // Objets « changer la question » (équipement plafonné + consommables du sac)
  const rerollOptions = !revealed ? questionRerollOptions(team, rerollUsedState, showQuestion?.subject) : [];

  // Reset d'affichage quand la QUESTION change (sélection/révélation sont déjà
  // remises à zéro par le store avec la nouvelle question).
  useEffect(() => {
    if (question) setShowTrans(false);
  }, [question]);

  // Confusion : l'énoncé est flouté pendant ~3 s au début de la question.
  const [blurStmt, setBlurStmt] = useState(false);
  useEffect(() => {
    if (confused && question) {
      setBlurStmt(true);
      const t = setTimeout(() => setBlurStmt(false), 3000);
      return () => clearTimeout(t);
    }
    setBlurStmt(false);
  }, [confused, question]);

  // (Indice niv.2 : les secondes bonus prolongent la deadline DANS le store —
  // l'affichage suit automatiquement via le tick ci-dessous.)

  // Son de katana à chaque NOUVELLE réponse barrée (ouverture avec éliminations
  // passives, ou ajout par le pouvoir Indice). On compare au compte précédent
  // de la MÊME question (sinon le passage à une nouvelle question repart de 0).
  const slashTrack = useRef({ q: null, count: 0 });
  useEffect(() => {
    const t = slashTrack.current;
    const base = t.q === question ? t.count : 0;
    const count = indiceHidden.length;
    if (count > base) {
      for (let i = 0; i < count - base; i++) setTimeout(() => soundKatana(), i * 110);
    }
    slashTrack.current = { q: question, count };
  }, [question, indiceHidden]);

  // Affichage du temps : recalcul régulier depuis la deadline du store (pas de
  // dérive, et un bonus de temps — qui décale la deadline — est suivi sans code
  // dédié). S'arrête à la révélation.
  useEffect(() => {
    if (!showQuestion || revealed || !deadline) return;
    const tick = () => setTimeLeft(Math.max(0, Math.ceil((deadline - Date.now()) / 1000)));
    tick();
    const iv = setInterval(tick, 250);
    return () => clearInterval(iv);
  }, [question, revealed, deadline, showQuestion]);

  // Sons (compte à rebours) + TIMEOUT : le TBI est l'horloge de référence —
  // c'est LUI qui bascule la révélation à 0 (le téléphone ne fait que refléter).
  useEffect(() => {
    if (!showQuestion || revealed) return;
    if (timeLeft <= 0) { revealQuestionTimeout(); return; }
    if (timeLeft <= 5) soundTimer();
  }, [timeLeft, revealed, showQuestion, revealQuestionTimeout]);

  // Sons de verdict à la RÉVÉLATION (transition), que la réponse vienne du TBI
  // ou du téléphone. Fige aussi l'affichage du temps sur la valeur retenue.
  const prevRevealedRef = useRef(false);
  useEffect(() => {
    if (revealed && !prevRevealedRef.current) {
      if (selected != null && selected === question?.c) soundCorrect();
      else soundWrong();
      // Silhouette (« Qui est ce Pokémon ? ») : jingle de révélation quand l'image
      // passe en couleur, par-dessus le verdict.
      if (question?.render === 'silhouette') setTimeout(() => soundReveal(), 140);
      if (showQuestion?.timeLeftAtReveal != null) setTimeLeft(showQuestion.timeLeftAtReveal);
    }
    prevRevealedRef.current = revealed;
  }, [revealed, selected, question, showQuestion]);

  const handleAnswer = useCallback((idx) => {
    if (revealed) return;
    selectAnswer(idx);
  }, [revealed, selectAnswer]);

  const handleContinue = useCallback(() => {
    if (!revealed) return;
    continueQuestion();
  }, [revealed, continueQuestion]);

  // Temps total réellement disponible (base 30 s + bonus d'équipement déjà inclus
  // dans `duration`, + bonus d'Indice ajouté à timeLeft). Sert d'échelle stable
  // pour la barre afin de matérialiser la zone « bonus » au-delà des 30 s.
  const barMax = Math.max(duration + bonusTime, TIMER_DURATION);
  const timerRatio = Math.min(1, timeLeft / barMax);
  // Zone bonus : portion de la barre située au-delà des 30 s de base.
  const hasBonus = barMax > TIMER_DURATION + 0.5;
  const baseFrac = TIMER_DURATION / barMax;       // position du repère 30 s (0..1)
  const bonusSeconds = Math.round(barMax - TIMER_DURATION);
  const isOpen = !!(showQuestion && question);
  const bgColor = subjectInfo.color || '#888';

  const isCorrect = revealed && selected != null && selected === question?.c;
  const isWrong = revealed && (selected == null || selected !== question?.c);
  const isHardcore = subject === 'hardcore';

  return {
    showQuestion, usePower, useQuestionReroll, englishMode, selected, revealed, timeLeft,
    showTrans, setShowTrans, modeleur, hintReveal, order, question, qText, ansText, eText,
    otherQ, otherA, otherE, hasTranslation, L, subject, timerHalved, bonusTime, itemBonusTime,
    team, duration, multiIndex, multiTotal, isBurst, canUseIndice, rerollOptions, blurStmt,
    barMax, timerRatio, hasBonus, baseFrac, bonusSeconds, isOpen, bgColor, subjectInfo,
    isCorrect, isWrong, isHardcore, indiceHidden, handleAnswer, handleContinue,
  };
}
