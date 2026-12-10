/* Every game in both modes and the final exam: unique prompts and distinct concepts per run. */
import { resetPools } from '../src/lib/pool.js';
import { drawPrefixPairs, resetPrefixMatch } from '../src/games/prefix.js';
import { GROUP_ROUNDS } from '../src/data/banks.js';
import { GAME_RUNS, FINAL_RUN } from './game-runs.mjs';

const textOf = (h) => String(h).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();

console.log('game\tmode\tquestions\tconcepts\toverlap\tstatus');
let bad = 0;

for (const [id, modes] of Object.entries(GAME_RUNS)) {
  for (const mode of ['normal', 'hard']) {
    resetPools();
    const one = modes[mode].build();
    const two = modes[mode].build();
    const prompts = one.map((q) => textOf(q.prompt));
    const concepts = one.map((q) => q.concept);
    const conceptCount = new Set(concepts).size;
    const duplicateInside = prompts.length - new Set(prompts).size;
    const seen = new Set(prompts);
    const overlap = two.filter((q) => seen.has(textOf(q.prompt))).length;
    const twoPrompts = two.map((q) => textOf(q.prompt));
    const twoConceptCount = new Set(two.map((q) => q.concept)).size;
    const twoDuplicateInside = twoPrompts.length - new Set(twoPrompts).size;

    if (id === 'group') {
      const setComplete = one.length === GROUP_ROUNDS.length && conceptCount === GROUP_ROUNDS.length;
      const twoSetComplete = two.length === GROUP_ROUNDS.length && twoConceptCount === GROUP_ROUNDS.length;
      const ok = one.length === modes[mode].count && two.length === modes[mode].count
        && duplicateInside === 0 && twoDuplicateInside === 0 && setComplete && twoSetComplete;
      if (!ok) bad += 1;
      console.log(`${id}\t${mode}\t${one.length}\t${conceptCount}\tfull-set\t${ok ? 'ok' : `FAIL inside=${duplicateInside}/${twoDuplicateInside} set=${setComplete}/${twoSetComplete}`}`);
      continue;
    }

    const conceptGap = conceptCount < one.length;
    const twoConceptGap = twoConceptCount < two.length;
    const expected = one.length === modes[mode].count;
    const twoExpected = two.length === modes[mode].count;
    const ok = overlap === 0 && duplicateInside === 0 && twoDuplicateInside === 0
      && !conceptGap && !twoConceptGap && expected && twoExpected;
    if (!ok) bad += 1;
    console.log(`${id}\t${mode}\t${one.length}\t${conceptCount}\t${overlap}\t${ok ? 'ok' : `FAIL inside=${duplicateInside}/${twoDuplicateInside} concepts=${conceptGap}/${twoConceptGap} count=${expected}/${twoExpected}`}`);
  }
}

resetPools();
resetPrefixMatch();
const examOne = FINAL_RUN.build();
const examTwo = FINAL_RUN.build();
const examPrompts = examOne.map((q) => textOf(q.prompt));
const examTwoPrompts = examTwo.map((q) => textOf(q.prompt));
const examConcepts = new Set(examOne.map((q) => q.concept)).size;
const examTwoConcepts = new Set(examTwo.map((q) => q.concept)).size;
const examSeen = new Set(examPrompts);
const examOverlap = examTwo.filter((q) => examSeen.has(textOf(q.prompt))).length;
const examOk = examOne.length === FINAL_RUN.count && examTwo.length === FINAL_RUN.count
  && examConcepts >= examOne.length && examTwoConcepts >= examTwo.length
  && new Set(examPrompts).size === examPrompts.length
  && new Set(examTwoPrompts).size === examTwoPrompts.length && examOverlap === 0;
if (!examOk) bad += 1;
console.log(`final\tmixed\t${examOne.length}\t${examConcepts}\t${examOverlap}\t${examOk ? 'ok' : 'FAIL'}`);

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

console.log('Group Hunt uses every family once per run; a new run repeats the full set by design.');

console.log(`\n${bad === 0 ? 'NO-REPEAT OK' : `NO-REPEAT FAILURES: ${bad}`}`);
