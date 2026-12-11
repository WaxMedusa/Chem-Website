/* A compact quiz engine: MCQ, numeric and typed answers, with optional timer. */

import { h, parseNum, formulaHTML } from './dom.js';
import { onTeardown } from './lifecycle.js';
import { gameById } from '../data/units.js';
import { formulaKey } from '../data/compounds.js';
import { showResults, breakdownHTML } from './results.js';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function startQuiz({
  mount,
  gameId,
  questions,
  buildQuestions,
  timeLimit = 0,
  showBreakdown = false,
  difficulty = 'normal',
}) {
  const game = gameById(gameId) || { id: gameId, title: 'Game', unit: 1 };
  let cleanup = [];
  let timer = null;

  function clearRound() {
    for (const fn of cleanup) {
      try { fn(); } catch { /* noop */ }
    }
    cleanup = [];
    if (timer) clearInterval(timer);
    timer = null;
  }

  function begin() {
    clearRound();
    const list = (buildQuestions ? buildQuestions() : questions) || [];
    let index = 0;
    let correctCount = 0;
    let streak = 0;
    let bestStreak = 0;
    let answered = false;
    let remaining = timeLimit;
    const record = [];
    const startedAt = Date.now();

    mount.innerHTML = `
      <div class="quiz">
        <div class="quiz-hud">
          <span class="hud-left"></span>
          <span class="hud-right">
            ${difficulty === 'hard' ? '<span class="hud-mode">Hard</span>' : ''}
            <span class="hud-score">0 correct</span>
            ${timeLimit ? '<span class="hud-timer"></span>' : ''}
          </span>
        </div>
        <div class="quiz-bar"><i style="width:0%"></i></div>
        <div class="q-slot"></div>
      </div>`;

    const hudLeft = mount.querySelector('.hud-left');
    const hudScore = mount.querySelector('.hud-score');
    const hudTimer = mount.querySelector('.hud-timer');
    const bar = mount.querySelector('.quiz-bar > i');
    const slot = mount.querySelector('.q-slot');

    const updateHud = () => {
      hudLeft.textContent = `Question ${Math.min(index + 1, list.length)} of ${list.length}`;
      hudScore.textContent = `${correctCount} correct`;
      bar.style.width = `${(Math.min(index + (answered ? 1 : 0), list.length) / list.length) * 100}%`;
      if (hudTimer) {
        hudTimer.textContent = formatTime(remaining);
        hudTimer.classList.toggle('low', remaining <= 10);
      }
    };

    const tick = () => {
      remaining -= 1;
      if (remaining <= 0) {
        remaining = 0;
        updateHud();
        finish(true);
        return;
      }
      updateHud();
    };

    if (timeLimit) {
      updateHud();
      timer = setInterval(tick, 1000);
      cleanup.push(() => clearInterval(timer));
    }

    const keyHandler = (event) => {
      if (event.target instanceof HTMLInputElement) return;
      if (answered && event.key === 'Enter') {
        event.preventDefault();
        next();
        return;
      }
      if (!answered && /^[1-6]$/.test(event.key)) {
        const buttons = slot.querySelectorAll('.q-answer');
        const button = buttons[Number(event.key) - 1];
        if (button) {
          event.preventDefault();
          button.click();
        }
      }
    };
    document.addEventListener('keydown', keyHandler);
    cleanup.push(() => document.removeEventListener('keydown', keyHandler));

    function renderQuestion() {
      answered = false;
      const q = list[index];
      if (!q) {
        finish(false);
        return;
      }
      updateHud();

      const isChoice = q.kind === 'choice';
      const isNumber = q.kind === 'number';
      const isText = q.kind === 'text';

      slot.innerHTML = `
        <div class="qcard">
          <div class="q-eyebrow">
            <span>${q.unit || game.title}</span>
            ${streak >= 2 ? `<span class="streak">streak ×${streak}</span>` : ''}
          </div>
          <h2 class="q-prompt">${q.prompt}</h2>
          ${q.visual ? `<div class="q-visual">${q.visual}</div>` : ''}
          <div class="q-answer-area"></div>
          <div class="q-feedback-slot"></div>
        </div>`;

      const area = slot.querySelector('.q-answer-area');
      const origin = slot.querySelector('.qcard');

      if (isChoice) {
        const wrap = h('div', { class: 'q-answers', role: 'group', 'aria-label': 'Answer choices' });
        q.options.forEach((option, i) => {
          const btn = h('button', { class: 'q-answer', type: 'button' },
            h('span', { class: 'key' }, LETTERS[i]),
            h('span', { html: escapeOption(option) }));
          btn.addEventListener('click', () => submit(i));
          wrap.append(btn);
        });
        area.append(wrap);
        requestAnimationFrame(() => {
          const prompt = slot.querySelector('.q-prompt');
          if (!prompt) return;
          prompt.setAttribute('tabindex', '-1');
          prompt.focus({ preventScroll: true });
        });
      } else {
        const placeholders = {
          K: 'e.g. 331.15',
          '°C': 'e.g. 25',
          g: 'e.g. 19.0',
          'g/cm³': 'e.g. 2.70',
          'cm³': 'e.g. 25',
          J: 'e.g. 3.06e-19',
          Hz: 'e.g. 4.41e14',
          nm: 'e.g. 680',
          m: 'e.g. 3.3e-34',
          n: 'e.g. 12',
          'e⁻': 'e.g. 10',
          'p⁺': 'e.g. 11',
          charge: 'e.g. -2',
          A: 'e.g. 23',
        };
        const row = h('div', { class: 'q-number-row' });
        const input = h('input', {
          type: 'text',
          id: 'answer-input',
          inputmode: isNumber ? 'decimal' : 'text',
          autocomplete: 'off',
          autocapitalize: 'off',
          spellcheck: 'false',
          placeholder: isNumber ? (placeholders[q.unitLabel] || 'e.g. 3.06e-19') : 'e.g. CaCl2',
          'aria-label': isNumber ? 'Your numeric answer' : 'Your answer',
        });
        const suffix = isNumber && q.unitLabel ? h('span', { class: 'unit-tag' }, q.unitLabel) : null;
        const check = h('button', { class: 'btn btn-primary', type: 'button' }, 'Check');
        row.append(input, ...(suffix ? [suffix] : []), check);
        area.append(row);

        const hint = h('p', { class: 'q-hintline' },
          isNumber ? 'Scientific notation works: 3.06e-19 or 3.06 × 10⁻¹⁹' : 'Type the formula or answer. Subscripts are optional.');
        area.append(hint);

        const doSubmit = () => {
          if (answered) return;
          const raw = input.value.trim();
          if (!raw) {
            input.focus();
            input.classList.add('wrong');
            setTimeout(() => input.classList.remove('wrong'), 350);
            return;
          }
          submit(raw);
        };
        check.addEventListener('click', doSubmit);
        input.addEventListener('keydown', (event) => {
          if (event.key === 'Enter') {
            event.preventDefault();
            doSubmit();
          }
        });
        requestAnimationFrame(() => input.focus({ preventScroll: true }));
      }

      function submit(value) {
        if (answered) return;
        let isCorrect = false;
        let givenDisplay = '';

        if (isChoice) {
          isCorrect = value === q.answer;
          givenDisplay = q.options[value] || '';
          const buttons = area.querySelectorAll('.q-answer');
          buttons.forEach((btn, i) => {
            btn.disabled = true;
            if (i === q.answer) btn.classList.add('correct');
            else if (i === value) btn.classList.add('wrong');
            else btn.classList.add('dim');
          });
        } else if (isNumber) {
          const parsed = parseNum(value);
          if (!Number.isFinite(parsed)) {
            const input = area.querySelector('input');
            input.value = '';
            input.placeholder = 'That is not a number. Try 3.06e-19';
            input.focus();
            return;
          }
          const tol = Math.max(Number(q.tolerance) || 0, Math.abs(q.value) * 1e-9, 1e-9);
          isCorrect = Math.abs(parsed - q.value) <= tol;
          givenDisplay = String(value);
          area.querySelectorAll('input, button').forEach((el) => { el.disabled = true; });
        } else if (isText) {
          const given = formulaKey(value);
          const accepts = (q.accept || []).map((a) => formulaKey(a));
          isCorrect = accepts.includes(given);
          givenDisplay = value;
          area.querySelectorAll('input, button').forEach((el) => { el.disabled = true; });
        }

        answered = true;
        record.push({ unit: q.unit, correct: isCorrect });

        if (isCorrect) {
          correctCount += 1;
          streak += 1;
          bestStreak = Math.max(bestStreak, streak);
        } else {
          streak = 0;
        }
        updateHud();

        const feedback = h('div', { class: `q-feedback${isCorrect ? '' : ' bad'}`, role: 'status' });
        feedback.innerHTML = `
          <div class="fb-head">${isCorrect ? 'Correct' : 'Not quite'}</div>
          <div class="fb-body">
            ${isCorrect ? '' : `<strong>Answer:</strong> ${answerHTML(q, isChoice)}<br>`}
            ${q.explain || ''}
          </div>`;
        slot.querySelector('.q-feedback-slot').replaceChildren(feedback);

        const actions = h('div', { class: 'q-actions' });
        const nextBtn = h('button', { class: 'btn btn-primary btn-arrow', type: 'button' },
          index === list.length - 1 ? 'See results' : 'Next question');
        nextBtn.addEventListener('click', next);
        actions.append(nextBtn);
        slot.querySelector('.qcard').append(actions);
        nextBtn.focus({ preventScroll: true });
        origin.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }

    function answerHTML(q, isChoice) {
      if (isChoice) return escapeOption(q.options[q.answer] || '');
      if (q.kind === 'text') return `<span class="mono">${formulaHTML(q.solution || '')}</span>`;
      return escapeOption(q.solution || String(q.value ?? ''));
    }

    function escapeOption(text) {
      return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }

    function next() {
      if (!answered) return;
      index += 1;
      if (index >= list.length) {
        finish(false);
        return;
      }
      renderQuestion();
    }

    function finish(timedOut) {
      if (timer) clearInterval(timer);
      timer = null;
      document.removeEventListener('keydown', keyHandler);
      const pct = list.length ? (correctCount / list.length) * 100 : 0;
      const usedSeconds = Math.round((Date.now() - startedAt) / 1000);
      const stats = [
        { n: `${correctCount}/${list.length}`, l: 'correct' },
        { n: `${bestStreak}`, l: 'best streak' },
        { n: formatTime(usedSeconds), l: timedOut ? 'time up' : 'time' },
      ];

      let extra = '';
      if (showBreakdown) {
        const map = new Map();
        list.forEach((q, i) => {
          const key = q.unit || 'Mixed';
          if (!map.has(key)) map.set(key, { name: key, correct: 0, total: 0 });
          const row = map.get(key);
          row.total += 1;
          if (record[i]?.correct) row.correct += 1;
        });
        extra = breakdownHTML([...map.values()]);
      }

      if (timedOut) {
        extra = `<p class="q-hintline" style="text-align:center;margin-top:18px">Time ran out with ${list.length - record.length} question${list.length - record.length === 1 ? '' : 's'} unanswered.</p>${extra}`;
      }

      showResults({
        mount,
        gameId,
        pct,
        stats,
        extraHTML: extra,
        difficulty,
        onRetry: begin,
      });
    }

    renderQuestion();
  }

  begin();
  onTeardown(clearRound);
}

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}
