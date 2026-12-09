/* Question banks. Each game pulls a themed set; the final exam pulls from all of them. */

import { pick, randomInt, sample, sci, shuffle } from '../lib/dom.js';
import { wavelengthToCss } from '../lib/color.js';
import { CONSTANTS } from './spectrum.js';
import { COMPOUNDS, PREFIXES, formulaKey } from './compounds.js';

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
const photonVisual = (nm) => `
  <div class="photon" style="--photon:${wavelengthToCss(nm)}">
    <span class="ring"></span><span class="ring"></span><span class="core"></span>
  </div>
  <div class="swatches"><span class="swatch"><i style="--sw:${wavelengthToCss(nm)}"></i>${nm} nm</span></div>`;


/* ------------------------------------------------------------------ unit 1 */

export function thermalQuestions(count = 10) {
  const items = [];
  const seen = new Set();
  const add = (q) => { if (!seen.has(q.prompt)) { seen.add(q.prompt); items.push(q); } };
  let attempts = 0;
  while (items.length < count && attempts < count * 120) {
    attempts += 1;
    if (Math.random() < 0.58) {
      const c = randomInt(-140, 460);
      const value = c + 273.15;
      add(numeric({
        unit: U[1],
        prompt: `Convert <span class="mono">${c} °C</span> to kelvin.`,
        value,
        tolerance: 0.4,
        unitLabel: 'K',
        solution: `${value.toFixed(2).replace(/\.?0+$/, '')} K`,
        explain: `K = °C + 273.15 → ${c} + 273.15 = ${value.toFixed(2)} K. Some classes use +273; both are accepted here.`,
        hint: 'Kelvin = Celsius + 273.15',
      }));
    } else {
      const k = randomInt(120, 760);
      const value = k - 273.15;
      add(numeric({
        unit: U[1],
        prompt: `Convert <span class="mono">${k} K</span> to degrees Celsius.`,
        value,
        tolerance: 0.4,
        unitLabel: '°C',
        solution: `${Number(value.toFixed(2))} °C`,
        explain: `°C = K − 273.15 → ${k} − 273.15 = ${Number(value.toFixed(2))} °C.`,
        hint: 'Celsius = Kelvin − 273.15',
      }));
    }
  }
  return items;
}

export function massQuestions(count = 8) {
  const makers = [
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
        prompt: "A sample of mercury(II) oxide is heated and completely decomposes into liquid mercury and oxygen gas. The total mass of the products is chosen to be " + `<span class="mono">${total}.0 g</span>. If <span class="mono">${oxygen}.0 g</span> of oxygen forms, what mass of mercury forms?`,
        value: total - oxygen,
        tolerance: 0.15,
        unitLabel: 'g',
        solution: `${total - oxygen}.0 g`,
        explain: `Mass is conserved: mercury = ${total}.0 − ${oxygen}.0 = ${total - oxygen}.0 g.`,
      });
    },
  ];
  const out = [];
  const seen = new Set();
  const add = (q) => { if (!seen.has(q.prompt)) { seen.add(q.prompt); out.push(q); } };
  let guard = 0;
  while (out.length < count && guard < count * 80) {
    guard += 1;
    add(pick(makers)());
  }
  return out;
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
];

export function densityQuestions(count = 8) {
  const out = [];
  const seen = new Set();
  const add = (q) => { if (!seen.has(q.prompt)) { seen.add(q.prompt); out.push(q); } };
  let guard = 0;
  while (out.length < count && guard < count * 80) {
    guard += 1;
    const mat = pick(MATERIALS);
    const mode = pick(['d', 'm', 'v']);
    if (mode === 'd') {
      const v = randomInt(5, 42);
      const m = Number((mat.d * v).toFixed(1));
      const actual = Number((m / v).toFixed(3));
      add(numeric({
        unit: U[1],
        prompt: `A <span class="mono">${m} g</span> block of ${mat.name} has a volume of <span class="mono">${v} cm³</span>. What is its density?`,
        value: actual,
        tolerance: autoTol(actual, 0.025),
        unitLabel: 'g/cm³',
        solution: `${actual} g/cm³`,
        explain: `d = m / V = ${m} g ÷ ${v} cm³ ≈ ${actual} g/cm³.`,
        hint: 'd = m / V',
      }));
    } else if (mode === 'm') {
      const v = randomInt(6, 40);
      const m = Number((mat.d * v).toFixed(1));
      add(numeric({
        unit: U[1],
        prompt: `What is the mass of <span class="mono">${v} cm³</span> of ${mat.name}? Its density is <span class="mono">${mat.d} g/cm³</span>.`,
        value: m,
        tolerance: autoTol(m, 0.02),
        unitLabel: 'g',
        solution: `${m} g`,
        explain: `m = d × V = ${mat.d} × ${v} ≈ ${m} g.`,
        hint: 'm = d × V',
      }));
    } else {
      const v = randomInt(4, 26);
      const m = Number((mat.d * v).toFixed(1));
      const actual = Number((m / mat.d).toFixed(2));
      add(numeric({
        unit: U[1],
        prompt: `What volume does <span class="mono">${m} g</span> of ${mat.name} occupy? Its density is <span class="mono">${mat.d} g/cm³</span>.`,
        value: actual,
        tolerance: Math.max(actual * 0.02, 0.1),
        unitLabel: 'cm³',
        solution: `${actual} cm³`,
        explain: `V = m / d = ${m} ÷ ${mat.d} ≈ ${actual} cm³.`,
        hint: 'V = m / d',
      }));
    }
  }
  return out;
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
];

export function sigFigQuestions(count = 6) {
  return sample(SIGFIG_ITEMS, count).map((item) => choice({
    unit: U[2],
    prompt: `How many significant figures are in <span class="mono">${item.display}</span>?`,
    correct: String(item.sig),
    wrong: [...new Set([String(item.sig + 1), String(Math.max(1, item.sig - 1)), String(item.display.replace(/[^0-9]/g, '').length)])].filter((v) => v !== String(item.sig)),
    explain: item.note,
    hint: 'Count from the first nonzero digit; decide separately whether trailing zeros count.',
  }));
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
];

export function precisionQuestions(count = 8) {
  return sample(PRECISION_QUESTIONS, count).map((q) => choice({
    unit: U[2],
    prompt: q.prompt,
    correct: q.correct,
    wrong: q.wrong,
    explain: q.explain,
    hint: 'Is this + / − (decimal places) or × / ÷ (significant figures)?',
  }));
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
];

export function propertyQuestions(count = 6) {
  return sample(PROPERTY_ITEMS, count).map((item) => choice({
    unit: U[3],
    prompt: `Classify: <span class="mono">${item.label}</span>`,
    correct: item.bin === 'physical' ? 'Physical property' : 'Chemical property',
    wrong: [item.bin === 'physical' ? 'Chemical property' : 'Physical property', 'Both equally', 'Neither. It is a change, not a property'],
    explain: item.why,
    hint: 'Does the substance keep its identity?',
  }));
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
];

export function atomQuestions(count = 8) {
  return sample(ATOM_QUESTIONS, count).map((q) => {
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
];

export function ionQuestions(count = 8) {
  return sample(ION_QUESTIONS, count).map((q) => {
    if (q.kind === 'number') {
      return numeric({ unit: U[4], prompt: q.prompt, value: q.value, tolerance: q.tolerance, unitLabel: q.unitLabel, solution: q.solution, explain: q.explain });
    }
    return choice({ unit: U[4], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain });
  });
}

/* ------------------------------------------------------------------ unit 5 */

const LASER_NM = [405, 450, 480, 532, 589, 633, 650, 680, 700];

export function photonQuestions(count = 8) {
  const out = [];
  const seen = new Set();
  const add = (q) => { if (!seen.has(q.prompt)) { seen.add(q.prompt); out.push(q); } };
  let guard = 0;
  while (out.length < count && guard < count * 120) {
    guard += 1;
    const mode = pick(['e-from-nm', 'e-from-hz', 'hz-from-nm', 'nm-from-e', 'broglie-electron', 'broglie-object']);
    if (mode === 'e-from-nm') {
      const nm = pick(LASER_NM);
      const value = (H * C) / (nm * 1e-9);
      add(numeric({
        unit: U[5],
        prompt: `A photon has a wavelength of <span class="mono">${nm} nm</span>. What is its energy?`,
        visual: photonVisual(nm),
        value,
        tolerance: autoTol(value, 0.05),
        unitLabel: 'J',
        solution: `${sci(value, 3)} J`,
        explain: `E = hc/λ. Convert nm to m: ${nm} nm = ${nm} × 10⁻⁹ m. Then E = (6.626 × 10⁻³⁴)(2.998 × 10⁸) / (${nm} × 10⁻⁹) = ${sci(value, 3)} J.`,
        hint: 'E = hc / λ, use λ in metres.',
      }));
    } else if (mode === 'e-from-hz') {
      const nu = pick([3.0e14, 4.5e14, 5.0e14, 6.0e14, 7.5e14, 1.0e15]);
      const value = H * nu;
      add(numeric({
        unit: U[5],
        prompt: `A photon has a frequency of <span class="mono">${sci(nu, 2)} Hz</span>. What is its energy?`,
        value,
        tolerance: autoTol(value, 0.05),
        unitLabel: 'J',
        solution: `${sci(value, 3)} J`,
        explain: `E = hν = (6.626 × 10⁻³⁴ J·s)(${sci(nu, 2)} Hz) = ${sci(value, 3)} J.`,
        hint: 'E = hν',
      }));
    } else if (mode === 'hz-from-nm') {
      const nm = pick(LASER_NM);
      const value = C / (nm * 1e-9);
      add(numeric({
        unit: U[5],
        prompt: `What is the frequency of light with a wavelength of <span class="mono">${nm} nm</span>?`,
        visual: photonVisual(nm),
        value,
        tolerance: autoTol(value, 0.04),
        unitLabel: 'Hz',
        solution: `${sci(value, 3)} Hz`,
        explain: `c = λν, so ν = c/λ = (2.998 × 10⁸ m/s) / (${nm} × 10⁻⁹ m) = ${sci(value, 3)} Hz.`,
        hint: 'ν = c / λ',
      }));
    } else if (mode === 'nm-from-e') {
      const e = pick([3.0e-19, 4.0e-19, 5.0e-19, 6.0e-19]);
      const value = ((H * C) / e) * 1e9;
      add(numeric({
        unit: U[5],
        prompt: `A photon has an energy of <span class="mono">${sci(e, 2)} J</span>. What is its wavelength in nanometres?`,
        value,
        tolerance: autoTol(value, 0.05),
        unitLabel: 'nm',
        solution: `${value.toFixed(0)} nm`,
        explain: `E = hc/λ → λ = hc/E = ${sci(H * C, 3)} / ${sci(e, 2)} = ${sci(value * 1e-9, 3)} m = ${value.toFixed(0)} nm.`,
        hint: 'λ = hc / E; multiply by 10⁹ for nm.',
      }));
    } else if (mode === 'broglie-electron') {
      const v = pick([1.0e6, 2.0e6, 3.0e6]);
      const value = H / (CONSTANTS.m_e * v);
      add(numeric({
        unit: U[5],
        prompt: `What is the de Broglie wavelength of an electron (m = 9.109 × 10⁻³¹ kg) moving at <span class="mono">${sci(v, 1)} m/s</span>?`,
        value,
        tolerance: autoTol(value, 0.05),
        unitLabel: 'm',
        solution: `${sci(value, 3)} m`,
        explain: `λ = h/(mv) = 6.626 × 10⁻³⁴ / (9.109 × 10⁻³¹ × ${sci(v, 1)}) = ${sci(value, 3)} m.`,
        hint: 'λ = h / (m v), with mass in kg and speed in m/s.',
      }));
    } else {
      const [mass, speed, obj] = pick([
        [0.145, 40.0, 'baseball'],
        [0.057, 25.0, 'golf ball'],
        [70.0, 8.0, 'runner'],
        [1000.0, 30.0, 'car'],
      ]);
      const value = H / (mass * speed);
      add(numeric({
        unit: U[5],
        prompt: `What is the de Broglie wavelength of a <span class="mono">${mass} kg</span> ${obj} moving at <span class="mono">${speed} m/s</span>?`,
        value,
        tolerance: autoTol(value, 0.05),
        unitLabel: 'm',
        solution: `${sci(value, 3)} m`,
        explain: `λ = h/(mv) = 6.626 × 10⁻³⁴ / (${mass} × ${speed}) = ${sci(value, 3)} m, far too small to detect.`,
        hint: 'λ = h / (m v)',
      }));
    }
  }
  return out;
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
];

export function spectrumQuestions(count = 8) {
  return sample(SPECTRUM_QUESTIONS, count).map((q) => choice({
    unit: U[5], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain,
  }));
}

export const FLAME_QUESTIONS = [
  { prompt: 'Which metal produces a pale green flame?', correct: 'Barium', wrong: ['Strontium', 'Copper', 'Sodium'], explain: 'Barium salts burn pale green, barium is used in green fireworks.' },
  { prompt: 'Strontium salts produce which flame color?', correct: 'Crimson red', wrong: ['Pale green', 'Brilliant white', 'Lilac'], explain: 'Strontium gives a crimson red flame and is a common red-firework ingredient.' },
  { prompt: 'A firework burns blue-green. Which metal is likely present?', correct: 'Copper', wrong: ['Sodium', 'Potassium', 'Calcium'], explain: 'Copper compounds produce blue-green flames (the exact shade depends on the halide).' },
  { prompt: 'Sodium produces which flame color?', correct: 'Bright yellow', wrong: ['Crimson red', 'Pale green', 'Lilac'], explain: 'Sodium’s intense yellow is a classic flame test, and it can mask weaker colors.' },
  { prompt: 'Potassium produces which flame color?', correct: 'Lilac', wrong: ['Orange-red', 'Blue-green', 'Crimson red'], explain: 'Potassium burns lilac or pale violet.' },
  { prompt: 'Calcium produces which flame color?', correct: 'Orange-red', wrong: ['Bright yellow', 'Pale green', 'Lilac'], explain: 'Calcium salts give an orange-red flame.' },
  { prompt: 'Why do different metal salts produce different flame colors?', correct: 'Their electrons fall through different energy gaps, emitting different photon energies.', wrong: ['They burn at different temperatures only.', 'They contain different amounts of oxygen.', 'The metal melts at a different temperature.'], explain: 'Heat excites electrons. When they relax, each element emits photons at its own set of energies, so each element has a characteristic color.' },
  { prompt: 'In a flame test, what produces the light?', correct: 'Excited electrons dropping to lower energy levels', wrong: ['Electrons being removed from the nucleus', 'Neutrons splitting', 'Protons turning into electrons'], explain: 'The flame supplies energy; electrons jump up, then fall back and emit a photon.' },
  { prompt: 'Lithium produces which flame color?', correct: 'Carmine red', wrong: ['Blue-green', 'Bright yellow', 'Pale green'], explain: 'Lithium gives a carmine (deep pink-red) flame.' },
  { prompt: 'Magnesium burns with which appearance?', correct: 'Brilliant white light', wrong: ['Deep blue flame', 'Pale green flame', 'No visible flame'], explain: 'Magnesium burns with an intense white light, the same effect used in sparklers.' },
];

export function flameQuestions(count = 8) {
  return sample(FLAME_QUESTIONS, count).map((q) => choice({
    unit: U[5], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain,
  }));
}

/* ------------------------------------------------------------------ unit 6 */

const FORGE_POOL = COMPOUNDS.filter((c) => c.name && c.formula);

export function forgeQuestions(count = 8) {
  const seen = new Set();
  const out = [];
  for (const entry of shuffle(FORGE_POOL)) {
    if (seen.has(entry.name)) continue;
    seen.add(entry.name);
    const ionic = entry.type === 'ionic';
    out.push({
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
    });
    if (out.length >= count) break;
  }
  return out;
}

export function nameQuestions(count = 8) {
  const out = [];
  const seen = new Set();
  for (const entry of shuffle(COMPOUNDS)) {
    if (seen.has(entry.formula)) continue;
    seen.add(entry.formula);
    const pool = COMPOUNDS.filter((c) => c.formula !== entry.formula);
    const wrong = [];
    const used = new Set([entry.name]);
    for (const other of shuffle(pool)) {
      if (used.has(other.name)) continue;
      if (other.type === entry.type || Math.random() < 0.35) {
        used.add(other.name);
        wrong.push(other.name);
      }
      if (wrong.length === 3) break;
    }
    if (wrong.length < 3) continue;
    out.push(choice({
      unit: U[6],
      prompt: `What is the name of <span class="mono">${entry.formula}</span>?`,
      visual: `<div style="font-family:var(--mono);font-size:1.5rem;letter-spacing:.02em">${entry.formula.replace(/(?<=[A-Za-z)\]])(\d+)/g, '<sub>$1</sub>')}</div>`,
      correct: entry.name,
      wrong: wrong.slice(0, 3),
      explain: entry.type === 'ionic'
        ? `Ionic: cation first (${entry.cat}), anion second (${entry.an}).`
        : 'Covalent: the prefixes tell you the number of each atom.',
    }));
    if (out.length >= count) break;
  }
  return out;
}

export function prefixQuestions(count = 8) {
  return sample(PREFIXES, count).map((p) => {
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
  { prompt: 'What is the family name of Group 1 (excluding hydrogen)?', correct: 'Alkali metals', wrong: ['Alkaline earth metals', 'Halogens', 'Noble gases'], explain: 'Group 1 metals are the alkali metals, soft, shiny and very reactive with water.' },
  { prompt: 'Which family is Group 2?', correct: 'Alkaline earth metals', wrong: ['Alkali metals', 'Chalcogens', 'Transition metals'], explain: 'Group 2 is the alkaline earth metals (Be, Mg, Ca, Sr, Ba, Ra).' },
  { prompt: 'Which family contains oxygen, sulfur and selenium?', correct: 'Chalcogens', wrong: ['Halogens', 'Noble gases', 'Alkaline earth metals'], explain: 'Group 16 elements are the chalcogens. Oxygen and sulfur are the famous members.' },
  { prompt: 'Which family is Group 17?', correct: 'Halogens', wrong: ['Noble gases', 'Alkali metals', 'Chalcogens'], explain: 'Group 17 contains F, Cl, Br, I, At and Ts. These are the halogens.' },
  { prompt: 'Which family is essentially unreactive because its valence shell is full?', correct: 'Noble gases', wrong: ['Alkali metals', 'Halogens', 'Transition metals'], explain: 'Group 18 has a full valence shell, so noble gases rarely react.' },
  { prompt: 'The lanthanides and actinides together are called the…', correct: 'Inner transition metals', wrong: ['Transition metals', 'Alkaline earth metals', 'Metalloids'], explain: 'The f-block rows below the main table are the inner transition metals.' },
  { prompt: 'Which series runs from atomic number 89 to 103?', correct: 'Actinides', wrong: ['Lanthanides', 'Halogens', 'Chalcogens'], explain: 'Actinides are elements 89–103; lanthanides are 57–71.' },
  { prompt: 'Which block contains the transition metals?', correct: 'd-block (Groups 3–12)', wrong: ['s-block (Groups 1–2)', 'p-block (Groups 13–18)', 'f-block'], explain: 'Transition metals fill the d subshell and sit in Groups 3–12.' },
  { prompt: 'Which family is the most reactive group of metals?', correct: 'Alkali metals', wrong: ['Transition metals', 'Noble gases', 'Chalcogens'], explain: 'Alkali metals have one valence electron and lose it easily, making them extremely reactive.' },
  { prompt: 'Which family includes fluorine, chlorine and bromine?', correct: 'Halogens', wrong: ['Noble gases', 'Chalcogens', 'Alkali metals'], explain: 'Group 17 contains the halogens; the lighter members are highly reactive nonmetals, while the heaviest are borderline.' },
];

export function groupQuestions(count = 8) {
  return sample(GROUP_QUESTIONS, count).map((q) => choice({
    unit: U[7], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain,
  }));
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
    prompt: 'In Rutherford’s gold-foil experiment, what did he expect the alpha particles to do?',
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
    explain: 'A few particles were strongly repelled, meaning the positive charge and most of the mass are concentrated in a very small region.',
  },
  {
    prompt: 'Why did some alpha particles deflect as they passed through the foil?',
    correct: 'They were repelled by a positive nucleus', wrong: ['They hit electrons head-on', 'Gravity pulled them down', 'The foil was magnetic'],
    explain: 'Alpha particles are positive, so they are repelled by the positive nucleus. The closer they pass, the more they deflect.',
  },
  {
    prompt: 'Which model did Rutherford’s results replace?',
    correct: 'The plum pudding model', wrong: ['The Bohr model', 'The quantum mechanical model', 'The billiard-ball model'],
    explain: 'Thomson’s plum pudding model had electrons embedded in a spread-out positive charge; the gold-foil results ruled it out.',
  },
  {
    prompt: 'Roughly how does the size of a nucleus compare with the size of its atom?',
    correct: 'About 1/10,000 the diameter', wrong: ['About half the diameter', 'About 1/10 the diameter', 'About the same size'],
    explain: 'Atoms are about 10⁻¹⁰ m across; nuclei about 10⁻¹⁴ m. The nucleus is around 1/10,000 of the atom’s diameter.',
  },
  {
    prompt: 'What did Rutherford conclude about where the atom’s mass is?',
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
    correct: 'A few alpha particles deflected by more than 90°', wrong: ['Most particles passed through', 'The gold foil was very thin', 'Electrons were detected around the foil'],
    explain: 'Large-angle deflections require a concentrated positive charge, not a spread-out one.',
  },
  {
    prompt: 'What did Rutherford’s model still fail to explain?',
    correct: 'Why electrons do not spiral into the nucleus', wrong: ['That atoms are mostly empty space', 'That the nucleus is positive', 'That alpha particles exist'],
    explain: 'Classical physics predicted orbiting electrons would radiate energy and collapse. Bohr addressed this with quantized energy levels.',
  },
];

export function rutherfordQuestions(count = 4) {
  return sample(RUTHERFORD_QUESTIONS, count).map((q) => choice({
    unit: U[8], prompt: q.prompt, correct: q.correct, wrong: q.wrong, explain: q.explain,
  }));
}

/* ------------------------------------------------------------------ final mixed exam */

export function finalExamQuestions() {
  const groups = [
    thermalQuestions(3),
    massQuestions(1),
    densityQuestions(1),
    sigFigQuestions(1),
    precisionQuestions(1),
    propertyQuestions(2),
    atomQuestions(2),
    ionQuestions(1),
    photonQuestions(2),
    spectrumQuestions(1),
    flameQuestions(1),
    forgeQuestions(2),
    nameQuestions(2),
    prefixQuestions(1),
    groupQuestions(2),
    rutherfordQuestions(2),
  ];
  const all = groups.flat();
  return shuffle(all).slice(0, FINAL_EXAM_COUNT);
}
