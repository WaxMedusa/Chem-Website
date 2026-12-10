/* Naming data: compounds, polyatomic ions and the covalent prefixes. */

export const COMPOUNDS = [
  /* --- binary ionic --- */
  { name: 'Sodium chloride', formula: 'NaCl', type: 'ionic', cat: 'Na⁺', an: 'Cl⁻' },
  { name: 'Potassium chloride', formula: 'KCl', type: 'ionic', cat: 'K⁺', an: 'Cl⁻' },
  { name: 'Sodium bromide', formula: 'NaBr', type: 'ionic', cat: 'Na⁺', an: 'Br⁻' },
  { name: 'Potassium iodide', formula: 'KI', type: 'ionic', cat: 'K⁺', an: 'I⁻' },
  { name: 'Magnesium chloride', formula: 'MgCl2', type: 'ionic', cat: 'Mg²⁺', an: 'Cl⁻' },
  { name: 'Sodium oxide', formula: 'Na2O', type: 'ionic', cat: 'Na⁺', an: 'O²⁻' },
  { name: 'Potassium bromide', formula: 'KBr', type: 'ionic', cat: 'K⁺', an: 'Br⁻' },
  { name: 'Calcium chloride', formula: 'CaCl2', type: 'ionic', cat: 'Ca²⁺', an: 'Cl⁻' },
  { name: 'Magnesium oxide', formula: 'MgO', type: 'ionic', cat: 'Mg²⁺', an: 'O²⁻' },
  { name: 'Aluminum oxide', formula: 'Al2O3', type: 'ionic', cat: 'Al³⁺', an: 'O²⁻' },
  { name: 'Lithium nitride', formula: 'Li3N', type: 'ionic', cat: 'Li⁺', an: 'N³⁻' },
  { name: 'Beryllium fluoride', formula: 'BeF2', type: 'ionic', cat: 'Be²⁺', an: 'F⁻' },
  { name: 'Sodium sulfide', formula: 'Na2S', type: 'ionic', cat: 'Na⁺', an: 'S²⁻' },
  { name: 'Potassium oxide', formula: 'K2O', type: 'ionic', cat: 'K⁺', an: 'O²⁻' },
  { name: 'Calcium phosphide', formula: 'Ca3P2', type: 'ionic', cat: 'Ca²⁺', an: 'P³⁻' },
  { name: 'Aluminum nitride', formula: 'AlN', type: 'ionic', cat: 'Al³⁺', an: 'N³⁻' },
  { name: 'Magnesium nitride', formula: 'Mg3N2', type: 'ionic', cat: 'Mg²⁺', an: 'N³⁻' },
  { name: 'Cesium oxide', formula: 'Cs2O', type: 'ionic', cat: 'Cs⁺', an: 'O²⁻' },
  { name: 'Barium chloride', formula: 'BaCl2', type: 'ionic', cat: 'Ba²⁺', an: 'Cl⁻' },
  { name: 'Strontium sulfide', formula: 'SrS', type: 'ionic', cat: 'Sr²⁺', an: 'S²⁻' },

  /* --- ionic with transition metals --- */
  { name: 'Iron(II) chloride', formula: 'FeCl2', type: 'ionic', cat: 'Fe²⁺', an: 'Cl⁻' },
  { name: 'Iron(III) chloride', formula: 'FeCl3', type: 'ionic', cat: 'Fe³⁺', an: 'Cl⁻' },
  { name: 'Iron(II) sulfide', formula: 'FeS', type: 'ionic', cat: 'Fe²⁺', an: 'S²⁻' },
  { name: 'Copper(I) chloride', formula: 'CuCl', type: 'ionic', cat: 'Cu⁺', an: 'Cl⁻' },
  { name: 'Copper(II) chloride', formula: 'CuCl2', type: 'ionic', cat: 'Cu²⁺', an: 'Cl⁻' },
  { name: 'Copper(II) oxide', formula: 'CuO', type: 'ionic', cat: 'Cu²⁺', an: 'O²⁻' },
  { name: 'Copper(I) oxide', formula: 'Cu2O', type: 'ionic', cat: 'Cu⁺', an: 'O²⁻' },
  { name: 'Tin(II) oxide', formula: 'SnO', type: 'ionic', cat: 'Sn²⁺', an: 'O²⁻' },
  { name: 'Tin(IV) oxide', formula: 'SnO2', type: 'ionic', cat: 'Sn⁴⁺', an: 'O²⁻' },
  { name: 'Lead(II) sulfide', formula: 'PbS', type: 'ionic', cat: 'Pb²⁺', an: 'S²⁻' },
  { name: 'Lead(IV) oxide', formula: 'PbO2', type: 'ionic', cat: 'Pb⁴⁺', an: 'O²⁻' },
  { name: 'Chromium(III) chloride', formula: 'CrCl3', type: 'ionic', cat: 'Cr³⁺', an: 'Cl⁻' },
  { name: 'Manganese(IV) oxide', formula: 'MnO2', type: 'ionic', cat: 'Mn⁴⁺', an: 'O²⁻' },
  { name: 'Cobalt(II) nitrate', formula: 'Co(NO3)2', type: 'ionic', cat: 'Co²⁺', an: 'NO₃⁻' },
  { name: 'Silver nitrate', formula: 'AgNO3', type: 'ionic', cat: 'Ag⁺', an: 'NO₃⁻' },
  { name: 'Zinc chloride', formula: 'ZnCl2', type: 'ionic', cat: 'Zn²⁺', an: 'Cl⁻' },
  { name: 'Gold(III) chloride', formula: 'AuCl3', type: 'ionic', cat: 'Au³⁺', an: 'Cl⁻' },
  { name: 'Mercury(II) oxide', formula: 'HgO', type: 'ionic', cat: 'Hg²⁺', an: 'O²⁻' },

  /* --- ionic with polyatomic ions --- */
  { name: 'Sodium hydroxide', formula: 'NaOH', type: 'ionic', cat: 'Na⁺', an: 'OH⁻' },
  { name: 'Potassium hydroxide', formula: 'KOH', type: 'ionic', cat: 'K⁺', an: 'OH⁻' },
  { name: 'Calcium hydroxide', formula: 'Ca(OH)2', type: 'ionic', cat: 'Ca²⁺', an: 'OH⁻' },
  { name: 'Aluminum hydroxide', formula: 'Al(OH)3', type: 'ionic', cat: 'Al³⁺', an: 'OH⁻' },
  { name: 'Sodium nitrate', formula: 'NaNO3', type: 'ionic', cat: 'Na⁺', an: 'NO₃⁻' },
  { name: 'Potassium nitrite', formula: 'KNO2', type: 'ionic', cat: 'K⁺', an: 'NO₂⁻' },
  { name: 'Ammonium chloride', formula: 'NH4Cl', type: 'ionic', cat: 'NH₄⁺', an: 'Cl⁻' },
  { name: 'Ammonium sulfate', formula: '(NH4)2SO4', type: 'ionic', cat: 'NH₄⁺', an: 'SO₄²⁻' },
  { name: 'Ammonium phosphate', formula: '(NH4)3PO4', type: 'ionic', cat: 'NH₄⁺', an: 'PO₄³⁻' },
  { name: 'Sodium carbonate', formula: 'Na2CO3', type: 'ionic', cat: 'Na⁺', an: 'CO₃²⁻' },
  { name: 'Potassium carbonate', formula: 'K2CO3', type: 'ionic', cat: 'K⁺', an: 'CO₃²⁻' },
  { name: 'Sodium sulfate', formula: 'Na2SO4', type: 'ionic', cat: 'Na⁺', an: 'SO₄²⁻' },
  { name: 'Sodium phosphate', formula: 'Na3PO4', type: 'ionic', cat: 'Na⁺', an: 'PO₄³⁻' },
  { name: 'Calcium nitrate', formula: 'Ca(NO3)2', type: 'ionic', cat: 'Ca²⁺', an: 'NO₃⁻' },
  { name: 'Ammonium nitrate', formula: 'NH4NO3', type: 'ionic', cat: 'NH₄⁺', an: 'NO₃⁻' },
  { name: 'Sodium bicarbonate', formula: 'NaHCO3', type: 'ionic', cat: 'Na⁺', an: 'HCO₃⁻', alt: ['Sodium hydrogen carbonate'] },
  { name: 'Calcium carbonate', formula: 'CaCO3', type: 'ionic', cat: 'Ca²⁺', an: 'CO₃²⁻' },
  { name: 'Calcium sulfate', formula: 'CaSO4', type: 'ionic', cat: 'Ca²⁺', an: 'SO₄²⁻' },
  { name: 'Potassium sulfite', formula: 'K2SO3', type: 'ionic', cat: 'K⁺', an: 'SO₃²⁻' },
  { name: 'Sodium hypochlorite', formula: 'NaClO', type: 'ionic', cat: 'Na⁺', an: 'ClO⁻' },
  { name: 'Sodium chlorate', formula: 'NaClO3', type: 'ionic', cat: 'Na⁺', an: 'ClO₃⁻' },
  { name: 'Potassium perchlorate', formula: 'KClO4', type: 'ionic', cat: 'K⁺', an: 'ClO₄⁻' },
  { name: 'Potassium permanganate', formula: 'KMnO4', type: 'ionic', cat: 'K⁺', an: 'MnO₄⁻' },
  { name: 'Potassium dichromate', formula: 'K2Cr2O7', type: 'ionic', cat: 'K⁺', an: 'Cr₂O₇²⁻' },
  { name: 'Sodium chromate', formula: 'Na2CrO4', type: 'ionic', cat: 'Na⁺', an: 'CrO₄²⁻' },
  { name: 'Sodium cyanide', formula: 'NaCN', type: 'ionic', cat: 'Na⁺', an: 'CN⁻' },
  { name: 'Magnesium chlorate', formula: 'Mg(ClO3)2', type: 'ionic', cat: 'Mg²⁺', an: 'ClO₃⁻' },
  { name: 'Barium nitrate', formula: 'Ba(NO3)2', type: 'ionic', cat: 'Ba²⁺', an: 'NO₃⁻' },
  { name: 'Iron(III) sulfate', formula: 'Fe2(SO4)3', type: 'ionic', cat: 'Fe³⁺', an: 'SO₄²⁻' },
  { name: 'Copper(II) nitrate', formula: 'Cu(NO3)2', type: 'ionic', cat: 'Cu²⁺', an: 'NO₃⁻' },
  { name: 'Aluminum sulfate', formula: 'Al2(SO4)3', type: 'ionic', cat: 'Al³⁺', an: 'SO₄²⁻' },
  { name: 'Ammonium carbonate', formula: '(NH4)2CO3', type: 'ionic', cat: 'NH₄⁺', an: 'CO₃²⁻' },

  /* --- binary covalent --- */
  { name: 'Carbon monoxide', formula: 'CO', type: 'covalent' },
  { name: 'Carbon dioxide', formula: 'CO2', type: 'covalent' },
  { name: 'Nitrogen monoxide', formula: 'NO', type: 'covalent', alt: ['Nitric oxide'] },
  { name: 'Nitrogen dioxide', formula: 'NO2', type: 'covalent' },
  { name: 'Dinitrogen monoxide', formula: 'N2O', type: 'covalent', alt: ['Nitrous oxide'] },
  { name: 'Dinitrogen tetroxide', formula: 'N2O4', type: 'covalent' },
  { name: 'Dinitrogen pentoxide', formula: 'N2O5', type: 'covalent' },
  { name: 'Sulfur dioxide', formula: 'SO2', type: 'covalent' },
  { name: 'Sulfur trioxide', formula: 'SO3', type: 'covalent' },
  { name: 'Dihydrogen monoxide', formula: 'H2O', type: 'covalent', alt: ['Water'] },
  { name: 'Dihydrogen monosulfide', formula: 'H2S', type: 'covalent', alt: ['Hydrogen sulfide'] },
  { name: 'Phosphorus trichloride', formula: 'PCl3', type: 'covalent' },
  { name: 'Phosphorus pentachloride', formula: 'PCl5', type: 'covalent' },
  { name: 'Carbon tetrachloride', formula: 'CCl4', type: 'covalent' },
  { name: 'Carbon tetrafluoride', formula: 'CF4', type: 'covalent' },
  { name: 'Sulfur hexafluoride', formula: 'SF6', type: 'covalent' },
  { name: 'Silicon tetrachloride', formula: 'SiCl4', type: 'covalent' },
  { name: 'Boron trifluoride', formula: 'BF3', type: 'covalent' },
  { name: 'Bromine trifluoride', formula: 'BrF3', type: 'covalent' },
  { name: 'Iodine heptafluoride', formula: 'IF7', type: 'covalent' },
  { name: 'Dichlorine monoxide', formula: 'Cl2O', type: 'covalent' },
  { name: 'Oxygen difluoride', formula: 'OF2', type: 'covalent' },
  { name: 'Dinitrogen trioxide', formula: 'N2O3', type: 'covalent' },
  { name: 'Tetraphosphorus decoxide', formula: 'P4O10', type: 'covalent' },
];

export const POLYATOMIC = [
  { name: 'Ammonium', formula: 'NH4', charge: 1 },
  { name: 'Hydroxide', formula: 'OH', charge: -1 },
  { name: 'Nitrate', formula: 'NO3', charge: -1 },
  { name: 'Nitrite', formula: 'NO2', charge: -1 },
  { name: 'Sulfate', formula: 'SO4', charge: -2 },
  { name: 'Sulfite', formula: 'SO3', charge: -2 },
  { name: 'Carbonate', formula: 'CO3', charge: -2 },
  { name: 'Bicarbonate', formula: 'HCO3', charge: -1, alt: 'Hydrogen carbonate' },
  { name: 'Phosphate', formula: 'PO4', charge: -3 },
  { name: 'Acetate', formula: 'C2H3O2', charge: -1 },
  { name: 'Hypochlorite', formula: 'ClO', charge: -1 },
  { name: 'Chlorite', formula: 'ClO2', charge: -1 },
  { name: 'Chlorate', formula: 'ClO3', charge: -1 },
  { name: 'Perchlorate', formula: 'ClO4', charge: -1 },
  { name: 'Permanganate', formula: 'MnO4', charge: -1 },
  { name: 'Dichromate', formula: 'Cr2O7', charge: -2 },
  { name: 'Chromate', formula: 'CrO4', charge: -2 },
  { name: 'Cyanide', formula: 'CN', charge: -1 },
  { name: 'Peroxide', formula: 'O2', charge: -2 },
  { name: 'Iodate', formula: 'IO3', charge: -1 },
  { name: 'Bromate', formula: 'BrO3', charge: -1 },
];

export const PREFIXES = [
  { n: 1, prefix: 'mono-', example: 'carbon monoxide' },
  { n: 2, prefix: 'di-', example: 'carbon dioxide' },
  { n: 3, prefix: 'tri-', example: 'sulfur trioxide' },
  { n: 4, prefix: 'tetra-', example: 'carbon tetrachloride' },
  { n: 5, prefix: 'penta-', example: 'phosphorus pentachloride' },
  { n: 6, prefix: 'hexa-', example: 'sulfur hexafluoride' },
  { n: 7, prefix: 'hepta-', example: 'iodine heptafluoride' },
  { n: 8, prefix: 'octa-', example: 'octa- is rarely needed in this course' },
  { n: 9, prefix: 'nona-', example: 'nona- is rarely needed in this course' },
  { n: 10, prefix: 'deca-', example: 'tetraphosphorus decoxide' },
];

/* Larger pool for the Prefix Match game only. The quiz and exam keep PREFIXES (1-10).
   The extra pairs are the IUPAC numerical prefixes for 11-20, with real alkane examples. */
export const PREFIX_MATCH_PAIRS = [
  ...PREFIXES,
  { n: 11, prefix: 'undeca-', example: 'undecane' },
  { n: 12, prefix: 'dodeca-', example: 'dodecane' },
  { n: 13, prefix: 'trideca-', example: 'tridecane' },
  { n: 14, prefix: 'tetradeca-', example: 'tetradecane' },
  { n: 15, prefix: 'pentadeca-', example: 'pentadecane' },
  { n: 16, prefix: 'hexadeca-', example: 'hexadecane' },
  { n: 17, prefix: 'heptadeca-', example: 'heptadecane' },
  { n: 18, prefix: 'octadeca-', example: 'octadecane' },
  { n: 19, prefix: 'nonadeca-', example: 'nonadecane' },
  { n: 20, prefix: 'icosa-', example: 'icosane' },
];

export const CATIONS = [
  { label: 'Na⁺ sodium', formula: 'Na', charge: 1 },
  { label: 'K⁺ potassium', formula: 'K', charge: 1 },
  { label: 'Li⁺ lithium', formula: 'Li', charge: 1 },
  { label: 'Cs⁺ cesium', formula: 'Cs', charge: 1 },
  { label: 'Ag⁺ silver', formula: 'Ag', charge: 1 },
  { label: 'NH₄⁺ ammonium', formula: 'NH4', charge: 1 },
  { label: 'Mg²⁺ magnesium', formula: 'Mg', charge: 2 },
  { label: 'Ca²⁺ calcium', formula: 'Ca', charge: 2 },
  { label: 'Ba²⁺ barium', formula: 'Ba', charge: 2 },
  { label: 'Zn²⁺ zinc', formula: 'Zn', charge: 2 },
  { label: 'Fe²⁺ iron(II)', formula: 'Fe', charge: 2 },
  { label: 'Cu²⁺ copper(II)', formula: 'Cu', charge: 2 },
  { label: 'Al³⁺ aluminum', formula: 'Al', charge: 3 },
  { label: 'Fe³⁺ iron(III)', formula: 'Fe', charge: 3 },
];

export const ANIONS = [
  { label: 'Cl⁻ chloride', formula: 'Cl', charge: 1 },
  { label: 'F⁻ fluoride', formula: 'F', charge: 1 },
  { label: 'Br⁻ bromide', formula: 'Br', charge: 1 },
  { label: 'I⁻ iodide', formula: 'I', charge: 1 },
  { label: 'OH⁻ hydroxide', formula: 'OH', charge: 1 },
  { label: 'NO₃⁻ nitrate', formula: 'NO3', charge: 1 },
  { label: 'HCO₃⁻ bicarbonate', formula: 'HCO3', charge: 1 },
  { label: 'ClO₃⁻ chlorate', formula: 'ClO3', charge: 1 },
  { label: 'C₂H₃O₂⁻ acetate', formula: 'C2H3O2', charge: 1 },
  { label: 'O²⁻ oxide', formula: 'O', charge: 2 },
  { label: 'S²⁻ sulfide', formula: 'S', charge: 2 },
  { label: 'SO₄²⁻ sulfate', formula: 'SO4', charge: 2 },
  { label: 'CO₃²⁻ carbonate', formula: 'CO3', charge: 2 },
  { label: 'CrO₄²⁻ chromate', formula: 'CrO4', charge: 2 },
  { label: 'N³⁻ nitride', formula: 'N', charge: 3 },
  { label: 'PO₄³⁻ phosphate', formula: 'PO4', charge: 3 },
];

const nameKey = (s) => String(s).toLowerCase().replace(/[\s\-_]/g, '').replace(/[()]/g, '');
const compactFormula = (s) => String(s).toLowerCase().replace(/\s|\-|_/g, '').replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));

export function findCompound(query) {
  const raw = String(query || '').trim();
  if (!raw) return null;
  const key = nameKey(raw);
  const compact = compactFormula(raw);
  return COMPOUNDS.find((entry) => {
    const names = [entry.name, ...(entry.alt || [])].map(nameKey);
    return names.includes(key) || compactFormula(entry.formula) === compact;
  }) || null;
}

export function suggestionList(query, limit = 4) {
  const key = nameKey(query);
  if (!key) return [];
  return COMPOUNDS
    .filter((entry) => {
      const names = [entry.name, ...(entry.alt || [])].map(nameKey);
      return names.some((n) => n.includes(key) || key.includes(n)) || compactFormula(entry.formula).includes(key);
    })
    .slice(0, limit);
}

/** Shows what the name is built from. */
export function namingReason(entry) {
  if (!entry) return '';
  if (entry.type === 'covalent') {
    return 'Covalent: name each element with a prefix for its count. The first prefix mono- is dropped; the second element changes its ending to -ide.';
  }
  return `Ionic: the cation (${entry.cat}) comes first and the anion (${entry.an}) second, with the anion ending in -ide unless it is polyatomic. The charges must cancel to zero. No prefixes are used.`;
}

export function chargesBalance(entry) {
  if (!entry || entry.type !== 'ionic' || !entry.cat || !entry.an) return '';
  const supDigits = { '⁰': 0, '¹': 1, '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  const read = (txt) => {
    const match = String(txt).match(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/);
    if (!match) return 0;
    const magnitude = match[1]
      ? Number([...match[1]].map((c) => supDigits[c] ?? '').join(''))
      : 1;
    return (match[2] === '⁺' ? 1 : -1) * magnitude;
  };
  const a = read(entry.cat);
  const b = read(entry.an);
  if (!a || !b) return '';
  const gcd = (x, y) => (y === 0 ? Math.abs(x) : gcd(y, x % y));
  const lcm = Math.abs((a / gcd(a, b)) * b);
  const catCount = lcm / Math.abs(a);
  const anCount = lcm / Math.abs(b);
  return `Charge check: ${catCount} ${entry.cat} and ${anCount} ${entry.an} balance to zero.`;
}

export const formulaKey = (f) => String(f || '').toLowerCase().replace(/\s|\-|_/g, '').replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));
