// Case occupée : défier une équipe en duel, ou jouer la case. Les héros se font face, les épées entre eux.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { SUBJECTS } from '../../data/subjects';
import { locName } from '../../i18n/content';
import { soundClick } from '../../logic/sounds';
import Cadre, { net } from './Cadre';
import Volume from './Volume';
import Equipe, { heroDe, rangee } from './Equipe';
import { Ruban } from '../hud/Equipes';

export default function Defi3D() {
  const T = useT(); const d = useGameStore((s) => s.showDuelChoice); const teams = useGameStore((s) => s.teams); const currentTeam = useGameStore((s) => s.currentTeam); const defier = useGameStore((s) => s.chooseDuel); const refuser = useGameStore((s) => s.declineDuel);
  const moi = teams[currentTeam]; if (!d || !moi) return null; const sujet = SUBJECTS[d.subject]; const non = () => { soundClick(); refuser(); };
  const L = [...d.defenders.map((i) => [i, false]), ...(d.blocked || []).map((i) => [i, true])].filter(([i]) => teams[i]);
  return (
    <Cadre nom="defi" titre={net(T('modal.duel.title', { emoji: '', name: moi.name }))} sous={<>{T('modal.duel.land')}{sujet ? <> {T('modal.duel.subjectIn')} <b>{locName(sujet)}</b>.</> : ''} {T('modal.duel.whoChallenge')}</>} fermer={non}>
      <div className="rangee" style={rangee(L.length + 2)}>
        <div className="equipier moi" style={{ '--c': moi.color }}><Volume genre="pion" v={{ ...heroDe(moi), regarde: 0.5 }} /><Ruban>{moi.name}</Ruban></div>
        <div className="equipier lames"><Volume genre="epees" /></div>
        {L.map(([i, bloquee], k) => <Equipe key={i} team={teams[i]} rang={k + 2} regarde={-0.5} bloquee={bloquee && net(T('modal.duel.immuneLine'))} choisir={() => { soundClick(); defier(i); }} />)}
      </div>
      <footer><button type="button" className="bouton sombre" onClick={non}>{net(T('modal.duel.playSquare'))}</button></footer>
    </Cadre>
  );
}
