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

const QUIZ_GAMES = {
  thermal: { build: () => thermalQuestions(10), timeLimit: 75 },
  mass: { build: () => massQuestions(8) },
  density: { build: () => densityQuestions(8) },
  precision: { build: () => precisionQuestions(8) },
  ion: { build: () => ionQuestions(8) },
  photon: { build: () => photonQuestions(8) },
  flame: { build: () => flameQuestions(8) },
  forge: { build: () => forgeQuestions(8) },
  name: { build: () => nameQuestions(8) },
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

export function mountGame(id, mount) {
  const quiz = QUIZ_GAMES[id];
  if (quiz) {
    startQuiz({
      mount,
      gameId: id,
      buildQuestions: quiz.build,
      timeLimit: quiz.timeLimit || 0,
    });
    return;
  }
  const custom = CUSTOM_GAMES[id];
  if (custom) {
    custom(mount);
    return;
  }
  throw new Error(`Unknown game: ${id}`);
}
