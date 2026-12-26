// Racine du bilan de classe (URL `?analyse`) : le carnet de l'expédition, posé sur une table.
// Charge les parties archivées (quete_game_stats), tient le choix de la classe et la partie ouverte.
import { useEffect, useRef, useState } from 'react';
import { fetchGameStats, fetchClassLabels } from '../../logic/sessionConfig';
import GameReport, { exportCsv } from './GameReport';
import ClassTrends from './ClassTrends';
import Livre from './Livre';
import { Bouton, Vide, quand } from './parts';
import '../../styles/dashboard.css';

export default function DashboardApp() {
  const [rows, setRows] = useState([]);
  const [labels, setLabels] = useState([]);
  const [classe, setClasse] = useState('');
  const [chapitre, setChapitre] = useState('revoir');
  const [ouverte, setOuverte] = useState(null);
  const [volet, setVolet] = useState('revoir');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const demande = useRef(0);

  const load = () => {
    const n = ++demande.current; setLoading(true); setError(null); // une réponse en retard n'écrase pas la classe choisie ensuite
    Promise.all([fetchGameStats({ classLabel: classe || null }), fetchClassLabels()])
      .then(([r, l]) => { if (n !== demande.current) return; setRows(r); setLabels(l); setLoading(false); })
      .catch((e) => { if (n !== demande.current) return; setError(e.message || 'Chargement impossible'); setLoading(false); });
  };
  useEffect(load, [classe]);

  const tries = [...labels].sort((a, b) => a.localeCompare(b, 'fr', { numeric: true }));
  const fin = ouverte?.ended_at || ouverte?.data?.endedAt;
  return (
    <div className="bil">
      <header className="bil-haut">
        {ouverte ? (
          <>
            <Bouton bois onClick={() => setOuverte(null)}>Retour</Bouton>
            <p className="bil-titre">{ouverte.class_label && <b className="bil-etiquette choisie">{ouverte.class_label}</b>}<span>{quand(fin)}</span></p>
            <Bouton onClick={() => exportCsv(ouverte.data || {}, { classLabel: ouverte.class_label, endedAt: fin })}>Tableur CSV</Bouton>
          </>
        ) : (
          <>
            <p className="bil-enseigne">Carnet d’expédition</p>
            <nav className="bil-classes" aria-label="Choisir une classe">
              {['', ...tries].map((l) => <button key={l} type="button" aria-pressed={classe === l} className={`bil-etiquette${classe === l ? ' choisie' : ''}`} onClick={() => setClasse(l)}>{l || 'Toutes les classes'}</button>)}
            </nav>
            <button type="button" className="bil-recharger" onClick={load} aria-label="Recharger les parties" title="Recharger les parties"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5" /></svg></button>
          </>
        )}
        {!loading && !error && (ouverte || rows.length > 0) && <Bouton onClick={() => window.print()}>Imprimer</Bouton>}
      </header>
      {error ? <Livre chapitres={[]} gauche={<Vide titre="Le carnet ne s’ouvre pas">{error}</Vide>} droite={<Vide img="navire">Vérifie la connexion à internet, puis réessaie.<br /><Bouton onClick={load}>Réessayer</Bouton></Vide>} />
        : loading ? <Livre chapitres={[]} gauche={<Vide titre="Le carnet s’ouvre…" />} droite={null} />
          : ouverte ? <GameReport row={ouverte} chapitre={volet} setChapitre={setVolet} />
            : <ClassTrends rows={rows} classe={classe} chapitre={chapitre} setChapitre={setChapitre} onOpen={(r) => { setVolet('revoir'); setOuverte(r); }} />}
    </div>
  );
}
