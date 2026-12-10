import { PREFIX_MATCH_PAIRS } from '../data/compounds.js';
import { shuffle } from '../lib/dom.js';
import { drawIds } from '../lib/pool.js';
import { showResults } from '../lib/results.js';
import { onTeardown } from '../lib/lifecycle.js';

const LAST_KEY = 'chemfinal.prefix.last.v1';
let fallbackLast = {};

function readLast() {
  try {
    const raw = localStorage.getItem(LAST_KEY);
    const data = raw ? JSON.parse(raw) : null;
    return data && typeof data === 'object' ? data : {};
  } catch {
    return fallbackLast;
  }
}

function saveLast(mode, list) {
  try {
    const data = readLast();
    data[mode] = list;
    localStorage.setItem(LAST_KEY, JSON.stringify(data));
  } catch {
    fallbackLast = { ...fallbackLast, [mode]: list };
  }
}

/** Draw one round and keep it disjoint from the previous round of the same mode. */
export function drawPrefixPairs(difficulty = 'normal') {
  const hard = difficulty === 'hard';
  const mode = hard ? 'hard' : 'normal';
  const count = hard ? 10 : 8;
  const ids = drawIds(
    hard ? 'prefix-match:hard' : 'prefix-match',
    PREFIX_MATCH_PAIRS.map((_, i) => i),
    count,
  );
  const last = new Set(readLast()[mode] || []);
  let chosen = ids;

  if (chosen.some((id) => last.has(id))) {
    const kept = new Set(chosen);
    const spare = PREFIX_MATCH_PAIRS.map((_, i) => i).filter((i) => !last.has(i) && !kept.has(i));
    chosen = chosen.map((id) => {
      if (!last.has(id)) return id;
      const next = spare.shift();
      return next === undefined ? id : next;
    });
  }

  saveLast(mode, chosen);
  return chosen.map((i) => PREFIX_MATCH_PAIRS[i]);
}

export function resetPrefixMatch() {
  fallbackLast = {};
  try {
    localStorage.removeItem(LAST_KEY);
  } catch {
    /* storage can be unavailable; the fallback is already clear */
  }
}

export function mountPrefixMatch(root, { difficulty = 'normal' } = {}) {
  const hard = difficulty === 'hard';
  const pairs = drawPrefixPairs(difficulty);
  const deck = shuffle(pairs.flatMap((p, i) => [
    { uid: `n${i}`, pair: i, face: String(p.n), kind: 'number', alt: `${p.n}` },
    { uid: `p${i}`, pair: i, face: p.prefix.replace('-', ''), kind: 'prefix', alt: p.prefix },
  ]));

  const totalPairs = pairs.length;
  const prefixNames = PREFIX_MATCH_PAIRS.map((p) => {
    const word = p.prefix.replace('-', '');
    return word.charAt(0).toUpperCase() + word.slice(1);
  }).join(', ');
  let flipped = [];
  let matched = new Set();
  let moves = 0;
  let misses = 0;
  let locked = false;
  let finished = false;
  let seconds = 0;
  const timeouts = new Set();

  const start = Date.now();
  const timer = setInterval(() => {
    seconds = Math.floor((Date.now() - start) / 1000);
    const el = root.querySelector('#mem-time');
    if (el) el.textContent = formatTime(seconds);
  }, 1000);

  const clearAll = () => {
    clearInterval(timer);
    for (const id of timeouts) clearTimeout(id);
    timeouts.clear();
  };
  onTeardown(clearAll);

  root.innerHTML = `
    <div class="quiz" data-accent="rose">
      <div class="quiz-hud">
        <span class="hud-left">Prefix Match, ${totalPairs} pairs</span>
        <span class="hud-right"><span class="hud-score" id="mem-pairs">0 / ${totalPairs} pairs</span></span>
      </div>
      <div class="quiz-bar"><i id="mem-bar" style="width:0%"></i></div>
      <div class="qcard">
        <div class="q-eyebrow">Covalent prefixes</div>
        <h2 class="q-prompt">Pair every number with its prefix.</h2>
        <p class="q-hintline" style="margin-top:8px">${hard ? 'One flip reveals two cards.' : `${prefixNames}. One flip reveals two cards.`}</p>
        <div class="memory-grid" id="mem-grid">
          ${deck.map((card) => `
            <button class="mem-card" type="button" data-uid="${card.uid}" aria-label="Hidden card" aria-pressed="false">
              <span class="mem-inner">
                <span class="mem-face mem-back">?</span>
                <span class="mem-face mem-front">${card.face}</span>
              </span>
            </button>`).join('')}
        </div>
        <div class="memory-hud">
          <span><span id="mem-moves">0</span> moves</span>
          <span><span id="mem-misses">0</span> misses</span>
          <span>time <span id="mem-time">0:00</span></span>
        </div>
        <div class="q-feedback-slot"></div>
      </div>
    </div>`;

  const grid = root.querySelector('#mem-grid');
  const pairsOut = root.querySelector('#mem-pairs');
  const movesOut = root.querySelector('#mem-moves');
  const missesOut = root.querySelector('#mem-misses');
  const bar = root.querySelector('#mem-bar');

  const refresh = () => {
    pairsOut.textContent = `${matched.size} / ${totalPairs} pairs`;
    movesOut.textContent = String(moves);
    missesOut.textContent = String(misses);
    bar.style.width = `${(matched.size / totalPairs) * 100}%`;
  };

  const flip = (button) => {
    if (locked || finished) return;
    const uid = button.dataset.uid;
    if (matched.has(uid) || flipped.includes(uid)) return;
    button.classList.add('flipped');
    button.setAttribute('aria-pressed', 'true');
    const card = deck.find((c) => c.uid === uid);
    button.setAttribute('aria-label', card.kind === 'number' ? `Number ${card.alt}` : `Prefix ${card.alt}`);
    flipped.push(uid);

    if (flipped.length < 2) return;
    moves += 1;
    refresh();
    const [aUid, bUid] = flipped;
    const a = deck.find((c) => c.uid === aUid);
    const b = deck.find((c) => c.uid === bUid);

    if (a.pair === b.pair) {
      matched.add(aUid);
      matched.add(bUid);
      root.querySelector(`[data-uid="${aUid}"]`)?.classList.add('matched');
      root.querySelector(`[data-uid="${bUid}"]`)?.classList.add('matched');
      flipped = [];
      refresh();
      if (matched.size === deck.length) {
        finished = true;
        const t = setTimeout(() => {
          clearAll();
          finish();
        }, 650);
        timeouts.add(t);
      }
      return;
    }

    locked = true;
    misses += 1;
    refresh();
    root.querySelector(`[data-uid="${aUid}"]`)?.classList.add('wrong');
    root.querySelector(`[data-uid="${bUid}"]`)?.classList.add('wrong');
    const t = setTimeout(() => {
      for (const uid of [aUid, bUid]) {
        const el = root.querySelector(`[data-uid="${uid}"]`);
        el?.classList.remove('flipped', 'wrong');
        el?.setAttribute('aria-pressed', 'false');
        el?.setAttribute('aria-label', 'Hidden card');
      }
      flipped = [];
      locked = false;
    }, 760);
    timeouts.add(t);
  };

  grid.addEventListener('click', (event) => {
    const card = event.target.closest('.mem-card');
    if (card) flip(card);
  });

  const finish = () => {
    const pct = Math.max(0, 100 - misses * (hard ? 10 : 6));
    showResults({
      mount: root,
      gameId: 'prefix',
      pct,
      difficulty,
      stats: [
        { n: String(moves), l: 'moves' },
        { n: String(misses), l: 'misses' },
        { n: formatTime(seconds), l: 'time' },
      ],
      onRetry: () => mountPrefixMatch(root, { difficulty }),
    });
  };

  refresh();
}

function formatTime(total) {
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
