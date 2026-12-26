// Troc du jeu en ligne : logique partagée par la fenêtre classique et le Monde 3D (useTroc.js).
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Rien ne part vers la base : les deux écritures sont remplacées.
vi.mock('../logic/sessionConfig', async (importer) => ({ ...(await importer()), createTrade: vi.fn(() => Promise.resolve()), setTradeStatus: vi.fn(() => Promise.resolve()) }));

import { createTrade, setTradeStatus } from '../logic/sessionConfig';
import { useGameStore } from '../store/gameStore.js';
import { PACT_DEFAULT_TURNS, PACT_MAX_TURNS, PACT_MIN_TURNS } from '../logic/pacts.js';
import { EMPTY, aDuContenu, basculer, bornerOr, bornerTours, composer, elaguer, etalage, useTroc } from '../components/Online/useTroc.js';

const equipe = (nom, over = {}) => ({ name: nom, emoji: '🦁', color: '#111', money: 40, equipment: { head: 'chapeauPaille', body: null, feet: null }, bag: ['plumeScribe', { key: 'potionHate', n: 3 }, 'plumeScribe'], ...over });
const offre = (id, de, a, status = 'pending') => ({ id, from_idx: de, to_idx: a, status, give: { gold: 5 }, want: {} });

/* Lit le hook par un rendu « serveur » (pas de navigateur ici). `gestes` : une liste de gestes,
   joués l'un après l'autre pendant le rendu, qui repart à chaque fois avec le nouvel état. */
function lire(props = {}, gestes = []) {
  let vu; let i = 0;
  const Lecteur = () => { vu = useTroc({ open: true, onClose: () => {}, teamIdx: 0, ...props }); if (i < gestes.length) gestes[i++](vu); return null; };
  Object.assign(useGameStore.getInitialState(), useGameStore.getState()); // ce rendu lit l'état INITIAL du store
  renderToStaticMarkup(createElement(Lecteur));
  return vu;
}

beforeEach(() => {
  createTrade.mockClear(); setTradeStatus.mockClear(); createTrade.mockImplementation(() => Promise.resolve()); setTradeStatus.mockImplementation(() => Promise.resolve());
  useGameStore.setState({ phase: 'game', devSandbox: true, extensions: { trade: true, diplomacy: true, equipment: true }, _onlineCode: 'ABCD', _onlineToken: 'jeton-0', teams: [equipe('A'), equipe('B'), equipe('C')] });
});

describe('saisies bornées', () => {
  it('l’or reste entier, entre 0 et la cagnotte', () => {
    expect([bornerOr('12', 40), bornerOr(99, 40), bornerOr(-3, 40), bornerOr('7.9', 40), bornerOr('', 40), bornerOr('abc', 40)]).toEqual([12, 40, 0, 7, 0, 0]);
  });
  it('la durée du pacte reste dans la fourchette du jeu', () => {
    expect([bornerTours(99), bornerTours(-4), bornerTours('3'), bornerTours('')]).toEqual([PACT_MAX_TURNS, PACT_MIN_TURNS, 3, PACT_DEFAULT_TURNS]);
  });
  it('basculer ajoute puis retire', () => { expect(basculer(['a'], 'b')).toEqual(['a', 'b']); expect(basculer(['a', 'b'], 'a')).toEqual(['b']); });
});

describe('composer une offre', () => {
  it('ne garde que ce qui est rempli', () => {
    expect(composer(EMPTY(), true)).toEqual({});
    expect(composer({ gold: 3, bag: ['x'], equip: ['head'], pact: true, pactTurns: 4 }, true)).toEqual({ gold: 3, bag: ['x'], equip: ['head'], pact: { turns: 4 } });
  });
  it('pas de pacte sans l’extension « diplomacy »', () => {
    const s = composer({ ...EMPTY(), pact: true }, false);
    expect(s).toEqual({}); expect(aDuContenu(s)).toBe(false);
  });
  it('étale chaque sorte d’objet une fois, puis l’équipement porté', () => {
    expect(etalage(equipe('A'))).toEqual([{ id: 'b-plumeScribe', genre: 'bag', cle: 'plumeScribe', n: 1 }, { id: 'b-potionHate', genre: 'bag', cle: 'potionHate', n: 3 }, { id: 'e-head', genre: 'equip', slot: 'head', cle: 'chapeauPaille', n: 1 }]);
    expect(etalage(null)).toEqual([]);
  });
  it('retire du brouillon ce que l’équipe n’a plus', () => {
    const s = { ...EMPTY(), gold: 30, bag: ['plumeScribe', 'potionHate'], equip: ['head'] };
    expect(elaguer(s, equipe('A'))).toBe(s);
    expect(elaguer(s, equipe('A', { money: 10, bag: ['potionHate'], equipment: {} }))).toEqual({ ...s, gold: 10, bag: ['potionHate'], equip: [] });
  });
});

describe('useTroc', () => {
  it('fermé sans demande, ouvert pour mon équipe', () => {
    expect(lire({ open: false }).ouvert).toBe(false);
    expect(lire({ teamIdx: 9 }).ouvert).toBe(false);
    expect(lire().me.name).toBe('A');
  });
  it('trie les offres en attente, reçues et envoyées', () => {
    const v = lire({ trades: [offre(1, 1, 0), offre(2, 0, 1), offre(3, 2, 0, 'declined'), offre(4, 1, 2)] });
    expect(v.received.map((t) => t.id)).toEqual([1]); expect(v.mine.map((t) => t.id)).toEqual([2]);
  });
  it('envoie la même ligne que la fenêtre classique, puis vide le brouillon', async () => {
    let p; const v = lire({}, [
      (t) => t.choisirPartenaire(2), (t) => t.setGive((s) => ({ ...s, gold: 12, equip: ['head'] })), (t) => t.setWant((s) => ({ ...s, bag: ['plumeScribe'], pact: true, pactTurns: 3 })),
      (t) => { expect(t.canSend).toBe(true); p = t.envoyer(); },
    ]);
    expect(createTrade).toHaveBeenCalledTimes(1);
    expect(createTrade).toHaveBeenCalledWith('ABCD', 'jeton-0', 0, 2, { gold: 12, equip: ['head'] }, { bag: ['plumeScribe'], pact: { turns: 3 } });
    expect([v.target, v.give, v.want, v.sent, v.canSend]).toEqual([null, EMPTY(), EMPTY(), true, false]);
    await expect(p).resolves.toBe(true);
  });
  it('rien à envoyer sans équipe ou sans contenu', () => {
    expect(lire({}, [(t) => t.choisirPartenaire(1)]).canSend).toBe(false);
    expect(lire({}, [(t) => t.setGive((s) => ({ ...s, gold: 5 }))]).canSend).toBe(false);
  });
  it('changer d’équipe efface la demande, garde ce que je donne ; revenir à la même garde tout', () => {
    const remplir = [(t) => t.choisirPartenaire(1), (t) => t.setGive((s) => ({ ...s, gold: 5 })), (t) => t.setWant((s) => ({ ...s, gold: 9 })), (t) => t.choisirPartenaire(null)];
    const autre = lire({}, [...remplir, (t) => t.choisirPartenaire(2)]); expect([autre.give.gold, autre.want.gold]).toEqual([5, 0]);
    const meme = lire({}, [...remplir, (t) => t.choisirPartenaire(1)]); expect([meme.give.gold, meme.want.gold]).toEqual([5, 9]);
  });
  it('un envoi raté est signalé et le brouillon se reprend', async () => {
    createTrade.mockImplementation(() => Promise.reject(new Error('réseau'))); let p; const garde = { target: 1, give: { ...EMPTY(), gold: 4 }, want: EMPTY() };
    const v = lire({}, [(t) => t.choisirPartenaire(1), (t) => t.setGive(garde.give), (t) => { p = t.envoyer(); }, (t) => t.reprendre(garde)]);
    await expect(p).resolves.toBe(false); expect([v.target, v.give.gold, v.canSend]).toEqual([1, 4, true]);
  });
  it('accepter, refuser, annuler : le bon statut, et la réponse dit si la base a suivi', async () => {
    const v = lire(); await expect(v.repondre(7, 'accepted')).resolves.toBe(true);
    setTradeStatus.mockImplementation(() => Promise.reject(new Error('réseau'))); await expect(v.repondre(8, 'cancelled')).resolves.toBe(false);
    expect(setTradeStatus.mock.calls).toEqual([[7, 'accepted'], [8, 'cancelled']]);
  });
});
