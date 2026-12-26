// La course à la question (en ligne, robots, téléphones) : un parchemin entre les deux champions.
// Mêmes données et mêmes règles que DuelRaceView : la bonne réponse n'arrive qu'à la révélation.
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useT } from '../../i18n';
import '../hud/question.css';

const lettre = (i) => String.fromCharCode(65 + i);

function Temps({ fin }) {
  const T = useT(); const [reste, setReste] = useState(0); const total = useRef(1);
  useEffect(() => {
    const voir = () => { const r = Math.max(0, (fin || 0) - Date.now()) / 1000; setReste(r); return r; };
    total.current = Math.max(1, voir()); const h = setInterval(voir, 200); return () => clearInterval(h);
  }, [fin]);
  const k = Math.min(1, reste / total.current); const s = Math.ceil(reste);
  return (
    <div className={`minuteur${s <= 5 ? ' presse' : ''}`} role="timer" aria-label={T('m3d.duel.temps')}>
      <div className="tube"><i style={{ width: `${k * 100}%`, '--teinte': k > 0.5 ? '#7bdc3f' : k > 0.22 ? '#ffb52e' : '#ff4a32' }} /></div><b>{s}</b>
    </div>
  );
}

export default function Course({ fight, teams, myTeamIdx, onAnswer, nomDe }) {
  const T = useT(); const race = fight.race; const q = race?.q; const montre = race?.reveal || null; const corps = useRef(null); const dedans = useRef(null);
  const camp = myTeamIdx === fight.attackerIndex ? 'attacker' : myTeamIdx === fight.defenderIndex ? 'defender' : null;
  const repondu = !!(camp && race?.answered?.[camp]); const peut = camp && !repondu && !montre;
  useLayoutEffect(() => { // rien ne doit se cacher sous le pli : le texte rétrécit juste ce qu'il faut
    const e = corps.current; const c = dedans.current; if (!e || !c) return undefined;
    const ajuster = () => { for (let z = 1; z >= 0.62; z -= 0.04) { c.style.zoom = z; if (e.scrollHeight <= e.clientHeight + 1) break; } };
    ajuster(); const L = [...c.querySelectorAll('img')]; L.forEach((i) => i.addEventListener('load', ajuster)); window.addEventListener('resize', ajuster); document.fonts?.ready.then(ajuster);
    return () => { L.forEach((i) => i.removeEventListener('load', ajuster)); window.removeEventListener('resize', ajuster); };
  }, [q?.q, peut, !!montre]);
  const suite = montre ? (montre.winner ? T('m3d.duel.manchePour', { nom: nomDe(montre.winner) }) : T('m3d.duel.personne')) : repondu ? T('m3d.duel.envoyee') : camp ? '' : T('m3d.duel.enCours');
  return (
    <div className="q3 habit"><section className="parchemin feuille" aria-label={q?.q || T('m3d.duel.preparation')}>
      {!q ? <p className="attente">{T('m3d.duel.preparation')}</p> : (<>
        <div className="corps" ref={corps}><div ref={dedans}>
          <div className="enonce"><h3>{q.q}</h3></div>
          {q.img && <figure className={fight.wtp ? `mystere${montre ? ' leve' : ''}` : ''}><img src={q.img} alt="" draggable={false} /></figure>}
          {montre && <p className="cest">{T('m3d.duel.cest', { reponse: q.a?.[montre.c] ?? '' })}</p>}
          {peut && <div className="reponses-q">{(q.a || []).map((a, i) => <button key={i} type="button" className="reponse agit" onClick={() => onAnswer(i)}><i className="lettre">{lettre(i)}</i><span><b>{a}</b></span></button>)}</div>}
        </div></div>
        <footer>{suite && <strong className="suivre" aria-live="polite">{suite}</strong>}{!montre && <Temps fin={race.deadline} />}</footer>
      </>)}
    </section></div>
  );
}
