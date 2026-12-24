// Case « Multi-matière » : 'multi' n'est pas une vraie matière (aucune question
// ne porte cette clé). askQuestion doit tirer une matière du plateau à la place,
// y compris quand la case multi est devenue une case événement (distributeEvents
// change son type mais garde subject: 'multi').
import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore } from '../store/gameStore.js';
import { EVENTS } from '../data/events.js';

const S = () => useGameStore.getState();
const q = (t) => [{ q: `Q ${t} ?`, a: ['A', 'B', 'C', 'D'], c: 0, e: '', t }];

const mkTeam = (i, over = {}) => ({
  name: `T${i}`, emoji: '🦁', color: '#111', pos: 'm1',
  correct: 0, wrong: 0, money: 0, powers: {},
  equipment: { head: null, body: null, feet: null }, bag: [], ...over,
});

const board = (type) => ({
  depart: { x: 0, y: 0, type: 'depart', next: ['m1'] },
  m1: { x: 1, y: 0, type, subject: 'multi', next: ['arrivee'] },
  arrivee: { x: 2, y: 0, type: 'arrivee', next: [] },
});

function setup(type) {
  useGameStore.setState({
    phase: 'game', devSandbox: true, finished: false, currentTeam: 0,
    teams: [mkTeam(0), mkTeam(1, { pos: 'depart' })],
    board: board(type), boardSubjects: ['chimie'], categoryPools: {},
    questions: { chimie: q('chimie') }, askedQuestions: {}, log: [],
    showQuestion: null, showEvent: null, showFight: null, showDuelChoice: null,
    pendingEventQuestion: null, forcedSubject: null, eventApplied: false, enabledItems: [],
  });
}

describe('case Multi-matière', () => {
  beforeEach(() => setup('subject'));

  it('case multi simple : question tirée des matières du plateau', () => {
    S().resolveLandingCase();
    expect(S().showQuestion?.subject).toBe('chimie');
  });

  it('case multi devenue événement : la question suit bien l\'événement', () => {
    setup('event');
    useGameStore.setState({
      pendingEventQuestion: { subject: 'multi' },
      showEvent: { key: 'tresor', event: EVENTS.tresor, phase: 'result', data: { message: 'x' } },
    });
    S().closeEvent();
    expect(S().showQuestion?.subject).toBe('chimie');
    expect(S().currentTeam).toBe(0);
  });

  it('case multi devenue événement, sans événement disponible : question quand même', () => {
    setup('event');
    useGameStore.setState({ enabledEvents: [] });
    S().resolveLandingCase();
    if (S().showEvent) S().closeEvent();
    expect(S().showQuestion?.subject).toBe('chimie');
  });

  it('thème à sous-thèmes : tire un sous-thème réel', () => {
    useGameStore.setState({ boardSubjects: ['sciences'], categoryPools: { sciences: ['chimie'] } });
    S().askQuestion('multi');
    expect(S().showQuestion?.subject).toBe('chimie');
  });
});
