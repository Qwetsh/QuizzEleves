// Trois défauts corrigés le 26/12/2026 : échange caché sans le Troc, « NaN » du point de contrôle, enchantements perdus.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('../logic/sessionConfig', async (importer) => ({ ...(await importer()), createTrade: vi.fn(() => Promise.resolve()), setTradeStatus: vi.fn(() => Promise.resolve()) }));

import { TradeView } from '../components/Mobile/onglets/Troc.jsx';
import { ActionList } from '../components/Setup/EffectBuilder.jsx';
import { EVENTS } from '../data/events.js';
import { useGameStore } from '../store/gameStore.js';
import { cellUnit } from '../store/itemHandlers.js';
import { runEffects } from '../store/effectEngine.js';

const S = () => useGameStore.getState();
const equipe = (nom, over = {}) => ({ name: nom, emoji: '🦁', color: '#111', pos: 'n1', money: 50, correct: 0, wrong: 0, powers: {}, equipment: { head: null, body: null, feet: null }, bag: [], ...over });
const PEGASE = { key: 'pegase', enchants: [{ type: 'timerBonus', value: 3 }] };
const PARCHEMIN = { key: 'parcheminGrave', enchants: [{ type: 'timerBonus', value: 3 }] };
const poser = (teams, plus = {}) => useGameStore.setState({ phase: 'game', devSandbox: true, finished: false, currentTeam: 0, log: [], lootReveal: null, showEvent: null, showFight: null, extensions: { equipment: true }, board: { n1: { x: 1, y: 0, type: 'subject', next: [] } }, teams, ...plus });

describe('offres du téléphone', () => {
  const session = { extensions: { trade: false, diplomacy: true }, teams: [equipe('Rouges'), equipe('Bleus')] };
  const offre = (id, de, a, plus = {}) => ({ id, from_idx: de, to_idx: a, status: 'pending', give: { gold: 5 }, want: {}, ...plus });
  const vue = (trades) => renderToStaticMarkup(createElement(TradeView, { session, teamIdx: 0, code: 'ABCD', token: 'j', hasDiplo: true, trades }));
  it('un échange simple reçu se voit même quand seule la Diplomatie est active', () => {
    expect(vue([])).not.toContain('tt-offre');
    expect(vue([offre(1, 1, 0)])).toContain('tt-offre');
  });
  it('un complot reçu se voit toujours, marqué comme secret', () => { expect(vue([offre(1, 1, 0, { give: { pact: { turns: 2 } } })])).toContain('tt-secret'); });
  it('une offre pour une autre équipe reste cachée', () => { expect(vue([offre(1, 1, 2)])).not.toContain('tt-offre'); });
});

describe('point de contrôle : la chance est toujours un nombre', () => {
  const champ = (consumeChance) => renderToStaticMarkup(createElement(ActionList, { actions: [{ action: 'setCheckpoint', consumeChance }], onChange: () => {} }));
  it('le champ n’affiche jamais NaN et ne propose plus de dé', () => {
    for (const v of [undefined, null, NaN, 'd6']) { const h = champ(v); expect(h).not.toContain('NaN'); expect(h).toContain('value="100"'); }
    expect(champ(40)).toContain('value="40"'); expect(champ(40)).not.toContain('dé 1D6');
  });
  it('le jeu remplace une ancienne valeur abîmée par 100 %', () => {
    for (const [v, attendu] of [[NaN, 100], ['d6', 100], [undefined, 100], [40, 40], [0, 0]]) {
      poser([equipe('A'), equipe('B')]); runEffects(useGameStore.setState, useGameStore.getState, [{ action: 'setCheckpoint', consumeChance: v }], { sourceTeam: 0 });
      expect(S().teams[0].checkpointConsumeChance).toBe(attendu);
    }
  });
});

describe('une pièce enchantée garde ses enchantements en changeant de main', () => {
  const piller = (pick) => { useGameStore.setState({ showEvent: { key: 'pillage', event: EVENTS.pillage, phase: 'choice', data: { targetIndex: 1 } } }); S().eventPillageApply(pick); };
  it('cellUnit : la clé seule, ou la pièce avec ses enchantements', () => { expect([cellUnit(null), cellUnit('pegase'), cellUnit({ key: 'potionHate', n: 3 }), cellUnit(PEGASE)]).toEqual([null, 'pegase', 'potionHate', PEGASE]); });
  it('pillage d’une pièce portée', () => { poser([equipe('A'), equipe('B', { equipment: { head: null, body: null, feet: PEGASE } })]); piller({ kind: 'equipment', slot: 'feet' }); expect(S().teams[0].equipment.feet).toEqual(PEGASE); expect(S().teams[1].equipment.feet).toBeNull(); });
  it('pillage d’un parchemin gravé rangé dans le sac', () => { poser([equipe('A'), equipe('B', { bag: [PARCHEMIN] })]); piller({ kind: 'bag', index: 0 }); expect(S().teams[0].bag.find(Boolean)).toMatchObject(PARCHEMIN); expect(S().teams[1].bag.filter(Boolean)).toEqual([]); });
  it('pillage dans une pile : une seule unité', () => { poser([equipe('A'), equipe('B', { bag: [{ key: 'potionHate', n: 3 }] })]); piller({ kind: 'bag', index: 0 }); expect(S().teams[0].bag.find(Boolean)).toBe('potionHate'); expect(S().teams[1].bag[0]).toEqual({ key: 'potionHate', n: 2 }); });
  describe('butin de duel', () => {
    beforeEach(() => vi.useFakeTimers()); afterEach(() => vi.useRealTimers());
    for (const [nom, perdant, lire] of [['portée', { equipment: { head: null, body: null, feet: PEGASE } }, (t) => t.equipment.feet], ['rangée', { bag: [PARCHEMIN] }, (t) => t.bag.find(Boolean)]]) it(`pièce ${nom}`, () => {
      poser([equipe('A'), equipe('B', perdant)], { showFight: { attackerIndex: 0, defenderIndex: 1, phase: 'reward', winnerSide: 'attacker', wins: { attacker: 2, defender: 0 }, reward: null, resultMessage: null } });
      S().fightChooseReward('loot'); vi.advanceTimersByTime(600);
      expect(lire(S().teams[0])).toMatchObject(perdant.bag ? PARCHEMIN : PEGASE); expect(lire(S().teams[1]) ?? null).toBeNull();
    });
  });
});
