import { atomSVG, isotopeHTML } from '../components/atom-svg.js';
import { BY_Z } from '../data/elements.js';
import { isotopeSuffix } from '../lib/chem.js';
import { showResults } from '../lib/results.js';
import { drawIds } from '../lib/pool.js';

export const CHALLENGES = [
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
  {
    prompt: 'Build the nitride ion, ¹⁴N³⁻.',
    p: 7, n: 7, e: 10,
    rule: 'Nitrogen is Z = 7. Mass 14 gives 7 neutrons. A 3− charge means 7 + 3 = 10 electrons.',
    target: '¹⁴N³⁻',
  },
  {
    prompt: 'Build the calcium ion, ⁴⁰Ca²⁺.',
    p: 20, n: 20, e: 18,
    rule: 'Calcium is Z = 20. Mass 40 gives 20 neutrons. A 2+ charge means 20 − 2 = 18 electrons.',
    target: '⁴⁰Ca²⁺',
  },
  {
    prompt: 'Build the aluminum ion, ²⁷Al³⁺.',
    p: 13, n: 14, e: 10,
    rule: 'Aluminum is Z = 13. Mass 27 gives 14 neutrons. A 3+ charge means 13 − 3 = 10 electrons.',
    target: '²⁷Al³⁺',
  },
  {
    prompt: 'Build a neutral neon-20 atom.',
    p: 10, n: 10, e: 10,
    rule: 'Neon is Z = 10. Mass 20 gives 10 neutrons. Neutral means 10 electrons.',
    target: '²⁰Ne',
  },
  {
    prompt: 'Build a neutral oxygen-16 atom.',
    p: 8, n: 8, e: 8,
    rule: 'Oxygen is Z = 8. Mass 16 gives 8 neutrons. Neutral means 8 electrons.',
    target: '¹⁶O',
  },
  {
    prompt: 'Build the potassium ion, ³⁹K⁺.',
    p: 19, n: 20, e: 18,
    rule: 'Potassium is Z = 19. Mass 39 gives 20 neutrons. A 1+ charge means 19 − 1 = 18 electrons.',
    target: '³⁹K⁺',
  },
];

export const HARD_CHALLENGES = [
  {
    prompt: 'Build the iron(III) ion, ⁵⁶Fe³⁺.',
    p: 26, n: 30, e: 23,
    rule: 'Iron is Z = 26. Neutrons = 56 − 26 = 30. A 3+ charge means 26 − 3 = 23 electrons.',
    target: '⁵⁶Fe³⁺',
  },
  {
    prompt: 'Build the sulfide ion, ³²S²⁻.',
    p: 16, n: 16, e: 18,
    rule: 'Sulfur is Z = 16. Neutrons = 32 − 16 = 16. A 2− charge means 16 + 2 = 18 electrons.',
    target: '³²S²⁻',
  },
  {
    prompt: 'Build the copper(II) ion, ⁶³Cu²⁺.',
    p: 29, n: 34, e: 27,
    rule: 'Copper is Z = 29. Neutrons = 63 − 29 = 34. A 2+ charge means 29 − 2 = 27 electrons.',
    target: '⁶³Cu²⁺',
  },
  {
    prompt: 'Build the fluoride ion, ¹⁹F⁻.',
    p: 9, n: 10, e: 10,
    rule: 'Fluorine is Z = 9. Neutrons = 19 − 9 = 10. A 1− charge means 9 + 1 = 10 electrons.',
    target: '¹⁹F⁻',
  },
  {
    prompt: 'Build a neutral magnesium-24 atom.',
    p: 12, n: 12, e: 12,
    rule: 'Magnesium is Z = 12. Neutrons = 24 − 12 = 12. Neutral means 12 electrons.',
    target: '²⁴Mg',
  },
  {
    prompt: 'Build a neutral argon-40 atom.',
    p: 18, n: 22, e: 18,
    rule: 'Argon is Z = 18. Neutrons = 40 − 18 = 22. Neutral means 18 electrons.',
    target: '⁴⁰Ar',
  },
  {
    prompt: 'Build a neutral boron-10 atom.',
    p: 5, n: 5, e: 5,
    rule: 'Boron is Z = 5. Neutrons = 10 − 5 = 5. Neutral means 5 electrons.',
    target: '¹⁰B',
  },
  {
    prompt: 'Build the iodide ion, ¹²⁷I⁻.',
    p: 53, n: 74, e: 54,
    rule: 'Iodine is Z = 53. Neutrons = 127 − 53 = 74. A 1− charge means 53 + 1 = 54 electrons.',
    target: '¹²⁷I⁻',
  },
  {
    prompt: 'Build the manganese(II) ion, ⁵⁵Mn²⁺.',
    p: 25, n: 30, e: 23,
    rule: 'Manganese is Z = 25. Neutrons = 55 − 25 = 30. A 2+ charge means 25 − 2 = 23 electrons.',
    target: '⁵⁵Mn²⁺',
  },
  {
    prompt: 'Build the phosphide ion, ³¹P³⁻.',
    p: 15, n: 16, e: 18,
    rule: 'Phosphorus is Z = 15. Neutrons = 31 − 15 = 16. A 3− charge means 15 + 3 = 18 electrons.',
    target: '³¹P³⁻',
  },
  {
    prompt: 'Build a neutral krypton-84 atom.',
    p: 36, n: 48, e: 36,
    rule: 'Krypton is Z = 36. Neutrons = 84 − 36 = 48. Neutral means 36 electrons.',
    target: '⁸⁴Kr',
  },
  {
    prompt: 'Build the bromide ion, ⁷⁹Br⁻.',
    p: 35, n: 44, e: 36,
    rule: 'Bromine is Z = 35. Neutrons = 79 − 35 = 44. A 1− charge means 35 + 1 = 36 electrons.',
    target: '⁷⁹Br⁻',
  },
  {
    prompt: 'Build the cobalt(II) ion, ⁵⁹Co²⁺.',
    p: 27, n: 32, e: 25,
    rule: 'Cobalt is Z = 27. Neutrons = 59 − 27 = 32. A 2+ charge means 27 − 2 = 25 electrons.',
    target: '⁵⁹Co²⁺',
  },
  {
    prompt: 'Build the strontium ion, ⁸⁴Sr²⁺.',
    p: 38, n: 46, e: 36,
    rule: 'Strontium is Z = 38. Neutrons = 84 − 38 = 46. A 2+ charge means 38 − 2 = 36 electrons.',
    target: '⁸⁴Sr²⁺',
  },
  {
    prompt: 'Build the lead(II) ion, ²⁰⁶Pb²⁺.',
    p: 82, n: 124, e: 80,
    rule: 'Lead is Z = 82. Neutrons = 206 − 82 = 124. A 2+ charge means 82 − 2 = 80 electrons.',
    target: '²⁰⁶Pb²⁺',
  },
  {
    prompt: 'Build the arsenide ion, ⁷⁵As³⁻.',
    p: 33, n: 42, e: 36,
    rule: 'Arsenic is Z = 33. Neutrons = 75 − 33 = 42. A 3− charge means 33 + 3 = 36 electrons.',
    target: '⁷⁵As³⁻',
  },
];

export function mountAtomArchitect(root, { difficulty = 'normal' } = {}) {
  const hard = difficulty === 'hard';
  const challenges = hard
    ? drawIds('atom:challenges', HARD_CHALLENGES.map((_, i) => i), 8).map((i) => HARD_CHALLENGES[i])
    : drawIds('atom:challenges:normal', CHALLENGES.map((_, i) => i), 6).map((i) => CHALLENGES[i]);
  const maxPer = hard ? 8 : 10;
  const bounds = hard
    ? { p: [1, 92], n: [0, 150], e: [0, 92] }
    : { p: [1, 20], n: [0, 30], e: [0, 22] };

  let index = 0;
  let p = 1;
  let n = 0;
  let e = 1;
  let attempts = 0;
  let points = 0;
  let solved = 0;
  let totalMistakes = 0;
  let success = false;

  const total = challenges.length;

  const render = () => {
    const challenge = challenges[index];
    success = false;
    attempts = 0;
    p = 1;
    n = 0;
    e = 1;

    root.innerHTML = `
      <div class="quiz" data-accent="sky">
        <div class="quiz-hud">
          <span class="hud-left">Challenge ${index + 1} of ${total}</span>
          <span class="hud-right">${hard ? '<span class="hud-mode">Hard</span>' : ''}<span class="hud-score" id="aa-points">${points} / ${total * maxPer} points</span></span>
        </div>
        <div class="quiz-bar"><i style="width:${(index / total) * 100}%"></i></div>
        <div class="qcard">
          <div class="q-eyebrow">Atom Architect, protons decide the element</div>
          <h2 class="q-prompt">${challenge.prompt}</h2>
          <p class="q-hintline" style="margin-top:8px" id="aa-hint">Set the three counts with the sliders, then check your build.${hard ? ' Hold Shift and click + or − to move 10 at a time.' : ''}</p>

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
              ['p', 'protons', 'p⁺', bounds.p[0], bounds.p[1], p],
              ['n', 'neutrons', 'n⁰', bounds.n[0], bounds.n[1], n],
              ['e', 'electrons', 'e⁻', bounds.e[0], bounds.e[1], e],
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
      btn.addEventListener('click', (event) => {
        if (success) return;
        const key = btn.dataset.step;
        const dir = Number(btn.dataset.dir) * (event.shiftKey ? 10 : 1);
        const current = key === 'p' ? p : key === 'n' ? n : e;
        setValue(key, current + dir);
      });
    });

    root.querySelector('#aa-hint-btn')?.addEventListener('click', () => {
      const hint = root.querySelector('#aa-hint');
      if (hint) hint.innerHTML = challenges[index].rule;
    });

    root.querySelector('#aa-check')?.addEventListener('click', () => {
      if (success) return;
      const challenge = challenges[index];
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
      const earned = hard
        ? Math.max(2, 8 - (attempts - 1) * 3)
        : Math.max(3, 10 - (attempts - 1) * 3);
      points += earned;
      stage.classList.add('is-success');
      root.querySelector('#aa-points').textContent = `${points} / ${total * maxPer} points`;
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
    const pct = (points / (total * maxPer)) * 100;
    showResults({
      mount: root,
      gameId: 'atom',
      pct,
      difficulty,
      stats: [
        { n: `${solved}/${total}`, l: 'built' },
        { n: String(totalMistakes), l: 'wrong checks' },
        { n: `${points}`, l: 'points' },
      ],
      onRetry: () => mountAtomArchitect(root, { difficulty }),
    });
  };

  render();
}
