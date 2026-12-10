import { GAMES, UNITS } from '../data/units.js';
import { FINAL_EXAM_COUNT } from '../data/banks.js';
import { bestAny } from '../lib/store.js';
import { gameCardHTML } from './partials.js';

export function renderGames(view) {
  const played = GAMES.filter((g) => bestAny(g.id) !== null).length;
  const scores = GAMES.map((g) => bestAny(g.id)).filter((s) => s !== null);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  view.innerHTML = `
    <div data-accent="violet">
      <header class="page-head">
        <div class="ph-copy">
          <div class="crumbs"><a href="#/">Chem Final</a><span>/</span><span>Games</span></div>
          <h1>Games.</h1>
          <p class="ph-lede">${GAMES.length} short games, one per idea. Each round shows the answer and the rule behind it, so a wrong answer still moves you forward. Every game has a Hard mode.</p>
        </div>
        <div class="ph-side">
          <span class="badge">${played} of ${GAMES.length} played</span>
          <span class="badge accent">average best ${avg}%</span>
        </div>
      </header>

      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:26px">
        <div>
          <div class="card-kicker">When you have warmed up</div>
          <p class="muted" style="margin-top:5px;font-size:.84rem">A mixed ${FINAL_EXAM_COUNT}-question exam across all ${UNITS.length} units. You get a breakdown by unit at the end.</p>
        </div>
        <div class="row row-wrap gap-row">
          <button class="btn btn-sm" type="button" id="random-game">Random game</button>
          <a class="btn btn-sm btn-primary" href="#/final">Final exam</a>
        </div>
      </div>

      <div class="games-toolbar" role="group" aria-label="Filter games by unit">
        <button class="chip active" type="button" data-filter="all">All ${GAMES.length}</button>
        ${UNITS.map((u) => `<button class="chip" type="button" data-filter="${u.num}" data-accent="${u.accent}">${String(u.num).padStart(2, '0')} ${u.title}</button>`).join('')}
      </div>

      <div class="games-hub-grid" id="games-grid">
        ${GAMES.map((g) => `<div data-unit="${g.unit}">${gameCardHTML(g)}</div>`).join('')}
      </div>

      <div class="end-note">
        <span>${GAMES.length} games, ${UNITS.length} units</span>
        <span>Scores saved in this browser.</span>
      </div>
    </div>`;

  const buttons = [...view.querySelectorAll('[data-filter]')];
  const cards = [...view.querySelectorAll('#games-grid [data-unit]')];

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      buttons.forEach((b) => b.classList.toggle('active', b === btn));
      const filter = btn.dataset.filter;
      cards.forEach((card) => {
        const visible = filter === 'all' || card.dataset.unit === filter;
        card.style.display = visible ? '' : 'none';
      });
    });
  });

  view.querySelector('#random-game')?.addEventListener('click', () => {
    const visible = cards.filter((card) => card.style.display !== 'none');
    const pool = visible.length ? visible : cards;
    const choice = pool[Math.floor(Math.random() * pool.length)];
    const link = choice.querySelector('a.game-card');
    if (link) location.hash = link.getAttribute('href');
  });
}
