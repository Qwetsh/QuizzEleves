// Le dé d'un objet : le même plateau, un dé d'ivoire tout simple.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import Cadre, { net } from './Cadre';
import Volume from './Volume';

export default function DeObjet3D() {
  const T = useT(); const de = useGameStore((s) => s.showActionDice); if (!de) return null;
  return <Cadre nom="de" passif voile={0.8}><Volume genre="de" className="scene" v={{ valeur: de.value || 1, roule: !!de.rolling }} /><p className={`resultat${de.rolling ? '' : ' montre'}`} aria-live="polite">{de.rolling ? <span className="attente">{net(T('game.itemRollsDie'))}</span> : <><strong>{de.value}</strong><span className="lu">{T('game.result')}</span></>}</p></Cadre>;
}
