// Le carnet ouvert : des marque-pages en cuir, une page à gauche, une page à droite.
// Sur un petit écran, il n'a plus qu'une page : la gauche, puis la droite dessous.
import { useEffect, useRef, useState } from 'react';
import { Matieres } from './parts';
import { ListeQuestions, QuestionEnGrand, cleQ } from './Questions';

const LARGE = '(min-width: 900px)';
export function useLarge() {
  const [oui, setOui] = useState(() => window.matchMedia(LARGE).matches);
  useEffect(() => { const m = window.matchMedia(LARGE); const f = () => setOui(m.matches); m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  return oui;
}

/** Les deux pages du chapitre « À revoir », communes à la classe et à une partie. */
export const ARevoir = (p) => ({ avecQuestion: p });

function Ratees({ phrase, ratees, reussies = [], reponses, note, ouverte, ouvrir, large }) {
  return (
    <>
      <h1>Ce qui n’est pas compris</h1>
      <p className="bil-note">{phrase}</p>
      {note && <p className="bil-note">{note}</p>}
      {ratees.length ? <ListeQuestions {...{ liste: ratees, reponses, ouverte, ouvrir, dedans: !large }} /> : <p className="bil-bravo">Aucune question ratée : tout est compris !</p>}
      {reussies.length > 0 && <><h3>Toujours réussies</h3><ListeQuestions {...{ liste: reussies, reponses, ouverte, ouvrir, dedans: !large }} /></>}
    </>
  );
}

function Fragiles({ ratees, reussies = [], matieres, themes, reponses, ouverte, ouvrir, large }) {
  const q = large && ouverte && [...ratees, ...reussies].find((x) => cleQ(x) === ouverte);
  if (q) return <QuestionEnGrand q={q} reponses={reponses} fermer={() => ouvrir(null)} />;
  return <><h2>Les matières les plus fragiles</h2><Matieres liste={matieres} />{themes}</>;
}

export default function Livre({ chapitres, chapitre, choisir, gauche, droite, avecQuestion }) {
  const large = useLarge(); const [ouverte, ouvrir] = useState(null); const G = useRef(null); const D = useRef(null);
  useEffect(() => { ouvrir(null); G.current?.scrollTo(0, 0); D.current?.scrollTo(0, 0); }, [chapitre, avecQuestion?.reponses]);
  useEffect(() => { D.current?.scrollTo(0, 0); }, [ouverte]);
  useEffect(() => { if (!ouverte) return undefined; const f = (e) => { if (e.key === 'Escape') ouvrir(null); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [ouverte]);
  const lien = { ouverte, ouvrir, large };
  const g = avecQuestion ? <Ratees {...avecQuestion} {...lien} /> : gauche; const d = avecQuestion ? <Fragiles {...avecQuestion} {...lien} /> : droite;
  return (
    <div className="bil-livre">
      {chapitres.length > 0 && (
        <nav className="bil-signets" role="tablist" aria-label="Chapitres du carnet">
          {chapitres.map(([id, nom]) => <button key={id} type="button" role="tab" aria-selected={chapitre === id} className={chapitre === id ? 'ouvert' : ''} onClick={() => choisir(id)}>{nom}</button>)}
        </nav>
      )}
      <div className="bil-pages">
        {large ? <><section className="bil-page" ref={G} tabIndex={-1}>{g}</section><section className="bil-page" ref={D} tabIndex={-1}>{d}</section></>
          : <section className="bil-page" ref={G} tabIndex={-1}>{g}<div className="bil-suite">{d}</div></section>}
      </div>
    </div>
  );
}
