// Fenêtres de la console : thèmes d'une cassette, et « Prêt à lancer ? ».
import { useEffect } from 'react';
import { Picto } from '../../Menu/Picto';
import { Bascule, Etiqueteuse, Touche } from './Pieces';

function Fenetre({ titre, onFermer, children }) {
  useEffect(() => {
    const echap = (e) => { if (e.key === 'Escape') onFermer(); };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [onFermer]);
  return (
    <div className="cu-voile" onClick={onFermer}>
      <div className="rg-caisse rg-fenetre rg" role="dialog" aria-modal="true" aria-label={titre} onClick={(e) => e.stopPropagation()}>
        <div>
          <Etiqueteuse>{titre}</Etiqueteuse>
          {children}
        </div>
      </div>
    </div>
  );
}

export function FenetreSujets({ voie, onBasculer, onFermer }) {
  return (
    <Fenetre titre={voie.label} onFermer={onFermer}>
      <p>Touche un thème pour l'enlever de la cassette, ou pour le remettre.</p>
      <div className="rg-sujets">
        {voie.subs.map((s, i) => (
          <button key={s.subjectKey || s.label} type="button" className="rg-levier" aria-pressed={!s.excluded} onClick={() => onBasculer(i)}>
            <Bascule on={!s.excluded} /><b>{s.label}</b>
          </button>
        ))}
      </div>
      <div className="rg-actes"><button type="button" className="rg-touche rg-touche--orange" onClick={onFermer}><span>C'est bon</span></button></div>
    </Fenetre>
  );
}

// N'apparaît que si une matière scolaire est chargée (niveaux + nom de la classe).
export function FenetreLancement({ titre, niveaux, choisis, onNiveau, info, classe, setClasse, onLancer, onFermer }) {
  const possible = choisis.length > 0 && info.selected > 0;
  const souci = choisis.length === 0 ? 'Choisis au moins un niveau.' : info.selected === 0 ? "Aucune question scolaire pour ce choix : prends d'autres niveaux." : null;
  return (
    <Fenetre titre="Prêt à lancer ?" onFermer={onFermer}>
      <p className={`rg-lcd rg-lcd--texte ${souci ? 'rg-lcd--alerte' : ''}`} role="status">{souci || titre || 'La Quête'}</p>
      <p><b>Niveaux des questions scolaires.</b> Tu peux en choisir plusieurs, les questions seront mélangées.</p>
      <div className="rg-touches rg-niveaux">
        {niveaux.map((lv) => (
          <Touche key={lv.id} on={choisis.includes(lv.id)} onClick={() => onNiveau(lv.id)}>
            <b>{lv.label}</b>{!info.counts[lv.id] && <small>0 question</small>}
          </Touche>
        ))}
      </div>
      <label>
        <p><b>Classe ou séance.</b> Facultatif : sert à retrouver les statistiques d'une partie jouée avec des élèves.</p>
        <span className="rg-etiquette"><input className="rg-ecrit" value={classe} onChange={(e) => setClasse(e.target.value)} placeholder="Ex. 6e B, mardi" /></span>
      </label>
      <div className="rg-actes">
        <button type="button" className="rg-touche" onClick={onFermer}><span>Annuler</span></button>
        <button type="button" className="rg-touche rg-touche--orange" onClick={onLancer} disabled={!possible}><span><Picto n="play" />C'est parti</span></button>
      </div>
    </Fenetre>
  );
}
