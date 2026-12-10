import { usec, callout, dataTable, example } from '../partials.js';

function experimentSVG() {
  return `
    <svg viewBox="0 0 660 320" class="wave-diagram" role="img" aria-label="Alpha particles fired at gold foil: most pass straight through, some deflect and a few bounce back">
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#4f6055" />
        </marker>
        <marker id="arrowGold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#98600f" />
        </marker>
      </defs>

      <rect x="26" y="136" width="76" height="48" rx="2" fill="rgba(169,55,82,.08)" stroke="rgba(169,55,82,.45)" />
      <text x="64" y="157" text-anchor="middle" fill="#a93752" font-family="IBM Plex Mono, monospace" font-size="12">α source</text>
      <text x="64" y="173" text-anchor="middle" fill="#4f6055" font-family="IBM Plex Mono, monospace" font-size="9">radium</text>

      <line x1="102" y1="160" x2="355" y2="160" stroke="rgba(148,163,184,.4)" stroke-width="1" stroke-dasharray="4 5" marker-end="url(#arrow)" />

      <line x1="390" y1="24" x2="390" y2="296" stroke="#98600f" stroke-width="4" opacity=".85" />
      <rect x="384" y="24" width="12" height="272" fill="rgba(251,191,36,.08)" />
      <text x="410" y="38" fill="#98600f" font-family="IBM Plex Mono, monospace" font-size="11">gold foil</text>
      <text x="410" y="52" fill="#4f6055" font-family="IBM Plex Mono, monospace" font-size="9">a few thousand atoms thick</text>

      <path d="M102 160 H386 H560" fill="none" stroke="#0b687e" stroke-width="1.6" marker-end="url(#arrow)" />
      <text x="470" y="150" fill="#0b687e" font-family="IBM Plex Mono, monospace" font-size="10">most pass straight</text>

      <path d="M300 160 L390 160 L545 82" fill="none" stroke="#5b3ca6" stroke-width="1.6" marker-end="url(#arrow)" />
      <text x="500" y="70" fill="#5b3ca6" font-family="IBM Plex Mono, monospace" font-size="10">some deflect</text>

      <path d="M340 160 L390 160 L286 46" fill="none" stroke="#a93752" stroke-width="1.6" marker-end="url(#arrow)" />
      <text x="214" y="38" fill="#a93752" font-family="IBM Plex Mono, monospace" font-size="10">a few bounce back</text>

      <path d="M390 160 m 0 -20 A 160 160 0 0 1 550 160" fill="none" stroke="rgba(11,104,126,.22)" stroke-width="1" stroke-dasharray="3 6" />
      <text x="548" y="196" fill="#4f6055" font-family="IBM Plex Mono, monospace" font-size="9">detector screen</text>
    </svg>`;
}

export const body = `
  ${usec('08.1', 'Before Rutherford: the plum pudding model', 'In 1900 the atom was imagined as a soft sphere of positive charge with electrons embedded like fruit.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>J. J. Thomson had discovered the electron in 1897. Since atoms are neutral, he proposed that the negative electrons were scattered inside a diffuse, positively charged sphere. This was the <strong>plum pudding model</strong>.</p>
        <p>If that model were right, a fast, positively charged alpha particle fired at a thin metal foil should pass through almost undisturbed. The positive charge was spread out, so it could not produce a strong repulsion anywhere.</p>
        <div class="formula" style="font-size:.8rem">diffuse positive charge + embedded e⁻</div>
        <p>Rutherford's team tested exactly this prediction. Most alpha particles passed straight through. Some were deflected. A few bounced back toward the source.</p>
      </div>
      <div class="card">
        <div class="card-kicker">The prediction</div>
        <ul class="note-list" style="margin-top:12px">
          <li>Alpha particles are helium nuclei: 2 protons, 2 neutrons, charge +2.</li>
          <li>A thin gold foil is only a few thousand atoms thick.</li>
          <li>If charge is spread out, every alpha should pass through with a tiny deflection.</li>
          <li>Nothing should bounce back toward the source.</li>
        </ul>
      </div>
    </div>
  `)}

  ${usec('08.2', 'The gold-foil experiment', 'Ernest Rutherford, with Hans Geiger and Ernest Marsden, fired alpha particles at gold foil and counted where they went.', `
    <div class="card" style="padding:14px">
      ${experimentSVG()}
    </div>
    <div class="split" style="margin-top:16px">
      <div class="prose stack gap-sm">
        <p>A beam of alpha particles was aimed at a thin sheet of gold. A zinc-sulfide screen around the foil flashed when an alpha particle hit it, so the team could count particles at each angle.</p>
        <p>Most alpha particles went straight through. A small fraction were deflected through large angles. A small number, roughly one in 8,000, came almost straight back. Rutherford later described the result as being as surprising as firing a shell at tissue paper and having it bounce back.</p>
      </div>
      <div class="stack gap-sm">
        ${callout('', 'The observation that changed the model', 'A large-angle deflection requires a concentrated positive charge, far more concentrated than a spread-out sphere could provide.')}
        ${callout('trap', 'The foil is not the point', 'Gold was chosen because it can be rolled thin and is heavy. The conclusion is about atoms in general, not about gold specifically.')}
      </div>
    </div>
  `)}

  ${usec('08.3', 'Observations, conclusions, and the model that replaced it', 'Match each observation to the piece of the modern atom it reveals.', `
    ${dataTable(['Observation', 'Conclusion', 'What it tells you'], [
      ['Most alpha particles pass straight through', 'The atom is mostly empty space', 'Electrons occupy a volume far larger than the nucleus.'],
      ['Some are deflected at large angles', 'There is a concentrated positive charge', 'The nucleus repels the positive alpha particles.'],
      ['A few bounce almost straight back', 'The nucleus is tiny, dense, and contains most of the mass', 'Only a head-on encounter with a massive positive object can reverse the particle.'],
      ['The deflection pattern is the same for different foils', 'The nucleus is a general feature of atoms', 'It is not a property of gold alone.'],
    ])}
    <div class="grid grid-3" style="margin-top:18px">
      <div class="card">
        <div class="card-kicker">Finding 1</div>
        <h3 class="card-title" style="margin-top:8px">The atom is mostly empty</h3>
        <p class="muted" style="margin-top:8px;font-size:.82rem">If the nucleus were the size of a marble, the atom would be about the size of a football field. Almost all the volume contains only electrons.</p>
      </div>
      <div class="card">
        <div class="card-kicker">Finding 2</div>
        <h3 class="card-title" style="margin-top:8px">The nucleus is positive</h3>
        <p class="muted" style="margin-top:8px;font-size:.82rem">Alpha particles are positive, so the repulsion that turned them around had to come from a positive centre.</p>
      </div>
      <div class="card">
        <div class="card-kicker">Finding 3</div>
        <h3 class="card-title" style="margin-top:8px">The nucleus is dense</h3>
        <p class="muted" style="margin-top:8px;font-size:.82rem">Protons and neutrons pack nearly all the atom's mass into about 1/10,000 of its diameter.</p>
      </div>
    </div>
    ${example({
      label: 'Explain the result',
      q: 'Why did a small fraction of alpha particles deflect by more than 90°?',
      steps: ['The alpha particle is positive.', 'The nucleus is positive, so the two repel.', 'A close pass produces a strong repulsive force and a large deflection.', 'A nearly head-on approach reverses the particle\'s direction.'],
      answer: 'Close encounters with a small, dense, positive nucleus',
    })}
  `)}

  ${usec('08.4', 'What Rutherford could not explain', 'The nuclear model explained the scattering. It did not explain why atoms are stable.', `
    <div class="split">
      <div class="prose stack gap-sm">
        <p>Classical physics said an electron orbiting a nucleus should radiate energy continuously and spiral in within a tiny fraction of a second. Rutherford's model had no answer for why atoms are stable, and it did not explain why atoms emit only certain colors of light.</p>
        <p>Niels Bohr kept the nucleus but proposed that electrons occupy fixed energy levels. Only specific energies are allowed, so only specific photons are emitted. That model explained the hydrogen spectrum, and the idea of quantized energy led directly to E = hν.</p>
        ${callout('', 'The chain to remember', 'Thomson (plum pudding) → Rutherford (small dense positive nucleus) → Bohr (quantized electron energy levels) → modern quantum model.')}
      </div>
      <div class="stack gap-sm">
        ${dataTable(['Model', 'Key idea', 'Experiment that supported it'], [
          ['Thomson', 'Electrons embedded in a positive sphere', 'Cathode rays / electron discovery'],
          ['Rutherford', 'Tiny dense positive nucleus, mostly empty atom', 'Gold-foil alpha scattering'],
          ['Bohr', 'Electrons in fixed energy levels', 'Hydrogen line spectra'],
        ], 'compact')}
        <p class="q-hintline">The exam question is usually "What did Rutherford conclude?" The answer: small, dense, positive nucleus; atom mostly empty space; mass concentrated in the nucleus.</p>
      </div>
    </div>
  `)}
`;

export function init() {
  /* The scattering simulation lives in Rutherford Lab. */
}
