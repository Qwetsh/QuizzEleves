// La traversée : le plateau entier sur une bande de parchemin, avec le jeton de chaque équipe.
// Toucher une île y emmène la caméra ; la toucher encore revient à l'équipe qui joue.
import { useMemo, useState, useEffect } from 'react';
import { useGameStore } from '../../store/gameStore';
import { SUBJECTS } from '../../data/subjects';
import { locName } from '../../i18n/content';
import { useT } from '../../i18n';
import { eclaircir } from '../couleurs';
import { usePlan } from '../usePlan';
import { useScene } from '../pont';
import { bande, grappes } from './calculs';
import { image, ILES } from './images';
import Portrait from './Portrait';
import { useBulle } from './bulle';

function Ile({ i, actuelle, large, aller }) {
  const nom = locName(SUBJECTS[i.sujet]) || i.sujet; const b = useBulle(() => ({ titre: nom }), { bas: true, clic: aller });
  return <button type="button" className="ilot" aria-label={nom} aria-current={actuelle} style={{ left: `${i.x}%`, top: `${i.y}%`, '--c': SUBJECTS[i.sujet]?.color ? eclaircir(SUBJECTS[i.sujet].color) : '#ffd27a', '--lg': `${large}%` }} {...b}><img src={ILES[i.modele]} alt="" /></button>;
}

export default function Traversee() {
  const T = useT(); const scene = useScene(); const { plan } = usePlan(); const board = useGameStore((s) => s.board);
  const teams = useGameStore((s) => s.teams); const actif = useGameStore((s) => s.currentTeam); const tour = useGameStore((s) => s.turnCount);
  const B = useMemo(() => (plan ? bande(plan, board) : null), [plan]); // eslint-disable-line react-hooks/exhaustive-deps
  const [vue, setVue] = useState(null); useEffect(() => setVue(null), [actif, tour]);
  if (!B) return null;
  const J = grappes(teams.map((t) => B.lieu(t.pos))); const pos = teams[actif]?.pos; const ici = plan.places[pos]?.ile;
  return (
    <nav className="traversee" aria-label={T('game.hud.crossing')}>
      <svg viewBox="0 0 100 112" preserveAspectRatio="none" aria-hidden="true"><path d={B.d} /></svg>
      <img className="bout" src={image('depart')} alt="" style={{ left: `${B.x0}%` }} /><img className="bout portail" src={image('portail')} alt="" style={{ left: `${B.x1}%` }} />
      {B.iles.map((i) => <Ile key={i.cle} i={i} large={B.large} actuelle={(vue || ici) === i.cle} aller={() => { if (!scene) return; if (vue === i.cle) { setVue(null); scene.suivre(pos); } else { setVue(i.cle); scene.cadrerSur([], [i.cle]); } }} />)}
      {teams.map((t, i) => <i key={i} className={`marque${i === actif ? ' nous' : ''}${J[i].nb > 3 ? ' serre' : ''}`} style={{ '--c': t.color, left: `${J[i].x}%`, '--dx': `${J[i].dx}px`, '--dy': `${J[i].dy}px` }}><Portrait team={t} /></i>)}
      <span className="tour">{T('game.hud.turn', { n: (tour || 0) + 1 })}</span>
    </nav>
  );
}
