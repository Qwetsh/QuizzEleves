// Extras de l'écran de choix des thèmes en LIGNE (montés dans SelectionCassettes,
// gate `onlineMode`) :
//  - SurprisePanel  : tirage au hasard — l'hôte bannit des thèmes + règle le
//                     nombre de voies ; les thèmes sont tirés au lancement.
//  - SuggestionTray : cassettes proposées par les joueurs (« pourquoi pas
//                     celle-là ? »), que l'hôte peut prendre ou ignorer.
import React, { useState } from 'react';
import { Picto, pictoRayon } from '../Menu/Picto';
import { Etiqueteuse, Touche } from './console/Pieces';

// --- Tirage au hasard (hôte) -------------------------------------------------
export function SurprisePanel({ groups, excluded, onToggle, count, setCount, poolCount }) {
  return (
    <section className="rg-caisse rg-caisse--seule rg-tirage">
      <div className="rg-feuille rg">
        <header className="rg-tirage-tete">
          <div>
            <Etiqueteuse>Tirage au hasard</Etiqueteuse>
            <p>Les thèmes sont tirés au lancement. Touche ceux que tu ne veux pas voir tomber.</p>
          </div>
          <div className="rg-reglage" role="group" aria-label="Nombre de voies">
            <b className="rg-nom">Voies</b>
            <div className="rg-touches">
              {[3, 4, 5, 6].map((n) => <Touche key={n} on={count === n} onClick={() => setCount(n)}>{n}</Touche>)}
            </div>
          </div>
        </header>
        <p className={`rg-lcd rg-lcd--texte ${poolCount < count ? 'rg-lcd--alerte' : ''}`} role="status">
          {poolCount} thème{poolCount > 1 ? 's' : ''} possible{poolCount > 1 ? 's' : ''}
          {poolCount < count && ' : tu en as trop retiré pour ce nombre de voies.'}
        </p>
        {groups.map((g) => (
          <section key={g.domain} className="rg-module rg-tirage-rayon" style={{ '--c': g.color }}>
            <h4><Picto n={pictoRayon(g.domain)} />{g.name}</h4>
            <div>
              {g.items.map((it) => {
                const banni = excluded.has(it.key);
                return (
                  <Touche key={it.key} on={!banni} className={`rg-touche--petite ${banni ? 'rg-touche--noire' : ''}`} onClick={() => onToggle(it.key)}
                    title={banni ? 'Remettre ce thème dans le tirage' : 'Retirer ce thème du tirage'}>
                    {it.name}
                  </Touche>
                );
              })}
            </div>
          </section>
        ))}
      </div>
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
      <div className="cu-idees rg rg-idees">
        {suggestions.map((s) => (
          <div key={s.uid}>
            <span>{s.label}{s.name && <small>proposé par {s.name}</small>}</span>
            <button type="button" className="rg-touche rg-touche--petite rg-touche--orange" onClick={(e) => onTake(s, e)}><span>Prendre</span></button>
            <button type="button" className="rg-touche rg-touche--petite" onClick={() => onDismiss(s.uid)} aria-label={`Ignorer ${s.label}`}><span><Picto n="no" /></span></button>
          </div>
        ))}
      </div>
    )}
  </>);
}
