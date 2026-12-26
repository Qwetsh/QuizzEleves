// Aucun élève ne doit lire un nom de code : tous les effets du catalogue embarqué ont un texte, en français et en anglais.
import { describe, it, expect } from 'vitest';
import * as alchimie from '../data/alchemyGen.js';
import { ITEMS } from '../data/items.js';
import { describeAction, describeItemEffects } from '../logic/effectText.js';

const objets = { ...ITEMS };
for (const table of Object.values(alchimie)) if (table && typeof table === 'object') Object.assign(objets, table);

describe('textes des effets', () => {
  it.each(['fr', 'en'])('aucun nom de code ni trou (%s)', (langue) => {
    const mauvais = Object.values(objets).flatMap((o) => describeItemEffects(o, langue))
      .filter((t) => /\b[a-z]+[A-Z]\w*|undefined|NaN|\[object|\bde une? /.test(t));
    expect(mauvais).toEqual([]);
  });

  it('malédictions de temps et de questions', () => {
    expect(describeAction({ action: 'curseTimer', target: 'allOthers', divisor: 2 }, 'fr')).toBe('laisse deux fois moins de temps à toutes les autres équipes pour la prochaine question');
    expect(describeAction({ action: 'curseTimer', target: 'self', divisor: 3 }, 'en')).toBe('you get 3 times less time on your next question');
    expect(describeAction({ action: 'curseExtraQuestion', target: 'target', n: 1 }, 'fr')).toBe('donne 1 question de plus à une cible au prochain tour');
    expect(describeAction({ action: 'curseExtraQuestion', target: 'self', n: 2 }, 'en')).toBe('answer 2 extra questions next turn');
  });
});
