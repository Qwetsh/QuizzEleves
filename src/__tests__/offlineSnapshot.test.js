import { afterEach, describe, expect, it, vi } from 'vitest';

// Instantané minimal au format écrit par scripts/snapshot-offline.mjs.
const { snapshot } = vi.hoisted(() => ({
  snapshot: {
    questions: {
      cycle4: {
        drapeaux_test: [{
          q: 'Quel est le drapeau du Japon ?', a: ['', ''], a_img: ['./offline-media/questions/a.svg', './offline-media/questions/b.svg'],
          c: 1, e: '', t: '', level: null, img: null, audio: null, render: null,
        }],
      },
      brevet: {},
    },
    categories: [{ key: 'drapeaux_test', module: 'culture', name: 'Drapeaux', role: 'subject', enabled: true, ord: 0 }],
    modules: [{ key: 'culture', name: 'Culture', kind: 'themed', enabled: true, ord: 0 }],
    themes: [
      { key: 'racine', path: 'racine', parent_key: null, kind: 'domaine', name: 'Racine', enabled: true, ord: 0 },
      { key: 'drapeaux', path: 'racine.drapeaux', parent_key: 'racine', subject_key: 'drapeaux_test', kind: 'theme', name: 'Drapeaux', enabled: true, ord: 1 },
    ],
  },
}));
vi.mock('../data/offlineSnapshot.json', () => ({ default: snapshot }));

import { applyOfflineSnapshot } from '../logic/offlineSnapshot.js';
import { getQuestions } from '../data/questions/index.js';
import { resetSubjectsData } from '../data/subjects.js';
import { resetThemesData, THEMES, THEME_ROOTS } from '../data/themes.js';

afterEach(() => { resetSubjectsData(); resetThemesData(); });

describe('instantané hors ligne', () => {
  it("remplit l'arbre des thèmes (sinon le bac à cassettes est vide)", () => {
    applyOfflineSnapshot();
    expect(THEME_ROOTS).toEqual(['racine']);
    expect(THEMES.drapeaux.subjectKey).toBe('drapeaux_test');
  });

  it('rend jouables les matières qui ne sont que dans la base, avec leurs réponses en image', () => {
    applyOfflineSnapshot();
    const [q] = getQuestions('cycle4').drapeaux_test;
    expect(q.a).toHaveLength(2);
    expect(q.a_img[q.c]).toBe('./offline-media/questions/b.svg');
  });
});
