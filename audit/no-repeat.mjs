/* Two consecutive rounds of every game in both modes: no repeated question where the pool allows it. */
import { resetPools, drawIds } from '../src/lib/pool.js';
import { CHALLENGES, HARD_CHALLENGES } from '../src/games/atom.js';
import { SPECTRUM_ROUNDS, HARD_SPECTRUM_ROUNDS } from '../src/games/spectrum-sort.js';
import { drawPrefixPairs, resetPrefixMatch } from '../src/games/prefix.js';
import {
  thermalQuestions, massQuestions, densityQuestions, precisionQuestions, ionQuestions,
  photonQuestions, flameQuestions, forgeQuestions, nameQuestions, groupQuestions,
  rutherfordQuestions, finalExamQuestions,
  SIGFIG_ITEMS, HARD_SIGFIG_ITEMS, PROPERTY_ITEMS, HARD_PROPERTY_ITEMS, GROUP_ROUNDS,
} from '../src/data/banks.js';

const textOf = (h) => String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();

const games = [
  ['thermal', (m) => thermalQuestions(m === 'hard' ? 12 : 10, m)],
  ['mass', (m) => massQuestions(m === 'hard' ? 10 : 8, m)],
  ['density', (m) => densityQuestions(m === 'hard' ? 10 : 8, m)],
  ['precision', (m) => precisionQuestions(m === 'hard' ? 10 : 8, m)],
  ['ion', (m) => ionQuestions(m === 'hard' ? 10 : 8, m)],
  ['photon', (m) => photonQuestions(m === 'hard' ? 10 : 8, m)],
  ['flame', (m) => flameQuestions(m === 'hard' ? 10 : 8, m)],
  ['forge', (m) => forgeQuestions(m === 'hard' ? 10 : 8, m)],
  ['name', (m) => nameQuestions(m === 'hard' ? 10 : 8, m)],
  ['rutherford', (m) => rutherfordQuestions(m === 'hard' ? 6 : 4, m)],
  ['spectrum', (m) => {
    const pool = m === 'hard' ? HARD_SPECTRUM_ROUNDS : SPECTRUM_ROUNDS;
    return drawIds(m === 'hard' ? 'spectrum:hard' : 'spectrum', pool.map((_, i) => i), m === 'hard' ? 3 : 2).map((i) => ({ prompt: pool[i].prompt }));
  }],
  ['prefix', (m) => drawPrefixPairs(m).map((p) => ({ prompt: p.prefix }))],
  ['atom', (m) => {
    const pool = m === 'hard' ? HARD_CHALLENGES : CHALLENGES;
    return drawIds(m === 'hard' ? 'atom:challenges' : 'atom:challenges:normal', pool.map((_, i) => i), m === 'hard' ? 8 : 6).map((i) => ({ prompt: pool[i].prompt }));
  }],
  ['sigfig', (m) => {
    const pool = m === 'hard' ? HARD_SIGFIG_ITEMS : SIGFIG_ITEMS;
    return drawIds(m === 'hard' ? 'sigfig:hard' : 'sigfig', pool.map((_, i) => i), m === 'hard' ? 10 : 8).map((i) => ({ prompt: pool[i].display }));
  }],
  ['sort', (m) => {
    const pool = m === 'hard' ? HARD_PROPERTY_ITEMS : PROPERTY_ITEMS;
    return drawIds(m === 'hard' ? 'sort:hard' : 'sort', pool.map((_, i) => i), m === 'hard' ? 14 : 10).map((i) => ({ prompt: pool[i].label }));
  }],
  ['group-quiz', (m) => groupQuestions(m === 'hard' ? 10 : 8, m)],
];

console.log('game\tmode\tround\toverlap\tstatus');
let bad = 0;
for (const [id, build] of games) {
  for (const mode of ['normal', 'hard']) {
    resetPools();
    const one = build(mode).map((q) => textOf(q.prompt));
    const two = build(mode).map((q) => textOf(q.prompt));
    const seen = new Set(one);
    const overlap = two.filter((p) => seen.has(p)).length;
    const duplicateInside = one.length - new Set(one).size;
    const ok = overlap === 0 && duplicateInside === 0;
    if (!ok) bad += 1;
    console.log(`${id}\t${mode}\t${one.length}\t${overlap}\t${ok ? 'ok' : `FAIL inside=${duplicateInside}`}`);
  }
}

resetPools();
resetPrefixMatch();
const examOne = finalExamQuestions().map((q) => textOf(q.prompt));
const examTwo = finalExamQuestions().map((q) => textOf(q.prompt));
const examSeen = new Set(examOne);
const examOverlap = examTwo.filter((p) => examSeen.has(p)).length;
console.log(`final\tmixed\t${examOne.length}\t${examOverlap}\t${examOverlap === 0 ? 'ok' : 'FAIL'}`);
if (examOverlap) bad += 1;

for (const mode of ['normal', 'hard']) {
  resetPools();
  resetPrefixMatch();
  const rounds = [];
  for (let i = 0; i < 4; i += 1) rounds.push(drawPrefixPairs(mode).map((p) => p.prefix));
  let clean = true;
  for (let i = 1; i < rounds.length; i += 1) {
    const shared = rounds[i].filter((p) => rounds[i - 1].includes(p)).length;
    if (shared) { clean = false; bad += 1; console.log(`prefix\t${mode}\t4-round ${i}->${i + 1}\t${shared}\tFAIL`); }
  }
  if (clean) console.log(`prefix\t${mode}\t4-round adjacency\t0\tok`);
}

resetPools();
const huntOrder = drawIds('group-hunt', GROUP_ROUNDS.map((_, i) => i), GROUP_ROUNDS.length);
const huntUnique = new Set(huntOrder).size === GROUP_ROUNDS.length
  && new Set(GROUP_ROUNDS.map((round) => round.key)).size === GROUP_ROUNDS.length;
if (!huntUnique) bad += 1;
console.log(`group-hunt\tboth\t${huntOrder.length}\tfull-set\t${huntUnique ? 'ok' : 'FAIL'}`);
console.log('Group Hunt uses every family once per run; a new run repeats the full set by design.');

console.log(`\n${bad === 0 ? 'NO-REPEAT OK' : `NO-REPEAT FAILURES: ${bad}`}`);
