// Ce que la forge en 3D lit sur une face du jeu : dessin à graver, nom, rareté, effets, clés des tuiles.
import { describe, expect, it } from 'vitest';
import { carte, clesReserve } from '../monde3d/menus/forge/lecture';
import dico from '../i18n/dicts/m3dForge';
import { FORGE } from '../logic/balanceConfig';

describe('lecture d’une face pour la forge en 3D', () => {
  it('une face d’origine est en ivoire, sans nom ni effet', () => {
    const c = carte({ base: 3, value: 3, effects: [] }, 3, { posee: true });
    expect(c.origine).toBe(true); expect(c.nom).toBe(null); expect(c.effets).toEqual([]);
    expect(c.dessin).toEqual({ ton: 'origine', pas: 3, signes: [] });
  });

  it('retrouve nom et rareté d’une face achetée, qui les a perdus', () => {
    const f = FORGE.catalog.find((q) => q.rarity === 'legendaire' && q.effect);
    const achetee = { value: f.value, effects: [f.effect], slot: f.slot };
    expect(carte(achetee, f.slot).nom).toBe(f.name); expect(carte(achetee, f.slot, { en: true }).nom).toBe(f.name_en);
    expect(carte(achetee, f.slot).dessin.ton).toBe('legendaire');
  });

  it('une face hors catalogue porte le nom de ses effets, trois au plus', () => {
    const e = ['prime', 'repit', 'butin'].map((type) => ({ type, tier: 0 }));
    const c = carte({ value: 12, effects: e, slot: 5 }, 5);
    expect(c.nom).toBe('Prime + Répit + Butin'); expect(c.rarete).toBe('commun'); expect(c.dessin.pas).toBe(12);
    expect(c.dessin.signes.map((s) => s.nom)).toEqual(['prime', 'repit', 'butin']);
    expect(c.effets.map((x) => x.quand)).toEqual(['roll', 'preQuestion', 'correct']);
  });

  it('deux faces identiques en réserve ont chacune leur tuile', () => {
    const c = [1, 1, 2].map((slot) => carte({ value: 6, effects: [], slot }, slot));
    const cles = clesReserve(c); expect(new Set(cles).size).toBe(3);
    expect(clesReserve(c.slice(0, 2))).toEqual(cles.slice(0, 2)); // retirer la dernière ne change pas les autres
  });

  it('chaque moment d’effet a son texte, dans les deux langues', () => {
    for (const q of ['roll', 'preQuestion', 'correct']) expect(dico[`m3d.forge.quand.${q}`]).toMatchObject({ fr: expect.any(String), en: expect.any(String) });
    for (const [k, v] of Object.entries(dico)) { expect(v.fr, k).toBeTruthy(); expect(v.en, k).toBeTruthy(); }
  });
});
