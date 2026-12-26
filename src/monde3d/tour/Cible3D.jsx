// Choisir l'équipe visée par un pouvoir ou un objet : les héros attendent sur leur stèle.
import { useEffect, useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { hasActivePromise } from '../../logic/pacts';
import { pickerInfo } from '../../components/Modals/TargetPickerModal';
import Cadre, { net } from './Cadre';
import Equipe, { rangee } from './Equipe';

export default function Cible3D() {
  const T = useT(); const choix = useGameStore((s) => s.showTargetPicker); const teams = useGameStore((s) => s.teams); const currentTeam = useGameStore((s) => s.currentTeam);
  const selectTarget = useGameStore((s) => s.selectTarget); const annuler = useGameStore((s) => s.cancelTargetPicker); const [trahi, setTrahi] = useState(null);
  useEffect(() => { setTrahi(null); }, [choix]);
  const info = pickerInfo(choix, T); if (!choix || !info) return null; const moi = teams[currentTeam];
  const L = teams.map((team, i) => {
    if (i === currentTeam) return choix.allowSelf ? { team, i, note: T('modal.target.self'), agir: () => selectTarget(i) } : null;
    const immune = (team.totalImmuneTurns ?? 0) > 0; const promis = !choix.source && !immune && hasActivePromise(moi, i); // attaquer une équipe sous pacte demande confirmation
    return { team, i, bloquee: immune && T('modal.target.immune'), note: promis ? T('modal.target.pact') : null, agir: () => (promis ? setTrahi(i) : selectTarget(i)) };
  }).filter(Boolean);
  if (trahi != null && teams[trahi]) {
    return (
      <Cadre nom="trahir" titre={net(T('modal.target.betrayTitle', { emoji: '', name: teams[trahi].name }))} fermer={() => setTrahi(null)}>
        <div className="rangee" style={rangee(2)}><Equipe team={moi} regarde={0.7} choisi /><Equipe team={teams[trahi]} rang={1} regarde={-0.7} /></div>
        <div className="parchemin mot"><p>{T('modal.target.betrayWarn')}</p></div>
        <footer><button type="button" className="bouton sombre" onClick={() => { const i = trahi; setTrahi(null); selectTarget(i); }}>{net(T('modal.target.betrayConfirm'))}</button><button type="button" className="bouton" onClick={() => setTrahi(null)}>{T('common.cancel')}</button></footer>
      </Cadre>
    );
  }
  return (
    <Cadre nom="cible" titre={net(info.name)} sous={info.desc} fermer={annuler}>
      <div className="rangee" style={rangee(L.length)}>{L.map(({ team, i, note, bloquee, agir }, k) => <Equipe key={i} team={team} rang={k} note={note} bloquee={bloquee} choisir={agir} />)}</div>
      <footer><button type="button" className="bouton sombre" onClick={annuler}>{T('common.cancel')}</button></footer>
    </Cadre>
  );
}
