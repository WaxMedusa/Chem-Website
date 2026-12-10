/* Second independent sweep: polyatomic ions, precision, property, spectrum, Rutherford. */
import {
  PRECISION_QUESTIONS, HARD_PRECISION_QUESTIONS,
  PROPERTY_ITEMS, HARD_PROPERTY_ITEMS,
  ATOM_QUESTIONS, HARD_ATOM_QUESTIONS,
  ION_QUESTIONS, HARD_ION_QUESTIONS,
  SPECTRUM_QUESTIONS, HARD_SPECTRUM_QUESTIONS,
  FLAME_QUESTIONS, HARD_FLAME_QUESTIONS,
  GROUP_QUESTIONS, HARD_GROUP_QUESTIONS,
  RUTHERFORD_QUESTIONS, HARD_RUTHERFORD_QUESTIONS,
} from '../src/data/banks.js';
import { POLYATOMIC } from '../src/data/compounds.js';
import { BY_SYMBOL, BY_Z } from '../src/data/elements.js';
import { FLAME_TESTS, EM_BANDS, VISIBLE } from '../src/data/spectrum.js';

const SUP = { '⁻': '-', '⁺': '+', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '¹': '1', '²': '2', '³': '3' };
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
const desup = (s) => String(s).replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]/g, (c) => SUP[c]);
const textOf = (html) => String(html).replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])/g, '$1').trim();
const near = (a, b, tol = 1e-6) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= tol;
const norm = (s) => desup(String(s)).replace(/[₀-₉]/g, (c) => SUB[c]).replace(/\s+/g, '').replace(/(waves?|rays?|light)$/i, '').toLowerCase();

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
function note(bank, mode, prompt) {
  const k = `${bank}:${mode}`;
  unmatched[k] = unmatched[k] || [];
  unmatched[k].push(String(prompt).slice(0, 160));
}
function expectChoice(bank, mode, item, expected) {
  tally(bank, mode);
  const p = textOf(item.prompt);
  if (norm(item.correct) !== norm(expected)) fail(bank, mode, p, `stored "${item.correct}" but solved "${expected}"`);
  if (new Set([item.correct, ...item.wrong]).size !== item.wrong.length + 1) fail(bank, mode, p, 'duplicate options');
}

/* ---------------------------------------------------------------- formula tools */
function parseFormula(formula) {
  let f = String(formula).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+[⁻⁺]$/, '').replace(/[⁻⁺]$/, '');
  f = f.replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => SUB[c]);
  const stack = [{}];
  let i = 0;
  while (i < f.length) {
    const c = f[i];
    if (c === '(') { stack.push({}); i += 1; continue; }
    if (c === ')') {
      const group = stack.pop();
      i += 1;
      let n = '';
      while (i < f.length && /\d/.test(f[i])) { n += f[i]; i += 1; }
      const mult = n ? Number(n) : 1;
      for (const [k, v] of Object.entries(group)) stack[stack.length - 1][k] = (stack[stack.length - 1][k] || 0) + v * mult;
      continue;
    }
    if (/[A-Z]/.test(c)) {
      let sym = c;
      i += 1;
      if (i < f.length && /[a-z]/.test(f[i])) { sym += f[i]; i += 1; }
      let n = '';
      while (i < f.length && /\d/.test(f[i])) { n += f[i]; i += 1; }
      stack[stack.length - 1][sym] = (stack[stack.length - 1][sym] || 0) + (n ? Number(n) : 1);
      continue;
    }
    i += 1;
  }
  return stack[0];
}
function formulaCharge(formula) {
  const m = /([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)?([⁻⁺])$/.exec(String(formula));
  if (!m) return 0;
  const digits = desup(m[1] || '');
  return (m[2] === '⁻' ? -1 : 1) * (digits ? Number(digits) : 1);
}
function formulaProtons(formula) {
  return Object.entries(parseFormula(formula)).reduce((sum, [sym, n]) => sum + (BY_SYMBOL[sym]?.z || 0) * n, 0);
}
function formulaElectrons(formula) {
  return formulaProtons(formula) - formulaCharge(formula);
}

/* ---------------------------------------------------------------- atom extras */
function parseIon(text) {
  const m = /^([A-Z][a-z]?)([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]*)([⁻⁺])?$/.exec(String(text).trim());
  if (!m || !BY_SYMBOL[m[1]]) return null;
  const digits = desup(m[2]);
  const sign = m[3] === '⁻' ? -1 : m[3] === '⁺' ? 1 : 0;
  return { sym: m[1], z: BY_SYMBOL[m[1]].z, charge: sign * (digits ? Number(digits) : 1) };
}
function isotopeText(z, a, charge = 0) {
  const sup = (n) => String(n).split('').map((c) => ({ 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' }[c])).join('');
  const sign = charge === 0 ? '' : `${Math.abs(charge) === 1 ? '' : sup(Math.abs(charge))}${charge > 0 ? '⁺' : '⁻'}`;
  return `${sup(a)}${BY_Z[z].sym}${sign}`;
}
function solveAtomExtra(item) {
  const p = textOf(item.prompt);
  let m;
  if ((m = /How many neutrons does ([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)([A-Z][a-z]?) have/.exec(p))) return { v: Number(desup(m[1])) - BY_SYMBOL[m[2]].z };
  if ((m = /Which symbol represents (\d+) protons, (\d+) neutrons and (\d+) electrons/.exec(p))) {
    const z = Number(m[1]);
    return { choice: isotopeText(z, z + Number(m[2]), z - Number(m[3])) };
  }
  if (/Carbon-12 and carbon-14 differ in which way/.test(p)) return { choice: [item.correct, ...item.wrong].find((o) => /neutron/i.test(o) && /two more|different/i.test(o)) };
  if ((m = /Which nuclide is an isotope of ([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)([A-Z][a-z]?)/.exec(p))) {
    const z = BY_SYMBOL[m[2]].z;
    const a = Number(desup(m[1]));
    const good = [item.correct, ...item.wrong].find((opt) => {
      const im = /^([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)([A-Z][a-z]?)/.exec(opt);
      return im && BY_SYMBOL[im[2]]?.z === z && Number(desup(im[1])) !== a;
    });
    return { choice: good };
  }
  if ((m = /A neutral atom has mass number (\d+) and (\d+) neutrons\. How many protons/.exec(p))) return { v: Number(m[1]) - Number(m[2]) };
  if ((m = /How many electrons does ([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)([A-Z][a-z]?)([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]*)([⁻⁺])? have/.exec(p))) {
    const z = BY_SYMBOL[m[2]].z;
    const digits = desup(m[3]);
    const sign = m[4] === '⁻' ? -1 : m[4] === '⁺' ? 1 : 0;
    return { v: z - sign * (digits ? Number(digits) : 1) };
  }
  if ((m = /An ([A-Z][a-z]?)([⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]*)([⁻⁺]) ion has mass number (\d+)\. How many neutrons/.exec(p))) {
    return { v: Number(m[4]) - BY_SYMBOL[m[1]].z };
  }
  if ((m = /Which nuclide has (\d+) protons and (\d+) neutrons/.exec(p))) {
    const z = Number(m[1]);
    return { choice: isotopeText(z, z + Number(m[2])) };
  }
  if ((m = /An atom has (\d+) protons and (\d+) neutrons\. Which (?:isotope is it|symbol is correct)/.exec(p))) {
    const z = Number(m[1]);
    return { choice: isotopeText(z, z + Number(m[2])) };
  }
  return null;
}
for (const [mode, pool] of [['normal', ATOM_QUESTIONS], ['hard', HARD_ATOM_QUESTIONS]]) {
  for (const item of pool) {
    const s = solveAtomExtra(item);
    if (!s) continue;
    if (s.choice !== undefined) expectChoice('atom', mode, item, s.choice);
    else {
      tally('atom', mode);
      if (item.value !== s.v) fail('atom', mode, textOf(item.prompt), `stored ${item.value} but solved ${s.v}`);
    }
  }
}

/* ---------------------------------------------------------------- ion extras */
function solveIonExtra(item) {
  const p = textOf(item.prompt);
  let m;
  if ((m = /How many protons does (.+?) have/.exec(p))) {
    const name = m[1].toLowerCase().replace(/^the /, '').replace(/ ion$/, '').replace(/ide$/, 'ine').replace(/^chlorine$/, 'chlorine').replace(/^bromine$/, 'bromine').replace(/^iodine$/, 'iodine').replace(/^fluorine$/, 'fluorine').replace(/^oxide$/, 'oxygen').replace(/^sulfide$/, 'sulfur').replace(/^nitride$/, 'nitrogen').replace(/^phosphide$/, 'phosphorus');
    const el = Object.values(BY_SYMBOL).find((e) => e.name.toLowerCase() === name);
    return { v: el ? el.z : formulaProtons(m[1]) };
  }
  if ((m = /How many electrons does (.+?) have/.exec(p))) return { v: formulaElectrons(m[1]) };
  if ((m = /What is the charge on the (.+?) ion/.exec(p))) {
    const ion = POLYATOMIC.find((x) => x.name.toLowerCase() === m[1].toLowerCase());
    return ion ? { v: ion.charge } : null;
  }
  if ((m = /Which formula is the (.+?) ion/.exec(p))) {
    const ion = POLYATOMIC.find((x) => x.name.toLowerCase() === m[1].toLowerCase());
    return ion ? { choice: `${ion.formula}${ion.charge === 0 ? '' : `${Math.abs(ion.charge) === 1 ? '' : Math.abs(ion.charge)}${ion.charge > 0 ? '⁺' : '⁻'}`}` } : null;
  }
  if ((m = /Which polyatomic ion has a (.+?) charge/.exec(p))) {
    const want = m[1].replace('−', '-').replace('+', '+');
    const ion = POLYATOMIC.find((x) => `${x.charge < 0 ? Math.abs(x.charge) : x.charge}${x.charge < 0 ? '−' : '+'}` === want);
    return ion ? { choice: `${ion.formula}${ion.charge === 0 ? '' : `${Math.abs(ion.charge) === 1 ? '' : Math.abs(ion.charge)}${ion.charge > 0 ? '⁺' : '⁻'}`}` } : null;
  }
  if ((m = /What charge does a (\w+) atom normally form/.exec(p))) {
    const el = Object.values(BY_SYMBOL).find((e) => e.name.toLowerCase() === m[1].toLowerCase());
    if (!el) return null;
    return { v: el.group === 1 ? 1 : el.group === 2 ? 2 : el.group === 13 ? 3 : el.group === 15 ? -3 : el.group === 16 ? -2 : el.group === 17 ? -1 : 0 };
  }
  if ((m = /What is the charge on (\w+) in (.+?)\?/.exec(p))) {
    const metal = m[1];
    const formula = m[2];
    const counts = parseFormula(formula);
    const metalCount = counts[metal] || 0;
    const poly = Object.keys(counts).find((sym) => !BY_SYMBOL[sym] || POLYATOMIC.some((x) => x.formula.replace(/[₀-₉]/g, (c) => SUB[c]) === sym));
    // find the polyatomic group by matching the formula text
    const group = POLYATOMIC.find((x) => formula.includes(x.formula.replace(/[₀-₉]/g, (c) => SUB[c])));
    if (!group || !metalCount) return null;
    const groupCount = counts[group.formula.replace(/[₀-₉]/g, (c) => SUB[c])] || 1;
    return { v: -(group.charge * groupCount) / metalCount };
  }
  if ((m = /Which ion has (\d+) electrons/.exec(p))) {
    const want = Number(m[1]);
    const good = [item.correct, ...item.wrong].find((opt) => formulaElectrons(opt) === want);
    return { choice: good };
  }
  return null;
}
for (const [mode, pool] of [['normal', ION_QUESTIONS], ['hard', HARD_ION_QUESTIONS]]) {
  for (const item of pool) {
    const s = solveIonExtra(item);
    if (!s) continue;
    if (s.choice !== undefined) expectChoice('ion', mode, item, s.choice);
    else {
      tally('ion', mode);
      if (item.value !== s.v) fail('ion', mode, textOf(item.prompt), `stored ${item.value} but solved ${s.v}`);
    }
  }
}

/* ---------------------------------------------------------------- flame extras */
const flameColor = (metal) => FLAME_TESTS.find((f) => f.metal.toLowerCase() === metal.toLowerCase())?.color;
const metalForColor = (color) => FLAME_TESTS.find((f) => f.color.toLowerCase() === color.toLowerCase())?.metal;
function solveFlameExtra(item) {
  const p = textOf(item.prompt);
  let m;
  if ((m = /Which metal gives a (.+?) flame/.exec(p))) return { choice: metalForColor(m[1]) };
  if ((m = /Which metal burns with a brilliant white light/.exec(p))) return { choice: 'Magnesium' };
  if ((m = /Which compound would you use to give a yellow flame/.exec(p))) return { choice: 'NaCl' };
  if ((m = /Which compound would you use to give a lilac flame/.exec(p))) return { choice: 'KCl' };
  if ((m = /Which compound would you use to give a green flame/.exec(p))) return { choice: 'BaCl₂' };
  if ((m = /Which element.s yellow flame often masks other colors/.exec(p))) return { choice: 'Sodium' };
  if ((m = /Which two metals could both give a red flame/.exec(p))) {
    const want = ['lithium', 'strontium'];
    const got = item.correct.toLowerCase().split(/ and |, /).map((x) => x.trim()).sort();
    return { choice: got.join('|') === want.sort().join('|') ? item.correct : 'Lithium and strontium' };
  }
  if ((m = /A flame test on an unknown salt gives a (.+?) flame\. Which metal/.exec(p))) return { choice: metalForColor(m[1]) };
  if ((m = /Which metal would you choose for a blue firework/.exec(p))) return { choice: 'Copper' };
  if ((m = /Which of these flame colors has the highest photon energy: (.+)/.exec(p))) {
    const colors = m[1].replace(/\?$/, '').split(/,| or /).map((s) => s.trim()).filter(Boolean);
    const order = ['red', 'carmine red', 'orange-red', 'yellow', 'pale green', 'blue-green', 'lilac'];
    const best = colors.reduce((a, b) => (order.indexOf(b.toLowerCase()) > order.indexOf(a.toLowerCase()) ? b : a));
    return { choice: best.charAt(0).toUpperCase() + best.slice(1) };
  }
  if ((m = /Which of these flame colors has the longest wavelength: (.+)/.exec(p))) {
    const colors = m[1].replace(/\?$/, '').split(/,| or /).map((s) => s.trim()).filter(Boolean);
    const order = ['red', 'carmine red', 'orange-red', 'yellow', 'pale green', 'blue-green', 'lilac'];
    const best = colors.reduce((a, b) => (order.indexOf(b.toLowerCase()) < order.indexOf(a.toLowerCase()) ? b : a));
    return { choice: best.charAt(0).toUpperCase() + best.slice(1) };
  }
  if ((m = /Which flame has the shorter wavelength: (.+?) or (.+?)\?/.exec(p))) {
    const order = ['red', 'carmine red', 'orange-red', 'yellow', 'pale green', 'blue-green', 'lilac'];
    const a = m[1].trim();
    const b = m[2].trim();
    return { choice: order.indexOf(a.toLowerCase()) > order.indexOf(b.toLowerCase()) ? a.charAt(0).toUpperCase() + a.slice(1) : b.charAt(0).toUpperCase() + b.slice(1) };
  }
  return null;
}
for (const [mode, pool] of [['normal', FLAME_QUESTIONS], ['hard', HARD_FLAME_QUESTIONS]]) {
  for (const item of pool) {
    const s = solveFlameExtra(item);
    if (!s) continue;
    expectChoice('flame', mode, item, s.choice);
  }
}

/* ---------------------------------------------------------------- group extras */
function solveGroupExtra(item) {
  const p = textOf(item.prompt);
  let m;
  if ((m = /Which group number are the (.+?)\?/.exec(p))) {
    const fam = m[1].toLowerCase();
    const g = fam.includes('halogen') ? 17 : fam.includes('noble') ? 18 : fam.includes('alkali metal') ? 1 : fam.includes('alkaline') ? 2 : fam.includes('chalcogen') ? 16 : null;
    return g === null ? null : { choice: `Group ${g}` };
  }
  if ((m = /Which element has atomic number (\d+)/.exec(p))) return { choice: BY_Z[Number(m[1])].name };
  if ((m = /Which element is in period (\d+), group (\d+)/.exec(p))) {
    const el = Object.values(BY_SYMBOL).find((e) => e.period === Number(m[1]) && e.group === Number(m[2]));
    return el ? { choice: el.name } : null;
  }
  if ((m = /Which family contains the element with atomic number (\d+)/.exec(p))) {
    const el = BY_Z[Number(m[1])];
    const fam = el.group === 16 ? 'Chalcogens' : el.group === 17 ? 'Halogens' : el.group === 18 ? 'Noble gases' : el.group === 1 ? 'Alkali metals' : el.group === 2 ? 'Alkaline earth metals' : 'Transition metals';
    return { choice: fam };
  }
  if ((m = /Which period contains the element with atomic number (\d+)/.exec(p))) return { choice: `Period ${BY_Z[Number(m[1])].period}` };
  if ((m = /How many elements are in period (\d+)/.exec(p))) {
    const n = Object.values(BY_SYMBOL).filter((e) => e.period === Number(m[1])).length;
    return { choice: String(n) };
  }
  if ((m = /Which group contains the element with atomic number (\d+)/.exec(p))) return { choice: `Group ${BY_Z[Number(m[1])].group}` };
  if ((m = /Which element has 4 valence electrons and atomic number (\d+)/.exec(p))) return { choice: BY_Z[Number(m[1])].name };
  if ((m = /Which metal is liquid at room temperature/.exec(p))) return { choice: 'Mercury' };
  if ((m = /Which nonmetal is liquid at room temperature/.exec(p))) return { choice: 'Bromine' };
  if ((m = /Which element is a metalloid in period 3/.exec(p))) return { choice: 'Silicon' };
  if ((m = /Which family has the highest first ionization energy/.exec(p))) return { choice: 'Noble gases' };
  if ((m = /Which family.s atoms lose one electron most easily/.exec(p))) return { choice: 'Alkali metals' };
  if ((m = /What is the family name of Group 1/.exec(p))) return { choice: 'Alkali metals' };
  if ((m = /Which family is essentially unreactive/.exec(p))) return { choice: 'Noble gases' };
  if ((m = /The lanthanides and actinides together are called/.exec(p))) return { choice: 'Inner transition metals' };
  if ((m = /Which series runs from atomic number 89 to 103/.exec(p))) return { choice: 'Actinides' };
  if ((m = /Which block contains the transition metals/.exec(p))) return { choice: 'd-block (Groups 3–12)' };
  if ((m = /Which family is the most reactive group of metals/.exec(p))) return { choice: 'Alkali metals' };
  if ((m = /Which family includes fluorine, chlorine and bromine/.exec(p))) return { choice: 'Halogens' };
  return null;
}
for (const [mode, pool] of [['normal', GROUP_QUESTIONS], ['hard', HARD_GROUP_QUESTIONS]]) {
  for (const item of pool) {
    const s = solveGroupExtra(item);
    if (!s) continue;
    expectChoice('group', mode, item, s.choice);
  }
}

/* ---------------------------------------------------------------- precision */
function sigFigsOf(text) {
  const s = String(text).replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]/g, (c) => SUP[c]).replace(/[₀-₉]/g, (c) => SUB[c]);
  const m = /^(\d*\.?\d+)(?:e([+-]?\d+))?$/.exec(s.trim());
  if (!m) return null;
  const digits = m[1].replace('.', '').replace(/^0+/, '');
  return digits.length;
}
function decimalsOf(text) {
  const s = String(text).replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]/g, (c) => SUP[c]);
  const m = /^(\d*\.?\d+)(?:e([+-]?\d+))?$/.exec(s.trim());
  if (!m) return null;
  const dot = m[1].indexOf('.');
  const dp = dot === -1 ? 0 : m[1].length - dot - 1;
  return dp - Number(m[2] || 0);
}
function tokenize(src) {
  const tokens = [];
  let i = 0;
  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) { i += 1; continue; }
    if (/[0-9.]/.test(c)) {
      let n = '';
      while (i < src.length && /[0-9.]/.test(src[i])) { n += src[i]; i += 1; }
      let exp = 0;
      const sm = /^\s*×\s*10([⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]+)/.exec(src.slice(i));
      if (sm) { exp = Number(desup(sm[1])); i += sm[0].length; }
      tokens.push({ t: 'num', v: Number(n) * 10 ** exp, raw: n, exp });
      continue;
    }
    if ('+-−×÷()²'.includes(c)) { tokens.push({ t: c === '−' ? '-' : c }); i += 1; continue; }
    i += 1;
  }
  return tokens;
}
function parsePrecision(src) {
  const tokens = tokenize(src);
  let pos = 0;
  const peek = () => tokens[pos];
  const eat = (t) => { if (tokens[pos]?.t === t) { pos += 1; return true; } return false; };

  function primary() {
    const tok = peek();
    if (!tok) throw new Error('unexpected end');
    if (tok.t === 'num') {
      pos += 1;
      const sf = sigFigsOf(`${tok.raw}${tok.exp ? `e${tok.exp}` : ''}`);
      return { v: tok.v, sf, dp: decimalsOf(`${tok.raw}${tok.exp ? `e${tok.exp}` : ''}`) };
    }
    if (tok.t === '(') {
      pos += 1;
      const inner = expr();
      if (!eat(')')) throw new Error('missing )');
      return inner;
    }
    if (tok.t === '-') { pos += 1; const inner = primary(); return { v: -inner.v, sf: inner.sf, dp: inner.dp }; }
    throw new Error(`unexpected ${tok.t}`);
  }
  function power() {
    let left = primary();
    while (peek()?.t === '²') { pos += 1; left = { v: left.v ** 2, sf: left.sf, dp: left.dp }; }
    return left;
  }
  function term() {
    let left = power();
    while (peek()?.t === '×' || peek()?.t === '÷') {
      const op = peek().t;
      pos += 1;
      const right = power();
      const raw = op === '×' ? left.v * right.v : left.v / right.v;
      const sf = Math.min(left.sf, right.sf);
      const v = Number(raw.toPrecision(Math.max(1, sf)));
      left = { v, sf, dp: decimalsOf(String(v)) };
    }
    return left;
  }
  function expr() {
    let left = term();
    while (peek()?.t === '+' || peek()?.t === '-') {
      const op = peek().t;
      pos += 1;
      const right = term();
      const raw = op === '+' ? left.v + right.v : left.v - right.v;
      const dp = Math.min(left.dp, right.dp);
      const factor = 10 ** Math.max(0, dp);
      const v = Math.round(Number((raw * factor).toFixed(6))) / factor;
      left = { v, dp, sf: sigFigsOf(v.toFixed(Math.max(0, dp))) };
    }
    return left;
  }
  return expr();
}
function parseAnswer(text) {
  const s = String(text).replace(/[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹¹²³]/g, (c) => SUP[c]).replace(/[₀-₉]/g, (c) => SUB[c]);
  const m = /^(-?\d*\.?\d+)(?:\s*×\s*10(-?\d+))?$/.exec(s.trim());
  if (!m) return null;
  return Number(m[1]) * 10 ** Number(m[2] || 0);
}
for (const [mode, pool] of [['normal', PRECISION_QUESTIONS], ['hard', HARD_PRECISION_QUESTIONS]]) {
  for (const item of pool) {
    tally('precision', mode);
    const p = textOf(item.prompt);
    const m = /^Round (.+?) correctly\.$/.exec(p);
    if (!m) { note('precision', mode, p); continue; }
    let solved;
    try { solved = parsePrecision(m[1]); } catch { note('precision', mode, p); continue; }
    const stored = parseAnswer(item.correct);
    if (stored === null) { fail('precision', mode, p, `cannot read stored answer ${item.correct}`); continue; }
    if (!near(stored, solved.v, Math.max(Math.abs(solved.v) * 1e-9, 1e-9))) {
      fail('precision', mode, p, `stored ${item.correct} (${stored}) but solved ${solved.v}`);
    }
  }
}

/* ---------------------------------------------------------------- property */
const CHEM = /react|burn|flammab|ignit|corrod|rust|tarnish|decompos|oxidiz|\\betch|unreactive|catalyst|oxide layer|turns green|yellows|gains mass/i;
const PHYS = /melting point|boiling point|density|conduct|soluble|dissolves in water|magnetic|color|surface tension|liquid at room temperature|stretches|breaks(?! down)|shrinks|freezing point/i;
for (const [mode, pool] of [['normal', PROPERTY_ITEMS], ['hard', HARD_PROPERTY_ITEMS]]) {
  for (const item of pool) {
    tally('property', mode);
    const chem = CHEM.test(item.label);
    const phys = PHYS.test(item.label);
    if (chem && phys) note('property', mode, `AMBIGUOUS: ${item.bin} | ${item.label}`);
    else if (chem && item.bin !== 'chemical') fail('property', mode, item.label, 'chemical wording classified as physical');
    else if (phys && item.bin !== 'physical') fail('property', mode, item.label, 'physical wording classified as chemical');
  }
}

/* ---------------------------------------------------------------- spectrum */
const BAND_ORDER = ['radio', 'micro', 'ir', 'visible', 'uv', 'xray', 'gamma'];
const bandLabel = (key) => EM_BANDS.find((b) => b.key === key)?.label;
const bandOf = (label) => {
  const base = String(label).toLowerCase().replace(/\?$/, '').replace(/\s+(waves?|rays?|light)$/, '').replace(/s$/, '');
  return EM_BANDS.find((b) => b.label.toLowerCase() === base || b.abbr.toLowerCase() === base);
};
const visibleOrder = VISIBLE.map((v) => v.name);
for (const [mode, pool] of [['normal', SPECTRUM_QUESTIONS], ['hard', HARD_SPECTRUM_QUESTIONS]]) {
  for (const item of pool) {
    tally('spectrum', mode);
    const p = textOf(item.prompt);
    let want = null;
    let m;
    if ((m = /Which of these has the longest wavelength\?/.exec(p))) {
      const opts = [item.correct, ...item.wrong].map((o) => bandOf(o.replace(/s$/, ''))).filter(Boolean);
      if (opts.length) want = opts.reduce((a, b) => (BAND_ORDER.indexOf(b.key) < BAND_ORDER.indexOf(a.key) ? b : a)).label;
    } else if ((m = /Which region has the greatest energy per photon\?/.exec(p))) {
      const opts = [item.correct, ...item.wrong].map((o) => bandOf(o.replace(/s$/, ''))).filter(Boolean);
      if (opts.length) want = opts.reduce((a, b) => (BAND_ORDER.indexOf(b.key) > BAND_ORDER.indexOf(a.key) ? b : a)).label;
    } else if ((m = /Which visible color has the longest wavelength\?/.exec(p))) {
      const opts = [item.correct, ...item.wrong].map((o) => o.toLowerCase());
      want = VISIBLE.filter((v) => opts.includes(v.name.toLowerCase())).reduce((a, b) => (b.nm > a.nm ? b : a)).name;
    } else if ((m = /Which visible color has the highest frequency\?/.exec(p))) {
      const opts = [item.correct, ...item.wrong].map((o) => o.toLowerCase());
      want = VISIBLE.filter((v) => opts.includes(v.name.toLowerCase())).reduce((a, b) => (b.nm < a.nm ? b : a)).name;
    } else if ((m = /Which region lies between visible light and X-rays/.exec(p))) {
      want = 'Ultraviolet';
    } else if ((m = /Which region is used to heat food/.exec(p))) {
      want = 'Microwaves';
    } else if ((m = /Which has the shorter wavelength\?/.exec(p))) {
      const opts = [item.correct, ...item.wrong].map((o) => bandOf(o.replace(/s$/, ''))).filter(Boolean);
      if (opts.length) want = opts.reduce((a, b) => (BAND_ORDER.indexOf(b.key) > BAND_ORDER.indexOf(a.key) ? b : a)).label;
    } else if ((m = /Which photon carries more energy\?/.exec(p))) {
      const opts = [item.correct, ...item.wrong].map((o) => o.toLowerCase());
      if (opts.includes('blue light') && opts.includes('red light')) want = 'Blue light';
    }
    if (want === null) note('spectrum', mode, p);
    else if (norm(item.correct) !== norm(want)) fail('spectrum', mode, p, `stored ${item.correct}, expected ${want}`);
  }
}

/* ---------------------------------------------------------------- rutherford */
for (const [mode, pool] of [['normal', RUTHERFORD_QUESTIONS], ['hard', HARD_RUTHERFORD_QUESTIONS]]) {
  for (const item of pool) {
    tally('rutherford', mode);
    note('rutherford', mode, `${item.correct} || ${textOf(item.prompt)}`);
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
  for (const f of list.slice(0, 12)) console.log('  -', f.why, '|', f.prompt);
}
console.log('\n=== unmatched / manual review ===');
for (const [k, list] of Object.entries(unmatched)) {
  console.log(`\n${k}: ${list.length}`);
  for (const p of [...new Set(list)].slice(0, 40)) console.log('  ?', p);
}
console.log('\n=== coverage ===');
for (const k of Object.keys(counts).sort()) console.log(`${k}\t${counts[k]} solved\t${(unmatched[k] || []).length} manual-review`);
console.log(`\nTOTAL FAILURES: ${failures.length}`);
