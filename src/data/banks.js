/* Question banks. Each game pulls a themed set; the final exam pulls from all of them.
   Rounds draw from shuffle bags, so a question does not come back until its bank is used. */

import { pick, randomInt, sample, sci, shuffle } from '../lib/dom.js';
import { wavelengthToCss } from '../lib/color.js';
import { CONSTANTS } from './spectrum.js';
import { COMPOUNDS, PREFIXES, formulaKey } from './compounds.js';
import { drawIds, drawSample, drawUnique } from '../lib/pool.js';

const U = {
  1: 'Unit 1: Measurement',
  2: 'Unit 2: Significant figures',
  3: 'Unit 3: Properties',
  4: 'Unit 4: Atomic structure',
  5: 'Unit 5: Light and energy',
  6: 'Unit 6: Nomenclature',
  7: 'Unit 7: Periodic table',
  8: 'Unit 8: Rutherford',
};

const H = CONSTANTS.h;
const C = CONSTANTS.c;

export const FINAL_EXAM_COUNT = 25;

/* ------------------------------------------------------------------ helpers */

function choice({ unit, prompt, correct, wrong, explain, visual = '', hint = '' }) {
  const options = shuffle([correct, ...wrong]);
  return {
    kind: 'choice',
    unit,
    prompt,
    visual,
    options,
    answer: options.indexOf(correct),
    solution: correct,
    explain,
    hint,
  };
}

function numeric({ unit, prompt, value, tolerance, unitLabel, solution, explain, visual = '', hint = '' }) {
  return {
    kind: 'number',
    unit,
    prompt,
    visual,
    value,
    tolerance,
    unitLabel,
    solution,
    explain,
    hint,
  };
}

const autoTol = (value, pct = 0.04) => Math.max(Math.abs(value) * pct, 1e-30);
/** Give every maker a stable concept id so a run can require distinct templates. */
const tagMakers = (prefix, makers, concepts) => makers.map((make, index) => {
  const concept = concepts?.[index];
  if (!concept) throw new Error(`Missing concept tag for ${prefix} maker ${index}`);
  return () => ({ ...make(), concept: `${prefix}:${concept}` });
});
const photonVisual = (nm) => `
  <div class="photon" style="--photon:${wavelengthToCss(nm)}">
    <span class="ring"></span><span class="ring"></span><span class="core"></span>
  </div>
  <div class="swatches"><span class="swatch"><i style="--sw:${wavelengthToCss(nm)}"></i>${nm} nm</span></div>`;


/* ------------------------------------------------------------------ unit 1 */

const thermalNormal = tagMakers('thermal-normal', [
  () => {
    const c = randomInt(-140, 460);
    const value = c + 273.15;
    return numeric({
      unit: U[1],
      prompt: `Convert <span class="mono">${c} °C</span> to kelvin.`,
      value,
      tolerance: 0.4,
      unitLabel: 'K',
      solution: `${value.toFixed(2).replace(/\.?0+$/, '')} K`,
      explain: `K = °C + 273.15 → ${c} + 273.15 = ${value.toFixed(2)} K. Some classes use +273; both are accepted here.`,
      hint: 'Kelvin = Celsius + 273.15',
    });
  },
  () => {
    const k = randomInt(120, 760);
    const value = k - 273.15;
    return numeric({
      unit: U[1],
      prompt: `Convert <span class="mono">${k} K</span> to degrees Celsius.`,
      value,
      tolerance: 0.4,
      unitLabel: '°C',
      solution: `${Number(value.toFixed(2))} °C`,
      explain: `°C = K − 273.15 → ${k} − 273.15 = ${Number(value.toFixed(2))} °C.`,
      hint: 'Celsius = Kelvin − 273.15',
    });
  },
  () => {
    const start = randomInt(-40, 120);
    const rise = randomInt(5, 90);
    return numeric({
      unit: U[1],
      prompt: `A sample is warmed from <span class="mono">${start} °C</span> to <span class="mono">${start + rise} °C</span>. What is the change in temperature in kelvin?`,
      value: rise,
      tolerance: 0.01,
      unitLabel: 'K',
      solution: `${rise} K`,
      explain: `A change of 1 °C is the same size as a change of 1 K. ΔT = ${start + rise} − ${start} = ${rise} °C, so ΔT = ${rise} K. You do not add 273.15 to a temperature change.`,
      hint: 'Temperature changes are the same size in °C and K.',
    });
  },
  () => {
    const startK = randomInt(250, 500);
    const dropK = randomInt(10, 120);
    return numeric({
      unit: U[1],
      prompt: `A gas cools from <span class="mono">${startK} K</span> to <span class="mono">${startK - dropK} K</span>. What is the change in temperature in degrees Celsius?`,
      value: dropK,
      tolerance: 0.01,
      unitLabel: '°C',
      solution: `${dropK} °C`,
      explain: `A change of 1 K equals a change of 1 °C. ΔT = ${startK} − ${startK - dropK} = ${dropK} K = ${dropK} °C.`,
      hint: 'The size of a kelvin and a Celsius degree is the same.',
    });
  },
  () => {
    const c = randomInt(-30, 60);
    const k = randomInt(250, 380);
    const celsiusWarm = c + 273.15 > k;
    return choice({
      unit: U[1],
      prompt: `Which is warmer: <span class="mono">${c} °C</span> or <span class="mono">${k} K</span>?`,
      correct: celsiusWarm ? `${c} °C` : `${k} K`,
      wrong: [celsiusWarm ? `${k} K` : `${c} °C`, 'They are the same temperature', 'You cannot compare °C and K'],
      explain: `Convert first: ${c} °C = ${(c + 273.15).toFixed(2)} K. Compare that with ${k} K, so ${celsiusWarm ? `${c} °C` : `${k} K`} is warmer.`,
      hint: 'Convert both values into kelvin before you compare.',
    });
  },
  () => {
    const start = randomInt(-20, 40);
    const rise = randomInt(5, 60);
    const finalC = start + rise;
    const value = Number((finalC + 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A sample starts at <span class="mono">${start} °C</span> and is heated by <span class="mono">${rise} °C</span>. What is its final temperature in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `Final Celsius temperature = ${start} + ${rise} = ${finalC} °C. Then K = ${finalC} + 273.15 = ${value} K.`,
      hint: 'Add the rise first, then convert the final temperature.',
    });
  },
  () => {
    const startK = randomInt(300, 600);
    const drop = randomInt(10, 100);
    const finalK = startK - drop;
    const value = Number((finalK - 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A gas starts at <span class="mono">${startK} K</span> and cools by <span class="mono">${drop} K</span>. What is its final temperature in degrees Celsius?`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value} °C`,
      explain: `Final kelvin temperature = ${startK} − ${drop} = ${finalK} K. Then °C = ${finalK} − 273.15 = ${value} °C.`,
      hint: 'Subtract the drop first, then convert the final temperature.',
    });
  },
  () => {
    const finalK = randomInt(280, 500);
    const rise = randomInt(5, 80);
    const finalC = Number((finalK - 273.15).toFixed(2));
    const value = Number((finalC - rise).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A sample is heated by <span class="mono">${rise} °C</span> and reaches <span class="mono">${finalK} K</span>. What was its starting temperature in degrees Celsius?`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value} °C`,
      explain: `Convert the final temperature: ${finalK} − 273.15 = ${finalC} °C. Subtract the rise: ${finalC} − ${rise} = ${value} °C.`,
      hint: 'Convert the final temperature to °C, then subtract the rise.',
    });
  },
  () => {
    const finalC = randomInt(-20, 60);
    const drop = randomInt(5, 80);
    const initialC = finalC + drop;
    const value = Number((initialC + 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A gas cools by <span class="mono">${drop} °C</span> and ends at <span class="mono">${finalC} °C</span>. What was its starting temperature in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `Starting Celsius temperature = ${finalC} + ${drop} = ${initialC} °C. Then K = ${initialC} + 273.15 = ${value} K.`,
      hint: 'Add the drop back first, then convert to kelvin.',
    });
  },
  () => {
    const start = randomInt(-20, 50);
    const drop = randomInt(10, 80);
    const startK = Number((start + 273.15).toFixed(2));
    const value = Number((startK - drop).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A sample starts at <span class="mono">${start} °C</span> and cools by <span class="mono">${drop} K</span>. What is its final temperature in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `Convert the start: ${start} + 273.15 = ${startK} K. Subtract the drop: ${startK} − ${drop} = ${value} K.`,
      hint: 'Convert the start to kelvin first, then subtract the kelvin drop.',
    });
  },
  () => {
    const startK = randomInt(250, 500);
    const rise = randomInt(10, 80);
    const value = Number((startK + rise - 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A gas starts at <span class="mono">${startK} K</span> and warms by <span class="mono">${rise} °C</span>. What is its final temperature in degrees Celsius?`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value} °C`,
      explain: `A change of ${rise} °C is a change of ${rise} K, so the final kelvin temperature is ${startK} + ${rise} = ${startK + rise} K. Then °C = ${startK + rise} − 273.15 = ${value} °C.`,
      hint: 'The Celsius rise and the kelvin rise have the same size.',
    });
  },
  () => {
    const c = randomInt(-50, 100);
    const k = randomInt(200, 500);
    const value = Number(Math.abs(c + 273.15 - k).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `One thermometer reads <span class="mono">${c} °C</span> and another reads <span class="mono">${k} K</span>. What is the difference between the two temperatures in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `Convert the Celsius reading: ${c} °C = ${(c + 273.15).toFixed(2)} K. Difference = |${(c + 273.15).toFixed(2)} − ${k}| = ${value} K.`,
      hint: 'Convert the Celsius reading to kelvin, then subtract.',
    });
  },
], [
  'c-to-k', 'k-to-c', 'warming-range', 'cooling-range', 'compare-warmer',
  'final-k-from-c-rise', 'final-c-from-k-drop', 'initial-c-from-final-k-rise',
  'initial-k-from-final-c-drop', 'final-k-from-c-drop', 'final-c-from-k-rise',
  'difference-c-k',
]);

const thermalHard = tagMakers('thermal-hard', [
  () => {
    const c = Number((randomInt(-1500, 5000) / 10).toFixed(1));
    const value = Number((c + 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `Convert <span class="mono">${c} °C</span> to kelvin. Keep the decimal places.`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value.toFixed(2)} K`,
      explain: `K = °C + 273.15 → ${c} + 273.15 = ${value.toFixed(2)} K. The decimal places of the Celsius value carry over.`,
      hint: 'K = °C + 273.15',
    });
  },
  () => {
    const k = Number((randomInt(1000, 8000) / 10).toFixed(1));
    const value = Number((k - 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `Convert <span class="mono">${k} K</span> to degrees Celsius. Keep the decimal places.`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value.toFixed(2)} °C`,
      explain: `°C = K − 273.15 → ${k} − 273.15 = ${value.toFixed(2)} °C.`,
      hint: '°C = K − 273.15',
    });
  },
  () => {
    const start = randomInt(-40, 120);
    const rise = randomInt(5, 90);
    return numeric({
      unit: U[1],
      prompt: `A sample is warmed from <span class="mono">${start} °C</span> to <span class="mono">${start + rise} °C</span>. What is the change in temperature in kelvin?`,
      value: rise,
      tolerance: 0.01,
      unitLabel: 'K',
      solution: `${rise} K`,
      explain: `A change of 1 °C is the same size as a change of 1 K. ΔT = ${start + rise} − ${start} = ${rise} °C, so ΔT = ${rise} K. You do not add 273.15 to a temperature change.`,
      hint: 'Temperature changes are the same size in °C and K.',
    });
  },
  () => {
    const startK = randomInt(250, 500);
    const dropK = randomInt(10, 120);
    return numeric({
      unit: U[1],
      prompt: `A gas cools from <span class="mono">${startK} K</span> to <span class="mono">${startK - dropK} K</span>. What is the change in temperature in degrees Celsius?`,
      value: dropK,
      tolerance: 0.01,
      unitLabel: '°C',
      solution: `${dropK} °C`,
      explain: `A change of 1 K equals a change of 1 °C. ΔT = ${startK} − ${startK - dropK} = ${dropK} K = ${dropK} °C.`,
      hint: 'The size of a kelvin and a Celsius degree is the same.',
    });
  },
  () => {
    const c = randomInt(-30, 60);
    const k = randomInt(250, 380);
    const celsiusWarm = c + 273.15 > k;
    return choice({
      unit: U[1],
      prompt: `Which is warmer: <span class="mono">${c} °C</span> or <span class="mono">${k} K</span>?`,
      correct: celsiusWarm ? `${c} °C` : `${k} K`,
      wrong: [celsiusWarm ? `${k} K` : `${c} °C`, 'They are the same temperature', 'You cannot compare °C and K'],
      explain: `Convert first: ${c} °C = ${(c + 273.15).toFixed(2)} K. Compare that with ${k} K, so ${celsiusWarm ? `${c} °C` : `${k} K`} is warmer.`,
      hint: 'Convert both values into kelvin before you compare.',
    });
  },
  () => {
    const finalK = Number((randomInt(2800, 5000) / 10).toFixed(1));
    const rise = Number((randomInt(50, 800) / 10).toFixed(1));
    const finalC = Number((finalK - 273.15).toFixed(2));
    const value = Number((finalC - rise).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A sample is heated by <span class="mono">${rise} °C</span> and reaches <span class="mono">${finalK} K</span>. What was its starting temperature in degrees Celsius?`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value} °C`,
      explain: `Convert the final temperature: ${finalK} − 273.15 = ${finalC} °C. Subtract the rise: ${finalC} − ${rise} = ${value} °C.`,
      hint: 'Convert first, then subtract the Celsius rise.',
    });
  },
  () => {
    const finalC = Number((randomInt(-200, 600) / 10).toFixed(1));
    const drop = Number((randomInt(50, 800) / 10).toFixed(1));
    const initialC = Number((finalC + drop).toFixed(1));
    const value = Number((initialC + 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A gas cools by <span class="mono">${drop} °C</span> and ends at <span class="mono">${finalC} °C</span>. What was its starting temperature in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `Starting Celsius temperature = ${finalC} + ${drop} = ${initialC} °C. Then K = ${initialC} + 273.15 = ${value} K.`,
      hint: 'Add the drop back first, then convert to kelvin.',
    });
  },
  () => {
    const start = Number((randomInt(-200, 600) / 10).toFixed(1));
    const drop = Number((randomInt(100, 800) / 10).toFixed(1));
    const startK = Number((start + 273.15).toFixed(2));
    const value = Number((startK - drop).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A sample starts at <span class="mono">${start} °C</span> and cools by <span class="mono">${drop} K</span>. What is its final temperature in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `Convert the start: ${start} + 273.15 = ${startK} K. Subtract the drop: ${startK} − ${drop} = ${value} K.`,
      hint: 'Convert the start to kelvin, then subtract the kelvin drop.',
    });
  },
  () => {
    const startK = Number((randomInt(2500, 6000) / 10).toFixed(1));
    const rise = Number((randomInt(50, 800) / 10).toFixed(1));
    const finalK = Number((startK + rise).toFixed(2));
    const value = Number((finalK - 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A gas starts at <span class="mono">${startK} K</span> and warms by <span class="mono">${rise} °C</span>. What is its final temperature in degrees Celsius?`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value} °C`,
      explain: `A ${rise} °C rise is a ${rise} K rise. Final kelvin = ${startK} + ${rise} = ${finalK} K. Then °C = ${finalK} − 273.15 = ${value} °C.`,
      hint: 'Add the rise in kelvin, then convert.',
    });
  },
  () => {
    const start = Number((randomInt(-200, 600) / 10).toFixed(1));
    const rise = Number((randomInt(50, 800) / 10).toFixed(1));
    const finalC = Number((start + rise).toFixed(1));
    const value = Number((finalC + 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A sample starts at <span class="mono">${start} °C</span> and is heated by <span class="mono">${rise} °C</span>. What is its final temperature in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value.toFixed(2)} K`,
      explain: `First find the final Celsius temperature: ${start} + ${rise} = ${finalC} °C. Then K = ${finalC} + 273.15 = ${value.toFixed(2)} K.`,
      hint: 'Add the rise first, then convert the final temperature.',
    });
  },
  () => {
    const startK = Number((randomInt(3000, 6000) / 10).toFixed(1));
    const drop = Number((randomInt(20, 1200) / 10).toFixed(1));
    const finalK = Number((startK - drop).toFixed(1));
    const value = Number((finalK - 273.15).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A gas starts at <span class="mono">${startK} K</span> and cools by <span class="mono">${drop} K</span>. What is its final temperature in degrees Celsius?`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value.toFixed(2)} °C`,
      explain: `First find the final kelvin temperature: ${startK} − ${drop} = ${finalK} K. Then °C = ${finalK} − 273.15 = ${value.toFixed(2)} °C.`,
      hint: 'Subtract the drop first, then convert the final temperature.',
    });
  },
  () => {
    const c = Number((randomInt(-500, 1000) / 10).toFixed(1));
    const k = Number((randomInt(2000, 5000) / 10).toFixed(1));
    const value = Number(Math.abs(c + 273.15 - k).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `One thermometer reads <span class="mono">${c} °C</span> and another reads <span class="mono">${k} K</span>. What is the difference between the two temperatures in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `Convert the Celsius reading: ${c} °C = ${(c + 273.15).toFixed(2)} K. Difference = |${(c + 273.15).toFixed(2)} − ${k}| = ${value} K.`,
      hint: 'Convert the Celsius reading to kelvin, then subtract.',
    });
  },
  () => {
    const start = Number((randomInt(-200, 600) / 10).toFixed(1));
    const rise = Number((randomInt(50, 800) / 10).toFixed(1));
    const value = Number((start + rise).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A sample starts at <span class="mono">${start} °C</span> and warms by <span class="mono">${rise} K</span>. What is its final temperature in degrees Celsius?`,
      value,
      tolerance: 0.05,
      unitLabel: '°C',
      solution: `${value} °C`,
      explain: `A ${rise} K rise is a ${rise} °C rise, so the final temperature is ${start} + ${rise} = ${value} °C. The 273.15 offset is not needed for a change.`,
      hint: 'A kelvin change and a Celsius change have the same size.',
    });
  },
  () => {
    const startK = Number((randomInt(3000, 6000) / 10).toFixed(1));
    const drop = Number((randomInt(50, 800) / 10).toFixed(1));
    const value = Number((startK - drop).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A gas starts at <span class="mono">${startK} K</span> and cools by <span class="mono">${drop} °C</span>. What is its final temperature in kelvin?`,
      value,
      tolerance: 0.05,
      unitLabel: 'K',
      solution: `${value} K`,
      explain: `A ${drop} °C fall is a ${drop} K fall, so the final temperature is ${startK} − ${drop} = ${value} K. The offset is not needed for a change.`,
      hint: 'A Celsius change and a kelvin change have the same size.',
    });
  },
], [
  'c-to-k', 'k-to-c', 'warming-range', 'cooling-range', 'compare-warmer',
  'initial-c-from-final-k-rise', 'initial-k-from-final-c-drop', 'final-k-from-c-drop',
  'final-c-from-k-rise', 'final-k-from-c-rise', 'final-c-from-k-drop', 'difference-c-k',
  'final-c-from-c-rise-k', 'final-k-from-k-drop-c',
]);

export function thermalQuestions(count = 10, difficulty = 'normal', sample = false) {
  const hard = difficulty === 'hard';
  const makers = hard ? thermalHard : thermalNormal;
  if (sample) return drawSample(count, () => pick(makers)());
  return drawUnique(hard ? 'thermal:hard' : 'thermal', count, () => pick(makers)());
}

const massNormal = tagMakers('mass-normal', [
  () => {
    const total = randomInt(24, 78);
    const solid = randomInt(5, total - 8);
    const gas = total - solid;
    return numeric({
      unit: U[1],
      prompt: `A ${total}.0 g sample of a compound decomposes into ${solid}.0 g of solid and a gas. What is the mass of the gas?`,
      value: gas,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${gas}.0 g`,
      explain: `Mass is conserved. ${total}.0 g reactants = ${solid}.0 g solid + gas, so gas = ${total}.0 − ${solid}.0 = ${gas}.0 g.`,
      hint: 'Total mass in = total mass out.',
    });
  },
  () => {
    const a = randomInt(2, 12);
    const b = a * 8;
    return numeric({
      unit: U[1],
      prompt: `<span class="mono">${a}.0 g</span> of hydrogen burns completely in <span class="mono">${b}.0 g</span> of oxygen to form water only. What mass of water forms?`,
      value: a + b,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${a + b}.0 g`,
      explain: `2 H₂ + O₂ → 2 H₂O. ${a}.0 g of H₂ reacts exactly with ${b}.0 g of O₂ (a 1 : 8 mass ratio), so the water formed has mass ${a}.0 + ${b}.0 = ${a + b}.0 g.`,
    });
  },
  () => {
    const known = randomInt(2, 16) * 3;
    const oxygen = (known * 2) / 3;
    const product = known + oxygen;
    return numeric({
      unit: U[1],
      prompt: `Magnesium burns in oxygen to make <span class="mono">${product}.0 g</span> of magnesium oxide. If <span class="mono">${known}.0 g</span> of magnesium was used, what mass of oxygen reacted?`,
      value: oxygen,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${oxygen}.0 g`,
      explain: `Reactants = products: 2 Mg + O₂ → 2 MgO. Using the approximate 3 : 2 : 5 mass ratio (Mg : O₂ : MgO), ${known}.0 g Mg reacts with ${oxygen}.0 g O₂ to make ${product}.0 g MgO.`,
    });
  },
  () => {
    const initial = randomInt(30, 80);
    const left = randomInt(2, 10);
    const product = randomInt(10, initial - left - 4);
    const escaped = initial - left - product;
    return numeric({
      unit: U[1],
      prompt: `A sealed reaction vessel starts with <span class="mono">${initial}.0 g</span> of reactants. When the reaction stops, <span class="mono">${left}.0 g</span> of reactant is left over and <span class="mono">${product}.0 g</span> of solid product has formed. What mass of gas was produced?`,
      value: escaped,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${escaped}.0 g`,
      explain: `All the mass is still in the vessel: gas = ${initial}.0 − ${left}.0 − ${product}.0 = ${escaped}.0 g.`,
    });
  },
  () => {
    const total = randomInt(40, 96);
    const oxygen = randomInt(10, total - 12);
    return numeric({
      unit: U[1],
      prompt: 'A sample of mercury(II) oxide is heated and completely decomposes into liquid mercury and oxygen gas. The total mass of the products is chosen to be ' + `<span class="mono">${total}.0 g</span>. If <span class="mono">${oxygen}.0 g</span> of oxygen forms, what mass of mercury forms?`,
      value: total - oxygen,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${total - oxygen}.0 g`,
      explain: `Mass is conserved: mercury = ${total}.0 − ${oxygen}.0 = ${total - oxygen}.0 g.`,
    });
  },
  () => {
    const sample = randomInt(40, 120);
    const solid = randomInt(10, sample - 10);
    const gas = sample - solid;
    return numeric({
      unit: U[1],
      prompt: `A <span class="mono">${sample}.0 g</span> sample of calcium carbonate is heated. It decomposes into <span class="mono">${solid}.0 g</span> of calcium oxide and carbon dioxide. What mass of carbon dioxide forms?`,
      value: gas,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${gas}.0 g`,
      explain: `Mass is conserved: CO₂ = ${sample}.0 − ${solid}.0 = ${gas}.0 g. CaCO₃ → CaO + CO₂.`,
      hint: 'The gas is the mass that is not in the solid product.',
    });
  },
  () => {
    const iron = randomInt(10, 50);
    const oxygen = randomInt(3, 20);
    const rust = iron + oxygen;
    return numeric({
      unit: U[1],
      prompt: `When <span class="mono">${iron}.0 g</span> of iron rusts completely, it forms <span class="mono">${rust}.0 g</span> of rust. What mass of oxygen joined the iron?`,
      value: oxygen,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${oxygen}.0 g`,
      explain: `The rust is iron plus oxygen. Oxygen = ${rust}.0 − ${iron}.0 = ${oxygen}.0 g.`,
      hint: 'The gain in mass is the oxygen that joined.',
    });
  },
  () => {
    const carbon = randomInt(1, 8) * 12;
    const oxygen = (carbon * 8) / 3;
    const product = carbon + oxygen;
    return numeric({
      unit: U[1],
      prompt: `<span class="mono">${carbon}.0 g</span> of carbon burns completely in <span class="mono">${oxygen}.0 g</span> of oxygen to form carbon dioxide only. What mass of carbon dioxide forms?`,
      value: product,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${product}.0 g`,
      explain: `C + O₂ → CO₂. The masses follow 12 : 32 : 44, so ${carbon}.0 + ${oxygen}.0 = ${product}.0 g.`,
      hint: 'All the carbon and oxygen end up in the carbon dioxide.',
    });
  },
  () => {
    const silver = randomInt(30, 80);
    const chloride = randomInt(20, 60);
    const precipitate = randomInt(10, Math.min(silver + chloride - 10, 60));
    const solution = silver + chloride - precipitate;
    return numeric({
      unit: U[1],
      prompt: `<span class="mono">${silver}.0 g</span> of silver nitrate solution reacts with <span class="mono">${chloride}.0 g</span> of sodium chloride solution. The precipitate has a mass of <span class="mono">${precipitate}.0 g</span>. What is the mass of the remaining solution?`,
      value: solution,
      tolerance: 0.15,
      unitLabel: 'g',
      solution: `${solution}.0 g`,
      explain: `Total mass = ${silver}.0 + ${chloride}.0 = ${silver + chloride}.0 g. The remaining solution = ${silver + chloride}.0 − ${precipitate}.0 = ${solution}.0 g.`,
      hint: 'Add the two solutions, then subtract the precipitate.',
    });
  },
  () => {
    const total = randomInt(20, 60);
    const solid = randomInt(5, total - 5);
    const gas = total - solid;
    return choice({
      unit: U[1],
      prompt: `A <span class="mono">${total}.0 g</span> sample decomposes into <span class="mono">${solid}.0 g</span> of solid and a gas. Which mass of gas is possible?`,
      correct: `${gas}.0 g`,
      wrong: ['0.0 g', `${total}.0 g`, `${total + gas}.0 g`],
      explain: `Mass is conserved: ${total}.0 g in = ${solid}.0 g solid + gas, so the gas must be ${gas}.0 g.`,
      hint: 'The products must add up to the starting mass.',
    });
  },
], [
  'decomposition-gas', 'hydrogen-combustion', 'magnesium-combustion', 'vessel-gas',
  'mercury-oxide', 'carbonate', 'rust', 'carbon-combustion', 'precipitate-solution',
  'conservation-choice',
]);

const massHard = tagMakers('mass-hard', [
  () => {
    const solid = Number((randomInt(60, 300) / 10).toFixed(1));
    const liquid = Number((randomInt(20, 150) / 10).toFixed(1));
    const gas = Number((randomInt(50, 400) / 10).toFixed(1));
    const total = Number((solid + liquid + gas).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `A <span class="mono">${total} g</span> sample decomposes completely into <span class="mono">${solid} g</span> of solid, <span class="mono">${liquid} g</span> of liquid and a gas. What is the mass of the gas?`,
      value: gas,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${gas} g`,
      explain: `Mass is conserved: gas = ${total} − ${solid} − ${liquid} = ${gas} g.`,
      hint: 'Subtract both product masses from the starting mass.',
    });
  },
  () => {
    const metal = pick([3.0, 6.0, 9.0, 12.0, 15.0, 18.0, 21.0, 24.0]);
    const oxygen = Number(((metal * 2) / 3).toFixed(1));
    const oxide = Number((metal + oxygen).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `When <span class="mono">${metal} g</span> of magnesium burns in oxygen, <span class="mono">${oxide} g</span> of magnesium oxide forms. What mass of oxygen reacted?`,
      value: oxygen,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${oxygen} g`,
      explain: `2 Mg + O₂ → 2 MgO uses a 3 : 2 : 5 mass ratio (Mg : O₂ : MgO). ${metal} g Mg reacts with ${oxygen} g O₂ to make ${oxide} g MgO.`,
      hint: 'The product is the metal plus the oxygen it gained.',
    });
  },
  () => {
    const hydrate = Number((randomInt(400, 900) / 10).toFixed(1));
    const dry = Number((hydrate - randomInt(20, 200) / 10).toFixed(1));
    const water = Number((hydrate - dry).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `A hydrate has a mass of <span class="mono">${hydrate} g</span>. Strong heating leaves <span class="mono">${dry} g</span> of anhydrous salt. What mass of water was driven off?`,
      value: water,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${water} g`,
      explain: `Water lost = ${hydrate} − ${dry} = ${water} g. The anhydrous salt is the same substance without its water.`,
      hint: 'The missing mass is the water that left.',
    });
  },
  () => {
    const methane = Number((randomInt(4, 20) * 0.4).toFixed(1));
    const oxygen = Number((methane * 4).toFixed(1));
    const carbonDioxide = Number((methane * 2.75).toFixed(1));
    const water = Number((methane * 2.25).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `<span class="mono">${methane} g</span> of methane burns completely in <span class="mono">${oxygen} g</span> of oxygen to form carbon dioxide and water only. If <span class="mono">${carbonDioxide} g</span> of carbon dioxide forms, what mass of water forms?`,
      value: water,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${water} g`,
      explain: `CH₄ + 2 O₂ → CO₂ + 2 H₂O. The reacting masses follow 16 : 64 : 44 : 36, so water = 2.25 × ${methane} = ${water} g.`,
      hint: 'Use the reacting mass ratio 16 : 64 : 44 : 36.',
    });
  },
  () => {
    const solid = Number((randomInt(200, 600) / 10).toFixed(1));
    const left = Number((randomInt(10, 100) / 10).toFixed(1));
    const gas = Number((randomInt(50, 300) / 10).toFixed(1));
    const total = Number((solid + left + gas).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `A flask holds <span class="mono">${total} g</span> of reacting mixture. After heating, <span class="mono">${left} g</span> of unreacted solid remains and <span class="mono">${solid} g</span> of carbonate forms. The rest leaves as carbon dioxide. What mass of carbon dioxide escaped?`,
      value: gas,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${gas} g`,
      explain: `Carbon dioxide = ${total} − ${solid} − ${left} = ${gas} g.`,
      hint: 'The flask is open at the top, but mass is still conserved.',
    });
  },
  () => {
    const sample = Number((randomInt(600, 1500) / 10).toFixed(1));
    const solid = Number((sample - randomInt(100, 500) / 10).toFixed(1));
    const gas = Number((sample - solid).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `A <span class="mono">${sample} g</span> sample of calcium carbonate is heated. It leaves <span class="mono">${solid} g</span> of calcium oxide and carbon dioxide. What mass of carbon dioxide forms?`,
      value: gas,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${gas} g`,
      explain: `CaCO₃ → CaO + CO₂. Carbon dioxide = ${sample} − ${solid} = ${gas} g.`,
      hint: 'The missing mass left as a gas.',
    });
  },
  () => {
    const iron = Number((randomInt(100, 600) / 10).toFixed(1));
    const oxygen = Number((randomInt(30, 200) / 10).toFixed(1));
    const rust = Number((iron + oxygen).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `When <span class="mono">${iron} g</span> of iron rusts completely, it forms <span class="mono">${rust} g</span> of rust. What mass of oxygen joined the iron?`,
      value: oxygen,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${oxygen} g`,
      explain: `Rust is iron plus oxygen. Oxygen = ${rust} − ${iron} = ${oxygen} g.`,
      hint: 'The mass gained is the oxygen that joined.',
    });
  },
  () => {
    const carbon = randomInt(2, 12) * 12;
    const oxygen = (carbon * 8) / 3;
    const product = carbon + oxygen;
    return numeric({
      unit: U[1],
      prompt: `<span class="mono">${carbon} g</span> of carbon burns completely in <span class="mono">${oxygen} g</span> of oxygen to form carbon dioxide only. What mass of carbon dioxide forms?`,
      value: product,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${product} g`,
      explain: `C + O₂ → CO₂ follows 12 : 32 : 44 by mass. ${carbon} g C plus ${oxygen} g O₂ makes ${product} g CO₂.`,
      hint: 'Add the two reacting masses.',
    });
  },
  () => {
    const silver = Number((randomInt(300, 800) / 10).toFixed(1));
    const chloride = Number((randomInt(200, 600) / 10).toFixed(1));
    const precipitate = Number((randomInt(100, 600) / 10).toFixed(1));
    const solution = Number((silver + chloride - precipitate).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `<span class="mono">${silver} g</span> of silver nitrate solution reacts with <span class="mono">${chloride} g</span> of sodium chloride solution. The precipitate has a mass of <span class="mono">${precipitate} g</span>. What is the mass of the remaining solution?`,
      value: solution,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${solution} g`,
      explain: `Total mass = ${silver} + ${chloride} = ${Number((silver + chloride).toFixed(1))} g. Remaining solution = ${Number((silver + chloride).toFixed(1))} − ${precipitate} = ${solution} g.`,
      hint: 'The precipitate leaves the solution, so subtract it.',
    });
  },
  () => {
    const sample = Number((randomInt(500, 1200) / 10).toFixed(1));
    const solid = Number((sample - randomInt(100, 400) / 10).toFixed(1));
    const escaped = Number((sample - solid).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `A <span class="mono">${sample} g</span> sample of sodium bicarbonate is heated. It leaves <span class="mono">${solid} g</span> of sodium carbonate. Carbon dioxide and water escape. What total mass of gas and water escaped?`,
      value: escaped,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${escaped} g`,
      explain: `Mass is conserved: escaped mass = ${sample} − ${solid} = ${escaped} g.`,
      hint: 'The missing mass is the gas and water that left.',
    });
  },
  () => {
    const oxygen = pick([2.0, 4.0, 6.0, 8.0]);
    const metal = Number((oxygen * 1.5).toFixed(1));
    const oxide = Number((metal + oxygen).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `When magnesium burns in oxygen, <span class="mono">${oxygen} g</span> of oxygen reacts to make <span class="mono">${oxide} g</span> of magnesium oxide. What mass of magnesium reacted?`,
      value: metal,
      tolerance: 0.06,
      unitLabel: 'g',
      solution: `${metal} g`,
      explain: `2 Mg + O₂ → 2 MgO follows 3 : 2 : 5 by mass. Magnesium = ${oxide} − ${oxygen} = ${metal} g.`,
      hint: 'The metal is the product minus the oxygen.',
    });
  },
  () => {
    const sample = randomInt(5, 12) * 10;
    const percent = randomInt(10, 40);
    const gas = Number(((sample * percent) / 100).toFixed(1));
    const value = Number(((gas / sample) * 100).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `A <span class="mono">${sample} g</span> sample loses <span class="mono">${gas} g</span> of gas on heating. What percentage of the original mass was gas?`,
      value,
      tolerance: 0.2,
      unitLabel: '%',
      solution: `${value}%`,
      explain: `Percentage = (${gas} ÷ ${sample}) × 100 = ${value}%.`,
      hint: 'Divide the gas mass by the starting mass, then multiply by 100.',
    });
  },
], [
  'three-product', 'magnesium-combustion', 'hydrate', 'methane-combustion',
  'vessel-carbonate', 'carbonate', 'rust', 'carbon-combustion', 'precipitate-solution',
  'baking-soda', 'reverse-magnesium', 'percent-gas',
]);

export function massQuestions(count = 8, difficulty = 'normal', sample = false) {
  const hard = difficulty === 'hard';
  const makers = hard ? massHard : massNormal;
  if (sample) return drawSample(count, () => pick(makers)());
  return drawUnique(hard ? 'mass:hard' : 'mass', count, () => pick(makers)());
}

const MATERIALS = [
  { name: 'aluminum', d: 2.70 },
  { name: 'iron', d: 7.87 },
  { name: 'copper', d: 8.96 },
  { name: 'lead', d: 11.3 },
  { name: 'gold', d: 19.3 },
  { name: 'ethanol', d: 0.789 },
  { name: 'silver', d: 10.5 },
  { name: 'zinc', d: 7.14 },
  { name: 'titanium', d: 4.51 },
  { name: 'nickel', d: 8.90 },
  { name: 'tin', d: 7.31 },
  { name: 'magnesium', d: 1.74 },
];

const densityNormal = tagMakers('density-normal', [
  () => {
    const mat = pick(MATERIALS);
    const v = randomInt(5, 42);
    const m = Number((mat.d * v).toFixed(1));
    const actual = Number((m / v).toFixed(3));
    return numeric({
      unit: U[1],
      prompt: `A <span class="mono">${m} g</span> block of ${mat.name} has a volume of <span class="mono">${v} cm³</span>. What is its density?`,
      value: actual,
      tolerance: autoTol(actual, 0.025),
      unitLabel: 'g/cm³',
      solution: `${actual} g/cm³`,
      explain: `d = m / V = ${m} g ÷ ${v} cm³ ≈ ${actual} g/cm³.`,
      hint: 'd = m / V',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const v = randomInt(6, 40);
    const m = Number((mat.d * v).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `What is the mass of <span class="mono">${v} cm³</span> of ${mat.name}? Its density is <span class="mono">${mat.d} g/cm³</span>.`,
      value: m,
      tolerance: autoTol(m, 0.02),
      unitLabel: 'g',
      solution: `${m} g`,
      explain: `m = d × V = ${mat.d} × ${v} ≈ ${m} g.`,
      hint: 'm = d × V',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const v = randomInt(4, 26);
    const m = Number((mat.d * v).toFixed(1));
    const actual = Number((m / mat.d).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `What volume does <span class="mono">${m} g</span> of ${mat.name} occupy? Its density is <span class="mono">${mat.d} g/cm³</span>.`,
      value: actual,
      tolerance: Math.max(actual * 0.02, 0.1),
      unitLabel: 'cm³',
      solution: `${actual} cm³`,
      explain: `V = m / d = ${m} ÷ ${mat.d} ≈ ${actual} cm³.`,
      hint: 'V = m / d',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const v = randomInt(5, 40);
    const m = Number((mat.d * v).toFixed(1));
    const actual = Number((m / v).toFixed(2));
    const others = shuffle(MATERIALS.filter((x) => x.name !== mat.name)).slice(0, 3);
    return choice({
      unit: U[1],
      prompt: `A metal block has a mass of <span class="mono">${m} g</span> and a volume of <span class="mono">${v} cm³</span>. Which metal is it most likely to be?`,
      correct: mat.name,
      wrong: others.map((x) => x.name),
      explain: `d = m / V = ${m} ÷ ${v} ≈ ${actual} g/cm³, which matches ${mat.name} (${mat.d} g/cm³).`,
      hint: 'Calculate the density, then compare it with the metals.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const a = randomInt(2, 8);
    const b = randomInt(2, 8);
    const c = randomInt(2, 8);
    const volume = a * b * c;
    const m = Number((mat.d * volume).toFixed(1));
    const actual = Number((m / volume).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A rectangular block of ${mat.name} measures <span class="mono">${a} cm × ${b} cm × ${c} cm</span>. Its mass is <span class="mono">${m} g</span>. What is its density?`,
      value: actual,
      tolerance: autoTol(actual, 0.025),
      unitLabel: 'g/cm³',
      solution: `${actual} g/cm³`,
      explain: `Volume = ${a} × ${b} × ${c} = ${volume} cm³. d = ${m} ÷ ${volume} ≈ ${actual} g/cm³.`,
      hint: 'Find the volume of the block first.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const v1 = randomInt(20, 50);
    const v2 = v1 + randomInt(5, 30);
    const volume = v2 - v1;
    const m = Number((mat.d * volume).toFixed(1));
    const actual = Number((m / volume).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `A metal sample has a mass of <span class="mono">${m} g</span>. It is lowered into a graduated cylinder and the water level rises from <span class="mono">${v1} mL</span> to <span class="mono">${v2} mL</span>. What is its density?`,
      value: actual,
      tolerance: autoTol(actual, 0.025),
      unitLabel: 'g/cm³',
      solution: `${actual} g/cm³`,
      explain: `The sample displaces ${v2} − ${v1} = ${volume} mL, so V = ${volume} cm³. d = ${m} ÷ ${volume} ≈ ${actual} g/cm³.`,
      hint: 'The water level rise is the volume of the metal.',
    });
  },
  () => {
    const a = pick(MATERIALS);
    const b = pick(MATERIALS.filter((x) => x.name !== a.name));
    const va = randomInt(10, 40);
    const vb = randomInt(10, 40);
    const ma = Number((a.d * va).toFixed(1));
    const mb = Number((b.d * vb).toFixed(1));
    const da = ma / va;
    const db = mb / vb;
    const aDenser = da > db;
    return choice({
      unit: U[1],
      prompt: `Block A has a mass of <span class="mono">${ma} g</span> and a volume of <span class="mono">${va} cm³</span>. Block B has a mass of <span class="mono">${mb} g</span> and a volume of <span class="mono">${vb} cm³</span>. Which block has the greater density?`,
      correct: aDenser ? 'Block A' : 'Block B',
      wrong: [aDenser ? 'Block B' : 'Block A', 'They have the same density', 'You cannot compare them without the material names'],
      explain: `dA = ${ma} ÷ ${va} ≈ ${da.toFixed(2)} g/cm³ and dB = ${mb} ÷ ${vb} ≈ ${db.toFixed(2)} g/cm³, so ${aDenser ? 'Block A' : 'Block B'} is denser.`,
      hint: 'Calculate each density, then compare them.',
    });
  },
  () => {
    const floats = Math.random() < 0.5;
    const d = floats
      ? Number((randomInt(40, 95) / 100).toFixed(2))
      : Number((randomInt(120, 790) / 100).toFixed(2));
    return choice({
      unit: U[1],
      prompt: `A block has a density of <span class="mono">${d} g/cm³</span>. Will it float in water? The density of water is <span class="mono">1.00 g/cm³</span>.`,
      correct: floats ? 'Yes' : 'No',
      wrong: [floats ? 'No' : 'Yes', 'Only if the block is hollow', 'Water density does not affect floating'],
      explain: `An object floats when its density is less than the liquid's density. ${d} g/cm³ is ${floats ? 'less' : 'greater'} than 1.00 g/cm³, so it ${floats ? 'floats' : 'sinks'}.`,
      hint: 'Compare the block density with 1.00 g/cm³.',
    });
  },
  () => {
    const a = pick(MATERIALS);
    const b = pick(MATERIALS.filter((x) => x.name !== a.name));
    const v = randomInt(5, 40);
    const heavier = a.d > b.d ? a : b;
    const lighter = a.d > b.d ? b : a;
    return choice({
      unit: U[1],
      prompt: `Blocks of ${a.name} and ${b.name} both have a volume of <span class="mono">${v} cm³</span>. Which block has the greater mass?`,
      correct: `The ${heavier.name} block`,
      wrong: [`The ${lighter.name} block`, 'They have the same mass', 'It depends on the shape of the blocks'],
      explain: `At equal volume, mass is proportional to density. ${heavier.name} has density ${heavier.d} g/cm³ and ${lighter.name} has ${lighter.d} g/cm³, so the ${heavier.name} block has more mass (about ${(heavier.d * v).toFixed(1)} g versus ${(lighter.d * v).toFixed(1)} g).`,
      hint: 'At the same volume, the denser material has more mass.',
    });
  },
  () => {
    const v1 = randomInt(20, 60);
    const rise = randomInt(5, 40);
    const v2 = v1 + rise;
    return numeric({
      unit: U[1],
      prompt: `A graduated cylinder reads <span class="mono">${v1} mL</span>. A metal sample is added and the level reads <span class="mono">${v2} mL</span>. What is the volume of the sample?`,
      value: rise,
      tolerance: 0.1,
      unitLabel: 'cm³',
      solution: `${rise} cm³`,
      explain: `Volume by displacement = ${v2} − ${v1} = ${rise} mL = ${rise} cm³.`,
      hint: 'Subtract the starting level from the final level.',
    });
  },
], [
  'density-from-mass-volume', 'mass-from-density-volume', 'volume-from-mass-density',
  'identify-material', 'block-density', 'displacement-density', 'compare-blocks',
  'float-check', 'equal-volume-mass', 'displacement-volume',
]);

const densityHard = tagMakers('density-hard', [
  () => {
    const mat = pick(MATERIALS);
    const a = randomInt(2, 9);
    const b = randomInt(2, 9);
    const c = randomInt(2, 9);
    const volume = a * b * c;
    const m = Number((mat.d * volume).toFixed(1));
    const actual = Number((m / volume).toFixed(3));
    return numeric({
      unit: U[1],
      prompt: `A rectangular block of ${mat.name} measures <span class="mono">${a} cm × ${b} cm × ${c} cm</span>. Its mass is <span class="mono">${m} g</span>. What is its density?`,
      value: actual,
      tolerance: autoTol(actual, 0.025),
      unitLabel: 'g/cm³',
      solution: `${actual} g/cm³`,
      explain: `Volume = ${a} × ${b} × ${c} = ${volume} cm³. Then d = m / V = ${m} ÷ ${volume} ≈ ${actual} g/cm³.`,
      hint: 'Find the volume of the block first.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const v1 = randomInt(20, 50);
    const v2 = v1 + randomInt(5, 30);
    const volume = v2 - v1;
    const m = Number((mat.d * volume).toFixed(1));
    const actual = Number((m / volume).toFixed(3));
    return numeric({
      unit: U[1],
      prompt: `A metal sample has a mass of <span class="mono">${m} g</span>. It is lowered into a graduated cylinder and the water level rises from <span class="mono">${v1} mL</span> to <span class="mono">${v2} mL</span>. What is its density?`,
      value: actual,
      tolerance: autoTol(actual, 0.025),
      unitLabel: 'g/cm³',
      solution: `${actual} g/cm³`,
      explain: `The sample displaces ${v2} − ${v1} = ${volume} mL, so V = ${volume} cm³. d = ${m} ÷ ${volume} ≈ ${actual} g/cm³.`,
      hint: 'The water level rise is the volume of the metal.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const side = randomInt(2, 6);
    const volume = side ** 3;
    const m = Number((mat.d * volume).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `A cube of ${mat.name} has a mass of <span class="mono">${m} g</span> and a density of <span class="mono">${mat.d} g/cm³</span>. What is the length of one side?`,
      value: side,
      tolerance: 0.01,
      unitLabel: 'cm',
      solution: `${side} cm`,
      explain: `V = m / d = ${m} ÷ ${mat.d} = ${volume} cm³. A cube with volume ${volume} cm³ has a side of ${side} cm.`,
      hint: 'Find the volume first, then take its cube root.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const v = randomInt(8, 30);
    const m = Number((mat.d * v).toFixed(1));
    const actual = Number((m / v).toFixed(2));
    const others = shuffle(MATERIALS.filter((x) => x.name !== mat.name)).slice(0, 3);
    return choice({
      unit: U[1],
      prompt: `A metal block has a mass of <span class="mono">${m} g</span> and a volume of <span class="mono">${v} cm³</span>. Which metal is it most likely to be?`,
      correct: mat.name,
      wrong: others.map((x) => x.name),
      explain: `d = ${m} ÷ ${v} ≈ ${actual} g/cm³, which matches ${mat.name} (${mat.d} g/cm³).`,
      hint: 'Calculate the density, then compare it with the densities of the metals.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const a = randomInt(2, 7);
    const b = randomInt(2, 7);
    const c = randomInt(2, 7);
    const volume = a * b * c;
    const m = Number((mat.d * volume).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `What is the mass of a ${mat.name} block that measures <span class="mono">${a} cm × ${b} cm × ${c} cm</span>? Its density is <span class="mono">${mat.d} g/cm³</span>.`,
      value: m,
      tolerance: autoTol(m, 0.02),
      unitLabel: 'g',
      solution: `${m} g`,
      explain: `V = ${a} × ${b} × ${c} = ${volume} cm³. m = d × V = ${mat.d} × ${volume} ≈ ${m} g.`,
      hint: 'Volume first, then mass.',
    });
  },
  () => {
    const a = pick(MATERIALS);
    const b = pick(MATERIALS.filter((x) => x.name !== a.name));
    const va = Number((randomInt(80, 300) / 10).toFixed(1));
    const vb = Number((randomInt(80, 300) / 10).toFixed(1));
    const ma = Number((a.d * va).toFixed(1));
    const mb = Number((b.d * vb).toFixed(1));
    const da = ma / va;
    const db = mb / vb;
    const aDenser = da > db;
    return choice({
      unit: U[1],
      prompt: `Block A has a mass of <span class="mono">${ma} g</span> and a volume of <span class="mono">${va} cm³</span>. Block B has a mass of <span class="mono">${mb} g</span> and a volume of <span class="mono">${vb} cm³</span>. Which block has the greater density?`,
      correct: aDenser ? 'Block A' : 'Block B',
      wrong: [aDenser ? 'Block B' : 'Block A', 'They have the same density', 'You cannot compare them without the material names'],
      explain: `dA = ${ma} ÷ ${va} ≈ ${da.toFixed(2)} g/cm³ and dB = ${mb} ÷ ${vb} ≈ ${db.toFixed(2)} g/cm³, so ${aDenser ? 'Block A' : 'Block B'} is denser.`,
      hint: 'Calculate each density, then compare them.',
    });
  },
  () => {
    const d = Number((randomInt(40, 95) / 100).toFixed(2));
    return choice({
      unit: U[1],
      prompt: `A block has a density of <span class="mono">${d} g/cm³</span>. Will it float in water? The density of water is <span class="mono">1.00 g/cm³</span>.`,
      correct: 'Yes',
      wrong: ['No', 'Only if the block is hollow', 'Water density does not affect floating'],
      explain: `An object floats when its density is less than the liquid's density. ${d} g/cm³ is less than 1.00 g/cm³, so it floats.`,
      hint: 'Compare the block density with 1.00 g/cm³.',
    });
  },
  () => {
    const m1 = Number((randomInt(100, 500) / 10).toFixed(1));
    const m2 = Number((randomInt(100, 500) / 10).toFixed(1));
    const v1 = Number((randomInt(100, 400) / 10).toFixed(1));
    const v2 = Number((randomInt(100, 400) / 10).toFixed(1));
    const totalMass = Number((m1 + m2).toFixed(1));
    const totalVolume = Number((v1 + v2).toFixed(1));
    const value = Number((totalMass / totalVolume).toFixed(3));
    return numeric({
      unit: U[1],
      prompt: `<span class="mono">${m1} g</span> of liquid A and <span class="mono">${m2} g</span> of liquid B are mixed. The total volume is <span class="mono">${totalVolume} cm³</span>. What is the density of the mixture?`,
      value,
      tolerance: autoTol(value, 0.025),
      unitLabel: 'g/cm³',
      solution: `${value} g/cm³`,
      explain: `Total mass = ${m1} + ${m2} = ${totalMass} g. Density = ${totalMass} ÷ ${totalVolume} ≈ ${value} g/cm³.`,
      hint: 'Add the masses, then divide by the total volume.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const m = Number((randomInt(200, 900) / 10).toFixed(1));
    const value = Number((m / mat.d).toFixed(2));
    return numeric({
      unit: U[1],
      prompt: `What volume does <span class="mono">${m} g</span> of ${mat.name} occupy? Its density is <span class="mono">${mat.d} g/cm³</span>.`,
      value,
      tolerance: autoTol(value, 0.025),
      unitLabel: 'cm³',
      solution: `${value} cm³`,
      explain: `V = m / d = ${m} ÷ ${mat.d} ≈ ${value} cm³.`,
      hint: 'Divide the mass by the density.',
    });
  },
  () => {
    const mat = pick(MATERIALS);
    const v = Number((randomInt(50, 300) / 10).toFixed(1));
    const m = Number((mat.d * v).toFixed(1));
    return numeric({
      unit: U[1],
      prompt: `What is the mass of <span class="mono">${v} cm³</span> of ${mat.name}? Its density is <span class="mono">${mat.d} g/cm³</span>.`,
      value: m,
      tolerance: autoTol(m, 0.02),
      unitLabel: 'g',
      solution: `${m} g`,
      explain: `m = d × V = ${mat.d} × ${v} ≈ ${m} g.`,
      hint: 'Multiply the density by the volume.',
    });
  },
  () => {
    const m = Number((randomInt(200, 900) / 10).toFixed(1));
    const v = Number((randomInt(100, 400) / 10).toFixed(1));
    const value = Number((m / v).toFixed(3));
    return numeric({
      unit: U[1],
      prompt: `A <span class="mono">${m} g</span> sample of liquid has a volume of <span class="mono">${v} mL</span>. What is its density in g/mL?`,
      value,
      tolerance: autoTol(value, 0.025),
      unitLabel: 'g/mL',
      solution: `${value} g/mL`,
      explain: `d = m / V = ${m} ÷ ${v} ≈ ${value} g/mL.`,
      hint: 'Use the same density formula with millilitres as the volume unit.',
    });
  },
  () => {
    const a = pick(MATERIALS);
    const b = pick(MATERIALS.filter((x) => x.name !== a.name && Math.abs(x.d - a.d) > 0.5));
    const denser = a.d > b.d ? a : b;
    const other = a.d > b.d ? b : a;
    return choice({
      unit: U[1],
      prompt: `Which material is denser: ${a.name} (${a.d} g/cm³) or ${b.name} (${b.d} g/cm³)?`,
      correct: `${denser.name} (${denser.d} g/cm³)`,
      wrong: [`${other.name} (${other.d} g/cm³)`, 'They are equally dense', 'It depends on the sample size'],
      explain: `${denser.name} has the larger density, ${denser.d} g/cm³, compared with ${other.d} g/cm³ for ${other.name}.`,
      hint: 'Compare the density values directly.',
    });
  },
], [
  'block-density', 'displacement-density', 'cube-side', 'identify-material',
  'block-mass', 'compare-blocks', 'float-check', 'mixture-density',
  'volume-from-mass', 'mass-from-volume', 'liquid-density', 'compare-materials',
]);

export function densityQuestions(count = 8, difficulty = 'normal', sample = false) {
  const hard = difficulty === 'hard';
  const makers = hard ? densityHard : densityNormal;
  if (sample) return drawSample(count, () => pick(makers)());
  return drawUnique(hard ? 'density:hard' : 'density', count, () => pick(makers)());
}
/* ------------------------------------------------------------------ unit 2 */

export const SIGFIG_ITEMS = [
  { display: '0.00450', sig: 3, note: 'Leading zeros never count. The 4 and 5 count, and the trailing 0 after the decimal counts.' },
  { display: '1200', sig: 2, note: 'No decimal point, so the trailing zeros are ambiguous and do not count. Only 1 and 2 count.' },
  { display: '1200.', sig: 4, note: 'The decimal point makes every trailing zero significant.' },
  { display: '1.20 × 10³', sig: 3, note: 'In scientific notation every digit in the coefficient counts.' },
  { display: '305', sig: 3, note: 'A zero trapped between two significant digits counts.' },
  { display: '0.0008', sig: 1, note: 'All leading zeros are placeholders; only the 8 counts.' },
  { display: '60.05', sig: 4, note: 'Trapped zero counts, trailing zero after the decimal counts.' },
  { display: '3.040', sig: 4, note: 'The trapped 0 and the trailing 0 after the decimal both count.' },
  { display: '0.10', sig: 2, note: 'The leading zero does not count; the trailing zero after the decimal does.' },
  { display: '2500', sig: 2, note: 'No decimal point, so the trailing zeros do not count.' },
  { display: '2500.0', sig: 5, note: 'The decimal point makes all five digits significant.' },
  { display: '1.000 × 10⁻³', sig: 4, note: 'Every digit in the coefficient is significant in scientific notation.' },
  { display: '0.00340', sig: 3, note: 'Leading zeros are placeholders. The 3, 4 and the trailing 0 count.' },
  { display: '450.0', sig: 4, note: 'The decimal point makes the trailing zero significant, and the trapped 5 counts.' },
  { display: '7.080', sig: 4, note: 'The trapped 0 counts and the trailing 0 after the decimal counts.' },
  { display: '0.0902', sig: 3, note: 'Leading zeros never count, but the 9, 0 and 2 all count.' },
  { display: '6.02 × 10²³', sig: 3, note: 'Every digit in the coefficient counts in scientific notation.' },
  { display: '9.10 × 10⁻⁵', sig: 3, note: 'In scientific notation every digit of the coefficient is significant.' },
  { display: '101.0', sig: 4, note: 'The trapped 0 counts and the trailing 0 after the decimal counts.' },
  { display: '0.500', sig: 3, note: 'The leading zero is a placeholder; the 5 and both trailing zeros count.' },
  { display: '80.00', sig: 4, note: 'The decimal point makes both trailing zeros significant.' },
  { display: '1.005', sig: 4, note: 'The two trapped zeros count because they sit between significant digits.' },
  { display: '2.0 × 10⁶', sig: 2, note: 'Both digits in the coefficient count.' },
  { display: '0.07080', sig: 4, note: 'Leading zeros never count; the 7, 0, 8 and trailing 0 all count.' },
  { display: '3001', sig: 4, note: 'Both zeros are trapped between significant digits, so they count.' },
  { display: '40.06', sig: 4, note: 'The trapped zero counts and every other digit counts too.' },
  { display: '0.8000', sig: 4, note: 'Only the leading zero is a placeholder. The 8 and three zeros count.' },
  { display: '5.60 × 10⁻²', sig: 3, note: 'Every digit in the coefficient is significant.' },
  { display: '700.', sig: 3, note: 'The decimal point makes both trailing zeros significant.' },
  { display: '0.001000', sig: 4, note: 'The leading zeros are placeholders; the 1 and three trailing zeros count.' },
  { display: '12.500', sig: 5, note: 'Every digit counts, including the three zeros after the decimal point.' },
  { display: '4.0', sig: 2, note: 'The trailing zero after the decimal point is significant.' },
];

export const HARD_SIGFIG_ITEMS = [
  { display: '0.01020', sig: 4, note: 'Leading zeros are placeholders. The 1, 0, 2 and trailing 0 count.' },
  { display: '3.00 × 10⁴', sig: 3, note: 'Every digit in the coefficient counts in scientific notation.' },
  { display: '120.00', sig: 5, note: 'Every digit counts, including both zeros after the decimal point.' },
  { display: '0.00040600', sig: 5, note: 'The leading zeros never count; the 4, 0, 6, 0 and 0 count.' },
  { display: '9.010 × 10²', sig: 4, note: 'Every digit in the coefficient is significant.' },
  { display: '10.00', sig: 4, note: 'The trapped zero counts, and both zeros after the decimal point count.' },
  { display: '0.0050', sig: 2, note: 'Leading zeros are placeholders; the 5 and trailing 0 count.' },
  { display: '8.0000', sig: 5, note: 'The trailing zeros after the decimal point all count.' },
  { display: '1.0100 × 10⁻¹', sig: 5, note: 'Every digit in the coefficient is significant.' },
  { display: '20500', sig: 3, note: 'No decimal point, so the trailing zeros do not count. The 2, 0 and 5 count.' },
  { display: '0.0007090', sig: 4, note: 'Only the 7, 0, 9 and trailing 0 count.' },
  { display: '500.0', sig: 4, note: 'The decimal point makes the trailing zeros significant.' },
  { display: '2.000 × 10⁻⁶', sig: 4, note: 'Every digit in the coefficient counts.' },
  { display: '7.070', sig: 4, note: 'The trapped zero and the trailing zero count.' },
  { display: '0.90090', sig: 5, note: 'Leading zeros never count; every other digit does.' },
  { display: '40.0', sig: 3, note: 'The trailing zero after the decimal point is significant.' },
  { display: '103.00 × 10²', sig: 5, note: 'Every digit in the coefficient is significant.' },
  { display: '60000.', sig: 5, note: 'The decimal point makes every trailing zero significant.' },
  { display: '0.020030', sig: 5, note: 'Leading zeros never count; the 2, 0, 0, 3 and trailing 0 all count.' },
  { display: '1.500 × 10³', sig: 4, note: 'Every digit in the coefficient is significant in scientific notation.' },
];

export function sigFigQuestions(count = 6, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_SIGFIG_ITEMS : SIGFIG_ITEMS;
  const ids = drawIds(hard ? 'sigfig:hard' : 'sigfig', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const item = pool[index];
    return choice({
      unit: U[2],
      prompt: `How many significant figures are in <span class="mono">${item.display}</span>?`,
      correct: String(item.sig),
      wrong: [...new Set([String(item.sig + 1), String(Math.max(1, item.sig - 1)), String(item.display.replace(/[^0-9]/g, '').length)])].filter((v) => v !== String(item.sig)),
      explain: item.note,
      hint: 'Count from the first nonzero digit; decide separately whether trailing zeros count.',
    });
  });
}

export const PRECISION_QUESTIONS = [
  {
    prompt: 'Round <span class="mono">12.11 + 18.0 + 1.013</span> correctly.',
    correct: '31.1',
    wrong: ['31.123', '31.12', '31'],
    explain: 'Addition and subtraction use decimal places. The least precise value, 18.0, has one decimal place, so the answer is 31.1.',
  },
  {
    prompt: 'Round <span class="mono">2.5 × 3.42</span> correctly.',
    correct: '8.6',
    wrong: ['8.55', '8.5', '9'],
    explain: 'Multiplication uses the fewest significant figures. 2.5 has 2 sig figs, so 8.55 rounds to 8.6.',
  },
  {
    prompt: 'Round <span class="mono">45.2 − 3.11</span> correctly.',
    correct: '42.1',
    wrong: ['42.09', '42.0', '42'],
    explain: 'Subtraction uses decimal places. 45.2 has one decimal place, so 42.09 rounds to 42.1.',
  },
  {
    prompt: 'Round <span class="mono">100.0 ÷ 3.0</span> correctly.',
    correct: '33',
    wrong: ['33.3', '33.33', '30'],
    explain: 'Division uses significant figures. 3.0 has 2 sig figs, so 33.3… rounds to 33.',
  },
  {
    prompt: 'Round <span class="mono">6.022 × 10²³ × 2.0</span> correctly.',
    correct: '1.2 × 10²⁴',
    wrong: ['1.20 × 10²⁴', '1.204 × 10²⁴', '1 × 10²⁴'],
    explain: 'The product is 1.2044 × 10²⁴. The factor 2.0 has 2 sig figs, so keep 1.2 × 10²⁴.',
  },
  {
    prompt: 'Round <span class="mono">0.0045 + 0.02</span> correctly.',
    correct: '0.02',
    wrong: ['0.0245', '0.025', '0.03'],
    explain: 'Addition uses decimal places. 0.02 has two decimal places, so 0.0045 + 0.02 = 0.0245 rounds to 0.02.',
  },
  {
    prompt: 'Round <span class="mono">(2.50 + 3.0) × 4.00</span> correctly.',
    correct: '22',
    wrong: ['22.0', '22.00', '21.96'],
    explain: 'The parentheses add to 5.5 by decimal places. Then 5.5 has only 2 sig figs, so 5.5 × 4.00 = 22 (2 sig figs).',
  },
  {
    prompt: 'Round <span class="mono">8.75 × 2.0</span> correctly.',
    correct: '18',
    wrong: ['17.5', '17', '20'],
    explain: '2.0 has 2 significant figures. 8.75 × 2.0 = 17.5, which rounds to 18.',
  },
  {
    prompt: 'Round <span class="mono">1.234 + 5.6 + 0.789</span> correctly.',
    correct: '7.6',
    wrong: ['7.62', '7.623', '8'],
    explain: 'Addition uses decimal places. 5.6 has one decimal place, so 7.623 rounds to 7.6.',
  },
  {
    prompt: 'Round <span class="mono">3.45 + 1.2</span> correctly.',
    correct: '4.7',
    wrong: ['4.65', '4.6', '5'],
    explain: 'Addition uses decimal places. 1.2 has one decimal place, so 4.65 rounds to 4.7.',
  },
  {
    prompt: 'Round <span class="mono">9.99 − 2.1</span> correctly.',
    correct: '7.9',
    wrong: ['7.89', '7.8', '8'],
    explain: 'Subtraction uses decimal places. 2.1 has one decimal place, so 7.89 rounds to 7.9.',
  },
  {
    prompt: 'Round <span class="mono">15.0 × 2.5</span> correctly.',
    correct: '38',
    wrong: ['37.5', '37', '40'],
    explain: 'Multiplication uses the fewest significant figures. 2.5 has 2 sig figs, so 37.5 rounds to 38.',
  },
  {
    prompt: 'Round <span class="mono">0.032 × 4.0</span> correctly.',
    correct: '0.13',
    wrong: ['0.128', '0.1', '0.1280'],
    explain: 'Both factors have 2 sig figs, so 0.128 rounds to 0.13.',
  },
  {
    prompt: 'Round <span class="mono">7.85 + 2.1</span> correctly.',
    correct: '10.0',
    wrong: ['9.95', '10', '9.9'],
    explain: 'Addition uses decimal places. Both values have one decimal place, so 9.95 rounds to 10.0, keeping that decimal place.',
  },
  {
    prompt: 'Round <span class="mono">5.00 × 3.0</span> correctly.',
    correct: '15',
    wrong: ['15.0', '15.00', '20'],
    explain: '3.0 has 2 sig figs, so 15.0 rounds to 15.',
  },
  {
    prompt: 'Round <span class="mono">12.34 − 0.2</span> correctly.',
    correct: '12.1',
    wrong: ['12.14', '12.2', '12'],
    explain: '0.2 has one decimal place, so 12.14 rounds to 12.1.',
  },
  {
    prompt: 'Round <span class="mono">0.25 × 8.0</span> correctly.',
    correct: '2.0',
    wrong: ['2', '2.00', '2.5'],
    explain: 'Both factors have 2 sig figs, so 2.0 keeps 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">6.8 + 0.005</span> correctly.',
    correct: '6.8',
    wrong: ['6.805', '6.81', '7'],
    explain: '6.8 has one decimal place. 6.805 rounds to 6.8 because the extra digits are beyond the known precision.',
  },
  {
    prompt: 'Round <span class="mono">4.56 × 1.2</span> correctly.',
    correct: '5.5',
    wrong: ['5.472', '5.47', '6'],
    explain: '1.2 has 2 sig figs, so 5.472 rounds to 5.5.',
  },
  {
    prompt: 'Round <span class="mono">(1.20 + 2.3) × 2.0</span> correctly.',
    correct: '7.0',
    wrong: ['7', '7.00', '6.9'],
    explain: 'The brackets add to 3.5, which has one decimal place and 2 sig figs. 3.5 × 2.0 = 7.0 with 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">25.0 ÷ 5.00</span> correctly.',
    correct: '5.00',
    wrong: ['5', '5.0', '4.9'],
    explain: 'Both values have 3 sig figs, so the answer keeps 3 sig figs: 5.00.',
  },
  {
    prompt: 'Round <span class="mono">0.00450 + 0.0021</span> correctly.',
    correct: '0.0066',
    wrong: ['0.00660', '0.006', '0.007'],
    explain: 'Addition uses decimal places. 0.0021 has four decimal places, so 0.00660 rounds to 0.0066.',
  },
  {
    prompt: 'Round <span class="mono">100.0 − 99.9</span> correctly.',
    correct: '0.1',
    wrong: ['0.10', '0', '1'],
    explain: 'Both values have one decimal place, so 0.1 is the answer with that decimal place kept.',
  },
  {
    prompt: 'Round <span class="mono">3.0 × 4.00 × 5.0</span> correctly.',
    correct: '60',
    wrong: ['60.0', '600', '61'],
    explain: 'The fewest significant figures is 2 (from 3.0 and 5.0), so 60 keeps 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">1.23 × 10² × 2.0</span> correctly.',
    correct: '2.5 × 10²',
    wrong: ['246', '2.46 × 10²', '2.4 × 10²'],
    explain: 'The product is 246. The factor 2.0 has 2 sig figs, so write 2.5 × 10².',
  },
  {
    prompt: 'Round <span class="mono">9.6 ÷ 3.20</span> correctly.',
    correct: '3.0',
    wrong: ['3', '3.00', '3.2'],
    explain: '9.6 has 2 sig figs, so 3.0 keeps 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">5.55 + 5.55</span> correctly.',
    correct: '11.10',
    wrong: ['11.1', '11', '11.100'],
    explain: 'Both values have two decimal places, so the sum keeps two: 11.10.',
  },
  {
    prompt: 'Round <span class="mono">0.0850 × 2.0</span> correctly.',
    correct: '0.17',
    wrong: ['0.170', '0.2', '0.0850'],
    explain: 'Both factors have 2 sig figs, so 0.170 rounds to 0.17.',
  },
  {
    prompt: 'Round <span class="mono">12.0 ÷ 4.0</span> correctly.',
    correct: '3.0',
    wrong: ['3', '3.00', '4'],
    explain: 'Both values have 2 sig figs, so the answer is 3.0.',
  },
  {
    prompt: 'Round <span class="mono">2.50 × 4.0</span> correctly.',
    correct: '10',
    wrong: ['10.0', '10.00', '11'],
    explain: '4.0 has 2 sig figs, so 10.0 rounds to 10 with 2 sig figs.',
  },
];

export const HARD_PRECISION_QUESTIONS = [
  {
    prompt: 'Round <span class="mono">(2.00 + 3.00) × 1.5</span> correctly.',
    correct: '7.5',
    wrong: ['7.50', '8', '7.0'],
    explain: 'The brackets add to 5.00 by decimal places. 5.00 has 3 sig figs and 1.5 has 2, so 7.50 rounds to 7.5.',
  },
  {
    prompt: 'Round <span class="mono">(10.0 − 2.50) ÷ 0.50</span> correctly.',
    correct: '15',
    wrong: ['15.0', '15.00', '20'],
    explain: 'The brackets give 7.50, which has 3 sig figs. 0.50 has 2 sig figs, so 15.0 rounds to 15.',
  },
  {
    prompt: 'Round <span class="mono">4.00 × (3.0 + 1.00)</span> correctly.',
    correct: '16',
    wrong: ['16.0', '16.00', '20'],
    explain: 'The brackets give 4.0, which has 2 sig figs. 4.00 × 4.0 = 16 with 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">1.0 × 10³ ÷ 2.00</span> correctly.',
    correct: '5.0 × 10²',
    wrong: ['500', '5.00 × 10²', '5 × 10²'],
    explain: 'The division gives 500. The factor 1.0 has 2 sig figs, so write 5.0 × 10².',
  },
  {
    prompt: 'Round <span class="mono">6.0 × 10²³ × 3.0</span> correctly.',
    correct: '1.8 × 10²⁴',
    wrong: ['1.80 × 10²⁴', '18 × 10²³', '2 × 10²⁴'],
    explain: 'Both factors have 2 sig figs, so 1.8 × 10²⁴ keeps 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">3.0 × 10⁻⁴ ÷ 6.00 × 10⁻²</span> correctly.',
    correct: '5.0 × 10⁻³',
    wrong: ['5.00 × 10⁻³', '5 × 10⁻³', '5.0 × 10⁻²'],
    explain: 'The value is 0.00500. The factor 3.0 has 2 sig figs, so the answer is 5.0 × 10⁻³.',
  },
  {
    prompt: 'Round <span class="mono">12.500 − 2.5</span> correctly.',
    correct: '10.0',
    wrong: ['10', '10.00', '9.9'],
    explain: 'Subtraction uses decimal places. 2.5 has one decimal place, so 10.000 rounds to 10.0.',
  },
  {
    prompt: 'Round <span class="mono">8.00 ÷ 2.0</span> correctly.',
    correct: '4.0',
    wrong: ['4', '4.00', '4.1'],
    explain: '2.0 has 2 sig figs, so the answer keeps 2 sig figs: 4.0.',
  },
  {
    prompt: 'Round <span class="mono">0.050 + 0.05</span> correctly.',
    correct: '0.10',
    wrong: ['0.1', '0.100', '0.15'],
    explain: '0.05 has two decimal places, so 0.10 keeps two decimal places.',
  },
  {
    prompt: 'Round <span class="mono">2.5 × (6.00 − 1.0)</span> correctly.',
    correct: '13',
    wrong: ['12.5', '12.50', '12'],
    explain: 'The brackets give 5.0, which has 2 sig figs. 2.5 × 5.0 = 12.5, which rounds to 13 with 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">(1.00 × 10²) ÷ 2.0</span> correctly.',
    correct: '5.0 × 10¹',
    wrong: ['50', '5.00 × 10¹', '5 × 10¹'],
    explain: '100 ÷ 2.0 = 50. The factor 2.0 has 2 sig figs, so write 5.0 × 10¹.',
  },
  {
    prompt: 'Round <span class="mono">7.00 × 10⁻³ × 4.0</span> correctly.',
    correct: '2.8 × 10⁻²',
    wrong: ['2.80 × 10⁻²', '28 × 10⁻³', '2.8 × 10⁻³'],
    explain: 'The product is 0.0280. 4.0 has 2 sig figs, so write 2.8 × 10⁻².',
  },
  {
    prompt: 'Round <span class="mono">90.0 + 0.001</span> correctly.',
    correct: '90.0',
    wrong: ['90.001', '90.00', '91'],
    explain: '90.0 has one decimal place, so the 0.001 is below the known precision and the answer stays 90.0.',
  },
  {
    prompt: 'Round <span class="mono">1.20 × 10³ − 2.0 × 10²</span> correctly.',
    correct: '1.0 × 10³',
    wrong: ['1000', '1.00 × 10³', '1 × 10³'],
    explain: 'Both values are known to the tens place: 1200 − 200 = 1000. Keeping that precision gives 1.0 × 10³.',
  },
  {
    prompt: 'Round <span class="mono">0.0005 × 2.000</span> correctly.',
    correct: '0.001',
    wrong: ['0.0010', '0.0001', '0.00100'],
    explain: '0.0005 has 1 sig fig and 2.000 has 4, so the answer keeps 1 sig fig: 0.001.',
  },
  {
    prompt: 'Round <span class="mono">4.50 ÷ (1.5 × 2.0)</span> correctly.',
    correct: '1.5',
    wrong: ['1.50', '1.6', '1.4'],
    explain: 'The brackets give 3.0, which has 2 sig figs. 4.50 ÷ 3.0 = 1.5 with 2 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">2.00²</span> correctly.',
    correct: '4.00',
    wrong: ['4', '4.0', '4.000'],
    explain: 'Squaring keeps the significant figures of the base. 2.00 has 3 sig figs, so the answer is 4.00.',
  },
  {
    prompt: 'Round <span class="mono">0.0250 × 40.0</span> correctly.',
    correct: '1.00',
    wrong: ['1', '1.0', '1.000'],
    explain: 'Both factors have 3 sig figs, so 1.00 keeps 3 sig figs.',
  },
  {
    prompt: 'Round <span class="mono">5.00 × (2.0 + 1.00)</span> correctly.',
    correct: '15',
    wrong: ['15.0', '15.00', '16'],
    explain: 'The brackets give 3.0, which has 2 sig figs. 5.00 × 3.0 = 15.0, and the fewest sig figs is 2, so the answer is 15.',
  },
  {
    prompt: 'Round <span class="mono">0.750 ÷ 0.25</span> correctly.',
    correct: '3.0',
    wrong: ['3', '3.00', '2.5'],
    explain: '0.25 has 2 sig figs, so 3.0 keeps 2 sig figs.',
  },
];

export function precisionQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_PRECISION_QUESTIONS : PRECISION_QUESTIONS;
  const ids = drawIds(hard ? 'precision:hard' : 'precision', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const q = pool[index];
    return choice({
      unit: U[2],
      prompt: q.prompt,
      correct: q.correct,
      wrong: q.wrong,
      explain: q.explain,
      hint: 'Is this + / − (decimal places) or × / ÷ (significant figures)?',
    });
  });
}

/* ------------------------------------------------------------------ unit 3 */

export const PROPERTY_ITEMS = [
  { label: 'The melting point of iron is 1538 °C.', bin: 'physical', why: 'Melting point is measured without changing iron into a new substance.' },
  { label: 'Gasoline is flammable.', bin: 'chemical', why: 'Flammability describes a reaction with oxygen that makes new substances.' },
  { label: 'Copper conducts electricity.', bin: 'physical', why: 'Conductivity is a property of the metal as it is.' },
  { label: 'Silver reacts with sulfur in air.', bin: 'chemical', why: 'Reactivity describes how silver changes into a new compound, Ag₂S.' },
  { label: 'Sugar is soluble in water.', bin: 'physical', why: 'Solubility is a physical property; dissolving does not change sugar into a new substance.' },
  { label: 'Hydrochloric acid reacts with zinc.', bin: 'chemical', why: 'Reactivity with a metal produces new substances, including hydrogen gas.' },
  { label: 'The density of lead is 11.3 g/cm³.', bin: 'physical', why: 'Density is a measured physical property.' },
  { label: 'Sodium is highly reactive with water.', bin: 'chemical', why: 'Reactivity describes a reaction that makes new substances.' },
  { label: 'The melting point of ice is 0 °C.', bin: 'physical', why: 'Melting point is a physical property of water.' },
  { label: 'Hydrogen peroxide is unstable and decomposes in light.', bin: 'chemical', why: 'Decomposition produces new substances, water and oxygen.' },
  { label: 'Iron is magnetic.', bin: 'physical', why: 'Magnetism can be observed without changing iron into a new substance.' },
  { label: 'Bleach is a strong oxidizing agent.', bin: 'chemical', why: 'Oxidizing ability describes a reaction that changes other substances.' },
  { label: 'The boiling point of ethanol is 78 °C.', bin: 'physical', why: 'Boiling point is a physical property.' },
  { label: 'Iron corrodes in damp air.', bin: 'chemical', why: 'Corrosion is a reaction that turns iron into hydrated iron(III) oxide.' },
  { label: 'Diamond is the hardest natural substance.', bin: 'physical', why: 'Hardness is a mechanical property measured without a new substance forming.' },
  { label: 'Gasoline evaporates at room temperature.', bin: 'physical', why: 'Evaporation is a change of state, not a new substance.' },
  { label: 'A match burns when struck.', bin: 'chemical', why: 'Burning makes new substances such as carbon dioxide and water.' },
  { label: 'Dry ice sublimes at −78 °C.', bin: 'physical', why: 'Sublimation is a change of state from solid to gas.' },
  { label: 'Milk turns sour when left out.', bin: 'chemical', why: 'Bacteria turn lactose into lactic acid, a new substance.' },
  { label: 'Aluminum has a silvery color.', bin: 'physical', why: 'Color is observed without changing the metal.' },
  { label: 'Sodium bicarbonate neutralizes stomach acid.', bin: 'chemical', why: 'Neutralization is a reaction that makes new substances, including carbon dioxide.' },
  { label: 'Nitrogen boils at −196 °C.', bin: 'physical', why: 'Boiling point is a physical property.' },
  { label: 'Titanium resists corrosion in seawater.', bin: 'chemical', why: 'Corrosion resistance describes how slowly a metal reacts, which is chemical behavior.' },
  { label: 'Glass is brittle.', bin: 'physical', why: 'Brittleness is a mechanical property.' },
  { label: 'Iron filings are attracted to a magnet.', bin: 'physical', why: 'Magnetism is a physical property.' },
  { label: 'Wood rots in damp conditions.', bin: 'chemical', why: 'Rotting decomposes wood into new substances.' },
  { label: 'Ethanol dissolves in water.', bin: 'physical', why: 'Dissolving is a physical change; both substances keep their identity.' },
  { label: 'Chlorine bleaches fabric.', bin: 'chemical', why: 'Bleaching breaks chemical bonds in the dye and makes new substances.' },
  { label: 'Copper has a density of 8.96 g/cm³.', bin: 'physical', why: 'Density is a physical property.' },
  { label: 'Ozone breaks down in the presence of CFCs.', bin: 'chemical', why: 'Breaking down means a chemical reaction forms new substances.' },
  { label: 'A gas expands when heated.', bin: 'physical', why: 'Expansion is a physical change.' },
  { label: 'Potassium reacts violently with water.', bin: 'chemical', why: 'Reactivity produces new substances such as potassium hydroxide and hydrogen.' },
  { label: 'Magnesium ribbon is shiny.', bin: 'physical', why: 'Luster is observed without changing the metal.' },
  { label: 'Hydrogen burns with a pop.', bin: 'chemical', why: 'Burning hydrogen with oxygen makes water.' },
  { label: 'Sugar dissolves faster in warm water.', bin: 'physical', why: 'Dissolving rate is physical; the sugar is still sugar.' },
  { label: 'Silver tarnishes when exposed to air.', bin: 'chemical', why: 'Tarnish is silver sulfide, a new substance.' },
  { label: 'Ice floats on water.', bin: 'physical', why: 'Floating depends on density, a physical property.' },
  { label: 'Baking soda fizzes with vinegar.', bin: 'chemical', why: 'The fizz is carbon dioxide, a new substance from a reaction.' },
  { label: 'Steam condenses on a cold window.', bin: 'physical', why: 'Condensation is a change of state.' },
  { label: 'A glow stick gives off light when bent.', bin: 'chemical', why: 'The light comes from a chemical reaction inside the stick.' },
];

export const HARD_PROPERTY_ITEMS = [
  { label: 'Graphite conducts electricity but does not dissolve in water.', bin: 'physical', why: 'Both conductivity and solubility are measured without changing graphite into a new substance.' },
  { label: 'Platinum is unreactive in strong acids.', bin: 'chemical', why: 'Unreactivity describes how a metal behaves in a chemical reaction.' },
  { label: 'A catalyst speeds up a reaction without being used up.', bin: 'chemical', why: 'Catalysis changes the rate of a chemical reaction.' },
  { label: 'Mercury is liquid at room temperature.', bin: 'physical', why: 'State of matter is a physical property.' },
  { label: 'Aluminum forms a protective oxide layer in air.', bin: 'chemical', why: 'Forming an oxide is a reaction that makes a new substance.' },
  { label: 'A balloon shrinks in liquid nitrogen.', bin: 'physical', why: 'The gas contracts on cooling; no new substance forms.' },
  { label: 'A solution of copper sulfate conducts electricity.', bin: 'physical', why: 'Conductivity is a physical property of the solution.' },
  { label: 'Hydrogen peroxide decomposes into water and oxygen.', bin: 'chemical', why: 'Decomposition makes new substances.' },
  { label: 'A piece of chalk breaks when dropped.', bin: 'physical', why: 'Breaking changes size and shape only.' },
  { label: 'Vinegar reacts with limestone.', bin: 'chemical', why: 'The reaction makes carbon dioxide and a new salt.' },
  { label: 'A steel nail dissolves in hydrochloric acid.', bin: 'chemical', why: 'The acid reacts with iron to make new substances.' },
  { label: 'Rubber stretches.', bin: 'physical', why: 'Stretching is a reversible physical change.' },
  { label: 'Paper yellows in sunlight.', bin: 'chemical', why: 'Sunlight drives a reaction that changes the paper.' },
  { label: 'Salt lowers the freezing point of water.', bin: 'physical', why: 'Freezing point depression is a physical effect of dissolving.' },
  { label: 'Natural gas ignites near a spark.', bin: 'chemical', why: 'Ignition is combustion, which makes new substances.' },
  { label: 'Ammonium nitrate dissolves and the beaker gets cold.', bin: 'physical', why: 'Dissolving is physical; the cold comes from energy taken in as ions separate.' },
  { label: 'A copper statue turns green over decades.', bin: 'chemical', why: 'The green coating is a new compound formed by corrosion.' },
  { label: 'Water has a high surface tension.', bin: 'physical', why: 'Surface tension is a physical property of the liquid.' },
  { label: 'Chlorine gas is pale green.', bin: 'physical', why: 'Color is observed without a new substance forming.' },
  { label: 'Nitric acid etches copper.', bin: 'chemical', why: 'The acid reacts with copper and dissolves it into new compounds.' },
  { label: 'A sodium chloride solution boils above 100 °C.', bin: 'physical', why: 'Boiling point elevation is a physical effect of the dissolved salt.' },
  { label: 'Iron wool gains mass when it burns in oxygen.', bin: 'chemical', why: 'The iron joins with oxygen to form iron oxide, a new substance with more mass.' },
  { label: 'Sodium metal tarnishes in air.', bin: 'chemical', why: 'Tarnishing is a reaction that makes sodium oxide and sodium hydroxide.' },
  { label: 'Rubber is an electrical insulator.', bin: 'physical', why: 'Insulation is a physical property; the rubber keeps its identity.' },
  { label: 'Ammonia reacts with water to form an alkaline solution.', bin: 'chemical', why: 'Ammonia reacts with water to make ammonium and hydroxide ions.' },
  { label: 'A diamond scratches glass.', bin: 'physical', why: 'Hardness is a physical property measured by scratching.' },
  { label: 'Bleach turns litmus paper white.', bin: 'chemical', why: 'Bleach oxidizes the dye, which destroys its color.' },
  { label: 'Aluminum has a low density.', bin: 'physical', why: 'Density is a measured physical property.' },
];

export function propertyQuestions(count = 6, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_PROPERTY_ITEMS : PROPERTY_ITEMS;
  const ids = drawIds(hard ? 'property:hard' : 'property', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const item = pool[index];
    return choice({
      unit: U[3],
      prompt: `Classify: <span class="mono">${item.label}</span>`,
      correct: item.bin === 'physical' ? 'Physical property' : 'Chemical property',
      wrong: [item.bin === 'physical' ? 'Chemical property' : 'Physical property', 'Both equally', 'Neither. It is a change, not a property'],
      explain: item.why,
      hint: 'Does the substance keep its identity?',
    });
  });
}
/* ------------------------------------------------------------------ unit 4 */

export const ATOM_QUESTIONS = [
  {
    prompt: 'How many neutrons are in an atom of <span class="mono">³⁷Cl</span>?',
    kind: 'number', value: 20, tolerance: 0, unitLabel: 'n',
    solution: '20 neutrons',
    explain: 'Chlorine has Z = 17 protons. Mass number 37 = protons + neutrons, so neutrons = 37 − 17 = 20.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Mg²⁺</span> have?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'e⁻',
    solution: '10 electrons',
    explain: 'Magnesium has 12 electrons. A 2+ charge means it lost 2, leaving 12 − 2 = 10.',
  },
  {
    prompt: 'An atom has 16 protons and 18 electrons. What is its charge?',
    kind: 'number', value: -2, tolerance: 0, unitLabel: 'charge',
    solution: '−2',
    explain: 'Charge = protons − electrons = 16 − 18 = −2. It is an anion.',
  },
  {
    prompt: 'Which symbol represents an atom with 11 protons, 12 neutrons and 10 electrons?',
    kind: 'choice', correct: '²³Na⁺',
    wrong: ['²³Na⁻', '²⁴Na⁺', '²³Mg⁺'],
    explain: '11 protons → sodium. Mass number = 11 + 12 = 23. 11 protons but 10 electrons gives a +1 charge: ²³Na⁺.',
  },
  {
    prompt: 'How many protons does <span class="mono">S²⁻</span> have?',
    kind: 'number', value: 16, tolerance: 0, unitLabel: 'p⁺',
    solution: '16 protons',
    explain: 'The element is sulfur, Z = 16. Gaining electrons changes the charge, never the number of protons.',
  },
  {
    prompt: 'An ion has 13 protons and 10 electrons. What is its charge?',
    kind: 'number', value: 3, tolerance: 0, unitLabel: 'charge',
    solution: '+3',
    explain: 'Charge = 13 − 10 = +3. Aluminum normally forms Al³⁺.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">⁵⁶Fe³⁺</span>?',
    kind: 'number', value: 30, tolerance: 0, unitLabel: 'n',
    solution: '30 neutrons',
    explain: 'Iron has Z = 26. Neutrons = mass number − protons = 56 − 26 = 30. Charge does not affect neutrons.',
  },
  {
    prompt: 'Which subatomic particle determines the identity of an element?',
    kind: 'choice', correct: 'Proton',
    wrong: ['Neutron', 'Electron', 'Photon'],
    explain: 'The number of protons is the atomic number Z, and that is what defines the element.',
  },
  {
    prompt: 'How many electrons does <span class="mono">N³⁻</span> have?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'e⁻',
    solution: '10 electrons',
    explain: 'Neutral nitrogen has 7 electrons. A 3− charge means it gained 3: 7 + 3 = 10.',
  },
  {
    prompt: 'Isotopes of the same element differ in the number of…',
    kind: 'choice', correct: 'Neutrons',
    wrong: ['Protons', 'Electrons in a neutral atom', 'Element symbols'],
    explain: 'Isotopes have the same Z (protons) but different neutron counts, which changes the mass number.',
  },
  {
    prompt: 'What is the mass number of an atom with 17 protons and 18 neutrons?',
    kind: 'number', value: 35, tolerance: 0, unitLabel: 'A',
    solution: '35',
    explain: 'Mass number A = protons + neutrons = 17 + 18 = 35.',
  },
  {
    prompt: 'Which isotope symbol matches 19 protons, 20 neutrons and 19 electrons?',
    kind: 'choice', correct: '³⁹K',
    wrong: ['³⁹Ca', '²⁰K⁺', '⁴⁰K⁺'],
    explain: '19 protons is potassium, K. Mass number = 19 + 20 = 39. 19 electrons balances 19 protons, so the charge is 0: ³⁹K.',
  },
  {
    prompt: 'How many electrons does <span class="mono">O²⁻</span> have?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'e⁻',
    solution: '10 electrons',
    explain: 'Oxygen has 8 electrons. A 2− charge means 2 gained: 8 + 2 = 10.',
  },
  {
    prompt: 'An ion has 35 protons and 36 electrons. What is its charge?',
    kind: 'number', value: -1, tolerance: 0, unitLabel: 'charge',
    solution: '−1',
    explain: 'Charge = 35 − 36 = −1. Bromine forms Br⁻.',
  },
  {
    prompt: 'Which of these is an anion?',
    kind: 'choice', correct: 'Cl⁻',
    wrong: ['Na⁺', 'Mg²⁺', 'Al³⁺'],
    explain: 'An anion is negatively charged because it gained electrons. Cl⁻ is the only negative ion listed.',
  },
  {
    prompt: 'How many neutrons does <span class="mono">²³⁸U</span> have?',
    kind: 'number', value: 146, tolerance: 0, unitLabel: 'n',
    solution: '146 neutrons',
    explain: 'Uranium is Z = 92. Neutrons = 238 − 92 = 146.',
  },
  {
    prompt: 'How many neutrons are in an atom of <span class="mono">⁴⁰Ar</span>?',
    kind: 'number', value: 22, tolerance: 0, unitLabel: 'n',
    solution: '22 neutrons',
    explain: 'Argon is Z = 18. Neutrons = 40 − 18 = 22.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Ca²⁺</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons',
    explain: 'Calcium has 20 electrons. Losing 2 for the 2+ charge leaves 20 − 2 = 18.',
  },
  {
    prompt: 'An ion has 19 protons and 18 electrons. What is its charge?',
    kind: 'number', value: 1, tolerance: 0, unitLabel: 'charge',
    solution: '+1',
    explain: 'Charge = 19 − 18 = +1. Potassium forms K⁺.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">³¹P</span>?',
    kind: 'number', value: 16, tolerance: 0, unitLabel: 'n',
    solution: '16 neutrons',
    explain: 'Phosphorus is Z = 15. Neutrons = 31 − 15 = 16.',
  },
  {
    prompt: 'How many protons does <span class="mono">K⁺</span> have?',
    kind: 'number', value: 19, tolerance: 0, unitLabel: 'p⁺',
    solution: '19 protons',
    explain: 'Potassium is Z = 19. The charge changes electrons, not protons.',
  },
  {
    prompt: 'What is the mass number of an atom with 20 protons and 22 neutrons?',
    kind: 'number', value: 42, tolerance: 0, unitLabel: 'A',
    solution: '42',
    explain: 'A = 20 + 22 = 42, which is calcium-42.',
  },
  {
    prompt: 'Which symbol represents 17 protons, 18 neutrons and 18 electrons?',
    kind: 'choice', correct: '³⁵Cl⁻',
    wrong: ['³⁵Cl⁺', '³⁶Cl⁻', '³⁵Ar⁻'],
    explain: '17 protons is chlorine. A = 17 + 18 = 35. One extra electron gives a 1− charge: ³⁵Cl⁻.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">²⁷Al</span>?',
    kind: 'number', value: 14, tolerance: 0, unitLabel: 'n',
    solution: '14 neutrons',
    explain: 'Aluminum is Z = 13. Neutrons = 27 − 13 = 14.',
  },
  {
    prompt: 'How many electrons does <span class="mono">S²⁻</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons',
    explain: 'Sulfur has 16 electrons. Gaining 2 gives 18, the same count as argon.',
  },
  {
    prompt: 'An ion has 26 protons and 23 electrons. What is its charge?',
    kind: 'number', value: 3, tolerance: 0, unitLabel: 'charge',
    solution: '+3',
    explain: 'Charge = 26 − 23 = +3, so this is Fe³⁺.',
  },
  {
    prompt: 'Carbon-12 and carbon-14 differ in which way?',
    kind: 'choice', correct: 'Carbon-14 has two more neutrons',
    wrong: ['Carbon-14 has two more protons', 'Carbon-14 has two more electrons', 'They are different elements'],
    explain: 'Both are carbon, Z = 6. Carbon-12 has 6 neutrons and carbon-14 has 8, a difference of 2 neutrons.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">¹⁴N</span>?',
    kind: 'number', value: 7, tolerance: 0, unitLabel: 'n',
    solution: '7 neutrons',
    explain: 'Nitrogen is Z = 7. Neutrons = 14 − 7 = 7.',
  },
  {
    prompt: 'Which symbol represents 12 protons, 12 neutrons and 10 electrons?',
    kind: 'choice', correct: '²⁴Mg²⁺',
    wrong: ['²⁴Mg', '²⁴Na²⁺', '²²Mg²⁺'],
    explain: '12 protons is magnesium, A = 12 + 12 = 24. Losing 2 electrons gives Mg²⁺.',
  },
  {
    prompt: 'How many electrons does <span class="mono">P³⁻</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons',
    explain: 'Phosphorus has 15 electrons. A 3− charge means 3 gained: 15 + 3 = 18.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">⁶⁵Cu</span>?',
    kind: 'number', value: 36, tolerance: 0, unitLabel: 'n',
    solution: '36 neutrons',
    explain: 'Copper is Z = 29. Neutrons = 65 − 29 = 36.',
  },
  {
    prompt: 'An atom has 8 protons and 10 electrons. What is its charge?',
    kind: 'number', value: -2, tolerance: 0, unitLabel: 'charge',
    solution: '−2',
    explain: 'Charge = 8 − 10 = −2, the oxide ion O²⁻.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">¹⁸O</span>?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'n',
    solution: '10 neutrons',
    explain: 'Oxygen is Z = 8. Neutrons = 18 − 8 = 10.',
  },
  {
    prompt: 'How many protons does <span class="mono">O²⁻</span> have?',
    kind: 'number', value: 8, tolerance: 0, unitLabel: 'p⁺',
    solution: '8 protons',
    explain: 'The element is oxygen, which always has 8 protons. The 2− charge only adds electrons.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Fe²⁺</span> have?',
    kind: 'number', value: 24, tolerance: 0, unitLabel: 'e⁻',
    solution: '24 electrons',
    explain: 'Iron has 26 electrons. A 2+ charge means 2 lost: 26 − 2 = 24.',
  },
  {
    prompt: 'What is the mass number of an atom with 29 protons and 35 neutrons?',
    kind: 'number', value: 64, tolerance: 0, unitLabel: 'A',
    solution: '64',
    explain: 'A = 29 + 35 = 64, which is copper-64.',
  },
  {
    prompt: 'Which nuclide is an isotope of <span class="mono">³⁹K</span>?',
    kind: 'choice', correct: '⁴⁰K',
    wrong: ['⁴⁰Ar', '³⁹Ca', '³⁸Ar'],
    explain: 'An isotope has the same number of protons. Potassium is Z = 19, and ⁴⁰K also has 19 protons but one more neutron.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Zn²⁺</span> have?',
    kind: 'number', value: 28, tolerance: 0, unitLabel: 'e⁻',
    solution: '28 electrons',
    explain: 'Zinc has 30 electrons. Losing 2 leaves 28.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">²⁰⁹Bi</span>?',
    kind: 'number', value: 126, tolerance: 0, unitLabel: 'n',
    solution: '126 neutrons',
    explain: 'Bismuth is Z = 83. Neutrons = 209 − 83 = 126.',
  },
  {
    prompt: 'A neutral atom has mass number 40 and 21 neutrons. How many protons does it have?',
    kind: 'number', value: 19, tolerance: 0, unitLabel: 'p⁺',
    solution: '19 protons',
    explain: 'Neutrons = A − Z, so Z = 40 − 21 = 19. The element is potassium.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Cr³⁺</span> have?',
    kind: 'number', value: 21, tolerance: 0, unitLabel: 'e⁻',
    solution: '21 electrons',
    explain: 'Chromium has 24 electrons. Losing 3 for the 3+ charge leaves 21.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Be²⁺</span> have?',
    kind: 'number', value: 2, tolerance: 0, unitLabel: 'e⁻',
    solution: '2 electrons',
    explain: 'Beryllium has 4 electrons. Losing 2 leaves 2, the same as helium.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">⁷⁹Br</span>?',
    kind: 'number', value: 44, tolerance: 0, unitLabel: 'n',
    solution: '44 neutrons',
    explain: 'Bromine is Z = 35. Neutrons = 79 − 35 = 44.',
  },
  {
    prompt: 'Which symbol represents 13 protons, 14 neutrons and 10 electrons?',
    kind: 'choice', correct: '²⁷Al³⁺',
    wrong: ['²⁷Al⁺', '²⁷Si³⁺', '²⁸Al³⁺'],
    explain: '13 protons is aluminum, A = 13 + 14 = 27. Losing 3 electrons from 13 gives 10, so the charge is 3+: ²⁷Al³⁺.',
  },
  {
    prompt: 'An ion has 20 protons and 18 electrons. What is its charge?',
    kind: 'number', value: 2, tolerance: 0, unitLabel: 'charge',
    solution: '+2',
    explain: 'Charge = 20 − 18 = +2, the calcium ion Ca²⁺.',
  },
];

export const HARD_ATOM_QUESTIONS = [
  {
    prompt: 'How many electrons does <span class="mono">⁵⁶Fe²⁺</span> have?',
    kind: 'number', value: 24, tolerance: 0, unitLabel: 'e⁻',
    solution: '24 electrons',
    explain: 'Iron is Z = 26. A 2+ charge means 2 electrons are lost: 26 − 2 = 24. The mass number does not change the electron count.',
  },
  {
    prompt: 'An <span class="mono">Fe³⁺</span> ion has mass number 56. How many neutrons does it contain?',
    kind: 'number', value: 30, tolerance: 0, unitLabel: 'n',
    solution: '30 neutrons',
    explain: 'Neutrons = A − Z = 56 − 26 = 30. The charge does not change the nucleus.',
  },
  {
    prompt: 'How many electrons does <span class="mono">⁶³Cu²⁺</span> have?',
    kind: 'number', value: 27, tolerance: 0, unitLabel: 'e⁻',
    solution: '27 electrons',
    explain: 'Copper is Z = 29, so Cu²⁺ has 29 − 2 = 27 electrons. The mass number does not change the electron count.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">¹⁹⁷Au</span>?',
    kind: 'number', value: 118, tolerance: 0, unitLabel: 'n',
    solution: '118 neutrons',
    explain: 'Gold is Z = 79. Neutrons = 197 − 79 = 118.',
  },
  {
    prompt: 'An ion has 34 protons and 36 electrons. What is its charge?',
    kind: 'number', value: -2, tolerance: 0, unitLabel: 'charge',
    solution: '−2',
    explain: 'Charge = 34 − 36 = −2. Selenium forms Se²⁻.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">²³²Th</span>?',
    kind: 'number', value: 142, tolerance: 0, unitLabel: 'n',
    solution: '142 neutrons',
    explain: 'Thorium is Z = 90. Neutrons = 232 − 90 = 142.',
  },
  {
    prompt: 'How many electrons does <span class="mono">³⁴S²⁻</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons',
    explain: 'Sulfur is Z = 16. Gaining 2 electrons gives 16 + 2 = 18.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">¹⁰B</span>?',
    kind: 'number', value: 5, tolerance: 0, unitLabel: 'n',
    solution: '5 neutrons',
    explain: 'Boron is Z = 5. Neutrons = 10 − 5 = 5.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">²⁴Mg²⁺</span>?',
    kind: 'number', value: 12, tolerance: 0, unitLabel: 'n',
    solution: '12 neutrons',
    explain: 'Magnesium is Z = 12. Neutrons = 24 − 12 = 12. The 2+ charge is not part of the mass number.',
  },
  {
    prompt: 'How many electrons does <span class="mono">⁴⁰Ca²⁺</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons',
    explain: 'Calcium is Z = 20. Losing 2 leaves 18 electrons, the argon configuration.',
  },
  {
    prompt: 'How many electrons does <span class="mono">³⁹K⁺</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons',
    explain: 'Potassium is Z = 19. Losing 1 leaves 18 electrons.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">⁸⁴Kr</span>?',
    kind: 'number', value: 48, tolerance: 0, unitLabel: 'n',
    solution: '48 neutrons',
    explain: 'Krypton is Z = 36. Neutrons = 84 − 36 = 48.',
  },
  {
    prompt: 'How many electrons does <span class="mono">²⁰⁶Pb²⁺</span> have?',
    kind: 'number', value: 80, tolerance: 0, unitLabel: 'e⁻',
    solution: '80 electrons',
    explain: 'Lead is Z = 82. A 2+ charge means 2 lost: 82 − 2 = 80 electrons.',
  },
  {
    prompt: 'Which nuclide has 92 protons and 146 neutrons?',
    kind: 'choice', correct: '²³⁸U',
    wrong: ['²³⁵U', '²³⁸Th', '²³²Th'],
    explain: '92 protons is uranium and 92 + 146 = 238, so the nuclide is ²³⁸U.',
  },
  {
    prompt: 'An atom has 5 protons and 6 neutrons. Which isotope is it?',
    kind: 'choice', correct: '¹¹B',
    wrong: ['¹⁰B', '¹¹C', '¹²C'],
    explain: '5 protons is boron. A = 5 + 6 = 11, so the isotope is ¹¹B.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">⁵²Cr³⁺</span>?',
    kind: 'number', value: 28, tolerance: 0, unitLabel: 'n',
    solution: '28 neutrons',
    explain: 'Chromium is Z = 24. Neutrons = 52 − 24 = 28.',
  },
  {
    prompt: 'How many neutrons are in <span class="mono">⁶⁴Zn²⁺</span>?',
    kind: 'number', value: 34, tolerance: 0, unitLabel: 'n',
    solution: '34 neutrons',
    explain: 'Zinc is Z = 30. Neutrons = 64 − 30 = 34.',
  },
  {
    prompt: 'How many electrons does <span class="mono">⁵⁹Co²⁺</span> have?',
    kind: 'number', value: 25, tolerance: 0, unitLabel: 'e⁻',
    solution: '25 electrons',
    explain: 'Cobalt is Z = 27. A 2+ charge means 2 lost: 27 − 2 = 25.',
  },
  {
    prompt: 'An ion has 24 protons and 21 electrons. Which ion is it?',
    kind: 'choice', correct: 'Cr³⁺',
    wrong: ['Cr²⁺', 'Mn³⁺', 'Fe³⁺'],
    explain: '24 protons is chromium. Charge = 24 − 21 = +3, so the ion is Cr³⁺.',
  },
  {
    prompt: 'An atom has 47 protons and 62 neutrons. Which symbol is correct?',
    kind: 'choice', correct: '¹⁰⁹Ag',
    wrong: ['¹⁰⁹Cd', '¹⁰⁸Ag', '¹⁰⁹Ag⁺'],
    explain: '47 protons is silver, Ag. A = 47 + 62 = 109. There are 47 electrons, so the atom is neutral: ¹⁰⁹Ag.',
  },
];

export function atomQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_ATOM_QUESTIONS : ATOM_QUESTIONS;
  const ids = drawIds(hard ? 'atom:hard' : 'atom', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const q = pool[index];
    if (q.kind === 'number') {
      return numeric({
        unit: U[4], prompt: q.prompt, value: q.value, tolerance: q.tolerance,
        unitLabel: q.unitLabel, solution: q.solution, explain: q.explain,
      });
    }
    return choice({
      unit: U[4], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain,
    });
  });
}

export const ION_QUESTIONS = [
  {
    prompt: 'An ion has 20 protons and 18 electrons. Which ion is it?',
    kind: 'choice', correct: 'Ca²⁺', wrong: ['K⁺', 'Sc³⁺', 'Ca⁻'],
    explain: '20 protons is calcium. Charge = 20 − 18 = +2, so Ca²⁺.',
  },
  {
    prompt: 'An ion has 35 protons and 36 electrons. Which ion is it?',
    kind: 'choice', correct: 'Br⁻', wrong: ['Kr⁺', 'Se²⁻', 'Br⁺'],
    explain: '35 protons is bromine. Charge = 35 − 36 = −1, so Br⁻.',
  },
  {
    prompt: 'What is the charge on the ion normally formed by aluminum?',
    kind: 'number', value: 3, tolerance: 0, unitLabel: 'charge',
    solution: '+3', explain: 'Aluminum is in group 13 and loses 3 electrons to reach a noble-gas configuration: Al³⁺.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Fe³⁺</span> have? (Z = 26)',
    kind: 'number', value: 23, tolerance: 0, unitLabel: 'e⁻',
    solution: '23 electrons', explain: 'A neutral iron atom has 26 electrons. Losing 3 gives 23.',
  },
  {
    prompt: 'Which is the formula of the nitride ion?',
    kind: 'choice', correct: 'N³⁻', wrong: ['N³⁺', 'NO₃⁻', 'Ni³⁺'],
    explain: 'Nitrogen is in group 15 and gains 3 electrons to form N³⁻. NO₃⁻ is nitrate.',
  },
  {
    prompt: 'How many protons does the chloride ion have?',
    kind: 'number', value: 17, tolerance: 0, unitLabel: 'p⁺',
    solution: '17 protons', explain: 'Chlorine is Z = 17. Gaining an electron does not change the proton count.',
  },
  {
    prompt: 'An ion has 16 protons and 18 electrons. Which ion is it?',
    kind: 'choice', correct: 'S²⁻', wrong: ['Ar²⁺', 'Cl⁻', 'S²⁺'],
    explain: '16 protons is sulfur. Charge = 16 − 18 = −2, so S²⁻.',
  },
  {
    prompt: 'What charge does a sulfur atom acquire to reach a noble-gas configuration?',
    kind: 'number', value: -2, tolerance: 0, unitLabel: 'charge',
    solution: '−2', explain: 'Sulfur has 6 valence electrons and gains 2 to complete its octet: S²⁻.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Al³⁺</span> have?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'e⁻',
    solution: '10 electrons', explain: 'Aluminum has 13 electrons. Al³⁺ has lost 3, leaving 10.',
  },
  {
    prompt: 'Which ion has 23 electrons?',
    kind: 'choice', correct: 'Fe³⁺', wrong: ['Fe²⁺', 'Co²⁺', 'Ni²⁺'],
    explain: 'Neutral iron has 26 electrons. Fe³⁺ has lost 3, leaving 26 − 3 = 23. Fe²⁺ has 24, Co²⁺ has 25 and Ni²⁺ has 26.',
  },
  {
    prompt: 'An ion has 19 protons and 18 electrons. Which ion is it?',
    kind: 'choice', correct: 'K⁺', wrong: ['K⁻', 'Ca²⁺', 'Ar⁺'],
    explain: '19 protons is potassium. Charge = 19 − 18 = +1, so K⁺.',
  },
  {
    prompt: 'An ion has 8 protons and 10 electrons. Which ion is it?',
    kind: 'choice', correct: 'O²⁻', wrong: ['O²⁺', 'F⁻', 'Ne²⁻'],
    explain: '8 protons is oxygen. Charge = 8 − 10 = −2, so O²⁻.',
  },
  {
    prompt: 'An ion has 29 protons and 27 electrons. Which ion is it?',
    kind: 'choice', correct: 'Cu²⁺', wrong: ['Cu⁺', 'Zn²⁺', 'Ni²⁺'],
    explain: '29 protons is copper. Charge = 29 − 27 = +2, so Cu²⁺.',
  },
  {
    prompt: 'An ion has 26 protons and 23 electrons. Which ion is it?',
    kind: 'choice', correct: 'Fe³⁺', wrong: ['Fe²⁺', 'Mn³⁺', 'Co³⁺'],
    explain: '26 protons is iron. Charge = 26 − 23 = +3, so Fe³⁺.',
  },
  {
    prompt: 'What charge does a magnesium atom normally form?',
    kind: 'number', value: 2, tolerance: 0, unitLabel: 'charge',
    solution: '+2', explain: 'Magnesium is in group 2 and loses 2 electrons to reach the neon configuration: Mg²⁺.',
  },
  {
    prompt: 'What charge does a chlorine atom normally form?',
    kind: 'number', value: -1, tolerance: 0, unitLabel: 'charge',
    solution: '−1', explain: 'Chlorine is in group 17 and gains 1 electron to reach the argon configuration: Cl⁻.',
  },
  {
    prompt: 'Which formula is the sulfate ion?',
    kind: 'choice', correct: 'SO₄²⁻', wrong: ['SO₃²⁻', 'S²⁻', 'SO₄⁻'],
    explain: 'Sulfate is SO₄²⁻. SO₃²⁻ is sulfite and S²⁻ is the sulfide ion.',
  },
  {
    prompt: 'Which formula is the nitrate ion?',
    kind: 'choice', correct: 'NO₃⁻', wrong: ['NO₂⁻', 'N³⁻', 'NO₃²⁻'],
    explain: 'Nitrate is NO₃⁻ with a 1− charge. NO₂⁻ is nitrite.',
  },
  {
    prompt: 'What is the charge on the ammonium ion?',
    kind: 'number', value: 1, tolerance: 0, unitLabel: 'charge',
    solution: '+1', explain: 'Ammonium is NH₄⁺: 11 protons and 10 electrons give a +1 charge.',
  },
  {
    prompt: 'Which formula is the phosphate ion?',
    kind: 'choice', correct: 'PO₄³⁻', wrong: ['PO₃³⁻', 'P³⁻', 'PO₄⁻'],
    explain: 'Phosphate is PO₄³⁻. Phosphide is P³⁻.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Na⁺</span> have?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'e⁻',
    solution: '10 electrons', explain: 'Sodium has 11 electrons. Losing 1 leaves 10.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Cl⁻</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons', explain: 'Chlorine has 17 electrons. Gaining 1 gives 18.',
  },
  {
    prompt: 'How many protons does <span class="mono">NH₄⁺</span> have?',
    kind: 'number', value: 11, tolerance: 0, unitLabel: 'p⁺',
    solution: '11 protons', explain: 'Nitrogen has 7 protons and each hydrogen has 1, so 7 + 4 = 11.',
  },
  {
    prompt: 'How many electrons does <span class="mono">NH₄⁺</span> have?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'e⁻',
    solution: '10 electrons', explain: '11 protons minus the +1 charge means 10 electrons.',
  },
  {
    prompt: 'How many electrons does <span class="mono">OH⁻</span> have?',
    kind: 'number', value: 10, tolerance: 0, unitLabel: 'e⁻',
    solution: '10 electrons', explain: 'Oxygen has 8 electrons and hydrogen has 1, plus 1 for the negative charge: 8 + 1 + 1 = 10.',
  },
  {
    prompt: 'How many protons does <span class="mono">SO₄²⁻</span> have?',
    kind: 'number', value: 48, tolerance: 0, unitLabel: 'p⁺',
    solution: '48 protons', explain: 'Sulfur has 16 protons and each of the 4 oxygens has 8: 16 + 32 = 48.',
  },
  {
    prompt: 'How many electrons does <span class="mono">NO₃⁻</span> have?',
    kind: 'number', value: 32, tolerance: 0, unitLabel: 'e⁻',
    solution: '32 electrons', explain: 'Nitrogen has 7 electrons and the 3 oxygens have 24, plus 1 for the charge: 7 + 24 + 1 = 32.',
  },
  {
    prompt: 'An ion has 13 protons and 10 electrons. Which ion is it?',
    kind: 'choice', correct: 'Al³⁺', wrong: ['Al⁺', 'Mg²⁺', 'Si³⁺'],
    explain: '13 protons is aluminum. Charge = 13 − 10 = +3, so the ion is Al³⁺.',
  },
  {
    prompt: 'Which ion has 10 electrons?',
    kind: 'choice', correct: 'F⁻', wrong: ['Cl⁻', 'Br⁻', 'I⁻'],
    explain: 'Fluorine has 9 electrons; gaining 1 gives 10. The other halides have 18, 36 and 54 electrons.',
  },
  {
    prompt: 'Which of these is a cation?',
    kind: 'choice', correct: 'Mg²⁺', wrong: ['O²⁻', 'Cl⁻', 'N³⁻'],
    explain: 'A cation is positive because it lost electrons. Mg²⁺ is the only positive ion listed.',
  },
  {
    prompt: 'An ion has 17 protons and 18 electrons. Which ion is it?',
    kind: 'choice', correct: 'Cl⁻', wrong: ['Cl⁺', 'Ar⁻', 'S²⁻'],
    explain: '17 protons is chlorine. Charge = 17 − 18 = −1, so Cl⁻.',
  },
  {
    prompt: 'An ion has 12 protons and 10 electrons. Which ion is it?',
    kind: 'choice', correct: 'Mg²⁺', wrong: ['Mg⁺', 'Na⁺', 'Ca²⁺'],
    explain: '12 protons is magnesium. Charge = 12 − 10 = +2, so Mg²⁺.',
  },
  {
    prompt: 'How many protons does <span class="mono">Fe³⁺</span> have?',
    kind: 'number', value: 26, tolerance: 0, unitLabel: 'p⁺',
    solution: '26 protons', explain: 'The element is iron, Z = 26. Ion charge changes only the electrons.',
  },
  {
    prompt: 'Which ion has 18 electrons?',
    kind: 'choice', correct: 'S²⁻', wrong: ['O²⁻', 'F⁻', 'N³⁻'],
    explain: 'Sulfur has 16 electrons; gaining 2 gives 18. O²⁻ has 10, F⁻ has 10 and N³⁻ has 10.',
  },
  {
    prompt: 'How many electrons does <span class="mono">K⁺</span> have?',
    kind: 'number', value: 18, tolerance: 0, unitLabel: 'e⁻',
    solution: '18 electrons', explain: 'Potassium has 19 electrons. Losing 1 for the +1 charge leaves 18.',
  },
];

export const HARD_ION_QUESTIONS = [
  {
    prompt: 'How many electrons does <span class="mono">CO₃²⁻</span> have?',
    kind: 'number', value: 32, tolerance: 0, unitLabel: 'e⁻',
    solution: '32 electrons', explain: 'Carbon has 6 electrons and three oxygens have 24, plus 2 for the charge: 6 + 24 + 2 = 32.',
  },
  {
    prompt: 'How many electrons does <span class="mono">SO₄²⁻</span> have?',
    kind: 'number', value: 50, tolerance: 0, unitLabel: 'e⁻',
    solution: '50 electrons', explain: 'Sulfur has 16 and four oxygens have 32, plus 2: 16 + 32 + 2 = 50.',
  },
  {
    prompt: 'How many electrons does <span class="mono">PO₄³⁻</span> have?',
    kind: 'number', value: 50, tolerance: 0, unitLabel: 'e⁻',
    solution: '50 electrons', explain: 'Phosphorus has 15 and four oxygens have 32, plus 3: 15 + 32 + 3 = 50.',
  },
  {
    prompt: 'How many protons does <span class="mono">OH⁻</span> have?',
    kind: 'number', value: 9, tolerance: 0, unitLabel: 'p⁺',
    solution: '9 protons', explain: 'Oxygen has 8 protons and hydrogen has 1: 8 + 1 = 9.',
  },
  {
    prompt: 'How many protons does <span class="mono">CO₃²⁻</span> have?',
    kind: 'number', value: 30, tolerance: 0, unitLabel: 'p⁺',
    solution: '30 protons', explain: 'Carbon has 6 protons and three oxygens have 24: 6 + 24 = 30.',
  },
  {
    prompt: 'An ion has 7 protons and 10 electrons. What is its charge?',
    kind: 'number', value: -3, tolerance: 0, unitLabel: 'charge',
    solution: '−3', explain: 'Charge = 7 − 10 = −3, the nitride ion N³⁻.',
  },
  {
    prompt: 'An ion has 53 protons and 54 electrons. Which ion is it?',
    kind: 'choice', correct: 'I⁻', wrong: ['I⁺', 'Xe⁻', 'Te²⁻'],
    explain: '53 protons is iodine. Charge = 53 − 54 = −1, so I⁻.',
  },
  {
    prompt: 'An ion has 30 protons and 28 electrons. Which ion is it?',
    kind: 'choice', correct: 'Zn²⁺', wrong: ['Zn⁺', 'Cu²⁺', 'Ni²⁺'],
    explain: '30 protons is zinc. Charge = 30 − 28 = +2, so Zn²⁺.',
  },
  {
    prompt: 'An ion has 24 protons and 21 electrons. Which ion is it?',
    kind: 'choice', correct: 'Cr³⁺', wrong: ['Cr²⁺', 'Mn³⁺', 'Fe³⁺'],
    explain: '24 protons is chromium. Charge = 24 − 21 = +3, so Cr³⁺.',
  },
  {
    prompt: 'An ion has 82 protons and 80 electrons. Which ion is it?',
    kind: 'choice', correct: 'Pb²⁺', wrong: ['Pb⁴⁺', 'Hg²⁺', 'Sn²⁺'],
    explain: '82 protons is lead. Charge = 82 − 80 = +2, so Pb²⁺.',
  },
  {
    prompt: 'An ion has 50 protons and 46 electrons. Which ion is it?',
    kind: 'choice', correct: 'Sn⁴⁺', wrong: ['Sn²⁺', 'Te⁴⁺', 'Pb⁴⁺'],
    explain: '50 protons is tin. Charge = 50 − 46 = +4, so Sn⁴⁺.',
  },
  {
    prompt: 'Which polyatomic ion has a 2− charge?',
    kind: 'choice', correct: 'CO₃²⁻', wrong: ['NO₃⁻', 'OH⁻', 'NH₄⁺'],
    explain: 'Carbonate is CO₃²⁻. Nitrate and hydroxide are 1− and ammonium is 1+.',
  },
  {
    prompt: 'Which formula is the dichromate ion?',
    kind: 'choice', correct: 'Cr₂O₇²⁻', wrong: ['CrO₄²⁻', 'Cr₂O₃²⁻', 'CrO₄⁻'],
    explain: 'Dichromate is Cr₂O₇²⁻. Chromate is CrO₄²⁻.',
  },
  {
    prompt: 'Which formula is the permanganate ion?',
    kind: 'choice', correct: 'MnO₄⁻', wrong: ['MnO₄²⁻', 'Mn₄O⁻', 'MnO₂⁻'],
    explain: 'Permanganate is MnO₄⁻ with a 1− charge.',
  },
  {
    prompt: 'How many electrons does <span class="mono">HCO₃⁻</span> have?',
    kind: 'number', value: 32, tolerance: 0, unitLabel: 'e⁻',
    solution: '32 electrons', explain: 'Hydrogen 1 + carbon 6 + three oxygens 24 + 1 for the charge = 32.',
  },
  {
    prompt: 'How many electrons does <span class="mono">Cr₂O₇²⁻</span> have?',
    kind: 'number', value: 106, tolerance: 0, unitLabel: 'e⁻',
    solution: '106 electrons', explain: 'Two chromiums have 48 electrons and seven oxygens have 56, plus 2: 48 + 56 + 2 = 106.',
  },
  {
    prompt: 'What is the charge on iron in <span class="mono">Fe₂(SO₄)₃</span>?',
    kind: 'number', value: 3, tolerance: 0, unitLabel: 'charge',
    solution: '+3', explain: 'Three sulfate ions give 3 × (−2) = −6, so the two iron ions must total +6. Each iron is +3.',
  },
  {
    prompt: 'What is the charge on copper in <span class="mono">Cu(NO₃)₂</span>?',
    kind: 'number', value: 2, tolerance: 0, unitLabel: 'charge',
    solution: '+2', explain: 'Two nitrate ions give 2 × (−1) = −2, so copper must be +2.',
  },
  {
    prompt: 'Which ion has 50 electrons?',
    kind: 'choice', correct: 'SO₄²⁻', wrong: ['CO₃²⁻', 'NO₃⁻', 'OH⁻'],
    explain: 'Sulfate has 16 + 32 + 2 = 50 electrons. Carbonate and nitrate have 32 and hydroxide has 10.',
  },
  {
    prompt: 'Which of these ions is an anion with a 3− charge?',
    kind: 'choice', correct: 'PO₄³⁻', wrong: ['NH₄⁺', 'SO₄²⁻', 'NO₃⁻'],
    explain: 'Phosphate is PO₄³⁻, the only 3− ion listed. Ammonium is positive.',
  },
];

export function ionQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_ION_QUESTIONS : ION_QUESTIONS;
  const ids = drawIds(hard ? 'ion:hard' : 'ion', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const q = pool[index];
    if (q.kind === 'number') {
      return numeric({ unit: U[4], prompt: q.prompt, value: q.value, tolerance: q.tolerance, unitLabel: q.unitLabel, solution: q.solution, explain: q.explain });
    }
    return choice({ unit: U[4], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain });
  });
}
/* ------------------------------------------------------------------ unit 5 */

const LASER_NM = [405, 450, 480, 532, 589, 633, 650, 680, 700, 780, 850];

const photonNormal = tagMakers('photon-normal', [
  () => {
    const nm = pick(LASER_NM);
    const value = (H * C) / (nm * 1e-9);
    return numeric({
      unit: U[5],
      prompt: `A photon has a wavelength of <span class="mono">${nm} nm</span>. What is its energy?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'J',
      solution: `${sci(value, 3)} J`,
      explain: `E = hc/λ. Convert nm to m: ${nm} nm = ${nm} × 10⁻⁹ m. Then E = (6.626 × 10⁻³⁴)(2.998 × 10⁸) / (${nm} × 10⁻⁹) = ${sci(value, 3)} J.`,
      hint: 'E = hc / λ, use λ in metres.',
    });
  },
  () => {
    const nu = pick([3.0e14, 4.5e14, 5.0e14, 6.0e14, 7.5e14, 1.0e15]);
    const value = H * nu;
    return numeric({
      unit: U[5],
      prompt: `A photon has a frequency of <span class="mono">${sci(nu, 2)} Hz</span>. What is its energy?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'J',
      solution: `${sci(value, 3)} J`,
      explain: `E = hν = (6.626 × 10⁻³⁴ J·s)(${sci(nu, 2)} Hz) = ${sci(value, 3)} J.`,
      hint: 'E = hν',
    });
  },
  () => {
    const nm = pick(LASER_NM);
    const value = C / (nm * 1e-9);
    return numeric({
      unit: U[5],
      prompt: `What is the frequency of light with a wavelength of <span class="mono">${nm} nm</span>?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.04),
      unitLabel: 'Hz',
      solution: `${sci(value, 3)} Hz`,
      explain: `c = λν, so ν = c/λ = (2.998 × 10⁸ m/s) / (${nm} × 10⁻⁹ m) = ${sci(value, 3)} Hz.`,
      hint: 'ν = c / λ',
    });
  },
  () => {
    const e = pick([3.0e-19, 4.0e-19, 5.0e-19, 6.0e-19]);
    const value = ((H * C) / e) * 1e9;
    return numeric({
      unit: U[5],
      prompt: `A photon has an energy of <span class="mono">${sci(e, 2)} J</span>. What is its wavelength in nanometres?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'nm',
      solution: `${value.toFixed(0)} nm`,
      explain: `E = hc/λ → λ = hc/E = ${sci(H * C, 3)} / ${sci(e, 2)} = ${sci(value * 1e-9, 3)} m = ${value.toFixed(0)} nm.`,
      hint: 'λ = hc / E; multiply by 10⁹ for nm.',
    });
  },
  () => {
    const v = pick([1.0e6, 2.0e6, 3.0e6]);
    const value = H / (CONSTANTS.m_e * v);
    return numeric({
      unit: U[5],
      prompt: `What is the de Broglie wavelength of an electron (m = 9.109 × 10⁻³¹ kg) moving at <span class="mono">${sci(v, 1)} m/s</span>?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'm',
      solution: `${sci(value, 3)} m`,
      explain: `λ = h/(mv) = 6.626 × 10⁻³⁴ / (9.109 × 10⁻³¹ × ${sci(v, 1)}) = ${sci(value, 3)} m.`,
      hint: 'λ = h / (m v), with mass in kg and speed in m/s.',
    });
  },
  () => {
    const nm = pick(LASER_NM);
    const count = pick([2, 3, 5, 10]);
    const one = (H * C) / (nm * 1e-9);
    const value = count * one;
    return numeric({
      unit: U[5],
      prompt: `How much total energy do <span class="mono">${count}</span> photons of <span class="mono">${nm} nm</span> light carry?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'J',
      solution: `${sci(value, 3)} J`,
      explain: `One photon carries E = hc/λ = ${sci(one, 3)} J. Total = ${count} × ${sci(one, 3)} = ${sci(value, 3)} J.`,
      hint: 'Find the energy of one photon, then multiply by the number of photons.',
    });
  },
  () => {
    const e = pick([3.0e-19, 4.0e-19, 5.0e-19, 6.0e-19]);
    const value = e / H;
    return numeric({
      unit: U[5],
      prompt: `A photon has an energy of <span class="mono">${sci(e, 2)} J</span>. What is its frequency?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'Hz',
      solution: `${sci(value, 3)} Hz`,
      explain: `E = hν → ν = E/h = ${sci(e, 2)} / 6.626 × 10⁻³⁴ = ${sci(value, 3)} Hz.`,
      hint: 'ν = E / h',
    });
  },
  () => {
    const nm = pick([405, 532, 633, 680]);
    const total = pick([1.0, 2.5, 5.0]);
    const one = (H * C) / (nm * 1e-9);
    const value = total / one;
    return numeric({
      unit: U[5],
      prompt: `How many photons of <span class="mono">${nm} nm</span> light carry a total energy of <span class="mono">${total.toFixed(1)} J</span>?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'photons',
      solution: `${sci(value, 3)} photons`,
      explain: `One photon carries E = hc/λ = ${sci(one, 3)} J. Number = ${total.toFixed(1)} ÷ ${sci(one, 3)} = ${sci(value, 3)} photons.`,
      hint: 'Divide the total energy by the energy of one photon.',
    });
  },
  () => {
    const nm = pick([400, 500, 600, 700]);
    const other = nm + pick([100, 200]);
    return choice({
      unit: U[5],
      prompt: `Which carries more energy: one photon of <span class="mono">${nm} nm</span> light or one photon of <span class="mono">${other} nm</span> light?`,
      correct: 'The shorter-wavelength photon',
      wrong: ['The longer-wavelength photon', 'They carry the same energy', 'It depends on the number of photons'],
      explain: `E = hc/λ, so the shorter wavelength carries more energy. The ${nm} nm photon has more energy than the ${other} nm photon.`,
      hint: 'Energy rises as wavelength falls.',
    });
  },
  () => {
    const thz = pick([300, 400, 500, 600]);
    const value = (C / (thz * 1e12)) * 1e9;
    return numeric({
      unit: U[5],
      prompt: `What is the wavelength of light with a frequency of <span class="mono">${thz} THz</span>? Give your answer in nanometres.`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'nm',
      solution: `${value.toFixed(0)} nm`,
      explain: `1 THz = 10¹² Hz. ν = ${thz} × 10¹² Hz. λ = c/ν = 2.998 × 10⁸ ÷ (${thz} × 10¹²) = ${sci(value * 1e-9, 3)} m = ${value.toFixed(0)} nm.`,
      hint: 'λ = c / ν, then convert metres to nanometres.',
    });
  },
], [
  'wavelength-to-energy', 'frequency-to-energy', 'wavelength-to-frequency',
  'energy-to-wavelength', 'electron-de-broglie', 'total-energy', 'energy-to-frequency',
  'photon-count', 'compare-energy', 'frequency-to-wavelength',
]);

const photonHard = tagMakers('photon-hard', [
  () => {
    const e = pick([2.5e-19, 3.3e-19, 4.8e-19, 6.4e-19, 7.2e-19]);
    const value = e / H;
    return numeric({
      unit: U[5],
      prompt: `A photon has an energy of <span class="mono">${sci(e, 2)} J</span>. What is its frequency?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'Hz',
      solution: `${sci(value, 3)} Hz`,
      explain: `E = hν → ν = E/h = ${sci(e, 2)} / 6.626 × 10⁻³⁴ = ${sci(value, 3)} Hz.`,
      hint: 'ν = E / h',
    });
  },
  () => {
    const nm = pick([405, 532, 633, 680, 780]);
    const total = pick([1.0, 2.5, 5.0]);
    const one = (H * C) / (nm * 1e-9);
    const value = total / one;
    return numeric({
      unit: U[5],
      prompt: `How many photons of <span class="mono">${nm} nm</span> light carry a total energy of <span class="mono">${total.toFixed(1)} J</span>?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'photons',
      solution: `${sci(value, 3)} photons`,
      explain: `One photon carries E = hc/λ = ${sci(one, 3)} J. Number = ${total.toFixed(1)} ÷ ${sci(one, 3)} = ${sci(value, 3)} photons.`,
      hint: 'Divide the total energy by the energy of one photon.',
    });
  },
  () => {
    const nm = pick(LASER_NM);
    const count = pick([2, 3, 5, 10]);
    const one = (H * C) / (nm * 1e-9);
    const value = count * one;
    return numeric({
      unit: U[5],
      prompt: `How much total energy do <span class="mono">${count}</span> photons of <span class="mono">${nm} nm</span> light carry?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'J',
      solution: `${sci(value, 3)} J`,
      explain: `One photon carries E = hc/λ = ${sci(one, 3)} J. Total = ${count} × ${sci(one, 3)} = ${sci(value, 3)} J.`,
      hint: 'Find the energy of one photon, then multiply by the number of photons.',
    });
  },
  () => {
    const nm = pick([250, 300, 350, 405]);
    const phi = pick([2.0e-19, 3.0e-19, 4.0e-19]);
    const photon = (H * C) / (nm * 1e-9);
    const value = photon - phi;
    return numeric({
      unit: U[5],
      prompt: `A metal has a work function of <span class="mono">${sci(phi, 2)} J</span>. Light of <span class="mono">${nm} nm</span> shines on it. What is the maximum kinetic energy of an emitted electron?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.06),
      unitLabel: 'J',
      solution: `${sci(value, 3)} J`,
      explain: `Photon energy = hc/λ = ${sci(photon, 3)} J. K_max = E_photon − φ = ${sci(photon, 3)} − ${sci(phi, 2)} = ${sci(value, 3)} J.`,
      hint: 'Subtract the work function from the photon energy.',
    });
  },
  () => {
    const nm = pick([250, 300, 350, 400]);
    const other = nm * pick([2, 3]);
    return choice({
      unit: U[5],
      prompt: `Which carries more energy: one photon of <span class="mono">${nm} nm</span> light or one photon of <span class="mono">${other} nm</span> light?`,
      correct: 'The shorter-wavelength photon',
      wrong: ['The longer-wavelength photon', 'They carry the same energy', 'It depends on the number of photons'],
      explain: `E = hc/λ, so a shorter wavelength means a larger energy. The ${nm} nm photon carries ${(other / nm).toFixed(1)} times the energy of the ${other} nm photon.`,
      hint: 'Energy rises as wavelength falls.',
    });
  },
  () => {
    const nm = pick([405, 450, 532, 633, 680, 780]);
    const value = (H * C) / (nm * 1e-9);
    return numeric({
      unit: U[5],
      prompt: `A photon has a wavelength of <span class="mono">${nm} nm</span>. What is its energy?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'J',
      solution: `${sci(value, 3)} J`,
      explain: `E = hc/λ = (6.626 × 10⁻³⁴)(2.998 × 10⁸) / (${nm} × 10⁻⁹) = ${sci(value, 3)} J.`,
      hint: 'Convert nm to metres, then use E = hc / λ.',
    });
  },
  () => {
    const phi = pick([2.0e-19, 3.0e-19, 4.0e-19, 5.0e-19]);
    const value = phi / H;
    return numeric({
      unit: U[5],
      prompt: `A metal has a work function of <span class="mono">${sci(phi, 2)} J</span>. What is its threshold frequency?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'Hz',
      solution: `${sci(value, 3)} Hz`,
      explain: `At the threshold, hν₀ = φ, so ν₀ = φ/h = ${sci(phi, 2)} / 6.626 × 10⁻³⁴ = ${sci(value, 3)} Hz.`,
      hint: 'ν₀ = φ / h',
    });
  },
  () => {
    const nm = pick([405, 450, 532, 633, 680, 780]);
    const value = C / (nm * 1e-9);
    return numeric({
      unit: U[5],
      prompt: `What is the frequency of light with a wavelength of <span class="mono">${nm} nm</span>?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.04),
      unitLabel: 'Hz',
      solution: `${sci(value, 3)} Hz`,
      explain: `ν = c/λ = 2.998 × 10⁸ ÷ (${nm} × 10⁻⁹) = ${sci(value, 3)} Hz.`,
      hint: 'ν = c / λ',
    });
  },
  () => {
    const e = pick([2.5e-19, 3.3e-19, 4.8e-19, 6.4e-19]);
    const value = ((H * C) / e) * 1e9;
    return numeric({
      unit: U[5],
      prompt: `A photon has an energy of <span class="mono">${sci(e, 2)} J</span>. What is its wavelength in nanometres?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'nm',
      solution: `${value.toFixed(0)} nm`,
      explain: `λ = hc/E = ${sci(H * C, 3)} ÷ ${sci(e, 2)} = ${sci(value * 1e-9, 3)} m = ${value.toFixed(0)} nm.`,
      hint: 'λ = hc / E, then convert metres to nanometres.',
    });
  },
  () => {
    const v = pick([1.0e6, 2.0e6, 3.0e6]);
    const value = H / (CONSTANTS.m_e * v);
    return numeric({
      unit: U[5],
      prompt: `What is the de Broglie wavelength of an electron (m = 9.109 × 10⁻³¹ kg) moving at <span class="mono">${sci(v, 1)} m/s</span>?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'm',
      solution: `${sci(value, 3)} m`,
      explain: `λ = h/(mv) = 6.626 × 10⁻³⁴ / (9.109 × 10⁻³¹ × ${sci(v, 1)}) = ${sci(value, 3)} m.`,
      hint: 'λ = h / (m v)',
    });
  },
  () => {
    const nm = pick([405, 532, 633, 680, 780]);
    const value = H / (nm * 1e-9);
    return numeric({
      unit: U[5],
      prompt: `What is the momentum of a photon with a wavelength of <span class="mono">${nm} nm</span>?`,
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'kg·m/s',
      solution: `${sci(value, 3)} kg·m/s`,
      explain: `p = h/λ = 6.626 × 10⁻³⁴ / (${nm} × 10⁻⁹) = ${sci(value, 3)} kg·m/s.`,
      hint: 'p = h / λ',
    });
  },
  () => {
    const power = pick([1.0e-3, 5.0e-3, 1.0e-2, 5.0e-2]);
    const nm = pick([405, 532, 633, 680]);
    const one = (H * C) / (nm * 1e-9);
    const value = power / one;
    return numeric({
      unit: U[5],
      prompt: `A laser emits <span class="mono">${sci(power, 2)} W</span> of light at <span class="mono">${nm} nm</span>. How many photons does it emit per second?`,
      visual: photonVisual(nm),
      value,
      tolerance: autoTol(value, 0.05),
      unitLabel: 'photons/s',
      solution: `${sci(value, 3)} photons/s`,
      explain: `One photon carries ${sci(one, 3)} J. A watt is one joule per second, so the rate is ${sci(power, 2)} ÷ ${sci(one, 3)} = ${sci(value, 3)} photons/s.`,
      hint: 'Divide the power by the energy of one photon.',
    });
  },
], [
  'energy-to-frequency', 'photon-count', 'total-energy', 'photoelectric-ke',
  'compare-energy', 'wavelength-to-energy', 'threshold-frequency',
  'wavelength-to-frequency', 'energy-to-wavelength', 'electron-de-broglie',
  'momentum', 'photon-rate',
]);

export function photonQuestions(count = 8, difficulty = 'normal', sample = false) {
  const hard = difficulty === 'hard';
  const makers = hard ? photonHard : photonNormal;
  if (sample) return drawSample(count, () => pick(makers)());
  return drawUnique(hard ? 'photon:hard' : 'photon', count, () => pick(makers)());
}

export const SPECTRUM_QUESTIONS = [
  {
    prompt: 'Which of these has the longest wavelength?',
    correct: 'Radio waves', wrong: ['Gamma rays', 'Ultraviolet', 'X-rays'],
    explain: 'Radio waves sit at the long-wavelength, low-frequency, low-energy end of the EM spectrum.',
  },
  {
    prompt: 'Which region lies between visible light and X-rays in energy?',
    correct: 'Ultraviolet', wrong: ['Infrared', 'Microwaves', 'Gamma rays'],
    explain: 'Increasing energy: radio → microwave → infrared → visible → ultraviolet → X-ray → gamma. UV sits just above visible.',
  },
  {
    prompt: 'Which visible color has the longest wavelength?',
    correct: 'Red', wrong: ['Violet', 'Green', 'Blue'],
    explain: 'Red is at the long-wavelength end of the visible spectrum (about 700 nm); violet is the shortest (about 400 nm).',
  },
  {
    prompt: 'Which photon carries more energy?',
    correct: 'Blue light', wrong: ['Red light', 'They carry the same energy', 'Radio waves'],
    explain: 'Blue light has a shorter wavelength and higher frequency than red, so E = hν is larger.',
  },
  {
    prompt: 'Which list is ordered from lowest to highest frequency?',
    correct: 'Radio, infrared, visible, ultraviolet, gamma',
    wrong: [
      'Gamma, ultraviolet, visible, infrared, radio',
      'Visible, radio, infrared, gamma, ultraviolet',
      'Infrared, radio, visible, X-ray, ultraviolet',
    ],
    explain: 'Frequency increases as wavelength gets shorter: radio < microwave < infrared < visible < UV < X-ray < gamma.',
  },
  {
    prompt: 'Which visible color has the highest frequency?',
    correct: 'Violet', wrong: ['Red', 'Yellow', 'Orange'],
    explain: 'Shorter wavelength means higher frequency. Violet has the shortest visible wavelength.',
  },
  {
    prompt: 'Which region is used to heat food by making water molecules vibrate?',
    correct: 'Microwaves', wrong: ['Gamma rays', 'Visible light', 'Radio waves'],
    explain: 'Microwave ovens use microwave radiation, which is absorbed by water molecules and turns into thermal energy.',
  },
  {
    prompt: 'Which has the shorter wavelength?',
    correct: 'Ultraviolet', wrong: ['Infrared', 'They are equal', 'Neither has a wavelength'],
    explain: 'Ultraviolet is beyond violet, with shorter wavelengths than visible; infrared is beyond red, with longer wavelengths.',
  },
  {
    prompt: 'Which statement about frequency and wavelength is correct?',
    correct: 'As wavelength increases, frequency decreases.',
    wrong: [
      'As wavelength increases, frequency increases.',
      'Frequency and wavelength are unrelated.',
      'Frequency is measured in metres.',
    ],
    explain: 'For light, c = λν is constant, so λ and ν are inversely proportional.',
  },
  {
    prompt: 'Which region has the greatest energy per photon?',
    correct: 'Gamma rays', wrong: ['Radio waves', 'Infrared', 'Visible light'],
    explain: 'Gamma rays have the highest frequency and shortest wavelength, so E = hν is largest.',
  },
  {
    prompt: 'Which of these has the shortest wavelength?',
    correct: 'Gamma rays', wrong: ['Radio waves', 'Infrared', 'Red light'],
    explain: 'Gamma rays have the highest frequency and therefore the shortest wavelength.',
  },
  {
    prompt: 'Which of these has the lowest energy per photon?',
    correct: 'Radio waves', wrong: ['Gamma rays', 'X-rays', 'Ultraviolet'],
    explain: 'Radio waves have the lowest frequency, so E = hν is smallest.',
  },
  {
    prompt: 'Which list is ordered from red to violet?',
    correct: 'Red, orange, yellow, green, blue, violet',
    wrong: [
      'Violet, blue, green, yellow, orange, red',
      'Red, green, blue, yellow, orange, violet',
      'Red, yellow, green, orange, violet, blue',
    ],
    explain: 'Visible light runs red → orange → yellow → green → blue → violet as wavelength falls and energy rises.',
  },
  {
    prompt: 'Which visible color has the lowest frequency?',
    correct: 'Red', wrong: ['Violet', 'Green', 'Blue'],
    explain: 'Red has the longest visible wavelength, so it has the lowest frequency and the least energy per photon.',
  },
  {
    prompt: 'Which of these is not electromagnetic radiation?',
    correct: 'Sound waves', wrong: ['Microwaves', 'X-rays', 'Infrared'],
    explain: 'Sound is a pressure wave in matter. The other three are electromagnetic waves and travel through a vacuum.',
  },
  {
    prompt: 'What is the speed of light in a vacuum?',
    correct: '3.00 × 10⁸ m/s', wrong: ['3.00 × 10⁶ m/s', '9.81 m/s²', '1.50 × 10⁸ m/s'],
    explain: 'All electromagnetic waves travel at c = 2.998 × 10⁸ m/s ≈ 3.00 × 10⁸ m/s in a vacuum.',
  },
  {
    prompt: 'Which region lies between infrared and ultraviolet?',
    correct: 'Visible light', wrong: ['Microwaves', 'Radio waves', 'Gamma rays'],
    explain: 'In order of increasing energy: infrared < visible < ultraviolet.',
  },
  {
    prompt: 'Which has the longer wavelength: microwaves or infrared?',
    correct: 'Microwaves', wrong: ['Infrared', 'They are equal', 'Neither has a wavelength'],
    explain: 'Microwaves sit below infrared in energy, so they have longer wavelengths.',
  },
  {
    prompt: 'Which carries more energy per photon: X-rays or radio waves?',
    correct: 'X-rays', wrong: ['Radio waves', 'They carry the same energy', 'It depends on brightness'],
    explain: 'X-rays have a much higher frequency than radio waves, so E = hν is much larger.',
  },
  {
    prompt: 'Which region is used by most TV remote controls?',
    correct: 'Infrared', wrong: ['Ultraviolet', 'Gamma rays', 'X-rays'],
    explain: 'Remote controls send pulses of infrared light, which many phone cameras can show as a faint purple glow.',
  },
  {
    prompt: 'Which region is used to sterilize medical equipment?',
    correct: 'Ultraviolet', wrong: ['Infrared', 'Microwaves', 'Radio waves'],
    explain: 'Ultraviolet light carries enough energy to damage the DNA of microorganisms.',
  },
  {
    prompt: 'Compared with gamma rays, X-rays have…',
    correct: 'lower energy per photon', wrong: ['higher energy per photon', 'the same energy per photon', 'no wavelength'],
    explain: 'Gamma rays sit above X-rays in energy. X-rays have a longer wavelength and lower frequency.',
  },
  {
    prompt: 'Which visible color has a wavelength of about 550 nm?',
    correct: 'Green', wrong: ['Red', 'Blue', 'Violet'],
    explain: 'Green sits near the middle of the visible range, around 550 nm.',
  },
  {
    prompt: 'Which visible color has a wavelength of about 450 nm?',
    correct: 'Blue', wrong: ['Red', 'Green', 'Yellow'],
    explain: '450 nm is blue light, close to the violet end of the visible spectrum.',
  },
  {
    prompt: 'Which visible color has a wavelength of about 650 nm?',
    correct: 'Red', wrong: ['Blue', 'Green', 'Violet'],
    explain: '650 nm is red light, near the long-wavelength end of the visible spectrum.',
  },
  {
    prompt: 'As the frequency of light increases, its energy per photon…',
    correct: 'increases', wrong: ['decreases', 'stays the same', 'becomes zero'],
    explain: 'E = hν. Frequency and photon energy rise together.',
  },
  {
    prompt: 'Which quantity is the same for every electromagnetic wave in a vacuum?',
    correct: 'Speed', wrong: ['Wavelength', 'Frequency', 'Energy per photon'],
    explain: 'Every EM wave travels at c in a vacuum. Wavelength and frequency change, but their product stays c.',
  },
  {
    prompt: 'Photon energy is directly proportional to…',
    correct: 'frequency', wrong: ['wavelength', 'amplitude', 'the number of protons'],
    explain: 'E = hν shows that energy is proportional to frequency.',
  },
  {
    prompt: 'Which region has a longer wavelength than visible light?',
    correct: 'Infrared', wrong: ['Ultraviolet', 'X-rays', 'Gamma rays'],
    explain: 'Infrared lies just below visible light in energy, so its wavelengths are longer.',
  },
  {
    prompt: 'Which of these is ionizing radiation?',
    correct: 'Gamma rays', wrong: ['Radio waves', 'Microwaves', 'Infrared'],
    explain: 'Gamma rays carry enough energy per photon to remove electrons from atoms. Radio, microwave and infrared photons do not.',
  },
];

export const HARD_SPECTRUM_QUESTIONS = [
  {
    prompt: 'Which list runs from highest to lowest energy per photon?',
    correct: 'Gamma, X-ray, ultraviolet, visible, infrared, microwave, radio',
    wrong: [
      'Radio, microwave, infrared, visible, ultraviolet, X-ray, gamma',
      'Ultraviolet, gamma, X-ray, visible, infrared, radio, microwave',
      'Gamma, ultraviolet, X-ray, microwave, visible, infrared, radio',
    ],
    explain: 'Energy falls as wavelength grows: gamma > X-ray > UV > visible > infrared > microwave > radio.',
  },
  {
    prompt: 'Which carries the same total energy as one 400 nm photon?',
    correct: 'Two 800 nm photons', wrong: ['One 800 nm photon', 'Four 800 nm photons', 'One 200 nm photon'],
    explain: 'A photon at 800 nm has half the energy of one at 400 nm, because E = hc/λ. Two of them carry the same total.',
  },
  {
    prompt: 'Which carries the most total energy?',
    correct: 'Four 600 nm photons', wrong: ['One 300 nm photon', 'Two 600 nm photons', 'One 600 nm photon'],
    explain: 'E(600) is half of E(300). Four 600 nm photons carry twice the energy of one 300 nm photon.',
  },
  {
    prompt: 'Which electron transition emits the higher-energy photon: n = 2 → 1 or n = 3 → 2?',
    correct: 'n = 2 → 1', wrong: ['n = 3 → 2', 'They emit the same energy', 'Neither emits a photon'],
    explain: 'The gap between n = 1 and n = 2 is larger than the gap between n = 2 and n = 3, so 2 → 1 releases more energy.',
  },
  {
    prompt: 'If a photon wavelength doubles, its energy…',
    correct: 'halves', wrong: ['doubles', 'stays the same', 'quadruples'],
    explain: 'E = hc/λ, so energy is inversely proportional to wavelength. Twice the wavelength means half the energy.',
  },
  {
    prompt: 'If a photon frequency triples, its energy…',
    correct: 'triples', wrong: ['falls to one third', 'stays the same', 'increases nine times'],
    explain: 'E = hν, so energy is directly proportional to frequency.',
  },
  {
    prompt: 'Which list is ordered by increasing wavelength?',
    correct: 'Gamma, X-ray, ultraviolet, visible, infrared, microwave, radio',
    wrong: [
      'Radio, infrared, visible, ultraviolet, X-ray, gamma, microwave',
      'Gamma, ultraviolet, X-ray, visible, microwave, infrared, radio',
      'X-ray, gamma, ultraviolet, visible, infrared, radio, microwave',
    ],
    explain: 'Wavelength grows as energy falls: gamma < X-ray < UV < visible < infrared < microwave < radio.',
  },
  {
    prompt: 'Which photons have the greatest momentum?',
    correct: 'Gamma rays', wrong: ['Radio waves', 'Infrared', 'Red light'],
    explain: 'Momentum is p = h/λ. The shortest wavelength, gamma, gives the greatest momentum.',
  },
  {
    prompt: 'A solution looks blue. Which colors does it absorb most strongly?',
    correct: 'Orange and red', wrong: ['Blue and violet', 'Green and yellow', 'All colors equally'],
    explain: 'The observed color is what is transmitted. A blue solution absorbs its complementary colors, orange and red.',
  },
  {
    prompt: 'Which has more energy per photon: UV-B at 300 nm or UV-A at 365 nm?',
    correct: 'UV-B', wrong: ['UV-A', 'They are equal', 'Neither carries energy'],
    explain: 'E = hc/λ. 300 nm is the shorter wavelength, so UV-B photons carry more energy.',
  },
  {
    prompt: 'Which photons cannot remove an electron from an atom?',
    correct: 'Radio photons', wrong: ['Ultraviolet photons', 'X-ray photons', 'Gamma photons'],
    explain: 'Ionizing photons need high energy. Radio photons have the lowest energy in the spectrum.',
  },
  {
    prompt: 'If a photon frequency is halved, its wavelength…',
    correct: 'doubles', wrong: ['halves', 'stays the same', 'becomes zero'],
    explain: 'c = λν is constant, so halving the frequency doubles the wavelength.',
  },
  {
    prompt: 'Which statement about electromagnetic waves in a vacuum is correct?',
    correct: 'They all travel at the same speed.', wrong: ['X-rays travel faster than radio waves.', 'Red light travels faster than blue light.', 'Sound travels with them.'],
    explain: 'Every EM wave travels at c in a vacuum. Their wavelengths and frequencies differ, not their speed.',
  },
  {
    prompt: 'Which visible light has photons of the lowest energy?',
    correct: 'Red', wrong: ['Blue', 'Violet', 'Green'],
    explain: 'Red has the longest visible wavelength, so E = hc/λ is smallest.',
  },
  {
    prompt: 'Which region sits just below visible light in photon energy?',
    correct: 'Infrared', wrong: ['Ultraviolet', 'X-rays', 'Gamma rays'],
    explain: 'In order of increasing energy, infrared comes directly before visible light.',
  },
  {
    prompt: 'Which has more energy: a 500 nm photon or a photon with frequency 6.0 × 10¹⁴ Hz?',
    correct: 'They have the same energy', wrong: ['The 500 nm photon', 'The 6.0 × 10¹⁴ Hz photon', 'You cannot compare them'],
    explain: 'For 500 nm, ν = c/λ = 2.998 × 10⁸ ÷ 500 × 10⁻⁹ ≈ 6.0 × 10¹⁴ Hz. The two photons are the same.',
  },
  {
    prompt: 'One photon has twice the energy of another. Its wavelength is…',
    correct: 'half as long', wrong: ['twice as long', 'the same', 'four times as long'],
    explain: 'E = hc/λ, so doubling the energy halves the wavelength.',
  },
  {
    prompt: 'Which list is ordered from lowest to highest energy per photon?',
    correct: 'Radio, infrared, visible, ultraviolet, gamma',
    wrong: ['Gamma, ultraviolet, visible, infrared, radio', 'Visible, radio, infrared, gamma, ultraviolet', 'Infrared, radio, visible, X-ray, ultraviolet'],
    explain: 'Energy rises as wavelength falls: radio < infrared < visible < ultraviolet < gamma.',
  },
  {
    prompt: 'A solution looks green. Which colors does it absorb most strongly?',
    correct: 'Red and blue', wrong: ['Green and yellow', 'All colors equally', 'Only green'],
    explain: 'A green solution transmits green and absorbs its complementary colors, red and blue.',
  },
  {
    prompt: 'Which region has photons with the least momentum?',
    correct: 'Radio waves', wrong: ['Gamma rays', 'X-rays', 'Ultraviolet'],
    explain: 'Momentum is p = h/λ. The longest wavelength, radio, gives the smallest momentum.',
  },
];

export function spectrumQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_SPECTRUM_QUESTIONS : SPECTRUM_QUESTIONS;
  const ids = drawIds(hard ? 'spectrum:hard' : 'spectrum', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const q = pool[index];
    return choice({ unit: U[5], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain });
  });
}

export const FLAME_QUESTIONS = [
  { prompt: 'Which metal produces a pale green flame?', correct: 'Barium', wrong: ['Strontium', 'Copper', 'Sodium'], explain: 'Barium salts burn pale green, barium is used in green fireworks.' },
  { prompt: 'Strontium salts produce which flame color?', correct: 'Crimson red', wrong: ['Pale green', 'Brilliant white', 'Lilac'], explain: 'Strontium gives a crimson red flame and is a common red-firework ingredient.' },
  { prompt: 'A firework burns blue-green. Which metal is likely present?', correct: 'Copper', wrong: ['Sodium', 'Potassium', 'Calcium'], explain: 'Copper compounds produce blue-green flames (the exact shade depends on the halide).' },
  { prompt: 'Sodium produces which flame color?', correct: 'Bright yellow', wrong: ['Crimson red', 'Pale green', 'Lilac'], explain: 'Sodium\'s intense yellow is a classic flame test, and it can mask weaker colors.' },
  { prompt: 'Potassium produces which flame color?', correct: 'Lilac', wrong: ['Orange-red', 'Blue-green', 'Crimson red'], explain: 'Potassium burns lilac or pale violet.' },
  { prompt: 'Calcium produces which flame color?', correct: 'Orange-red', wrong: ['Bright yellow', 'Pale green', 'Lilac'], explain: 'Calcium salts give an orange-red flame.' },
  { prompt: 'Why do different metal salts produce different flame colors?', correct: 'Their electrons fall through different energy gaps, emitting different photon energies.', wrong: ['They burn at different temperatures only.', 'They contain different amounts of oxygen.', 'The metal melts at a different temperature.'], explain: 'Heat excites electrons. When they relax, each element emits photons at its own set of energies, so each element has a characteristic color.' },
  { prompt: 'In a flame test, what produces the light?', correct: 'Excited electrons dropping to lower energy levels', wrong: ['Electrons being removed from the nucleus', 'Neutrons splitting', 'Protons turning into electrons'], explain: 'The flame supplies energy; electrons jump up, then fall back and emit a photon.' },
  { prompt: 'Lithium produces which flame color?', correct: 'Carmine red', wrong: ['Blue-green', 'Bright yellow', 'Pale green'], explain: 'Lithium gives a carmine (deep pink-red) flame.' },
  { prompt: 'Magnesium burns with which appearance?', correct: 'Brilliant white light', wrong: ['Deep blue flame', 'Pale green flame', 'No visible flame'], explain: 'Magnesium burns with an intense white light, the same effect used in sparklers.' },
  { prompt: 'Copper compounds produce which flame color?', correct: 'Blue-green', wrong: ['Bright yellow', 'Lilac', 'Crimson red'], explain: 'Copper salts give a blue-green flame, which is why they are used in blue fireworks.' },
  { prompt: 'Which metal gives a lilac flame?', correct: 'Potassium', wrong: ['Sodium', 'Calcium', 'Copper'], explain: 'Potassium compounds burn lilac or pale violet.' },
  { prompt: 'Which metal gives a crimson red flame?', correct: 'Strontium', wrong: ['Barium', 'Sodium', 'Magnesium'], explain: 'Strontium gives the crimson red of many red fireworks.' },
  { prompt: 'Which metal gives an orange-red flame?', correct: 'Calcium', wrong: ['Potassium', 'Lithium', 'Barium'], explain: 'Calcium salts produce an orange-red flame.' },
  { prompt: 'Which metal gives a pale green flame?', correct: 'Barium', wrong: ['Calcium', 'Strontium', 'Sodium'], explain: 'Barium salts burn pale green.' },
  { prompt: 'Which metal gives a bright yellow flame?', correct: 'Sodium', wrong: ['Lithium', 'Barium', 'Potassium'], explain: 'Sodium gives an intense yellow that is easy to see, even in small amounts.' },
  { prompt: 'Which metal burns with a brilliant white light?', correct: 'Magnesium', wrong: ['Sodium', 'Potassium', 'Calcium'], explain: 'Magnesium burns with a brilliant white light and is used in sparklers and old flash powder.' },
  { prompt: 'Which metal gives a carmine red flame?', correct: 'Lithium', wrong: ['Barium', 'Calcium', 'Sodium'], explain: 'Lithium produces a carmine, deep pink-red flame.' },
  { prompt: 'A flame test identifies which kind of particle?', correct: 'Metal ions', wrong: ['Electrons in the flame', 'Nonmetal atoms', 'Neutrons'], explain: 'The color comes from the metal ions, so a flame test is a test for the metal present.' },
  { prompt: 'Why do mixtures make flame tests less reliable?', correct: 'The colors overlap, and a bright color can hide a weaker one.', wrong: ['Mixtures cannot burn.', 'The metals change into nonmetals.', 'Mixtures always burn colorless.'], explain: 'Each metal keeps its own color, but a strong emitter such as sodium can mask the rest.' },
  { prompt: 'Which compound would you use to give a yellow flame?', correct: 'NaCl', wrong: ['KCl', 'BaCl₂', 'SrCl₂'], explain: 'Sodium chloride gives the bright yellow of sodium.' },
  { prompt: 'Which compound would you use to give a lilac flame?', correct: 'KCl', wrong: ['NaCl', 'CaCl₂', 'CuCl₂'], explain: 'Potassium chloride gives the lilac flame of potassium.' },
  { prompt: 'Which element\'s yellow flame often masks other colors?', correct: 'Sodium', wrong: ['Potassium', 'Calcium', 'Barium'], explain: 'Sodium\'s yellow emission is intense, so it can hide the lilac of potassium.' },
  { prompt: 'Which compound would you use to give a green flame?', correct: 'BaCl₂', wrong: ['NaCl', 'KCl', 'LiCl'], explain: 'Barium chloride gives a pale green flame.' },
  { prompt: 'Which compound would you use to give a red flame?', correct: 'SrCl₂', wrong: ['BaCl₂', 'NaCl', 'KCl'], explain: 'Strontium chloride gives a crimson red flame.' },
];

export const HARD_FLAME_QUESTIONS = [
  { prompt: 'A mixture of sodium and potassium salts burns in a flame. What do you observe?', correct: 'A strong yellow flame that hides the lilac', wrong: ['A clean lilac flame', 'A blue-green flame', 'No color at all'], explain: 'Sodium\'s yellow is much brighter, so it masks the weaker lilac of potassium.' },
  { prompt: 'Which of these flame colors has the highest photon energy: lilac, yellow or red?', correct: 'Lilac', wrong: ['Yellow', 'Red', 'All three are equal'], explain: 'Violet light has a shorter wavelength than yellow or red, so its photons carry more energy.' },
  { prompt: 'Which of these flame colors has the longest wavelength: carmine red, lilac or yellow?', correct: 'Carmine red', wrong: ['Lilac', 'Yellow', 'They are equal'], explain: 'Red light has the longest wavelength of the three, so it has the lowest photon energy.' },
  { prompt: 'Why is a platinum wire used in a flame test?', correct: 'It does not add its own color to the flame', wrong: ['It burns with a bright color', 'It melts in the flame', 'It reacts with every metal salt'], explain: 'Platinum is chosen because it is unreactive and gives no strong flame color of its own.' },
  { prompt: 'Why is the flame-test wire cleaned with hydrochloric acid between tests?', correct: 'To remove traces of the previous salt', wrong: ['To make the flame hotter', 'To add chloride ions to the flame', 'To cool the wire down'], explain: 'Traces of an old salt would add their own color, so the wire is cleaned before each test.' },
  { prompt: 'A flame test on an unknown salt gives an orange-red flame. Which metal is present?', correct: 'Calcium', wrong: ['Potassium', 'Barium', 'Copper'], explain: 'Orange-red is the calcium flame color.' },
  { prompt: 'A flame test on an unknown salt gives a pale green flame. Which metal is present?', correct: 'Barium', wrong: ['Strontium', 'Sodium', 'Lithium'], explain: 'Pale green is the barium flame color.' },
  { prompt: 'Which two metals could both give a red flame?', correct: 'Lithium and strontium', wrong: ['Sodium and potassium', 'Barium and copper', 'Calcium and magnesium'], explain: 'Lithium gives carmine red and strontium gives crimson red. Both look red to the eye.' },
  { prompt: 'Why do different elements emit different flame colors?', correct: 'Their electrons have different energy gaps', wrong: ['They have different numbers of neutrons', 'They burn at exactly the same temperature', 'They all emit the same photons'], explain: 'Each element has its own set of energy levels, so the photons released have different energies and colors.' },
  { prompt: 'Why can a flame test not tell two isotopes of the same metal apart?', correct: 'Isotopes have the same electron arrangement', wrong: ['Isotopes have different numbers of electrons', 'Isotopes do not burn', 'Isotopes give completely different colors'], explain: 'Isotopes differ only in neutrons. Their electrons, and therefore their light, are the same.' },
  { prompt: 'Which flame has the shorter wavelength: lilac or yellow?', correct: 'Lilac', wrong: ['Yellow', 'They are the same', 'Neither has a wavelength'], explain: 'Lilac is violet-blue light, which is shorter in wavelength than yellow.' },
  { prompt: 'Which metal would you choose for a blue firework?', correct: 'Copper', wrong: ['Sodium', 'Strontium', 'Calcium'], explain: 'Copper compounds give blue-green light, the basis of blue fireworks.' },
  { prompt: 'Why does sodium\'s yellow dominate a mixture of salts?', correct: 'Its emission is intense', wrong: ['It has the longest wavelength', 'It burns at the lowest temperature', 'It contains more electrons'], explain: 'Even a small amount of sodium produces a bright yellow that overwhelms weaker colors.' },
  { prompt: 'What happens to electrons in a flame before light is emitted?', correct: 'They are excited, then fall back and emit photons', wrong: ['They leave the atom forever', 'They join the nucleus', 'They split into protons'], explain: 'The flame supplies energy, the electrons move to higher levels, then relax and release light.' },
  { prompt: 'Which flame test result suggests copper?', correct: 'Blue-green', wrong: ['Bright yellow', 'Lilac', 'Crimson red'], explain: 'Copper salts give a blue-green flame, sometimes with a green edge.' },
  { prompt: 'Which flame color indicates the largest energy gap?', correct: 'Lilac', wrong: ['Yellow', 'Orange-red', 'Crimson red'], explain: 'Lilac is the shortest wavelength of these colors, so its photons carry the most energy.' },
  { prompt: 'A flame test gives a bright yellow flame. Which metal is present?', correct: 'Sodium', wrong: ['Potassium', 'Calcium', 'Barium'], explain: 'Bright yellow is the sodium flame color.' },
  { prompt: 'A flame test gives a crimson red flame. Which metal is present?', correct: 'Strontium', wrong: ['Barium', 'Copper', 'Sodium'], explain: 'Crimson red is the strontium flame color.' },
  { prompt: 'Which salt would you avoid when testing for potassium?', correct: 'Sodium chloride', wrong: ['Potassium chloride', 'Calcium chloride', 'Barium chloride'], explain: 'Sodium\'s bright yellow would mask the lilac of potassium.' },
  { prompt: 'Why is cobalt glass used in a flame test?', correct: 'It filters out the yellow of sodium', wrong: ['It makes the flame hotter', 'It adds a blue color to the flame', 'It stops the metal from reacting'], explain: 'Cobalt glass absorbs yellow light, so a lilac potassium flame becomes easier to see.' },
];

export function flameQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_FLAME_QUESTIONS : FLAME_QUESTIONS;
  const ids = drawIds(hard ? 'flame:hard' : 'flame', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const q = pool[index];
    return choice({ unit: U[5], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain });
  });
}
/* ------------------------------------------------------------------ unit 6 */

const POLY_ANIONS = new Set(['NO₃⁻', 'NO₂⁻', 'OH⁻', 'SO₄²⁻', 'SO₃²⁻', 'CO₃²⁻', 'PO₄³⁻', 'HCO₃⁻', 'ClO⁻', 'ClO₃⁻', 'ClO₄⁻', 'MnO₄⁻', 'Cr₂O₇²⁻', 'CrO₄²⁻', 'CN⁻']);
const TRANSITION_CATIONS = new Set(['Fe²⁺', 'Fe³⁺', 'Cu⁺', 'Cu²⁺', 'Sn²⁺', 'Sn⁴⁺', 'Pb²⁺', 'Pb⁴⁺', 'Cr³⁺', 'Mn⁴⁺', 'Co²⁺', 'Ag⁺', 'Zn²⁺', 'Au³⁺', 'Hg²⁺']);

const isHardCompound = (entry) => entry.type === 'covalent'
  || (entry.type === 'ionic' && (POLY_ANIONS.has(entry.an) || TRANSITION_CATIONS.has(entry.cat)));

const forgePool = (hard) => COMPOUNDS.filter((c) => c.name && c.formula && (!hard || isHardCompound(c)));

export function forgeQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = forgePool(hard);
  const ids = drawIds(hard ? 'forge:hard' : 'forge', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const entry = pool[index];
    const ionic = entry.type === 'ionic';
    return {
      kind: 'text',
      unit: U[6],
      prompt: `Write the formula for <span class="mono">${entry.name}</span>.`,
      hint: ionic
        ? `Cation ${entry.cat} and anion ${entry.an}. Make the total charge zero.`
        : 'Use the prefixes to decide how many of each atom.',
      accept: [formulaKey(entry.formula)],
      solution: entry.formula,
      explain: ionic
        ? `${entry.cat} pairs with ${entry.an} so the charges cancel, giving ${entry.formula}.`
        : `${entry.name} uses prefixes for each atom count, giving ${entry.formula}.`,
    };
  });
}

export function nameQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = forgePool(hard);
  const ids = drawIds(hard ? 'name:hard' : 'name', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const entry = pool[index];
    const others = COMPOUNDS.filter((c) => c.formula !== entry.formula);
    const wrong = [];
    const used = new Set([entry.name]);
    for (const other of shuffle(others)) {
      if (used.has(other.name)) continue;
      if (other.type === entry.type || Math.random() < 0.35) {
        used.add(other.name);
        wrong.push(other.name);
      }
      if (wrong.length === 3) break;
    }
    return choice({
      unit: U[6],
      prompt: `What is the name of <span class="mono">${entry.formula}</span>?`,
      visual: `<div style="font-family:var(--mono);font-size:1.5rem;letter-spacing:.02em">${entry.formula.replace(/(?<=[A-Za-z)\]])(\d+)/g, '<sub>$1</sub>')}</div>`,
      correct: entry.name,
      wrong: wrong.slice(0, 3),
      explain: entry.type === 'ionic'
        ? `Ionic: cation first (${entry.cat}), anion second (${entry.an}).`
        : 'Covalent: the prefixes tell you the number of each atom.',
    });
  });
}

export function prefixQuestions(count = 8, difficulty = 'normal') {
  if (difficulty === 'hard') {
    const items = PREFIXES.flatMap((p) => [
      {
        prompt: `How many atoms does <strong>${p.prefix}</strong> indicate?`,
        correct: String(p.n),
        wrong: sample(PREFIXES.filter((x) => x.n !== p.n), 3).map((x) => String(x.n)),
        explain: `${p.prefix} means ${p.n}. Example: ${p.example}.`,
      },
      {
        prompt: `Which prefix belongs with <strong>${p.n}</strong> atoms?`,
        correct: p.prefix,
        wrong: sample(PREFIXES.filter((x) => x.n !== p.n), 3).map((x) => x.prefix),
        explain: `${p.n} is ${p.prefix} (${p.example}).`,
      },
    ]);
    const ids = drawIds('prefix:hard', items.map((_, i) => i), count);
    return ids.map((index) => {
      const item = items[index];
      return choice({
        unit: U[6],
        prompt: item.prompt,
        correct: item.correct,
        wrong: item.wrong,
        explain: item.explain,
      });
    });
  }

  const ids = drawIds('prefix', PREFIXES.map((_, i) => i), count);
  return ids.map((index) => {
    const p = PREFIXES[index];
    const others = sample(PREFIXES.filter((x) => x.n !== p.n), 3).map((x) => x.prefix);
    return choice({
      unit: U[6],
      prompt: `Which prefix means <strong>${p.n}</strong>?`,
      correct: p.prefix,
      wrong: others,
      explain: `${p.n} is ${p.prefix} (${p.example}).`,
      hint: PREFIXES.map((x) => x.prefix.replace('-', '')).join(', '),
    });
  });
}

/* ------------------------------------------------------------------ unit 7 */

export const GROUP_QUESTIONS = [
  { prompt: 'What is the family name of Group 1 (excluding hydrogen)?', correct: 'Alkali metals', wrong: ['Alkaline earth metals', 'Halogens', 'Noble gases'], explain: 'Group 1 metals are the alkali metals, soft, shiny and reactive with water.' },
  { prompt: 'Which family is Group 2?', correct: 'Alkaline earth metals', wrong: ['Alkali metals', 'Chalcogens', 'Transition metals'], explain: 'Group 2 is the alkaline earth metals (Be, Mg, Ca, Sr, Ba, Ra).' },
  { prompt: 'Which family contains oxygen, sulfur and selenium?', correct: 'Chalcogens', wrong: ['Halogens', 'Noble gases', 'Alkaline earth metals'], explain: 'Group 16 elements are the chalcogens. Oxygen and sulfur are the famous members.' },
  { prompt: 'Which family is Group 17?', correct: 'Halogens', wrong: ['Noble gases', 'Alkali metals', 'Chalcogens'], explain: 'Group 17 contains F, Cl, Br, I, At and Ts. These are the halogens.' },
  { prompt: 'Which family is essentially unreactive because its valence shell is full?', correct: 'Noble gases', wrong: ['Alkali metals', 'Halogens', 'Transition metals'], explain: 'Group 18 has a full valence shell, so noble gases rarely react.' },
  { prompt: 'The lanthanides and actinides together are called the…', correct: 'Inner transition metals', wrong: ['Transition metals', 'Alkaline earth metals', 'Metalloids'], explain: 'The f-block rows below the main table are the inner transition metals.' },
  { prompt: 'Which series runs from atomic number 89 to 103?', correct: 'Actinides', wrong: ['Lanthanides', 'Halogens', 'Chalcogens'], explain: 'Actinides are elements 89–103; lanthanides are 57–71.' },
  { prompt: 'Which block contains the transition metals?', correct: 'd-block (Groups 3–12)', wrong: ['s-block (Groups 1–2)', 'p-block (Groups 13–18)', 'f-block'], explain: 'Transition metals fill the d subshell and sit in Groups 3–12.' },
  { prompt: 'Which family is the most reactive group of metals?', correct: 'Alkali metals', wrong: ['Transition metals', 'Noble gases', 'Chalcogens'], explain: 'Alkali metals have one valence electron and lose it easily, so they react readily.' },
  { prompt: 'Which family includes fluorine, chlorine and bromine?', correct: 'Halogens', wrong: ['Noble gases', 'Chalcogens', 'Alkali metals'], explain: 'Group 17 contains the halogens; the lighter members are highly reactive nonmetals, while the heaviest are borderline.' },
  { prompt: 'Which group number are the halogens?', correct: 'Group 17', wrong: ['Group 1', 'Group 2', 'Group 18'], explain: 'The halogens fill Group 17, one electron short of a full valence shell.' },
  { prompt: 'Which group number are the noble gases?', correct: 'Group 18', wrong: ['Group 1', 'Group 2', 'Group 17'], explain: 'The noble gases are Group 18, with full valence shells.' },
  { prompt: 'Which group number are the alkali metals?', correct: 'Group 1', wrong: ['Group 2', 'Group 16', 'Group 17'], explain: 'Group 1 holds the alkali metals, apart from hydrogen.' },
  { prompt: 'Which group number are the alkaline earth metals?', correct: 'Group 2', wrong: ['Group 1', 'Group 13', 'Group 18'], explain: 'Group 2 holds the alkaline earth metals.' },
  { prompt: 'Which group number are the chalcogens?', correct: 'Group 16', wrong: ['Group 15', 'Group 17', 'Group 18'], explain: 'Group 16 holds the chalcogens: oxygen, sulfur, selenium and the rest.' },
  { prompt: 'Which element is in group 17 and period 3?', correct: 'Chlorine', wrong: ['Fluorine', 'Bromine', 'Sulfur'], explain: 'Period 3, group 17 is chlorine (Z = 17).' },
  { prompt: 'Which element is in group 2 and period 4?', correct: 'Calcium', wrong: ['Magnesium', 'Strontium', 'Potassium'], explain: 'Period 4, group 2 is calcium (Z = 20).' },
  { prompt: 'Which element is a metalloid?', correct: 'Silicon', wrong: ['Sodium', 'Sulfur', 'Silver'], explain: 'Silicon sits on the staircase and has properties between metals and nonmetals.' },
  { prompt: 'Which element is a noble gas?', correct: 'Argon', wrong: ['Nitrogen', 'Chlorine', 'Calcium'], explain: 'Argon is in Group 18, the noble gases.' },
  { prompt: 'Which family is the most reactive group of nonmetals?', correct: 'Halogens', wrong: ['Noble gases', 'Chalcogens', 'Alkaline earth metals'], explain: 'Halogens need one electron to complete an octet, so they react readily.' },
  { prompt: 'Which family has full valence shells?', correct: 'Noble gases', wrong: ['Alkali metals', 'Halogens', 'Chalcogens'], explain: 'Group 18 elements have complete valence shells, which is why they are so unreactive.' },
  { prompt: 'Which family includes magnesium?', correct: 'Alkaline earth metals', wrong: ['Alkali metals', 'Transition metals', 'Halogens'], explain: 'Magnesium is in Group 2, the alkaline earth metals.' },
  { prompt: 'Which family includes neon?', correct: 'Noble gases', wrong: ['Halogens', 'Alkali metals', 'Chalcogens'], explain: 'Neon is in Group 18, the noble gases.' },
  { prompt: 'Which element is a transition metal?', correct: 'Iron', wrong: ['Calcium', 'Sulfur', 'Argon'], explain: 'Iron is in the d-block, Groups 3–12, so it is a transition metal.' },
  { prompt: 'Which family contains the elements with atomic numbers 57 to 71?', correct: 'Lanthanides', wrong: ['Actinides', 'Halogens', 'Alkaline earth metals'], explain: 'The first f-block row, 57–71, is the lanthanides.' },
  { prompt: 'Which block contains groups 13 to 18?', correct: 'p-block', wrong: ['s-block', 'd-block', 'f-block'], explain: 'Groups 13–18 fill the p subshell, so they form the p-block.' },
  { prompt: 'Which group has one valence electron?', correct: 'Group 1', wrong: ['Group 2', 'Group 17', 'Group 18'], explain: 'Group 1 atoms have a single valence electron, which they lose easily.' },
  { prompt: 'Which group has seven valence electrons?', correct: 'Group 17', wrong: ['Group 1', 'Group 2', 'Group 16'], explain: 'Group 17 atoms have seven valence electrons and gain one to complete an octet.' },
  { prompt: 'Which element is an alkali metal?', correct: 'Potassium', wrong: ['Calcium', 'Chlorine', 'Neon'], explain: 'Potassium is in Group 1, so it is an alkali metal.' },
  { prompt: 'Which element is a halogen?', correct: 'Bromine', wrong: ['Argon', 'Selenium', 'Lithium'], explain: 'Bromine is in Group 17, so it is a halogen.' },
];

export const HARD_GROUP_QUESTIONS = [
  { prompt: 'Which element has atomic number 35?', correct: 'Bromine', wrong: ['Chlorine', 'Iodine', 'Krypton'], explain: 'Z = 35 is bromine, a halogen in period 4.' },
  { prompt: 'Which element is in period 4, group 11?', correct: 'Copper', wrong: ['Zinc', 'Nickel', 'Silver'], explain: 'Period 4, group 11 is copper (Z = 29).' },
  { prompt: 'Which family contains the element with atomic number 34?', correct: 'Chalcogens', wrong: ['Halogens', 'Noble gases', 'Alkaline earth metals'], explain: 'Z = 34 is selenium, which is in Group 16, the chalcogens.' },
  { prompt: 'Which period contains the element with atomic number 55?', correct: 'Period 6', wrong: ['Period 4', 'Period 5', 'Period 7'], explain: 'Z = 55 is cesium, the first element of period 6.' },
  { prompt: 'How many elements are in period 3?', correct: '8', wrong: ['2', '18', '32'], explain: 'Period 3 runs from sodium to argon, which is 8 elements.' },
  { prompt: 'Which group contains the element with atomic number 53?', correct: 'Group 17', wrong: ['Group 15', 'Group 16', 'Group 18'], explain: 'Z = 53 is iodine, a halogen in Group 17.' },
  { prompt: 'Which element has 4 valence electrons and atomic number 14?', correct: 'Silicon', wrong: ['Carbon', 'Germanium', 'Aluminum'], explain: 'Z = 14 is silicon, in Group 14 with 4 valence electrons.' },
  { prompt: 'Which family has the highest first ionization energy?', correct: 'Noble gases', wrong: ['Alkali metals', 'Halogens', 'Alkaline earth metals'], explain: 'Noble gases hold their electrons tightly because their valence shells are full.' },
  { prompt: 'Which metal is liquid at room temperature?', correct: 'Mercury', wrong: ['Bromine', 'Gallium', 'Lead'], explain: 'Mercury is the only metal that is liquid at room temperature.' },
  { prompt: 'Which nonmetal is liquid at room temperature?', correct: 'Bromine', wrong: ['Mercury', 'Iodine', 'Chlorine'], explain: 'Bromine is a liquid nonmetal at room temperature; iodine is solid and chlorine is a gas.' },
  { prompt: 'Which element is a metalloid in period 3?', correct: 'Silicon', wrong: ['Aluminum', 'Phosphorus', 'Sulfur'], explain: 'Silicon is the metalloid in period 3. Aluminum is a metal and the other two are nonmetals.' },
  { prompt: 'Which family\'s atoms lose one electron most easily?', correct: 'Alkali metals', wrong: ['Halogens', 'Noble gases', 'Chalcogens'], explain: 'Alkali metals have one loosely held valence electron, so they lose it easily.' },
  { prompt: 'Which family\'s atoms gain one electron most easily?', correct: 'Halogens', wrong: ['Alkali metals', 'Noble gases', 'Alkaline earth metals'], explain: 'Halogens are one electron short of a full shell, so they gain one easily.' },
  { prompt: 'Which groups are missing from period 1?', correct: 'Groups 2 through 17', wrong: ['Groups 1 and 2', 'Groups 13 through 18', 'Groups 3 through 12'], explain: 'Period 1 holds only hydrogen and helium, in groups 1 and 18, so groups 2 through 17 are missing.' },
  { prompt: 'Which element is in group 16 and period 2?', correct: 'Oxygen', wrong: ['Sulfur', 'Selenium', 'Nitrogen'], explain: 'Period 2, group 16 is oxygen (Z = 8).' },
  { prompt: 'Which element has an electron configuration ending in 3p⁵?', correct: 'Chlorine', wrong: ['Fluorine', 'Bromine', 'Argon'], explain: 'Chlorine is 1s² 2s² 2p⁶ 3s² 3p⁵, so it ends in 3p⁵.' },
  { prompt: 'Which element is in group 1 and period 5?', correct: 'Rubidium', wrong: ['Potassium', 'Cesium', 'Sodium'], explain: 'Period 5, group 1 is rubidium (Z = 37).' },
  { prompt: 'Which of these has the largest atomic radius?', correct: 'Cesium', wrong: ['Sodium', 'Lithium', 'Hydrogen'], explain: 'Atomic radius grows down a group, so cesium is the largest of these.' },
  { prompt: 'Which family contains the most reactive nonmetal?', correct: 'Halogens', wrong: ['Noble gases', 'Chalcogens', 'Alkaline earth metals'], explain: 'Fluorine, a halogen, is the most reactive nonmetal.' },
  { prompt: 'Which element is a gas at room temperature?', correct: 'Chlorine', wrong: ['Bromine', 'Iodine', 'Sulfur'], explain: 'Chlorine is a gas at room temperature; bromine is a liquid and iodine and sulfur are solids.' },
];

export function groupQuestions(count = 8, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_GROUP_QUESTIONS : GROUP_QUESTIONS;
  const ids = drawIds(hard ? 'group:hard' : 'group', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const q = pool[index];
    return choice({ unit: U[7], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain });
  });
}

export const GROUP_ROUNDS = [
  { key: 'alkali', label: 'an alkali metal (not hydrogen)', hint: 'Group 1, but H does not count.' },
  { key: 'alkaline', label: 'an alkaline earth metal', hint: 'Group 2.' },
  { key: 'chalcogen', label: 'a chalcogen', hint: 'Group 16.' },
  { key: 'halogen', label: 'a halogen', hint: 'Group 17.' },
  { key: 'noble', label: 'a noble gas', hint: 'Group 18.' },
  { key: 'transition', label: 'a transition metal', hint: 'Groups 3–12 in the d-block.' },
  { key: 'lanthanide', label: 'a lanthanide', hint: 'The first f-block row, 57–71.' },
  { key: 'actinide', label: 'an actinide', hint: 'The second f-block row, 89–103.' },
  { key: 'inner', label: 'an inner transition metal', hint: 'Either f-block row.' },
];

/* ------------------------------------------------------------------ unit 8 */

export const RUTHERFORD_QUESTIONS = [
  {
    prompt: 'In Rutherford\'s gold-foil experiment, what did he expect the alpha particles to do?',
    correct: 'Pass straight through the foil', wrong: ['Bounce straight back', 'Disappear inside the foil', 'Turn into electrons'],
    explain: 'The plum pudding model predicted a thin, spread-out positive charge, so alpha particles should pass through with little deflection.',
  },
  {
    prompt: 'What actually happened to most of the alpha particles?',
    correct: 'They passed straight through with little or no deflection', wrong: ['They bounced back', 'They were absorbed by the gold', 'They curved into circles'],
    explain: 'Most alpha particles went through undeflected, which showed the atom is mostly empty space.',
  },
  {
    prompt: 'What did the small number of alpha particles that bounced back reveal?',
    correct: 'A tiny, dense, positively charged nucleus', wrong: ['A uniform positive sphere', 'Electrons in the nucleus', 'That gold is radioactive'],
    explain: 'A few particles were strongly repelled, meaning the positive charge and most of the mass are concentrated in a small region.',
  },
  {
    prompt: 'Why did some alpha particles deflect as they passed through the foil?',
    correct: 'They were repelled by a positive nucleus', wrong: ['They hit electrons head-on', 'Gravity pulled them down', 'The foil was magnetic'],
    explain: 'Alpha particles are positive, so they are repelled by the positive nucleus. The closer they pass, the more they deflect.',
  },
  {
    prompt: 'Which model did Rutherford\'s results replace?',
    correct: 'The plum pudding model', wrong: ['The Bohr model', 'The quantum mechanical model', 'The billiard-ball model'],
    explain: 'Thomson\'s plum pudding model had electrons embedded in a spread-out positive charge; the gold-foil results ruled it out.',
  },
  {
    prompt: 'Roughly how does the size of a nucleus compare with the size of its atom?',
    correct: 'About 1/10,000 the diameter', wrong: ['About half the diameter', 'About 1/10 the diameter', 'About the same size'],
    explain: 'Atoms are about 10⁻¹⁰ m across; nuclei about 10⁻¹⁴ m. The nucleus is around 1/10,000 of the atom\'s diameter.',
  },
  {
    prompt: 'What did Rutherford conclude about where the atom\'s mass is?',
    correct: 'Most of it is concentrated in the nucleus', wrong: ['It is spread evenly through the atom', 'It is carried by the electrons', 'It is stored in empty space'],
    explain: 'Only a tiny, massive, positive nucleus could repel alpha particles strongly enough to send them backwards.',
  },
  {
    prompt: 'Who carried out the gold-foil experiment?',
    correct: 'Rutherford, with Geiger and Marsden', wrong: ['Thomson, with Millikan', 'Bohr and Planck', 'Dalton and Lavoisier'],
    explain: 'Ernest Rutherford directed the experiment; Hans Geiger and Ernest Marsden fired the alpha particles and counted the deflections.',
  },
  {
    prompt: 'Which observation is the strongest evidence for a small, dense nucleus?',
    correct: 'A few alpha particles deflected by more than 90°', wrong: ['Most particles passed through', 'The gold foil was thin', 'Electrons were detected around the foil'],
    explain: 'Large-angle deflections require a concentrated positive charge, not a spread-out one.',
  },
  {
    prompt: 'What did Rutherford\'s model still fail to explain?',
    correct: 'Why electrons do not spiral into the nucleus', wrong: ['That atoms are mostly empty space', 'That the nucleus is positive', 'That alpha particles exist'],
    explain: 'Classical physics predicted orbiting electrons would radiate energy and collapse. Bohr addressed this with quantized energy levels.',
  },
  {
    prompt: 'Most of the volume of an atom is…',
    correct: 'empty space', wrong: ['the nucleus', 'electrons packed together', 'protons'],
    explain: 'The nucleus is tiny compared with the atom, so almost all of the atom\'s volume is empty space.',
  },
  {
    prompt: 'What is the charge of the nucleus?',
    correct: 'Positive', wrong: ['Negative', 'Neutral', 'It changes with temperature'],
    explain: 'Protons are positive, so the nucleus is positive. That is why positive alpha particles are repelled.',
  },
  {
    prompt: 'Which particle did Rutherford fire at the gold foil?',
    correct: 'Alpha particles', wrong: ['Electrons', 'Neutrons', 'Protons'],
    explain: 'Rutherford\'s team used alpha particles from a radioactive source.',
  },
  {
    prompt: 'An alpha particle is the same as…',
    correct: 'a helium nucleus', wrong: ['a hydrogen nucleus', 'an electron', 'a neutron'],
    explain: 'An alpha particle has 2 protons and 2 neutrons, the same as a helium-4 nucleus.',
  },
  {
    prompt: 'Why was gold used for the foil?',
    correct: 'It can be hammered into a thin sheet', wrong: ['It is radioactive', 'It is magnetic', 'It melts easily'],
    explain: 'Gold is malleable, so it can be rolled thin enough for alpha particles to pass through.',
  },
  {
    prompt: 'If the positive charge were spread evenly, alpha particles would…',
    correct: 'pass through with little deflection', wrong: ['all bounce back', 'stop in the foil', 'turn into light'],
    explain: 'A spread-out charge cannot repel an alpha particle strongly, so the plum pudding model predicted small deflections.',
  },
  {
    prompt: 'Which model had electrons embedded in a positive pudding?',
    correct: 'The plum pudding model', wrong: ['The Bohr model', 'The nuclear model', 'The quantum model'],
    explain: 'Thomson\'s plum pudding model described electrons scattered inside a positive sphere.',
  },
  {
    prompt: 'What did the pattern of deflections show?',
    correct: 'Most passed straight, a few deflected a lot', wrong: ['All deflected equally', 'None passed through', 'All bounced back'],
    explain: 'That pattern is the signature of a small, dense, positive nucleus inside a mostly empty atom.',
  },
  {
    prompt: 'Which force pushes alpha particles away from the nucleus?',
    correct: 'Electrostatic repulsion', wrong: ['Gravity', 'Magnetism', 'Friction'],
    explain: 'Both the alpha particle and the nucleus are positive, so the electric force repels them.',
  },
  {
    prompt: 'What is the approximate diameter of an atom?',
    correct: '10⁻¹⁰ m', wrong: ['10⁻¹⁴ m', '10⁻⁶ m', '10⁻² m'],
    explain: 'Atoms are about 10⁻¹⁰ m across, which is 0.1 nm.',
  },
  {
    prompt: 'What is the approximate diameter of a nucleus?',
    correct: '10⁻¹⁴ m', wrong: ['10⁻¹⁰ m', '10⁻⁸ m', '10⁻² m'],
    explain: 'Nuclei are about 10⁻¹⁴ m across, roughly 10,000 times smaller than the atom.',
  },
  {
    prompt: 'What did Rutherford propose sits at the centre of the atom?',
    correct: 'A small, dense, positive nucleus', wrong: ['A large negative cloud', 'A pair of electrons', 'Nothing at all'],
    explain: 'The large-angle deflections led Rutherford to propose a tiny, dense, positive nucleus.',
  },
  {
    prompt: 'Who proposed the plum pudding model?',
    correct: 'Thomson', wrong: ['Rutherford', 'Bohr', 'Dalton'],
    explain: 'J. J. Thomson proposed the plum pudding model after discovering the electron.',
  },
  {
    prompt: 'Why did most alpha particles pass through undeflected?',
    correct: 'They passed far from any nucleus', wrong: ['They were attracted to electrons', 'They had no charge', 'The foil had no atoms'],
    explain: 'The nucleus is tiny, so most alpha particles pass through the empty space around it.',
  },
];

export const HARD_RUTHERFORD_QUESTIONS = [
  {
    prompt: 'Which observation rules out the plum pudding model?',
    correct: 'A few alpha particles deflected by more than 90°', wrong: ['Most particles passed straight through', 'The foil was thin', 'The particles were positive'],
    explain: 'A spread-out positive charge could not produce large-angle deflections. Only a concentrated charge can.',
  },
  {
    prompt: 'Why did so few alpha particles bounce back?',
    correct: 'The nucleus is tiny', wrong: ['The nucleus has no charge', 'Alpha particles are fast', 'Gold is dense'],
    explain: 'An alpha particle must pass close to a nucleus to be repelled strongly, and that is rare.',
  },
  {
    prompt: 'About how many alpha particles in 8,000 came straight back?',
    correct: 'About 1', wrong: ['About 100', 'About 4,000', 'About 8,000'],
    explain: 'Rutherford\'s team found roughly 1 in 8,000 alpha particles deflected by more than 90°.',
  },
  {
    prompt: 'What could Rutherford\'s model not explain?',
    correct: 'Why electrons do not spiral into the nucleus', wrong: ['Why the nucleus is positive', 'Why most particles pass through', 'Why atoms are mostly empty space'],
    explain: 'Classical physics says an orbiting electron should radiate energy and fall in. Bohr added quantized orbits to fix this.',
  },
  {
    prompt: 'Which evidence shows the nucleus is positive?',
    correct: 'Alpha particles are repelled by it', wrong: ['Alpha particles pass through', 'The foil is gold', 'Electrons are light'],
    explain: 'Alpha particles are positive, so repulsion means the nucleus is positive too.',
  },
  {
    prompt: 'Which evidence shows the mass is concentrated?',
    correct: 'Large-angle deflections', wrong: ['Most particles pass straight', 'The foil is thin', 'The source is radioactive'],
    explain: 'Only a massive, concentrated object can turn a fast alpha particle around.',
  },
  {
    prompt: 'What did Geiger and Marsden actually measure?',
    correct: 'The number of alpha particles at each angle', wrong: ['The mass of the gold foil', 'The charge of an electron', 'The speed of light'],
    explain: 'They counted scintillations at different angles to build the deflection pattern.',
  },
  {
    prompt: 'Why is the experiment done in a vacuum?',
    correct: 'Air would stop the alpha particles', wrong: ['Gold reacts with air', 'Alpha particles need oxygen', 'To make the foil heavier'],
    explain: 'Alpha particles lose energy quickly in air, so the apparatus is evacuated.',
  },
  {
    prompt: 'If the nucleus were the size of a marble, how big would the atom be?',
    correct: 'About 100 metres across', wrong: ['About 1 metre across', 'About the same size', 'About 10 metres across'],
    explain: 'The atom is about 10,000 times wider than its nucleus, so a 1 cm marble gives an atom about 100 m across.',
  },
  {
    prompt: 'Which force holds the nucleus together?',
    correct: 'The strong nuclear force', wrong: ['Gravity', 'Electrostatic attraction', 'Magnetism'],
    explain: 'The strong nuclear force binds protons and neutrons, overcoming the repulsion between protons.',
  },
  {
    prompt: 'Why do alpha particles lose energy in the foil?',
    correct: 'They collide with electrons and nuclei', wrong: ['They are absorbed by gold atoms', 'They turn into light', 'They lose their charge'],
    explain: 'The particles transfer energy to the electrons and nuclei they pass, so they slow down.',
  },
  {
    prompt: 'What did Rutherford conclude about the electrons?',
    correct: 'They orbit far outside a tiny nucleus', wrong: ['They sit inside the nucleus', 'They do not exist', 'They carry most of the mass'],
    explain: 'The nucleus holds nearly all the mass, while the light electrons occupy the space around it.',
  },
  {
    prompt: 'Why did Rutherford use a thin gold foil?',
    correct: 'So alpha particles would pass through instead of being absorbed', wrong: ['So the foil would be radioactive', 'So the gold would melt', 'So the electrons would stop'],
    explain: 'A thin foil lets most alpha particles through, so their deflections show the inside of the atom.',
  },
  {
    prompt: 'What would happen if the positive charge were spread through the whole atom?',
    correct: 'Alpha particles would barely deflect', wrong: ['Alpha particles would all bounce back', 'Alpha particles would stop at the surface', 'Alpha particles would become neutral'],
    explain: 'A spread-out charge cannot repel an alpha particle strongly, so the deflections would be small.',
  },
];

export function rutherfordQuestions(count = 4, difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_RUTHERFORD_QUESTIONS : RUTHERFORD_QUESTIONS;
  const ids = drawIds(hard ? 'rutherford:hard' : 'rutherford', pool.map((_, i) => i), count);
  return ids.map((index) => {
    const q = pool[index];
    return choice({ unit: U[8], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain });
  });
}

/* ------------------------------------------------------------------ final mixed exam */

export function finalExamQuestions() {
  const groups = [
    ['thermal', thermalQuestions(3)],
    ['mass', massQuestions(1)],
    ['density', densityQuestions(1)],
    ['sigfig', sigFigQuestions(1)],
    ['precision', precisionQuestions(1)],
    ['property', propertyQuestions(2)],
    ['atom', atomQuestions(2)],
    ['ion', ionQuestions(1)],
    ['photon', photonQuestions(2)],
    ['spectrum', spectrumQuestions(1)],
    ['flame', flameQuestions(1)],
    ['forge', forgeQuestions(2)],
    ['name', nameQuestions(2)],
    ['prefix', prefixQuestions(1)],
    ['group', groupQuestions(2)],
    ['rutherford', rutherfordQuestions(2)],
  ];
  const all = groups.flatMap(([game, questions]) => questions.map((q) => ({ ...q, game })));
  return shuffle(all).slice(0, FINAL_EXAM_COUNT);
}
