// Tests : testeur de mini-jeux — choix de surface (tactile / manette / en ligne).
// devStartFight force les flags de la surface testée et stash les réglages
// réels dans _devRestore ; reset (sortie ✕ du bac à sable) les restaure.
import { describe, it, expect } from 'vitest';
import { useGameStore } from '../store/gameStore.js';
import { ITEMS } from '../data/items.js';

const S = () => useGameStore.getState();

function setup() {
  useGameStore.setState({
    phase: 'setup', devSandbox: false, _devRestore: null,
    connectionMode: 'board', phoneController: false, sessionCode: 'REAL',
    showFight: null, finished: false, log: [],
  });
}

describe('testeur de mini-jeux : surfaces', () => {
  it('tactile (défaut) : flags neutres, duel lancé, sandbox actif', () => {
    setup();
    S().devStartFight('anglais');
    expect(S().devSandbox).toBe(true);
    expect(S().phase).toBe('game');
    expect(S().showFight).toBeTruthy();
    expect(S().connectionMode).toBe('board');
    expect(S().phoneController).toBe(false);
    expect(S().sessionCode).toBe(null); // session propre au sandbox
  });

  it('phone : manette activée (connectionMode phone + phoneController)', () => {
    setup();
    S().devStartFight('geographie', false, 'phone');
    expect(S().connectionMode).toBe('phone');
    expect(S().phoneController).toBe(true);
    expect(S().sessionCode).toBe(null);
    expect(S()._devRestore).toMatchObject({ connectionMode: 'board', phoneController: false, sessionCode: 'REAL' });
  });

  it('online : mode en ligne (OnlineHost créera la session)', () => {
    setup();
    S().devStartFight('anglais', false, 'online');
    expect(S().connectionMode).toBe('online');
    expect(S().phoneController).toBe(false);
    expect(S().sessionCode).toBe(null);
  });

  it('reset (sortie ✕) : restaure les réglages de connexion réels', () => {
    setup();
    S().devStartFight('anglais', false, 'online');
    S().reset();
    expect(S().devSandbox).toBe(false);
    expect(S()._devRestore).toBe(null);
    expect(S().connectionMode).toBe('board');
    expect(S().phoneController).toBe(false);
    expect(S().sessionCode).toBe('REAL');
  });

  it('reset (sortie ✕) : rend le plateau, les objets, les équipes… tels qu\'ils étaient', () => {
    setup();
    S().setBoardParam('casesParVoie', 9);
    S().setNbTeams(5);
    S().updateSetupTeam(1, { name: 'Les Loutres' });
    S().toggleItem(S().enabledItems[0]);
    S().toggleEvent(S().enabledEvents[0]);
    S().toggleExtension('alchemy');
    S().setStarterChestConfig({ essai: true });
    const lire = () => Object.fromEntries(['boardParams', 'nbTeams', 'setupTeams', 'enabledItems', 'enabledEvents', 'extensions', 'starterChestConfig'].map((k) => [k, S()[k]]));
    const avant = structuredClone(lire());
    // Deux duels à la suite, puis un troisième sur une autre surface
    S().devStartFight('anglais'); S().devStartFight('geographie'); S().devStartFight('anglais', false, 'phone');
    S().reset();
    expect(S().phase).toBe('home');
    expect(lire()).toEqual(avant);
  });

  it('un objet arrivé de la base est actif dès l\'accueil, même s\'il arrive pendant un duel', () => {
    setup();
    S().reset();
    const decoche = S().enabledItems[0];
    S().toggleItem(decoche);
    ITEMS.essaiAccueil = { name: 'x' };
    S().syncEnabledItems();
    expect(S().enabledItems).toContain('essaiAccueil');
    S().devStartFight('anglais');
    ITEMS.essaiDuel = { name: 'y' };
    S().syncEnabledItems();
    S().reset();
    expect(S().enabledItems).toContain('essaiDuel');
    expect(S().enabledItems).not.toContain(decoche);
    delete ITEMS.essaiAccueil; delete ITEMS.essaiDuel;
  });

  it('reset hors sandbox : ne restaure rien (nouvelle partie = nouveau code)', () => {
    setup();
    useGameStore.setState({ connectionMode: 'online', _devRestore: null, devSandbox: false, phase: 'game', teams: [], board: null });
    S().reset();
    expect(S().sessionCode).toBe(null);
    expect(S().connectionMode).toBe('online'); // réglage persistant, inchangé par reset
  });
});
