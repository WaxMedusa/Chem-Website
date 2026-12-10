import { EM_BANDS, FLAME_TESTS, CONSTANTS } from '../data/spectrum.js';
import { POLYATOMIC, PREFIXES } from '../data/compounds.js';
import { formulaHTML, chargeText } from '../lib/dom.js';
import { dataTable, polyatomicTableHTML, initPolyatomicSearch } from './partials.js';
import { spectrumHTML, initSpectrum } from '../components/spectrum.js';
import { periodicTableHTML, initPeriodic } from '../components/periodic.js';
import { onTeardown } from '../lib/lifecycle.js';

const FORMULAS = [
  { k: 'Temperature', f: 'K = °C + 273.15', n: 'or °C = K − 273.15. No degree sign on kelvin.' },
  { k: 'Conservation of mass', f: 'm(reactants) = m(products)', n: 'Closed system. Atoms are rearranged, never created or destroyed.' },
  { k: 'Density', f: 'd = m / V', n: 'm = dV and V = m/d. Water is 1.00 g/mL.' },
  { k: 'Wave speed', f: 'c = λν', n: 'ν = c/λ and λ = c/ν. λ and ν are inversely related.' },
  { k: 'Photon energy', f: 'E = hν = hc / λ', n: 'Energy of one photon. h = 6.626 × 10⁻³⁴ J·s.' },
  { k: 'de Broglie', f: 'λ = h / (m v)', n: 'Wavelength of a moving object. Mass in kg, speed in m/s.' },
  { k: 'Mass number', f: 'A = p⁺ + n⁰', n: 'Neutrons = A − Z. Charge does not change neutrons.' },
  { k: 'Charge', f: 'charge = p⁺ − e⁻', n: 'Neutral atom: e⁻ = p⁺. Negative ion: more electrons.' },
  { k: 'Significant figures', f: '× ÷ → fewest sf; + − → fewest dp', n: 'Never limit by exact counting numbers or definitions.' },
];

export function renderReference(view) {
  view.innerHTML = `
    <div data-accent="cyan">
      <header class="page-head">
        <div class="ph-copy">
          <div class="crumbs"><a href="#/">Chem Final</a><span>/</span><span>Reference</span></div>
          <h1>Reference lab.</h1>
          <p class="ph-lede">The equations, constants, ions, prefixes and colors for this course, on one printable page.</p>
        </div>
        <div class="ph-side">
          <button class="btn btn-sm" id="print-ref" type="button">Print this page</button>
          <a class="btn btn-sm btn-ghost" href="#/final">Take the final</a>
        </div>
      </header>

      <nav class="ref-nav" aria-label="Reference sections">
        ${[
          ['ref-formulas', 'Formulas'],
          ['ref-constants', 'Constants'],
          ['ref-sigfigs', 'Sig figs'],
          ['ref-ions', 'Ions'],
          ['ref-prefixes', 'Prefixes'],
          ['ref-spectrum', 'Spectrum'],
          ['ref-flame', 'Flame tests'],
          ['ref-table', 'Periodic table'],
        ].map(([id, label]) => `<button class="chip" type="button" data-scroll="${id}">${label}</button>`).join('')}
      </nav>

      <section class="ref-sec" id="ref-formulas">
        <div class="section-head"><div><h2 class="section-title">Formula sheet</h2></div><span class="badge">all units</span></div>
        <div class="ref-formula-grid">
          ${FORMULAS.map((f) => `
            <div class="ref-formula">
              <div class="rf-k">${f.k}</div>
              <div class="rf-f">${f.f}</div>
              <div class="rf-n">${f.n}</div>
            </div>`).join('')}
        </div>
      </section>

      <section class="ref-sec" id="ref-constants">
        <div class="section-head"><div><h2 class="section-title">Constants and conversions</h2></div></div>
        <div class="split">
          ${dataTable(['Constant', 'Value', 'Unit'], [
            ['Planck\'s constant, h', `<span class="mono">6.626 × 10⁻³⁴</span>`, 'J·s'],
            ['Speed of light, c', `<span class="mono">3.00 × 10⁸</span>`, 'm/s'],
            ['Avogadro\'s number, N<sub>A</sub>', `<span class="mono">6.022 × 10²³</span>`, 'mol⁻¹'],
            ['Electron mass', `<span class="mono">9.109 × 10⁻³¹</span>`, 'kg'],
            ['Proton mass', `<span class="mono">1.673 × 10⁻²⁷</span>`, 'kg'],
            ['Absolute zero', '<span class="mono">0 K = −273.15 °C</span>', ''],
          ], 'compact')}
          <div class="stack gap-sm">
            ${dataTable(['Prefix', 'Meaning'], [
              ['nano (n)', `<span class="mono">10⁻⁹</span>`],
              ['micro (μ)', `<span class="mono">10⁻⁶</span>`],
              ['milli (m)', `<span class="mono">10⁻³</span>`],
              ['centi (c)', `<span class="mono">10⁻²</span>`],
              ['kilo (k)', `<span class="mono">10³</span>`],
            ], 'compact')}
            <p class="q-hintline">1 nm = 10⁻⁹ m. Convert nanometres to metres before using c = λν or E = hc/λ.</p>
          </div>
        </div>
      </section>

      <section class="ref-sec" id="ref-sigfigs">
        <div class="section-head"><div><h2 class="section-title">Significant figure rules</h2></div><a class="btn btn-sm btn-ghost" href="#/game/sigfig">Practise</a></div>
        <div class="split">
          <div class="card">
            <div class="card-kicker">Counting</div>
            <ul class="note-list" style="margin-top:12px">
              <li><strong>Nonzero digits</strong> always count.</li>
              <li><strong>Trapped zeros</strong> between nonzeros count.</li>
              <li><strong>Leading zeros</strong> never count.</li>
              <li><strong>Trailing zeros</strong> count only with a decimal point.</li>
              <li><strong>Scientific notation</strong>: every digit in the coefficient counts.</li>
              <li><strong>Exact numbers</strong> (counts, definitions, conversions) have unlimited sig figs.</li>
            </ul>
          </div>
          <div class="card">
            <div class="card-kicker">Calculating</div>
            <ul class="note-list" style="margin-top:12px">
              <li><strong>Add / subtract:</strong> keep the fewest decimal places.</li>
              <li><strong>Multiply / divide:</strong> keep the fewest significant figures.</li>
              <li><strong>Multi-step:</strong> apply the rule after each operation to see what precision the result supports.</li>
              <li><strong>Round once</strong> at the end; carry extra digits between steps.</li>
            </ul>
            <div class="formula sm" style="margin-top:12px"><span>12.11 + 18.0 + 1.013 = 31.1</span><span class="fx">1 decimal place</span></div>
          </div>
        </div>
      </section>

      <section class="ref-sec" id="ref-ions">
        <div class="section-head"><div><h2 class="section-title">Polyatomic ions</h2></div><span class="badge">${POLYATOMIC.length} ions</span></div>
        <div class="split-wide">
          <div>${polyatomicTableHTML()}</div>
          <div class="stack gap-sm">
            <div class="card">
              <div class="card-kicker">Main-group charges</div>
              <div class="keyvals" style="margin-top:10px">
                <div class="keyval"><span class="k">Group 1</span><span class="v">1+</span></div>
                <div class="keyval"><span class="k">Group 2</span><span class="v">2+</span></div>
                <div class="keyval"><span class="k">Group 13 (Al)</span><span class="v">3+</span></div>
                <div class="keyval"><span class="k">Group 15</span><span class="v">3−</span></div>
                <div class="keyval"><span class="k">Group 16</span><span class="v">2−</span></div>
                <div class="keyval"><span class="k">Group 17</span><span class="v">1−</span></div>
              </div>
            </div>
            <div class="callout"><span class="ico">Remember</span><div>Roman numerals are used only for metals that can form more than one ion, mostly transition metals. Zinc, silver and cadmium do not need them.</div></div>
          </div>
        </div>
      </section>

      <section class="ref-sec" id="ref-prefixes">
        <div class="section-head"><div><h2 class="section-title">The ${PREFIXES.length} covalent prefixes</h2></div><a class="btn btn-sm btn-ghost" href="#/game/prefix">Memory game</a></div>
        <div class="table-wrap">
          <table class="data compact">
            <thead><tr><th>Number</th><th>Prefix</th><th>Example</th></tr></thead>
            <tbody>
              ${PREFIXES.map((p) => `<tr><td class="mono">${p.n}</td><td><span class="mono" style="color:var(--accent)">${p.prefix}</span></td><td>${p.example}</td></tr>`).join('')}
            </tbody>
          </table>
        </div>
        <div class="callout" style="margin-top:14px"><span class="ico">Rule</span><div>Use mono- only on the second element. The second element always takes a prefix and changes to <strong>-ide</strong>. No prefixes appear in ionic compound names.</div></div>
      </section>

      <section class="ref-sec" id="ref-spectrum">
        <div class="section-head"><div><h2 class="section-title">Electromagnetic spectrum</h2></div><span class="badge">λ → ν → E</span></div>
        <div class="card" style="padding:18px">${spectrumHTML()}</div>
        <div style="margin-top:16px">
          ${dataTable(['Region', 'Wavelength', 'Photon energy', 'Everyday use'], EM_BANDS.map((b) => [
            `<span>${b.label}</span>`,
            `<span class="mono">${b.short}</span>`,
            EM_BANDS.indexOf(b) < 3 ? 'lower' : EM_BANDS.indexOf(b) === 3 ? 'middle' : 'higher',
            b.uses.split(',')[0],
          ]), 'compact')}
        </div>
      </section>

      <section class="ref-sec" id="ref-flame">
        <div class="section-head"><div><h2 class="section-title">Flame tests</h2></div><a class="btn btn-sm btn-ghost" href="#/game/flame">Flame Match</a></div>
        <div class="split">
          <div class="table-wrap">
            <table class="data compact">
              <thead><tr><th>Metal</th><th>Salt</th><th>Color</th></tr></thead>
              <tbody>
                ${FLAME_TESTS.map((f) => `<tr><td>${f.metal}</td><td class="mono">${formulaHTML(f.salt)}</td><td><span class="swatch"><i style="--sw:${f.hex}"></i>${f.color}</span></td></tr>`).join('')}
              </tbody>
            </table>
          </div>
          <div class="card">
            <div class="card-kicker">Why colors differ</div>
            <p class="muted" style="margin-top:10px;font-size:.85rem;line-height:1.65">Heat excites electrons to higher energy levels. As they relax, each element emits photons at its own energy gaps. <span class="mono">ΔE = hν</span>, so a bigger gap means a higher frequency and a bluer color.</p>
            <div class="formula sm" style="margin-top:12px"><span>heat → excited e⁻ → photon</span></div>
          </div>
        </div>
      </section>

      <section class="ref-sec" id="ref-table">
        <div class="section-head"><div><h2 class="section-title">Periodic table</h2></div><a class="btn btn-sm btn-ghost" href="#/game/group">Group Hunt</a></div>
        <div class="card" style="padding:18px">
          ${periodicTableHTML({ families: true })}
        </div>
      </section>

      <div class="end-note">
        <span>Reference lab. h = ${CONSTANTS.h} J·s</span>
        <span>Chem Final</span>
      </div>
    </div>`;

  initSpectrum(view);
  initPeriodic(view);
  initPolyatomicSearch(view);

  const chips = [...view.querySelectorAll('.ref-nav [data-scroll]')];
  const sections = [...view.querySelectorAll('.ref-sec')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const setActive = (id) => {
    chips.forEach((chip) => {
      const on = chip.dataset.scroll === id;
      chip.classList.toggle('active', on);
      if (on) chip.setAttribute('aria-current', 'true');
      else chip.removeAttribute('aria-current');
    });
  };
  const paintCurrentSection = () => {
    let current = sections[0];
    for (const section of sections) {
      if (section.getBoundingClientRect().top <= 145) current = section;
    }
    if (current) setActive(current.id);
  };
  chips.forEach((btn) => {
    btn.addEventListener('click', () => {
      setActive(btn.dataset.scroll);
      view.querySelector(`#${btn.dataset.scroll}`)?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    });
  });
  window.addEventListener('scroll', paintCurrentSection, { passive: true });
  onTeardown(() => window.removeEventListener('scroll', paintCurrentSection));
  paintCurrentSection();

  view.querySelector('#print-ref')?.addEventListener('click', () => window.print());
}
