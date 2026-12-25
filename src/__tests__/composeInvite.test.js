import { describe, it, expect } from 'vitest';
import { fentesDe, nomTheme } from '../logic/composeInvite';
import { THEMES } from '../data/themes';

describe('choix des thèmes vu par l’invité', () => {
  it('garde chaque cassette dans la fente choisie par l’hôte', () => {
    const f = fentesDe([{ uid: 'a', themeId: 'x', fente: 0, label: 'X' }, { uid: 'b', themeId: 'y', fente: 3, label: 'Y' }]);
    expect(f.map((v) => v?.uid ?? null)).toEqual(['a', null, null, 'b', null, null]);
  });
  it('supporte une liste vide, absente ou incomplète', () => {
    expect(fentesDe(undefined)).toEqual(Array(6).fill(null));
    expect(fentesDe([{ label: 'ancien format', color: '#fff' }, { themeId: 'z', fente: 9, label: 'Z' }]).filter(Boolean)).toEqual([]);
  });
  it('traduit un nom de thème, mais pas un titre retouché', () => {
    const t = Object.values(THEMES).find((x) => x.nameEn && x.nameEn !== x.name);
    if (!t) return;
    expect(nomTheme(t.key, t.name, true)).toBe(t.nameEn);
    expect(nomTheme(t.key, t.name, false)).toBe(t.name);
    expect(nomTheme(t.key, `${t.name} sauf un`, true)).toBe(`${t.name} sauf un`);
  });
});
