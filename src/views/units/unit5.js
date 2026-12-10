import { usec, formulaBlock, example, callout, dataTable, flameTableHTML } from '../partials.js';
import { spectrumHTML, initSpectrum, visibleColorChips } from '../../components/spectrum.js';
import { wavelengthToCss, visibleName } from '../../lib/color.js';
import { sci, clamp } from '../../lib/dom.js';
import { CONSTANTS, EM_BANDS, VISIBLE } from '../../data/spectrum.js';

const H = CONSTANTS.h;
const C = CONSTANTS.c;
const NA = CONSTANTS.N_A;

function waveMarkup(nm) {
  const width = 660;
  const height = 190;
  const mid = 94;
  const amp = 40;
  const lambdaPx = Math.max(60, nm * 0.62);
  const color = wavelengthToCss(clamp(nm, 380, 780));
  const points = [];
  for (let x = 0; x <= width; x += 2) {
    const y = mid - amp * Math.sin((x / lambdaPx) * Math.PI * 2);
    points.push(`${x},${y.toFixed(1)}`);
  }
  const markerEnd = Math.min(lambdaPx, width - 20);
  return `
    <svg viewBox="0 0 ${width} ${height}" class="wave-diagram" role="img" aria-label="Wave with wavelength ${nm} nanometres">
      <line x1="0" y1="${mid}" x2="${width}" y2="${mid}" stroke="rgba(24,37,30,.18)" stroke-dasharray="3 6" />
      <polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="2.4" stroke-linecap="round" />
      <line x1="10" y1="${mid - amp}" x2="10" y2="${mid + amp}" stroke="rgba(24,37,30,.4)" stroke-width="1" />
      <text x="16" y="${mid - amp + 2}" class="shell-label">amplitude</text>
      <line x1="12" y1="${height - 24}" x2="${markerEnd}" y2="${height - 24}" stroke="#b83e29" stroke-width="1" />
      <line x1="12" y1="${height - 29}" x2="12" y2="${height - 19}" stroke="#b83e29" stroke-width="1" />
      <line x1="${markerEnd}" y1="${height - 29}" x2="${markerEnd}" y2="${height - 19}" stroke="#b83e29" stroke-width="1" />
      <text x="${12 + markerEnd / 2 - 14}" y="${height - 32}" fill="#b83e29" font-family="IBM Plex Mono, monospace" font-size="12">λ</text>
      <text x="${width - 130}" y="22" class="shell-label">one wavelength</text>
      <text x="${width - 236}" y="34" class="shell-label">crest → crest</text>
    </svg>`;
}

export const body = `
  ${usec('05.1', 'Wavelength and frequency', 'Two ways to describe one wave. When one rises, the other falls.', `
    <div class="split-wide">
      <div class="stack gap-sm">
        ${waveMarkup(560)}
        <div class="table-wrap">
          <table class="data compact">
            <thead><tr><th>Quantity</th><th>Symbol</th><th>Unit</th><th>Definition</th></tr></thead>
            <tbody>
              <tr><td>Wavelength</td><td class="mono">λ (lambda)</td><td class="mono">m (often nm)</td><td>The distance from one crest to the next, one complete wave.</td></tr>
              <tr><td>Frequency</td><td class="mono">ν (nu)</td><td class="mono">Hz (s⁻¹)</td><td>The number of wave cycles that pass a point each second.</td></tr>
              <tr><td>Speed of light</td><td class="mono">c</td><td class="mono">m/s</td><td>All light travels at <span class="mono">3.00 × 10⁸ m/s</span> in a vacuum.</td></tr>
            </tbody>
          </table>
        </div>
        <p class="prose" style="font-size:.9rem;color:var(--muted)">Because every light wave travels at the same speed, wavelength and frequency are locked together: make the wavelength longer and fewer waves pass each second. That is why <span class="mono">ν = c/λ</span> has the fraction upside down.</p>
      </div>
      <div class="stack gap-sm">
        ${formulaBlock('c = λν', 'speed of light')}
        ${formulaBlock('ν = c / λ; λ = c / ν', 'rearranged')}
        <div class="tool" data-accent="violet">
          <div class="tool-head"><div><h3>Wave lab</h3><p>Stretch the wavelength. Watch the frequency fall.</p></div></div>
          <div class="tool-body">
            <div id="wave-canvas">${waveMarkup(560)}</div>
            <input id="wave-lambda" type="range" min="400" max="700" value="560" step="1" aria-label="Wavelength in nanometres">
            <div class="readout-strip">
              <div class="ro"><span class="k">wavelength</span><span class="v" id="wave-l">560 nm</span></div>
              <div class="ro"><span class="k">frequency</span><span class="v" id="wave-f">5.36 × 10¹⁴ Hz</span></div>
              <div class="ro"><span class="k">color</span><span class="v" id="wave-c">green</span></div>
            </div>
          </div>
        </div>
      </div>
    </div>
    ${example({
      label: 'Example: wavelength to frequency',
      q: 'What is the frequency of light with a wavelength of 650 nm?',
      steps: ['Convert: 650 nm = 650 × 10⁻⁹ m = 6.50 × 10⁻⁷ m', 'ν = c / λ = (3.00 × 10⁸ m/s) ÷ (6.50 × 10⁻⁷ m)', 'ν = 4.62 × 10¹⁴ Hz'],
      answer: '4.62 × 10¹⁴ Hz',
    })}
    ${callout('', 'Notice the pattern', '650 nm is red light. Red has the longest visible wavelength and the <strong>lowest</strong> frequency. Violet, at about 400 nm, has the shortest wavelength and the highest frequency.')}
  `)}

  ${usec('05.2', 'The electromagnetic spectrum', 'All these regions are light. They differ in wavelength, from long radio waves to short gamma rays.', `
    <div class="split-wide">
      <div class="prose stack gap-sm">
        <p>The electromagnetic spectrum runs from radio waves (metres long) to gamma rays (smaller than an atom). Visible light is a tiny sliver in the middle, from about 400 nm to 700 nm.</p>
        <p>All ${EM_BANDS.length} regions travel at the same speed <span class="mono">c</span>. As wavelength decreases, frequency and photon energy increase. That single ordering explains why UV burns skin while radio passes through it.</p>
        <p class="muted" style="font-size:.82rem">Click any band in the explorer for its range and uses. The exam usually asks you to order the regions or compare two of them, not to memorize exact boundaries.</p>
      </div>
      <div class="tool" data-accent="violet" style="padding:18px">
        ${spectrumHTML()}
      </div>
    </div>
  `)}

  ${usec('05.3', 'The visible spectrum', `${VISIBLE.length} named regions in one continuous gradient, 400 to 700 nanometres.`, `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>White light contains all the visible wavelengths. A prism or a diffraction grating spreads them out into the spectrum: <strong>red, orange, yellow, green, blue, violet</strong>, ordered from longest wavelength to shortest.</p>
        <p>Red light has a wavelength near 700 nm and a frequency near 4.3 × 10¹⁴ Hz. Violet is near 400 nm and 7.5 × 10¹⁴ Hz. The colors in between are not separate substances; they are a continuous range your eye interprets as different hues.</p>
        <p class="muted" style="font-size:.82rem">Visible boundaries are approximate; this review uses 400–700 nm.</p>
        ${visibleColorChips()}
        ${callout('', 'Why objects have color', 'A red apple absorbs most wavelengths and reflects red light to your eye. The color you see is the light that was <em>not</em> absorbed.')}
      </div>
      <div class="stack gap-sm">
        <div class="card tight">
          <div class="card-kicker">Visible range</div>
          <div class="visible-bar" style="margin-top:12px"></div>
          <div class="spectrum-scale"><span>700 nm, red</span><span>550 nm, green</span><span>400 nm, violet</span></div>
        </div>
        ${dataTable(['Color', 'Wavelength', 'Frequency'], [
          ['Red', '<span class="mono">620–700 nm</span>', 'lowest'],
          ['Orange', '<span class="mono">590–620 nm</span>', ''],
          ['Yellow', '<span class="mono">570–590 nm</span>', ''],
          ['Green', '<span class="mono">495–570 nm</span>', ''],
          ['Blue', '<span class="mono">450–495 nm</span>', ''],
          ['Violet', '<span class="mono">400–450 nm</span>', 'highest'],
        ], 'compact')}
      </div>
    </div>
  `)}

  ${usec('05.4', 'Photon energy: E = hν', 'One photon at a time. Energy grows with frequency, not with brightness.', `
    <div class="split">
      <div class="stack gap-sm">
        ${formulaBlock('E = hν = hc / λ', 'Planck\'s relation')}
        <div class="keyvals">
          <div class="keyval"><span class="k">E</span><span class="v">energy of one photon, in joules (J)</span></div>
          <div class="keyval"><span class="k">h</span><span class="v mono">6.626 × 10⁻³⁴ J·s (Planck's constant)</span></div>
          <div class="keyval"><span class="k">ν</span><span class="v">frequency, in hertz (s⁻¹)</span></div>
          <div class="keyval"><span class="k">λ</span><span class="v">wavelength, in metres</span></div>
        </div>
        <p class="prose" style="font-size:.9rem;color:var(--muted)">A brighter beam has more photons, not more energetic ones. The energy of each photon depends only on its frequency. That is why UV can damage DNA while a much brighter red lamp cannot.</p>
        ${callout('trap', 'Units', 'λ must be in metres inside E = hc/λ. Convert 650 nm to 6.50 × 10⁻⁷ m before calculating.')}
      </div>
      <div class="tool" data-accent="violet">
        <div class="tool-head"><div><h3>Photon lab</h3><p>Slide across the spectrum. Inside the visible range, the glow shows the color your eye would see.</p></div></div>
        <div class="tool-body">
          <div class="photon-lab">
            <div class="photon" id="photon-orb" style="--photon:#34d399"><span class="ring"></span><span class="ring"></span><span class="core"></span></div>
            <div class="pl-controls">
              <input id="photon-nm" type="range" min="10" max="1000" value="550" step="1" aria-label="Wavelength in nanometres">
              <div class="pl-values">
                <div class="pl-value"><span class="k">wavelength</span><span class="v" id="photon-lambda">550 nm</span></div>
                <div class="pl-value"><span class="k">frequency</span><span class="v" id="photon-nu">5.45 × 10¹⁴ Hz</span></div>
                <div class="pl-value"><span class="k">photon energy</span><span class="v" id="photon-e">3.61 × 10⁻¹⁹ J</span></div>
                <div class="pl-value"><span class="k">per mole</span><span class="v" id="photon-mol">218 kJ/mol</span></div>
              </div>
            </div>
          </div>
          <p class="convert-readout" id="photon-region" style="text-align:center"></p>
        </div>
      </div>
    </div>
    <div class="grid grid-2" style="margin-top:16px">
      ${example({
        label: 'Example: from wavelength',
        q: 'Calculate the energy of one photon of 650 nm red light.',
        steps: ['650 nm = 6.50 × 10⁻⁷ m', 'E = hc/λ = (6.626 × 10⁻³⁴)(3.00 × 10⁸) ÷ (6.50 × 10⁻⁷)', 'E = 3.06 × 10⁻¹⁹ J'],
        answer: '3.06 × 10⁻¹⁹ J per photon',
      })}
      ${example({
        label: 'Example: from frequency',
        q: 'What is the energy of a photon with ν = 6.00 × 10¹⁴ Hz?',
        steps: ['E = hν', 'E = (6.626 × 10⁻³⁴ J·s)(6.00 × 10¹⁴ s⁻¹)', 'E = 3.98 × 10⁻¹⁹ J'],
        answer: '3.98 × 10⁻¹⁹ J',
      })}
    </div>
  `)}

  ${usec('05.5', 'Matter waves: λ = h / mv', 'de Broglie said particles have a wavelength too. For everyday objects it is far smaller than an atom.', `
    <div class="split">
      <div class="stack gap-sm">
        ${formulaBlock('λ = h / (m v)', 'de Broglie wavelength')}
        <div class="keyvals">
          <div class="keyval"><span class="k">λ</span><span class="v">wavelength, in metres</span></div>
          <div class="keyval"><span class="k">h</span><span class="v mono">6.626 × 10⁻³⁴ J·s</span></div>
          <div class="keyval"><span class="k">m</span><span class="v">mass, in kilograms</span></div>
          <div class="keyval"><span class="k">v</span><span class="v">speed, in metres per second</span></div>
        </div>
        <p class="prose" style="font-size:.9rem;color:var(--muted)">A moving object has momentum <span class="mono">p = mv</span>, and de Broglie proposed <span class="mono">λ = h/p</span>. The equation works for electrons and baseballs alike; the difference is that the electron's wavelength is measurable while the baseball's is around 10⁻³⁴ m.</p>
        ${callout('', 'Why you do not diffract', 'A 70 kg person walking at 1.5 m/s has a wavelength around 6 × 10⁻³⁶ m, far smaller than a proton. Wave behavior is undetectable at everyday masses.')}
      </div>
      <div class="tool" data-accent="violet">
        <div class="tool-head"><div><h3>de Broglie calculator</h3><p>Pick an object or type your own mass and speed.</p></div></div>
        <div class="tool-body">
          <div class="chips" id="db-presets">
            <button class="chip active" type="button" data-m="9.109e-31" data-v="2.0e6">Electron</button>
            <button class="chip" type="button" data-m="1.673e-27" data-v="1.0e6">Proton</button>
            <button class="chip" type="button" data-m="0.145" data-v="40">Baseball</button>
            <button class="chip" type="button" data-m="70" data-v="1.5">Person</button>
            <button class="chip" type="button" data-m="1500" data-v="30">Car</button>
          </div>
          <div class="grid grid-2" style="gap:10px">
            <div class="field"><label for="db-m">mass (kg)</label><input id="db-m" type="text" value="9.109e-31" inputmode="decimal"></div>
            <div class="field"><label for="db-v">speed (m/s)</label><input id="db-v" type="text" value="2.0e6" inputmode="decimal"></div>
          </div>
          <div class="readout-strip">
            <div class="ro"><span class="k">wavelength</span><span class="v" id="db-out">3.64 × 10⁻¹⁰ m</span></div>
            <div class="ro"><span class="k">in nanometres</span><span class="v" id="db-nm">0.364 nm</span></div>
            <div class="ro"><span class="k">scale</span><span class="v" id="db-scale">atomic</span></div>
          </div>
        </div>
      </div>
    </div>
    ${example({
      label: 'Example: electron',
      q: 'What is the de Broglie wavelength of an electron (m = 9.109 × 10⁻³¹ kg) moving at 2.00 × 10⁶ m/s?',
      steps: ['λ = h / (mv)', 'λ = 6.626 × 10⁻³⁴ ÷ (9.109 × 10⁻³¹ × 2.00 × 10⁶)', 'λ = 6.626 × 10⁻³⁴ ÷ (1.822 × 10⁻²⁴)', 'λ = 3.64 × 10⁻¹⁰ m'],
      answer: '3.64 × 10⁻¹⁰ m (about 0.36 nm)',
    })}
  `)}

  ${usec('05.6', 'Why fireworks are colored', 'Heat excites electrons. As they relax, each element emits its own set of photon energies.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>A firework shell contains metal salts packed around an oxidizer. The heat of the reaction excites electrons in the metal atoms to higher energy levels. Those electrons cannot stay excited, so they fall back down and release the energy difference as a photon.</p>
        <div class="formula" style="font-size:.84rem">heat → e⁻ excited → e⁻ relaxes → photon of ΔE = hν</div>
        <p>Every element has a different set of energy levels, so the emitted photon energies, and therefore the colors, are different. Strontium gives red, barium gives green, copper gives blue-green, sodium gives yellow, potassium gives lilac, calcium gives orange-red.</p>
        ${callout('', 'The flame test', 'The same physics lets you identify a metal salt in the lab: heat it in a flame and look at the color. Sodium\'s intense yellow often masks weaker colors, which is why a cobalt glass is sometimes used.')}
        ${flameTableHTML()}
      </div>
      <div class="stack gap-sm">
        <div class="tool" data-accent="violet" style="padding:18px">
          <div class="tool-head"><div><h3>Color is a photon energy</h3><p>Higher energy gap → higher frequency → bluer light.</p></div></div>
          <div class="tool-body">
            <div class="visible-bar"></div>
            <div class="spectrum-scale"><span>red, lower energy</span><span>violet, higher energy</span></div>
            <div class="stack gap-xs" style="margin-top:12px">
              <div class="keyval"><span class="k">red</span><span class="v">≈ 700 nm, ≈ 2.8 × 10⁻¹⁹ J</span></div>
              <div class="keyval"><span class="k">green</span><span class="v">≈ 530 nm, ≈ 3.7 × 10⁻¹⁹ J</span></div>
              <div class="keyval"><span class="k">blue</span><span class="v">≈ 470 nm, ≈ 4.2 × 10⁻¹⁹ J</span></div>
              <div class="keyval"><span class="k">violet</span><span class="v">≈ 410 nm, ≈ 4.8 × 10⁻¹⁹ J</span></div>
            </div>
          </div>
        </div>
        ${example({
          label: 'Example: compare photons',
          q: 'Which carries more energy: a 450 nm blue photon or a 650 nm red photon?',
          steps: ['Shorter wavelength → higher frequency', 'E = hc/λ, so a smaller λ makes a larger E', '450 nm is shorter than 650 nm'],
          answer: 'The 450 nm blue photon',
        })}
      </div>
    </div>
  `)}
`;

export function init(root) {
  initWaveLab(root);
  initPhotonLab(root);
  initBroglie(root);
  initSpectrum(root);
}

function initWaveLab(root) {
  const slider = root.querySelector('#wave-lambda');
  const canvas = root.querySelector('#wave-canvas');
  const l = root.querySelector('#wave-l');
  const f = root.querySelector('#wave-f');
  const c = root.querySelector('#wave-c');
  if (!slider || !canvas) return;

  const update = () => {
    const nm = Number(slider.value);
    canvas.innerHTML = waveMarkup(nm);
    const nu = C / (nm * 1e-9);
    l.textContent = `${nm} nm`;
    f.textContent = `${sci(nu, 3)} Hz`;
    c.textContent = visibleName(nm);
  };
  slider.addEventListener('input', update);
  update();
}

function initPhotonLab(root) {
  const slider = root.querySelector('#photon-nm');
  const orb = root.querySelector('#photon-orb');
  if (!slider || !orb) return;
  const lambdaOut = root.querySelector('#photon-lambda');
  const nuOut = root.querySelector('#photon-nu');
  const eOut = root.querySelector('#photon-e');
  const molOut = root.querySelector('#photon-mol');
  const regionOut = root.querySelector('#photon-region');

  const update = () => {
    const nm = Number(slider.value);
    const meters = nm * 1e-9;
    const nu = C / meters;
    const e = H * nu;
    const perMole = (e * NA) / 1000;
    const visible = nm >= 400 && nm <= 700;
    orb.style.setProperty('--photon', visible ? wavelengthToCss(nm) : '#64748b');
    orb.classList.toggle('off-visible', !visible);
    lambdaOut.textContent = `${nm} nm`;
    nuOut.textContent = `${sci(nu, 3)} Hz`;
    eOut.textContent = `${sci(e, 3)} J`;
    molOut.textContent = `${Math.round(perMole).toLocaleString()} kJ/mol`;
    let region = '';
    if (nm < 0.01) region = 'Gamma rays';
    else if (nm <= 10) region = 'X-ray';
    else if (nm < 400) region = 'Ultraviolet';
    else if (nm <= 700) region = `${visibleName(nm)} in visible light`;
    else if (nm <= 1e6) region = 'Infrared';
    regionOut.innerHTML = `${region}, ${sci(nu, 3)} Hz. ${visible ? 'The glow shows the color your eye would see.' : 'The orb is dimmed because this wavelength is outside the visible range.'}`;
  };
  slider.addEventListener('input', update);
  update();
}

function initBroglie(root) {
  const mass = root.querySelector('#db-m');
  const speed = root.querySelector('#db-v');
  const out = root.querySelector('#db-out');
  const nmOut = root.querySelector('#db-nm');
  const scale = root.querySelector('#db-scale');
  const presets = root.querySelector('#db-presets');
  if (!mass || !speed || !out) return;

  const update = () => {
    const m = Number(mass.value);
    const v = Number(speed.value);
    if (!(m > 0) || !(v > 0)) {
      out.textContent = 'n/a';
      nmOut.textContent = 'n/a';
      scale.textContent = 'n/a';
      return;
    }
    const lambda = H / (m * v);
    out.textContent = `${sci(lambda, 3)} m`;
    nmOut.textContent = `${sci(lambda * 1e9, 3)} nm`;
    scale.textContent = lambda > 1e-9 ? 'atomic or larger' : lambda > 1e-12 ? 'sub-atomic' : 'far below a proton';
  };

  mass.addEventListener('input', update);
  speed.addEventListener('input', update);
  presets?.querySelectorAll('button').forEach((btn) => {
    btn.addEventListener('click', () => {
      presets.querySelectorAll('button').forEach((b) => b.classList.toggle('active', b === btn));
      mass.value = btn.dataset.m;
      speed.value = btn.dataset.v;
      update();
    });
  });
  update();
}
