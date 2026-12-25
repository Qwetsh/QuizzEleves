// Extras de l'écran de choix des thèmes en LIGNE (montés dans SelectionCassettes,
// gate `onlineMode`) :
//  - SurprisePanel  : tirage au hasard — l'hôte bannit des thèmes + règle le
//                     nombre de voies ; les thèmes sont tirés au lancement.
//  - SuggestionTray : cassettes proposées par les joueurs (« pourquoi pas
//                     celle-là ? »), que l'hôte peut prendre ou ignorer.
import React, { useState } from 'react';
import { Picto, pictoRayon } from '../Menu/Picto';

// --- Tirage au hasard (hôte) -------------------------------------------------
export function SurprisePanel({ groups, excluded, onToggle, count, setCount, poolCount }) {
  return (
    <section className="cu-tirage">
      <div className="cu-nb" style={{ alignItems: 'flex-start' }}>
        <div>
          <h3>Tirage au hasard</h3>
          <p style={{ margin: 0 }}>
            {poolCount} thème{poolCount > 1 ? 's' : ''} possible{poolCount > 1 ? 's' : ''}, tirés au lancement. Touche ceux que tu ne veux pas voir tomber.
            {poolCount < count && <b> Tu en as trop retiré pour ce nombre de voies.</b>}
          </p>
        </div>
        <span className="cu-choix" role="group" aria-label="Nombre de voies" style={{ flex: 'none' }}>
          Voies
          {[3, 4, 5, 6].map((n) => (
            <button key={n} type="button" aria-pressed={count === n} onClick={() => setCount(n)} style={{ color: 'var(--encre)' }}>{n}</button>
          ))}
        </span>
      </div>
      {groups.map((g) => (
        <div key={g.domain}>
          <h4 style={{ '--c': g.color }}><Picto n={pictoRayon(g.domain)} />{g.name}</h4>
          <div className="cu-puces">
            {g.items.map((it) => {
              const banni = excluded.has(it.key);
              return (
                <button key={it.key} type="button" className="cu-puce" aria-pressed={!banni} onClick={() => onToggle(it.key)}
                  title={banni ? 'Remettre ce thème dans le tirage' : 'Retirer ce thème du tirage'}>
                  {it.name}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}

// --- Idées des joueurs (hôte) : une pastille dans la barre, la liste au clic ---
export function SuggestionTray({ suggestions, onTake, onDismiss }) {
  const [ouvert, setOuvert] = useState(false);
  if (!suggestions.length) return null;
  const n = suggestions.length;
  return (<>
    <button type="button" className="cu-btn cu-btn--ocre" aria-expanded={ouvert} aria-label={`${n} idée${n > 1 ? 's' : ''} des joueurs`} onClick={() => setOuvert((o) => !o)}>
      <Picto n="idee" />{n} <span className="cu-mot">idée{n > 1 ? 's' : ''} des joueurs</span>
    </button>
    {ouvert && (
      <div className="cu-idees">
        {suggestions.map((s) => (
          <div key={s.uid}>
            <span>{s.label}{s.name && <small>proposé par {s.name}</small>}</span>
            <button type="button" onClick={(e) => onTake(s, e)}>Prendre</button>
            <button type="button" onClick={() => onDismiss(s.uid)} aria-label={`Ignorer ${s.label}`}><Picto n="no" /></button>
          </div>
        ))}
      </div>
    )}
  </>);
}
