import { useEffect, useRef, useState } from 'react';
import { METIERS, metierName, metierDesc, metierTagline } from '../../../logic/metier';
import { IMG } from '../../Pouvoirs/planches';
import { Heros1 } from '../../Manette/pieces';
import { Bouton, Enseigne } from './pieces';
import forge from '../../../assets/metiers/forge.webp';
import alchemy from '../../../assets/metiers/alchimie.webp';
import enchant from '../../../assets/metiers/enchantement.webp';
import '../../../styles/tel-metier.css';

const ILES = { forge, alchemy, enchant }, MUET = 7000;

// « Choisis ton métier » (extension « Métiers ») : bloquant, affiché chez le propriétaire tant que
// le métier n'est pas fixé. Trois ateliers sur leurs îles ; on en touche un, il s'approche, on confirme.
// Envoie `chooseMetier` ; l'écran disparaît quand la session reflète le choix.
export function MetierPickerMobile({ team, en, T, onPick }) {
  const lang = en ? 'en' : 'fr', [pres, setPres] = useState(null), [envoi, setEnvoi] = useState(false), [muet, setMuet] = useState(false);
  const heros = useRef(null), oui = useRef(null), iles = useRef({}), dernier = useRef(null), m = METIERS.find((x) => x.id === pres);
  const recule = () => { if (!envoi) { setPres(null); setMuet(false); } };
  useEffect(() => { if (pres) { dernier.current = pres; oui.current?.querySelector('button')?.focus({ preventScroll: true }); } else if (dernier.current) iles.current[dernier.current]?.focus({ preventScroll: true }); }, [pres]);
  useEffect(() => { if (!envoi) return undefined; const t = setTimeout(() => { setEnvoi(false); setMuet(true); }, MUET); return () => clearTimeout(t); }, [envoi]);
  const choisit = () => { setEnvoi(true); setMuet(false); heros.current?.saute(); onPick(pres); };
  return (
    <div className={`mn mt${pres ? ' mt-pres' : ''}`} role="dialog" aria-modal="true" aria-label={T('m3d.metier.titre')} onKeyDown={(e) => { if (e.key === 'Escape' && pres) { e.stopPropagation(); recule(); } }}>
      <div className="mn-fond" aria-hidden="true"><i style={{ backgroundImage: `url(${IMG.ciel})` }} /></div>
      <div className="mt-scene">
        {METIERS.map((x, i) => (
          <button key={x.id} ref={(e) => { iles.current[x.id] = e; }} type="button" className={`mt-ile mt-${x.id}${pres === x.id ? ' mt-ici' : ''}`} style={{ '--n': i, '--p': x.color }} tabIndex={pres ? -1 : 0} aria-hidden={pres && pres !== x.id ? true : undefined}
            aria-label={T('m3d.metier.ilot', { nom: metierName(x, lang), phrase: metierTagline(x, lang) })} onClick={() => { if (!envoi) setPres(pres === x.id ? null : x.id); }}>
            <span><img src={ILES[x.id]} alt="" draggable={false} /><b>{metierName(x, lang)}</b></span>
          </button>
        ))}
        <div className="mt-moi" aria-hidden="true"><Heros1 ref={heros} team={team} index={team.idx ?? 0} taille={0.7} /></div>
      </div>
      <header className="mt-titre"><Enseigne>{T('m3d.metier.titre')}</Enseigne><p>{T('tel.metier.consigne', { nom: team.name })}</p></header>
      {m && <section key={m.id} className="tl-feuille mt-feuille"><div className="tl-lire">
        <h2>{metierTagline(m, lang)}</h2><p className="mt-quoi">{metierDesc(m, lang).replace('. ', '.\n')}</p>
        <p className={muet ? 'tl-non' : 'mt-regle'} role="status">{T(muet ? 'm3d.sansReponse' : 'm3d.metier.regle')}</p>
        <div ref={oui} className="tl-gestes"><Bouton disabled={envoi} onClick={choisit}>{T(envoi ? 'tel.metier.attente' : 'm3d.metier.choisir')}</Bouton><Bouton bois disabled={envoi} onClick={recule}>{T('m3d.metier.autres')}</Bouton></div>
      </div></section>}
    </div>
  );
}
