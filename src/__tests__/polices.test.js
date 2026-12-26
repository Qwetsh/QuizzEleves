import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { FEUILLES, chargerPolicesDecoratives } from '../logic/polices.js';

const feuilles = (d) => readdirSync(d, { recursive: true }).filter((f) => f.endsWith('.css')).map((f) => `${d}/${f}`);

describe('polices décoratives', () => {
  it('aucune feuille de style n’importe un fichier distant (page blanche si le réseau le refuse)', () => {
    const fautives = feuilles('src').filter((f) => /@import\s+(url\()?\s*['"]?https?:/.test(readFileSync(f, 'utf8')));
    expect(fautives).toEqual([]);
  });
  it('ajoute un lien par feuille en ligne, aucun hors ligne', () => {
    const liens = [];
    const doc = { createElement: () => ({}), head: { append: (l) => liens.push(l) } };
    expect(chargerPolicesDecoratives(doc, true)).toBe(0);
    expect(chargerPolicesDecoratives(doc, false)).toBe(FEUILLES.length);
    expect(liens.every((l) => l.rel === 'stylesheet' && l.media === 'print')).toBe(true);
    liens[0].onload();
    expect(liens[0].media).toBe('all');
  });
});
