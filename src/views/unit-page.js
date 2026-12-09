import { unitByNum, gamesForUnit, UNITS, GAMES } from '../data/units.js';
import { isStudied, setStudied, unitReadiness } from '../lib/store.js';
import { gameCardHTML } from './partials.js';
import * as unit1 from './units/unit1.js';
import * as unit2 from './units/unit2.js';
import * as unit3 from './units/unit3.js';
import * as unit4 from './units/unit4.js';
import * as unit5 from './units/unit5.js';
import * as unit6 from './units/unit6.js';
import * as unit7 from './units/unit7.js';
import * as unit8 from './units/unit8.js';

const MODULES = { 1: unit1, 2: unit2, 3: unit3, 4: unit4, 5: unit5, 6: unit6, 7: unit7, 8: unit8 };

const pad = (n) => String(n).padStart(2, '0');

export function renderUnit(view, num) {
  const unit = unitByNum(num);
  const mod = MODULES[unit?.num];
  if (!unit || !mod) return false;

  const games = gamesForUnit(unit.num);
  let progress = unitReadiness(unit.num, unit.games);
  const prev = unitByNum(unit.num - 1);
  const next = unitByNum(unit.num + 1);

  view.innerHTML = `
    <div class="unit-page" data-accent="${unit.accent}">
      <nav class="unit-switch" aria-label="Units">
        ${UNITS.map((u) => `<a href="#/unit/${u.num}" class="${u.num === unit.num ? 'active' : ''}" data-accent="${u.accent}">${pad(u.num)} ${u.title}</a>`).join('')}
      </nav>

      <header class="unit-hero">
        <span class="ghost" aria-hidden="true">${pad(unit.num)}</span>
        <div class="eyebrow">Unit ${pad(unit.num)}: ${unit.kicker}</div>
        <h1>${unit.title}</h1>
        <p class="u-lede">${unit.summary}</p>
        <div class="u-meta">
          <span class="badge accent">${games.length} game${games.length === 1 ? '' : 's'}</span>
          <span class="badge">${unit.topics}</span>
        </div>
        <div class="u-actions">
          <button class="study-toggle" id="study-toggle" type="button">
            <span class="tick" aria-hidden="true">✓</span>
            <span class="label">Mark as studied</span>
          </button>
          <a class="btn btn-sm" href="#/game/${games[0].id}">Practise this unit</a>
        </div>
        <div class="unit-progress">
          <span class="up-label">readiness</span>
          <span class="meter"><i id="unit-meter" style="width:${progress}%"></i></span>
          <span class="up-label" id="unit-pct">${progress}%</span>
        </div>
      </header>
      <div class="unit-rail"></div>

      ${mod.body}

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Games for this unit</h2>
          </div>
          <a class="btn btn-sm btn-ghost" href="#/games">All ${GAMES.length} games</a>
        </div>
        <div class="grid grid-3">
          ${games.map(gameCardHTML).join('')}
        </div>
      </section>

      <nav class="pager" aria-label="Unit navigation">
        ${prev ? `<a href="#/unit/${prev.num}"><span class="p-kicker">Previous</span><span class="p-title">Unit ${pad(prev.num)}, ${prev.title}</span></a>` : '<span></span>'}
        ${next ? `<a class="right" href="#/unit/${next.num}"><span class="p-kicker">Next</span><span class="p-title">Unit ${pad(next.num)}, ${next.title}</span></a>` : `<a class="right" href="#/final"><span class="p-kicker">Next</span><span class="p-title">The mixed final exam</span></a>`}
      </nav>

      <div class="end-note">
        <span>Unit ${pad(unit.num)} of ${pad(UNITS.length)}</span>
        <span>Chem Final study notes</span>
      </div>
    </div>`;

  try {
    mod.init?.(view);
  } catch (error) {
    console.error('Unit init failed', error);
  }

  const toggle = view.querySelector('#study-toggle');
  const label = toggle?.querySelector('.label');
  const meter = view.querySelector('#unit-meter');
  const pct = view.querySelector('#unit-pct');

  const paint = () => {
    const done = isStudied(unit.num);
    progress = unitReadiness(unit.num, unit.games);
    toggle?.classList.toggle('done', done);
    if (label) label.textContent = done ? 'Marked as studied' : 'Mark as studied';
    if (meter) meter.style.width = `${progress}%`;
    if (pct) pct.textContent = `${progress}%`;
  };

  toggle?.addEventListener('click', () => {
    setStudied(unit.num, !isStudied(unit.num));
    paint();
    window.dispatchEvent(new CustomEvent('chem:progress'));
  });

  paint();
  return true;
}
