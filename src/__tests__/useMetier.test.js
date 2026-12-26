// Logique partagée du choix de métier (fenêtre classique et Monde 3D).
import { describe, it, expect, beforeEach } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useGameStore } from '../store/gameStore.js';
import { useMetier } from '../components/Modals/useMetier.js';

const S = () => useGameStore.getState();
const ALL_ON = { equipment: true, forge: true, alchemy: true, enchant: true, metier: true };

// Lit le hook par un rendu « serveur » (pas de navigateur ici). Ce rendu lit l'état INITIAL
// du store : on y recopie l'état courant.
function lire() {
  let vu; const Lecteur = () => { vu = useMetier(); return null; };
  Object.assign(useGameStore.getInitialState(), S());
  renderToStaticMarkup(createElement(Lecteur));
  return vu;
}

beforeEach(() => useGameStore.setState({
  phase: 'game', devSandbox: true, currentTeam: 0, extensions: ALL_ON, showMetierPicker: true, englishMode: false, log: [],
  teams: [{ name: 'A', emoji: '🦁', metier: null }, { name: 'B', emoji: '🦅', metier: null }],
}));

describe('useMetier', () => {
  it('ouvert seulement si le store le demande et qu’une équipe joue', () => {
    expect(lire().ouvert).toBe(true);
    useGameStore.setState({ showMetierPicker: false });
    expect(lire().ouvert).toBe(false);
    useGameStore.setState({ showMetierPicker: true, teams: [] });
    expect(lire().ouvert).toBe(false);
  });

  it('donne les trois métiers dans la langue du jeu', () => {
    const fr = lire();
    expect(fr.metiers.map((m) => m.id)).toEqual(['forge', 'alchemy', 'enchant']);
    expect(fr.metiers[0].nom).toBe('Forgeron');
    expect(fr.titre).toContain('A');
    useGameStore.setState({ englishMode: true });
    const en = lire();
    expect(en.metiers[0].nom).toBe('Smith');
    expect(en.verrou).toMatch(/no longer change/);
  });

  it('choisir fixe le métier de l’équipe active, ferme, et ne se refait pas', () => {
    const { choisir } = lire();
    choisir('enchant');
    expect(S().teams.map((t) => t.metier)).toEqual(['enchant', null]);
    expect(lire().ouvert).toBe(false);
    choisir('forge');
    expect(S().teams[0].metier).toBe('enchant');
  });

  it('un choix fait au téléphone ferme aussi la fenêtre', () => {
    S().chooseMetier('alchemy', 0);
    expect(lire().ouvert).toBe(false);
    expect(lire().team.metier).toBe('alchemy');
  });
});
