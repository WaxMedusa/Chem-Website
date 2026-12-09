import { gameById, unitByNum } from '../data/units.js';
import { getBest } from '../lib/store.js';
import { mountGame } from '../games/index.js';

const PAD = (n) => String(n).padStart(2, '0');

export function renderGame(view, id) {
  const game = gameById(id);
  if (!game) return false;
  const unit = unitByNum(game.unit);
  const best = getBest(id);
  const mode = game.id === 'thermal' ? '75-second sprint' : game.mode === 'quiz' ? 'Quiz round' : 'Interactive';

  view.innerHTML = `
    <div class="game-page" data-game="${game.id}" data-accent="${game.accent}">
      <a class="back" href="#/games">All games</a>
      <header class="game-head">
        <div class="eyebrow">Game ${PAD(game.num)}, Unit ${PAD(unit.num)}: ${unit.title}</div>
        <h1>${game.title}</h1>
        <p class="tagline">${game.tagline}</p>
        <div class="meta-row">
          <span class="badge accent">${mode}</span>
          <span class="badge">${best === null ? 'No score yet' : `Best ${best}%`}</span>
          <a class="badge" href="#/unit/${unit.num}">Read Unit ${unit.num}</a>
        </div>
      </header>
      <div id="game-slot"></div>
    </div>`;

  const slot = view.querySelector('#game-slot');
  try {
    mountGame(id, slot);
  } catch (error) {
    console.error(error);
    slot.innerHTML = `<div class="card"><h3 class="card-title">That game did not load.</h3><p class="muted" style="margin-top:8px">Try reloading the page, or pick another game.</p><a class="btn btn-sm" href="#/games" style="margin-top:14px">Back to games</a></div>`;
  }
  return true;
}
