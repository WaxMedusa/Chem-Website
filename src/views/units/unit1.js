import { usec, formulaBlock, example, callout, dataTable } from '../partials.js';
import { fmt } from '../../lib/dom.js';

export const body = `
  ${usec('01.1', 'Temperature: Celsius and kelvin', 'Kelvin starts at absolute zero, so it never goes negative. It is the temperature scale chemistry uses.', `
    <div class="split">
      <div class="stack gap-sm prose">
        <p>Temperature measures the average kinetic energy of the particles in a sample. Two scales do the job in this course:</p>
        <div class="keyvals">
          <div class="keyval"><span class="k">Celsius</span><span class="v">Water freezes at 0 °C and boils at 100 °C. Degrees Celsius are the same size as kelvin.</span></div>
          <div class="keyval"><span class="k">Kelvin</span><span class="v">Starts at absolute zero, the coldest possible temperature. The unit is kelvin (K), with no degree sign.</span></div>
          <div class="keyval"><span class="k">Absolute zero</span><span class="v mono">0 K = −273.15 °C</span></div>
        </div>
        ${formulaBlock('K = °C + 273.15', 'Celsius → kelvin')}
        ${formulaBlock('°C = K − 273.15', 'kelvin → Celsius')}
        <p>Some classes round the conversion to 273. Both answers are accepted in the games here. Use 273.15 if your teacher does; it is the precise value.</p>
        ${callout('trap', 'Trap', 'Kelvin cannot be negative. If you get a negative K, you subtracted when you should have added.')}
      </div>
      <div class="tool" data-accent="amber">
        <div class="tool-head">
          <div><h3>Temperature converter</h3><p>Type in either box or drag the slider. The two scales move together.</p></div>
          <span class="badge accent">K = °C + 273.15</span>
        </div>
        <div class="tool-body">
          <div class="convert-row">
            <div class="field convert-field">
              <label for="temp-c">Celsius</label>
              <input id="temp-c" type="number" value="25" step="0.1" inputmode="decimal">
            </div>
            <div class="convert-eq" aria-hidden="true">⇄</div>
            <div class="field convert-field">
              <label for="temp-k">Kelvin</label>
              <input id="temp-k" type="number" value="298.15" step="0.01" inputmode="decimal">
            </div>
          </div>
          <input id="temp-range" type="range" min="-273.15" max="500" step="0.1" value="25" aria-label="Celsius temperature">
          <div class="convert-readout" id="temp-readout"></div>
          <div class="callout" style="margin-top:2px">
            <span class="ico">Fixed points</span>
            <div>Water freezes at <strong>273.15 K</strong> and boils at <strong>373.15 K</strong> at standard pressure.</div>
          </div>
        </div>
      </div>
    </div>
    <div class="grid grid-2" style="margin-top:16px">
      ${example({
        label: 'Example: Celsius to kelvin',
        q: 'Convert 25.0 °C to kelvin.',
        steps: ['K = °C + 273.15', 'K = 25.0 + 273.15', 'K = 298.15'],
        answer: '298.15 K',
      })}
      ${example({
        label: 'Example: kelvin to Celsius',
        q: 'Convert 400 K to degrees Celsius.',
        steps: ['°C = K − 273.15', '°C = 400 − 273.15', '°C = 126.85'],
        answer: '126.85 °C',
      })}
    </div>
  `)}

  ${usec('01.2', 'The law of conservation of mass', 'In a closed system, matter is rearranged, never created or destroyed.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p><strong>The law of conservation of mass</strong> says the total mass of the reactants equals the total mass of the products. Atoms are not created or destroyed in a chemical reaction; they are rearranged into new combinations.</p>
        <p>“Closed system” matters. If a gas escapes, the mass you can weigh afterwards is smaller, but no mass was actually lost. The escaped gas carries it away.</p>
        ${formulaBlock('mass of reactants = mass of products', 'closed system')}
        ${callout('trap', 'Trap', 'Burning steel wool in an open container can appear to gain mass because oxygen from the air is added. A cotton ball burning in air can appear to lose mass because gases escape. Neither violates conservation of mass. Track every substance, including the gases.')}
      </div>
      <div class="stack gap-sm">
        ${example({
          label: 'Example: decomposition',
          q: '10.0 g of calcium carbonate is heated in a closed container. It produces 5.6 g of calcium oxide and carbon dioxide. What mass of CO₂ forms?',
          steps: ['Mass in = mass out: 10.0 g = 5.6 g + mass of CO₂', 'mass of CO₂ = 10.0 − 5.6', 'mass of CO₂ = 4.4'],
          answer: '4.4 g CO₂',
        })}
        <div class="card tight">
          <div class="card-kicker">The atomic reason</div>
          <p class="muted" style="margin-top:8px;font-size:.84rem">Atoms keep their identities during a reaction. A balanced equation is conservation of mass written with symbols: the same number of each kind of atom on both sides.</p>
        </div>
      </div>
    </div>
  `)}

  ${usec('01.3', 'Density: d = m / V', 'Density links mass and volume. Given any two of the three quantities, you can solve for the third.', `
    <div class="split">
      <div class="stack gap-sm">
        <div class="prose">
          <p><strong>Density</strong> is mass per unit volume. It is a physical property, so it can help identify a substance. A metal with d = 19.3 g/cm³ is likely gold.</p>
        </div>
        ${formulaBlock('d = m / V', 'density')}
        <div class="grid grid-2" style="gap:8px">
          <div class="concept"><h4>Solve for mass</h4><span class="ex">m = d × V</span></div>
          <div class="concept"><h4>Solve for volume</h4><span class="ex">V = m ÷ d</span></div>
        </div>
        ${dataTable(['Substance', 'Density (g/cm³)'], [
          ['Water', '<span class="mono">1.00</span>'],
          ['Ethanol', '<span class="mono">0.789</span>'],
          ['Aluminum', '<span class="mono">2.70</span>'],
          ['Iron', '<span class="mono">7.87</span>'],
          ['Lead', '<span class="mono">11.3</span>'],
          ['Gold', '<span class="mono">19.3</span>'],
        ], 'compact')}
        ${callout('', 'Float or sink', 'An object floats in water if its density is less than <strong>1.00 g/mL</strong>. Ice (0.917 g/mL) floats; aluminum sinks.')}
      </div>
      <div class="tool" data-accent="amber">
        <div class="tool-head">
          <div><h3>Density triangle solver</h3><p>Choose the variable to solve for, then fill in the other two.</p></div>
        </div>
        <div class="tool-body">
          <div class="field">
            <label for="dens-target">Solve for</label>
            <select id="dens-target">
              <option value="d">Density (d)</option>
              <option value="m">Mass (m)</option>
              <option value="v">Volume (V)</option>
            </select>
          </div>
          <div class="grid grid-2" style="gap:10px">
            <div class="field"><label for="dens-m">Mass (g)</label><input id="dens-m" type="number" inputmode="decimal"></div>
            <div class="field"><label for="dens-v">Volume (cm³)</label><input id="dens-v" type="number" inputmode="decimal"></div>
          </div>
          <div class="field"><label for="dens-d">Density (g/cm³)</label><input id="dens-d" type="number" inputmode="decimal"></div>
          <div class="density-figure">
            <div>
              <div class="cylinder"><div class="fill" id="dens-fill"></div><div class="ticks"></div></div>
              <div class="cylinder-label">volume</div>
            </div>
            <div class="convert-readout" id="dens-readout" style="max-width:220px"></div>
          </div>
        </div>
      </div>
    </div>
    <div class="grid grid-2" style="margin-top:16px">
      ${example({
        label: 'Example: density',
        q: 'A metal block has a mass of 54.0 g and a volume of 20.0 cm³. What is its density?',
        steps: ['d = m / V', 'd = 54.0 g ÷ 20.0 cm³', 'd = 2.70 g/cm³'],
        answer: '2.70 g/cm³, aluminum',
      })}
      ${example({
        label: 'Example: mass',
        q: 'What is the mass of 5.00 cm³ of gold? (d = 19.3 g/cm³)',
        steps: ['m = d × V', 'm = 19.3 g/cm³ × 5.00 cm³', 'm = 96.5 g'],
        answer: '96.5 g',
      })}
    </div>
  `)}
`;

export function init(root) {
  initTemperature(root);
  initDensity(root);
}

function initTemperature(root) {
  const cInput = root.querySelector('#temp-c');
  const kInput = root.querySelector('#temp-k');
  const range = root.querySelector('#temp-range');
  const readout = root.querySelector('#temp-readout');
  if (!cInput || !kInput || !range || !readout) return;

  const write = (celsius) => {
    const c = Math.round(celsius * 100) / 100;
    const k = Math.round((celsius + 273.15) * 100) / 100;
    cInput.value = String(c);
    kInput.value = String(k);
    range.value = String(Math.max(-273.15, Math.min(500, c)));
    const impossible = celsius < -273.15;
    readout.innerHTML = impossible
      ? `<b>${fmt(celsius, 2)} °C</b> is below absolute zero, not physically possible.`
      : `<b>${fmt(c, 2)} °C</b> = <b>${fmt(k, 2)} K</b><br>${c >= 100 ? 'Above the boiling point of water.' : c <= 0 ? 'At or below the freezing point of water.' : 'Between water’s freezing and boiling points.'}`;
  };

  const fromC = () => {
    const v = Number(cInput.value);
    if (Number.isFinite(v)) write(v);
  };
  const fromK = () => {
    const v = Number(kInput.value);
    if (Number.isFinite(v)) write(v - 273.15);
  };
  const fromRange = () => write(Number(range.value));

  cInput.addEventListener('input', fromC);
  kInput.addEventListener('input', fromK);
  range.addEventListener('input', fromRange);
  write(25);
}

function initDensity(root) {
  const target = root.querySelector('#dens-target');
  const mInput = root.querySelector('#dens-m');
  const vInput = root.querySelector('#dens-v');
  const dInput = root.querySelector('#dens-d');
  const readout = root.querySelector('#dens-readout');
  const fill = root.querySelector('#dens-fill');
  if (!target || !mInput || !vInput || !dInput || !readout) return;

  const update = () => {
    const mode = target.value;
    mInput.disabled = mode === 'm';
    vInput.disabled = mode === 'v';
    dInput.disabled = mode === 'd';

    const m = Number(mInput.value);
    const v = Number(vInput.value);
    const d = Number(dInput.value);
    let result = '';

    if (mode === 'd' && m > 0 && v > 0) {
      const value = m / v;
      dInput.value = String(Math.round(value * 1000) / 1000);
      result = `d = m / V = ${fmt(m, 2)} ÷ ${fmt(v, 2)} = <b>${fmt(value, 3)} g/cm³</b>`;
      setFill(fill, v, value);
    } else if (mode === 'm' && d > 0 && v > 0) {
      const value = d * v;
      mInput.value = String(Math.round(value * 1000) / 1000);
      result = `m = d × V = ${fmt(d, 3)} × ${fmt(v, 2)} = <b>${fmt(value, 3)} g</b>`;
      setFill(fill, v, d);
    } else if (mode === 'v' && d > 0 && m > 0) {
      const value = m / d;
      vInput.value = String(Math.round(value * 1000) / 1000);
      result = `V = m / d = ${fmt(m, 2)} ÷ ${fmt(d, 3)} = <b>${fmt(value, 3)} cm³</b>`;
      setFill(fill, value, d);
    } else {
      result = '<span style="color:var(--dim)">Fill in the other two boxes.</span>';
      setFill(fill, 0, 1);
    }
    readout.innerHTML = result;
  };

  const setFill = (node, volume, density) => {
    if (!node) return;
    const height = Math.max(0, Math.min(100, (Number(volume) || 0) * 2.2));
    node.style.height = `${height}%`;
    node.style.background = density >= 10
      ? 'linear-gradient(180deg, rgba(251,191,36,.55), rgba(251,146,60,.85))'
      : density >= 3
        ? 'linear-gradient(180deg, rgba(167,139,250,.5), rgba(124,58,237,.8))'
        : 'linear-gradient(180deg, rgba(96,165,250,.5), rgba(37,99,235,.8))';
  };

  target.addEventListener('change', update);
  [mInput, vInput, dInput].forEach((input) => input.addEventListener('input', update));
  update();
}
