/* Simple, legible Bohr-style atom diagram. */

const SHELL_CAPACITY = [2, 8, 8, 2, 8, 8];
const SHELL_RADII = [54, 82, 110, 133];

export function distributeElectrons(total) {
  let left = Math.max(0, Math.round(total));
  const shells = [];
  for (const cap of SHELL_CAPACITY) {
    if (left <= 0) break;
    const take = Math.min(cap, left);
    shells.push(take);
    left -= take;
  }
  if (left > 0) shells[shells.length - 1] += left;
  return shells;
}

export function atomSVG({ protons = 1, neutrons = 0, electrons = 1, className = 'atom-svg' }) {
  const shells = distributeElectrons(electrons);
  const nucleons = Math.max(0, protons + neutrons);
  let pLeft = protons;
  let nLeft = neutrons;
  const dots = [];
  const golden = 2.399963229728653;

  for (let i = 0; i < nucleons; i += 1) {
    const radius = 14.5 * Math.sqrt((i + 0.5) / Math.max(nucleons, 1));
    const angle = i * golden;
    const x = 150 + Math.cos(angle) * radius;
    const y = 150 + Math.sin(angle) * radius;
    let fill = '#fb7185';
    if (pLeft > 0 && (nLeft === 0 || i % 2 === 0)) pLeft -= 1;
    else if (nLeft > 0) { fill = '#60a5fa'; nLeft -= 1; }
    else { fill = '#fb7185'; pLeft -= 1; }
    dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.7" fill="${fill}" opacity=".95" />`);
  }

  const rings = shells.map((count, i) => {
    const r = SHELL_RADII[i] || 54 + i * 26;
    const offset = i * 0.7;
    const electronsOnRing = Array.from({ length: count }, (_, k) => {
      const angle = (k / count) * Math.PI * 2 + offset;
      const x = 150 + Math.cos(angle) * r;
      const y = 150 + Math.sin(angle) * r;
      return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4.1" fill="#fbbf24" stroke="#0a0e18" stroke-width="1.4" />`;
    }).join('');
    return `
      <circle cx="150" cy="150" r="${r}" fill="none" stroke="rgba(148,163,184,.24)" stroke-width="1" ${i % 2 ? 'stroke-dasharray="2 5"' : ''} />
      ${electronsOnRing}
      <text x="${150 + r + 9}" y="154" class="shell-label">${count}</text>`;
  }).join('');

  return `
    <svg class="${className}" viewBox="0 0 300 300" role="img" aria-label="Atom with ${protons} protons, ${neutrons} neutrons and ${electrons} electrons">
      <defs>
        <radialGradient id="nucGlow">
          <stop offset="0%" stop-color="#fb7185" stop-opacity=".22" />
          <stop offset="100%" stop-color="#fb7185" stop-opacity="0" />
        </radialGradient>
      </defs>
      <circle cx="150" cy="150" r="42" fill="url(#nucGlow)" />
      ${rings}
      <circle cx="150" cy="150" r="21" fill="#0b1020" stroke="rgba(251,113,133,.35)" stroke-width="1" />
      ${dots.join('')}
    </svg>`;
}

export function isotopeHTML({ a, z, sym, charge = '' }) {
  return `
    <span class="isotope" aria-label="isotope ${a} ${sym} charge ${charge || '0'}">
      <span class="iso-stack"><span>${a}</span><span>${z}</span></span>
      <span>${sym}${charge}</span>
    </span>`;
}
