// Rappel de la partie + Lancer, sous les panneaux Joueurs, Réglages et le tirage au hasard :
// le tiroir du meuble, avec l'afficheur vert et la touche orange du Curioscope.
import { Picto } from '../../Menu/Picto';
import '../../../styles/reglages.css';

export function BoutonLancer({ actif, onClick }) {
  return (
    <button type="button" className="rg-touche rg-touche--orange rg-lancer" onClick={onClick} disabled={!actif}>
      <span><Picto n="play" />Lancer</span>
    </button>
  );
}

export function LecteurFin({ titre, compte, children }) {
  return (
    <div className="rg-tiroir">
      <div className="rg-lcd"><h2>{titre}</h2><span>{compte}</span></div>
      {children}
    </div>
  );
}
