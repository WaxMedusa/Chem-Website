import { PROPERTY_ITEMS, HARD_PROPERTY_ITEMS } from '../data/banks.js';
import { showResults } from '../lib/results.js';
import { drawIds } from '../lib/pool.js';

export function mountPropertySort(root, { difficulty = 'normal' } = {}) {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_PROPERTY_ITEMS : PROPERTY_ITEMS;
  const count = Math.min(hard ? 14 : 10, pool.length);
  const ids = drawIds(hard ? 'sort:hard' : 'sort', pool.map((_, i) => i), count);
  const items = ids.map((index, i) => ({ ...pool[index], id: `p${i}` }));
  let placed = {};
  let selected = null;
  let checked = false;
  let correct = 0;

  const binCount = (bin) => items.filter((item) => placed[item.id] === bin).length;

  const render = () => {
    const pool = items.filter((item) => !placed[item.id]);
    const placedCount = items.length - pool.length;

    root.innerHTML = `
      <div class="quiz" data-accent="teal">
        <div class="quiz-hud">
          <span class="hud-left">Property Sort, ${placedCount} of ${items.length} placed</span>
          <span class="hud-right">${hard ? '<span class="hud-mode">Hard</span>' : ''}<span class="hud-score">${checked ? `${correct} / ${items.length} correct` : 'place every statement'}</span></span>
        </div>
        <div class="quiz-bar"><i style="width:${(placedCount / items.length) * 100}%"></i></div>
        <div class="qcard">
          <div class="q-eyebrow">Physical or chemical?</div>
          <h2 class="q-prompt">Sort each statement into the right bin.</h2>
          <p class="q-hintline" style="margin-top:8px">Drag a statement, or tap it and then tap a bin. Tap a placed statement to send it back. Keyboard: press Enter on a statement, Tab to a bin, then press Enter.</p>

          <div class="sort-board" id="sort-pool" aria-label="Unsorted statements" style="margin-top:18px">
            ${pool.length ? pool.map((item) => `
              <button class="sort-chip ${selected === item.id ? 'selected' : ''}" type="button" draggable="true" aria-pressed="${selected === item.id}" data-id="${item.id}">${item.label}</button>
            `).join('') : `<span class="placeholder-text">${checked ? 'All sorted.' : 'Every statement is placed, check your answers below.'}</span>`}
          </div>

          <div class="sort-bins">
            ${['physical', 'chemical'].map((bin) => `
              <div class="sort-bin ${checked ? 'checked' : ''}" data-bin="${bin}" role="button" tabindex="0" aria-label="Place the selected statement in the ${bin} bin">
                <h4>${bin === 'physical' ? 'Physical' : 'Chemical'} <span class="count">${binCount(bin)}</span></h4>
                ${hard ? '' : `<p style="font-size:.68rem;color:var(--dim);margin:-4px 0 4px">${bin === 'physical' ? 'Measured without changing identity' : 'Describes a reaction or a new substance'}</p>`}
                <div class="sort-items">
                  ${items.filter((item) => placed[item.id] === bin).map((item) => {
                    const isRight = checked && item.bin === bin;
                    const cls = checked ? (isRight ? 'good' : 'bad') : '';
                    return `<div class="sort-item ${cls}" data-id="${item.id}">
                      ${item.label}
                      ${checked ? `<span class="why">${isRight ? '✓ ' : '✗ '}${item.why}</span>` : ''}
                    </div>`;
                  }).join('') || '<span class="placeholder-text">Drop here</span>'}
                </div>
              </div>`).join('')}
          </div>

          <div class="q-actions">
            ${checked
              ? '<button class="btn btn-primary btn-arrow" type="button" id="sort-finish">See results</button>'
              : `<button class="btn" type="button" id="sort-reset">Reset</button>
                 <button class="btn btn-primary btn-arrow" type="button" id="sort-check" ${placedCount === items.length ? '' : 'disabled'}>Check answers</button>`}
          </div>
          <div class="q-feedback-slot">
            ${checked ? `
              <div class="q-feedback${correct === items.length ? '' : ' bad'}">
                <div class="fb-head">${correct === items.length ? 'Perfect sort' : `${correct} of ${items.length} correct`}</div>
                <div class="fb-body">The explanations sit under each statement. Physical properties can be measured without changing the substance; chemical properties describe a reaction that makes a new substance.${hard ? ' Hard mode: you must classify every statement correctly to score 100%.' : ''}</div>
              </div>` : ''}
          </div>
        </div>
      </div>`;

    wire();
  };

  const place = (id, bin, focusBin = false) => {
    if (checked || !items.some((item) => item.id === id)) return;
    placed[id] = bin;
    selected = null;
    render();
    if (focusBin) root.querySelector(`.sort-bin[data-bin="${bin}"]`)?.focus({ preventScroll: true });
  };

  const wire = () => {
    root.querySelectorAll('.sort-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        selected = selected === chip.dataset.id ? null : chip.dataset.id;
        root.querySelectorAll('.sort-chip').forEach((c) => {
          const isSelected = c.dataset.id === selected;
          c.classList.toggle('selected', isSelected);
          c.setAttribute('aria-pressed', String(isSelected));
        });
      });
      chip.addEventListener('dragstart', (event) => {
        event.dataTransfer.setData('text/plain', chip.dataset.id);
        event.dataTransfer.effectAllowed = 'move';
        chip.classList.add('dragging');
      });
      chip.addEventListener('dragend', () => chip.classList.remove('dragging'));
    });

    root.querySelectorAll('.sort-bin').forEach((binEl) => {
      binEl.addEventListener('click', () => {
        if (selected) place(selected, binEl.dataset.bin);
      });
      binEl.addEventListener('keydown', (event) => {
        if (!selected) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          place(selected, binEl.dataset.bin, true);
        }
      });
      binEl.addEventListener('dragover', (event) => {
        event.preventDefault();
        binEl.classList.add('over');
      });
      binEl.addEventListener('dragleave', () => binEl.classList.remove('over'));
      binEl.addEventListener('drop', (event) => {
        event.preventDefault();
        binEl.classList.remove('over');
        const id = event.dataTransfer.getData('text/plain');
        if (id) place(id, binEl.dataset.bin);
      });
    });

    root.querySelectorAll('.sort-item').forEach((itemEl) => {
      if (checked) return;
      itemEl.addEventListener('click', () => {
        if (selected) return;
        delete placed[itemEl.dataset.id];
        selected = null;
        render();
      });
    });

    root.querySelector('#sort-reset')?.addEventListener('click', () => {
      placed = {};
      selected = null;
      render();
    });

    root.querySelector('#sort-check')?.addEventListener('click', () => {
      checked = true;
      correct = items.filter((item) => placed[item.id] === item.bin).length;
      render();
    });

    root.querySelector('#sort-finish')?.addEventListener('click', () => {
      showResults({
        mount: root,
        gameId: 'sort',
        pct: (correct / items.length) * 100,
        difficulty,
        stats: [
          { n: `${correct}/${items.length}`, l: 'classified' },
          { n: `${Math.round((correct / items.length) * 100)}%`, l: 'accuracy' },
        ],
        onRetry: () => mountPropertySort(root, { difficulty }),
      });
    });
  };

  render();
}
