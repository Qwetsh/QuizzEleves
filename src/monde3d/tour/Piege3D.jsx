// Regarder un piège posé sur le plateau : le vrai piège, vu de près, et ce qu'il fera.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { describeAction } from '../../logic/effectText';
import Cadre, { net } from './Cadre';
import Volume from './Volume';

export default function Piege3D() {
  const T = useT(); const piege = useGameStore((s) => s.inspectTrap); const fermer = useGameStore((s) => s.closeInspectTrap); if (!piege) return null;
  const lignes = (piege.do || []).map(describeAction).filter(Boolean);
  return (
    <Cadre nom="piege" titre={net(piege.label) || T('modal.trap.title')} sous={T('modal.trap.sub')} fermer={fermer}>
      <Volume genre="piege" className="scene" />
      <div className="bas"><div className="parchemin mot">{lignes.length ? <ul>{lignes.map((l, i) => <li key={i}>{l}</li>)}</ul> : <p>{T('modal.trap.unknown')}</p>}</div><button type="button" className="bouton" onClick={fermer}>{T('common.close')}</button></div>
    </Cadre>
  );
}
