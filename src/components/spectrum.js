/* EM spectrum explorer + visible spectrum strip. */

import { EM_BANDS, VISIBLE } from '../data/spectrum.js';

function bandStyle(band) {
  if (band.key === 'visible') {
    return 'background:linear-gradient(90deg,#7c3aed,#2563eb 22%,#16a34a 42%,#eab308 62%,#ea580c 80%,#dc2626);color:#fff';
  }
  return `background:${band.color};color:${band.text}`;
}

function detailHTML(band) {
  return `
    <div class="bd-swatch" style="--sw:${band.key === 'visible' ? 'linear-gradient(135deg,#7c3aed,#16a34a,#dc2626)' : band.color}"></div>
    <div>
      <h4>${band.label}${band.key === 'visible' ? ' light' : ''}</h4>
      <p>${band.desc}</p>
      <div class="bd-meta">${band.range}${band.uses ? `, ${band.uses}` : ''}</div>
    </div>`;
}

export function spectrumHTML() {
  const visible = EM_BANDS.find((b) => b.key === 'visible');
  return `
    <div class="stack gap-sm" data-em-spectrum>
      <div class="spectrum" role="group" aria-label="Electromagnetic spectrum bands">
        ${EM_BANDS.map((band) => `
          <button type="button" class="band ${band.key}" data-band="${band.key}" style="${bandStyle(band)}" title="${band.label}, ${band.range}">
            ${band.abbr || band.label}
          </button>`).join('')}
      </div>
      <div class="spectrum-scale">
        <span>Longer wavelength, lower frequency, lower energy</span>
        <span>Shorter wavelength, higher frequency, higher energy</span>
      </div>
      <div class="band-detail" data-band-detail>
        ${detailHTML(visible)}
      </div>
      <div style="margin-top:14px">
        <div class="spectrum-caption">
          <span>Visible spectrum</span><span>700 nm to 400 nm</span>
        </div>
        <div class="visible-bar" aria-hidden="true"></div>
        <div class="spectrum-scale">
          ${VISIBLE.map((v) => `<span>${v.name}, ${v.range}</span>`).join('')}
        </div>
      </div>
    </div>`;
}

export function visibleColorChips() {
  return `<div class="swatches">${VISIBLE.map((v) => `<span class="swatch"><i style="--sw:${v.hex}"></i>${v.name}</span>`).join('')}</div>`;
}


export function initSpectrum(root) {
  const wrap = root.querySelector('[data-em-spectrum]');
  if (!wrap) return;
  const detail = wrap.querySelector('[data-band-detail]');
  const bands = [...wrap.querySelectorAll('[data-band]')];

  bands.forEach((btn) => {
    btn.addEventListener('click', () => {
      const band = EM_BANDS.find((b) => b.key === btn.dataset.band);
      if (!band) return;
      bands.forEach((b) => b.classList.toggle('active', b === btn));
      detail.innerHTML = detailHTML(band);
    });
  });
}
