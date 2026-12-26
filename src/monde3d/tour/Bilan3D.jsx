// Le retour de la mise : ce qui était misé, ce qui revient, et le bénéfice.
import { useGameStore } from '../../store/gameStore';
import { useT } from '../../i18n';
import Cadre, { net } from './Cadre';
import { Tas } from './Mise3D';

export default function Bilan3D() {
  const T = useT(); const r = useGameStore((s) => s.investResult); const teams = useGameStore((s) => s.teams); const fermer = useGameStore((s) => s.dismissInvestResult); if (!r) return null;
  const team = teams[r.teamIndex]; const mise = r.stake ?? 0; const retour = r.payout ?? 0; const gain = retour - mise; const grande = Math.max(mise, retour, 1);
  return (
    <Cadre nom="bilan" titre={T('modal.investResult.title')} sous={[team?.name, net(T('modal.investResult.flavor'))].filter(Boolean).join(' : ')} fermer={fermer}>
      <div className="balance"><Tas nom={T('modal.investResult.stake')} somme={mise} grande={grande} /><p className="taux"><span>{T('modal.investResult.rate')}</span><b>{r.rate} %</b></p><Tas nom={T('modal.investResult.payout')} somme={retour} grande={grande} rang={3} /></div>
      <div className="bas"><p className={`net ${gain > 0 ? 'plus' : gain < 0 ? 'moins' : ''}`}>{T('modal.investResult.profit')} <b>{gain >= 0 ? '+' : '−'}{Math.abs(gain)}</b></p><button type="button" className="bouton" onClick={fermer}>{net(T('modal.investResult.close'))}</button></div>
    </Cadre>
  );
}
