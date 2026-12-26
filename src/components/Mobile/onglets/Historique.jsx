import { useState } from 'react';
import { SUBJECTS } from '../../../data/subjects';
import { tFor } from '../../../i18n';
import { locName } from '../../../i18n/content';
import Portrait from '../../../monde3d/hud/Portrait';
import { imageIle } from '../../Chambre/images';
import { Page, image } from './pieces';
import '../../../styles/tel-historique.css';

// Le journal de bord : un long parchemin. Mes questions, île après île, ou le récit de la partie. Le plus récent en haut.
export function HistoryView({ session, teamIdx }) {
  const T = tFor(session?.englishMode);
  const [vue, setVue] = useState('questions');
  return (
    <Page session={session} teamIdx={teamIdx} lieu="bivouac" className="th">
      <div className="th-signets" role="tablist" aria-label={T('tel.historique.choix')}>
        {[['questions', 'questions'], ['log', 'journal']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={vue === k} onClick={() => setVue(k)}>{T(`tel.historique.${n}`)}</button>)}
      </div>
      <div className="th-rouleau">{vue === 'questions' ? <Etapes liste={session.questionLog?.[teamIdx] || []} T={T} /> : <Recit session={session} T={T} />}</div>
    </Page>
  );
}

const Medaille = ({ juste }) => <i className={juste ? 'th-m-juste' : 'th-m-faux'} aria-hidden="true"><svg viewBox="0 0 24 24"><path d={juste ? 'M5 13l5 5L19 7' : 'M6 6l12 12M18 6L6 18'} /></svg></i>;

function Etapes({ liste, T }) {
  if (!liste.length) return <p className="th-vierge">{T('tel.historique.videQuestions')}</p>;
  return (
    <ol className="th-etapes">
      {liste.slice().reverse().map((q, i) => {
        const matiere = SUBJECTS[q.subject], R = q.answers || [], bonne = R[q.correctIndex], mienne = q.chosenIndex != null ? R[q.chosenIndex] : null;
        const autres = R.filter((_, n) => n !== q.correctIndex && n !== q.chosenIndex);
        return (
          <li key={liste.length - i} className={q.correct ? 'th-juste' : 'th-faux'}>
            <header>
              <span className="th-ile"><img src={imageIle(q.subject)} alt="" /><Medaille juste={q.correct} /></span>
              <div><b className="th-verdict">{T(`tel.historique.${q.timedOut ? 'temps' : q.correct ? 'juste' : 'faux'}`)}</b><span>{(matiere && locName(matiere)) || q.subject}</span></div>
            </header>
            <p className="th-question">{q.qText}</p>
            {!q.correct && mienne != null && <div className="th-rep th-rouge"><small>{T('tel.historique.taReponse')}</small><b>{mienne}</b></div>}
            {!q.correct && mienne == null && <p className="th-muet">{T('tel.historique.sansReponse')}</p>}
            {bonne != null && <div className="th-rep th-verte"><small>{T(q.correct ? 'tel.historique.taReponse' : 'tel.historique.bonne')}</small><b>{bonne}</b></div>}
            {autres.length > 0 && <p className="th-autres"><b>{T('tel.historique.autres')}</b> {autres.join(', ')}</p>}
            {q.explanation && <div className="th-pourquoi"><h3>{T('tel.historique.pourquoi')}</h3><p>{q.explanation}</p></div>}
          </li>
        );
      })}
    </ol>
  );
}

const SCULPTES = { '🎲': 'de-6', '🪙': 'piece', '💰': 'bourse', '⚡': 'pouvoir-foudre', '🛡️': 'pouvoir-bouclier', '💡': 'pouvoir-indice', '⏳': 'pouvoir-sablier', '⏱️': 'pouvoir-sablier', '🔨': 'forge', '🛒': 'echoppe', '🤝': 'troc' };
const TETE = /^((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D|\p{Emoji_Modifier}|\p{Regional_Indicator}|\p{Extended_Pictographic})*)\s*/u;

// Le récit publié par le tableau : le signe en tête de ligne passe dans la marge, le portrait de l'équipe si elle ouvre la phrase.
function Recit({ session, T }) {
  const log = session.log || [];
  if (!log.length) return <p className="th-vierge">{T('tel.historique.videJournal')}</p>;
  return (
    <ol className="th-recit">
      {log.slice().reverse().map((ligne, i) => {
        const L = String(ligne), signe = L.match(TETE)?.[1], texte = signe ? L.replace(TETE, '') : L;
        const equipe = session.teams.find((t) => texte.startsWith(t.name) && (!signe || signe === t.emoji)), src = signe && image(SCULPTES[signe]);
        return <li key={log.length - i}><span className="th-marge" style={equipe && { '--c': equipe.color }} aria-hidden="true">{equipe ? <span className="mn-pastille" style={{ '--c': equipe.color }}><Portrait team={equipe} /></span> : src ? <img src={src} alt="" /> : signe ? <i>{signe}</i> : <img src={image('jeton')} alt="" />}</span><p>{texte}</p></li>;
      })}
    </ol>
  );
}
