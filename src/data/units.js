/* Unit + game metadata used by the nav, home page, unit pages and games hub. */

import { PREFIXES } from './compounds.js';

export const UNITS = [
  {
    num: 1,
    id: 'measurement',
    title: 'Measurement',
    accent: 'amber',
    kicker: 'Temperature, mass, density',
    summary: 'Convert between °C and K, balance mass in a reaction, and solve the density triangle.',
    topics: 'Celsius and kelvin, conservation of mass, d = m/V',
    games: ['thermal', 'mass', 'density'],
  },
  {
    num: 2,
    id: 'sig-figs',
    title: 'Significant figures',
    accent: 'lime',
    kicker: 'Counting, rounding, precision',
    summary: 'Learn which digits count, then apply the different rounding rules for +, −, × and ÷.',
    topics: 'Sig fig rules, addition and multiplication rules',
    games: ['sigfig', 'precision'],
  },
  {
    num: 3,
    id: 'properties',
    title: 'Properties',
    accent: 'teal',
    kicker: 'Physical and chemical',
    summary: 'Tell a physical property from a chemical one, and explain what each kind tells you.',
    topics: 'Physical vs chemical properties; evidence of change',
    games: ['sort'],
  },
  {
    num: 4,
    id: 'atomic-structure',
    title: 'Atomic structure',
    accent: 'sky',
    kicker: 'Protons, neutrons, electrons',
    summary: 'Count the three subatomic particles, work out charge and mass number, and write isotope symbols.',
    topics: 'p⁺, n⁰, e⁻, ions, mass number, isotope notation',
    games: ['atom', 'ion'],
  },
  {
    num: 5,
    id: 'light-energy',
    title: 'Light and energy',
    accent: 'violet',
    kicker: 'Waves, photons, color',
    summary: 'Use c = λν, E = hν and de Broglie\'s equation, then explain the colors in a firework.',
    topics: 'EM spectrum, visible light, λ and ν, E = hν, λ = h/mv, flame tests',
    games: ['photon', 'spectrum', 'flame'],
  },
  {
    num: 6,
    id: 'nomenclature',
    title: 'Nomenclature',
    accent: 'rose',
    kicker: 'Ionic, polyatomic, covalent',
    summary: 'Name compounds from formulas and write formulas from names, in both directions.',
    topics: `Ionic names, Roman numerals, polyatomic ions, ${PREFIXES.length} prefixes, covalent names`,
    games: ['forge', 'name', 'prefix'],
  },
  {
    num: 7,
    id: 'periodic-table',
    title: 'Periodic table',
    accent: 'cyan',
    kicker: 'Groups, periods, families',
    summary: 'Find every named family on the table: alkali to noble gases, transition and inner transition metals.',
    topics: 'Alkali, alkaline earth, chalcogens, halogens, noble gases, transition, lanthanides, actinides',
    games: ['group'],
  },
  {
    num: 8,
    id: 'rutherford',
    title: 'Rutherford',
    accent: 'orange',
    kicker: 'Gold foil, nucleus, models',
    summary: 'Recreate the alpha-scattering experiment and see why it replaced the plum pudding model.',
    topics: 'Rutherford\'s experiment and findings, nuclear model',
    games: ['rutherford'],
  },
];

export const GAMES = [
  {
    id: 'thermal', num: 1, title: 'Thermal Rush', unit: 1, accent: 'amber',
    tagline: 'Convert °C and K against the clock. As many as you can before time runs out.',
    mode: 'quiz',
  },
  {
    id: 'mass', num: 2, title: 'Mass Balance', unit: 1, accent: 'amber',
    tagline: 'Find the missing mass in decompositions and reactions where nothing escapes.',
    mode: 'quiz',
  },
  {
    id: 'density', num: 3, title: 'Density Detectives', unit: 1, accent: 'amber',
    tagline: 'Three variables, one triangle. Solve for whichever one is missing.',
    mode: 'quiz',
  },
  {
    id: 'sigfig', num: 4, title: 'Sig Fig Sniper', unit: 2, accent: 'lime',
    tagline: 'Click the digits that count. Zeros are the whole game.',
    mode: 'custom',
  },
  {
    id: 'precision', num: 5, title: 'Precision Ops', unit: 2, accent: 'lime',
    tagline: 'Round every answer with the right rule: decimal places or significant figures.',
    mode: 'quiz',
  },
  {
    id: 'sort', num: 6, title: 'Property Sort', unit: 3, accent: 'teal',
    tagline: 'Sort the statements into two bins. Physical or chemical?',
    mode: 'custom',
  },
  {
    id: 'atom', num: 7, title: 'Atom Architect', unit: 4, accent: 'sky',
    tagline: 'Build atoms and ions particle by particle, then read the isotope symbol.',
    mode: 'custom',
  },
  {
    id: 'ion', num: 8, title: 'Ion Match', unit: 4, accent: 'sky',
    tagline: 'Protons, electrons, charge. Identify the ion before the timer runs out.',
    mode: 'quiz',
  },
  {
    id: 'photon', num: 9, title: 'Photon Pulse', unit: 5, accent: 'violet',
    tagline: 'Calculate photon energy, frequency, wavelength, and de Broglie wavelength.',
    mode: 'quiz',
  },
  {
    id: 'spectrum', num: 10, title: 'Spectrum Sort', unit: 5, accent: 'violet',
    tagline: 'Put the EM bands and the visible colors in the right order.',
    mode: 'custom',
  },
  {
    id: 'flame', num: 11, title: 'Flame Match', unit: 5, accent: 'violet',
    tagline: 'Match each metal salt to the color it burns in a firework.',
    mode: 'quiz',
  },
  {
    id: 'forge', num: 12, title: 'Compound Forge', unit: 6, accent: 'rose',
    tagline: 'Write the formula from the name. Charges must cancel.',
    mode: 'quiz',
  },
  {
    id: 'name', num: 13, title: 'Name That Compound', unit: 6, accent: 'rose',
    tagline: 'Read the formula, choose the name. Watch Roman numerals and prefixes.',
    mode: 'quiz',
  },
  {
    id: 'prefix', num: 14, title: 'Prefix Match', unit: 6, accent: 'rose',
    tagline: 'Flip cards and pair each number with its covalent prefix.',
    mode: 'custom',
  },
  {
    id: 'group', num: 15, title: 'Group Hunt', unit: 7, accent: 'cyan',
    tagline: 'Click any element in the family named. Every family, one table.',
    mode: 'custom',
  },
  {
    id: 'rutherford', num: 16, title: 'Rutherford Lab', unit: 8, accent: 'orange',
    tagline: 'Fire alpha particles at gold foil and see what bounces back.',
    mode: 'custom',
  },
];

export const unitByNum = (num) => UNITS.find((u) => u.num === Number(num));
export const gamesForUnit = (num) => GAMES.filter((g) => g.unit === Number(num));
export const gameById = (id) => GAMES.find((g) => g.id === id);
