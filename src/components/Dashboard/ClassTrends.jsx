// Le carnet d'une classe (ou de toutes) : ce qui n'est pas compris d'une partie à l'autre, puis la progression.
import { useMemo } from 'react';
import { computeClassTrends } from '../../logic/statsAggregate';
import GameList from './GameList';
import Livre, { ARevoir } from './Livre';
import { JOUR, Taux, Vide, nomMatiere, pluriel, quand } from './parts';
import Feuille from './Feuille';

/** Le sentier : une médaille par partie, d'autant plus haute que la classe a réussi. */
function Sentier({ parties, relie }) {
  const y = (t) => 92 - t * 0.8; const x = (i) => ((i + 0.5) / parties.length) * 100;
  return (
    <div className={`bil-sentier${parties.length > 6 ? ' serre' : ''}`}>
      {[0, 50, 100].map((t) => <span key={t} className="bil-cote" style={{ '--y': y(t) / 100 }}>{t} %</span>)}
      <div className="bil-defile" tabIndex={0} role="img" aria-label={parties.map((s) => `${quand(s.endedAt, JOUR)} : ${s.rate} %`).join(', ')} ref={(e) => { if (e) e.scrollLeft = e.scrollWidth; }}>
        <div style={{ minWidth: parties.length * (parties.length > 6 ? 46 : 72) }}>
          {relie && parties.length > 1 && <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points={parties.map((s, i) => `${x(i)},${y(s.rate)}`).join(' ')} /></svg>}
          {parties.map((s, i) => (
            <div key={s.id || i} className="bil-etape" style={{ left: `${x(i)}%`, width: `${100 / parties.length}%` }}>
              <span style={{ top: `${y(s.rate)}%` }}><Taux taux={s.rate} /></span>
              <p>{quand(s.endedAt, JOUR)}{!relie && s.classLabel && <small title={s.classLabel}>{s.classLabel}</small>}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ClassTrends({ rows, classe, chapitre, setChapitre, onOpen }) {
  const trends = useMemo(() => computeClassTrends(rows), [rows]);
  const reponses = useMemo(() => rows.flatMap((r) => r.data?.answers || []), [rows]);
  // Une question posée plusieurs fois en dit plus long ; à défaut, celles ratées une seule fois
  const { ratees, uneFois } = useMemo(() => {
    const L = trends.recurringHard.filter((q) => q.rate < 100); const plusieurs = L.filter((q) => q.asked >= 2);
    return plusieurs.length ? { ratees: plusieurs.slice(0, 30), uneFois: false } : { ratees: L.slice(0, 30), uneFois: true };
  }, [trends]);
  const t = trends.totals;
  const phrase = `${pluriel(t.games, 'partie')}, ${pluriel(t.answered, 'question posée', 'questions posées')}, ${t.rate} % de bonnes réponses.`;
  const memeClasse = classe || new Set(trends.sessions.map((s) => s.classLabel)).size === 1;

  if (!trends.sessions.length) {
    return (
      <Livre
        chapitres={[]} gauche={<Vide titre={classe ? `Rien encore pour ${classe}` : 'Le carnet est encore vierge'}>Termine une partie avec des matières du collège ou du lycée : elle s’inscrira ici toute seule.</Vide>}
        droite={<Vide img="navire">Tu verras alors les questions les plus ratées, les matières fragiles et la progression de chaque classe.</Vide>}
      />
    );
  }
  return (
    <>
      <Livre
        chapitres={[['revoir', 'À revoir'], ['parties', 'Les parties']]} chapitre={chapitre} choisir={setChapitre}
        {...(chapitre === 'revoir'
          ? ARevoir({ phrase, ratees, reponses, matieres: trends.subjectMastery, note: uneFois && ratees.length ? 'Chaque question n’a été posée qu’une fois : à confirmer lors d’une prochaine partie.' : null })
          : {
            gauche: <GameList rows={rows} onOpen={onOpen} />,
            droite: (
              <>
                <h2>{memeClasse ? 'La progression' : 'La réussite, partie par partie'}</h2>
                <p className="bil-note">{phrase}{memeClasse ? '' : ' Choisis une classe pour suivre sa progression.'}</p>
                <Sentier parties={trends.sessions} relie={memeClasse} />
              </>
            ),
          })}
      />
      <Feuille
        titre={classe ? `Bilan de la classe ${classe}` : 'Bilan de toutes les classes'} phrase={phrase} questions={ratees} reponses={reponses}
        tableaux={[
          { titre: 'Matières, de la plus fragile à la mieux réussie', tete: 'Matière', lignes: trends.subjectMastery.map((s) => ({ ...s, cle: s.subject, nom: nomMatiere(s.subject) })) },
          { titre: 'Parties jouées', tete: 'Partie', lignes: trends.sessions.map((s, i) => ({ ...s, cle: s.id || i, nom: `${quand(s.endedAt)}${s.classLabel ? `, ${s.classLabel}` : ''}` })) },
        ]}
      />
    </>
  );
}
