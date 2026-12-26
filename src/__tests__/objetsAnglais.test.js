import { describe, it, expect } from 'vitest';
import { nomObjetEn, texteObjetEn } from '../i18n/objetsAnglais';
import { locName, locDesc } from '../i18n/content';

describe('objets en anglais', () => {
  it('traduit les noms composés des potions', () => {
    expect(nomObjetEn('Tonique de la Ruée des cimes de givre')).toBe('Frost Tonic of the Rush of the Peaks');
    expect(nomObjetEn("Élixir de l'Avare d'azur")).toBe('Azure Elixir of the Miser');
    expect(texteObjetEn('Potion rare. vol 5 or à un adversaire, aucun recul (3T), +5+7·série or.')).toBe('Rare potion: steal 5 gold from an opponent, no setback (3T), +5+7×streak gold.');
  });
  it('un texte inconnu ou réécrit reste en français', () => {
    expect(nomObjetEn('Potion inventée')).toBeUndefined();
    expect(texteObjetEn('Potion rare. effet tout neuf.')).toBeUndefined();
    expect(locName({ slot: 'head', name: 'Objet du prof' }, 'en')).toBe('Objet du prof');
  });
  it('la base reste prioritaire, et rien ne change en français ni hors des objets', () => {
    expect(locName({ slot: 'head', name: 'Casque de patience', name_en: 'Mine' }, 'en')).toBe('Mine');
    expect(locName({ slot: 'head', name: 'Casque de patience' }, 'en')).toBe('Helmet of Patience');
    expect(locName({ slot: 'head', name: 'Casque de patience' }, 'fr')).toBe('Casque de patience');
    expect(locName({ name: 'Casque de patience' }, 'en')).toBe('Casque de patience');
    expect(locDesc({ slot: 'head', desc: 'Un vrai boost !' }, 'en')).toBe('A real boost!');
  });
});
