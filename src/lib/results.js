/* Shared end-of-round screen for every game. */

import { getBest, recordPlay, saveBest } from './store.js';
import { toast } from './dom.js';
import { gameById } from '../data/units.js';

const RING_R = 58;
const RING_C = 2 * Math.PI * RING_R;

function headingFor(pct) {
  if (pct >= 100) return 'Perfect run.';
  if (pct >= 90) return 'Exam-ready.';
  if (pct >= 75) return 'Solid work.';
  if (pct >= 55) return 'Nearly there.';
  if (pct >= 30) return 'Worth another round.';
  return 'Start with the unit.';
}

function subFor(pct, game) {
  if (pct >= 90) return 'That is the level you want walking into the final. Try a different game or run the mixed exam.';
  if (pct >= 70) return 'You have the ideas. The last points come from the exceptions. Go back over the worked examples and play again.';
  if (pct >= 45) return `Read ${game.unit ? `the Unit ${game.unit} notes` : 'the explanations'} once, then replay. The explanation under each miss is the short version.`;
  return 'Slow down and read the explanations. Then review the unit before the next run.';
}

export function showResults({
  mount,
  gameId,
  pct,
  stats = [],
  extraHTML = '',
  onRetry,
  retryLabel = 'Play again',
  difficulty = 'normal',
}) {
  const game = gameId === 'final'
    ? { title: 'Final exam', unit: null }
    : (gameById(gameId) || { title: 'Round', unit: 1 });
  const rounded = Math.max(0, Math.min(100, Math.round(pct)));
  const isBest = saveBest(gameId, rounded, difficulty);
  recordPlay(gameId);
  const best = getBest(gameId, difficulty);
  window.dispatchEvent(new CustomEvent('chem:progress'));

  if (isBest && rounded > 0) toast('New personal best');

  const scoreStats = stats.length
    ? stats
    : [
      { n: `${rounded}%`, l: 'score' },
      { n: `${best}%`, l: 'personal best' },
    ];

  mount.innerHTML = `
    <div class="finish">
      <div class="ring" aria-hidden="true">
        <svg viewBox="0 0 132 132">
          <circle class="track" cx="66" cy="66" r="${RING_R}"></circle>
          <circle class="val" cx="66" cy="66" r="${RING_R}"
            stroke-dasharray="${RING_C.toFixed(1)}"
            stroke-dashoffset="${RING_C.toFixed(1)}"></circle>
        </svg>
        <div class="label">${rounded}%<small>score</small></div>
      </div>
      <h2>${headingFor(rounded)}</h2>
      <p class="finish-sub">${subFor(rounded, game)}</p>
      <div class="finish-stats">
        ${scoreStats.map((s) => `<div class="fs"><span class="n">${s.n}</span><span class="l">${s.l}</span></div>`).join('')}
        <div class="fs"><span class="n">${best}%</span><span class="l">${difficulty === 'hard' ? 'hard best' : 'best'}</span></div>
      </div>
      ${extraHTML}
      <div class="finish-actions">
        ${onRetry ? `<button class="btn btn-primary btn-arrow" id="retry-round">${retryLabel}</button>` : ''}
        <a class="btn btn-ghost" href="#/games">All games</a>
        ${game.unit ? `<a class="btn btn-ghost" href="#/unit/${game.unit}">Review unit ${game.unit}</a>` : '<a class="btn btn-ghost" href="#/final" data-rerender>Exam overview</a>'}
      </div>
    </div>`;

  const ring = mount.querySelector('.ring .val');
  requestAnimationFrame(() => {
    setTimeout(() => {
      if (ring) ring.setAttribute('stroke-dashoffset', String(RING_C * (1 - rounded / 100)));
    }, 60);
  });

  const retry = mount.querySelector('#retry-round');
  if (retry && onRetry) retry.addEventListener('click', () => onRetry());

  mount.querySelector('[data-rerender]')?.addEventListener('click', (event) => {
    event.preventDefault();
    if (location.hash === '#/final') window.dispatchEvent(new Event('hashchange'));
    else location.hash = '#/final';
  });

  const focusTarget = mount.querySelector('h2');
  if (focusTarget) {
    focusTarget.setAttribute('tabindex', '-1');
    focusTarget.focus({ preventScroll: true });
  }
}

export function breakdownHTML(rows) {
  if (!rows.length) return '';
  return `
    <div class="breakdown">
      ${rows.map((row) => `
        <div class="breakdown-row">
          <span class="bd-name">${row.name}</span>
          <span class="bd-bar"><i style="width:${row.total ? (row.correct / row.total) * 100 : 0}%"></i></span>
          <span class="bd-score">${row.correct}/${row.total}</span>
        </div>`).join('')}
    </div>`;
}
