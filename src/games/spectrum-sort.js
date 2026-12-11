import { VISIBLE, EM_ORDER_LONG_TO_SHORT, bandFor } from '../data/spectrum.js';
import { shuffle } from '../lib/dom.js';
import { drawIds } from '../lib/pool.js';
import { showResults } from '../lib/results.js';

const emItems = (keys = EM_ORDER_LONG_TO_SHORT) => keys.map((key) => {
  const band = bandFor(key);
  return {
    key,
    label: band.label,
    meta: band.short,
    color: band.key === 'visible' ? 'linear-gradient(90deg,#7c3aed,#16a34a,#dc2626)' : band.color,
  };
});

const visibleItems = () => VISIBLE.map((v) => ({ key: v.name, label: v.name, meta: v.range, color: v.hex }));
const VISIBLE_LONG_TO_SHORT = VISIBLE.map((v) => v.name);
const VISIBLE_SHORT_TO_LONG = [...VISIBLE_LONG_TO_SHORT].reverse();
const SHORT_TO_LONG = [...EM_ORDER_LONG_TO_SHORT].reverse();

export const SPECTRUM_ROUNDS = [
  {
    prompt: 'Order the EM bands from lowest to highest frequency.',
    hint: 'Lowest frequency = longest wavelength. Start at the radio end.',
    order: EM_ORDER_LONG_TO_SHORT,
    items: emItems(),
    answerLine: 'radio → microwave → infrared → visible → UV → X-ray → gamma',
  },
  {
    prompt: 'Order the visible colors from longest to shortest wavelength.',
    hint: 'Red is about 700 nm; violet is about 400 nm.',
    order: VISIBLE_LONG_TO_SHORT,
    items: visibleItems(),
    answerLine: 'red → orange → yellow → green → blue → violet',
  },
  {
    prompt: 'Order the EM bands from highest to lowest frequency.',
    hint: 'Highest frequency = shortest wavelength. Start at the gamma end.',
    order: SHORT_TO_LONG,
    items: emItems(),
    answerLine: 'gamma → X-ray → UV → visible → infrared → microwave → radio',
  },
  {
    prompt: 'Order the visible colors from shortest to longest wavelength.',
    hint: 'Violet is about 400 nm; red is about 700 nm.',
    order: VISIBLE_SHORT_TO_LONG,
    items: visibleItems(),
    answerLine: 'violet → blue → green → yellow → orange → red',
  },
  {
    prompt: 'Order these bands by increasing energy per photon.',
    hint: 'Higher frequency means higher photon energy.',
    order: ['radio', 'ir', 'visible', 'uv'],
    items: emItems(['radio', 'ir', 'visible', 'uv']),
    answerLine: 'radio → infrared → visible → ultraviolet',
  },
  {
    prompt: 'Order these bands by decreasing energy per photon.',
    hint: 'Gamma rays carry the most energy per photon.',
    order: ['gamma', 'xray', 'visible', 'ir'],
    items: emItems(['gamma', 'xray', 'visible', 'ir']),
    answerLine: 'gamma → X-ray → visible → infrared',
  },
];

export const HARD_SPECTRUM_ROUNDS = [
  {
    prompt: 'Order the EM bands from shortest to longest wavelength.',
    hint: '',
    order: SHORT_TO_LONG,
    items: emItems(),
    answerLine: 'gamma → X-ray → UV → visible → infrared → microwave → radio',
  },
  {
    prompt: 'Order these bands from highest to lowest energy per photon.',
    hint: '',
    order: ['gamma', 'xray', 'uv', 'visible', 'ir'],
    items: emItems(['gamma', 'xray', 'uv', 'visible', 'ir']),
    answerLine: 'gamma → X-ray → UV → visible → infrared',
  },
  {
    prompt: 'Order these bands by increasing wavelength.',
    hint: '',
    order: ['xray', 'uv', 'visible', 'ir', 'micro'],
    items: emItems(['xray', 'uv', 'visible', 'ir', 'micro']),
    answerLine: 'X-ray → UV → visible → infrared → microwave',
  },
  {
    prompt: 'Order the visible colors from lowest to highest energy per photon.',
    hint: '',
    order: VISIBLE_LONG_TO_SHORT,
    items: visibleItems(),
    answerLine: 'red → orange → yellow → green → blue → violet',
  },
  {
    prompt: 'Order these bands by decreasing frequency.',
    hint: '',
    order: ['gamma', 'uv', 'visible', 'ir', 'radio'],
    items: emItems(['gamma', 'uv', 'visible', 'ir', 'radio']),
    answerLine: 'gamma → UV → visible → infrared → radio',
  },
  {
    prompt: 'Order these bands by increasing energy per photon.',
    hint: '',
    order: ['radio', 'micro', 'ir', 'visible', 'uv', 'xray'],
    items: emItems(['radio', 'micro', 'ir', 'visible', 'uv', 'xray']),
    answerLine: 'radio → microwave → infrared → visible → UV → X-ray',
  },
];

export function mountSpectrumSort(root, { difficulty = 'normal' } = {}) {
  const hard = difficulty === 'hard';
  const roundPool = hard ? HARD_SPECTRUM_ROUNDS : SPECTRUM_ROUNDS;
  const ids = drawIds(hard ? 'spectrum:hard' : 'spectrum', roundPool.map((_, i) => i), hard ? 3 : 2);
  const rounds = ids.map((i) => roundPool[i]);
  const penalty = hard ? 10 : 8;

  let roundIndex = 0;
  let placed = [];
  let pool = [];
  let mistakes = 0;
  let roundDone = false;

  const startRound = () => {
    roundDone = false;
    placed = [];
    pool = shuffle(rounds[roundIndex].items);
    render();
  };

  const render = () => {
    const round = rounds[roundIndex];
    const placedKeys = new Set(placed);
    pool = pool.filter((item) => !placedKeys.has(item.key));

    root.innerHTML = `
      <div class="quiz" data-accent="violet">
        <div class="quiz-hud">
          <span class="hud-left">Ordering ${roundIndex + 1} of ${rounds.length}</span>
          <span class="hud-right"><span class="hud-score">${mistakes} mistake${mistakes === 1 ? '' : 's'}</span></span>
        </div>
        <div class="quiz-bar"><i style="width:${(placed.length / round.order.length) * 100}%"></i></div>
        <div class="qcard">
          <div class="q-eyebrow">Spectrum Sort</div>
          <h2 class="q-prompt">${round.prompt}</h2>
          ${round.hint ? `<p class="q-hintline" style="margin-top:8px">${round.hint}</p>` : ''}

          <div class="order-slots" style="margin-top:20px" aria-label="Your order">
            ${round.order.map((key, i) => {
              const item = placed[i] ? round.items.find((x) => x.key === placed[i]) : null;
              return item
                ? `<span class="order-slot"><span class="n">${i + 1}</span><i style="width:8px;height:8px;border-radius:50%;background:${item.color};display:inline-block"></i>${item.label}</span>`
                : `<span class="order-slot empty" aria-label="Position ${i + 1}, ${i === placed.length ? 'next' : 'empty'}"><span class="n">${i + 1}</span>${i === placed.length ? 'next' : 'empty'}</span>`;
            }).join('')}
          </div>

          <div class="order-pool">
            ${pool.map((item) => `
              <button class="order-chip" type="button" data-key="${item.key}">
                <i style="width:8px;height:8px;border-radius:50%;background:${item.color};display:inline-block;margin-right:7px"></i>${item.label}
              </button>`).join('') || '<span class="q-hintline">All placed.</span>'}
          </div>

          <div class="order-progress">
            <span>${placed.length} / ${round.order.length} placed</span>
            <span id="ss-mistakes">${mistakes} mistake${mistakes === 1 ? '' : 's'}</span>
          </div>

          <div class="q-feedback-slot">
            ${roundDone ? `
              <div class="q-feedback">
                <div class="fb-head">Round complete</div>
                <div class="fb-body">${round.answerLine}</div>
              </div>` : ''}
          </div>

          ${roundDone ? `<div class="q-actions"><button class="btn btn-primary btn-arrow" type="button" id="ss-next">${roundIndex === rounds.length - 1 ? 'See results' : 'Next ordering'}</button></div>` : ''}
        </div>
      </div>`;

    root.querySelectorAll('.order-chip').forEach((chip) => {
      chip.addEventListener('click', () => pick(chip));
    });

    root.querySelector('#ss-next')?.addEventListener('click', () => {
      if (roundIndex === rounds.length - 1) finish();
      else {
        roundIndex += 1;
        startRound();
      }
    });
  };

  const pick = (chip) => {
    if (roundDone) return;
    const round = rounds[roundIndex];
    const expected = round.order[placed.length];
    if (chip.dataset.key === expected) {
      placed.push(chip.dataset.key);
      if (placed.length === round.order.length) roundDone = true;
      render();
    } else {
      mistakes += 1;
      chip.classList.add('wrong');
      setTimeout(() => chip.classList.remove('wrong'), 400);
      const counter = root.querySelector('#ss-mistakes');
      if (counter) counter.textContent = `${mistakes} mistake${mistakes === 1 ? '' : 's'}`;
      const hud = root.querySelector('.hud-score');
      if (hud) hud.textContent = `${mistakes} mistake${mistakes === 1 ? '' : 's'}`;
    }
  };

  const finish = () => {
    const pct = Math.max(0, 100 - mistakes * penalty);
    showResults({
      mount: root,
      gameId: 'spectrum',
      pct,
      difficulty,
      stats: [
        { n: `${mistakes}`, l: 'mistakes' },
        { n: `${rounds.length}`, l: 'orderings' },
      ],
      onRetry: () => {
        roundIndex = 0;
        mistakes = 0;
        mountSpectrumSort(root, { difficulty });
      },
    });
  };

  startRound();
}
