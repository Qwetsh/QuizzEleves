// Les pouvoirs d'une équipe, en gemmes sculptées à choisir.
import { useState } from 'react';
import { POWERS } from '../../data/powers';
import { locName } from '../../i18n/content';
import { useT } from '../../i18n';
import { eclaircir } from '../couleurs';
import Volume from './Volume';

export const FICHE = { bouclier: '#3b8cff', indice: '#ffc21f', relance: '#a35bff', foudre: '#ff4a4a', sablier: '#38c56f', double: '#ff9a34' };
function Gemme({ cle, charges, rang, texte, prix, refus, choisir }) {
  const T = useT(); const [survol, setSurvol] = useState(false); const p = POWERS[cle]; const c = FICHE[cle] || eclaircir(p.color);
  return (
    <button type="button" className="gemme-choix" style={{ '--c': c, '--i': rang }} disabled={!!refus} onClick={choisir} onPointerEnter={() => setSurvol(true)} onPointerLeave={() => setSurvol(false)} onFocus={() => setSurvol(true)} onBlur={() => setSurvol(false)}>
      <Volume genre="gemme" v={{ cle, couleur: c, rang, survol: survol && !refus }} />
      <span className="fiche-objet"><b>{locName(p)}</b><i>{charges} {T.plural('modal.event.charges', charges)}</i>{texte && <span className="effet">{texte}</span>}{prix && <span className="pied">{prix}</span>}{refus && <span className="refus">{refus}</span>}</span>
    </button>
  );
}
/** liste : [[clé, { charges }]] ; option(clé) → { texte, prix, refus } */
export default function Gemmes({ liste, choisir, option = () => ({}) }) {
  const L = liste.filter(([k]) => POWERS[k]); return <div className="etal gemmes" style={{ '--col': Math.min(6, L.length), '--colv': L.length === 4 ? 2 : Math.min(3, L.length) }}>{L.map(([k, e], i) => <Gemme key={k} cle={k} charges={e?.charges ?? 0} rang={i} choisir={() => choisir(k)} {...option(k)} />)}</div>;
}
