/* The periodic table, laid out from its real geometry. */

const ORDER = `H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn
Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd
Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es
Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og`.trim().split(/\s+/);

const GRID_ROWS = [
  'H  *  *  *  *  *  *  *  *  *  *  *  *  *  *  *  *  He',
  'Li Be *  *  *  *  *  *  *  *  *  *  B  C  N  O  F  Ne',
  'Na Mg *  *  *  *  *  *  *  *  *  *  Al Si P  S  Cl Ar',
  'K  Ca Sc Ti V  Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr',
  'Rb Sr Y  Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I  Xe',
  'Cs Ba *  Hf Ta W  Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn',
  'Fr Ra *  Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og',
];

const F_ROWS = [
  ['La', 'Ce', 'Pr', 'Nd', 'Pm', 'Sm', 'Eu', 'Gd', 'Tb', 'Dy', 'Ho', 'Er', 'Tm', 'Yb', 'Lu'],
  ['Ac', 'Th', 'Pa', 'U', 'Np', 'Pu', 'Am', 'Cm', 'Bk', 'Cf', 'Es', 'Fm', 'Md', 'No', 'Lr'],
];

const NAMES = {
  H: 'Hydrogen', He: 'Helium', Li: 'Lithium', Be: 'Beryllium', B: 'Boron', C: 'Carbon',
  N: 'Nitrogen', O: 'Oxygen', F: 'Fluorine', Ne: 'Neon', Na: 'Sodium', Mg: 'Magnesium',
  Al: 'Aluminum', Si: 'Silicon', P: 'Phosphorus', S: 'Sulfur', Cl: 'Chlorine', Ar: 'Argon',
  K: 'Potassium', Ca: 'Calcium', Sc: 'Scandium', Ti: 'Titanium', V: 'Vanadium',
  Cr: 'Chromium', Mn: 'Manganese', Fe: 'Iron', Co: 'Cobalt', Ni: 'Nickel', Cu: 'Copper',
  Zn: 'Zinc', Ga: 'Gallium', Ge: 'Germanium', As: 'Arsenic', Se: 'Selenium',
  Br: 'Bromine', Kr: 'Krypton', Rb: 'Rubidium', Sr: 'Strontium', Y: 'Yttrium',
  Zr: 'Zirconium', Nb: 'Niobium', Mo: 'Molybdenum', Tc: 'Technetium', Ru: 'Ruthenium',
  Rh: 'Rhodium', Pd: 'Palladium', Ag: 'Silver', Cd: 'Cadmium', In: 'Indium', Sn: 'Tin',
  Sb: 'Antimony', Te: 'Tellurium', I: 'Iodine', Xe: 'Xenon', Cs: 'Cesium', Ba: 'Barium',
  La: 'Lanthanum', Ce: 'Cerium', Pr: 'Praseodymium', Nd: 'Neodymium', Pm: 'Promethium',
  Sm: 'Samarium', Eu: 'Europium', Gd: 'Gadolinium', Tb: 'Terbium', Dy: 'Dysprosium',
  Ho: 'Holmium', Er: 'Erbium', Tm: 'Thulium', Yb: 'Ytterbium', Lu: 'Lutetium',
  Hf: 'Hafnium', Ta: 'Tantalum', W: 'Tungsten', Re: 'Rhenium', Os: 'Osmium',
  Ir: 'Iridium', Pt: 'Platinum', Au: 'Gold', Hg: 'Mercury', Tl: 'Thallium', Pb: 'Lead',
  Bi: 'Bismuth', Po: 'Polonium', At: 'Astatine', Rn: 'Radon', Fr: 'Francium',
  Ra: 'Radium', Ac: 'Actinium', Th: 'Thorium', Pa: 'Protactinium', U: 'Uranium',
  Np: 'Neptunium', Pu: 'Plutonium', Am: 'Americium', Cm: 'Curium', Bk: 'Berkelium',
  Cf: 'Californium', Es: 'Einsteinium', Fm: 'Fermium', Md: 'Mendelevium',
  No: 'Nobelium', Lr: 'Lawrencium', Rf: 'Rutherfordium', Db: 'Dubnium',
  Sg: 'Seaborgium', Bh: 'Bohrium', Hs: 'Hassium', Mt: 'Meitnerium',
  Ds: 'Darmstadtium', Rg: 'Roentgenium', Cn: 'Copernicium', Nh: 'Nihonium',
  Fl: 'Flerovium', Mc: 'Moscovium', Lv: 'Livermorium', Ts: 'Tennessine', Og: 'Oganesson',
};

const categoryLists = {
  alkali: 'Li Na K Rb Cs Fr',
  alkaline: 'Be Mg Ca Sr Ba Ra',
  transition: `Sc Ti V Cr Mn Fe Co Ni Cu Zn Y Zr Nb Mo Tc Ru Rh Pd Ag Cd Hf Ta W Re Os Ir
    Pt Au Hg Rf Db Sg Bh Hs Mt Ds Rg Cn`,
  post: 'Al Ga In Sn Tl Pb Bi Po Nh Fl Mc Lv',
  metalloid: 'B Si Ge As Sb Te',
  nonmetal: 'H C N O P S Se',
  halogen: 'F Cl Br I At Ts',
  noble: 'He Ne Ar Kr Xe Rn Og',
  lanthanide: 'La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu',
  actinide: 'Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr',
};

const CAT = {};
for (const [cat, list] of Object.entries(categoryLists)) {
  for (const sym of list.trim().split(/\s+/)) CAT[sym] = cat;
}

export const CATEGORY_LABELS = {
  alkali: 'Alkali metal',
  alkaline: 'Alkaline earth metal',
  transition: 'Transition metal',
  post: 'Post-transition metal',
  metalloid: 'Metalloid',
  nonmetal: 'Nonmetal',
  halogen: 'Halogen',
  noble: 'Noble gas',
  lanthanide: 'Lanthanide',
  actinide: 'Actinide',
};

export const CATEGORY_COLORS = {
  alkali: '#fb923c',
  alkaline: '#fbbf24',
  transition: '#60a5fa',
  post: '#a3e635',
  metalloid: '#2dd4bf',
  nonmetal: '#f472b6',
  halogen: '#c084fc',
  noble: '#38bdf8',
  lanthanide: '#fda4af',
  actinide: '#d8b4fe',
};

const POSITIONS = new Map();

GRID_ROWS.forEach((row, r) => {
  const tokens = row.trim().split(/\s+/);
  tokens.forEach((sym, c) => {
    if (sym === '*') return;
    POSITIONS.set(sym, { period: r + 1, group: c + 1, col: c + 1, fblock: false });
  });
});

F_ROWS.forEach((row, r) => {
  row.forEach((sym, c) => {
    POSITIONS.set(sym, { period: r === 0 ? 6 : 7, group: null, col: c + 1, fblock: true });
  });
});

export const ELEMENTS = ORDER.map((sym, i) => {
  const pos = POSITIONS.get(sym) || { period: null, group: null };
  return {
    z: i + 1,
    sym,
    name: NAMES[sym] || sym,
    cat: CAT[sym] || 'nonmetal',
    group: pos.group,
    period: pos.period,
    fblock: Boolean(pos.fblock),
  };
});

export const BY_SYMBOL = Object.fromEntries(ELEMENTS.map((el) => [el.sym, el]));
export const BY_Z = Object.fromEntries(ELEMENTS.map((el) => [el.z, el]));

export { GRID_ROWS, F_ROWS };

export function familyOf(el) {
  if (!el) return '';
  if (el.cat === 'lanthanide') return 'Lanthanide series';
  if (el.cat === 'actinide') return 'Actinide series';
  if (el.z === 1) return 'Nonmetal';
  if (el.group === 1) return 'Alkali metal';
  if (el.group === 2) return 'Alkaline earth metal';
  if (el.group === 16) return 'Chalcogen';
  if (el.group === 17) return 'Halogen';
  if (el.group === 18) return 'Noble gas';
  if (el.group >= 3 && el.group <= 12) return 'Transition metal';
  return CATEGORY_LABELS[el.cat] || '';
}

export const FAMILY_LABELS = {
  alkali: 'Alkali metals',
  alkaline: 'Alkaline earth metals',
  chalcogen: 'Chalcogens',
  halogen: 'Halogens',
  noble: 'Noble gases',
  transition: 'Transition metals',
  inner: 'Inner transition metals',
  lanthanide: 'Lanthanide series',
  actinide: 'Actinide series',
};

/** Does this element belong to the named family used in the course? */
export function matchFamily(el, key) {
  if (!el) return false;
  switch (key) {
    case 'alkali': return el.group === 1 && el.z !== 1;
    case 'alkaline': return el.group === 2;
    case 'chalcogen': return el.group === 16;
    case 'halogen': return el.group === 17;
    case 'noble': return el.group === 18;
    case 'transition': return el.group >= 3 && el.group <= 12 && !el.fblock;
    case 'inner': return Boolean(el.fblock);
    case 'lanthanide': return el.cat === 'lanthanide';
    case 'actinide': return el.cat === 'actinide';
    default: return false;
  }
}

export const MAIN_GRID = GRID_ROWS.map((row, r) => {
  const tokens = row.trim().split(/\s+/);
  return tokens.map((sym, c) => (sym === '*' ? null : BY_SYMBOL[sym]));
});

export const F_BLOCK = F_ROWS.map((row) => row.map((sym) => BY_SYMBOL[sym]));
