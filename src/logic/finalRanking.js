// Classement de fin de partie.
// Le gagnant est l'équipe arrivée au bout du plateau : elle est toujours 1re.
// Les autres suivent par bonnes réponses, puis par pièces.

/**
 * Index de l'équipe gagnante. Un événement ou un échange de places peut amener à
 * l'arrivée une autre équipe que celle dont c'est le tour : on regarde donc la
 * case, et l'équipe courante ne sert qu'à départager (ou de repli).
 */
export function winnerIndex({ teams, currentTeam, board }) {
  const arrived = (t) => !!t && board?.[t.pos]?.type === 'arrivee';
  if (arrived(teams[currentTeam])) return currentTeam;
  const idx = teams.findIndex(arrived);
  return idx !== -1 ? idx : currentTeam;
}

export function finalRanking({ teams, currentTeam, board }) {
  const winner = teams[winnerIndex({ teams, currentTeam, board })];
  const others = teams
    .filter((t) => t !== winner)
    .sort((a, b) => (b.correct - a.correct) || (b.money - a.money));
  return winner ? [winner, ...others] : others;
}
