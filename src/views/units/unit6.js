import { usec, formulaBlock, example, callout, dataTable, polyatomicTableHTML, initPolyatomicSearch, prefixTableHTML } from '../partials.js';
import { findCompound, suggestionList, namingReason, chargesBalance, CATIONS, ANIONS, POLYATOMIC, PREFIXES } from '../../data/compounds.js';
import { formulaHTML, esc } from '../../lib/dom.js';
import { lcm } from '../../lib/chem.js';

const polyFormulas = new Set(POLYATOMIC.map((ion) => ion.formula));

function converterResult(entry) {
  if (!entry) return '';
  const stripIon = (text) => String(text)
    .replace(/[⁺⁻]/g, '')
    .replace(/[₀-₉]/g, (c) => String('₀₁₂₃₄₅₆₇₈₉'.indexOf(c)));
  const poly = entry.type === 'ionic' && POLYATOMIC.some((ion) => (
    stripIon(entry.cat).startsWith(ion.formula) || stripIon(entry.an).startsWith(ion.formula)
  ));
  return `
    <div class="cr-name">${entry.name}</div>
    <div class="cr-formula">${formulaHTML(entry.formula)}</div>
    <div class="cr-meta">
      <span class="badge accent">${entry.type === 'ionic' ? 'Ionic' : 'Covalent'}</span>
      <span class="badge">${poly ? 'Polyatomic ion' : entry.type === 'ionic' ? 'Two-part name' : 'Prefix name'}</span>
    </div>
    <div class="cr-why">${namingReason(entry)} ${chargesBalance(entry)}</div>`;
}

export const body = `
  ${usec('06.1', 'Naming ionic compounds', 'Metal first, nonmetal second with an -ide ending. Charges must cancel.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>An <strong>ionic compound</strong> is built from a cation (positive) and an anion (negative). The name is the cation’s name followed by the anion’s name with its ending changed to <strong>-ide</strong>.</p>
        <div class="concept-grid">
          <div class="concept"><h4><span class="n">1</span> Write the cation</h4><p>Metal name unchanged: sodium, calcium, aluminum. Ammonium (NH₄⁺) also comes first.</p></div>
          <div class="concept"><h4><span class="n">2</span> Write the anion</h4><p>Change the element ending to -ide: chlorine → chloride, oxygen → oxide, nitrogen → nitride.</p></div>
          <div class="concept"><h4><span class="n">3</span> Balance the charges</h4><p>Total positive charge must equal total negative charge. Use subscripts, not prefixes.</p></div>
          <div class="concept"><h4><span class="n">4</span> No prefixes</h4><p>Say “sodium chloride”, never “sodium monochloride”. The formula already tells you the ratio.</p></div>
        </div>
        ${formulaBlock('Na⁺ + Cl⁻ → NaCl', 'charges cancel 1 : 1')}
        ${formulaBlock('Ca²⁺ + 2 Cl⁻ → CaCl₂', 'charges cancel 1 : 2')}
      </div>
      <div class="stack gap-sm">
        ${example({
          label: 'Example: name to formula',
          q: 'Write the formula for aluminum oxide.',
          steps: ['Aluminum is Al³⁺; oxide is O²⁻.', 'LCM of 3 and 2 is 6.', 'Need 2 Al³⁺ (+6) and 3 O²⁻ (−6).'],
          answer: 'Al₂O₃',
        })}
        ${example({
          label: 'Example: formula to name',
          q: 'Name Mg₃N₂.',
          steps: ['Mg is magnesium (Mg²⁺).', 'N is nitrogen → nitride (N³⁻).', 'No transition metal, so no Roman numeral is needed.'],
          answer: 'Magnesium nitride',
        })}
        ${callout('trap', 'Do not balance by changing the ion', 'The formula of nitride is N³⁻, not N₂⁻. Add more ions to balance charge; never rewrite the ion itself.')}
      </div>
    </div>

    <div class="split" style="margin-top:18px">
      <div class="card">
        <div class="card-kicker">Main-group charges</div>
        <div class="table-wrap" style="margin-top:10px">
          <table class="data compact">
            <thead><tr><th>Group</th><th>Charge</th><th>Example</th></tr></thead>
            <tbody>
              <tr><td>Group 1</td><td class="mono">1+</td><td>Na⁺, K⁺</td></tr>
              <tr><td>Group 2</td><td class="mono">2+</td><td>Mg²⁺, Ca²⁺</td></tr>
              <tr><td>Group 13 (Al)</td><td class="mono">3+</td><td>Al³⁺</td></tr>
              <tr><td>Group 15</td><td class="mono">3−</td><td>N³⁻, P³⁻</td></tr>
              <tr><td>Group 16</td><td class="mono">2−</td><td>O²⁻, S²⁻</td></tr>
              <tr><td>Group 17</td><td class="mono">1−</td><td>F⁻, Cl⁻, Br⁻</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="prose stack gap-sm">
        <h3 class="card-title">Transition metals need Roman numerals</h3>
        <p>Many transition metals form more than one ion, so the name must say which charge you mean. Put the charge in Roman numerals in parentheses right after the metal name.</p>
        <div class="keyvals">
          <div class="keyval"><span class="k">FeCl₂</span><span class="v">iron(II) chloride, Fe²⁺</span></div>
          <div class="keyval"><span class="k">FeCl₃</span><span class="v">iron(III) chloride, Fe³⁺</span></div>
          <div class="keyval"><span class="k">Cu₂O</span><span class="v">copper(I) oxide, Cu⁺</span></div>
          <div class="keyval"><span class="k">CuO</span><span class="v">copper(II) oxide, Cu²⁺</span></div>
        </div>
        ${callout('', 'Fixed-charge metals', 'Zinc (Zn²⁺), silver (Ag⁺) and cadmium (Cd²⁺) only form one common ion, so they do not use Roman numerals: zinc chloride, silver nitrate.')}
      </div>
    </div>
  `)}

  ${usec('06.2', 'Polyatomic ions', 'A charged group of atoms that stays together and keeps its name.', `
    <div class="split">
      <div class="stack gap-sm">
        <p class="prose" style="font-size:.9rem;color:var(--muted)">A <strong>polyatomic ion</strong> is a covalently bonded group with an overall charge. In an ionic compound it acts as a single unit. Keep the name exactly as it is. Do not change <span class="mono">-ate</span> or <span class="mono">-ite</span> to <span class="mono">-ide</span>.</p>
        ${polyatomicTableHTML()}
      </div>
      <div class="prose stack gap-sm">
        ${formulaBlock('Ca²⁺ + 2 OH⁻ → Ca(OH)₂', 'parentheses for a repeated ion')}
        ${example({
          label: 'Example: name to formula',
          q: 'Write the formula for ammonium sulfate.',
          steps: ['Ammonium is NH₄⁺; sulfate is SO₄²⁻.', 'LCM of 1 and 2 is 2.', 'Need 2 NH₄⁺ and 1 SO₄²⁻.'],
          answer: '(NH₄)₂SO₄',
        })}
        ${example({
          label: 'Example: formula to name',
          q: 'Name Al₂(SO₄)₃.',
          steps: ['Al is aluminum (Al³⁺).', 'SO₄²⁻ is sulfate, keep that name.', 'No Roman numeral: aluminum has a fixed 3+ charge.'],
          answer: 'Aluminum sulfate',
        })}
        ${callout('trap', 'Parentheses are not decoration', 'CaOH₂ is wrong. Two hydroxide ions must be written as (OH)₂, because the subscript applies to the whole ion.')}
      </div>
    </div>
  `)}

  ${usec('06.3', 'Name to formula, formula to name', 'Look up any compound in this study set. Both directions work.', `
    <div class="split-wide">
      <div class="tool" data-accent="rose">
        <div class="tool-head"><div><h3>Compound converter</h3><p>Type a name or a formula. Subscripts and spaces are optional.</p></div></div>
        <div class="tool-body">
          <div class="conv-input-row">
            <input id="conv-input" type="text" placeholder="e.g. iron(III) chloride or Fe2(SO4)3" spellcheck="false" autocomplete="off">
            <button class="btn btn-ghost" type="button" id="conv-clear">Clear</button>
          </div>
          <div class="conv-result empty" id="conv-result">Try a name or formula to see the breakdown.</div>
          <div class="conv-suggest" id="conv-suggest"></div>
        </div>
      </div>
      <div class="prose stack gap-sm">
        <h3 class="card-title">A reliable routine</h3>
        <ul class="note-list">
          <li><strong>Metal + nonmetal?</strong> Ionic. Name the metal, then the nonmetal with -ide. Balance charges.</li>
          <li><strong>Transition metal?</strong> Determine its charge from the anion and write it as a Roman numeral.</li>
          <li><strong>Polyatomic ion present?</strong> Keep the ion’s name; use parentheses if it repeats.</li>
          <li><strong>Two nonmetals?</strong> Covalent. Use prefixes for the number of each atom.</li>
        </ul>
        ${callout('', 'Reverse it', 'The reverse direction asks which cation and anion are present, and which charges make the formula neutral. Work out the charge before you name anything.')}
      </div>
    </div>
  `)}

  ${usec('06.4', 'Binary covalent compounds', 'Two nonmetals: prefixes tell you exactly how many of each atom.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p><strong>Covalent compounds</strong> form between nonmetals. There are no ions and no charges to balance, so the name has to carry the atom counts in prefixes.</p>
        <div class="concept-grid">
          <div class="concept"><h4><span class="n">1</span> First element</h4><p>Use its normal name, with a prefix only if there is more than one. <span class="ex">CO₂ → carbon dioxide</span></p></div>
          <div class="concept"><h4><span class="n">2</span> Second element</h4><p>Add the prefix for its count, then -ide. <span class="ex">N₂O₄ → dinitrogen tetroxide</span></p></div>
          <div class="concept"><h4><span class="n">3</span> Drop the prefix vowel before a vowel</h4><p>When the element name starts with a vowel, drop the prefix’s final a or o: tetra- + oxide → tetroxide, penta- + oxide → pentoxide. Keep it otherwise: di- + oxide → dioxide.</p></div>
          <div class="concept"><h4><span class="n">4</span> No “mono” first</h4><p>Never “monocarbon dioxide”. Mono- is used only on the second element.</p></div>
        </div>
        ${formulaBlock('N₂O₅ = dinitrogen pentoxide', 'prefixes give the counts')}
        ${callout('trap', 'How to tell ionic from covalent', 'Metal + nonmetal (or ammonium) → ionic. Nonmetal + nonmetal → covalent. The exception to remember is ammonium compounds, which are ionic even though they contain only nonmetals.')}
      </div>
      <div class="stack gap-sm">
        <div>
          <div class="card-kicker" style="margin-bottom:10px">The ${PREFIXES.length} prefixes. Know all ${PREFIXES.length}.</div>
          ${prefixTableHTML()}
        </div>
        ${example({
          label: 'Example: formula to name',
          q: 'Name SF₆.',
          steps: ['Two nonmetals → covalent.', '1 sulfur → no prefix.', '6 fluorine → hexa- + fluoride.'],
          answer: 'Sulfur hexafluoride',
        })}
      </div>
    </div>
  `)}

  ${usec('06.5', 'Build a formula from ions', 'Pick a cation and an anion. The tool finds the smallest whole-number ratio.', `
    <div class="split">
      <div class="tool" data-accent="rose">
        <div class="tool-head"><div><h3>Ionic formula builder</h3><p>Charges must add to zero. The tool does the least common multiple for you.</p></div></div>
        <div class="tool-body">
          <div class="builder-grid">
            <div class="field"><label for="cat-select">Cation</label><select id="cat-select">${CATIONS.map((c) => `<option value="${c.formula}">${c.label}</option>`).join('')}</select></div>
            <div class="field"><label for="an-select">Anion</label><select id="an-select">${ANIONS.map((a) => `<option value="${a.formula}">${a.label}</option>`).join('')}</select></div>
          </div>
          <div class="builder-result" id="builder-result"></div>
        </div>
      </div>
      <div class="prose stack gap-sm">
        <h3 class="card-title">Why the subscripts come out the way they do</h3>
        <p>Find the least common multiple of the two charge sizes. That many positive charges must be balanced by that many negative charges, so the subscripts are the LCM divided by each charge.</p>
        ${example({
          label: 'Example',
          q: 'Build the formula for aluminum sulfate.',
          steps: ['Al³⁺ and SO₄²⁻. LCM of 3 and 2 is 6.', 'Al: 6 ÷ 3 = 2. Sulfate: 6 ÷ 2 = 3.', 'Sulfate is polyatomic, so it needs parentheses when repeated.'],
          answer: 'Al₂(SO₄)₃',
        })}
        ${callout('', 'Check the name', 'If the cation is a transition metal, the Roman numeral must match the charge you used. Fe²⁺ is iron(II); Fe³⁺ is iron(III).')}
      </div>
    </div>
  `)}
`;

export function init(root) {
  initPolyatomicSearch(root);
  initConverter(root);
  initBuilder(root);
}

function initConverter(root) {
  const input = root.querySelector('#conv-input');
  const result = root.querySelector('#conv-result');
  const suggest = root.querySelector('#conv-suggest');
  const clear = root.querySelector('#conv-clear');
  if (!input || !result) return;

  const render = () => {
    const query = input.value.trim();
    if (!query) {
      result.className = 'conv-result empty';
      result.textContent = 'Try a name or formula to see the breakdown.';
      suggest.innerHTML = '';
      return;
    }
    const entry = findCompound(query);
    if (entry) {
      result.className = 'conv-result';
      result.innerHTML = converterResult(entry);
      suggest.innerHTML = '';
      return;
    }
    result.className = 'conv-result empty';
    result.textContent = 'No match in this study set.';
    const options = suggestionList(query, 4);
    suggest.innerHTML = options.length
      ? options.map((e) => `<button type="button" data-fill="${esc(e.name)}">${e.name}</button>`).join('')
      : ['Sodium chloride', 'Iron(III) chloride', 'Ammonium sulfate', 'Dinitrogen tetroxide']
        .map((name) => `<button type="button" data-fill="${name}">${name}</button>`).join('');
    suggest.querySelectorAll('button').forEach((btn) => btn.addEventListener('click', () => {
      input.value = btn.dataset.fill;
      render();
      input.focus();
    }));
  };

  input.addEventListener('input', render);
  clear?.addEventListener('click', () => {
    input.value = '';
    render();
    input.focus();
  });
  result.className = 'conv-result empty';
}

function initBuilder(root) {
  const catSelect = root.querySelector('#cat-select');
  const anSelect = root.querySelector('#an-select');
  const output = root.querySelector('#builder-result');
  if (!catSelect || !anSelect || !output) return;

  const update = () => {
    const cat = CATIONS[catSelect.selectedIndex];
    const an = ANIONS[anSelect.selectedIndex];
    if (!cat || !an) return;
    const anCharge = -Math.abs(an.charge);
    const total = lcm(Math.abs(cat.charge), Math.abs(anCharge));
    const catCount = total / Math.abs(cat.charge);
    const anCount = total / Math.abs(anCharge);

    const show = (formula, count, charge) => {
      if (count === 1) return formulaHTML(formula);
      return polyFormulas.has(formula) ? `(${formulaHTML(formula)})<sub>${count}</sub>` : `${formulaHTML(formula)}<sub>${count}</sub>`;
    };

    const formula = show(cat.formula, catCount, cat.charge) + show(an.formula, anCount, an.charge);
    const catName = cat.label.split(' ').slice(1).join(' ');
    const anName = an.label.split(' ').slice(1).join(' ');
    const name = `${catName} ${anName}`;
    const signed = (value) => (value > 0 ? `+${value}` : value < 0 ? `−${Math.abs(value)}` : '0');
    const chargeLine = `${catCount} × (${signed(cat.charge)}) = ${signed(catCount * cat.charge)}; ${anCount} × (${signed(anCharge)}) = ${signed(anCount * anCharge)}; total 0`;

    output.innerHTML = `
      <div class="bf">${formula}</div>
      <div class="bn">${name.charAt(0).toUpperCase() + name.slice(1)}</div>
      <div class="bw">${chargeLine}</div>`;
  };

  catSelect.addEventListener('change', update);
  anSelect.addEventListener('change', update);
  update();
}
