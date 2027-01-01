// Salle d'attente : couleurs, noms et pouvoirs manquants, calculés pareil au tableau
// et sur les téléphones ; places des îles.
import { describe, it, expect } from 'vitest';
import { completeFiches, couleurLibre, couleursLobby, fichesVives, nomsLobby } from '../logic/lobbyTeams.js';
import { buildLobbySetupTeams } from '../store/gameStore.js';
import { TEAM_COLORS } from '../data/teamPresets.js';
import { POWERS } from '../data/powers.js';
import { places } from '../components/Attente/Tableau.jsx';

const [A, B, C] = TEAM_COLORS;

describe('couleurs', () => {
  it('garde la couleur écrite, même quand une équipe plus ancienne s\'en va', () => {
    const f = [{ color: A }, { color: B }, { color: C }];
    expect(couleursLobby(f)).toEqual([A, B, C]);
    expect(couleursLobby(f.slice(1))).toEqual([B, C]);
  });
  it('sépare deux téléphones qui ont pris la même couleur au même instant', () => {
    const [x, y, z] = couleursLobby([{ color: A }, { color: A }, { color: B }]);
    expect([x, z]).toEqual([A, B]);
    expect([A, B]).not.toContain(y);
  });
  it('les couleurs resservent également au-delà de six équipes', () => {
    const f = [];
    for (let i = 0; i < 13; i++) f.push({ color: couleurLibre(f) });
    const l = couleursLobby(f);
    expect(new Set(l.slice(0, 6)).size).toBe(6);
    TEAM_COLORS.forEach((c) => expect(l.filter((x) => x === c).length).toBeGreaterThanOrEqual(2));
    expect(l).toEqual(f.map((r) => r.color));
  });
});

describe('fiches', () => {
  it('numérote les noms déjà pris, sans regarder les majuscules', () => {
    expect(nomsLobby([{ name: 'Les Loups' }, { name: 'les loups ' }, { name: '' }])).toEqual(['Les Loups', 'les loups 2', 'Équipe 3']);
  });
  it('le plateau reprend les noms et couleurs de la salle', () => {
    const rows = [{ token: 'a', name: 'X', color: B, removed: true }, { token: 'b', name: 'Y', color: C }, { token: 'c', name: 'y' }];
    const v = fichesVives(rows), t = buildLobbySetupTeams(rows);
    expect(t.map((x) => x.name)).toEqual(nomsLobby(v));
    expect(t.map((x) => x.color)).toEqual(couleursLobby(v));
  });
  it('tire au sort les pouvoirs manquants, et garde les autres', () => {
    for (const h of [0, 0.5, 0.999]) {
      const [x, y] = completeFiches([{ power_def: 'indice' }, { power_def: 'relance', power_off: 'foudre' }], () => h);
      expect(x.power_def).toBe('indice');
      expect(POWERS[x.power_off].category).toBe('off');
      expect([y.power_def, y.power_off]).toEqual(['relance', 'foudre']);
    }
  });
});

describe('places des îles', () => {
  it('chaque équipe a une place dans la scène, jusqu\'à trente', () => {
    for (const forme of ['large', 'debout', 'tele', 'duo']) for (let n = 1; n <= 30; n++) {
      const P = places(n, forme === 'debout', forme === 'duo' ? 'duo' : forme === 'tele'), [L, H] = { large: [100, 56.25], debout: [52.6, 100], tele: [100, 75], duo: [60, 70] }[forme];
      expect(P.length).toBeGreaterThanOrEqual(n);
      P.slice(0, n).forEach(([x, y, l]) => {
        expect(x - l / 2).toBeGreaterThanOrEqual(-1.5);
        expect(x + l / 2).toBeLessThanOrEqual(L + 1.5);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y + l * 0.9).toBeLessThanOrEqual(H);
        if (forme === 'tele') expect(Math.abs(x - 50) - l / 2).toBeGreaterThanOrEqual(16); // jamais sur le code
        if (forme === 'duo') { expect(Math.abs(x - 30) - l / 2).toBeGreaterThanOrEqual(11); expect(y).toBeGreaterThanOrEqual(13); }
      });
    }
  });
});
