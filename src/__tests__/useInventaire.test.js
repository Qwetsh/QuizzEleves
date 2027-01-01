// Gestes de l'inventaire partagés par la fenêtre classique et le Monde 3D : au tableau ils
// agissent sur l'équipe active, en ligne ils partent en intents de MON équipe.
import { describe, it, expect, beforeEach } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { useGameStore } from '../store/gameStore.js';
import { useInventaire, gestesInventaire, blocageUsage, decrireCase } from '../components/Modals/useInventaire.js';

const RENVOI = { type: 'reflectChance', value: 10 };
const GRAVE = { key: 'parcheminGrave', n: 1, enchants: [RENVOI] };
const equipe = (over = {}) => ({
  name: 'T', color: '#111', emoji: '🦁', pos: 'depart', money: 50, powers: {},
  equipment: { head: null, body: null, feet: null }, bag: [], ...over,
});
const S = () => useGameStore.getState();
// devSandbox : saveGame n'écrit rien
const partie = (teams, over = {}) => useGameStore.setState({
  phase: 'game', devSandbox: true, teams, currentTeam: 0, finished: false, rolling: false, log: [],
  showQuestion: null, showEvent: null, showFight: null, pendingActions: null, showTargetPicker: null,
  showEnchantPicker: null, showInventory: true, extensions: {}, ...over,
});
const faux = (over = {}) => {
  const partis = [];
  return { partis, open: true, teamIdx: 1, onClose: () => {}, dispatch: (type, p) => partis.push([type, p]), ...over };
};

beforeEach(() => partie([equipe(), equipe()]));

describe('cases', () => {
  it('décrit une case vide, une pile et une pièce enchantée', () => {
    expect(decrireCase('bag:0', null)).toMatchObject({ item: null, n: 0, enchants: [], prix: 0 });
    expect(decrireCase('bag:1', { key: 'potionHate', n: 3 })).toMatchObject({ itemKey: 'potionHate', n: 3, enchants: [] });
    expect(decrireCase('equip:head', { key: 'plumeScribe', enchants: [RENVOI] })).toMatchObject({ itemKey: 'plumeScribe', n: 1, enchants: [RENVOI] });
  });
});

describe('gestes au tableau', () => {
  it('équipe, échange avec la pièce portée, et l’enchantement suit la pièce', () => {
    partie([equipe({ equipment: { head: { key: 'plumeScribe', enchants: [RENVOI] }, body: null, feet: null }, bag: ['chapeauPaille'] }), equipe()]);
    expect(gestesInventaire().equiper(0)).toBe(true);
    expect(S().teams[0].equipment.head).toBe('chapeauPaille');
    expect(S().teams[0].bag[0]).toMatchObject({ key: 'plumeScribe', enchants: [RENVOI] });
  });
  it('range dans la première case libre, et refuse quand le sac est plein', () => {
    const porte = { head: 'plumeScribe', body: null, feet: null };
    partie([equipe({ equipment: porte, bag: ['potionHate'] }), equipe()]);
    expect(gestesInventaire().retirer('head')).toBe(true);
    expect(S().teams[0].bag[1]).toBe('plumeScribe'); expect(S().teams[0].equipment.head).toBeNull();
    partie([equipe({ equipment: porte, bag: Array(12).fill('potionHate') }), equipe()]);
    expect(gestesInventaire().retirer('head')).toBe(false);
    expect(S().teams[0].equipment.head).toBe('plumeScribe');
  });
  it('refuse un consommable sur un emplacement et une case vide', () => {
    partie([equipe({ bag: ['potionHate'] }), equipe()]);
    const g = gestesInventaire();
    expect(g.equiper(0)).toBe(false); expect(g.equiper(5)).toBe(false); expect(g.deplacer('bag:0', 'equip:head')).toBe(false);
  });
  it('vend un exemplaire d’une pile, ou la pièce portée', () => {
    partie([equipe({ equipment: { head: 'plumeScribe', body: null, feet: null }, bag: [null, { key: 'potionHate', n: 2 }] }), equipe()]);
    const g = gestesInventaire(); const prix = (k) => decrireCase('bag:0', k).prix;
    g.vendre('bag:1', 'potionHate'); expect(S().teams[0].bag[1]).toBe('potionHate');
    g.vendre('equip:head', 'plumeScribe'); expect(S().teams[0].equipment.head).toBeNull();
    expect(S().teams[0].money).toBe(50 + prix('potionHate') + prix('plumeScribe'));
  });
});

describe('parchemin gravé posé sur une pièce', () => {
  const porte = { head: 'plumeScribe', body: null, feet: null };
  it('enchante la pièce, consomme le parchemin et laisse l’inventaire ouvert', () => {
    partie([equipe({ equipment: porte, bag: [GRAVE] }), equipe()]);
    const g = gestesInventaire();
    expect(g.peutEnchanter(0, 'body')).toBe(false);
    expect(g.enchanter(0, 'head')).toBe(true);
    expect(S().teams[0].equipment.head).toEqual({ key: 'plumeScribe', enchants: [RENVOI] });
    expect(S().teams[0].bag[0]).toBeNull();
    expect(S().showInventory).toBe(true); expect(S().showEnchantPicker).toBeNull();
  });
  it('refuse un parchemin vierge, un autre métier, ou une pièce déjà pleine', () => {
    partie([equipe({ equipment: porte, bag: ['parcheminVierge'] }), equipe()]);
    expect(gestesInventaire().enchanter(0, 'head')).toBe(false);
    partie([equipe({ equipment: porte, bag: [GRAVE], metier: 'forge' }), equipe()], { extensions: { metier: true } });
    expect(gestesInventaire().enchanter(0, 'head')).toBe(false);
    partie([equipe({ equipment: { ...porte, head: { key: 'plumeScribe', enchants: [RENVOI, RENVOI, RENVOI] } }, bag: [GRAVE] }), equipe()]);
    expect(gestesInventaire().enchanter(0, 'head')).toBe(false);
  });
});

describe('en ligne (dock)', () => {
  it('envoie les intents de MON équipe sans toucher au store', () => {
    partie([equipe(), equipe({ equipment: { head: 'plumeScribe', body: null, feet: null }, bag: ['chapeauPaille', 'potionHate', GRAVE] })]);
    const avant = S().teams; const d = faux(); const g = gestesInventaire(d);
    g.equiper(0); g.retirer('head'); g.vendre('bag:1', 'potionHate'); g.vendre('equip:head', 'plumeScribe');
    g.utiliser('bag:1', 'potionHate'); g.enchanter(2, 'head');
    expect(d.partis).toEqual([
      ['moveItem', { from: 'bag:0', to: 'equip:head' }], ['moveItem', { from: 'equip:head', to: 'bag:3' }],
      ['sellBag', { key: 'potionHate', i: 1 }], ['sellEquip', { slot: 'head' }],
      ['turnUseConsumable', { key: 'potionHate', i: 1 }], ['enchant', { key: 'parcheminGrave', i: 2, slot: 'head' }],
    ]);
    expect(S().teams).toBe(avant);
  });
});

describe('état rendu', () => {
  it('dit pourquoi on ne peut pas utiliser d’objet', () => {
    expect(blocageUsage(S())).toBeNull();
    partie([equipe({ consumablesBlockedTurns: 2 }), equipe()]); expect(blocageUsage(S())).toBe('objets');
    partie([equipe()], { rolling: true }); expect(blocageUsage(S())).toBe('attente');
    partie([equipe()], { finished: true }); expect(blocageUsage(S())).toBe('fini');
  });
  it('suit l’équipe active au tableau, et n’offre « Utiliser » en ligne que pendant mon tour', () => {
    // Le rendu serveur de zustand lit l'état initial : on y pose la partie le temps du test
    const init = useGameStore.getInitialState(); const garde = { ...init };
    const rendre = (dock) => { let r; renderToString(createElement(() => { r = useInventaire(dock); return null; })); return r; };
    try {
      Object.assign(init, { teams: [equipe({ name: 'A' }), equipe({ name: 'B', bag: ['potionHate'] })], currentTeam: 0, showInventory: true });
      const tableau = rendre(null);
      expect(tableau.team.name).toBe('A'); expect(tableau.sac).toHaveLength(12); expect(tableau.portes.map((c) => c.slot)).toEqual(['head', 'body', 'boots', 'feet']);
      expect(tableau.utiliserFiche).toBeTypeOf('function');
      const ligne = rendre(faux());
      expect(ligne.team.name).toBe('B'); expect(ligne.lireCase('bag:0').itemKey).toBe('potionHate');
      expect(ligne.monTour).toBe(false); expect(ligne.utiliserFiche).toBeNull();
      expect(rendre(faux({ teamIdx: 0 })).utiliserFiche).toBeTypeOf('function');
      expect(rendre(faux({ open: false })).team).toBeNull();
    } finally { Object.assign(init, garde); }
  });
});
