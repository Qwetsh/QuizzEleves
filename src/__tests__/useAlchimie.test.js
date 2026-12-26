// Atelier d'alchimie : logique partagée par la fenêtre classique et le laboratoire 3D.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const vue = vi.hoisted(() => ({ props: null }));
vi.mock('../components/Mobile/AlchemyView', () => ({ default: (props) => { vue.props = props; return null; } }));

import AlchemyModal from '../components/Modals/AlchemyModal.jsx';
import { useAlchimie, useMarmite, ingredientsDuSac, placesPour, prevoirDistillation, issueReelle, recettesConnues, filtrerRecettes, essence, effetPotion } from '../components/Modals/useAlchimie.js';
import { useGameStore } from '../store/gameStore.js';
import { BAG_SIZE, STACK_MAX, cellKey, cellN } from '../store/itemHandlers.js';
import { setCustomRecipes } from '../data/recipes.js';
import { ITEMS } from '../data/items.js';

const OR = { id: 'or', ingredients: ['herbeDoree', 'fleurLune', 'champignonBleu'], potion: 'potionOr' };
const TEMPS = { id: 'temps', ingredients: ['aileFee', 'racinePierre', 'fleurLune'], potion: 'elixirTemps' };
const TRIO = OR.ingredients;
const S = () => useGameStore.getState();
const equipe = (over = {}) => ({ name: 'T', emoji: '🦁', color: '#111', pos: 'n1', money: 50, powers: {}, equipment: { head: null, body: null, feet: null }, bag: [], ...over });
// Sac plein : trois piles d'ingrédients (aucune case ne se libère) et des objets non empilables.
const PIECE = Object.keys(ITEMS).find((k) => ITEMS[k].slot === 'head');
const pileDe = (key, n = 2) => ({ key, n });
const sacPlein = (over = []) => [...TRIO.map((k) => pileDe(k)), ...over, ...Array(BAG_SIZE - 3 - over.length).fill(PIECE)];

// Le rendu côté serveur lit l'état INITIAL du store : on l'aligne sur l'état de l'essai.
let origine;
function poser(etat) {
  useGameStore.setState({ phase: 'game', devSandbox: true, finished: false, currentTeam: 0, log: [], ...etat });
  Object.assign(useGameStore.getInitialState(), S());
}
beforeEach(() => { origine = { ...useGameStore.getInitialState() }; vue.props = null; setCustomRecipes([OR, TEMPS]); });
afterEach(() => { useGameStore.setState(origine); Object.assign(useGameStore.getInitialState(), origine); setCustomRecipes([]); });

describe('règles du mélange', () => {
  it('ne retient que les ingrédients, avec leur vraie case et leur quantité', () => {
    const t = equipe({ bag: ['potionOr', null, pileDe('herbeDoree', 3), PIECE, 'fleurLune'] });
    expect(ingredientsDuSac(t)).toEqual([{ pos: 2, cle: 'herbeDoree', n: 3 }, { pos: 4, cle: 'fleurLune', n: 1 }]);
  });
  it('trouve une case distincte par clé et nomme ce qui manque', () => {
    const t = equipe({ bag: [null, 'fleurLune', 'herbeDoree', 'fleurLune'] });
    expect(placesPour(t, ['fleurLune', 'fleurLune', 'herbeDoree']).places.map((p) => p.pos)).toEqual([1, 3, 2]);
    expect(placesPour(t, TRIO).manque).toEqual(['champignonBleu']);
  });

  // La prévision sert en ligne, où l'hôte ne répond pas : elle doit dire la même chose que lui.
  const cas = {
    'recette nouvelle': [{ bag: TRIO }, TRIO],
    'recette connue': [{ bag: TRIO, knownRecipes: ['or'] }, TRIO],
    'aucune recette': [{ bag: ['herbeDoree', 'aileFee', 'fleurLune'] }, ['herbeDoree', 'aileFee', 'fleurLune']],
    'deux piles du même ingrédient': [{ bag: [pileDe('herbeDoree', STACK_MAX), 'herbeDoree', 'fleurLune'] }, ['herbeDoree', 'herbeDoree', 'fleurLune']],
    'ingrédient absent du sac': [{ bag: ['herbeDoree', 'fleurLune'] }, TRIO],
    'sac plein': [{ bag: sacPlein() }, TRIO],
    'sac plein, mais la même potion s’empile': [{ bag: sacPlein(['potionOr']) }, TRIO],
    'sac plein, pile de potions pleine aussi': [{ bag: sacPlein([pileDe('potionOr', STACK_MAX)]) }, TRIO],
    'sac plein, un ingrédient libère sa case': [{ bag: ['herbeDoree', ...sacPlein().slice(1)] }, TRIO],
  };
  for (const [nom, [t, cles]] of Object.entries(cas)) {
    it(`prévoit ce que fait le store : ${nom}`, () => {
      poser({ teams: [equipe(t)] });
      const avant = S().teams[0]; const prevue = prevoirDistillation(avant, cles);
      const reel = S().craftPotionFor(0, cles);
      expect(prevue.ok).toBe(reel.ok);
      expect(issueReelle(prevue, reel)).toEqual(prevue);
      const unites = (e) => ingredientsDuSac(e).reduce((s, x) => s + x.n, 0);
      expect(unites(avant) - unites(S().teams[0])).toBe(prevue.consomme ? 3 : 0);
    });
  }
  it('le refus du store l’emporte sur la prévision (métier)', () => {
    const prevue = prevoirDistillation(equipe({ bag: TRIO }), TRIO);
    expect(issueReelle(prevue, { ok: false, reason: 'métier' })).toMatchObject({ ok: false, raison: 'metier', neuve: false, consomme: false });
  });
});

describe('grimoire et effets cachés', () => {
  it('range les recettes dans l’ordre des découvertes et ignore les recettes retirées', () => {
    expect(recettesConnues(equipe({ knownRecipes: ['temps', 'disparue', 'or'] })).map((r) => r.id)).toEqual(['temps', 'or']);
    expect(recettesConnues(equipe())).toEqual([]);
  });
  it('filtre par ingrédients, tous ou au moins un', () => {
    const ids = (f, m) => filtrerRecettes([OR, TEMPS], f, m).map((r) => r.id);
    expect(ids([])).toEqual(['or', 'temps']);
    expect(ids(['fleurLune', 'aileFee'], 'and')).toEqual(['temps']);
    expect(ids(['herbeDoree', 'aileFee'], 'or')).toEqual(['or', 'temps']);
  });
  it('cache l’effet d’un ingrédient jusqu’à ce que l’équipe l’ait goûté', () => {
    const cachee = essence(equipe(), 'herbeDoree'); const connue = essence(equipe({ knownIngredients: ['herbeDoree'] }), 'herbeDoree');
    expect(cachee.connue).toBe(false); expect(cachee.lignes[0]).toMatch(/inconnu/);
    expect(connue.connue).toBe(true); expect(connue.lignes.join()).not.toMatch(/inconnu/);
  });
  it('décrit toujours une potion', () => { expect(effetPotion('potionOr').length).toBeGreaterThan(0); expect(effetPotion('rien')).toEqual([]); });
});

describe('fenêtre classique', () => {
  const rendre = (props) => renderToStaticMarkup(createElement(AlchemyModal, props));
  it('reste invisible tant que l’atelier est fermé ou sans équipe', () => {
    poser({ teams: [equipe()], showAlchemy: false }); expect(rendre()).toBe('');
    poser({ teams: [], showAlchemy: true }); expect(rendre()).toBe('');
  });
  it('hors ligne : équipe active, distillation directe', () => {
    poser({ teams: [equipe(), equipe({ bag: TRIO })], currentTeam: 1, showAlchemy: true });
    expect(rendre()).not.toBe(''); expect(vue.props.team).toBe(S().teams[1]);
    vue.props.onCraft(TRIO);
    expect(S().teams[1].knownRecipes).toEqual(['or']); expect(S().teams[1].bag.map(cellKey)).toContain('potionOr');
  });
  it('en ligne : MON équipe, geste envoyé par le dock, rien d’appliqué ici', () => {
    poser({ teams: [equipe(), equipe({ bag: TRIO })], currentTeam: 0, showAlchemy: false });
    const dispatch = vi.fn(); const dock = { open: true, onClose: () => {}, teamIdx: 1, dispatch };
    rendre({ dock }); vue.props.onCraft(TRIO);
    expect(vue.props.team).toBe(S().teams[1]); expect(dispatch).toHaveBeenCalledWith('craft', { keys: TRIO });
    expect(S().teams[1].knownRecipes).toBeUndefined();
    expect(rendre({ dock: { ...dock, open: false } })).toBe('');
  });
});

describe('marmite du laboratoire 3D', () => {
  // Un seul rendu : les gestes enchaînés doivent marcher sans attendre le suivant.
  const monter = (dock) => { let m; renderToStaticMarkup(createElement(() => { m = useMarmite(useAlchimie({ dock })); return null; })); return m; };
  it('refuse les doublons, les cases vides et le quatrième ingrédient', () => {
    poser({ teams: [equipe({ bag: [...TRIO, null, 'aileFee'] })], showAlchemy: true });
    const m = monter();
    expect(m.phase).toBe('choix'); expect(m.distiller()).toBeNull();
    expect(m.ajouter(0)).toBeNull(); expect(m.ajouter(0)).toBe('deja'); expect(m.ajouter(3)).toBe('absent');
    expect(m.ajouter(1)).toBeNull(); expect(m.ajouter(2)).toBeNull(); expect(m.ajouter(4)).toBe('plein');
    m.retirer(1); expect(m.ajouter(4)).toBeNull();
  });
  it('distille une seule fois, puis se range', () => {
    poser({ teams: [equipe({ bag: TRIO.map((k) => pileDe(k)) })], showAlchemy: true });
    const m = monter(); [0, 1, 2].forEach(m.ajouter);
    expect(m.distiller()).toMatchObject({ ok: true, neuve: true, potion: 'potionOr' });
    expect(m.distiller()).toBeNull(); expect(m.refus(0)).toBe('occupe');
    expect(S().teams[0].bag.slice(0, 3).map(cellN)).toEqual([1, 1, 1]);
    m.reveler(); m.ranger(); expect(m.refus(0)).toBeNull();
  });
  it('prépare une recette connue ou dit ce qui manque', () => {
    poser({ teams: [equipe({ bag: [null, ...TRIO], knownRecipes: ['or', 'temps'] })], showAlchemy: true });
    const m = monter();
    expect(m.recettes.map((r) => r.id)).toEqual(['or', 'temps']);
    expect(m.preparer(TEMPS)).toEqual(['aileFee', 'racinePierre']); expect(m.refus(1)).toBeNull();
    expect(m.preparer(OR)).toEqual([]); expect(m.refus(1)).toBe('deja');
  });
  it('en ligne : prévoit l’issue et n’envoie que des clés', () => {
    poser({ teams: [equipe({ bag: ['potionOr', null, ...TRIO] })] });
    const dispatch = vi.fn(); const m = monter({ open: true, onClose: () => {}, teamIdx: 0, dispatch });
    [2, 3, 4].forEach(m.ajouter);
    expect(m.distiller()).toMatchObject({ ok: true, neuve: true, potion: 'potionOr' });
    expect(dispatch).toHaveBeenCalledTimes(1); expect(dispatch).toHaveBeenCalledWith('craft', { keys: TRIO });
  });
});
