// Tests : sélection MULTIPLE de niveaux (5e + 4e, etc.).
import { describe, it, expect, beforeEach } from 'vitest';
import { getQuestions, setQuestionData } from '../data/questions/index.js';
import { useGameStore } from '../store/gameStore.js';

const Q = (level) => ({ q: '?', a: ['A', 'B', 'C', 'D'], c: 0, level, t: '' });
const S = () => useGameStore.getState();

// Questions de la base seulement (sans les familles à valeurs variables ajoutées).
const base = (pool) => pool.filter((q) => !q.extra).length;

describe('getQuestions : filtrage par niveau(x)', () => {
  beforeEach(() => {
    setQuestionData({
      cycle4: {
        maths: [Q('6e'), Q('5e'), Q('4e'), Q('3e')],
        francais: [Q('5e'), Q('4e')],
      },
    });
  });

  it('tableau de niveaux : combine les pools', () => {
    const r = getQuestions(['5e', '4e']);
    expect(base(r.maths)).toBe(2);    // 5e + 4e
    expect(base(r.francais)).toBe(2);
  });
  it('un seul niveau', () => {
    expect(base(getQuestions(['5e']).maths)).toBe(1);
    expect(base(getQuestions('4e').maths)).toBe(1); // chaîne tolérée
  });
  it('cycle4 / all = tout le pool (méta)', () => {
    expect(base(getQuestions('cycle4').maths)).toBe(4);
    expect(base(getQuestions(['cycle4', '6e']).maths)).toBe(4); // la méta absorbe
    expect(base(getQuestions('all').maths)).toBe(4);
  });
});

describe('store toggleLevel', () => {
  it('multi-grades + méta exclusive + garde ≥ 1', () => {
    useGameStore.setState({ level: ['cycle4'] });
    S().toggleLevel('5e');
    expect(S().level).toEqual(['5e']);        // quitte la méta
    S().toggleLevel('4e');
    expect(S().level).toEqual(['5e', '4e']);  // sélection multiple
    S().toggleLevel('5e');
    expect(S().level).toEqual(['4e']);        // retire 5e
    S().toggleLevel('4e');
    expect(S().level).toEqual(['4e']);        // impossible de tout retirer
    S().toggleLevel('cycle4');
    expect(S().level).toEqual(['cycle4']);    // la méta remplace tout
  });
});
