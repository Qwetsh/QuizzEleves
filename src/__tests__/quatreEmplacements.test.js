// Quatre emplacements d'équipement : coiffe, armure, BOTTES (nouveau, clé `boots`),
// accessoire (clé historique `feet`). Couvre l'achat, le déplacement, les effets,
// l'enchantement, la reprise d'une sauvegarde à 3 emplacements, l'envoi aux
// téléphones et les paliers des sets à 4 pièces.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import { useGameStore } from '../store/gameStore.js';
import { ITEMS, SLOTS, SLOT_KEYS, emptyEquipment, fullEquipment } from '../data/items.js';
import { SETS } from '../data/sets.js';
import { applyBalance } from '../logic/balanceConfig.js';
import { getEffectValue, activeSets, activeSetEffects, setTiers, setSize } from '../logic/itemEffects.js';
import { isValidMove, moveInventoryItem, enchantWith, BAG_SIZE } from '../store/itemHandlers.js';
import { buildSessionPayload } from '../logic/sessionConfig.js';

const BOARD = (() => {
  const b = { depart: { x: 0, y: 0, type: 'depart', next: ['n1'] } };
  for (let i = 1; i <= 8; i++) b[`n${i}`] = { x: i, y: 0, type: 'subject', subject: 'maths', next: [i === 8 ? 'arrivee' : `n${i + 1}`] };
  b.arrivee = { x: 9, y: 0, type: 'arrivee', next: [] };
  return b;
})();

const mkTeam = (i, over = {}) => ({
  name: `T${i}`, color: '#111', emoji: '🦁', pos: 'n4', correct: 0, wrong: 0, money: 100,
  powers: {}, equipment: emptyEquipment(), bag: [], starterChestOpened: true, ...over,
});

function freshGame(overrides = [{}, {}]) {
  useGameStore.setState({
    phase: 'game', devSandbox: true, teams: overrides.map((o, i) => mkTeam(i, o)), currentTeam: 0,
    board: BOARD, finished: false, askedQuestions: {}, questions: { maths: [{ q: 'Q ?', a: ['A', 'B', 'C', 'D'], c: 1 }] },
    log: [], showShop: false, showInventory: false, shopStock: [], shopStockTurns: 10, extensions: null,
    enabledItems: Object.keys(ITEMS),
  });
}
const S = () => useGameStore.getState();
const team = (i = 0) => S().teams[i];

// Objets de test (le catalogue de base n'a pas encore de bottes : elles arrivent en base en Phase 2).
const TEST_ITEMS = {
  t4Bottes: { name: 'Bottes de test', icon: '🥾', slot: 'boots', rarity: 'commun', price: 10, effects: [{ type: 'timerBonus', value: 2 }] },
  t4Bottes2: { name: 'Autres bottes', icon: '🥾', slot: 'boots', rarity: 'commun', price: 10, effects: [{ type: 'timerBonus', value: 1 }] },
  t4Coiffe: { name: 'Coiffe du set', icon: '🎩', slot: 'head', rarity: 'commun', price: 10, set: 'set_t4', effects: [] },
  t4Armure: { name: 'Armure du set', icon: '🛡️', slot: 'body', rarity: 'commun', price: 10, set: 'set_t4', effects: [] },
  t4BottesSet: { name: 'Bottes du set', icon: '🥾', slot: 'boots', rarity: 'commun', price: 10, set: 'set_t4', effects: [] },
  t4Acc: { name: 'Accessoire du set', icon: '📿', slot: 'feet', rarity: 'commun', price: 10, set: 'set_t4', effects: [] },
  t4Parch: { name: 'Parchemin de test', icon: '📜', slot: 'consumable', family: 'parchment', rarity: 'commun', price: 5, enchant: { type: 'timerBonus', value: 1 } },
};
beforeAll(() => Object.assign(ITEMS, TEST_ITEMS));
afterAll(() => { for (const k of Object.keys(TEST_ITEMS)) delete ITEMS[k]; });

describe('emplacements', () => {
  it('quatre emplacements dans l’ordre coiffe, armure, bottes, accessoire', () => {
    expect(SLOT_KEYS).toEqual(['head', 'body', 'boots', 'feet']);
    expect(emptyEquipment()).toEqual({ head: null, body: null, boots: null, feet: null });
    for (const s of SLOT_KEYS) expect(SLOTS[s].name_en).toBeTruthy();
  });
  it('fullEquipment complète un équipement à 3 emplacements sans rien perdre', () => {
    expect(fullEquipment({ head: 'a', body: null, feet: 'b' })).toEqual({ head: 'a', body: null, boots: null, feet: 'b' });
    expect(fullEquipment(undefined)).toEqual(emptyEquipment());
  });
});

describe('bottes en jeu', () => {
  beforeEach(() => freshGame());

  it('acheter des bottes les équipe ; une deuxième paire va dans le sac', () => {
    useGameStore.setState({ shopStock: ['t4Bottes', 't4Bottes2'] });
    S().buyItem('t4Bottes');
    expect(team().equipment.boots).toBe('t4Bottes');
    S().buyItem('t4Bottes2');
    expect(team().equipment.boots).toBe('t4Bottes');
    expect(team().bag.filter(Boolean).map((c) => c.key ?? c)).toContain('t4Bottes2');
  });

  it('une paire de bottes va dans l’emplacement bottes, pas ailleurs', () => {
    const t = mkTeam(0, { bag: ['t4Bottes', ...Array(BAG_SIZE - 1).fill(null)] });
    expect(isValidMove(t, 'bag:0', 'equip:boots')).toBe(true);
    expect(isValidMove(t, 'bag:0', 'equip:feet')).toBe(false);
    expect(isValidMove(t, 'bag:0', 'equip:head')).toBe(false);
    freshGame([{ bag: ['t4Bottes', ...Array(BAG_SIZE - 1).fill(null)] }, {}]);
    moveInventoryItem(useGameStore.setState, S, 'bag:0', 'equip:boots', 0);
    expect(team().equipment.boots).toBe('t4Bottes');
  });

  it('les effets des bottes comptent comme ceux des autres pièces', () => {
    freshGame([{ equipment: { ...emptyEquipment(), boots: 't4Bottes' } }, {}]);
    expect(getEffectValue(team(), 'timerBonus')).toBe(2);
  });

  it('on peut enchanter des bottes', () => {
    freshGame([{ equipment: { ...emptyEquipment(), boots: 't4Bottes' }, bag: ['t4Parch', ...Array(BAG_SIZE - 1).fill(null)] }, {}]);
    const r = enchantWith(useGameStore.setState, S, 0, 0, 'boots');
    expect(r.ok).toBe(true);
    expect(team().equipment.boots).toEqual({ key: 't4Bottes', enchants: [{ type: 'timerBonus', value: 1 }] });
    expect(getEffectValue(team(), 'timerBonus')).toBe(3);
  });

  it('les téléphones reçoivent les bottes et leurs enchantements', () => {
    const teams = [mkTeam(0, { token: 'X', equipment: { ...emptyEquipment(), boots: { key: 't4Bottes', enchants: [{ type: 'timerBonus', value: 1 }] } } })];
    const p = buildSessionPayload({ teams, currentTeam: 0, status: 'playing', shopStock: [], log: [], extensions: null });
    expect(p.teams[0].equipment.boots).toBe('t4Bottes');
    expect(p.teams[0].enchants.boots).toEqual([{ type: 'timerBonus', value: 1 }]);
  });
});

describe('reprise d’une sauvegarde à 3 emplacements', () => {
  let store;
  beforeEach(() => {
    store = {};
    vi.stubGlobal('localStorage', { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('garde coiffe, armure et accessoire, ajoute boots: null', () => {
    const vieille = { head: 'chapeauPaille', body: null, feet: { key: 'ancreMarine', enchants: [{ type: 'timerBonus', value: 1 }] } };
    store['quete-matieres-save'] = JSON.stringify({
      phase: 'game', teams: [mkTeam(0, { equipment: vieille }), mkTeam(1)], currentTeam: 0, board: BOARD,
      questions: { maths: [{ q: 'Q ?', a: ['A', 'B', 'C', 'D'], c: 1 }] }, askedQuestions: {}, log: [],
      boardDecor: [{ img: 'prop-x' }], enabledItems: Object.keys(ITEMS),
    });
    S().resumeGame();
    expect(team().equipment).toEqual({ ...vieille, boots: null });
  });
});

describe('sets à 4 pièces', () => {
  afterEach(() => applyBalance({}));
  const porte = (keys) => ({ equipment: { ...emptyEquipment(), ...Object.fromEntries(keys.map((k) => [ITEMS[k].slot, k])) } });

  it('paliers 2/4 : rien à 3 pièces de plus qu’à 2, le gros bonus à 4', () => {
    applyBalance({ sets: { set_t4: { custom: true, name: 'Set à 4', size: 4, bonus2: [{ type: 'timerBonus', value: 2 }], bonus3: [], bonus4: [{ type: 'moneyPerCorrect', value: 5 }] } } });
    expect(setSize(SETS.set_t4)).toBe(4);
    expect(setTiers(SETS.set_t4).map((t) => t.n)).toEqual([2, 4]);
    const deux = porte(['t4Coiffe', 't4Armure']), trois = porte(['t4Coiffe', 't4Armure', 't4BottesSet']), quatre = porte(['t4Coiffe', 't4Armure', 't4BottesSet', 't4Acc']);
    expect(activeSetEffects(deux)).toEqual([{ type: 'timerBonus', value: 2 }]);
    expect(activeSetEffects(trois)).toEqual([{ type: 'timerBonus', value: 2 }]);
    expect(activeSetEffects(quatre)).toEqual([{ type: 'timerBonus', value: 2 }, { type: 'moneyPerCorrect', value: 5 }]);
    expect(activeSets(trois)[0]).toMatchObject({ count: 3, size: 4, tier: 2 });
    expect(activeSets(quatre)[0]).toMatchObject({ count: 4, size: 4, tier: 4 });
  });

  it('paliers 2/3/4 : chaque palier s’ajoute au précédent', () => {
    applyBalance({ sets: { set_t4: { custom: true, name: 'Set à 4', size: 4, bonus2: [{ type: 'timerBonus', value: 1 }], bonus3: [{ type: 'timerBonus', value: 2 }], bonus4: [{ type: 'timerBonus', value: 4 }] } } });
    expect(getEffectValue(porte(['t4Coiffe', 't4Armure', 't4BottesSet']), 'timerBonus')).toBe(3);
    expect(getEffectValue(porte(['t4Coiffe', 't4Armure', 't4BottesSet', 't4Acc']), 'timerBonus')).toBe(7);
  });

  it('un set de taille 3 ne donne jamais bonus4, même avec 4 pièces', () => {
    applyBalance({ sets: { set_t4: { custom: true, name: 'Set à 3', size: 3, bonus2: [{ type: 'timerBonus', value: 1 }], bonus3: [{ type: 'timerBonus', value: 2 }], bonus4: [{ type: 'timerBonus', value: 50 }] } } });
    expect(getEffectValue(porte(['t4Coiffe', 't4Armure', 't4BottesSet', 't4Acc']), 'timerBonus')).toBe(3);
    expect(activeSets(porte(['t4Coiffe', 't4Armure', 't4BottesSet', 't4Acc']))[0]).toMatchObject({ size: 3, tier: 3 });
  });

  it('les cinq sets de base ont 4 pièces et les paliers 2/4', () => {
    for (const s of Object.values(SETS)) { expect(setSize(s)).toBe(4); expect(setTiers(s).map((t) => t.n)).toEqual([2, 4]); }
  });

  it('la remise à zéro de l’équilibrage garde la taille des sets de base', () => {
    applyBalance({ sets: { nature: { size: 2 } } });
    expect(setSize(SETS.nature)).toBe(2);
    applyBalance({});
    expect(setSize(SETS.nature)).toBe(4);
  });
});
