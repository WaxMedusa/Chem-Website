import { GROUP_ROUNDS } from '../data/banks.js';
import { BY_SYMBOL, familyOf, matchFamily } from '../data/elements.js';
import { periodicTableHTML } from '../components/periodic.js';
import { drawIds } from '../lib/pool.js';
import { showResults } from '../lib/results.js';
import { onTeardown } from '../lib/lifecycle.js';

export function mountGroupHunt(root, { difficulty = 'normal' } = {}) {
  const hard = difficulty === 'hard';
  const order = drawIds('group-hunt', GROUP_ROUNDS.map((_, i) => i), GROUP_ROUNDS.length);
  const rounds = order.map((i) => GROUP_ROUNDS[i]);
  let index = 0;
  let correct = 0;
  let wrong = 0;
  let locked = false;
  const timeouts = new Set();

  onTeardown(() => {
    for (const id of timeouts) clearTimeout(id);
    timeouts.clear();
  });

  root.innerHTML = `
    <div class="quiz" data-accent="cyan">
      <div class="quiz-hud">
        <span class="hud-left" id="hunt-round">Round 1 of ${rounds.length}</span>
        <span class="hud-right"><span class="hud-score" id="hunt-score">0 correct</span></span>
      </div>
      <div class="quiz-bar"><i id="hunt-bar" style="width:0%"></i></div>
      <div class="qcard hunt-card">
        <div class="hunt-prompt">
          <div>
            <div class="hp-k">Find on the table</div>
            <h3 id="hunt-label">…</h3>
            <p class="hp-note" id="hunt-hint"></p>
          </div>
          <div class="hp-count" id="hunt-big">0</div>
        </div>
        ${periodicTableHTML({ families: false, legend: false, detail: false })}
        <div class="hunt-feedback" id="hunt-feedback" role="status"></div>
      </div>
    </div>`;

  const cells = [...root.querySelectorAll('.pt-cell[data-sym]')];
  const label = root.querySelector('#hunt-label');
  const hint = root.querySelector('#hunt-hint');
  const roundOut = root.querySelector('#hunt-round');
  const scoreOut = root.querySelector('#hunt-score');
  const big = root.querySelector('#hunt-big');
  const bar = root.querySelector('#hunt-bar');
  const feedback = root.querySelector('#hunt-feedback');

  const paintRound = () => {
    const round = rounds[index];
    label.textContent = `Click ${round.label}.`;
    hint.textContent = round.hint;
    roundOut.textContent = `Round ${index + 1} of ${rounds.length}`;
    big.textContent = String(correct);
    scoreOut.textContent = `${correct} correct${wrong ? `, ${wrong} wrong` : ''}`;
    bar.style.width = `${(index / rounds.length) * 100}%`;
    feedback.innerHTML = '';
    cells.forEach((cell) => cell.classList.remove('hit', 'dim', 'miss'));
    locked = false;
  };

  const finish = () => {
    const pct = Math.max(0, Math.round((correct / rounds.length) * 100) - wrong * 3);
    showResults({
      mount: root,
      gameId: 'group',
      pct,
      difficulty,
      stats: [
        { n: `${correct}/${rounds.length}`, l: 'families found' },
        { n: String(wrong), l: 'wrong clicks' },
      ],
      onRetry: () => mountGroupHunt(root, { difficulty }),
    });
  };

  const next = () => {
    index += 1;
    if (index >= rounds.length) finish();
    else paintRound();
  };

  cells.forEach((cell) => {
    cell.addEventListener('click', () => {
      if (locked) return;
      const el = BY_SYMBOL[cell.dataset.sym];
      const round = rounds[index];
      if (!el) return;

      if (matchFamily(el, round.key)) {
        locked = true;
        correct += 1;
        cell.classList.add('hit');
        cells.forEach((other) => {
          const otherEl = BY_SYMBOL[other.dataset.sym];
          other.classList.toggle('dim', !matchFamily(otherEl, round.key));
        });
        feedback.innerHTML = `
          <div class="q-feedback">
            <div class="fb-head">Correct, ${el.name} (${el.sym})</div>
            <div class="fb-body">${familyOf(el)}. ${round.hint}</div>
          </div>`;
        big.textContent = String(correct);
        scoreOut.textContent = `${correct} correct${wrong ? `, ${wrong} wrong` : ''}`;
        bar.style.width = `${((index + 1) / rounds.length) * 100}%`;
        const t = setTimeout(next, 1150);
        timeouts.add(t);
        return;
      }

      wrong += 1;
      cell.classList.add('miss');
      const t = setTimeout(() => cell.classList.remove('miss'), 500);
      timeouts.add(t);

      if (hard) {
        locked = true;
        feedback.innerHTML = `
          <div class="q-feedback bad">
            <div class="fb-head">Round over. ${el.name} (${el.sym}) is ${familyOf(el)}</div>
            <div class="fb-body">${round.hint}</div>
          </div>`;
        scoreOut.textContent = `${correct} correct, ${wrong} wrong`;
        bar.style.width = `${((index + 1) / rounds.length) * 100}%`;
        const advance = setTimeout(next, 1400);
        timeouts.add(advance);
        return;
      }

      feedback.innerHTML = `
        <div class="q-feedback bad">
          <div class="fb-head">${el.name} (${el.sym}) is ${familyOf(el)}</div>
          <div class="fb-body">${round.hint}</div>
        </div>`;
      scoreOut.textContent = `${correct} correct, ${wrong} wrong`;
    });
  });

  paintRound();
}
