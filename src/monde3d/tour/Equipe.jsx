// Une équipe à choisir : son héros en 3D sur sa stèle, son nom, où elle est et ce qu'elle possède. Il saute quand on le vise.
import { useState } from 'react';
import { useGameStore } from '../../store/gameStore';
import { characterById } from '../../data/characters';
import { locationLabel } from '../../components/Modals/TeamTargetButton';
import { useT } from '../../i18n';
import { Ruban } from '../hud/Equipes';
import { image } from '../hud/images';
import Volume from './Volume';

const PIECE = image('piece');

export const heroDe = (team) => ({ perso: characterById(team.character), couleur: team.color, emoji: team.emoji });

export default function Equipe({ team, rang = 0, choisir, bloquee, note, choisi, regarde }) {
  const T = useT(); const board = useGameStore((s) => s.board); const [survol, setSurvol] = useState(false); const lieu = locationLabel(board, team.pos);
  const vise = { onPointerEnter: () => setSurvol(true), onPointerLeave: () => setSurvol(false), onFocus: () => setSurvol(true), onBlur: () => setSurvol(false) };
  return (
    <button type="button" className={`equipier${bloquee ? ' bloquee' : ''}`} style={{ '--c': team.color, '--i': rang }} disabled={!!bloquee} onClick={choisir} {...vise}>
      <Volume genre="pion" v={{ ...heroDe(team), rang, survol: survol && !bloquee, choisi, regarde, etat: bloquee ? 'immune' : '' }} />
      <Ruban>{team.name}</Ruban>
      {(bloquee || note) && <em className={bloquee ? 'garde' : 'note'}>{bloquee || note}</em>}
      <small>{lieu && <span>{lieu.text}</span>}<span className="sous-or"><img src={PIECE} alt="" />{team.money ?? 0}<span className="lu"> {T.plural('common.coins', team.money ?? 0)}</span></span></small>
    </button>
  );
}
/** Colonnes de la rangée, selon le nombre d'équipes : paysage, puis écran vertical. */
export const rangee = (n) => ({ '--col': n <= 6 ? n : Math.ceil(n / 2), '--lig': n <= 6 ? 1 : 2, '--colv': n <= 3 ? n : n === 4 ? 2 : 3, '--ligv': Math.ceil(n / (n <= 3 ? n : n === 4 ? 2 : 3)) });
