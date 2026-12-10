import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

import {
  FINAL_EXAM_COUNT,
  GROUP_ROUNDS,
  SIGFIG_ITEMS,
  PRECISION_QUESTIONS,
  PROPERTY_ITEMS,
  ATOM_QUESTIONS,
  ION_QUESTIONS,
  SPECTRUM_QUESTIONS,
  FLAME_QUESTIONS,
  GROUP_QUESTIONS,
  RUTHERFORD_QUESTIONS,
  HARD_SIGFIG_ITEMS,
  HARD_PRECISION_QUESTIONS,
  HARD_PROPERTY_ITEMS,
  HARD_ATOM_QUESTIONS,
  HARD_ION_QUESTIONS,
  HARD_SPECTRUM_QUESTIONS,
  HARD_FLAME_QUESTIONS,
  HARD_GROUP_QUESTIONS,
  HARD_RUTHERFORD_QUESTIONS,
  thermalQuestions,
  massQuestions,
  densityQuestions,
  sigFigQuestions,
  precisionQuestions,
  propertyQuestions,
  atomQuestions,
  ionQuestions,
  photonQuestions,
  spectrumQuestions,
  flameQuestions,
  forgeQuestions,
  nameQuestions,
  prefixQuestions,
  groupQuestions,
  rutherfordQuestions,
  finalExamQuestions,
} from '../src/data/banks.js';
import { PREFIXES, PREFIX_MATCH_PAIRS, COMPOUNDS } from '../src/data/compounds.js';
import { analyzeSigFigs } from '../src/lib/sigfigs.js';
import { UNITS, GAMES } from '../src/data/units.js';
import { ELEMENTS } from '../src/data/elements.js';
import { resetPools } from '../src/lib/pool.js';
import { GAME_RUNS, FINAL_RUN } from '../audit/game-runs.mjs';

let checks = 0;

function check(name, fn) {
  try {
    fn();
    checks += 1;
  } catch (error) {
    console.error(`\nFAIL: ${name}`);
    throw error;
  }
}

function textOf(html) {
  return String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([.,!?;:])/g, '$1')
    .trim();
}

function near(actual, expected, epsilon = 1e-9) {
  assert.ok(
    Number.isFinite(actual) && Math.abs(actual - expected) <= epsilon,
    `expected ${actual} to be within ${epsilon} of ${expected}`,
  );
}

function validateQuestion(question, label) {
  assert.ok(question && typeof question === 'object', `${label}: missing question`);
  assert.ok(['choice', 'number', 'text'].includes(question.kind), `${label}: unknown kind ${question.kind}`);
  assert.ok(typeof question.prompt === 'string' && question.prompt.length > 0, `${label}: missing prompt`);

  if (question.kind === 'choice') {
    assert.ok(Array.isArray(question.options) && question.options.length >= 2, `${label}: missing options`);
    assert.ok(
      Number.isInteger(question.answer) && question.answer >= 0 && question.answer < question.options.length,
      `${label}: answer index ${question.answer} is outside 0..${question.options.length - 1}`,
    );
    assert.equal(
      question.options[question.answer],
      question.solution,
      `${label}: answer index points at the wrong option`,
    );
    assert.equal(
      new Set(question.options).size,
      question.options.length,
      `${label}: duplicate options`,
    );
    assert.ok(question.options.every((option) => typeof option === 'string'), `${label}: non-string option`);
  }

  if (question.kind === 'number') {
    assert.ok(Number.isFinite(question.value), `${label}: non-finite answer value`);
    assert.ok(Number.isFinite(question.tolerance) && question.tolerance >= 0, `${label}: invalid tolerance`);
    assert.ok(typeof question.solution === 'string' && question.solution.length > 0, `${label}: missing solution`);
  }

  if (question.kind === 'text') {
    assert.ok(Array.isArray(question.accept) && question.accept.length > 0, `${label}: missing accepted answer`);
    assert.ok(typeof question.solution === 'string' && question.solution.length > 0, `${label}: missing solution`);
  }
}

check('data counts and unit/game metadata stay consistent', () => {
  assert.equal(UNITS.length, 8, 'there should be eight units');
  assert.equal(GAMES.length, 16, 'there should be sixteen games');
  assert.equal(ELEMENTS.length, 118, 'the periodic table should contain 118 elements');
  assert.equal(FINAL_EXAM_COUNT, 25, 'the final exam should be 25 questions');
  assert.equal(new Set(GAMES.map((game) => game.id)).size, GAMES.length, 'game ids must be unique');

  for (const unit of UNITS) {
    const ids = GAMES.filter((game) => game.unit === unit.num).map((game) => game.id).sort();
    assert.deepEqual(
      [...unit.games].sort(),
      ids,
      `Unit ${unit.num} game list does not match the GAMES table`,
    );
  }

  for (const game of GAMES) {
    assert.ok(UNITS.some((unit) => unit.num === game.unit), `Game ${game.id} points at a missing unit`);
  }

  assert.equal(GROUP_ROUNDS.length, 9, 'Group Hunt should cover all nine families');
  assert.equal(
    new Set(GROUP_ROUNDS.map((round) => round.key)).size,
    GROUP_ROUNDS.length,
    'Group Hunt must not repeat a family within a run',
  );
});

check('every generated question has a valid answer shape', () => {
  const generators = [
    ['thermal', () => thermalQuestions(10)],
    ['mass', () => massQuestions(10)],
    ['density', () => densityQuestions(10)],
    ['sigfig', () => sigFigQuestions(SIGFIG_ITEMS.length)],
    ['precision', () => precisionQuestions(PRECISION_QUESTIONS.length)],
    ['property', () => propertyQuestions(PROPERTY_ITEMS.length)],
    ['atom', () => atomQuestions(ATOM_QUESTIONS.length)],
    ['ion', () => ionQuestions(ION_QUESTIONS.length)],
    ['photon', () => photonQuestions(10)],
    ['spectrum', () => spectrumQuestions(SPECTRUM_QUESTIONS.length)],
    ['flame', () => flameQuestions(FLAME_QUESTIONS.length)],
    ['forge', () => forgeQuestions(COMPOUNDS.length)],
    ['name', () => nameQuestions(COMPOUNDS.length)],
    ['prefix', () => prefixQuestions(PREFIXES.length)],
    ['group', () => groupQuestions(GROUP_QUESTIONS.length)],
    ['rutherford', () => rutherfordQuestions(RUTHERFORD_QUESTIONS.length)],
  ];

  for (const [name, generate] of generators) {
    for (let run = 0; run < 3; run += 1) {
      const questions = generate();
      assert.ok(questions.length > 0, `${name} returned no questions`);
      questions.forEach((question, index) => validateQuestion(question, `${name}[${index}]`));
    }
  }

  const final = finalExamQuestions();
  assert.equal(final.length, FINAL_EXAM_COUNT, 'final exam builder returned the wrong number of questions');
  final.forEach((question, index) => validateQuestion(question, `final[${index}]`));
});

check('fixed question banks cover every published item', () => {
  const fixed = [
    ['sigfig', SIGFIG_ITEMS, sigFigQuestions(SIGFIG_ITEMS.length)],
    ['precision', PRECISION_QUESTIONS, precisionQuestions(PRECISION_QUESTIONS.length)],
    ['property', PROPERTY_ITEMS, propertyQuestions(PROPERTY_ITEMS.length)],
    ['atom', ATOM_QUESTIONS, atomQuestions(ATOM_QUESTIONS.length)],
    ['ion', ION_QUESTIONS, ionQuestions(ION_QUESTIONS.length)],
    ['spectrum', SPECTRUM_QUESTIONS, spectrumQuestions(SPECTRUM_QUESTIONS.length)],
    ['flame', FLAME_QUESTIONS, flameQuestions(FLAME_QUESTIONS.length)],
    ['prefix', PREFIXES, prefixQuestions(PREFIXES.length)],
    ['group', GROUP_QUESTIONS, groupQuestions(GROUP_QUESTIONS.length)],
    ['rutherford', RUTHERFORD_QUESTIONS, rutherfordQuestions(RUTHERFORD_QUESTIONS.length)],
  ];

  for (const [name, pool, questions] of fixed) {
    assert.equal(questions.length, pool.length, `${name} did not publish every item in its bank`);
    questions.forEach((question, index) => validateQuestion(question, `${name}[${index}]`));
  }
});

check('zero-input significant figures are handled without contradiction', () => {
  for (const [input, expected] of [['0', 1], ['0.0', 1], ['0.00', 2], ['0.000', 3]]) {
    const result = analyzeSigFigs(input);
    assert.ok(result, `${input}: no sig-fig result`);
    assert.equal(result.count, expected, `${input}: wrong significant-figure count`);
    assert.doesNotMatch(
      result.note,
      /every digit shown is significant/i,
      `${input}: contradictory all-zero note`,
    );
  }
});

check('mass questions conserve mass and magnesium uses its 3:2:5 ratio', () => {
  const questions = massQuestions(10);
  const seen = {
    decompose: 0, hydrogen: 0, magnesium: 0, vessel: 0, mercury: 0,
    carbonate: 0, rust: 0, carbon: 0, precipitate: 0, choice: 0,
  };

  for (const question of questions) {
    const prompt = textOf(question.prompt);

    const decompose = /A ([\d.]+) g sample of a compound decomposes into ([\d.]+) g/.exec(prompt);
    if (decompose) {
      seen.decompose += 1;
      const expected = Number(decompose[1]) - Number(decompose[2]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      const equation = /gas = ([\d.]+) − ([\d.]+) = ([\d.]+) g/.exec(textOf(question.explain));
      assert.ok(equation, 'decomposition explanation must show the subtraction');
      near(Number(equation[1]), Number(decompose[1]));
      near(Number(equation[2]), Number(decompose[2]));
      near(Number(equation[3]), expected);
      continue;
    }

    const hydrogen = /^([\d.]+) g of hydrogen burns completely in ([\d.]+) g of oxygen/.exec(prompt);
    if (hydrogen) {
      seen.hydrogen += 1;
      const h2 = Number(hydrogen[1]);
      const o2 = Number(hydrogen[2]);
      assert.equal(o2, 8 * h2, 'hydrogen/oxygen masses must use the 1:8 ratio');
      const expected = h2 + o2;
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      assert.match(question.explain, /1 : 8/, 'hydrogen explanation must state the mass ratio');
      const equation = /mass ([\d.]+) \+ ([\d.]+) = ([\d.]+) g/.exec(textOf(question.explain));
      assert.ok(equation, 'hydrogen explanation must show the addition');
      near(Number(equation[1]), h2);
      near(Number(equation[2]), o2);
      near(Number(equation[3]), expected);
      continue;
    }

    const magnesium = /Magnesium burns in oxygen to make ([\d.]+) g of magnesium oxide\. If ([\d.]+) g of magnesium/.exec(prompt);
    if (magnesium) {
      seen.magnesium += 1;
      const product = Number(magnesium[1]);
      const metal = Number(magnesium[2]);
      const oxygen = product - metal;
      near(metal / oxygen, 1.5);
      near(question.value, oxygen);
      near(parseFloat(question.solution), oxygen);
      assert.match(question.explain, /3 : 2 : 5/, 'magnesium explanation must state the mass ratio');
      const equation = /([\d.]+) g Mg reacts with ([\d.]+) g O₂ to make ([\d.]+) g MgO/.exec(textOf(question.explain));
      assert.ok(equation, 'magnesium explanation must show all three masses');
      near(Number(equation[1]), metal);
      near(Number(equation[2]), oxygen);
      near(Number(equation[3]), product);
      continue;
    }

    const vessel = /starts with ([\d.]+) g of reactants\. When the reaction stops, ([\d.]+) g of reactant is left over and ([\d.]+) g of solid product/.exec(prompt);
    if (vessel) {
      seen.vessel += 1;
      const expected = Number(vessel[1]) - Number(vessel[2]) - Number(vessel[3]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      const equation = /gas = ([\d.]+) − ([\d.]+) − ([\d.]+) = ([\d.]+) g/.exec(textOf(question.explain));
      assert.ok(equation, 'vessel explanation must show the full subtraction');
      near(Number(equation[1]), Number(vessel[1]));
      near(Number(equation[2]), Number(vessel[2]));
      near(Number(equation[3]), Number(vessel[3]));
      near(Number(equation[4]), expected);
      continue;
    }

    const mercury = /total mass of the products is chosen to be ([\d.]+) g\. If ([\d.]+) g of oxygen/.exec(prompt);
    if (mercury) {
      seen.mercury += 1;
      const expected = Number(mercury[1]) - Number(mercury[2]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      const equation = /mercury = ([\d.]+) − ([\d.]+) = ([\d.]+) g/.exec(textOf(question.explain));
      assert.ok(equation, 'mercury explanation must show the subtraction');
      near(Number(equation[1]), Number(mercury[1]));
      near(Number(equation[2]), Number(mercury[2]));
      near(Number(equation[3]), expected);
      continue;
    }

    const carbonate = /A ([\d.]+) g sample of calcium carbonate is heated\. It (?:decomposes into|leaves) ([\d.]+) g of calcium oxide and carbon dioxide/.exec(prompt);
    if (carbonate) {
      seen.carbonate += 1;
      const expected = Number(carbonate[1]) - Number(carbonate[2]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      continue;
    }

    const rust = /When ([\d.]+) g of iron rusts completely, it forms ([\d.]+) g of rust/.exec(prompt);
    if (rust) {
      seen.rust += 1;
      const expected = Number(rust[2]) - Number(rust[1]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      continue;
    }

    const carbon = /([\d.]+) g of carbon burns completely in ([\d.]+) g of oxygen/.exec(prompt);
    if (carbon) {
      seen.carbon += 1;
      const expected = Number(carbon[1]) + Number(carbon[2]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      near(Number(carbon[2]) / Number(carbon[1]), 8 / 3, 0.001);
      continue;
    }

    const precipitate = /([\d.]+) g of silver nitrate solution reacts with ([\d.]+) g of sodium chloride solution\. The precipitate has a mass of ([\d.]+) g/.exec(prompt);
    if (precipitate) {
      seen.precipitate += 1;
      const expected = Number(precipitate[1]) + Number(precipitate[2]) - Number(precipitate[3]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      continue;
    }

    const choiceQuestion = /A ([\d.]+) g sample decomposes into ([\d.]+) g of solid and a gas\. Which mass of gas is possible/.exec(prompt);
    if (choiceQuestion) {
      seen.choice += 1;
      const expected = Number(choiceQuestion[1]) - Number(choiceQuestion[2]);
      assert.equal(question.solution, `${expected}.0 g`, 'conservation choice has the wrong gas mass');
      continue;
    }

    const baking = /A ([\d.]+) g sample of sodium bicarbonate is heated\. It leaves ([\d.]+) g/.exec(prompt);
    if (baking) {
      seen.baking += 1;
      const expected = Number(baking[1]) - Number(baking[2]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      continue;
    }

    const reverse = /When magnesium burns in oxygen, ([\d.]+) g of oxygen reacts to make ([\d.]+) g of magnesium oxide/.exec(prompt);
    if (reverse) {
      seen.reverse += 1;
      const expected = Number(reverse[2]) - Number(reverse[1]);
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      near(Number(reverse[1]) / expected, 2 / 3, 0.001);
      continue;
    }

    const percent = /A ([\d.]+) g sample loses ([\d.]+) g of gas on heating\. What percentage/.exec(prompt);
    if (percent) {
      seen.percent += 1;
      const expected = (Number(percent[2]) / Number(percent[1])) * 100;
      near(question.value, expected, 0.1);
      near(parseFloat(question.solution), expected, 0.1);
      continue;
    }

    assert.fail(`unrecognized mass question: ${prompt}`);
  }

  for (const [kind, count] of Object.entries(seen)) {
    assert.ok(count > 0, `mass suite did not generate a ${kind} question`);
  }
});

check('density explanations match the arithmetic shown in their prompts', () => {
  const questions = densityQuestions(10);
  const seen = {
    density: 0, mass: 0, volume: 0, identify: 0, block: 0,
    displacement: 0, compare: 0, float: 0, equalVolume: 0, sampleVolume: 0,
  };
  const materialDensities = {
    aluminum: 2.70, iron: 7.87, copper: 8.96, lead: 11.3, gold: 19.3,
    ethanol: 0.789, silver: 10.5, zinc: 7.14, titanium: 4.51, nickel: 8.90,
    tin: 7.31, magnesium: 1.74,
  };

  for (const question of questions) {
    const prompt = textOf(question.prompt);

    const density = /A ([\d.]+) g block of .*? has a volume of ([\d.]+) cm³/.exec(prompt);
    if (density) {
      seen.density += 1;
      const expected = Number((Number(density[1]) / Number(density[2])).toFixed(3));
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      assert.match(question.explain, /≈/, 'density explanation must use an approximate equality');
      assert.match(question.explain, /d = m \/ V/);
      const equation = /d = m \/ V = ([\d.]+) g ÷ ([\d.]+) cm³ ≈ ([\d.]+) g\/cm³/.exec(textOf(question.explain));
      assert.ok(equation, 'density explanation must show m, V and the result');
      near(Number(equation[1]), Number(density[1]));
      near(Number(equation[2]), Number(density[2]));
      near(Number(equation[1]) / Number(equation[2]), Number(equation[3]), 0.001);
      near(Number(equation[3]), expected);
      continue;
    }

    const mass = /What is the mass of ([\d.]+) cm³ of .*? Its density is ([\d.]+) g\/cm³/.exec(prompt);
    if (mass) {
      seen.mass += 1;
      const expected = Number((Number(mass[2]) * Number(mass[1])).toFixed(1));
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      assert.match(question.explain, /≈/, 'mass explanation must use an approximate equality');
      assert.match(question.explain, /m = d × V/);
      const equation = /m = d × V = ([\d.]+) × ([\d.]+) ≈ ([\d.]+) g/.exec(textOf(question.explain));
      assert.ok(equation, 'mass explanation must show d, V and the result');
      near(Number(equation[1]), Number(mass[2]));
      near(Number(equation[2]), Number(mass[1]));
      near(Number(equation[1]) * Number(equation[2]), Number(equation[3]), 0.051);
      near(Number(equation[3]), expected);
      continue;
    }

    const volume = /What volume does ([\d.]+) g of .*? occupy\? Its density is ([\d.]+) g\/cm³/.exec(prompt);
    if (volume) {
      seen.volume += 1;
      const expected = Number((Number(volume[1]) / Number(volume[2])).toFixed(2));
      near(question.value, expected);
      near(parseFloat(question.solution), expected);
      assert.match(question.explain, /≈/, 'volume explanation must use an approximate equality');
      assert.match(question.explain, /V = m \/ d/);
      const equation = /V = m \/ d = ([\d.]+) ÷ ([\d.]+) ≈ ([\d.]+) cm³/.exec(textOf(question.explain));
      assert.ok(equation, 'volume explanation must show m, d and the result');
      near(Number(equation[1]), Number(volume[1]));
      near(Number(equation[2]), Number(volume[2]));
      near(Number(equation[1]) / Number(equation[2]), Number(equation[3]), 0.006);
      near(Number(equation[3]), expected);
      continue;
    }

    const identify = /A metal block has a mass of ([\d.]+) g and a volume of ([\d.]+) cm³\. Which metal/.exec(prompt);
    if (identify) {
      seen.identify += 1;
      const d = Number(identify[1]) / Number(identify[2]);
      const closest = Object.entries(materialDensities).reduce((a, b) => (
        Math.abs(b[1] - d) < Math.abs(a[1] - d) ? b : a
      ));
      assert.equal(question.solution, closest[0], 'identify question names the wrong metal');
      continue;
    }

    const block = /A rectangular block of (\w+) measures ([\d.]+) cm × ([\d.]+) cm × ([\d.]+) cm\. Its mass is ([\d.]+) g/.exec(prompt);
    if (block) {
      seen.block += 1;
      const expected = Number(block[5]) / (Number(block[2]) * Number(block[3]) * Number(block[4]));
      near(question.value, expected, 0.02);
      near(parseFloat(question.solution), expected, 0.02);
      continue;
    }

    const displacement = /A metal sample has a mass of ([\d.]+) g.*?rises from ([\d.]+) mL to ([\d.]+) mL/.exec(prompt);
    if (displacement) {
      seen.displacement += 1;
      const expected = Number(displacement[1]) / (Number(displacement[3]) - Number(displacement[2]));
      near(question.value, expected, 0.02);
      near(parseFloat(question.solution), expected, 0.02);
      continue;
    }

    const compare = /Block A has a mass of ([\d.]+) g and a volume of ([\d.]+) cm³\. Block B has a mass of ([\d.]+) g and a volume of ([\d.]+) cm³/.exec(prompt);
    if (compare) {
      seen.compare += 1;
      const da = Number(compare[1]) / Number(compare[2]);
      const db = Number(compare[3]) / Number(compare[4]);
      assert.equal(question.solution, da > db ? 'Block A' : 'Block B', 'density comparison picked the wrong block');
      continue;
    }

    const float = /A block has a density of ([\d.]+) g\/cm³\. Will it float/.exec(prompt);
    if (float) {
      seen.float += 1;
      assert.equal(question.solution, Number(float[1]) < 1 ? 'Yes' : 'No', 'float check has the wrong answer');
      continue;
    }

    const equalVolume = /Blocks of (\w+) and (\w+) both have a volume of ([\d.]+) cm³\. Which block has the greater mass\?/.exec(prompt);
    if (equalVolume) {
      seen.equalVolume += 1;
      const da = materialDensities[equalVolume[1]];
      const db = materialDensities[equalVolume[2]];
      assert.ok(da && db, 'equal-volume comparison uses an unknown material');
      assert.equal(
        question.solution,
        da > db ? `The ${equalVolume[1]} block` : `The ${equalVolume[2]} block`,
        'equal-volume comparison picked the wrong block',
      );
      continue;
    }

    const sampleVolume = /A graduated cylinder reads ([\d.]+) mL\. A metal sample is added and the level reads ([\d.]+) mL\. What is the volume/.exec(prompt);
    if (sampleVolume) {
      seen.sampleVolume += 1;
      near(question.value, Number(sampleVolume[2]) - Number(sampleVolume[1]));
      continue;
    }

    assert.fail(`unrecognized density question: ${prompt}`);
  }

  for (const [kind, count] of Object.entries(seen)) {
    assert.ok(count > 0, `density suite did not generate a ${kind} question`);
  }
});

check('every game and mode draws a distinct concept for each question', () => {
  for (const [id, modes] of Object.entries(GAME_RUNS)) {
    for (const mode of ['normal', 'hard']) {
      resetPools();
      for (let round = 1; round <= 20; round += 1) {
        const run = modes[mode].build();
        const expected = modes[mode].count;
        assert.equal(run.length, expected, `${id}:${mode} round ${round} asked ${run.length} questions, expected ${expected}`);

        const concepts = run.map((question) => question.concept);
        assert.ok(concepts.every(Boolean), `${id}:${mode} round ${round} has an untagged question`);
        assert.equal(
          new Set(concepts).size,
          run.length,
          `${id}:${mode} round ${round} repeated a concept inside one run`,
        );

        const prompts = run.map((question) => textOf(question.prompt));
        assert.equal(
          new Set(prompts).size,
          prompts.length,
          `${id}:${mode} round ${round} repeated a prompt inside one run`,
        );
      }
    }
  }

  resetPools();
  const exam = FINAL_RUN.build();
  assert.equal(exam.length, FINAL_RUN.count, 'final exam question count changed');
  assert.equal(
    new Set(exam.map((question) => question.concept)).size,
    exam.length,
    'final exam repeated a concept',
  );
  assert.equal(
    new Set(exam.map((question) => textOf(question.prompt))).size,
    exam.length,
    'final exam repeated a prompt',
  );
});

const VIEWS_ROOT = new URL('../src/views/', import.meta.url);
const SRC_ROOT = new URL('../src/', import.meta.url);

function collectJsFiles(root) {
  const files = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const url = new URL(`${entry.name}${entry.isDirectory() ? '/' : ''}`, root);
    if (entry.isDirectory()) files.push(...collectJsFiles(url));
    else if (entry.name.endsWith('.js')) files.push(url);
  }
  return files;
}

check('view files do not hardcode the headline counts', () => {
  const views = [...collectJsFiles(VIEWS_ROOT), new URL('../src/main.js', import.meta.url)];

  for (const url of views) {
    const name = url.pathname.split('/').slice(-2).join('/');
    const source = readFileSync(url, 'utf8');
    assert.doesNotMatch(
      source,
      /\b(?:8\s+units?|16\s+games?|25\s+questions?|118\s+elements?)\b/i,
      `${name} contains a hardcoded headline count`,
    );
    assert.doesNotMatch(source, /\ball\s+16\b|\bAll\s+16\b/, `${name} contains a hardcoded game total`);
    assert.doesNotMatch(source, /\b(?:Eight|sixteen|Twenty-five)\b/, `${name} contains a spelled-out hardcoded count`);
  }
});

check('data and game sources keep the headline counts derived', () => {
  for (const url of collectJsFiles(SRC_ROOT)) {
    const name = url.pathname.split('/').slice(-2).join('/');
    const source = readFileSync(url, 'utf8');
    assert.doesNotMatch(
      source,
      /\b(?:8\s+units?|16\s+games?|25\s+questions?|118\s+elements?)\b/i,
      `${name} contains a hardcoded headline count`,
    );
    assert.doesNotMatch(
      source,
      /\b(?:10|ten)\s+(?:prefix(?:es)?|pairs?)\b/i,
      `${name} contains a hardcoded prefix count`,
    );
  }

  const read = (path) => readFileSync(new URL(path, SRC_ROOT), 'utf8');
  const countOf = (source, pattern) => (source.match(pattern) || []).length;

  const home = read('views/home.js');
  assert.match(home, /const UNIT_COUNT = UNITS\.length/);
  assert.match(home, /const GAME_COUNT = GAMES\.length/);
  assert.match(home, /const ELEMENT_COUNT = ELEMENTS\.length/);
  assert.match(home, /const featured = GAMES\.filter/);

  const finalView = read('views/final.js');
  assert.ok(countOf(finalView, /\$\{FINAL_EXAM_COUNT\}/g) >= 4, 'final view must use FINAL_EXAM_COUNT in every count site');
  assert.ok(countOf(finalView, /\$\{UNITS\.length\}/g) >= 3, 'final view must use UNITS.length in every count site');

  const gamesView = read('views/games.js');
  assert.ok(countOf(gamesView, /GAMES\.length/g) >= 4, 'games hub must use GAMES.length in every count site');
  assert.ok(countOf(gamesView, /UNITS\.length/g) >= 2, 'games hub must use UNITS.length in every count site');

  const unitPage = read('views/unit-page.js');
  assert.match(unitPage, /\$\{games\.length\} game/);
  assert.match(unitPage, /All \$\{GAMES\.length\} games/);
  assert.match(unitPage, /of \$\{pad\(UNITS\.length\)\}/);

  const main = read('main.js');
  assert.match(main, /nav-count">\$\{GAMES\.length\}/);

  assert.match(read('views/units/unit5.js'), /All \$\{EM_BANDS\.length\} regions/);
  assert.match(read('views/units/unit5.js'), /\$\{VISIBLE\.length\} named regions/);
  assert.match(read('views/units/unit7.js'), /The \$\{FAMILY_COUNT\} families/);
  assert.ok(read('views/units/unit7.js').includes('PERIOD_COUNTS['), 'period rows must use ELEMENTS counts');
  assert.match(read('views/units/unit6.js'), /PREFIXES\.length/);
  assert.match(read('views/reference.js'), /PREFIXES\.length/);
  assert.match(read('data/units.js'), /PREFIXES\.length/);

  const prefixGame = read('games/prefix.js');
  assert.match(prefixGame, /\$\{totalPairs\} pairs/);
  assert.match(prefixGame, /\$\{prefixNames\}/);
  assert.match(read('data/banks.js'), /PREFIXES\.map/);
  assert.doesNotMatch(prefixGame, /Mono, di, tri, tetra, penta, hexa, hepta, octa, nona, deca/);
});

check('prefix match pools can fill two rounds with real prefixes', () => {
  const names = ['mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca', 'undeca', 'dodeca', 'trideca', 'tetradeca', 'pentadeca', 'hexadeca', 'heptadeca', 'octadeca', 'nonadeca', 'icosa'];
  const alkanes = ['undecane', 'dodecane', 'tridecane', 'tetradecane', 'pentadecane', 'hexadecane', 'heptadecane', 'octadecane', 'nonadecane', 'icosane'];
  assert.equal(PREFIX_MATCH_PAIRS.length, 20, 'prefix match pool must hold 20 pairs');
  for (let n = 1; n <= 20; n += 1) {
    const pair = PREFIX_MATCH_PAIRS.find((p) => p.n === n);
    assert.ok(pair, `missing prefix pair for ${n}`);
    assert.equal(pair.prefix, `${names[n - 1]}-`, `wrong prefix for ${n}`);
    assert.ok(pair.example, `missing example for ${n}`);
    if (n >= 11) assert.equal(pair.example, alkanes[n - 11], `wrong example for ${n}`);
  }
});

check('hard mass questions always have a positive answer and a real reaction', () => {
  resetPools();
  const questions = massQuestions(12, 'hard');
  let magnesium = 0;
  let methane = 0;

  for (const question of questions) {
    const prompt = textOf(question.prompt);
    assert.ok(question.value > 0, `hard mass answer must be positive: ${prompt}`);
    assert.doesNotMatch(prompt, /nitrogen dioxide/i, 'hard mass must not invent a reaction');

    const ch4 = /([\d.]+) g of methane burns completely in ([\d.]+) g of oxygen.*?If ([\d.]+) g of carbon dioxide/.exec(prompt);
    if (ch4) {
      methane += 1;
      const m = Number(ch4[1]);
      near(Number(ch4[2]) / m, 4);
      near(Number(ch4[3]) / m, 2.75);
      near(question.value / m, 2.25);
    }

    const mg = /When ([\d.]+) g of magnesium burns in oxygen, ([\d.]+) g of magnesium oxide forms/.exec(prompt);
    if (mg) {
      magnesium += 1;
      near(Number(mg[1]) / question.value, 1.5);
      near(Number(mg[2]) / Number(mg[1]), 5 / 3);
    }
  }

  assert.ok(magnesium > 0, 'hard mass suite did not generate a magnesium question');
  assert.ok(methane > 0, 'hard mass suite did not generate a methane question');
});

check('the question banks are much larger and hard mode has its own pool', () => {
  const banks = [
    ['sigfig', SIGFIG_ITEMS, HARD_SIGFIG_ITEMS, (item) => item.display, sigFigQuestions],
    ['precision', PRECISION_QUESTIONS, HARD_PRECISION_QUESTIONS, (item) => item.prompt, precisionQuestions],
    ['property', PROPERTY_ITEMS, HARD_PROPERTY_ITEMS, (item) => item.label, propertyQuestions],
    ['atom', ATOM_QUESTIONS, HARD_ATOM_QUESTIONS, (item) => item.prompt, atomQuestions],
    ['ion', ION_QUESTIONS, HARD_ION_QUESTIONS, (item) => item.prompt, ionQuestions],
    ['spectrum', SPECTRUM_QUESTIONS, HARD_SPECTRUM_QUESTIONS, (item) => item.prompt, spectrumQuestions],
    ['flame', FLAME_QUESTIONS, HARD_FLAME_QUESTIONS, (item) => item.prompt, flameQuestions],
    ['group', GROUP_QUESTIONS, HARD_GROUP_QUESTIONS, (item) => item.prompt, groupQuestions],
    ['rutherford', RUTHERFORD_QUESTIONS, HARD_RUTHERFORD_QUESTIONS, (item) => item.prompt, rutherfordQuestions],
  ];

  const minimums = {
    sigfig: 24, precision: 24, property: 32, atom: 36, ion: 28,
    spectrum: 24, flame: 20, group: 24, rutherford: 20,
  };

  for (const [name, normal, hard, promptOf, build] of banks) {
    assert.ok(normal.length >= minimums[name], `${name}: normal bank is too small (${normal.length})`);
    assert.ok(hard.length >= 14, `${name}: hard bank is too small (${hard.length})`);

    const normalPrompts = new Set(normal.map(promptOf));
    for (const item of hard) {
      assert.ok(!normalPrompts.has(promptOf(item)), `${name}: hard item repeats a normal prompt`);
    }

    const questions = build(10, 'hard');
    assert.equal(questions.length, 10, `${name}: hard round returned the wrong count`);
    questions.forEach((question, index) => validateQuestion(question, `${name}:hard[${index}]`));
  }

  for (const [name, build] of [
    ['thermal', thermalQuestions],
    ['mass', massQuestions],
    ['density', densityQuestions],
    ['photon', photonQuestions],
    ['forge', forgeQuestions],
    ['name', nameQuestions],
    ['prefix', prefixQuestions],
  ]) {
    const questions = build(10, 'hard');
    assert.equal(questions.length, 10, `${name}: hard round returned the wrong count`);
    questions.forEach((question, index) => validateQuestion(question, `${name}:hard[${index}]`));
  }
});

check('a round never repeats a question, and new rounds avoid old ones', () => {
  resetPools();

  const first = sigFigQuestions(10);
  const second = sigFigQuestions(10);
  assert.equal(new Set(first.map((q) => q.prompt)).size, first.length, 'sigfig round repeated a prompt');
  const seen = new Set(first.map((q) => q.prompt));
  assert.equal(second.filter((q) => seen.has(q.prompt)).length, 0, 'sigfig repeated a question in the next round');

  resetPools();
  const atomFirst = atomQuestions(10);
  const atomSecond = atomQuestions(10);
  const atomSeen = new Set(atomFirst.map((q) => q.prompt));
  assert.equal(atomSecond.filter((q) => atomSeen.has(q.prompt)).length, 0, 'atom repeated a question in the next round');

  resetPools();
  const exam = finalExamQuestions();
  assert.equal(new Set(exam.map((q) => q.prompt)).size, exam.length, 'the final exam repeated a question');
  const next = finalExamQuestions();
  const examSeen = new Set(exam.map((q) => q.prompt));
  assert.equal(next.filter((q) => examSeen.has(q.prompt)).length, 0, 'the next final exam repeated a question');
});

check('copy uses straight quotes', () => {
  const files = [...collectJsFiles(SRC_ROOT), new URL('../index.html', import.meta.url)];
  for (const url of files) {
    const source = readFileSync(url, 'utf8');
    assert.doesNotMatch(source, /[’‘“”]/, `${url.pathname} uses a curly quote`);
  }
});

check('no all-caps label styling', () => {
  const stylesRoot = new URL('../styles/', import.meta.url);
  const files = readdirSync(stylesRoot).filter((file) => file.endsWith('.css'));
  assert.ok(files.length >= 5, 'expected the site stylesheets');
  for (const file of files) {
    const source = readFileSync(new URL(file, stylesRoot), 'utf8');
    assert.doesNotMatch(source, /text-transform:\s*uppercase/i, `${file} applies uppercase text`);
  }
});

check('analytics is not loaded anywhere', () => {
  const analytics = /@vercel\/analytics|_vercel\/insights|window\.va\b|va\.vercel-scripts|google-analytics|googletagmanager|gtag\(|plausible\.io|posthog|mixpanel|segment\.(com|io)/i;
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.doesNotMatch(html, analytics, 'index.html still loads analytics');

  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const deps = Object.keys(pkg.dependencies || {});
  assert.ok(!deps.some((dep) => /analytics|posthog|mixpanel|segment/i.test(dep)), 'package.json still lists analytics');

  for (const url of collectJsFiles(SRC_ROOT)) {
    const source = readFileSync(url, 'utf8');
    assert.doesNotMatch(source, analytics, `${url.pathname} still loads analytics`);
  }
});

console.log(`\nContent checks passed: ${checks} suites.`);
