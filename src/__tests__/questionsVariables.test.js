// Questions à valeurs variables : le modèle remplace la question au tirage, sans
// toucher à la matière, au thème ni au niveau, et sans jamais fausser la réponse.
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { generateurs } from '../data/questions/modeles.js';
import { modeleDeLigne, varier, questionsNouvelles } from '../logic/questionsVariables.js';
import { pickQuestion } from '../logic/questionPicker.js';
import { getQuestions, getSubjectPool, setQuestionData, getQuestionStore } from '../data/questions/index.js';
import { setLang } from '../i18n/lang.js';
import { ANGLAIS } from '../data/questions/modelesAnglais.js';

const G = Object.fromEntries(generateurs.map((g) => [g.id, g]));
const figee = (over = {}) => ({
  q: 'Combien font 7 × 8 ?', a: ['54', '56', '63', '48'], c: 1, e: 'x', t: '6e — Tables', level: '6e',
  q_en: '7 × 8?', a_en: ['54', '56', '63', '48'], e_en: 'x', img: null, a_img: null, gen: 'tables-multiplication', ...over,
});

afterEach(() => setLang('fr'));

describe('modeleDeLigne', () => {
  it('donne le modèle de la question couverte, dans sa matière', () => {
    expect(modeleDeLigne({ id: 1832, subject: 'maths', level: '6e' })).toBe('tables-multiplication');
    expect(modeleDeLigne({ id: 1832, subject: 'cinema' })).toBeNull();
    expect(modeleDeLigne({ id: -1, subject: 'maths' })).toBeNull();
    expect(modeleDeLigne({ subject: 'maths' })).toBeNull();
  });

  it('garde la question d\'origine quand le modèle est au-dessus de son niveau', () => {
    const g = generateurs.find((x) => x.niveau === '3e' && x.questions.length);
    const row = { id: g.questions[0], subject: g.sujets[0] };
    expect(modeleDeLigne({ ...row, level: '3e' })).toBe(g.id);
    expect(modeleDeLigne({ ...row, level: '6e' })).toBeNull();
  });

  it('une question n\'est couverte que par un seul modèle', () => {
    const ids = generateurs.flatMap((g) => g.questions);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('varier', () => {
  it('laisse intacte une question sans modèle, ou au modèle inconnu', () => {
    const q = figee({ gen: undefined });
    expect(varier(q)).toBe(q);
    const r = figee({ gen: 'disparu' });
    expect(varier(r)).toBe(r);
  });

  it('retire énoncé et réponses, garde thème et niveau, sans modifier l\'original', () => {
    const q = figee(); const avant = JSON.stringify(q);
    const v = varier(q);
    expect(v.a[v.c]).toBe(String(eval(v.q.match(/\d+ × \d+/)[0].replace('×', '*'))));
    expect([v.t, v.level]).toEqual(['6e — Tables', '6e']);
    expect(JSON.stringify(q)).toBe(avant);
  });

  it('la version anglaise a les mêmes nombres, même après le mélange', () => {
    for (let i = 0; i < 50; i++) {
      const { question: q } = pickQuestion([figee()], new Set());
      expect(q.q_en.match(/\d+/g)).toEqual(q.q.match(/\d+/g));
      expect(q.a_en).toEqual(q.a);
      expect(q.e_en).toBeTruthy();
    }
  });

  it('jeu en anglais : varie si le modèle est traduit, sinon garde la question traduite', () => {
    setLang('en');
    const traduit = figee();
    expect(varier(traduit)).not.toBe(traduit);
    const sans = figee({ gen: 'conjugaison-3e-groupe' });
    expect(varier(sans)).toBe(sans);
  });

  it('les versions anglaises correspondent toutes à un modèle et restent calées', () => {
    expect(Object.keys(ANGLAIS).filter((id) => !G[id])).toEqual([]);
    for (const id of Object.keys(ANGLAIS)) {
      for (let i = 0; i < 25; i++) expect(varier(figee({ gen: id })).a_en, id).toHaveLength(4);
    }
  });

  it('un modèle en panne rend la question d\'origine', () => {
    const vrai = G['tables-multiplication'].generer;
    G['tables-multiplication'].generer = () => { throw new Error('panne'); };
    const q = figee();
    try { expect(varier(q)).toBe(q); } finally { G['tables-multiplication'].generer = vrai; }
  });

  it('ne repose pas la même variante tant qu\'il en reste', () => {
    const vus = Array.from({ length: 30 }, () => varier(figee()).q);
    expect(new Set(vus).size).toBeGreaterThanOrEqual(29);
  });

  it('tous les modèles donnent 4 réponses différentes, la bonne suit le mélange', () => {
    for (const g of generateurs) {
      const origine = vi.spyOn(g, 'generer');
      for (let i = 0; i < 25; i++) {
        const { question: q } = pickQuestion([figee({ gen: g.id })], new Set());
        const bonne = origine.mock.results.at(-1).value.a[0];
        expect(new Set(q.a).size, g.id).toBe(4);
        expect(q.a[q.c], g.id).toBe(bonne);
        expect(q.e.length, g.id).toBeGreaterThan(0);
      }
      origine.mockRestore();
    }
  }, 20000);
});

describe('modèles de langue non relus', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
  const charger = async (dev, langues) => {
    vi.resetModules();
    vi.stubEnv('DEV', dev);
    vi.stubEnv('VITE_MODELES_LANGUES', langues);
    return import('../logic/questionsVariables.js');
  };
  const q = () => figee({ gen: 'preterit-irregulier' });

  it('en ligne : la question d\'origine est posée, le reste varie', async () => {
    const m = await charger(false, '');
    const o = q();
    expect(m.varier(o)).toBe(o);
    const calcul = figee();
    expect(m.varier(calcul)).not.toBe(calcul);
  });

  it('hors ligne : ils sont actifs', async () => {
    const m = await charger(false, '1');
    const o = q();
    expect(m.varier(o)).not.toBe(o);
  });
});

describe('familles nouvelles', () => {
  const sauve = getQuestionStore();
  const { cycle4, brevet } = sauve;
  const fixe = (t, level = null) => [{ q: `Q ${t}`, a: ['A', 'B', 'C', 'D'], c: 0, e: '', t, level }];
  beforeEach(() => setQuestionData({ cycle4: { maths: fixe('6e — x', '6e'), svt: fixe('5e — x', '5e'), physique: fixe('Physique') }, brevet: { x: [] } }));
  afterEach(() => setQuestionData({ cycle4, brevet }));

  it('s\'ajoutent au bon niveau, jamais dans un thème vide', () => {
    const niv = (l, k) => getQuestions(l)[k].filter((x) => x.extra);
    expect(niv('3e', 'maths')).toEqual([]); // aucune question de 3e chargée : reste vide
    expect(niv('5e', 'svt').every((x) => x.level === '5e')).toBe(true);
    expect(niv('5e', 'svt').length).toBeGreaterThan(0);
    expect(getQuestions('all').chimie || []).toEqual([]);
    expect(getSubjectPool('inconnu')).toEqual([]);
  });

  it('pas de modèle de lycée dans une matière scolaire', () => {
    expect(questionsNouvelles('svt', true).some((x) => x.gen === 'boyle-mariotte')).toBe(false);
    expect(questionsNouvelles('physique', false).some((x) => x.gen === 'boyle-mariotte')).toBe(true);
  });

  it('jeu en anglais : écartées du tirage', () => {
    setLang('en');
    const pool = getSubjectPool('physique');
    expect(pool.length).toBeGreaterThan(1);
    let asked = new Set();
    for (let i = 0; i < 20; i++) { const r = pickQuestion(pool, asked); asked = r.newAsked; expect(r.question.extra).toBeUndefined(); }
  });
});
