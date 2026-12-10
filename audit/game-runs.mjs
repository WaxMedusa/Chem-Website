/* Shared run plan for the concept-depth test and audit. */
import {
  thermalQuestions, massQuestions, densityQuestions, sigFigQuestions, precisionQuestions,
  ionQuestions, photonQuestions, flameQuestions, forgeQuestions, nameQuestions,
  rutherfordQuestions, finalExamQuestions, GROUP_ROUNDS,
  PROPERTY_ITEMS, HARD_PROPERTY_ITEMS,
} from '../src/data/banks.js';
import { drawIds } from '../src/lib/pool.js';
import { drawPrefixPairs } from '../src/games/prefix.js';
import { CHALLENGES, HARD_CHALLENGES } from '../src/games/atom.js';
import { SPECTRUM_ROUNDS, HARD_SPECTRUM_ROUNDS } from '../src/games/spectrum-sort.js';

const withPrompts = (prefix, questions) => questions.map((question) => ({
  ...question,
  concept: question.concept || `${prefix}:${question.prompt}`,
}));

const quiz = (id, build) => (mode) => withPrompts(id, build(mode));

const atomRun = (mode) => {
  const hard = mode === 'hard';
  const pool = hard ? HARD_CHALLENGES : CHALLENGES;
  const ids = drawIds(hard ? 'atom:challenges' : 'atom:challenges:normal', pool.map((_, i) => i), hard ? 8 : 6);
  return ids.map((index) => ({ ...pool[index], concept: `atom:${pool[index].prompt}` }));
};

const spectrumRun = (mode) => {
  const hard = mode === 'hard';
  const pool = hard ? HARD_SPECTRUM_ROUNDS : SPECTRUM_ROUNDS;
  const ids = drawIds(hard ? 'spectrum:hard' : 'spectrum', pool.map((_, i) => i), hard ? 3 : 2);
  return ids.map((index) => ({ ...pool[index], concept: `spectrum:${pool[index].prompt}` }));
};

const prefixRun = (mode) => drawPrefixPairs(mode).map((pair) => ({
  ...pair,
  prompt: pair.prefix,
  concept: `prefix:${pair.n}`,
}));

const groupRun = () => {
  const ids = drawIds('group-hunt', GROUP_ROUNDS.map((_, i) => i), GROUP_ROUNDS.length);
  return ids.map((index) => ({
    ...GROUP_ROUNDS[index],
    prompt: GROUP_ROUNDS[index].label,
    concept: `group:${GROUP_ROUNDS[index].key}`,
  }));
};

const sortRun = (mode) => {
  const hard = mode === 'hard';
  const pool = hard ? HARD_PROPERTY_ITEMS : PROPERTY_ITEMS;
  const ids = drawIds(hard ? 'sort:hard' : 'sort', pool.map((_, i) => i), hard ? 14 : 10);
  return ids.map((index) => ({
    prompt: pool[index].label,
    concept: `sort:${pool[index].label}`,
    bin: pool[index].bin,
  }));
};

const CONFIG = {
  thermal: { normal: 10, hard: 12, build: quiz('thermal', (mode) => thermalQuestions(mode === 'hard' ? 12 : 10, mode)) },
  mass: { normal: 8, hard: 10, build: quiz('mass', (mode) => massQuestions(mode === 'hard' ? 10 : 8, mode)) },
  density: { normal: 8, hard: 10, build: quiz('density', (mode) => densityQuestions(mode === 'hard' ? 10 : 8, mode)) },
  sigfig: { normal: 8, hard: 10, build: quiz('sigfig', (mode) => sigFigQuestions(mode === 'hard' ? 10 : 8, mode)) },
  precision: { normal: 8, hard: 10, build: quiz('precision', (mode) => precisionQuestions(mode === 'hard' ? 10 : 8, mode)) },
  sort: { normal: 10, hard: 14, build: sortRun },
  atom: { normal: 6, hard: 8, build: atomRun },
  ion: { normal: 8, hard: 10, build: quiz('ion', (mode) => ionQuestions(mode === 'hard' ? 10 : 8, mode)) },
  photon: { normal: 8, hard: 10, build: quiz('photon', (mode) => photonQuestions(mode === 'hard' ? 10 : 8, mode)) },
  spectrum: { normal: 2, hard: 3, build: spectrumRun },
  flame: { normal: 8, hard: 10, build: quiz('flame', (mode) => flameQuestions(mode === 'hard' ? 10 : 8, mode)) },
  forge: { normal: 8, hard: 10, build: quiz('forge', (mode) => forgeQuestions(mode === 'hard' ? 10 : 8, mode)) },
  name: { normal: 8, hard: 10, build: quiz('name', (mode) => nameQuestions(mode === 'hard' ? 10 : 8, mode)) },
  prefix: { normal: 8, hard: 10, build: prefixRun },
  group: { normal: 9, hard: 9, build: groupRun },
  rutherford: { normal: 4, hard: 6, build: quiz('rutherford', (mode) => rutherfordQuestions(mode === 'hard' ? 6 : 4, mode)) },
};

export const GAME_RUNS = Object.fromEntries(Object.entries(CONFIG).map(([id, entry]) => [
  id,
  {
    normal: { count: entry.normal, build: () => entry.build('normal') },
    hard: { count: entry.hard, build: () => entry.build('hard') },
  },
]));

export const FINAL_RUN = {
  count: 25,
  build: () => finalExamQuestions().map((question) => ({
    ...question,
    concept: `${question.game}:${question.concept || question.prompt}`,
  })),
};
