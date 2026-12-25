// Rappel de la partie + Lancer, sous les panneaux Joueurs, Réglages et le tirage au hasard.
import { Picto } from '../../Menu/Picto';

export function BoutonLancer({ actif, onClick }) {
  return (
    <button type="button" className="cu-key cu-key--hot" onClick={onClick} disabled={!actif}>
      <strong><Picto n="play" />Lancer</strong>
    </button>
  );
}

export function LecteurFin({ titre, compte, children }) {
  return (
    <div className="cu-lecteur cu-lecteur--fin">
      <div className="cu-titre"><h2>{titre}</h2><span className="cu-compte">{compte}</span></div>
      {children}
    </div>
  );
}
