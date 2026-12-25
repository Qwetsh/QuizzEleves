// Fenêtres de la console : thèmes d'une cassette, et « Prêt à lancer ? ».
import { useEffect } from 'react';
import { Picto } from '../../Menu/Picto';

function Fenetre({ titre, onFermer, children }) {
  useEffect(() => {
    const echap = (e) => { if (e.key === 'Escape') onFermer(); };
    window.addEventListener('keydown', echap);
    return () => window.removeEventListener('keydown', echap);
  }, [onFermer]);
  return (
    <div className="cu-voile" onClick={onFermer}>
      <div className="cu-boite" role="dialog" aria-modal="true" aria-label={titre} onClick={(e) => e.stopPropagation()}>
        <h3>{titre}</h3>
        {children}
      </div>
    </div>
  );
}

export function FenetreSujets({ voie, onBasculer, onFermer }) {
  return (
    <Fenetre titre={voie.label} onFermer={onFermer}>
      <p>Touche un thème pour l'enlever de la cassette, ou pour le remettre.</p>
      <div className="cu-puces">
        {voie.subs.map((s, i) => (
          <button key={s.subjectKey || s.label} type="button" className="cu-puce" aria-pressed={!s.excluded} onClick={() => onBasculer(i)}>
            <Picto n={s.excluded ? 'no' : 'ok'} />{s.label}
          </button>
        ))}
      </div>
      <div className="cu-act"><button type="button" className="cu-key cu-key--go" onClick={onFermer}><strong>C'est bon</strong></button></div>
    </Fenetre>
  );
}

// N'apparaît que si une matière scolaire est chargée (niveaux + nom de la classe).
export function FenetreLancement({ titre, niveaux, choisis, onNiveau, info, classe, setClasse, onLancer, onFermer }) {
  const possible = choisis.length > 0 && info.selected > 0;
  return (
    <Fenetre titre="Prêt à lancer ?" onFermer={onFermer}>
      <p>{titre || 'La Quête'}</p>
      <p style={{ marginBottom: 10 }}><b>Niveaux des questions scolaires.</b> Tu peux en choisir plusieurs, les questions seront mélangées.</p>
      <div className="cu-puces">
        {niveaux.map((lv) => {
          const on = choisis.includes(lv.id);
          return (
            <button key={lv.id} type="button" className="cu-puce" aria-pressed={on} onClick={() => onNiveau(lv.id)}>
              <Picto n={on ? 'ok' : 'no'} />{lv.label}
              {!info.counts[lv.id] && <small>0 question</small>}
            </button>
          );
        })}
      </div>
      {choisis.length === 0 ? <p className="cu-alerte">Choisis au moins un niveau.</p>
        : info.selected === 0 ? <p className="cu-alerte">Aucune question scolaire pour ce choix : prends d'autres niveaux.</p> : null}
      <label>Classe ou séance
        <small>Facultatif. Sert à retrouver les statistiques d'une partie jouée avec des élèves.</small>
        <input className="cu-champ" value={classe} onChange={(e) => setClasse(e.target.value)} placeholder="Ex. 6e B, mardi" />
      </label>
      <div className="cu-act">
        <button type="button" className="cu-key cu-key--non" onClick={onFermer}><strong>Annuler</strong></button>
        <button type="button" className="cu-key cu-key--hot" onClick={onLancer} disabled={!possible}><strong><Picto n="play" />C'est parti</strong></button>
      </div>
    </Fenetre>
  );
}
