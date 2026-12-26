// Recharger un pouvoir : dé de 1 (gratuit) ou objet.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import { POWERS } from '../../data/powers';
import { locDesc } from '../../i18n/content';
import Cadre, { net } from './Cadre';
import Gemmes from './Gemmes';

export default function Charge3D() {
  const T = useT(); const choix = useGameStore((s) => s.showChargePicker); const team = useGameStore((s) => s.teams[s.currentTeam]); const prendre = useGameStore((s) => s.chargePickerChoice); const passer = useGameStore((s) => s.chargePickerSkip); if (!choix || !team) return null;
  const objet = choix.source === 'item' || choix.source === 'engine';
  return (
    <Cadre nom="charge" titre={net(objet ? T('modal.charge.recharge') : T('modal.charge.dieOne'))} sous={objet ? T('modal.charge.chooseRecharge') : T('modal.charge.chooseRechargeFree')} fermer={passer}>
      <Gemmes liste={Object.entries(team.powers || {})} choisir={prendre} option={(k) => ({ texte: !objet && POWERS[k].category === 'off' ? T('modal.charge.offNow') : locDesc(POWERS[k]), prix: T('m3d.tour.plusUne') })} />
      <footer><button type="button" className="bouton sombre" onClick={passer}>{T('modal.skip')}</button></footer>
    </Cadre>
  );
}
