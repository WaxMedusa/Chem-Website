import { rutherfordQuestions } from '../data/banks.js';
import { showResults } from '../lib/results.js';
import { onTeardown } from '../lib/lifecycle.js';

const W = 900;
const H = 420;
const FOIL = 560;

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

export function mountRutherford(root, { difficulty = 'normal' } = {}) {
  const hard = difficulty === 'hard';
  const questions = rutherfordQuestions(hard ? 6 : 4, difficulty);
  const target = hard ? 400 : 200;
  const checkWord = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'][questions.length] || String(questions.length);
  let fired = 0;
  let straight = 0;
  let deflected = 0;
  let back = 0;
  let correct = 0;
  const hist = [0, 0, 0, 0, 0, 0];
  const particles = [];
  let raf = null;
  let last = 0;

  root.innerHTML = `
    <div class="quiz" data-accent="orange">
      <div class="quiz-hud">
        <span class="hud-left">Rutherford Lab, alpha scattering</span>
        <span class="hud-right"><span class="hud-score" id="lab-count">0 fired</span></span>
      </div>
      <div class="quiz-bar"><i id="lab-bar" style="width:0%"></i></div>
      <div class="qcard">
        <div class="q-eyebrow">Gold-foil experiment</div>
        <h2 class="q-prompt">Fire alpha particles at the foil.</h2>
        <p class="q-hintline" style="margin-top:8px">Most particles pass through empty space. The rare close encounter with a nucleus is what revealed it. The simulation exaggerates large-angle deflections so you can see them. Historically, about 1 in 8,000 came straight back.</p>

        <div class="canvas-wrap" style="margin-top:18px">
          <canvas id="lab-canvas" width="${W}" height="${H}" aria-label="Alpha particle scattering simulation"></canvas>
          <div class="canvas-hud">
            <span>fired <b id="lab-fired">0</b></span>
            <span>deflected <b id="lab-deflected">0</b></span>
            <span>bounced back <b id="lab-back">0</b></span>
          </div>
        </div>

        <div class="lab-wrap" style="margin-top:14px">
          <div class="lab-side">
            <div class="lab-stat-grid">
              <div class="lab-stat"><span class="k">passed straight</span><span class="v" id="lab-straight">0</span></div>
              <div class="lab-stat"><span class="k">deflected</span><span class="v" id="lab-deflect-stat">0</span></div>
              <div class="lab-stat"><span class="k">bounced back</span><span class="v" id="lab-back-stat">0</span></div>
              <div class="lab-stat"><span class="k">back-scatter %</span><span class="v" id="lab-pct">0%</span></div>
            </div>
            <div class="lab-actions">
              <button class="btn btn-sm" type="button" id="lab-fire-20">Fire 20</button>
              <button class="btn btn-sm btn-primary" type="button" id="lab-fire-200">Fire 200</button>
              <button class="btn btn-sm btn-ghost" type="button" id="lab-reset">Reset</button>
            </div>
            <div class="histogram-wrap">
              <canvas id="lab-hist" width="320" height="150" aria-label="Distribution of deflection angles"></canvas>
            </div>
            <p class="lab-note">Deflection angle from the original path. The few large-angle events are the evidence for a tiny, dense nucleus.</p>
          </div>
          <div class="lab-side">
            <div class="callout" style="margin:0">
              <span class="ico">Mission</span>
              <div>Fire at least <strong>${target} particles</strong> for the full lab score, then answer the ${questions.length} checks below.</div>
            </div>
            <div class="keyvals">
              <div class="keyval"><span class="k">Expected</span><span class="v">Almost all pass straight through</span></div>
              <div class="keyval"><span class="k">Observed</span><span class="v">A few deflect, a few bounce back</span></div>
              <div class="keyval"><span class="k">Conclusion</span><span class="v">Small, dense, positive nucleus</span></div>
            </div>
          </div>
        </div>

        <div class="lab-q">
          <div class="eyebrow">${checkWord} checks</div>
          <div class="stack gap-sm" style="margin-top:12px">
            ${questions.map((q, qi) => `
              <div class="qcard" style="padding:20px" data-q="${qi}">
                <div class="q-eyebrow">Check ${qi + 1} of ${questions.length}</div>
                <h3 class="q-prompt" style="font-size:1.18rem;margin-top:8px">${q.prompt}</h3>
                <div class="q-answers" data-answers="${qi}" style="margin-top:14px">
                  ${q.options.map((option, oi) => `
                    <button class="q-answer" type="button" data-q="${qi}" data-opt="${oi}">
                      <span class="key">${LETTERS[oi]}</span><span>${option}</span>
                    </button>`).join('')}
                </div>
                <div class="q-feedback-slot" data-feedback="${qi}"></div>
              </div>`).join('')}
          </div>
          <div class="row row-between row-wrap" style="margin-top:16px">
            <p class="q-hintline" style="margin:0" id="lab-finish-note">Answer all ${questions.length} checks to finish the lab.</p>
            <button class="btn btn-primary btn-arrow" type="button" id="lab-finish" disabled>Finish the lab</button>
          </div>
        </div>
      </div>
    </div>`;

  const canvas = root.querySelector('#lab-canvas');
  const ctx = canvas.getContext('2d');
  const histCanvas = root.querySelector('#lab-hist');
  const hctx = histCanvas.getContext('2d');
  const finishBtn = root.querySelector('#lab-finish');
  const finishNote = root.querySelector('#lab-finish-note');

  /* ---------------- simulation ---------------- */

  const fire = (count) => {
    for (let i = 0; i < count; i += 1) {
      particles.push({
        x: 96 + Math.random() * 24,
        y: 46 + Math.random() * 328,
        vx: 280 + Math.random() * 90,
        vy: -6 + Math.random() * 12,
        scored: false,
        kind: 'straight',
      });
      fired += 1;
    }
    updateStats();
  };

  const scatter = (p) => {
    const r = Math.random();
    let angle = 0;
    if (r < 0.8) angle = (Math.random() - 0.5) * 0.03;
    else if (r < 0.965) {
      const mag = 0.12 + Math.random() * 0.92;
      angle = mag * (Math.random() < 0.5 ? -1 : 1);
    } else {
      angle = Math.PI + (Math.random() - 0.5) * 0.5;
    }
    const speed = 250 + Math.random() * 130;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed;
    p.scored = true;

    const deg = Math.abs((angle * 180) / Math.PI);
    if (deg > 90) { back += 1; p.kind = 'back'; }
    else if (deg > 3) { deflected += 1; p.kind = 'deflect'; }
    else { straight += 1; p.kind = 'straight'; }

    const bin = deg < 10 ? 0 : deg < 30 ? 1 : deg < 60 ? 2 : deg < 90 ? 3 : deg < 130 ? 4 : 5;
    hist[bin] += 1;
    updateStats();
    drawHist();
  };

  const draw = () => {
    ctx.clearRect(0, 0, W, H);

    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#081120');
    bg.addColorStop(1, '#04060c');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = 'rgba(148,163,184,.06)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 60) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // beam
    ctx.save();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = 'rgba(148,163,184,.35)';
    ctx.beginPath();
    ctx.moveTo(126, H / 2);
    ctx.lineTo(FOIL, H / 2);
    ctx.stroke();
    ctx.restore();

    // source
    ctx.fillStyle = 'rgba(251,113,133,.1)';
    ctx.strokeStyle = 'rgba(251,113,133,.5)';
    ctx.lineWidth = 1.2;
    roundRect(ctx, 40, 178, 82, 64, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fda4af';
    ctx.font = '12px "JetBrains Mono", monospace';
    ctx.fillText('α source', 52, 206);
    ctx.fillStyle = '#9db3a5';
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('radium', 58, 222);

    // foil
    const foilGradient = ctx.createLinearGradient(FOIL - 6, 0, FOIL + 6, 0);
    foilGradient.addColorStop(0, 'rgba(251,191,36,.1)');
    foilGradient.addColorStop(0.5, 'rgba(251,191,36,.65)');
    foilGradient.addColorStop(1, 'rgba(251,191,36,.1)');
    ctx.fillStyle = foilGradient;
    ctx.fillRect(FOIL - 5, 16, 10, H - 32);
    ctx.fillStyle = 'rgba(251,191,36,.5)';
    for (let y = 28; y < H - 16; y += 24) {
      ctx.beginPath();
      ctx.arc(FOIL, y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // detector arc
    ctx.strokeStyle = 'rgba(56,189,248,.14)';
    ctx.setLineDash([3, 7]);
    ctx.beginPath();
    ctx.arc(FOIL, H / 2, 250, -1.15, 1.15);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#7f9386';
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('detector screen', 742, 352);

    // particles
    for (const p of particles) {
      const color = p.scored ? (p.kind === 'back' ? '#fb7185' : p.kind === 'deflect' ? '#c4b5fd' : '#7dd3fc') : '#7dd3fc';
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.55;
      ctx.beginPath();
      ctx.moveTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // labels
    ctx.fillStyle = '#fbbf24';
    ctx.font = '11px "JetBrains Mono", monospace';
    ctx.fillText('gold foil', FOIL + 18, 34);
    ctx.fillStyle = '#9db3a5';
    ctx.font = '9px "JetBrains Mono", monospace';
    ctx.fillText('a few thousand atoms thick', FOIL + 18, 48);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('most pass straight', 640, 196);
    ctx.fillStyle = '#c4b5fd';
    ctx.fillText('some deflect', 700, 122);
    ctx.fillStyle = '#fda4af';
    ctx.fillText('a few bounce back', 250, 86);
  };

  const tick = (ts) => {
    if (!last) last = ts;
    const dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;

    for (const p of particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.scored && p.x >= FOIL) scatter(p);
    }
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      if (p.x < -40 || p.x > W + 40 || p.y < -40 || p.y > H + 40) particles.splice(i, 1);
    }
    draw();
    raf = requestAnimationFrame(tick);
  };

  const stopLoop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = null;
  };
  onTeardown(stopLoop);
  raf = requestAnimationFrame(tick);

  const updateStats = () => {
    const set = (id, value) => {
      const node = root.querySelector(`#${id}`);
      if (node) node.textContent = String(value);
    };
    set('lab-fired', fired);
    set('lab-count', `${fired} fired`);
    set('lab-deflected', deflected);
    set('lab-back', back);
    set('lab-straight', straight);
    set('lab-deflect-stat', deflected);
    set('lab-back-stat', back);
    set('lab-pct', fired ? `${((back / fired) * 100).toFixed(1)}%` : '0%');
    const bar = root.querySelector('#lab-bar');
    if (bar) bar.style.width = `${Math.min(100, (fired / target) * 100)}%`;
  };

  const drawHist = () => {
    const w = 320;
    const h = 150;
    hctx.clearRect(0, 0, w, h);
    hctx.fillStyle = '#070b14';
    hctx.fillRect(0, 0, w, h);
    hctx.strokeStyle = 'rgba(148,163,184,.16)';
    hctx.beginPath();
    hctx.moveTo(24, 20);
    hctx.lineTo(24, 118);
    hctx.lineTo(300, 118);
    hctx.stroke();

    const max = Math.max(1, ...hist);
    const colors = ['#38bdf8', '#60a5fa', '#a78bfa', '#c084fc', '#fb7185', '#f43f5e'];
    const labels = ['0°', '30°', '60°', '90°', '130°', '180°'];
    const barW = 34;
    hist.forEach((count, i) => {
      const height = (count / max) * 84;
      const x = 34 + i * 43;
      hctx.fillStyle = colors[i];
      hctx.globalAlpha = 0.85;
      hctx.fillRect(x, 118 - height, barW, height);
      hctx.globalAlpha = 1;
      hctx.fillStyle = '#9db3a5';
      hctx.font = '8px "JetBrains Mono", monospace';
      hctx.fillText(labels[i], x + 6, 134);
      if (count) {
        hctx.fillStyle = '#94a3b8';
        hctx.fillText(String(count), x + 12, 114 - height);
      }
    });
    hctx.fillStyle = '#475569';
    hctx.font = '8px "JetBrains Mono", monospace';
    hctx.fillText('deflection angle', 36, 18);
  };

  drawHist();
  updateStats();

  root.querySelector('#lab-fire-20')?.addEventListener('click', () => fire(20));
  root.querySelector('#lab-fire-200')?.addEventListener('click', () => fire(200));
  root.querySelector('#lab-reset')?.addEventListener('click', () => {
    particles.length = 0;
    fired = 0;
    straight = 0;
    deflected = 0;
    back = 0;
    hist.fill(0);
    updateStats();
    drawHist();
  });

  /* ---------------- checks ---------------- */

  const answeredState = new Array(questions.length).fill(null);

  const updateFinish = () => {
    const done = answeredState.every((a) => a !== null);
    finishBtn.disabled = !done;
    finishNote.textContent = done
      ? 'Lab complete. See the score and the explanation for each check.'
      : `Answer ${answeredState.filter((a) => a === null).length} more check${answeredState.filter((a) => a === null).length === 1 ? '' : 's'} to finish.`;
  };

  root.querySelectorAll('[data-answers]').forEach((group) => {
    const qi = Number(group.dataset.answers);
    const q = questions[qi];
    group.querySelectorAll('.q-answer').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (answeredState[qi] !== null) return;
        const picked = Number(btn.dataset.opt);
        const isRight = picked === q.answer;
        answeredState[qi] = isRight;
        if (isRight) correct += 1;

        group.querySelectorAll('.q-answer').forEach((other, oi) => {
          other.disabled = true;
          if (oi === q.answer) other.classList.add('correct');
          else if (oi === picked) other.classList.add('wrong');
          else other.classList.add('dim');
        });

        const slot = root.querySelector(`[data-feedback="${qi}"]`);
        slot.innerHTML = `
          <div class="q-feedback${isRight ? '' : ' bad'}">
            <div class="fb-head">${isRight ? 'Correct' : 'Not quite'}</div>
            <div class="fb-body">${isRight ? '' : `<strong>Answer:</strong> ${q.options[q.answer]}<br>`}${q.explain}</div>
          </div>`;
        updateFinish();
      });
    });
  });

  finishBtn.addEventListener('click', () => {
    stopLoop();
    const quizPart = (correct / questions.length) * 70;
    const labPart = Math.min(30, (fired / target) * 30);
    const pct = Math.round(quizPart + labPart);
    showResults({
      mount: root,
      gameId: 'rutherford',
      pct,
      difficulty,
      stats: [
        { n: `${correct}/${questions.length}`, l: 'checks' },
        { n: String(fired), l: 'particles fired' },
        { n: String(back), l: 'bounced back' },
      ],
      onRetry: () => mountRutherford(root, { difficulty }),
    });
  });

  updateFinish();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
