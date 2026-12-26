// Les parties archivées, de la plus récente à la plus ancienne ; toucher l'une d'elles ouvre son rapport.
import { Ile, Taux, nomMatiere, pluriel, quand } from './parts';

export default function GameList({ rows, onOpen }) {
  return (
    <>
      <h1>Les parties jouées</h1>
      <ul className="bil-parties">
        {rows.map((r) => {
          const reponses = (r.data?.answers || []).filter((a) => !a.abandoned); const justes = reponses.filter((a) => a.correct).length;
          const sujets = r.subjects?.length ? r.subjects : r.data?.subjects || [];
          return (
            <li key={r.id}>
              <button type="button" onClick={() => onOpen(r)}>
                <Taux taux={reponses.length ? Math.round((justes / reponses.length) * 100) : 0} />
                <span className="bil-texte">
                  <b>{r.class_label || 'Sans classe'}</b>
                  <small>{quand(r.ended_at || r.data?.endedAt)}</small>
                  <small>{pluriel((r.data?.teams || []).length, 'équipe')}, {pluriel(reponses.length, 'question')}</small>
                </span>
                <span className="bil-iles" title={sujets.map(nomMatiere).join(', ')}>{sujets.slice(0, 3).map((s) => <Ile key={s} sujet={s} />)}{sujets.length > 3 && <em>+{sujets.length - 3}</em>}</span>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4l8 8-8 8" /></svg>
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}
