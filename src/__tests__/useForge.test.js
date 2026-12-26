// Logique partagée de l'atelier de forge (fenêtre classique et Monde 3D).
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { useGameStore } from '../store/gameStore.js';
import { getDieFaces, defaultDieFaces, faceSig } from '../logic/forge.js';
import { FACE_STOCK_MAX } from '../logic/forgeEffects.js';
import { FORGE } from '../logic/balanceConfig.js';
import { useForge, refusAchat, identiteFace, ficheFace, numeroCible } from '../components/Modals/useForge.js';

const S = () => useGameStore.getState();
const PRIME = { value: 1, effects: [{ type: 'prime', tier: 2 }], slot: 6 };
const VITRINE = { key: 's1-sprint', rarity: 'commun', price: 60, slot: 1, value: 6, effects: [] };
const equipe = (over = {}) => ({ name: 'T', emoji: '🦁', money: 100, powers: {}, bag: [], faceStock: [], ...over });

// Lit le hook par un rendu « serveur » (voir useMetier.test.js).
function lire(dock) {
  let vu; const Lecteur = () => { vu = useForge(dock); return null; };
  Object.assign(useGameStore.getInitialState(), S());
  renderToStaticMarkup(createElement(Lecteur));
  return vu;
}

beforeEach(() => useGameStore.setState({
  phase: 'game', devSandbox: true, finished: false, currentTeam: 0, englishMode: false, extensions: { forge: true }, log: [],
  showForge: true, forgeCeremony: null, shopFaceStock: [VITRINE],
  teams: [equipe({ faceStock: [PRIME] }), equipe({ name: 'U', money: 5 })],
}));

describe('useForge au tableau', () => {
  it('suit l’équipe active et l’ouverture du store', () => {
    const f = lire();
    expect(f).toMatchObject({ ouvert: true, or: 100, reserveMax: FACE_STOCK_MAX });
    expect(f.faces).toHaveLength(6);
    f.fermer();
    expect(lire().ouvert).toBe(false);
    useGameStore.setState({ showForge: true, currentTeam: 1 });
    expect(lire().or).toBe(5);
    useGameStore.setState({ teams: [] });
    expect(lire().ouvert).toBe(false);
  });

  it('achète : or débité, face en réserve', () => {
    lire().acheter(0);
    expect(S().teams[0].money).toBe(40);
    expect(S().teams[0].faceStock).toHaveLength(2);
  });

  it('forge sur le numéro de la face, sans la cérémonie plein écran', () => {
    const r = lire().forger(0);
    expect(r).toMatchObject({ slot: 5, oldFace: null, newFace: PRIME });
    expect(getDieFaces(S().teams[0])[5]).toMatchObject({ base: 6, value: 1 });
    expect(S().teams[0].faceStock).toHaveLength(0);
    expect(S().forgeCeremony).toBe(null);
  });

  it('rend l’ancienne face forgée, qui est perdue', () => {
    const dieFaces = defaultDieFaces(); dieFaces[5] = { base: 6, value: 0, effects: [] };
    useGameStore.setState({ teams: [equipe({ dieFaces, faceStock: [PRIME] })] });
    expect(lire().forger(0, { son: false }).oldFace).toMatchObject({ base: 6, value: 0 });
  });

  it('une face disparue de la réserve : rien ne se passe', () => {
    expect(lire().forger(3)).toBe(null);
    expect(S().teams[0].faceStock).toHaveLength(1);
  });
});

describe('useForge en ligne (dock)', () => {
  const dock = () => ({ open: true, teamIdx: 1, onClose: vi.fn(), dispatch: vi.fn() });

  it('montre MON équipe et envoie des intents sans toucher au store', () => {
    useGameStore.setState({ showForge: false, teams: [equipe(), equipe({ money: 70, faceStock: [PRIME] })] });
    const avant = S().teams; const d = dock(); const f = lire(d);
    expect(f).toMatchObject({ ouvert: true, or: 70 });
    f.acheter(0); f.forger(0); f.fermer();
    expect(d.dispatch.mock.calls).toEqual([['buyFace', { faceIndex: 0 }], ['forgeFace', { slotIndex: 5, stockIndex: 0 }]]);
    expect(d.onClose).toHaveBeenCalledOnce();
    expect(S().teams).toBe(avant);
  });

  it('dock fermé : fermé, même si le store ouvre la forge', () => {
    expect(lire({ ...dock(), open: false }).ouvert).toBe(false);
  });
});

describe('lecture d’une face', () => {
  it('refusAchat suit les refus muets de buyFace', () => {
    const plein = Array.from({ length: FACE_STOCK_MAX }, () => PRIME);
    for (const [over, attendu] of [[{}, null], [{ money: 60 }, null], [{ money: 59 }, 'or'], [{ faceStock: plein }, 'reserve']]) {
      const t = equipe(over); useGameStore.setState({ teams: [t], shopFaceStock: [VITRINE] });
      expect(refusAchat(t, VITRINE)).toBe(attendu);
      S().buyFace(0);
      expect(S().teams[0] === t).toBe(attendu !== null);
    }
  });

  it('retrouve nom et rareté après l’achat et après la pose', () => {
    expect(identiteFace(VITRINE, 1)).toEqual({ cle: 's1-sprint', nom: 'Sprint', rarete: 'commun' });
    expect(identiteFace(PRIME, 6).nom).toBe('Grande prime');
    expect(identiteFace({ base: 6, ...PRIME, slot: undefined }, 6, true)).toMatchObject({ nom: 'Great bounty', rarete: 'legendaire' });
    expect(identiteFace(defaultDieFaces()[0], 1)).toBe(null);
  });

  it('le catalogue ne contient pas deux faces confondables', () => {
    const cles = FORGE.catalog.map((f) => `${f.slot}|${faceSig(f)}`);
    expect(new Set(cles).size).toBe(cles.length);
  });

  it('écrit la fiche en français et en anglais, jusqu’à trois effets', () => {
    const f = { value: 0, effects: [{ type: 'recharge', tier: 2 }, { type: 'prime', tier: 0 }, { type: 'egide', tier: 2 }] };
    expect(ficheFace(f)).toMatchObject({ pas: 0, titre: '🔋 Recharge · 💰 Prime · 🛡️ Égide', deplacement: 'Ne fait pas avancer (case sûre)' });
    expect(ficheFace(f).effets[0].what).toBe('Un de tes pouvoirs est rechargé à fond.');
    expect(ficheFace({ value: 1, effects: [] })).toMatchObject({ titre: 'Face de course (aucun effet)', deplacement: 'Avance de 1 case' });
    expect(ficheFace({ value: 3 }, true).deplacement).toBe('Moves 3 spaces');
  });

  it('numeroCible : le numéro de la face, 1 pour une vieille face', () => {
    expect([numeroCible(PRIME), numeroCible({ value: 2 })]).toEqual([6, 1]);
  });
});
