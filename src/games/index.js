import { startQuiz } from '../lib/quiz.js';
import {
  thermalQuestions, massQuestions, densityQuestions, precisionQuestions,
  ionQuestions, photonQuestions, flameQuestions, forgeQuestions, nameQuestions,
} from '../data/banks.js';
import { mountSigFig } from './sigfig.js';
import { mountPropertySort } from './sort.js';
import { mountAtomArchitect } from './atom.js';
import { mountSpectrumSort } from './spectrum-sort.js';
import { mountPrefixMatch } from './prefix.js';
import { mountGroupHunt } from './group-hunt.js';
import { mountRutherford } from './rutherford.js';

const HARD = 'hard';

const QUIZ_GAMES = {
  thermal: {
    build: (difficulty) => thermalQuestions(difficulty === HARD ? 12 : 10, difficulty),
    timeLimit: 75,
    hardTimeLimit: 50,
  },
  mass: { build: (difficulty) => massQuestions(difficulty === HARD ? 10 : 8, difficulty) },
  density: { build: (difficulty) => densityQuestions(difficulty === HARD ? 10 : 8, difficulty) },
  precision: { build: (difficulty) => precisionQuestions(difficulty === HARD ? 10 : 8, difficulty) },
  ion: { build: (difficulty) => ionQuestions(difficulty === HARD ? 10 : 8, difficulty) },
  photon: { build: (difficulty) => photonQuestions(difficulty === HARD ? 10 : 8, difficulty) },
  flame: { build: (difficulty) => flameQuestions(difficulty === HARD ? 10 : 8, difficulty) },
  forge: { build: (difficulty) => forgeQuestions(difficulty === HARD ? 10 : 8, difficulty) },
  name: { build: (difficulty) => nameQuestions(difficulty === HARD ? 10 : 8, difficulty) },
};

const CUSTOM_GAMES = {
  sigfig: mountSigFig,
  sort: mountPropertySort,
  atom: mountAtomArchitect,
  spectrum: mountSpectrumSort,
  prefix: mountPrefixMatch,
  group: mountGroupHunt,
  rutherford: mountRutherford,
};

export function mountGame(id, mount, difficulty = 'normal') {
  const mode = difficulty === HARD ? HARD : 'normal';
  const quiz = QUIZ_GAMES[id];
  if (quiz) {
    startQuiz({
      mount,
      gameId: id,
      buildQuestions: () => quiz.build(mode),
      timeLimit: mode === HARD ? (quiz.hardTimeLimit || 0) : (quiz.timeLimit || 0),
      difficulty: mode,
    });
    return;
  }
  const custom = CUSTOM_GAMES[id];
  if (custom) {
    custom(mount, { difficulty: mode });
    return;
  }
  throw new Error(`Unknown game: ${id}`);
}
