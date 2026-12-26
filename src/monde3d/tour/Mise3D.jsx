// La bourse : à gauche la mise, à droite ce qu'elle rapporterait. Les tas de pièces suivent le curseur.
import { useT } from '../../i18n';
import { useMise } from '../../components/Modals/useMise';
import Cadre, { net } from './Cadre';
import Volume from './Volume';

/** Pièces montrées dans un tas (60 au plus) pour une somme, à l'échelle de la plus grande. */
export const tas = (somme, grande) => (somme > 0 ? Math.max(1, Math.round((60 * somme) / Math.max(1, grande))) : 0);
export function Tas({ nom, somme, grande, signe = '', ton = '', rang = 0 }) {
  return <figure className={`tas ${ton}`}><Volume genre="piles" v={{ n: tas(somme, grande), rang }} /><figcaption><span>{nom}</span><strong>{signe}{somme}</strong></figcaption></figure>;
}
export default function Mise3D() {
  const T = useT(); const { picker, gold, rate, team, setAmount, stake, payout, net: gain, quick, confirmInvest, cancelInvest } = useMise(); if (!picker) return null;
  const grande = Math.max(gold, (gold * rate) / 100);
  return (
    <Cadre nom="mise" titre={T('modal.invest.title')} sous={net(T('modal.invest.sub', { emoji: '', name: team?.name ?? '' }))}>
      <div className="balance"><Tas nom={T('modal.invest.stakeLabel')} somme={stake} grande={grande} /><p className="taux"><span>{T('modal.invest.rate')}</span><b>{rate} %</b></p><Tas nom={T('modal.invest.payout')} somme={payout} grande={grande} rang={1} /></div>
      <div className="bas">
        <div className="reglage">
          <input type="range" min={1} max={Math.max(1, gold)} step={1} value={stake} onChange={(e) => setAmount(Number(e.target.value))} aria-label={T('modal.invest.stakeLabel')} style={{ '--p': gold > 1 ? (stake - 1) / (gold - 1) : 1 }} />
          <div className="parts">{quick.map((q) => <button key={q.label} type="button" className={`part${stake === q.v ? ' la' : ''}`} aria-pressed={stake === q.v} onClick={() => setAmount(q.v)}>{q.label}</button>)}<span>{T('modal.invest.available')} <b>{gold}</b></span></div>
        </div>
        <p className={`net ${gain > 0 ? 'plus' : gain < 0 ? 'moins' : ''}`}>{T('modal.invest.net')} <b>{gain >= 0 ? '+' : '−'}{Math.abs(gain)}</b> <small>{net(T('modal.invest.warn'))}</small></p>
        <footer><button type="button" className="bouton" onClick={() => confirmInvest(stake)}>{net(T('modal.invest.confirm', { n: stake }))}</button><button type="button" className="bouton sombre" onClick={cancelInvest}>{T('modal.invest.decline')}</button></footer>
      </div>
    </Cadre>
  );
}
