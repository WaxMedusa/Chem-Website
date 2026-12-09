/* Periodic table markup + study interactions. */

import {
  MAIN_GRID, F_BLOCK, BY_SYMBOL, ELEMENTS, CATEGORY_LABELS, CATEGORY_COLORS,
  familyOf, matchFamily, FAMILY_LABELS,
} from '../data/elements.js';

function cellHTML(el, extraClass = '') {
  if (!el) return '<div class="pt-cell placeholder"></div>';
  return `<button class="pt-cell ${extraClass}" data-sym="${el.sym}" data-cat="${el.cat}"
    title="${el.name}, ${familyOf(el)}" aria-label="${el.name}, atomic number ${el.z}, ${familyOf(el)}">
    <span class="z">${el.z}</span>
    <span class="sym">${el.sym}</span>
    <span class="nm">${el.name}</span>
  </button>`;
}

export function elementPanelHTML(el) {
  if (!el) return '';
  return `
    <div class="el-big">
      <span class="s">${el.sym}</span>
      <span class="n">${el.z}</span>
    </div>
    <div style="min-width:0">
      <h4>${el.name}</h4>
      <p>${familyOf(el)}${el.fblock ? ', f-block' : `, Group ${el.group}, Period ${el.period}`}</p>
      <div class="el-facts">
        <span><b>Z</b> ${el.z}</span>
        <span><b>Category</b> ${CATEGORY_LABELS[el.cat]}</span>
        ${el.fblock ? `<span><b>Series</b> ${el.cat === 'lanthanide' ? '57–71' : '89–103'}</span>` : `<span><b>Group</b> ${el.group}</span><span><b>Period</b> ${el.period}</span>`}
      </div>
    </div>`;
}

const FAMILY_NOTES = {
  alkali: 'Soft, shiny metals with one valence electron. They lose it to form 1+ ions and react vigorously with water. Hydrogen sits in Group 1 but is not an alkali metal.',
  alkaline: 'Two valence electrons, so these metals form 2+ ions. Less reactive than the alkali metals but still reactive.',
  chalcogen: 'Group 16. Six valence electrons; they tend to gain two to form 2− ions. Oxygen and sulfur are the familiar members.',
  halogen: 'Group 17. Seven valence electrons; they gain one to form 1− ions and exist as diatomic molecules (F₂, Cl₂, Br₂, I₂).',
  noble: 'Group 18. A full valence shell makes these gases extremely unreactive. The “noble” part is earned.',
  transition: 'Groups 3–12 (the d-block). Many form colored ions and can have more than one stable charge, which is why Roman numerals appear in their names.',
  inner: 'The two f-block rows below the main table: lanthanides (57–71) and actinides (89–103).',
  lanthanide: 'The 4f row, elements 57–71. Often called the rare-earth metals; they are chemically similar to one another.',
  actinide: 'The 5f row, elements 89–103. All actinides are radioactive; uranium and plutonium are the best known.',
};

export function familySummaryHTML(key) {
  const members = ELEMENTS.filter((el) => matchFamily(el, key));
  return `
    <div class="el-big" style="border-color:var(--accent-line);background:var(--accent-soft)">
      <span class="s" style="font-size:1.1rem">${members.length}</span>
      <span class="n">elements</span>
    </div>
    <div style="min-width:0">
      <h4>${FAMILY_LABELS[key] || key}</h4>
      <p>${FAMILY_NOTES[key] || ''}</p>
      <div class="el-facts">
        ${members.slice(0, 18).map((el) => `<span>${el.sym}</span>`).join('')}
      </div>
    </div>`;
}

export function periodicTableHTML({ families = false, legend = true, detail = true } = {}) {
  const grid = MAIN_GRID.map((row) => row.map((el) => cellHTML(el)).join('')).join('');
  const fRows = F_BLOCK.map((row, i) => `
    <div class="pt-frow">
      <span class="pt-flabel">${i === 0 ? 'Lanthanides' : 'Actinides'}</span>
      <div class="pt-fblock">${row.map((el) => cellHTML(el)).join('')}</div>
    </div>`).join('');

  return `
    <div class="pt-wrap">
      <div class="pt-scroll" id="pt-main">
        <div class="pt">${grid}</div>
        <div class="pt-fwrap">${fRows}</div>
      </div>
      ${legend ? `
        <div class="pt-legend" aria-label="Filter by category">
          ${Object.entries(CATEGORY_LABELS).map(([key, label]) => `
            <button type="button" data-cat-filter="${key}" style="--cat:${CATEGORY_COLORS[key]}">
              <span class="key" style="--cat:${CATEGORY_COLORS[key]}"></span>${label}
            </button>`).join('')}
        </div>` : ''}
      ${families ? `
        <div class="chips" style="margin-top:16px">
          ${Object.entries(FAMILY_LABELS).map(([key, label]) => `
            <button class="chip" type="button" data-family="${key}">${label}</button>`).join('')}
        </div>` : ''}
      ${detail ? `
      <div class="el-panel" id="el-detail" data-cat="${BY_SYMBOL.Na.cat}" aria-live="polite">
        ${elementPanelHTML(BY_SYMBOL.Na)}
      </div>
      <p class="q-hintline" style="margin-top:10px">Click any element for its group and period. Use the family buttons to light up a named series.</p>` : ''}
    </div>`;
}

export function initPeriodic(root) {
  const panel = root.querySelector('#el-detail');
  const cells = Array.from(root.querySelectorAll('.pt-cell[data-sym]'));
  if (!panel || !cells.length) return;

  const clearFilters = () => {
    cells.forEach((cell) => cell.classList.remove('dim'));
    root.querySelectorAll('[data-cat-filter].active, [data-family].active').forEach((b) => b.classList.remove('active'));
  };

  cells.forEach((cell) => {
    cell.addEventListener('click', () => {
      const el = BY_SYMBOL[cell.dataset.sym];
      if (!el) return;
      panel.dataset.cat = el.cat;
      panel.innerHTML = elementPanelHTML(el);
      cells.forEach((c) => c.setAttribute('aria-pressed', c === cell ? 'true' : 'false'));
    });
  });

  root.querySelectorAll('[data-cat-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.catFilter;
      const active = btn.classList.contains('active');
      clearFilters();
      if (active) return;
      btn.classList.add('active');
      cells.forEach((cell) => {
        const el = BY_SYMBOL[cell.dataset.sym];
        if (el.cat !== key) cell.classList.add('dim');
      });
      panel.dataset.cat = CATEGORY_COLORS[key] ? key : panel.dataset.cat;
      const members = ELEMENTS.filter((el) => el.cat === key);
      panel.innerHTML = `
        <div class="el-big" style="border-color:${CATEGORY_COLORS[key]};background:color-mix(in srgb, ${CATEGORY_COLORS[key]} 14%, transparent)">
          <span class="s" style="font-size:1.1rem">${members.length}</span><span class="n">elements</span>
        </div>
        <div style="min-width:0"><h4>${CATEGORY_LABELS[key]}</h4>
        <p>Highlighted on the table. Click an element to read its position.</p>
        <div class="el-facts">${members.map((el) => `<span>${el.sym}</span>`).join('')}</div></div>`;
    });
  });

  root.querySelectorAll('[data-family]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.family;
      const active = btn.classList.contains('active');
      clearFilters();
      if (active) return;
      btn.classList.add('active');
      cells.forEach((cell) => {
        const el = BY_SYMBOL[cell.dataset.sym];
        if (!matchFamily(el, key)) cell.classList.add('dim');
      });
      panel.innerHTML = familySummaryHTML(key);
      panel.dataset.cat = 'transition';
    });
  });
}
