// La feuille à imprimer : noir sur blanc, sans image ni aplat. Cachée à l'écran, seule visible à l'impression.
import { useMemo } from 'react';
import { niveau, nomMatiere, pluriel, reponsesDonnees } from './parts';

function Tableau({ titre, tete, lignes }) {
  if (!lignes.length) return null;
  return (
    <section>
      <h2>{titre}</h2>
      <table>
        <thead><tr><th>{tete}</th><th>Justes</th><th>Posées</th><th>Réussite</th><th /></tr></thead>
        <tbody>{lignes.map((l) => <tr key={l.cle}><td>{l.nom}</td><td>{l.correct}</td><td>{l.answered}</td><td>{l.rate} %</td><td><i style={{ width: `${l.rate * 0.32}mm` }} />{niveau(l.rate)[1]}</td></tr>)}</tbody>
      </table>
    </section>
  );
}

function Question({ q, reponses }) {
  const { choix, answers, correctIndex } = useMemo(() => reponsesDonnees(reponses, q), [q, reponses]);
  const fausses = answers.filter((a, i) => i !== correctIndex && choix.get(a)).map((a) => `${a} (${choix.get(a)} fois)`);
  return (
    <li>
      <b>{q.qText}</b> <span>{nomMatiere(q.subject)}, {pluriel(q.correct, 'juste')} sur {q.asked}</span>
      {answers[correctIndex] && <p>✓ {answers[correctIndex]}</p>}
      {fausses.length > 0 && <p>✗ Choisi à tort : {fausses.join(' ; ')}</p>}
      {q.explanation && <p className="exp">{q.explanation}</p>}
    </li>
  );
}

export default function Feuille({ titre, phrase, questions, reponses, tableaux }) {
  return (
    <div className="bil-feuille">
      <h1>{titre}</h1><p>{phrase}</p>
      {questions.length > 0 && <section><h2>Questions à reprendre</h2><ol>{questions.map((q) => <Question key={`${q.subject} ${q.qText}`} q={q} reponses={reponses} />)}</ol></section>}
      {tableaux.map((t) => <Tableau key={t.titre} {...t} />)}
    </div>
  );
}
