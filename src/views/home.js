import { UNITS, GAMES, gamesForUnit } from '../data/units.js';
import { ELEMENTS, BY_SYMBOL } from '../data/elements.js';
import { PREFIXES } from '../data/compounds.js';
import { FINAL_EXAM_COUNT } from '../data/banks.js';
import { getBest, unitReadiness, overallReadiness } from '../lib/store.js';
import { gameCardHTML, unitCardHTML } from './partials.js';

const UNIT_COUNT = UNITS.length;
const GAME_COUNT = GAMES.length;
const ELEMENT_COUNT = ELEMENTS.length;
const OXYGEN = BY_SYMBOL.O;

export function renderHome(view) {
  const readiness = overallReadiness(UNITS);
  const featuredIds = new Set(['thermal', 'sigfig', 'atom', 'photon', 'forge', 'group']);
  const featured = GAMES.filter((game) => featuredIds.has(game.id));
  const finalBest = getBest('final');

  view.innerHTML = `
    <div class="home" data-accent="violet">
      <section class="hero">
        <div class="hero-grid">
          <div class="hero-copy">
            <h1 class="hero-title">Chem final,<span class="line-2"><em>marked up.</em></span></h1>
            <p class="hero-lede">${UNIT_COUNT} units of notes and worked examples, plus ${GAME_COUNT} short games. Every answer shows the rule, so a miss sends you back to the right line.</p>
            <div class="hero-actions">
              <a class="btn btn-primary" href="#/unit/1">Start with Unit 1</a>
              <a class="btn" href="#/games">Open the games</a>
              <a class="btn btn-ghost" href="#/final">Take the final</a>
            </div>
            <p class="hero-note">No account. Progress stays in this browser.</p>
          </div>
          <figure class="hero-panel">
            <div class="hp-head"><span>Visible spectrum</span><span>550 nm</span></div>
            <div class="hp-spectrum">
              <div class="hp-bar"></div>
              <div class="hp-ticks"><span>400 nm</span><span>450</span><span>500</span><span>550</span><span>600</span><span>650</span><span>700 nm</span></div>
            </div>
            <div class="hp-readout">
              <div class="hp-cell"><span class="k">wavelength λ</span><span class="v">550 <em>nm</em></span></div>
              <div class="hp-cell"><span class="k">frequency ν</span><span class="v">5.45 × 10¹⁴ <em>Hz</em></span></div>
              <div class="hp-cell"><span class="k">photon energy</span><span class="v">3.61 × 10⁻¹⁹ <em>J</em></span></div>
              <div class="hp-cell"><span class="k">color</span><span class="v">green</span></div>
            </div>
            <figcaption class="hp-foot"><span>c = λν and E = hν</span><span>Figure 1</span></figcaption>
          </figure>
        </div>
        <div class="stat-strip">
          <div class="stat"><span class="n">${String(UNIT_COUNT).padStart(2, '0')}</span><span class="l">units</span></div>
          <div class="stat"><span class="n">${String(GAME_COUNT).padStart(2, '0')}</span><span class="l">games</span></div>
          <div class="stat"><span class="n">${ELEMENT_COUNT}</span><span class="l">elements</span></div>
          <div class="stat"><span class="n">${FINAL_EXAM_COUNT}</span><span class="l">exam questions</span></div>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">${UNIT_COUNT} units. One exam.</h2>
          </div>
          <span class="badge">${readiness}% overall readiness</span>
        </div>
        <div class="home-grid-units">
          ${UNITS.map((u) => unitCardHTML(u, unitReadiness(u.num, u.games))).join('')}
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">Three pages to start with.</h2>
          </div>
        </div>
        <div class="feature-strip">
          <a class="feature-card wide" href="#/unit/5" data-accent="violet">
            <div class="fc-top"><span class="card-kicker">Unit 05, Light and energy</span><span class="badge accent">${gamesForUnit(5).length} games</span></div>
            <div class="fc-spectrum" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            <p class="fc-caption">Flame tests, left to right: lithium, sodium, barium, copper.</p>
            <h3>Why fireworks have colors.</h3>
            <p>Follow a photon from wavelength to energy, then match each metal salt to its flame.</p>
            <span class="fc-link">Open Unit 5</span>
          </a>
          <a class="feature-card" href="#/unit/7" data-accent="cyan">
            <div class="fc-top"><span class="card-kicker">Unit 07, Periodic table</span><span class="badge accent">${ELEMENT_COUNT} elements</span></div>
            <div class="fc-element" aria-hidden="true">
              <span class="z">${OXYGEN.z}</span>
              <strong>${OXYGEN.sym}</strong>
              <span>${OXYGEN.name}</span>
            </div>
            <h3>The table, by family.</h3>
            <p>Every named family, the full table, and a hunt to make the positions stick.</p>
            <span class="fc-link">Open Unit 7</span>
          </a>
          <a class="feature-card" href="#/unit/6" data-accent="rose">
            <div class="fc-top"><span class="card-kicker">Unit 06, Nomenclature</span><span class="badge accent">Naming</span></div>
            <div class="fc-formula" aria-hidden="true"><strong>Fe₂O₃</strong><span>iron(III) oxide</span></div>
            <h3>Name it both ways.</h3>
            <p>Type a name or a formula into the converter, then check the ${PREFIXES.length} prefixes and the polyatomic ions.</p>
            <span class="fc-link">Open Unit 6</span>
          </a>
        </div>
      </section>

      <section class="section">
        <div class="section-head">
          <div>
            <h2 class="section-title">${featured.length} games worth a first run</h2>
          </div>
          <a class="btn btn-sm btn-ghost" href="#/games">See all ${GAME_COUNT} games</a>
        </div>
        <div class="grid grid-3">
          ${featured.map(gameCardHTML).join('')}
        </div>
      </section>

      <section class="section">
        <div class="split">
          <div>
            <h2 class="section-title">Every sheet in one place.</h2>
            <p class="lede" style="margin-top:14px;max-width:48ch">Every equation, constant, ion and prefix on one printable page. The spectrum and periodic table are interactive.</p>
            <a class="btn" href="#/reference" style="margin-top:20px">Open the reference</a>
          </div>
          <div class="card">
            <div class="card-kicker">On the sheet</div>
            <div class="grid grid-2" style="gap:8px;margin-top:12px">
              <div class="concept"><h4>Density</h4><span class="ex">d = m / V</span></div>
              <div class="concept"><h4>Light</h4><span class="ex">c = λν</span></div>
              <div class="concept"><h4>Photon</h4><span class="ex">E = hν = hc/λ</span></div>
              <div class="concept"><h4>Matter wave</h4><span class="ex">λ = h / (mv)</span></div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="exam-card home-exam" data-accent="violet">
          <div>
            <h2 class="section-title">${FINAL_EXAM_COUNT} questions across ${UNIT_COUNT} units.</h2>
            <p class="lede" style="margin-top:12px;max-width:50ch">Twelve minutes, a fresh mix each attempt, and a score breakdown by unit when you finish.</p>
            <div class="row row-wrap gap-row" style="margin-top:20px">
              <a class="btn btn-primary" href="#/final">${finalBest === null ? 'Start the final' : `Retake the final (best ${finalBest}%)`}</a>
              <a class="btn btn-ghost" href="#/games">Practise first</a>
            </div>
          </div>
          <div class="exam-docket">
            <div class="row row-between"><span>Questions</span><span>${FINAL_EXAM_COUNT}</span></div>
            <div class="row row-between"><span>Time</span><span>12:00</span></div>
            <div class="row row-between"><span>Units</span><span>${UNIT_COUNT}</span></div>
            <div class="row row-between"><span>Breakdown</span><span>Included</span></div>
          </div>
        </div>
      </section>

      <div class="end-note">
        <span>Chem Final study notes</span>
        <span>Progress saved in this browser.</span>
      </div>
    </div>`;
}
