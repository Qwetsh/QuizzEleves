// Table des sorts : règles et branchement partagés par le téléphone, la fenêtre classique et la tour 3D.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { RUNES_MAX, attenteSort, demandeSort, lireSuite, magieDuMoment } from '../logic/tableSorts.js';
import { partie, useTableSorts } from '../components/Modals/useTableSorts.js';
import { MAGIC } from '../logic/balanceConfig.js';
import { SPELLS } from '../data/spells.js';
import { RUNES, RUNE_KEYS } from '../data/runes.js';
import { recognizeRune } from '../logic/gestures.js';
import { useGameStore } from '../store/gameStore.js';

const T0 = 1_000_000;
const magic = (stored = 100, o = {}) => ({ stored, lastTs: T0, regenPerMin: 6, max: 100, lastCastAt: 0, ...o });
const sort = (k) => SPELLS.find((s) => s.key === k);
const lire = (o) => lireSuite({ magic: magic(), now: T0, ...o });

describe('magie du moment', () => {
  it('monte avec le temps, sans dépasser le maximum ni descendre sous zéro', () => {
    expect(magieDuMoment(magic(10), T0 + 60000)).toBeCloseTo(16);
    expect(magieDuMoment(magic(98), T0 + 600000)).toBe(100);
    expect(magieDuMoment(magic(10), T0 - 5000)).toBe(10);
    expect(magieDuMoment(null)).toBe(0);
  });
  it("compte l'attente entre deux sorts", () => {
    expect(attenteSort(magic(10, { lastCastAt: T0 }), T0 + 1000)).toBe(MAGIC.castCooldownMs - 1000);
    expect(attenteSort(magic(10, { lastCastAt: T0 }), T0 + 60000)).toBe(0);
  });
});

describe('suite de runes', () => {
  it('SECRET : un sort inconnu se lit exactement comme une suite sans effet', () => {
    const secret = lire({ seq: sort('maledictionDe').runes, knownSpells: [] });
    expect(secret).toEqual(lire({ seq: ['croix', 'croix', 'croix'], knownSpells: [] }));
    expect(secret).toMatchObject({ sort: null, connu: false, cout: MAGIC.fizzleCost, blocage: null });
  });
  it('reconnaît un sort connu et réclame sa cible puis sa face', () => {
    const s = sort('maledictionDe'); const o = { seq: s.runes, knownSpells: [s.key] };
    expect(lire(o)).toMatchObject({ sort: s, connu: true, cout: s.cost, blocage: 'cible' });
    expect(lire({ ...o, target: 0 }).blocage).toBe('face');
    expect(lire({ ...o, target: 0, face: 4 }).blocage).toBeNull();
  });
  it('donne la raison la plus pressante', () => {
    const s = sort('etincelle'); const o = { seq: s.runes, knownSpells: [s.key] };
    expect(lire({ seq: [] }).blocage).toBe('runes');
    expect(lire({ seq: ['cercle'] }).blocage).toBe('runes');
    expect(lire({ ...o, magic: magic(s.cost - 1) }).blocage).toBe('magie');
    expect(lire({ ...o, magic: magic(1, { lastCastAt: T0 }) }).blocage).toBe('attente');
    expect(lire({ ...o, locked: true, magic: magic(0, { lastCastAt: T0 }) }).blocage).toBe('verrou');
  });
  it("n'envoie la cible et la face que si le sort connu les demande", () => {
    const m = sort('maledictionDe'); const e = sort('etincelle');
    expect(demandeSort({ sort: m, seq: m.runes, target: 0, face: 2 })).toEqual({ runes: m.runes, target: 0, face: 2 });
    expect(demandeSort({ sort: e, seq: e.runes, target: 1, face: 2 })).toEqual({ runes: e.runes });
    expect(demandeSort({ sort: null, seq: ['croix', 'croix'], target: 1, face: 2 })).toEqual({ runes: ['croix', 'croix'] });
  });
  it('quatre logements suffisent à tous les sorts du jeu', () => { for (const s of SPELLS) expect(s.runes.length).toBeLessThanOrEqual(RUNES_MAX); });
  it('le modèle montré à suivre est bien reconnu, pour chaque rune', () => {
    for (const k of RUNE_KEYS) {
      const P = RUNES[k].variants[0]; const L = [];
      for (let i = 1; i < P.length; i++) for (let j = 0; j < 6; j++) L.push({ x: P[i - 1].x + ((P[i].x - P[i - 1].x) * j) / 6, y: P[i - 1].y + ((P[i].y - P[i - 1].y) * j) / 6 });
      expect(recognizeRune([...L, P.at(-1)])?.key).toBe(k);
    }
  });
});

describe('branchement sur le jeu', () => {
  let origine; const S = () => useGameStore.getState();
  const equipe = (o = {}) => ({ name: 'T', emoji: '🦁', color: '#111', pos: 'n1', money: 50, powers: {}, equipment: { head: null, body: null, feet: null }, bag: [], magic: { stored: 80, lastTs: Date.now() }, knownRunes: [], knownSpells: ['etincelle'], ...o });
  // Le rendu côté serveur lit l'état INITIAL du store : on l'aligne sur l'état de l'essai.
  const poser = (etat) => { useGameStore.setState({ phase: 'game', finished: false, currentTeam: 0, log: [], extensions: { magic: true }, ...etat }); Object.assign(useGameStore.getInitialState(), S()); };
  const lireCrochet = (dock) => { let r; renderToStaticMarkup(createElement(() => { r = useTableSorts(dock); return null; })); return r; };
  beforeEach(() => { origine = { ...useGameStore.getInitialState() }; }); afterEach(() => { useGameStore.setState(origine); Object.assign(useGameStore.getInitialState(), origine); });

  it('sans dock : équipe active, le sort part vraiment', () => {
    poser({ teams: [equipe(), equipe()], showSpellTable: true }); const h = lireCrochet();
    expect(h).toMatchObject({ show: true, teamIdx: 0, locked: false }); expect(h.magic.max).toBeGreaterThan(0);
    const r = h.incanter({ runes: sort('etincelle').runes }); expect(partie(r)).toBe(true); expect(S().teams[0].money).toBe(60); expect(S().spellCeremony.outcome).toBe('cast');
  });
  it("sans dock : un refus du jeu laisse la table ouverte, un raté la ferme", () => {
    poser({ teams: [equipe({ magic: { stored: 1, lastTs: Date.now() } }), equipe()], showSpellTable: true });
    expect(partie(lireCrochet().incanter({ runes: sort('etincelle').runes }))).toBe(false);
    expect(partie({ ok: false, reason: 'fizzle' })).toBe(true); expect(partie(undefined)).toBe(false);
  });
  it("en ligne : MON équipe, commande envoyée à l'hôte, rien de changé ici, verrou pendant une résolution", () => {
    poser({ teams: [equipe(), equipe({ name: 'Moi' })], showQuestion: { q: 1 } }); const dispatch = vi.fn(); const onClose = vi.fn();
    const h = lireCrochet({ open: true, onClose, teamIdx: 1, dispatch }); expect(h).toMatchObject({ show: true, teamIdx: 1, locked: true, close: onClose }); expect(h.team.name).toBe('Moi');
    expect(partie(h.incanter({ runes: ['cercle', 'eclair'] }))).toBe(true); expect(dispatch).toHaveBeenCalledWith('castSpell', { runes: ['cercle', 'eclair'] }); expect(S().teams[1].money).toBe(50);
  });
});
