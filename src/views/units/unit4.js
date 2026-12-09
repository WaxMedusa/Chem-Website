import { usec, example, callout, dataTable } from '../partials.js';
import { isotopeHTML, atomSVG } from '../../components/atom-svg.js';
import { BY_Z } from '../../data/elements.js';
import { isotopeSuffix } from '../../lib/chem.js';

export const body = `
  ${usec('04.1', 'The three particles', 'Almost every atomic-structure question is counting one of these three.', `
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>Particle</th><th>Symbol</th><th>Charge</th><th>Relative mass</th><th>Where it lives</th></tr></thead>
        <tbody>
          <tr><td>Proton</td><td class="mono">p⁺</td><td>+1</td><td>≈ 1 amu</td><td>Nucleus</td></tr>
          <tr><td>Neutron</td><td class="mono">n⁰</td><td>0</td><td>≈ 1 amu</td><td>Nucleus</td></tr>
          <tr><td>Electron</td><td class="mono">e⁻</td><td>−1</td><td>≈ 0 (1/1836)</td><td>Outside the nucleus</td></tr>
        </tbody>
      </table>
    </div>
    <div class="grid grid-3" style="margin-top:16px">
      <div class="concept"><h4>Protons define the element</h4><p>The number of protons is the <strong>atomic number, Z</strong>. Change it and you have a different element.</p></div>
      <div class="concept"><h4>Neutrons define the isotope</h4><p>Same element, different neutron count → an isotope. Mass number <span class="mono">A = p + n</span>.</p></div>
      <div class="concept"><h4>Electrons define the charge</h4><p>In a neutral atom, electrons = protons. Gain electrons → negative ion; lose them → positive ion.</p></div>
    </div>
  `)}

  ${usec('04.2', 'Counting: Z, A and charge', 'These three relationships answer nearly every question.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <div class="keyvals">
          <div class="keyval"><span class="k">atomic number</span><span class="v mono">Z = protons</span></div>
          <div class="keyval"><span class="k">mass number</span><span class="v mono">A = protons + neutrons</span></div>
          <div class="keyval"><span class="k">charge</span><span class="v mono">charge = protons − electrons</span></div>
          <div class="keyval"><span class="k">neutrons</span><span class="v mono">n = A − Z</span></div>
          <div class="keyval"><span class="k">electrons</span><span class="v mono">e = Z − charge</span></div>
        </div>
        <p>Write what you know in a row: <span class="mono">p, n, e</span>. Then use the element’s symbol for protons and the mass number for <span class="mono">p + n</span>. Charge only ever changes the electron count.</p>
        ${callout('trap', 'Mass number vs atomic mass', 'Mass number A is a count of protons + neutrons for one atom, always a whole number. Average atomic mass on the periodic table is a weighted average of isotopes and is usually not a whole number.')}
      </div>
      <div class="stack gap-sm">
        ${example({
          label: 'Example: neutral atom',
          q: 'How many protons, neutrons and electrons are in a neutral atom of ²³Na?',
          steps: ['Sodium has Z = 11 → 11 protons.', 'Mass number 23 = 11 + neutrons → 12 neutrons.', 'Neutral means electrons = protons → 11 electrons.'],
          answer: '11 p⁺, 12 n⁰, 11 e⁻',
        })}
        ${example({
          label: 'Example: ion',
          q: 'How many electrons are in ³⁷Cl⁻?',
          steps: ['Chlorine has Z = 17 → 17 protons; 37 − 17 = 20 neutrons.', 'A 1− charge means one extra electron.', '17 + 1 = 18 electrons.'],
          answer: '17 p⁺, 20 n⁰, 18 e⁻',
        })}
      </div>
    </div>
  `)}

  ${usec('04.3', 'Reading and writing isotope symbols', 'The top-left number is the mass number; the bottom-left is the atomic number.', `
    <div class="split-wide">
      <div class="stack gap-sm">
        <div class="card" style="display:flex;align-items:center;gap:24px;flex-wrap:wrap;justify-content:center">
          ${isotopeHTML({ a: 37, z: 17, sym: 'Cl', charge: '⁻' })}
          <div style="font-family:var(--mono);font-size:.72rem;color:var(--muted);line-height:1.9">
            <div><span class="dim">A = </span>37 → mass number (17 p + 20 n)</div>
            <div><span class="dim">Z = </span>17 → atomic number (protons)</div>
            <div><span class="dim">charge</span> = 1− → 18 electrons</div>
          </div>
        </div>
        <p class="muted" style="font-size:.84rem">The atomic number is often left off because the symbol already tells you the element. You should still be able to supply it when asked.</p>
        ${dataTable(['Symbol', 'p⁺', 'n⁰', 'e⁻', 'What it is'], [
          ['<span class="mono">²³Na</span>', '11', '12', '11', 'Neutral sodium atom'],
          ['<span class="mono">²³Na⁺</span>', '11', '12', '10', 'Sodium ion (lost 1 e⁻)'],
          ['<span class="mono">³⁷Cl⁻</span>', '17', '20', '18', 'Chloride ion (gained 1 e⁻)'],
          ['<span class="mono">⁵⁶Fe³⁺</span>', '26', '30', '23', 'Iron(III) ion (lost 3 e⁻)'],
          ['<span class="mono">¹⁶O²⁻</span>', '8', '8', '10', 'Oxide ion (gained 2 e⁻)'],
        ], 'compact')}
      </div>
      <div class="prose stack gap-sm">
        <p><strong>Isotopes</strong> are atoms of the same element with different numbers of neutrons. They have the same protons and electrons, so they behave almost identically in chemical reactions; only the mass differs.</p>
        <p>To write a symbol from counts: find the element from the proton number, add protons + neutrons for the mass number, and put the charge at the top right. To read one, reverse the process.</p>
        ${callout('', 'The easy mistake', 'A negative charge means the atom <em>gained</em> electrons, so the electron count is <strong>higher</strong> than the proton count. Do not subtract for anions.')}
      </div>
    </div>
  `)}

  ${usec('04.4', 'Build a live atom', 'Move the three counters and watch the symbol update. Try 11 p, 12 n and 10 e first.', `
    <div class="tool" data-accent="sky">
      <div class="tool-head">
        <div><h3>Isotope decoder</h3><p>Protons choose the element, neutrons set the isotope, electrons set the charge.</p></div>
        <span class="badge accent" id="atom-live-badge">Na⁺</span>
      </div>
      <div class="tool-body">
        <div class="atom-stage">
          <div id="atom-live-visual"></div>
          <div class="stack gap-sm">
            <div class="atom-readout" id="atom-live-readout"></div>
            <div style="text-align:center" id="atom-live-notation"></div>
            <p class="convert-readout" id="atom-live-note" style="text-align:center"></p>
          </div>
        </div>
        <div class="atom-controls">
          <div class="atom-control">
            <div class="ac-label"><b>protons</b>p⁺</div>
            <input id="atom-p" type="range" min="1" max="20" value="11" aria-label="Protons">
            <span class="ac-val" id="atom-p-val">11</span>
          </div>
          <div class="atom-control">
            <div class="ac-label"><b>neutrons</b>n⁰</div>
            <input id="atom-n" type="range" min="0" max="30" value="12" aria-label="Neutrons">
            <span class="ac-val" id="atom-n-val">12</span>
          </div>
          <div class="atom-control">
            <div class="ac-label"><b>electrons</b>e⁻</div>
            <input id="atom-e" type="range" min="0" max="22" value="10" aria-label="Electrons">
            <span class="ac-val" id="atom-e-val">10</span>
          </div>
        </div>
      </div>
    </div>
  `)}
`;

export function init(root) {
  const pInput = root.querySelector('#atom-p');
  const nInput = root.querySelector('#atom-n');
  const eInput = root.querySelector('#atom-e');
  const visual = root.querySelector('#atom-live-visual');
  const readout = root.querySelector('#atom-live-readout');
  const notation = root.querySelector('#atom-live-notation');
  const badge = root.querySelector('#atom-live-badge');
  const note = root.querySelector('#atom-live-note');
  if (!pInput || !visual) return;

  const update = () => {
    const p = Number(pInput.value);
    const n = Number(nInput.value);
    const e = Number(eInput.value);
    const el = BY_Z[p];
    const charge = p - e;
    const a = p + n;
    const suffix = isotopeSuffix(charge);
    const sym = el ? el.sym : '?';

    root.querySelector('#atom-p-val').textContent = String(p);
    root.querySelector('#atom-n-val').textContent = String(n);
    root.querySelector('#atom-e-val').textContent = String(e);

    visual.innerHTML = atomSVG({ protons: p, neutrons: n, electrons: e });
    readout.innerHTML = `
      <div class="ro"><span class="k">element</span><span class="v big">${el ? el.name : 'No element'}</span></div>
      <div class="ro"><span class="k">mass number A</span><span class="v big">${a}</span></div>
      <div class="ro"><span class="k">charge</span><span class="v">${charge === 0 ? 'neutral' : charge > 0 ? `+${charge}` : charge}</span></div>
      <div class="ro"><span class="k">protons, neutrons, electrons</span><span class="v">${p}, ${n}, ${e}</span></div>`;

    notation.innerHTML = `${isotopeHTML({ a, z: p, sym, charge: suffix })}`;
    badge.textContent = `${sym}${suffix || (charge === 0 ? '' : '')}`;

    let message = charge === 0 ? 'Neutral atom: protons = electrons.' : charge > 0 ? `Cation: lost ${charge} electron${charge === 1 ? '' : 's'}.` : `Anion: gained ${Math.abs(charge)} electron${Math.abs(charge) === 1 ? '' : 's'}.`;
    if (!el) message = 'Choose at least one proton.';
    note.textContent = `${message} Mass number = ${p} + ${n} = ${a}.`;
  };

  [pInput, nInput, eInput].forEach((input) => input.addEventListener('input', update));
  update();
}
