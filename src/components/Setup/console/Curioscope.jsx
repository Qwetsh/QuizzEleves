// Le Curioscope : le lecteur à six voies, toujours visible sous le bac.
// `data-slot` = une voie, `data-dropzone="machine"` = tout l'appareil (aussi lu
// par l'easter egg Nordlys pour savoir si sa cassette est lâchée au bon endroit).
import { useEffect, useRef } from 'react';
import Cassette from '../../Menu/Cassette';
import { Picto } from '../../Menu/Picto';
import { sansAnimation } from '../../Menu/useScene';

const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

function Voie({ i, voie, k7, enVol, ouverte, visee, onEjecter, onSujets }) {
  const nb = voie?.subs?.length || 0;
  const actifs = nb - (voie?.subs || []).filter((s) => s.excluded).length;
  return (
    <div className={`cu-voie ${ouverte ? 'cu-voie--ouverte' : ''} ${visee ? 'cu-voie--visee' : ''}`} data-slot={i}>
      <div className="cu-puits">
        {voie && !enVol
          ? <Cassette k7={k7} tourne />
          : <div className="cu-creux">{!voie && <><em>{i + 1}</em><span>Voie libre</span></>}</div>}
        <div className="cu-vitre" />
      </div>
      <div className="cu-actions">
        {voie && !enVol && (<>
          {nb > 1 && (
            <button type="button" className="cu-sujets" onClick={() => onSujets(i)} title={`Choisir les thèmes de « ${voie.label} »`}>
              {actifs} sur {nb}<span>thèmes</span>
            </button>
          )}
          <button type="button" className={`cu-ejecte ${nb > 1 ? '' : 'cu-ejecte--large'}`} aria-label={`Éjecter ${voie.label}`} onClick={() => onEjecter(i)}>
            <Picto n="ej" />{nb > 1 ? null : <span>Éjecter</span>}
          </button>
        </>)}
      </div>
    </div>
  );
}

export function BoutonLancer({ actif, onClick }) {
  return (
    <button type="button" className="cu-key cu-key--hot" onClick={onClick} disabled={!actif}>
      <strong><Picto n="play" />Lancer</strong>
    </button>
  );
}

/** Rappel de la partie + Lancer, sous les onglets Joueurs, Réglages et le tirage au hasard. */
export function LecteurFin({ titre, compte, children }) {
  return (
    <div className="cu-lecteur cu-lecteur--fin">
      <div className="cu-titre"><h2>{titre}</h2><span className="cu-compte">{compte}</span></div>
      {children}
    </div>
  );
}

export default function Curioscope({ slots, nbVoies, titre, k7Voie, vols, visee, secousse, action, onEjecter, onSujets, onToutEjecter }) {
  const ref = useRef(null);
  const pleines = slots.filter(Boolean).length;
  // La cassette tombe à sa place : l'appareil encaisse le choc.
  useEffect(() => {
    if (!secousse || sansAnimation()) return;
    ref.current?.animate([{ transform: 'none' }, { transform: 'translateY(4px)', offset: 0.3 }, { transform: 'translateY(-2px)', offset: 0.65 }, { transform: 'none' }], 220);
  }, [secousse]);
  const voies = Array.from({ length: nbVoies }, (_, i) => slots[i] || null);
  return (
    <div className="cu-lecteur" data-dropzone="machine" ref={ref}>
      <div className="cu-titre">
        <h2>{titre || 'Choisis ta première cassette'}</h2>
        <div className="cu-ruban" aria-hidden="true">
          {voies.map((v, i) => <span key={i} style={v ? { '--c': k7Voie(v).color, '--on': 1 } : undefined} />)}
        </div>
        <span className="cu-compte">{pluriel(pleines, 'voie')} sur {nbVoies}</span>
      </div>
      <div className="cu-voies" style={{ '--nv': nbVoies }}>
        {voies.map((v, i) => {
          const vol = vols.find((x) => x.slot === i && x.genre !== 'retour');
          return (
            <Voie key={i} i={i} voie={v} k7={v && k7Voie(v)} enVol={vol?.genre === 'in'} visee={visee === i}
              ouverte={!!vol || visee === i} onEjecter={onEjecter} onSujets={onSujets} />
          );
        })}
      </div>
      <div className={`cu-cote ${action ? '' : 'cu-cote--seul'}`}>
        {action}
        <button type="button" className="cu-tout" onClick={onToutEjecter} disabled={!pleines}>Tout éjecter</button>
      </div>
    </div>
  );
}
