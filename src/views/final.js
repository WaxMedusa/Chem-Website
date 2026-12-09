import { startQuiz } from '../lib/quiz.js';
import { finalExamQuestions, FINAL_EXAM_COUNT } from '../data/banks.js';
import { getBest, overallReadiness } from '../lib/store.js';
import { teardown } from '../lib/lifecycle.js';
import { UNITS } from '../data/units.js';

export function renderFinal(view) {
  const best = getBest('final');
  const readiness = overallReadiness(UNITS);

  const intro = () => {
    view.innerHTML = `
      <div data-accent="violet">
        <div class="crumbs" style="margin-bottom:22px"><a href="#/">Chem Final</a><span>/</span><span>Final exam</span></div>
        <div class="exam-card">
          <h1>The final exam.</h1>
          <p class="lede" style="margin-top:16px;max-width:54ch">${FINAL_EXAM_COUNT} questions from all ${UNITS.length} units. Twelve minutes. A unit-by-unit breakdown when you finish.</p>
          <div class="exam-facts">
            <div class="ef"><span class="n">${FINAL_EXAM_COUNT}</span><span class="l">questions</span></div>
            <div class="ef"><span class="n">12:00</span><span class="l">minutes</span></div>
            <div class="ef"><span class="n">${UNITS.length}</span><span class="l">units covered</span></div>
            <div class="ef"><span class="n">${readiness}%</span><span class="l">your readiness</span></div>
          </div>
          <ul class="exam-list">
            <li>Temperature, conservation of mass, density</li>
            <li>Significant figures and rounding</li>
            <li>Physical vs chemical properties</li>
            <li>Protons, neutrons, electrons, ions, isotopes</li>
            <li>c = λν, E = hν, de Broglie, the EM spectrum</li>
            <li>Fireworks, flame tests and photon energy</li>
            <li>Ionic, polyatomic and covalent naming</li>
            <li>Periodic table families and Rutherford</li>
          </ul>
          <div class="finish-actions" style="justify-content:flex-start;margin-top:28px">
            <button class="btn btn-primary" type="button" id="start-final">Start the exam</button>
            <a class="btn btn-ghost" href="#/games">Warm up with a game</a>
            <a class="btn btn-ghost" href="#/reference">Open the reference</a>
          </div>
          ${best !== null ? `<p class="q-hintline" style="margin-top:18px">Personal best: ${best}%. Each attempt draws a new mix.</p>` : ''}
        </div>
        <div class="end-note"><span>Final exam, ${FINAL_EXAM_COUNT} questions</span><span>Unanswered questions count as missed.</span></div>
      </div>`;

    view.querySelector('#start-final')?.addEventListener('click', start);
  };

  const start = () => {
    view.innerHTML = `
      <div class="game-page" data-accent="violet">
        <button class="back" type="button" id="exit-final" style="background:none;border:0;cursor:pointer;padding:0">Exam overview</button>
        <header class="game-head">
          <div class="eyebrow">Mixed final, all ${UNITS.length} units</div>
          <h1>Final exam</h1>
          <p class="tagline">${FINAL_EXAM_COUNT} questions. Twelve minutes. Read the explanations; they are the review.</p>
        </header>
        <div id="final-slot"></div>
      </div>`;

    view.querySelector('#exit-final')?.addEventListener('click', () => {
      teardown();
      intro();
    });

    startQuiz({
      mount: view.querySelector('#final-slot'),
      gameId: 'final',
      buildQuestions: finalExamQuestions,
      timeLimit: 720,
      showBreakdown: true,
    });
  };

  intro();
}
