import { usec, callout, dataTable } from '../partials.js';
import { periodicTableHTML, initPeriodic } from '../../components/periodic.js';
import { ELEMENTS, matchFamily } from '../../data/elements.js';

const FAMILIES = [
  {
    key: 'alkali', name: 'Alkali metals', where: 'Group 1', color: '#a9471c', examples: 'Li, Na, K, Rb, Cs, Fr',
    text: 'Soft, shiny, one valence electron. They lose it to form 1+ ions and react vigorously with water. Hydrogen is in Group 1 but is not an alkali metal.',
  },
  {
    key: 'alkaline', name: 'Alkaline earth metals', where: 'Group 2', color: '#8a560c', examples: 'Be, Mg, Ca, Sr, Ba, Ra',
    text: 'Two valence electrons and a 2+ charge. Less reactive than the alkali metals, but still reactive enough that calcium fizzes in water.',
  },
  {
    key: 'chalcogen', name: 'Chalcogens', where: 'Group 16', color: '#0f6f60', examples: 'O, S, Se, Te',
    text: 'Six valence electrons; they gain two to form 2− ions. Oxygen and sulfur are the members you will see most often.',
  },
  {
    key: 'halogen', name: 'Halogens', where: 'Group 17', color: '#6d3a9e', examples: 'F, Cl, Br, I, At',
    text: 'Seven valence electrons; they gain one to form 1− ions. They exist as diatomic molecules: F₂, Cl₂, Br₂, I₂.',
  },
  {
    key: 'noble', name: 'Noble gases', where: 'Group 18', color: '#0b687e', examples: 'He, Ne, Ar, Kr, Xe, Rn',
    text: 'A full valence shell makes them extremely unreactive. He, Ne and Ar are the classic “inert” gases.',
  },
  {
    key: 'transition', name: 'Transition metals', where: 'Groups 3–12 (d-block)', color: '#2450b8', examples: 'Fe, Cu, Zn, Ag, Au, Ni',
    text: 'The wide middle block. Many form colored ions and have more than one stable charge, which is why Roman numerals appear in their names.',
  },
  {
    key: 'inner', name: 'Inner transition metals', where: 'f-block, two rows below', color: '#a93752', examples: 'Lanthanides + actinides',
    text: 'The two long rows pulled out of the main table. Together they are the inner transition metals.',
  },
  {
    key: 'lanthanide', name: 'Lanthanide series', where: '57–71', color: '#8a3650', examples: 'La, Ce, Nd, Eu, Gd, Lu',
    text: 'The first f-block row. Also called the rare-earth metals; they are chemically similar and often appear together in minerals.',
  },
  {
    key: 'actinide', name: 'Actinide series', where: '89–103', color: '#6f3b7f', examples: 'Ac, Th, U, Np, Pu, Am',
    text: 'The second f-block row. Every actinide is radioactive; uranium and plutonium are the best-known members.',
  },
];

const FAMILY_COUNT = FAMILIES.length;
const PERIOD_COUNTS = Object.fromEntries(
  [...new Set(ELEMENTS.map((element) => element.period).filter(Boolean))]
    .map((period) => [period, ELEMENTS.filter((element) => element.period === period).length]),
);

const familyCards = FAMILIES.map((family) => `
  <button class="card hover" type="button" data-family-jump="${family.key}"
    style="text-align:left;border-top:2px solid ${family.color};cursor:pointer;background:var(--sheet);background:color-mix(in srgb, ${family.color} 7%, var(--sheet))">
    <div class="card-top">
      <div>
        <div class="card-kicker" style="color:${family.color}">${family.where}</div>
        <h3 class="card-title" style="margin-top:6px;font-size:1.05rem">${family.name}</h3>
      </div>
      <span class="badge">${ELEMENTS.filter((el) => matchFamily(el, family.key)).length}</span>
    </div>
    <p class="mono" style="margin-top:9px;font-size:.66rem;color:var(--muted)">${family.examples}</p>
    <p style="margin-top:9px;font-size:.79rem;line-height:1.55;color:var(--muted)">${family.text}</p>
  </button>`).join('');

export const body = `
  ${usec('07.1', 'Groups and periods', 'Columns share chemistry. Rows share size.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>The periodic table is arranged by increasing atomic number. The vertical columns are <strong>groups</strong>; the horizontal rows are <strong>periods</strong>. Elements in the same group have the same number of valence electrons, which is why they react in similar ways.</p>
        <div class="keyvals">
          <div class="keyval"><span class="k">group</span><span class="v">A vertical column. For main-group elements, Groups 1–2 have 1–2 valence electrons; for Groups 13–18, subtract 10 from the group number (Group 13 → 3, Group 18 → 8).</span></div>
          <div class="keyval"><span class="k">period</span><span class="v">A horizontal row. Moving right across a period, atoms gain protons and electrons but keep the same number of shells.</span></div>
          <div class="keyval"><span class="k">metals, nonmetals</span><span class="v">Metals sit on the left and centre; nonmetals on the upper right; metalloids form the staircase between them.</span></div>
        </div>
        ${callout('trap', 'Hydrogen is the exception', 'Hydrogen is in Group 1 because it has one valence electron, but it is a nonmetal and does not behave like an alkali metal. Never count it as one.')}
      </div>
      <div>
        ${dataTable(['Period', 'Elements', 'What changes across the row'], [
          ['1', 'H, He', `Only ${PERIOD_COUNTS[1]} elements. The 1s shell fills.`],
          ['2', 'Li → Ne', `${PERIOD_COUNTS[2]} elements; 2s and 2p fill.`],
          ['3', 'Na → Ar', `${PERIOD_COUNTS[3]} elements; 3s and 3p fill.`],
          ['4', 'K → Kr', `${PERIOD_COUNTS[4]} elements; the 3d block appears.`],
          ['5', 'Rb → Xe', `${PERIOD_COUNTS[5]} elements; the 4d block fills.`],
          ['6', 'Cs → Rn', `${PERIOD_COUNTS[6]} elements including the 4f lanthanides.`],
          ['7', 'Fr → Og', `${PERIOD_COUNTS[7]} elements including the 5f actinides.`],
        ], 'compact')}
        <p class="q-hintline" style="margin-top:8px">Group numbers matter more than element counts for this exam. Know the ${FAMILY_COUNT} named families.</p>
      </div>
    </div>
  `)}

  ${usec('07.2', `The ${FAMILY_COUNT} families you need to know`, 'Click a card to light up that family on the table below.', `
    <div class="grid grid-3" style="gap:12px">
      ${familyCards}
    </div>
  `)}

  ${usec('07.3', 'Find the family on the table', 'Use the buttons to highlight a family. Click any element for its group and period.', `
    <div class="card" style="padding:18px">
      ${periodicTableHTML({ families: true })}
    </div>
    ${callout('', 'How to remember the blocks', 'Groups 1 and 2 are the s-block; 13–18 are the p-block; 3–12 are the d-block transition metals; the two separated rows are the f-block inner transition metals.')}
  `)}

  ${usec('07.4', 'The exceptions worth memorizing', 'A handful of table facts show up in almost every exam.', `
    <div class="trap-grid">
      ${callout('', 'Group 1', 'Alkali metals are Group 1 <strong>except hydrogen</strong>. They form 1+ ions and react with water to make hydrogen gas and a hydroxide.')}
      ${callout('', 'Group 2', 'Alkaline earth metals form 2+ ions. Magnesium and calcium are the ones you will meet in lab.')}
      ${callout('', 'Groups 16 and 17', 'Chalcogens (Group 16) form 2− ions; halogens (Group 17) form 1− ions. Most members are nonmetals, but the heaviest members near the staircase are borderline or metallic (polonium is classified as a metal).')}
      ${callout('', 'Inner transition', 'Lanthanides (57–71) + actinides (89–103) = the inner transition metals. Lanthanides are also called rare earths.')}
    </div>
    <div class="grid grid-3" style="margin-top:16px">
      <div class="card"><div class="card-kicker">Metal</div><p class="muted" style="margin-top:8px;font-size:.82rem">Most elements. Shiny, malleable, conductive, usually form positive ions.</p></div>
      <div class="card"><div class="card-kicker">Nonmetal</div><p class="muted" style="margin-top:8px;font-size:.82rem">Upper right (plus H). Poor conductors, often form negative ions.</p></div>
      <div class="card"><div class="card-kicker">Metalloid</div><p class="muted" style="margin-top:8px;font-size:.82rem">The staircase: B, Si, Ge, As, Sb, Te. Properties between metals and nonmetals.</p></div>
    </div>
  `)}
`;

export function init(root) {
  initPeriodic(root);
  root.querySelectorAll('[data-family-jump]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = root.querySelector(`button[data-family="${btn.dataset.familyJump}"]`);
      target?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(() => target?.click(), 350);
    });
  });
}
