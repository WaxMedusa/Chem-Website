import { SIGFIG_ITEMS, HARD_SIGFIG_ITEMS } from '../data/banks.js';
import { analyzeSigFigs } from '../lib/sigfigs.js';
import { showResults } from '../lib/results.js';
import { drawIds } from '../lib/pool.js';

export function mountSigFig(root, { difficulty = 'normal' } = {}) {
  const hard = difficulty === 'hard';
  const pool = hard ? HARD_SIGFIG_ITEMS : SIGFIG_ITEMS;
  const count = Math.min(hard ? 10 : 8, pool.length);
  const ids = drawIds(hard ? 'sigfig:hard' : 'sigfig', pool.map((_, i) => i), count);
  const rounds = ids.map((index) => {
    const item = pool[index];
    return { ...item, parsed: analyzeSigFigs(item.display) };
  });

  let index = 0;
  let correct = 0;
  let selected = new Set();
  let checked = false;

  root.innerHTML = `
    <div class="quiz" data-accent="lime">
      <div class="quiz-hud">
        <span class="hud-left">Number 1 of ${rounds.length}</span>
        <span class="hud-right">${hard ? '<span class="hud-mode">Hard</span>' : ''}<span class="hud-score">0 correct</span></span>
      </div>
      <div class="quiz-bar"><i style="width:0%"></i></div>
      <div class="q-slot"></div>
    </div>`;

  const hudLeft = root.querySelector('.hud-left');
  const hudScore = root.querySelector('.hud-score');
  const bar = root.querySelector('.quiz-bar > i');
  const slot = root.querySelector('.q-slot');

  const render = () => {
    const round = rounds[index];
    selected = new Set();
    checked = false;
    const parsed = round.parsed;

    hudLeft.textContent = `Number ${index + 1} of ${rounds.length}`;
    hudScore.textContent = `${correct} correct`;
    bar.style.width = `${(index / rounds.length) * 100}%`;

    const digits = parsed.chars.map((ch, i) => {
      if (!/\d/.test(ch)) return `<span class="sig-dot" aria-hidden="true">${ch}</span>`;
      return `<button class="digit-btn" type="button" data-digit="${i}" aria-pressed="false" aria-label="Digit ${ch}">${ch}</button>`;
    }).join('');

    slot.innerHTML = `
      <div class="qcard">
        <div class="q-eyebrow">Sig Fig Sniper, ${round.display.includes('×') ? 'scientific notation' : 'measured number'}${hard ? ', hard' : ''}</div>
        <h2 class="q-prompt">Click every digit that is significant.</h2>
        <div class="sig-picker" id="sig-picker" style="margin-top:20px">
          ${digits}${parsed.scientific ? `<span class="sf-exp">&nbsp;× 10${parsed.exponent}</span>` : ''}
        </div>
        ${hard ? '' : '<p class="q-hintline">Trailing zeros are the tricky part: they count only if there is a decimal point.</p>'}
        <div class="q-actions">
          <button class="btn btn-primary btn-arrow" type="button" id="sig-check">Check</button>
        </div>
        <div class="q-feedback-slot"></div>
      </div>`;

    slot.querySelectorAll('[data-digit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (checked) return;
        const i = Number(btn.dataset.digit);
        if (selected.has(i)) selected.delete(i);
        else selected.add(i);
        btn.classList.toggle('on', selected.has(i));
        btn.setAttribute('aria-pressed', selected.has(i) ? 'true' : 'false');
      });
    });

    slot.querySelector('#sig-check')?.addEventListener('click', () => {
      if (checked) return;
      checked = true;
      const sigSet = new Set(parsed.sig.map((value, i) => (value ? i : -1)).filter((i) => i >= 0));
      const exact = sigSet.size === selected.size && [...selected].every((i) => sigSet.has(i));
      if (exact) correct += 1;

      slot.querySelectorAll('[data-digit]').forEach((btn) => {
        const i = Number(btn.dataset.digit);
        btn.disabled = true;
        btn.classList.remove('on');
        if (sigSet.has(i) && selected.has(i)) btn.classList.add('right');
        else if (sigSet.has(i)) btn.classList.add('missed');
        else if (selected.has(i)) btn.classList.add('wrong');
      });

      bar.style.width = `${((index + 1) / rounds.length) * 100}%`;
      hudScore.textContent = `${correct} correct`;

      const feedback = document.createElement('div');
      feedback.className = `q-feedback${exact ? '' : ' bad'}`;
      feedback.innerHTML = `
        <div class="fb-head">${exact ? 'Correct' : 'Not quite'}</div>
        <div class="fb-body">
          <strong>${parsed.count} significant figure${parsed.count === 1 ? '' : 's'}.</strong>
          ${round.note}
        </div>`;
      slot.querySelector('.q-feedback-slot').replaceChildren(feedback);

      const actions = document.createElement('div');
      actions.className = 'q-actions';
      const next = document.createElement('button');
      next.className = 'btn btn-primary btn-arrow';
      next.type = 'button';
      next.textContent = index === rounds.length - 1 ? 'See results' : 'Next number';
      next.addEventListener('click', () => {
        if (index === rounds.length - 1) {
          finish();
        } else {
          index += 1;
          render();
        }
      });
      actions.append(next);
      slot.querySelector('.qcard').append(actions);
      next.focus({ preventScroll: true });
    });
  };

  const finish = () => {
    const pct = (correct / rounds.length) * 100;
    showResults({
      mount: root,
      gameId: 'sigfig',
      pct,
      difficulty,
      stats: [
        { n: `${correct}/${rounds.length}`, l: 'exact counts' },
        { n: `${pct}%`, l: 'accuracy' },
      ],
      onRetry: () => mountSigFig(root, { difficulty }),
    });
  };

  render();
}
