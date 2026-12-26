// La question sur son parchemin. La bonne réponse n'arrive du tableau qu'après révélation.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Bouton, Gemme, Heros1, nomTheme, useTour, vibre } from './pieces';

// Compte à rebours d'affichage, insensible au décalage d'horloge : `deadline` et
// `publishedAt` viennent tous deux de l'hôte, seul leur écart compte ; on le recale sur
// l'horloge du téléphone à chaque publication. Le tableau reste maître du temps réel.
function useCompte(deadline, publishedAt, fige) {
  const [reste, setReste] = useState(null);
  useEffect(() => {
    if (!deadline || fige) return undefined;
    const fin = publishedAt ? Date.now() + Math.max(0, deadline - publishedAt) : deadline;
    const lit = () => setReste(Math.max(0, Math.ceil((fin - Date.now()) / 1000)));
    lit();
    const h = setInterval(lit, 250);
    return () => clearInterval(h);
  }, [deadline, publishedAt, fige]);
  return reste;
}

/** `q` : la question publiée ; `revele`, `bon` : le verdict ; `onRepond(i)` ; `pied` : ce qui se touche dessous. */
export function Parchemin({ q, revele, bon, onRepond, pied, verdict }) {
  const { T, en, team, teamIdx, busy, session } = useTour();
  const roule = useRef(null), heros = useRef(null), total = useRef(30);
  const [choix, setChoix] = useState(null), [dense, setDense] = useState(false), [suite, setSuite] = useState(false);
  const reste = useCompte(q.deadline, session.publishedAt, revele);
  if (reste > total.current) total.current = reste;
  const texte = (en && q.q_en) || q.q, dit = (i) => (en && q.a_en?.[i]) || q.a?.[i], pourquoi = (en && q.explanation_en) || q.explanation;
  const duo = !revele && (q.a_img?.some(Boolean) || (q.img && (q.a || []).every((_, i) => { const r = `${dit(i) || ''}`; return r.length < 20 && !r.split(/[\s-]/).some((m) => m.length > 8); })));
  const mesure = () => {
    const D = roule.current;
    if (!D) return;
    if (D.scrollHeight > D.clientHeight + 1) setDense(true);
    setSuite(D.scrollHeight - D.scrollTop - D.clientHeight > 6);
  };
  useLayoutEffect(mesure);
  useEffect(() => { addEventListener('resize', mesure); document.fonts?.ready.then(mesure); return () => removeEventListener('resize', mesure); }, []);
  useEffect(() => { if (!busy && !revele) setChoix(null); }, [busy, revele]);
  useEffect(() => {
    if (!revele) return;
    roule.current.scrollTop = 0;
    vibre(bon ? [60, 60, 60] : 160);
    if (bon) heros.current?.saute();
  }, [revele, bon]);
  return (
    <div className={`mn-q${dense ? ' mn-dense' : ''}`}>
      <div className={`mn-guet${revele && !bon ? ' mn-triste' : ''}`}><Heros1 ref={heros} team={team} index={teamIdx} /></div>
      <div className="mn-parchemin"><div ref={roule} className={`mn-roule${suite ? ' mn-suite' : ''}`} onScroll={mesure}>
        <div className="mn-theme">
          {revele ? <b className={`mn-verdict${bon ? '' : ' mn-rate'}`} role="status">{verdict}</b> : <>
            <b>{nomTheme(q.subject, en)}{q.multiTotal > 1 && <small>{T('mobile.ctrlBurst', { n: q.multiIndex, total: q.multiTotal })}</small>}</b>
            {reste != null && <><span className={`mn-temps${reste <= 8 ? ' mn-court' : ''}`}><i style={{ transform: `scaleX(${reste / total.current})` }} /></span><span className="mn-secondes">{reste}</span></>}
          </>}
        </div>
        <h2 className="mn-enonce">{texte}</h2>
        {q.img && <img className={`mn-image${q.render === 'silhouette' && !revele ? ' mn-noire' : ''}`} src={q.img} alt="" onLoad={mesure} />}
        {q.audio && <audio key={q.audio} src={q.audio} controls controlsList="nodownload" />}
        <div className={`mn-reps${duo ? ' mn-duo' : ''}`}>
          {(q.a || []).map((_, i) => {
            const barree = !revele && (q.hidden || []).includes(i);
            const c = revele ? (i === q.correctIndex ? ' mn-juste' : i === q.selected ? ' mn-fausse' : ' mn-range') : barree ? ' mn-barree' : choix === i ? ' mn-choisie' : '';
            return (
              <button key={i} type="button" className={`mn-rep${c}`} disabled={barree || revele || busy} onClick={() => { setChoix(i); onRepond(i); }}>
                <i>{String.fromCharCode(65 + i)}</i><span>{q.a_img?.[i] && <img src={q.a_img[i]} alt="" onLoad={mesure} />}{dit(i)}</span>
              </button>
            );
          })}
        </div>
        {revele && pourquoi && <p className="mn-pourquoi">{pourquoi}</p>}
      </div></div>
      <div className="mn-pied">{!revele && choix != null && busy ? <p className="mn-dit">{T('mobile.ctrlAnswerSent')}</p> : pied}</div>
    </div>
  );
}

export function Question({ turn }) {
  const { T, team, act, busy } = useTour(), q = turn.question, revele = !!q.answerRevealed;
  const bon = revele && q.selected != null && q.selected === q.correctIndex, indice = team.powers?.indice?.charges || 0;
  return (
    <Parchemin q={q} revele={revele} bon={bon} onRepond={(index) => act('turnAnswerSelect', { index })}
      verdict={T(bon ? 'mobile.ctrlCorrect' : q.selected != null ? 'mobile.ctrlWrong' : 'mobile.ctrlTimeout')}
      pied={revele ? <Bouton disabled={busy} onClick={() => act('turnQuestionContinue')}>{T('mobile.ctrlContinue')}</Bouton> : <>
        {!q.indiceUsed && indice > 0 && <Gemme k="indice" n={indice} disabled={busy} onClick={() => act('turnUsePower', { key: 'indice' })} />}
        {(q.rerollOptions || []).map((o, i) => <Bouton key={i} bois className="mn-change" disabled={busy} onClick={() => act('turnUseReroll', { optIndex: i })}><span>{T('mobile.ctrlReroll')}<small>{o.itemName}</small></span></Bouton>)}
      </>} />
  );
}
