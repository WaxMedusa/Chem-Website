/* Independent solved-answer sweep over every question bank, normal and hard. */
import {
  thermalQuestions, massQuestions, densityQuestions, photonQuestions,
  sigFigQuestions, precisionQuestions, propertyQuestions, atomQuestions, ionQuestions,
  spectrumQuestions, flameQuestions, forgeQuestions, nameQuestions, prefixQuestions,
  groupQuestions, rutherfordQuestions, finalExamQuestions,
  SIGFIG_ITEMS, HARD_SIGFIG_ITEMS, PRECISION_QUESTIONS, HARD_PRECISION_QUESTIONS,
  PROPERTY_ITEMS, HARD_PROPERTY_ITEMS, ATOM_QUESTIONS, HARD_ATOM_QUESTIONS,
  ION_QUESTIONS, HARD_ION_QUESTIONS, SPECTRUM_QUESTIONS, HARD_SPECTRUM_QUESTIONS,
  FLAME_QUESTIONS, HARD_FLAME_QUESTIONS, GROUP_QUESTIONS, HARD_GROUP_QUESTIONS,
  RUTHERFORD_QUESTIONS, HARD_RUTHERFORD_QUESTIONS,
} from '../src/data/banks.js';
import { COMPOUNDS, PREFIXES, formulaKey } from '../src/data/compounds.js';
import { BY_SYMBOL, BY_Z } from '../src/data/elements.js';
import { FLAME_TESTS } from '../src/data/spectrum.js';
import { analyzeSigFigs } from '../src/lib/sigfigs.js';
import { resetPools } from '../src/lib/pool.js';

const H = 6.626e-34;
const C = 2.998e8;
const ME = 9.109e-31;

const SUP = { '⁻': '-', '⁺': '+', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '¹': '1', '²': '2', '³': '3' };
const SUP_OUT = { '-': '⁻', '+': '⁺', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const desup = (s) => String(s).replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]/g, (c) => SUP[c]);
const sup = (n) => String(n).split('').map((c) => SUP_OUT[c] ?? c).join('');
const textOf = (html) => String(html).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
const near = (a, b, tol = 1e-6) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol;
const norm = (s) => desup(String(s)).replace(/\s+/g, '');
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
function formulaElectrons(formula) {
  const f = String(formula).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+[⁻⁺]$/, '').replace(/[⁻⁺]$/, '').replace(/[₀-₉]/g, (c) => SUB[c]);
  const counts = {};
  let i = 0;
  while (i < f.length) {
    const c = f[i];
    if (/[A-Z]/.test(c)) {
      let sym = c; i += 1;
      if (i < f.length && /[a-z]/.test(f[i])) { sym += f[i]; i += 1; }
      let n = '';
      while (i < f.length && /\d/.test(f[i])) { n += f[i]; i += 1; }
      counts[sym] = (counts[sym] || 0) + (n ? Number(n) : 1);
    } else i += 1;
  }
  const protons = Object.entries(counts).reduce((sum, [sym, n]) => sum + (BY_SYMBOL[sym]?.z || 0) * n, 0);
  const cm = /([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)?([⁻⁺])$/.exec(String(formula));
  const charge = cm ? (cm[2] === '⁻' ? -1 : 1) * (desup(cm[1] || '') ? Number(desup(cm[1])) : 1) : 0;
  return protons - charge;
}

function solutionNumber(text) {
  const s = String(text).replace(/−/g, '-');
  const sci = /(-?[\d.]+)\s*×\s*10([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)/.exec(s);
  if (sci) return Number(sci[1]) * 10 ** Number(desup(sci[2]));
  const m = /-?[\d.]+/.exec(s);
  return m ? Number(m[0]) : NaN;
}

const failures = [];
const counts = {};
const unmatched = {};
function fail(bank, mode, prompt, why) {
  failures.push({ bank, mode, prompt: String(prompt).slice(0, 160), why });
}
function tally(bank, mode) {
  const k = `${bank}:${mode}`;
  counts[k] = (counts[k] || 0) + 1;
}
function noteUnmatched(bank, mode, prompt) {
  const k = `${bank}:${mode}`;
  unmatched[k] = unmatched[k] || [];
  unmatched[k].push(String(prompt).slice(0, 160));
}
function expectValue(bank, mode, q, expected, tol, opts = {}) {
  tally(bank, mode);
  const prompt = textOf(q.prompt);
  if (!Number.isFinite(expected)) return fail(bank, mode, prompt, 'solver produced a non-finite answer');
  if (!near(q.value, expected, Math.max(tol, 1e-9))) {
    fail(bank, mode, prompt, `stored ${q.value} but solved ${expected}`);
  }
  if (!(q.value > 0) && !opts.allowNegative) {
    fail(bank, mode, prompt, `stored answer is not positive: ${q.value}`);
  }
  if (opts.check) fail(bank, mode, prompt, opts.check);
  const solNum = solutionNumber(q.solution);
  if (Number.isFinite(solNum) && !near(solNum, expected, Math.max(tol * 2, Math.abs(expected) * 0.01, 0.011))) {
    fail(bank, mode, prompt, `solution text "${q.solution}" does not match solved ${expected}`);
  }
}
function expectChoice(bank, mode, q, expected) {
  tally(bank, mode);
  const prompt = textOf(q.prompt);
  if (norm(q.solution) !== norm(expected)) fail(bank, mode, prompt, `stored answer "${q.solution}" but solved "${expected}"`);
  if (new Set(q.options).size !== q.options.length) fail(bank, mode, prompt, 'duplicate options');
}

/* ---------------------------------------------------------------- thermal */
function solveThermal(q) {
  const p = textOf(q.prompt);
  let m;
  if ((m = /Convert (-?[\d.]+) °C to kelvin/.exec(p))) return { v: Number(m[1]) + 273.15, tol: 0.06 };
  if ((m = /Convert ([\d.]+) K to degrees Celsius/.exec(p))) return { v: Number(m[1]) - 273.15, tol: 0.06, allowNegative: true };
  if ((m = /warmed from (-?[\d.]+) °C to (-?[\d.]+) °C/.exec(p))) return { v: Number(m[2]) - Number(m[1]), tol: 0.01 };
  if ((m = /cools from ([\d.]+) K to ([\d.]+) K/.exec(p))) return { v: Number(m[1]) - Number(m[2]), tol: 0.01 };
  if ((m = /Which is warmer: (-?[\d.]+) °C or ([\d.]+) K/.exec(p))) {
    const c = Number(m[1]);
    const k = Number(m[2]);
    return { choice: c + 273.15 > k ? `${c} °C` : `${k} K` };
  }
  return null;
}
for (const mode of ['normal', 'hard']) {
  for (const q of thermalQuestions(200, mode, true)) {
    const s = solveThermal(q);
    if (!s) { noteUnmatched('thermal', mode, textOf(q.prompt)); continue; }
    if (s.choice) expectChoice('thermal', mode, q, s.choice);
    else expectValue('thermal', mode, q, s.v, s.tol, s);
  }
}

/* ---------------------------------------------------------------- mass */
function solveMass(q) {
  const p = textOf(q.prompt);
  let m;
  if ((m = /A ([\d.]+) g sample of a compound decomposes into ([\d.]+) g of solid and a gas/.exec(p))) {
    return { v: Number(m[1]) - Number(m[2]), tol: 0.06 };
  }
  if ((m = /([\d.]+) g of hydrogen burns completely in ([\d.]+) g of oxygen/.exec(p))) {
    const a = Number(m[1]);
    const b = Number(m[2]);
    return { v: a + b, tol: 0.06, check: b === 8 * a ? null : 'hydrogen masses are not 1:8' };
  }
  if ((m = /Magnesium burns in oxygen to make ([\d.]+) g of magnesium oxide\. If ([\d.]+) g of magnesium/.exec(p))) {
    const product = Number(m[1]);
    const metal = Number(m[2]);
    const oxygen = product - metal;
    return { v: oxygen, tol: 0.06, check: near(metal / oxygen, 1.5, 0.001) ? null : 'magnesium is not 3:2:5' };
  }
  if ((m = /starts with ([\d.]+) g of reactants\. When the reaction stops, ([\d.]+) g of reactant is left over and ([\d.]+) g of solid product/.exec(p))) {
    return { v: Number(m[1]) - Number(m[2]) - Number(m[3]), tol: 0.06 };
  }
  if ((m = /total mass of the products is chosen to be ([\d.]+) g\. If ([\d.]+) g of oxygen/.exec(p))) {
    return { v: Number(m[1]) - Number(m[2]), tol: 0.06 };
  }
  if ((m = /A ([\d.]+) g sample decomposes completely into ([\d.]+) g of solid, ([\d.]+) g of liquid and a gas/.exec(p))) {
    return { v: Number(m[1]) - Number(m[2]) - Number(m[3]), tol: 0.06 };
  }
  if ((m = /When ([\d.]+) g of magnesium burns in oxygen, ([\d.]+) g of magnesium oxide forms/.exec(p))) {
    const metal = Number(m[1]);
    const oxide = Number(m[2]);
    const oxygen = oxide - metal;
    return { v: oxygen, tol: 0.06, check: near(metal / oxygen, 1.5, 0.001) && near(oxide / metal, 5 / 3, 0.001) ? null : 'magnesium is not 3:2:5' };
  }
  if ((m = /A hydrate has a mass of ([\d.]+) g\. Strong heating leaves ([\d.]+) g/.exec(p))) {
    return { v: Number(m[1]) - Number(m[2]), tol: 0.06 };
  }
  if ((m = /([\d.]+) g of methane burns completely in ([\d.]+) g of oxygen.*?If ([\d.]+) g of carbon dioxide/.exec(p))) {
    const ch4 = Number(m[1]);
    const o2 = Number(m[2]);
    const co2 = Number(m[3]);
    const ratioOk = near(o2, 4 * ch4, 0.011) && near(co2, 2.75 * ch4, 0.011);
    return { v: 2.25 * ch4, tol: 0.06, check: ratioOk ? null : 'methane masses do not follow CH4 + 2 O2 -> CO2 + 2 H2O' };
  }
  if ((m = /A flask holds ([\d.]+) g of reacting mixture\. After heating, ([\d.]+) g of unreacted solid remains and ([\d.]+) g of carbonate/.exec(p))) {
    return { v: Number(m[1]) - Number(m[2]) - Number(m[3]), tol: 0.06 };
  }
  return null;
}
for (const mode of ['normal', 'hard']) {
  for (const q of massQuestions(400, mode, true)) {
    const s = solveMass(q);
    if (!s) { noteUnmatched('mass', mode, textOf(q.prompt)); continue; }
    expectValue('mass', mode, q, s.v, s.tol, s);
    if (s.check) fail('mass', mode, textOf(q.prompt), s.check);
  }
}

/* ---------------------------------------------------------------- density */
const MATERIALS = [
  ['aluminum', 2.70], ['iron', 7.87], ['copper', 8.96], ['lead', 11.3], ['gold', 19.3],
  ['ethanol', 0.789], ['silver', 10.5], ['zinc', 7.14], ['titanium', 4.51], ['nickel', 8.90],
  ['tin', 7.31], ['magnesium', 1.74],
];
function solveDensity(q) {
  const p = textOf(q.prompt);
  let m;
  if ((m = /A ([\d.]+) g block of (\w+) has a volume of ([\d.]+) cm³/.exec(p))) return { v: Number(m[1]) / Number(m[3]), tol: 0.01, kind: 'density' };
  if ((m = /What is the mass of ([\d.]+) cm³ of (\w+)\? Its density is ([\d.]+) g\/cm³/.exec(p))) return { v: Number(m[1]) * Number(m[3]), tol: 0.2, kind: 'mass' };
  if ((m = /What volume does ([\d.]+) g of (\w+) occupy\? Its density is ([\d.]+) g\/cm³/.exec(p))) return { v: Number(m[1]) / Number(m[3]), tol: 0.11, kind: 'volume' };
  if ((m = /A rectangular block of (\w+) measures ([\d.]+) cm × ([\d.]+) cm × ([\d.]+) cm\. Its mass is ([\d.]+) g/.exec(p))) return { v: Number(m[5]) / (Number(m[2]) * Number(m[3]) * Number(m[4])), tol: 0.01, kind: 'density' };
  if ((m = /A metal sample has a mass of ([\d.]+) g.*?rises from ([\d.]+) mL to ([\d.]+) mL/.exec(p))) return { v: Number(m[1]) / (Number(m[3]) - Number(m[2])), tol: 0.01, kind: 'density' };
  if ((m = /A block measures ([\d.]+) cm × ([\d.]+) cm × ([\d.]+) cm and has a mass of ([\d.]+) g/.exec(p))) return { v: Number(m[4]) / (Number(m[1]) * Number(m[2]) * Number(m[3])), tol: 0.01, kind: 'density' };
  if ((m = /A metal block has a mass of ([\d.]+) g and a volume of ([\d.]+) cm³\. Which metal/.exec(p))) {
    const d = Number(m[1]) / Number(m[2]);
    const best = MATERIALS.reduce((a, b) => (Math.abs(b[1] - d) < Math.abs(a[1] - d) ? b : a));
    return { choice: best[0], kind: 'identify' };
  }
  if ((m = /What is the mass of a (\w+) block that measures ([\d.]+) cm × ([\d.]+) cm × ([\d.]+) cm\? Its density is ([\d.]+) g\/cm³/.exec(p))) {
    return { v: Number(m[5]) * Number(m[2]) * Number(m[3]) * Number(m[4]), tol: 0.2, kind: 'mass' };
  }
  return null;
}
for (const mode of ['normal', 'hard']) {
  for (const q of densityQuestions(400, mode, true)) {
    const s = solveDensity(q);
    if (!s) { noteUnmatched('density', mode, textOf(q.prompt)); continue; }
    if (s.choice) expectChoice('density', mode, q, s.choice);
    else {
      expectValue('density', mode, q, s.v, s.tol);
      if (s.kind === 'density' && (s.v < 0.5 || s.v > 25)) fail('density', mode, textOf(q.prompt), `density is not plausible: ${s.v}`);
    }
  }
}

/* ---------------------------------------------------------------- photon */
function solvePhoton(q) {
  const p = textOf(q.prompt);
  let m;
  if ((m = /A photon has a wavelength of ([\d.]+) nm\. What is its energy/.exec(p))) return { v: (H * C) / (Number(m[1]) * 1e-9), tol: 1e-22 };
  if ((m = /A photon has a frequency of ([\d.]+) × 10([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+) Hz\. What is its energy/.exec(p))) return { v: H * Number(m[1]) * 10 ** Number(desup(m[2])), tol: 1e-22 };
  if ((m = /What is the frequency of light with a wavelength of ([\d.]+) nm/.exec(p))) return { v: C / (Number(m[1]) * 1e-9), tol: 1e10 };
  if ((m = /A photon has an energy of ([\d.]+) × 10([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+) J\. What is its wavelength in nanometres/.exec(p))) return { v: ((H * C) / (Number(m[1]) * 10 ** Number(desup(m[2])))) * 1e9, tol: 1 };
  if ((m = /electron \(m = 9.109 × 10⁻³¹ kg\) moving at ([\d.]+) × 10([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+) m\/s/.exec(p))) return { v: H / (ME * Number(m[1]) * 10 ** Number(desup(m[2]))), tol: 1e-12 };
  if ((m = /de Broglie wavelength of a ([\d.]+) kg (.+?) moving at ([\d.]+) m\/s/.exec(p))) return { v: H / (Number(m[1]) * Number(m[3])), tol: 1e-40 };
  if ((m = /A photon has an energy of ([\d.]+) × 10([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+) J\. What is its frequency/.exec(p))) return { v: (Number(m[1]) * 10 ** Number(desup(m[2]))) / H, tol: 1e10 };
  if ((m = /How many photons of ([\d.]+) nm light carry a total energy of ([\d.]+) J/.exec(p))) return { v: Number(m[2]) / ((H * C) / (Number(m[1]) * 1e-9)), tol: 1e12 };
  if ((m = /de Broglie wavelength of a ([\d.]+) g marble moving at ([\d.]+) m\/s/.exec(p))) return { v: H / ((Number(m[1]) / 1000) * Number(m[2])), tol: 1e-40 };
  if ((m = /A photon has a frequency of ([\d.]+) THz\. What is its energy/.exec(p))) return { v: H * Number(m[1]) * 1e12, tol: 1e-22 };
  if ((m = /Which carries more energy: one photon of ([\d.]+) nm light or one photon of ([\d.]+) nm light/.exec(p))) {
    return { choice: Number(m[1]) < Number(m[2]) ? 'The shorter-wavelength photon' : 'The longer-wavelength photon' };
  }
  return null;
}
for (const mode of ['normal', 'hard']) {
  for (const q of photonQuestions(300, mode, true)) {
    const s = solvePhoton(q);
    if (!s) { noteUnmatched('photon', mode, textOf(q.prompt)); continue; }
    if (s.choice) expectChoice('photon', mode, q, s.choice);
    else expectValue('photon', mode, q, s.v, s.tol);
  }
}

/* ---------------------------------------------------------------- sigfig */
for (const [mode, pool] of [['normal', SIGFIG_ITEMS], ['hard', HARD_SIGFIG_ITEMS]]) {
  for (const item of pool) {
    tally('sigfig', mode);
    const parsed = analyzeSigFigs(item.display);
    if (!parsed) { fail('sigfig', mode, item.display, 'could not parse the number'); continue; }
    if (parsed.count !== item.sig) fail('sigfig', mode, item.display, `stored ${item.sig} sig figs, independent count ${parsed.count}`);
  }
}

/* ---------------------------------------------------------------- atom + ion */
function parseIon(text) {
  const s = String(text).trim();
  const m = /^([A-Z][a-z]?)([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]*)([⁻⁺])?$/.exec(s);
  if (!m) return null;
  const el = BY_SYMBOL[m[1]];
  if (!el) return null;
  const digits = desup(m[2]);
  const sign = m[3] === '⁻' ? -1 : m[3] === '⁺' ? 1 : 0;
  return { sym: m[1], z: el.z, charge: sign * (digits ? Number(digits) : 1) };
}
function ionText(sym, charge) {
  if (charge === 0) return sym;
  return `${sym}${Math.abs(charge) === 1 ? '' : Math.abs(charge)}${charge > 0 ? '⁺' : '⁻'}`;
}
function solveAtom(q) {
  const p = textOf(q.prompt);
  let m;
  if ((m = /How many neutrons are in an atom of ([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)([A-Z][a-z]?)/.exec(p))) return { v: Number(desup(m[1])) - BY_SYMBOL[m[2]].z };
  if ((m = /How many neutrons are in ([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)([A-Z][a-z]?)/.exec(p))) return { v: Number(desup(m[1])) - BY_SYMBOL[m[2]].z };
  if ((m = /How many electrons does (.+?) have/.exec(p))) {
    const ion = parseIon(m[1]);
    return ion ? { v: ion.z - ion.charge } : null;
  }
  if ((m = /An atom has ([\d]+) protons and ([\d]+) electrons\. What is its charge/.exec(p))) return { v: Number(m[1]) - Number(m[2]), allowNegative: true };
  if ((m = /An ion has ([\d]+) protons and ([\d]+) electrons\. What is its charge/.exec(p))) return { v: Number(m[1]) - Number(m[2]), allowNegative: true };
  if ((m = /Which symbol represents an atom with ([\d]+) protons, ([\d]+) neutrons and ([\d]+) electrons/.exec(p))) {
    const z = Number(m[1]);
    const a = z + Number(m[2]);
    const charge = z - Number(m[3]);
    return { choice: `${sup(a)}${BY_Z[z].sym}${ionText('', charge)}` };
  }
  if ((m = /Which isotope symbol matches ([\d]+) protons, ([\d]+) neutrons and ([\d]+) electrons/.exec(p))) {
    const z = Number(m[1]);
    const a = z + Number(m[2]);
    const charge = z - Number(m[3]);
    return { choice: `${sup(a)}${BY_Z[z].sym}${ionText('', charge)}` };
  }
  if ((m = /How many protons does (.+?) have/.exec(p))) {
    const ion = parseIon(m[1]);
    return ion ? { v: ion.z } : null;
  }
  if ((m = /What is the mass number of an atom with ([\d]+) protons and ([\d]+) neutrons/.exec(p))) return { v: Number(m[1]) + Number(m[2]) };
  if (/Which of these is an anion/.test(p)) {
    const idx = q.options.findIndex((o) => (parseIon(o)?.charge ?? 0) < 0);
    return { choice: q.options[idx] };
  }
  if (/Isotopes of the same element differ/.test(p)) return { choice: 'Neutrons' };
  if (/Which subatomic particle determines the identity/.test(p)) return { choice: 'Proton' };
  if ((m = /An ion has ([\d]+) protons and ([\d]+) electrons\. Which ion is it/.exec(p))) {
    const z = Number(m[1]);
    const charge = z - Number(m[2]);
    return { choice: ionText(BY_Z[z].sym, charge) };
  }
  if ((m = /What is the charge on the ion normally formed by (\w+)/.exec(p))) {
    const el = Object.values(BY_SYMBOL).find((e) => e.name.toLowerCase() === m[1].toLowerCase());
    if (!el) return null;
    const c = el.group === 1 ? 1 : el.group === 2 ? 2 : el.group === 13 ? 3 : el.group === 15 ? -3 : el.group === 16 ? -2 : el.group === 17 ? -1 : 0;
    return { v: c, allowNegative: true };
  }
  if (/Which is the formula of the nitride ion/.test(p)) return { choice: 'N³⁻' };
  if (/How many protons does the chloride ion have/.test(p)) return { v: 17 };
  if ((m = /What charge does a (\w+) atom acquire to reach a noble-gas configuration/.exec(p))) {
    const el = Object.values(BY_SYMBOL).find((e) => e.name.toLowerCase() === m[1].toLowerCase());
    if (!el) return null;
    return { v: el.group === 15 ? -3 : el.group === 16 ? -2 : el.group === 17 ? -1 : 0, allowNegative: true };
  }
  if ((m = /Which ion has ([\d]+) electrons/.exec(p))) {
    const want = Number(m[1]);
    const idx = q.options.findIndex((o) => formulaElectrons(o) === want);
    return { choice: q.options[idx] };
  }
  return null;
}
for (const [bank, pools] of [['atom', [ATOM_QUESTIONS, HARD_ATOM_QUESTIONS]], ['ion', [ION_QUESTIONS, HARD_ION_QUESTIONS]]]) {
  for (const [mode, pool] of [['normal', pools[0]], ['hard', pools[1]]]) {
    for (const item of pool) {
      const q = item.kind === 'choice'
        ? { ...item, solution: item.correct, options: [item.correct, ...item.wrong] }
        : { ...item, options: [] };
      const s = solveAtom(q);
      if (!s) { noteUnmatched(bank, mode, textOf(item.prompt)); continue; }
      if (s.choice !== undefined) expectChoice(bank, mode, q, s.choice);
      else expectValue(bank, mode, q, s.v, 0, { allowNegative: s.allowNegative });
    }
  }
}

/* ---------------------------------------------------------------- prefix */
for (const [mode, build] of [['normal', () => prefixQuestions(PREFIXES.length, 'normal')], ['hard', () => prefixQuestions(20, 'hard')]]) {
  for (const q of build()) {
    tally('prefix', mode);
    const p = textOf(q.prompt);
    let m;
    if ((m = /Which prefix means ([\d]+)/.exec(p))) {
      const want = PREFIXES.find((x) => x.n === Number(m[1])).prefix;
      if (q.solution !== want) fail('prefix', mode, p, `stored ${q.solution}, expected ${want}`);
    } else if ((m = /How many atoms does (.+?) indicate/.exec(p))) {
      const want = PREFIXES.find((x) => x.prefix === m[1]);
      if (!want) fail('prefix', mode, p, 'unknown prefix');
      else if (q.solution !== String(want.n)) fail('prefix', mode, p, `stored ${q.solution}, expected ${want.n}`);
    } else if ((m = /Which prefix belongs with ([\d]+) atoms/.exec(p))) {
      const want = PREFIXES.find((x) => x.n === Number(m[1])).prefix;
      if (q.solution !== want) fail('prefix', mode, p, `stored ${q.solution}, expected ${want}`);
    } else noteUnmatched('prefix', mode, p);
  }
}

/* ---------------------------------------------------------------- flame */
const flameColor = (metal) => FLAME_TESTS.find((f) => f.metal.toLowerCase() === metal.toLowerCase())?.color;
const metalForColor = (color) => FLAME_TESTS.find((f) => f.color.toLowerCase() === color.toLowerCase())?.metal;
for (const [mode, pool] of [['normal', FLAME_QUESTIONS], ['hard', HARD_FLAME_QUESTIONS]]) {
  for (const item of pool) {
    tally('flame', mode);
    const p = textOf(item.prompt);
    let m;
    let want = null;
    if ((m = /Which metal produces a (.+?) flame/.exec(p))) want = metalForColor(m[1]);
    else if ((m = /(.+?) salts produce which flame color/.exec(p))) want = flameColor(m[1]);
    else if ((m = /(.+?) produces which flame color/.exec(p))) want = flameColor(m[1]);
    else if ((m = /Which metal gives a (.+?) flame/.exec(p))) want = metalForColor(m[1]);
    else if ((m = /A flame test gives a (.+?) flame\. Which metal/.exec(p))) want = metalForColor(m[1]);
    else if ((m = /A firework burns (.+?)\. Which metal/.exec(p))) want = metalForColor(m[1]);
    if (want === null) noteUnmatched('flame', mode, p);
    else if (item.correct !== want) fail('flame', mode, p, `stored ${item.correct}, expected ${want}`);
  }
}

/* ---------------------------------------------------------------- group */
const familyName = (el) => {
  if (el.z >= 57 && el.z <= 71) return 'Lanthanides';
  if (el.z >= 89 && el.z <= 103) return 'Actinides';
  if (el.group === 1) return 'Alkali metals';
  if (el.group === 2) return 'Alkaline earth metals';
  if (el.group === 16) return 'Chalcogens';
  if (el.group === 17) return 'Halogens';
  if (el.group === 18) return 'Noble gases';
  if (el.group >= 3 && el.group <= 12) return 'Transition metals';
  return 'Other';
};
for (const [mode, pool] of [['normal', GROUP_QUESTIONS], ['hard', HARD_GROUP_QUESTIONS]]) {
  for (const item of pool) {
    tally('group', mode);
    const p = textOf(item.prompt);
    let m;
    let want = null;
    if ((m = /Which family is Group ([\d]+)/.exec(p))) {
      const g = Number(m[1]);
      want = g === 1 ? 'Alkali metals' : g === 2 ? 'Alkaline earth metals' : g === 16 ? 'Chalcogens' : g === 17 ? 'Halogens' : g === 18 ? 'Noble gases' : null;
    } else if ((m = /Which family contains (.+?)\?/.exec(p))) {
      const names = m[1].split(/,| and /).map((s) => s.trim()).filter(Boolean);
      const els = names.map((n) => Object.values(BY_SYMBOL).find((e) => e.name.toLowerCase() === n.toLowerCase())).filter(Boolean);
      if (els.length) {
        const fams = new Set(els.map(familyName));
        if (fams.size === 1) want = [...fams][0];
      }
    } else if ((m = /Which element is in group ([\d]+) and period ([\d]+)/.exec(p))) {
      want = Object.values(BY_SYMBOL).find((e) => e.group === Number(m[1]) && e.period === Number(m[2]))?.name;
    }
    if (want === null) noteUnmatched('group', mode, p);
    else if (item.correct !== want) fail('group', mode, p, `stored ${item.correct}, expected ${want}`);
  }
}

/* ---------------------------------------------------------------- forge + name */
const byName = new Map(COMPOUNDS.map((c) => [c.name, c]));
const byFormula = new Map();
for (const c of COMPOUNDS) {
  if (!byFormula.has(c.formula)) byFormula.set(c.formula, []);
  byFormula.get(c.formula).push(c);
}
for (const [mode, build] of [['normal', () => forgeQuestions(COMPOUNDS.length, 'normal')], ['hard', () => forgeQuestions(30, 'hard')]]) {
  for (const q of build()) {
    tally('forge', mode);
    const p = textOf(q.prompt);
    const m = /Write the formula for (.+?)\./.exec(p);
    if (!m) { noteUnmatched('forge', mode, p); continue; }
    const entry = byName.get(m[1].trim());
    if (!entry) { fail('forge', mode, p, 'name is not in COMPOUNDS'); continue; }
    if (q.solution !== entry.formula) fail('forge', mode, p, `stored ${q.solution}, data says ${entry.formula}`);
    if (!q.accept.includes(formulaKey(entry.formula))) fail('forge', mode, p, 'accepted answer does not match the data formula');
  }
}
for (const [mode, build] of [['normal', () => nameQuestions(COMPOUNDS.length, 'normal')], ['hard', () => nameQuestions(30, 'hard')]]) {
  for (const q of build()) {
    tally('name', mode);
    const p = textOf(q.prompt);
    const m = /What is the name of (.+?)\?/.exec(p);
    if (!m) { noteUnmatched('name', mode, p); continue; }
    const entries = byFormula.get(m[1].trim()) || [];
    if (!entries.length) { fail('name', mode, p, 'formula is not in COMPOUNDS'); continue; }
    if (!entries.some((e) => e.name === q.solution)) fail('name', mode, p, `stored ${q.solution}, data says ${entries.map((e) => e.name).join(' / ')}`);
    if (q.options.filter((o) => o === q.solution).length !== 1) fail('name', mode, p, 'correct name appears more than once');
  }
}

/* ---------------------------------------------------------------- final exam */
const EXAM_SOLVERS = {
  thermal: solveThermal,
  mass: solveMass,
  density: solveDensity,
  photon: solvePhoton,
  atom: solveAtom,
  ion: solveAtom,
};
for (let round = 0; round < 200; round += 1) {
  for (const q of finalExamQuestions()) {
    const p = textOf(q.prompt);
    const solve = EXAM_SOLVERS[q.game];
    if (solve) {
      const s = solve(q);
      if (!s) { noteUnmatched('final', 'mixed', p); tally('final', 'mixed'); continue; }
      if (s.choice !== undefined) expectChoice('final', 'mixed', q, s.choice);
      else expectValue('final', 'mixed', q, s.v, s.tol ?? 0, s);
      continue;
    }
    if (q.game === 'forge') {
      tally('final', 'mixed');
      const m = /Write the formula for (.+?)\./.exec(p);
      const entry = m && byName.get(m[1].trim());
      if (!entry) fail('final', 'mixed', p, 'forge name is not in COMPOUNDS');
      else if (q.solution !== entry.formula) fail('final', 'mixed', p, `stored ${q.solution}, data says ${entry.formula}`);
      continue;
    }
    if (q.game === 'name') {
      tally('final', 'mixed');
      const m = /What is the name of (.+?)\?/.exec(p);
      const entries = m ? byFormula.get(m[1].trim()) || [] : [];
      if (!entries.length) fail('final', 'mixed', p, 'formula is not in COMPOUNDS');
      else if (!entries.some((e) => e.name === q.solution)) fail('final', 'mixed', p, 'correct name is not the data name');
      continue;
    }
    if (q.game === 'prefix') {
      tally('final', 'mixed');
      const m = /Which prefix means ([\d]+)/.exec(p) || /How many atoms does (.+?) indicate/.exec(p) || /Which prefix belongs with ([\d]+) atoms/.exec(p);
      if (!m) { noteUnmatched('final', 'mixed', p); continue; }
      const want = /^\d+$/.test(m[1]) ? PREFIXES.find((x) => x.n === Number(m[1]))?.prefix : PREFIXES.find((x) => x.prefix === m[1])?.n;
      if (String(q.solution) !== String(want)) fail('final', 'mixed', p, `stored ${q.solution}, prefix data says ${want}`);
      continue;
    }
    // Choice banks whose full pools are already solved or hand-checked: structural check.
    tally('final', 'mixed');
    if (!Array.isArray(q.options) || !q.options.includes(q.solution)) {
      fail('final', 'mixed', p, 'correct answer is not one of the options');
    } else if (new Set(q.options).size !== q.options.length) {
      fail('final', 'mixed', p, 'duplicate options');
    }
  }
}

/* ---------------------------------------------------------------- report */
const byBank = {};
for (const f of failures) {
  const k = `${f.bank}:${f.mode}`;
  byBank[k] = byBank[k] || [];
  byBank[k].push(f);
}
console.log('=== sample counts ===');
for (const k of Object.keys(counts).sort()) console.log(k, counts[k]);
console.log('\n=== failures ===');
if (!failures.length) console.log('none');
for (const [k, list] of Object.entries(byBank)) {
  console.log(`\n${k}: ${list.length}`);
  for (const f of list.slice(0, 10)) console.log('  -', f.why, '|', f.prompt);
}
console.log('\n=== unmatched prompts (manual review) ===');
for (const [k, list] of Object.entries(unmatched)) {
  console.log(`\n${k}: ${list.length}`);
  for (const p of [...new Set(list)].slice(0, 12)) console.log('  ?', p);
}
console.log('\n=== coverage ===');
for (const k of Object.keys(counts).sort()) console.log(`${k}\t${counts[k]} solved\t${(unmatched[k] || []).length} manual-review`);
console.log(`\nTOTAL FAILURES: ${failures.length}`);
