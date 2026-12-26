// Les questions ratées, de la moins réussie à la mieux réussie, et le détail de l'une d'elles.
import { useMemo } from 'react';
import { Bouton, Ile, Taux, nomMatiere, pluriel, reponsesDonnees } from './parts';

export const cleQ = (q) => `${q.subject} ${q.qText}`;

function Reponses({ q, reponses }) {
  const { choix, sansReponse, answers, correctIndex } = useMemo(() => reponsesDonnees(reponses, q), [reponses, q]);
  const piege = Math.max(0, ...answers.map((a, i) => (i === correctIndex ? 0 : choix.get(a) || 0)));
  return (
    <>
      <ul className="bil-reponses">
        {answers.map((a, i) => {
          const n = choix.get(a) || 0; const juste = i === correctIndex;
          return (
            <li key={i} className={juste ? 'juste' : n && n === piege ? 'fausse' : ''}>
              <i aria-hidden="true">{juste ? '✓' : n ? '✗' : ''}</i>
              <span>{a || `Réponse ${String.fromCharCode(65 + i)} (image)`}<small>{juste ? `Bonne réponse${n ? `, choisie ${n} fois` : ''}` : n ? `Choisie ${n} fois` : ''}</small></span>
            </li>
          );
        })}
      </ul>
      {sansReponse > 0 && <p className="bil-note">Temps écoulé sans réponse : {sansReponse} fois.</p>}
      {q.explanation && <div className="bil-explication"><h3>À expliquer</h3><p>{q.explanation}</p></div>}
    </>
  );
}

/** Page de droite : une question en grand, lisible au tableau. */
export function QuestionEnGrand({ q, reponses, fermer }) {
  return (
    <article className="bil-detail">
      <header><Ile sujet={q.subject} /><p><b>{nomMatiere(q.subject)}</b>{q.theme && <span>{q.theme}</span>}</p><Taux taux={q.rate} /><Bouton bois onClick={fermer}>Fermer</Bouton></header>
      <h2>{q.qText}</h2>
      <p className="bil-bilan">Posée {q.asked} fois, réussie {q.correct} fois.</p>
      <Reponses q={q} reponses={reponses} />
    </article>
  );
}

export function ListeQuestions({ liste, ouverte, ouvrir, reponses, dedans }) {
  return (
    <ol className="bil-questions">
      {liste.map((q) => {
        const c = cleQ(q); const oui = ouverte === c;
        return (
          <li key={c}>
            <button type="button" className={oui ? 'ouverte' : ''} aria-expanded={oui} onClick={() => ouvrir(oui ? null : c)}>
              <Taux taux={q.rate} />
              <span className="bil-texte"><b>{q.qText}</b><small>{nomMatiere(q.subject)}, {pluriel(q.correct, 'juste')} sur {q.asked}</small></span>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg>
            </button>
            {oui && dedans && <div className="bil-dedans"><Reponses q={q} reponses={reponses} /></div>}
          </li>
        );
      })}
    </ol>
  );
}
