import { gameById, unitByNum } from '../data/units.js';
import { getBest, getDifficulty, setDifficulty } from '../lib/store.js';
import { mountGame } from '../games/index.js';
import { teardown } from '../lib/lifecycle.js';

const PAD = (n) => String(n).padStart(2, '0');

export function renderGame(view, id) {
  const game = gameById(id);
  if (!game) return false;
  const unit = unitByNum(game.unit);
  const difficulty = getDifficulty(id);
  const hard = difficulty === 'hard';
  const best = getBest(id, difficulty);
  const mode = game.id === 'thermal'
    ? (hard ? '50-second sprint' : '75-second sprint')
    : game.mode === 'quiz' ? 'Quiz round' : 'Interactive';

  view.innerHTML = `
    <div class="game-page" data-game="${game.id}" data-accent="${game.accent}" data-difficulty="${difficulty}">
      <a class="back" href="#/games">All games</a>
      <header class="game-head">
        <div class="eyebrow">Game ${PAD(game.num)}, Unit ${PAD(unit.num)}: ${unit.title}</div>
        <h1>${game.title}</h1>
        <p class="tagline">${game.tagline}</p>
        <div class="meta-row">
          <span class="mode-switch" role="group" aria-label="Difficulty">
            <button class="chip${hard ? '' : ' active'}" type="button" data-mode="normal" aria-pressed="${!hard}">Normal</button>
            <button class="chip${hard ? ' active' : ''}" type="button" data-mode="hard" aria-pressed="${hard}">Hard</button>
          </span>
          <span class="badge accent">${mode}</span>
          <span class="badge">${best === null ? 'No score yet' : `Best ${best}%`}</span>
          ${!hard && getBest(id, 'hard') !== null ? `<span class="badge">Hard best ${getBest(id, 'hard')}%</span>` : ''}
          <a class="badge" href="#/unit/${unit.num}">Read Unit ${unit.num}</a>
        </div>
      </header>
      <div id="game-slot"></div>
    </div>`;

  view.querySelectorAll('[data-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (btn.dataset.mode === difficulty) return;
      const mode = btn.dataset.mode;
      setDifficulty(id, mode);
      teardown();
      renderGame(view, id);
      view.querySelector(`[data-mode="${mode}"]`)?.focus({ preventScroll: true });
    });
  });

  const slot = view.querySelector('#game-slot');
  try {
    mountGame(id, slot, difficulty);
  } catch (error) {
    console.error(error);
    slot.innerHTML = `<div class="card"><h3 class="card-title">That game did not load.</h3><p class="muted" style="margin-top:8px">Try reloading the page, or pick another game.</p><a class="btn btn-sm" href="#/games" style="margin-top:14px">Back to games</a></div>`;
  }
  return true;
}
