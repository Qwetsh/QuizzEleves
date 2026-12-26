// La boutique se propose au passage : son échoppe apparaît, l'équipe entre ou continue.
import { useGameStore } from '../../store/gameStore';
import { useOnlineDock } from '../../logic/onlineDock';
import { isOnlineMode } from '../../logic/onlineSelf';
import { useT } from '../../i18n';
import { soundClick } from '../../logic/sounds';
import { image } from '../hud/images';
import Cadre, { net } from './Cadre';
import Volume from './Volume';

export default function Echoppe3D() {
  const T = useT(); const show = useGameStore((s) => s.showShopPrompt); const team = useGameStore((s) => s.teams[s.currentTeam]); const accepter = useGameStore((s) => s.acceptShopPrompt); const refuser = useGameStore((s) => s.dismissShopPrompt);
  const online = useGameStore(isOnlineMode); const openDock = useOnlineDock((s) => s.openDock); if (!show || !team) return null;
  const entrer = () => { soundClick(); accepter(); if (online) openDock('shop'); }; const non = () => { soundClick(); refuser(); };
  return (
    <Cadre nom="echoppe" titre={net(T('modal.shopPrompt.title', { emoji: '', name: team.name }))} sous={T('modal.shopPrompt.sub')} fermer={non}>
      <Volume genre="echoppe" className="scene" />
      <footer><button type="button" className="bouton" onClick={entrer}>{net(T('modal.shopPrompt.go'))}</button><span className="or-equipe"><img src={image('bourse')} alt="" />{team.money ?? 0}<span className="lu"> {T.plural('common.coins', team.money ?? 0)}</span></span><button type="button" className="bouton sombre" onClick={non}>{T('common.later')}</button></footer>
    </Cadre>
  );
}
