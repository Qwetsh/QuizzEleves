import { POWERS } from '../../../data/powers';
import { tFor } from '../../../i18n';
import { image } from '../../../monde3d/hud/images';
import { IMG } from '../../Pouvoirs/planches';
import { Tour, Equipes } from '../../Manette/pieces';
import '../../../styles/pouvoirs.css';
import '../../../styles/manette.css';
import '../../../styles/telephone.css';

export const cellKey = (c) => (c == null ? null : typeof c === 'string' ? c : c.key);
export const cellN = (c) => (c == null ? 0 : typeof c === 'string' ? 1 : (c.n || 1));

export const powerKeysOf = (t) => {
  const powers = t.powers || {};
  const { powerDef: d, powerOff: o } = t;
  return [
    ...(d && powers[d] ? [d] : []),
    ...(o && o !== d && powers[o] ? [o] : []),
    ...Object.keys(powers).filter((k) => k !== d && k !== o && POWERS[k]),
  ];
};

// Attente de connexion, et choix de l'équipe à suivre quand la partie est déjà lancée.
const Ciel = ({ children }) => <div className="mn tl"><div className="mn-fond"><i style={{ backgroundImage: `url(${IMG.ciel})` }} /></div>{children}</div>;
export function Centered({ children }) {
  return <Ciel><div className="mn-page tl-attente" role="status"><img src={image('boussole')} alt="" /><p className="mn-dit">{children}</p></div></Ciel>;
}

export function TeamPicker({ session, onPick }) {
  const T = tFor(session?.englishMode);
  return (
    <Tour.Provider value={{ session, busy: false }}>
      <Ciel><div className="mn-page tl-qui"><h1>{T('mobile.whichTeam')}</h1><Equipes ids={session.teams.map((_, i) => i)} detail={(i) => T.plural('tel.pieces', session.teams[i].money)} onChoisir={(i) => onPick(session.teams[i].idx ?? i)} /></div></Ciel>
    </Tour.Provider>
  );
}

// Enchants publiés par le TBI pour un emplacement équipé (specs complètes). Repli
// robuste : un ancien payload peut encore envoyer un simple compteur (nombre) →
// on renvoie alors une liste vide (pas de détail tant que le TBI n'a pas republié).
export function slotEnchants(team, slot) {
  const e = slot ? team?.enchants?.[slot] : null;
  return Array.isArray(e) ? e : [];
}

export function slotEnchantCount(team, slot) {
  const e = slot ? team?.enchants?.[slot] : null;
  return Array.isArray(e) ? e.length : (Number(e) || 0);
}

