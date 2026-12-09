import { atomSVG, isotopeHTML } from '../components/atom-svg.js';
import { BY_Z } from '../data/elements.js';
import { isotopeSuffix } from '../lib/chem.js';
import { showResults } from '../lib/results.js';

const CHALLENGES = [
  {
    prompt: 'Build a neutral carbon-12 atom.',
    p: 6, n: 6, e: 6,
    rule: 'Carbon is Z = 6. Mass number 12 means 12 − 6 = 6 neutrons. Neutral means 6 electrons.',
    target: '¹²C',
  },
  {
    prompt: 'Build a neutral atom of chlorine-37.',
    p: 17, n: 20, e: 17,
    rule: 'Chlorine is Z = 17. Neutrons = 37 − 17 = 20. Neutral means 17 electrons.',
    target: '³⁷Cl',
  },
  {
    prompt: 'Build the chloride ion, ³⁷Cl⁻.',
    p: 17, n: 20, e: 18,
    rule: 'Same nucleus as chlorine-37, but a 1− charge means one extra electron: 17 + 1 = 18.',
    target: '³⁷Cl⁻',
  },
  {
    prompt: 'Build the magnesium ion, ²⁴Mg²⁺.',
    p: 12, n: 12, e: 10,
    rule: 'Magnesium is Z = 12. Mass 24 gives 12 neutrons. A 2+ charge means 12 − 2 = 10 electrons.',
    target: '²⁴Mg²⁺',
  },
  {
    prompt: 'Build the oxide ion, ¹⁶O²⁻.',
    p: 8, n: 8, e: 10,
    rule: 'Oxygen is Z = 8. Mass 16 gives 8 neutrons. A 2− charge means 8 + 2 = 10 electrons.',
    target: '¹⁶O²⁻',
  },
  {
    prompt: 'Build the sodium ion, ²³Na⁺.',
    p: 11, n: 12, e: 10,
    rule: 'Sodium is Z = 11. Mass 23 gives 12 neutrons. A 1+ charge means 11 − 1 = 10 electrons.',
    target: '²³Na⁺',
  },
];

export function mountAtomArchitect(root) {
  let index = 0;
  let p = 1;
  let n = 0;
  let e = 1;
  let attempts = 0;
  let points = 0;
  let solved = 0;
  let totalMistakes = 0;
  let success = false;

  const total = CHALLENGES.length;

  const render = () => {
    const challenge = CHALLENGES[index];
    success = false;
    attempts = 0;
    p = 1;
    n = 0;
    e = 1;

    root.innerHTML = `
      <div class="quiz" data-accent="sky">
        <div class="quiz-hud">
          <span class="hud-left">Challenge ${index + 1} of ${total}</span>
          <span class="hud-right"><span class="hud-score" id="aa-points">${points} / ${total * 10} points</span></span>
        </div>
        <div class="quiz-bar"><i style="width:${(index / total) * 100}%"></i></div>
        <div class="qcard">
          <div class="q-eyebrow">Atom Architect, protons decide the element</div>
          <h2 class="q-prompt">${challenge.prompt}</h2>
          <p class="q-hintline" style="margin-top:8px" id="aa-hint">Set the three counts with the sliders, then check your build.</p>

          <div class="atom-stage" id="aa-stage" style="margin-top:20px">
            <div id="aa-visual"></div>
            <div class="stack gap-sm">
              <div class="atom-readout" id="aa-readout"></div>
              <div class="big-isotope" id="aa-notation"></div>
              <p class="convert-readout" id="aa-note" style="text-align:center"></p>
            </div>
          </div>

          <div class="atom-controls">
            ${[
              ['p', 'protons', 'p⁺', 1, 20, p],
              ['n', 'neutrons', 'n⁰', 0, 30, n],
              ['e', 'electrons', 'e⁻', 0, 22, e],
            ].map(([key, label, sym, min, max, value]) => `
              <div class="atom-control">
                <button class="step-btn" type="button" data-step="${key}" data-dir="-1" aria-label="Fewer ${label}">−</button>
                <div class="ac-label"><b>${label}</b>${sym}</div>
                <input id="aa-${key}" type="range" min="${min}" max="${max}" value="${value}" aria-label="${label}">
                <span class="ac-val" id="aa-${key}-val">${value}</span>
                <button class="step-btn plus" type="button" data-step="${key}" data-dir="1" aria-label="More ${label}">+</button>
              </div>`).join('')}
          </div>

          <div class="challenge-feedback" id="aa-feedback"></div>

          <div class="challenge-actions" id="aa-actions">
            <button class="btn btn-ghost" type="button" id="aa-hint-btn">Hint</button>
            <button class="btn btn-primary btn-arrow" type="button" id="aa-check">Check build</button>
          </div>
        </div>
      </div>`;

    wire();
    update();
  };

  const update = () => {
    const el = BY_Z[p];
    const charge = p - e;
    const a = p + n;
    const suffix = isotopeSuffix(charge);
    const sym = el ? el.sym : '?';

    root.querySelectorAll('#aa-p-val, #aa-n-val, #aa-e-val').forEach((node, i) => {
      node.textContent = String([p, n, e][i]);
    });

    const visual = root.querySelector('#aa-visual');
    if (visual) visual.innerHTML = atomSVG({ protons: p, neutrons: n, electrons: e });

    const readout = root.querySelector('#aa-readout');
    if (readout) {
      readout.innerHTML = `
        <div class="ro"><span class="k">element</span><span class="v big">${el ? el.name : 'No element'}</span></div>
        <div class="ro"><span class="k">mass number</span><span class="v big">${a}</span></div>
        <div class="ro"><span class="k">charge</span><span class="v">${charge === 0 ? 'neutral' : charge > 0 ? `+${charge}` : charge}</span></div>
        <div class="ro"><span class="k">counts</span><span class="v">${p}, ${n}, ${e}</span></div>`;
    }

    const notation = root.querySelector('#aa-notation');
    if (notation) notation.innerHTML = isotopeHTML({ a, z: p, sym, charge: suffix });

    const note = root.querySelector('#aa-note');
    if (note) {
      note.textContent = charge === 0
        ? 'Neutral atom: protons = electrons.'
        : charge > 0
          ? `Cation: ${charge} more proton${charge === 1 ? '' : 's'} than electrons.`
          : `Anion: ${Math.abs(charge)} more electron${Math.abs(charge) === 1 ? '' : 's'} than protons.`;
    }
  };

  const wire = () => {
    const inputs = { p: root.querySelector('#aa-p'), n: root.querySelector('#aa-n'), e: root.querySelector('#aa-e') };

    const setValue = (key, value) => {
      const input = inputs[key];
      const min = Number(input.min);
      const max = Number(input.max);
      const next = Math.max(min, Math.min(max, value));
      input.value = String(next);
      if (key === 'p') p = next;
      if (key === 'n') n = next;
      if (key === 'e') e = next;
      update();
    };

    Object.entries(inputs).forEach(([key, input]) => {
      input.addEventListener('input', () => {
        const value = Number(input.value);
        if (key === 'p') p = value;
        if (key === 'n') n = value;
        if (key === 'e') e = value;
        update();
      });
    });

    root.querySelectorAll('[data-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (success) return;
        const key = btn.dataset.step;
        const dir = Number(btn.dataset.dir);
        const current = key === 'p' ? p : key === 'n' ? n : e;
        setValue(key, current + dir);
      });
    });

    root.querySelector('#aa-hint-btn')?.addEventListener('click', () => {
      const hint = root.querySelector('#aa-hint');
      if (hint) hint.innerHTML = CHALLENGES[index].rule;
    });

    root.querySelector('#aa-check')?.addEventListener('click', () => {
      if (success) return;
      const challenge = CHALLENGES[index];
      attempts += 1;
      const right = p === challenge.p && n === challenge.n && e === challenge.e;
      const feedback = root.querySelector('#aa-feedback');
      const stage = root.querySelector('#aa-stage');

      if (!right) {
        totalMistakes += 1;
        stage.classList.add('is-wrong');
        setTimeout(() => stage?.classList.remove('is-wrong'), 450);
        const wrong = [];
        if (p !== challenge.p) wrong.push('protons');
        if (n !== challenge.n) wrong.push('neutrons');
        if (e !== challenge.e) wrong.push('electrons');
        feedback.innerHTML = `
          <div class="q-feedback bad">
            <div class="fb-head">Not yet. Check the ${wrong.length > 2 ? `${wrong.slice(0, -1).join(', ')}, and ${wrong[wrong.length - 1]}` : wrong.join(' and ')}</div>
            <div class="fb-body">${challenge.rule}</div>
          </div>`;
        return;
      }

      success = true;
      solved += 1;
      const earned = Math.max(3, 10 - (attempts - 1) * 3);
      points += earned;
      stage.classList.add('is-success');
      root.querySelector('#aa-points').textContent = `${points} / ${total * 10} points`;
      const suffix = isotopeSuffix(p - e);
      feedback.innerHTML = `
        <div class="q-feedback">
          <div class="fb-head">Built correctly, +${earned} points</div>
          <div class="fb-body">${challenge.target}: ${p} p⁺, ${n} n⁰, ${e} e⁻. ${challenge.rule}</div>
        </div>`;
      const actions = root.querySelector('#aa-actions');
      actions.innerHTML = `<button class="btn btn-primary btn-arrow" type="button" id="aa-next">${index === total - 1 ? 'See results' : 'Next challenge'}</button>`;
      actions.querySelector('#aa-next').addEventListener('click', () => {
        if (index === total - 1) {
          finish();
        } else {
          index += 1;
          render();
        }
      });
      actions.querySelector('#aa-next').focus({ preventScroll: true });
      root.querySelectorAll('.atom-control input').forEach((input) => { input.disabled = true; });
    });
  };

  const finish = () => {
    const pct = (points / (total * 10)) * 100;
    showResults({
      mount: root,
      gameId: 'atom',
      pct,
      stats: [
        { n: `${solved}/${total}`, l: 'built' },
        { n: String(totalMistakes), l: 'wrong checks' },
        { n: `${points}`, l: 'points' },
      ],
      onRetry: () => mountAtomArchitect(root),
    });
  };

  render();
}
