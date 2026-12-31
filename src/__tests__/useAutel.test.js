// Autel du Scribe : logique partagée par la fenêtre classique et le Monde 3D (useAutel.js).
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useGameStore } from '../store/gameStore.js';
import { ENCHANT_EFFECTS, EFFECT_BY_ID, enchantCost } from '../data/enchantPalette.js';
import { cellKey, cellEnchants } from '../store/itemHandlers.js';
import {
  useAutel, compterVierges, placePourGraver, parcheminsGraves, piecesPortees, matieresEnJeu,
  partParDefaut, reglerPart, basculerFaceDe, decrirePart, blocageGravure, blocagePose, direMotif,
  graverParchemin, poserParchemin,
} from '../components/Modals/useAutel.js';

const S = () => useGameStore.getState();
const TEMPS5 = [{ id: 'timerBonus', value: 5 }];
const grave = (value) => ({ key: 'parcheminGrave', enchants: [{ type: 'timerBonus', value }] });
const equipe = (over = {}) => ({ name: 'T', emoji: '🦁', color: '#111', pos: 'n1', money: 50, correct: 0, wrong: 0, powers: {}, equipment: { head: null, body: null, feet: 'bottesMontagne' }, bag: ['parcheminVierge'], ...over });
const partie = (over, etat = {}) => useGameStore.setState({
  phase: 'game', devSandbox: true, finished: false, rolling: false, currentTeam: 0, log: [], extensions: {}, showEnchantPicker: null,
  showQuestion: null, showEvent: null, showFight: null, pendingActions: null, teams: [equipe(over), equipe()], ...etat,
});
// Faux dock : l'hôte applique l'intent après un aller-retour, comme en ligne.
const dockLent = (agir) => ({ open: true, onClose: () => {}, teamIdx: 0, dispatch: vi.fn((...a) => { setTimeout(() => agir(...a), 5); }) });

beforeEach(() => partie());

describe('sac et équipement', () => {
  it('compte les vierges et sait si le parchemin gravé tiendra', () => {
    expect(compterVierges([{ key: 'parcheminVierge', n: 3 }, grave(2), null, 'parcheminVierge'])).toBe(4);
    const plein = (v) => [v, ...Array(11).fill('bottesMontagne')];
    expect(placePourGraver(plein('parcheminVierge'))).toBe(true); // la case du vierge se libère
    expect(placePourGraver(plein({ key: 'parcheminVierge', n: 2 }))).toBe(false);
  });

  it('liste les parchemins gravés avec leur case', () => {
    const bag = ['parcheminVierge', grave(2), null, grave(4)];
    expect(parcheminsGraves(bag).map((g) => g.bagIndex)).toEqual([1, 3]);
    expect(parcheminsGraves(bag)[1].lignes[0]).toContain('4');
  });

  it('donne les places restantes de chaque pièce', () => {
    const p = piecesPortees(equipe({ equipment: { head: null, body: null, feet: { key: 'bottesMontagne', enchants: grave(1).enchants } } }));
    expect(p.map((x) => [x.slot, x.cle, x.places])).toEqual([['head', null, 0], ['body', null, 0], ['boots', null, 0], ['feet', 'bottesMontagne', 2]]);
  });

  it('propose les matières de la partie, voies larges et LV2 dépliées', () => {
    expect(matieresEnJeu({ boardSubjects: ['svt', 'large', 'lv2', 'multi'], categoryPools: { large: ['maths', 'histoire'] } }))
      .toEqual(['svt', 'maths', 'histoire', 'allemand', 'espagnol']);
    expect(matieresEnJeu({ boardSubjects: ['svt'], questions: { hardcore: [{}] } })).toEqual(['svt', 'hardcore']);
    expect(matieresEnJeu({}).length).toBeGreaterThan(5);
  });
});

describe('composition', () => {
  it('garde une part valide quoi qu’on règle', () => {
    const p = partParDefaut(EFFECT_BY_ID.gainGold, ['svt']);
    expect(p).toEqual({ id: 'gainGold', value: 3, trigger: 'correct' });
    expect(reglerPart(p, { value: 99 }).value).toBe(25);
    expect(reglerPart(p, { trigger: 'roll' }).dice).toEqual([6]);
    expect(reglerPart(p, { trigger: 'questionSubject' }, ['svt']).subject).toBe('svt');
    expect(reglerPart(partParDefaut(EFFECT_BY_ID.shield), { trigger: 'roll' }).trigger).toBe('correct'); // non permis
    expect(partParDefaut(EFFECT_BY_ID.lootBonusSubject, ['svt'])).toEqual({ id: 'lootBonusSubject', value: 10, subject: 'svt' });
  });

  it('garde de une à trois faces, triées', () => {
    expect(basculerFaceDe([6], 2)).toEqual({ dice: [2, 6] });
    expect(basculerFaceDe([6], 6).refus).toBe('uneFace');
    expect(basculerFaceDe([1, 2, 3], 4).refus).toBe('troisFaces');
  });

  it('décrit chaque effet, avec chaque déclencheur, en français et en anglais', () => {
    for (const e of ENCHANT_EFFECTS) for (const t of e.triggers || [undefined]) {
      const p = reglerPart(partParDefaut(e, ['svt']), t ? { trigger: t } : {}, ['svt']);
      const [fr, en] = [decrirePart(p), decrirePart(p, true)];
      expect(fr + en).not.toMatch(/undefined|NaN/); expect(fr).toBeTruthy(); expect(en).not.toBe(fr);
    }
  });
});

describe('ce qui bloque', () => {
  const b = (parts, o) => blocageGravure(S(), 0, parts, o);
  it('gravure', () => {
    expect(b(TEMPS5)).toBe(null); expect(b([])).toBe('vide');
    expect(b([{ id: 'timerBonus', value: 8 }, { id: 'timerBonus', value: 8 }])).toBe('or');
    partie({ money: 999 });
    expect(b([{ id: 'reflectChance', value: 50 }, { id: 'reflectChance', value: 50 }])).toBe(null); // 22 sur 24
    partie({ bag: [] }); expect(b(TEMPS5)).toBe('vierge');
    partie({ bag: [{ key: 'parcheminVierge', n: 2 }, ...Array(11).fill('bottesMontagne')] }); expect(b(TEMPS5)).toBe('sac');
    partie({}, { extensions: { metier: true } }); expect(b(TEMPS5)).toBe('metier');
    partie({}, { rolling: true }); expect(b(TEMPS5)).toBe(null); expect(b(TEMPS5, { enLigne: true })).toBe('attendre');
  });

  it('pose', () => {
    const p = (i, slot, o) => blocagePose(S(), 0, i, slot, o);
    partie({ bag: [grave(1), grave(2), 'parcheminVierge'] });
    expect(p(0, 'feet')).toBe(null); expect(p(0, 'head')).toBe('piece'); expect(p(2, 'feet')).toBe('refus');
    expect(p(1, 'feet')).toBe(null); expect(p(1, 'feet', { enLigne: true })).toBe(null);
    partie({ bag: [grave(1)], consumablesBlockedTurns: 1 }); expect(p(0, 'feet')).toBe('objetsBloques'); expect(p(0, 'feet', { enLigne: true })).toBe(null);
    partie({ bag: [grave(1)], equipment: { feet: { key: 'bottesMontagne', enchants: [1, 1, 1].map(() => ({ type: 'timerBonus', value: 1 })) } } }); expect(p(0, 'feet')).toBe('plafond');
  });

  it('dit chaque motif dans les deux langues, même inconnu', () => {
    expect(direMotif('or')).toBe('Or insuffisant.'); expect(direMotif('or', true)).toBe('Not enough gold.'); expect(direMotif('zzz')).toBeTruthy();
  });
});

describe('graver et poser', () => {
  it('sur le tableau : grave, puis pose le bon parchemin sans ouvrir le sélecteur', async () => {
    partie({ bag: [grave(1), 'parcheminVierge'] });
    const r = await graverParchemin({ teamIdx: 0, parts: TEMPS5 });
    expect(r).toMatchObject({ ok: true, bagIndex: 1, cout: enchantCost(TEMPS5) });
    expect(S().teams[0].money).toBe(50 - r.cout);
    expect(await poserParchemin({ teamIdx: 0, bagIndex: 1, slot: 'feet' })).toEqual({ ok: true });
    expect(cellEnchants(S().teams[0].equipment.feet)).toEqual([{ type: 'timerBonus', value: 5 }]);
    expect(cellKey(S().teams[0].bag[0])).toBe('parcheminGrave'); expect(S().showEnchantPicker).toBe(null);
  });

  it('refuse sans rien consommer', async () => {
    partie({ money: 0 });
    expect(await graverParchemin({ teamIdx: 0, parts: TEMPS5 })).toEqual({ ok: false, motif: 'or' });
    expect(S().teams[0].bag).toEqual(['parcheminVierge']);
  });

  it('en ligne : envoie les intents et attend la réponse de l’hôte', async () => {
    const dock = dockLent((type, p) => {
      if (type === 'craftParchment') S().craftParchmentFor(0, p.parts);
      else useGameStore.setState({ teams: [{ ...S().teams[0], bag: [], equipment: { feet: { key: 'bottesMontagne', enchants: grave(5).enchants } } }, S().teams[1]] });
    });
    const r = await graverParchemin({ dock, teamIdx: 0, parts: TEMPS5 });
    expect(r).toMatchObject({ ok: true, bagIndex: 0 });
    expect(dock.dispatch).toHaveBeenCalledWith('craftParchment', { parts: TEMPS5 });
    expect(await poserParchemin({ dock, teamIdx: 0, bagIndex: 0, slot: 'feet' })).toEqual({ ok: true });
    expect(dock.dispatch).toHaveBeenLastCalledWith('enchant', { key: 'parcheminGrave', i: 0, slot: 'feet' });
  });

  it('en ligne : le vrai hôte pose le parchemin choisi, pas le premier du sac', async () => {
    partie({ bag: [grave(1), null, grave(4)], token: 'jeton' });
    const dock = dockLent((type, payload) => S().applyTeamIntent('jeton', type, payload));
    expect(await poserParchemin({ dock, teamIdx: 0, bagIndex: 2, slot: 'feet' })).toEqual({ ok: true });
    expect(cellEnchants(S().teams[0].equipment.feet)).toEqual([{ type: 'timerBonus', value: 4 }]);
    expect(parcheminsGraves(S().teams[0].bag).map((g) => g.bagIndex)).toEqual([0]);
  });

  it('en ligne : une gravure renvoyée après un silence n’est payée qu’une fois', () => {
    partie({ bag: ['parcheminVierge', 'parcheminVierge'], token: 'jeton' });
    const or = S().teams[0].money;
    S().applyTeamIntent('jeton', 'craftParchment', { parts: TEMPS5, uid: 'meme' }); const apres = S().teams[0].money;
    S().applyTeamIntent('jeton', 'craftParchment', { parts: TEMPS5, uid: 'meme' });
    expect(apres).toBeLessThan(or); expect(S().teams[0].money).toBe(apres);
    expect(parcheminsGraves(S().teams[0].bag)).toHaveLength(1);
  });

  it('en ligne : dit quand l’hôte ne répond pas', async () => {
    expect(await graverParchemin({ dock: dockLent(() => {}), teamIdx: 0, parts: TEMPS5, delai: 20 })).toEqual({ ok: false, motif: 'silence' });
  });
});

describe('le crochet', () => {
  it('en ligne, vise MON équipe et l’ouverture du dock, pas l’équipe active', () => {
    let a; const Sonde = ({ dock }) => { a = useAutel(dock); return null; };
    // Le rendu serveur lit l'état INITIAL du store : on y pose la partie du test.
    const initial = useGameStore.getInitialState(); const garde = { teams: initial.teams, currentTeam: initial.currentTeam };
    Object.assign(initial, { teams: [equipe(), equipe({ money: 7 })], currentTeam: 0 });
    const onClose = () => {}; const dispatch = vi.fn();
    try {
      renderToStaticMarkup(createElement(Sonde, { dock: { open: true, onClose, teamIdx: 1, dispatch } }));
      expect(a).toMatchObject({ show: true, close: onClose, teamIdx: 1, or: 7, vierges: 1, parts: [], cout: 0, blocage: 'vide', enCours: null });
      a.inscrire(TEMPS5); expect(dispatch).toHaveBeenCalledWith('craftParchment', { parts: TEMPS5 });
      renderToStaticMarkup(createElement(Sonde, {})); expect(a).toMatchObject({ show: false, teamIdx: 0, or: 50 });
    } finally { Object.assign(initial, garde); }
  });
});
