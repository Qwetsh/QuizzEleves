// Portrait d'une équipe : personnage sculpté s'il existe, sinon son dessin avec l'écharpe teinte
// à la couleur de l'équipe, sinon son emoji.
import { characterById } from '../../data/characters';
import { portrait } from './images';

export default function Portrait({ team, className = '' }) {
  const p = portrait(team.character);
  if (p) {
    return (
      <span className={`tete sculpte ${className}`}>
        <img src={p.corps} alt="" draggable={false} />
        <i style={{ '--e': `url("${p.echarpe}")`, background: `var(--e) 0 0/100% 100%, ${team.color}`, backgroundBlendMode: 'multiply' }} />
      </span>
    );
  }
  const c = characterById(team.character);
  if (!c?.body) return <span className={`tete emoji ${className}`}>{team.emoji}</span>;
  return (
    <span className={`tete dessin ${className}`}>
      <span>
        <img src={c.body} alt="" draggable={false} />
        {c.scarf && <i style={{ '--e': `url("${c.scarf}")`, background: `var(--e) 0 0/100% 100%, ${team.color}`, backgroundBlendMode: 'multiply' }} />}
      </span>
    </span>
  );
}
