import { usec, formulaBlock, example, callout, dataTable } from '../partials.js';
import { analyzeSigFigs, markedNumberHTML } from '../../lib/sigfigs.js';

export const body = `
  ${usec('02.1', 'Which digits count?', 'Significant figures are the digits that carry measured information. Zeros are the only hard part.', `
    <div class="split">
      <div class="stack gap-sm prose">
        <p>Every measurement has some uncertainty. Significant figures are the digits you can trust, plus one estimated digit. Rather than counting decimal places, count the digits that actually came from the measurement.</p>
        <div class="concept-grid">
          <div class="concept"><h4><span class="n">1</span> Nonzero digits</h4><p>Always significant. <span class="ex">4.27 → 3 sig figs</span></p></div>
          <div class="concept"><h4><span class="n">2</span> Trapped zeros</h4><p>Zeros between nonzero digits are significant. <span class="ex">305 → 3</span></p></div>
          <div class="concept"><h4><span class="n">3</span> Leading zeros</h4><p>Never significant. They only place the decimal. <span class="ex">0.0045 → 2</span></p></div>
          <div class="concept"><h4><span class="n">4</span> Trailing zeros</h4><p>Significant <em>if there is a decimal point</em>. <span class="ex">1200 → 2, but 1200. → 4</span></p></div>
        </div>
        ${callout('', 'Scientific notation', 'In <span class="mono">1.20 × 10³</span>, every digit in the coefficient is significant, 3 sig figs. Scientific notation removes the ambiguity of trailing zeros.')}
        ${callout('trap', 'Exact numbers', 'Counting numbers (“3 trials”), definitions (“1 km = 1000 m”) and conversion factors have unlimited significant figures and never limit an answer.')}
      </div>
      <div class="tool" data-accent="lime">
        <div class="tool-head">
          <div><h3>Sig fig inspector</h3><p>Type any measured number. Lit digits count; grey digits do not.</p></div>
        </div>
        <div class="tool-body">
          <div class="field">
            <label for="sf-input">Measured number</label>
            <input id="sf-input" type="text" value="0.00450" spellcheck="false" autocomplete="off">
          </div>
          <div class="sig-number" id="sf-display" aria-live="polite"></div>
          <div class="readout-strip">
            <div class="ro"><span class="k">sig figs</span><span class="v" id="sf-count">3</span></div>
            <div class="ro"><span class="k">decimal places</span><span class="v" id="sf-dp">5</span></div>
            <div class="ro"><span class="k">notation</span><span class="v" id="sf-type">decimal</span></div>
          </div>
          <p class="convert-readout" id="sf-note"></p>
        </div>
      </div>
    </div>
  `)}

  ${usec('02.2', 'Adding and subtracting', 'Use decimal places, not significant figures.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>When you add or subtract, line up the decimal points and keep the <strong>least number of decimal places</strong> in the answer. That is the least precise place you actually measured.</p>
        ${formulaBlock('answer’s decimal places = fewest decimal places of the inputs', 'addition, subtraction')}
        ${callout('trap', 'Do not use sig figs here', '12.11 has 4 sig figs, but it does not control the answer. 18.0 has one decimal place, so the answer gets one decimal place, even though it has more significant figures.')}
      </div>
      <div class="stack gap-sm">
        ${example({
          label: 'Example: addition',
          q: 'Add 12.11 + 18.0 + 1.013.',
          steps: ['Line up: 12.11, 18.0, 1.013', 'Least decimal places: 18.0 has 1', 'Sum = 31.123 → round to 1 decimal place', 'Answer = 31.1'],
          answer: '31.1',
        })}
        ${example({
          label: 'Example: subtraction',
          q: 'Subtract 45.2 − 3.11.',
          steps: ['45.2 has 1 decimal place; 3.11 has 2', 'Difference = 42.09', 'Round to 1 decimal place'],
          answer: '42.1',
        })}
      </div>
    </div>
  `)}

  ${usec('02.3', 'Multiplying and dividing', 'Use significant figures, not decimal places.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>When you multiply or divide, the answer keeps the <strong>fewest significant figures</strong> in the calculation. The result cannot be more precise than its least precise input.</p>
        ${formulaBlock('answer’s sig figs = fewest sig figs of the inputs', 'multiplication, division')}
        <p>Mixed problems are done in steps. Apply the rule after each operation to see what precision that result supports, but carry the unrounded value into the next step and round once at the end.</p>
        ${callout('', 'Multiplication can add decimal places', '8.75 ÷ 2.0 = 4.375 has three decimal places, but only 2 significant figures belong in the answer: 4.4.')}
      </div>
      <div class="stack gap-sm">
        ${example({
          label: 'Example: multiplication',
          q: 'Multiply 2.5 × 3.42.',
          steps: ['2.5 has 2 sig figs; 3.42 has 3', 'Product = 8.55', 'Keep 2 sig figs → 8.6'],
          answer: '8.6',
        })}
        ${example({
          label: 'Example: mixed operations',
          q: 'Calculate (2.50 + 3.0) × 4.00.',
          steps: ['Parentheses: 2.50 + 3.0 = 5.5 (addition → 1 decimal place)', '5.5 has 2 sig figs; 4.00 has 3', '5.5 × 4.00 = 22.00 → keep 2 sig figs', 'Answer = 22'],
          answer: '22',
        })}
      </div>
    </div>
    <div style="margin-top:16px">
      ${dataTable(['Calculation', 'Rule', 'Result'], [
        ['<span class="mono">12.11 + 18.0 + 1.013</span>', 'fewest decimal places (1)', '<span class="mono">31.1</span>'],
        ['<span class="mono">45.2 − 3.11</span>', 'fewest decimal places (1)', '<span class="mono">42.1</span>'],
        ['<span class="mono">2.5 × 3.42</span>', 'fewest sig figs (2)', '<span class="mono">8.6</span>'],
        ['<span class="mono">100.0 ÷ 3.0</span>', 'fewest sig figs (2)', '<span class="mono">33</span>'],
        ['<span class="mono">6.022 × 10²³ × 2.0</span>', 'fewest sig figs (2)', '<span class="mono">1.2 × 10²⁴</span>'],
      ])}
    </div>
  `)}

  ${usec('02.4', 'Rounding without losing the thread', 'One clean habit prevents almost every sig-fig error.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>Do not round in the middle of a calculation. Keep the extra digits in your calculator, then round once at the end. In a multi-step problem, apply the rule after each operation to see what precision the result supports, but carry the unrounded value forward.</p>
        <ul class="note-list">
          <li><strong>Look at the first digit you are dropping.</strong> 5 or more rounds up; 4 or less stays.</li>
          <li><strong>Zeros at the end do not become significant just because you wrote them.</strong> Use scientific notation when they matter.</li>
          <li><strong>Carry units through.</strong> A number without its unit is not a measurement.</li>
        </ul>
      </div>
      ${example({
        label: 'Example: scientific notation',
        q: 'Round 0.004567 to two significant figures.',
        steps: ['First significant digit: 4', 'Second: 5; the next digit is 6, so round up', '0.0046. The leading zeros are placeholders'],
        answer: '0.0046',
      })}
    </div>
  `)}
`;

export function init(root) {
  const input = root.querySelector('#sf-input');
  const display = root.querySelector('#sf-display');
  const count = root.querySelector('#sf-count');
  const dp = root.querySelector('#sf-dp');
  const type = root.querySelector('#sf-type');
  const note = root.querySelector('#sf-note');
  if (!input || !display) return;

  const update = () => {
    const result = analyzeSigFigs(input.value);
    if (!result) {
      display.textContent = 'n/a';
      count.textContent = 'n/a';
      dp.textContent = 'n/a';
      type.textContent = 'n/a';
      note.textContent = 'Enter a number such as 0.00450 or 1.20 × 10³.';
      return;
    }
    display.innerHTML = markedNumberHTML(result);
    count.textContent = String(result.count);
    dp.textContent = String(result.hasDecimal ? result.coefficient.split('.')[1]?.length ?? 0 : 0);
    type.textContent = result.scientific ? 'scientific' : 'decimal';
    note.textContent = result.note;
  };

  input.addEventListener('input', update);
  update();
}
