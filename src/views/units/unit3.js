import { usec, formulaBlock, example, callout, dataTable } from '../partials.js';

export const body = `
  ${usec('03.1', 'Physical properties', 'A physical property can be observed or measured without changing the substance into something else.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p><strong>Physical properties</strong> describe the substance as it is: color, density, melting point, boiling point, conductivity, malleability, solubility, state at room temperature, magnetism. Measure them and the substance is still the same substance.</p>
        <p>They come in two useful flavours: <strong>intensive</strong> properties (density, melting point) do not depend on how much you have, while <strong>extensive</strong> properties (mass, volume) do. Density is the classic way to identify a metal because it is intensive.</p>
        ${callout('', 'Keep the identity', 'If ice melts to water, H₂O is still H₂O. Melting point and state are physical properties, and melting is a physical change.')}
      </div>
      <div class="concept-grid" style="grid-template-columns:1fr">
        <div class="concept"><h4><span class="n">1</span> Color and appearance</h4><p>Observed directly. A change in color can be a clue to a chemical change, but color itself is physical.</p></div>
        <div class="concept"><h4><span class="n">2</span> Density</h4><p><span class="ex">d = m / V.</span> Density is intensive, so it can identify a substance.</p></div>
        <div class="concept"><h4><span class="n">3</span> Melting and boiling point</h4><p>Measured with a thermometer; changing state does not change identity.</p></div>
        <div class="concept"><h4><span class="n">4</span> Conductivity and magnetism</h4><p>Tested without making a new substance. Copper conducts; iron is attracted to a magnet.</p></div>
      </div>
    </div>
  `)}

  ${usec('03.2', 'Chemical properties', 'A chemical property describes how a substance reacts, how it changes into a new substance.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p><strong>Chemical properties</strong> are only observed by carrying out a reaction: flammability, reactivity with water or acid, oxidation (rusting or tarnishing), decomposition, and whether a substance is an acid or a base. The key idea is that the original substance is consumed and a new one appears.</p>
        <p>Common evidence that a chemical change happened: a new gas forms (bubbles without boiling), a precipitate appears, a permanent color change, a new odor, or heat/light is released. Evidence is a clue, not proof. Always ask whether a new substance was made.</p>
        ${formulaBlock('new substance formed?', 'the chemical-property test')}
        ${callout('trap', 'Heat is not the test', 'Burning releases heat, but boiling also takes in heat. The reliable test is whether the particles are rearranged into new substances.')}
      </div>
      <div class="stack gap-sm">
        ${example({
          label: 'Example: chemical or physical?',
          q: 'A copper roof slowly turns green over many years.',
          steps: ['The green coating is a new compound (copper carbonate/patina).', 'Copper metal is being converted, not just reshaped.', 'A reaction with air and moisture has occurred.'],
          answer: 'Chemical change, oxidation',
        })}
        ${example({
          label: 'Example: chemical or physical?',
          q: 'A copper wire is bent into a spiral.',
          steps: ['The shape changes.', 'The wire is still copper metal.', 'No new substance forms.'],
          answer: 'Physical change',
        })}
      </div>
    </div>
  `)}

  ${usec('03.3', 'Side by side', 'The comparison your exam will ask you to make.', `
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>Question</th><th>Physical property</th><th>Chemical property</th></tr></thead>
        <tbody>
          <tr><td>What it describes</td><td>The substance itself, as it is</td><td>How the substance reacts or changes</td></tr>
          <tr><td>How you observe it</td><td>Measure or sense it. No reaction is needed.</td><td>Carry out a reaction and watch for a new substance</td></tr>
          <tr><td>Does the substance keep its identity?</td><td>Yes</td><td>No. It is converted into something else.</td></tr>
          <tr><td>Examples</td><td>Density, melting point, color, conductivity, state</td><td>Flammability, reactivity with acid, reactivity with oxygen, toxicity</td></tr>
          <tr><td>Often reversible?</td><td>Usually easy to reverse (melt/freeze, dissolve/evaporate)</td><td>Usually not easily reversed; new bonds must be broken</td></tr>
          <tr><td>Signs of a chemical change</td><td colspan="2">Gas, precipitate, color change, new odor, or energy released. Each is evidence that a <strong>change</strong> occurred, not a property by itself.</td></tr>
        </tbody>
      </table>
    </div>
    <div class="trap-grid">
      ${callout('', 'Physical change', 'Melting, boiling, dissolving, cutting, bending, crushing. The particles move or separate but their identities stay the same.')}
      ${callout('trap', 'Chemical change', 'Rusting, burning, souring, tarnishing, decomposing, reacting with acid. New substances with new formulas appear.')}
    </div>
  `)}

  ${usec('03.4', 'Three questions that settle it', 'Use the same test every time you see a new statement.', `
    <div class="grid grid-3">
      <div class="card">
        <div class="card-kicker">Question 1</div>
        <h3 class="card-title" style="margin-top:8px">Is a new substance formed?</h3>
        <p class="muted" style="margin-top:8px;font-size:.82rem">If yes, the property or change is chemical. If the substance is still the same formula, it is physical.</p>
      </div>
      <div class="card">
        <div class="card-kicker">Question 2</div>
        <h3 class="card-title" style="margin-top:8px">Could I get the original back easily?</h3>
        <p class="muted" style="margin-top:8px;font-size:.82rem">Freezing water gets ice back, so it is physical. You cannot un-burn a match, so burning is chemical. Reversibility is a hint, not the definition.</p>
      </div>
      <div class="card">
        <div class="card-kicker">Question 3</div>
        <h3 class="card-title" style="margin-top:8px">Was the property measured, or did it happen?</h3>
        <p class="muted" style="margin-top:8px;font-size:.82rem">“Melting point is 1538 °C” is a property. “The iron melted” is a physical change. “It burned” is a chemical change.</p>
      </div>
    </div>
    <div style="margin-top:18px">
      ${dataTable(['Statement', 'Physical or chemical?', 'Why'], [
        ['Iron melts at 1538 °C', 'Physical property', 'Measured without changing the substance.'],
        ['Gasoline is flammable', 'Chemical property', 'Flammability describes a reaction that makes CO₂ and H₂O.'],
        ['Silver reacts with sulfur in air', 'Chemical property', 'Reactivity describes the new compound that forms as tarnish.'],
        ['Sugar is soluble in water', 'Physical property', 'Solubility can be measured without changing the sugar.'],
        ['Milk sours', 'Chemical change', 'Bacteria produce new substances with a new taste and smell.'],
      ], 'compact')}
    </div>
  `)}
`;

export function init() {
  /* The comparison is intentionally static, Property Sort is the practice. */
}
