/* Electromagnetic spectrum, visible colours, and flame tests. */

export const EM_BANDS = [
  {
    key: 'radio',
    label: 'Radio',
    abbr: 'Radio',
    range: 'longer than 1 m',
    short: '> 1 m',
    color: '#475569',
    text: '#e2e8f0',
    desc: 'The longest wavelengths and lowest frequencies in the spectrum. Radio waves carry the least energy per photon.',
    uses: 'Broadcasting, Wi-Fi, MRI (radio-frequency pulses), astronomy',
  },
  {
    key: 'micro',
    label: 'Microwave',
    abbr: 'Micro',
    range: '1 mm – 1 m',
    short: '1 mm – 1 m',
    color: '#64748b',
    text: '#0b1220',
    desc: 'Shorter than radio, long enough to pass through the atmosphere. Water molecules absorb microwaves efficiently, which is how a microwave oven heats food.',
    uses: 'Microwave ovens, radar, satellite links',
  },
  {
    key: 'ir',
    label: 'Infrared',
    abbr: 'IR',
    range: '700 nm – 1 mm',
    short: '700 nm – 1 mm',
    color: '#b45309',
    text: '#fff7ed',
    desc: 'Sits just below red light. You feel it as heat because it makes molecules vibrate. Only part of it is visible to special cameras.',
    uses: 'Remote controls, thermal cameras, fibre-optic communication',
  },
  {
    key: 'visible',
    label: 'Visible',
    abbr: 'Visible',
    range: '400 – 700 nm',
    short: '400 – 700 nm',
    color: 'linear-gradient(90deg,#7c3aed,#2563eb 25%,#16a34a 48%,#eab308 66%,#ea580c 82%,#dc2626)',
    text: '#ffffff',
    desc: 'The narrow slice your eyes can detect. Violet has the shortest wavelength and highest frequency; red has the longest wavelength and lowest frequency.',
    uses: 'Sight, photography, photosynthesis, spectroscopy',
  },
  {
    key: 'uv',
    label: 'Ultraviolet',
    abbr: 'UV',
    range: '10 – 400 nm',
    short: '10 – 400 nm',
    color: '#6d28d9',
    text: '#f5f3ff',
    desc: 'Higher frequency than violet light, so each photon carries more energy. Enough energy to damage DNA and ionize some molecules.',
    uses: 'Sterilizing, vitamin D synthesis, black lights, sunburn',
  },
  {
    key: 'xray',
    label: 'X-ray',
    abbr: 'X-ray',
    range: '0.01 – 10 nm',
    short: '0.01 – 10 nm',
    color: '#0e7490',
    text: '#ecfeff',
    desc: 'Very short wavelength and high energy. X-rays pass through soft tissue but are absorbed by dense bone and metal.',
    uses: 'Medical imaging, crystallography, security scanners',
  },
  {
    key: 'gamma',
    label: 'Gamma',
    abbr: 'Gamma',
    range: 'shorter than 0.01 nm',
    short: '< 0.01 nm',
    color: '#155e75',
    text: '#ecfeff',
    desc: 'The shortest wavelengths, highest frequencies and highest energies. Produced by changes inside the nucleus.',
    uses: 'Cancer treatment, sterilizing equipment, nuclear medicine',
  },
];

export const VISIBLE = [
  { name: 'Red', range: '620 – 700 nm', nm: 700, freq: 'lowest', hex: '#dc2626' },
  { name: 'Orange', range: '590 – 620 nm', nm: 605, freq: '', hex: '#ea580c' },
  { name: 'Yellow', range: '570 – 590 nm', nm: 580, freq: '', hex: '#eab308' },
  { name: 'Green', range: '495 – 570 nm', nm: 530, freq: '', hex: '#16a34a' },
  { name: 'Blue', range: '450 – 495 nm', nm: 470, freq: '', hex: '#2563eb' },
  { name: 'Violet', range: '400 – 450 nm', nm: 410, freq: 'highest', hex: '#7c3aed' },
];

export const FLAME_TESTS = [
  { metal: 'Strontium', salt: 'SrCl₂', color: 'Crimson red', hex: '#ff2d55', hint: 'Red fireworks' },
  { metal: 'Lithium', salt: 'LiCl', color: 'Carmine red', hex: '#ff4d6d', hint: 'Deep pink-red' },
  { metal: 'Calcium', salt: 'CaCl₂', color: 'Orange-red', hex: '#ff6b35', hint: 'Brick orange' },
  { metal: 'Sodium', salt: 'NaCl', color: 'Bright yellow', hex: '#ffc300', hint: 'Street lamps' },
  { metal: 'Barium', salt: 'BaCl₂', color: 'Pale green', hex: '#7dff9b', hint: 'Green fireworks' },
  { metal: 'Copper', salt: 'CuCl₂', color: 'Blue-green', hex: '#2dd4bf', hint: 'Blue fireworks' },
  { metal: 'Potassium', salt: 'KCl', color: 'Lilac', hex: '#c084fc', hint: 'Pale violet' },
  { metal: 'Magnesium', salt: 'Mg', color: 'Brilliant white', hex: '#f8fafc', hint: 'Sparkler white' },
];

export const EM_ORDER_LONG_TO_SHORT = ['radio', 'micro', 'ir', 'visible', 'uv', 'xray', 'gamma'];

export const bandFor = (key) => EM_BANDS.find((b) => b.key === key);

export const CONSTANTS = {
  h: 6.626e-34, // J·s
  c: 2.998e8, // m/s
  N_A: 6.022e23, // 1/mol
  m_e: 9.109e-31, // kg
  m_p: 1.673e-27, // kg
};
