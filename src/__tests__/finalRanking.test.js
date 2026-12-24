import { describe, it, expect } from 'vitest';
import { finalRanking, winnerIndex } from '../logic/finalRanking';

const board = { c1: { type: 'matiere' }, arrivee: { type: 'arrivee' } };
const team = (name, pos, correct, money) => ({ name, pos, correct, money });
const names = (state) => finalRanking(state).map((t) => t.name);

describe('classement final', () => {
  it('met le gagnant premier même avec moins de pièces ou de bonnes réponses', () => {
    const teams = [team('Nébula', 'c1', 7, 90), team('Lions', 'arrivee', 7, 20), team('Ours', 'c1', 12, 5)];
    expect(names({ teams, currentTeam: 1, board })).toEqual(['Lions', 'Ours', 'Nébula']);
  });

  it('départage les autres équipes par bonnes réponses, puis par pièces', () => {
    const teams = [team('A', 'arrivee', 1, 0), team('B', 'c1', 4, 10), team('C', 'c1', 4, 30), team('D', 'c1', 6, 0)];
    expect(names({ teams, currentTeam: 0, board })).toEqual(['A', 'D', 'C', 'B']);
  });

  it("désigne l'équipe arrivée, même si ce n'est pas son tour", () => {
    const teams = [team('A', 'c1', 9, 50), team('B', 'arrivee', 2, 0)];
    expect(winnerIndex({ teams, currentTeam: 0, board })).toBe(1);
    expect(names({ teams, currentTeam: 0, board })).toEqual(['B', 'A']);
  });

  it("se rabat sur l'équipe courante si personne n'est sur l'arrivée, sans modifier l'état", () => {
    const teams = [team('A', 'c1', 1, 0), team('B', 'c1', 5, 0)];
    expect(names({ teams, currentTeam: 0, board })).toEqual(['A', 'B']);
    expect(names({ teams, currentTeam: 1, board: undefined })).toEqual(['B', 'A']);
    expect(teams.map((t) => t.name)).toEqual(['A', 'B']);
  });
});
