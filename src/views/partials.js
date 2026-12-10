/* Authored HTML pieces shared by the unit pages. */

import { POLYATOMIC, PREFIXES } from '../data/compounds.js';
import { FLAME_TESTS } from '../data/spectrum.js';
import { chargeText, formulaHTML } from '../lib/dom.js';
import { bestAny, getBest } from '../lib/store.js';
import { unitByNum } from '../data/units.js';

export function usec(num, title, sub, body) {
  return `
    <section class="usec" id="sec-${num.replace(/\./g, '-')}">
      <div class="usec-head">
        <span class="usec-num">${num}</span>
        <div>
          <h2>${title}</h2>
          ${sub ? `<p class="usec-sub">${sub}</p>` : ''}
        </div>
      </div>
      ${body}
    </section>`;
}

export function formulaBlock(expr, note = '') {
  return `<div class="formula">${expr}${note ? `<span class="fx">${note}</span>` : ''}</div>`;
}

export function example({ label = 'Worked example', q, steps = [], answer, answerLabel = 'Answer' }) {
  return `
    <div class="example">
      <div class="example-head"><span>${label}</span><span>show your work</span></div>
      <div class="example-body">
        <p class="q">${q}</p>
        ${steps.length ? `<ol class="steps">${steps.map((s) => `<li>${s}</li>`).join('')}</ol>` : ''}
        ${answer ? `<div class="answer"><span class="k">${answerLabel}</span><span>${answer}</span></div>` : ''}
      </div>
    </div>`;
}

export function callout(kind, label, text) {
  const cls = kind === 'trap' ? 'callout trap' : 'callout';
  return `<div class="${cls}"><span class="ico">${label}</span><div>${text}</div></div>`;
}

export function dataTable(head, rows, className = '', attrs = '') {
  return `
    <div class="table-wrap">
      <table class="data ${className}" ${attrs}>
        <thead><tr>${head.map((h, i) => `<th${i === head.length - 1 && className.includes('right') ? ' style="text-align:right"' : ''}>${h}</th>`).join('')}</tr></thead>
        <tbody>${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>`;
}

export function polyatomicTableHTML() {
  return `
    <div class="search-row">
      <input type="search" id="ion-search" placeholder="Filter ions, sulfate, NO3…" aria-label="Filter polyatomic ions">
    </div>
    <div class="table-wrap table-scroll">
      <table class="data compact" id="ion-table">
        <thead><tr><th>Ion</th><th>Formula</th><th style="text-align:right">Charge</th></tr></thead>
        <tbody>
          ${POLYATOMIC.map((ion) => `
            <tr data-ion="${ion.name.toLowerCase()} ${ion.formula.toLowerCase()}">
              <td>${ion.name}${ion.alt ? `<span class="dim" style="font-weight:400"> (${ion.alt})</span>` : ''}</td>
              <td class="mono">${formulaHTML(ion.formula)}</td>
              <td class="num">${chargeText(ion.charge)}</td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

export function initPolyatomicSearch(root) {
  const input = root.querySelector('#ion-search');
  const table = root.querySelector('#ion-table');
  if (!input || !table) return;
  const rows = [...table.querySelectorAll('tbody tr')];
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase();
    rows.forEach((row) => {
      row.style.display = !q || row.dataset.ion.includes(q) ? '' : 'none';
    });
  });
}

export function prefixTableHTML() {
  return `
    <div class="grid grid-2" style="gap:8px">
      ${PREFIXES.map((p) => `
        <div class="concept" style="display:flex;align-items:center;gap:12px;padding:12px 14px">
          <span class="icon-tile" style="width:34px;height:34px;font-size:.8rem">${p.n}</span>
          <div style="min-width:0">
            <h4 style="margin:0">${p.prefix}</h4>
            <p style="margin-top:3px;font-size:.7rem">${p.example}</p>
          </div>
        </div>`).join('')}
    </div>`;
}

export function flameTableHTML() {
  return `
    <div class="table-wrap">
      <table class="data compact">
        <thead><tr><th>Metal</th><th>Example salt</th><th>Flame color</th></tr></thead>
        <tbody>
          ${FLAME_TESTS.map((f) => `
            <tr>
              <td>${f.metal}</td>
              <td class="mono">${formulaHTML(f.salt)}</td>
              <td><span class="swatch"><i style="--sw:${f.hex}"></i>${f.color}</span></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;
}

const MODE_LABELS = {
  quiz: 'Quiz',
  custom: 'Interactive',
};

export function gameCardHTML(game) {
  const best = bestAny(game.id);
  const hard = getBest(game.id, 'hard');
  return `
    <a class="game-card" href="#/game/${game.id}" data-accent="${game.accent}">
      <div class="g-top">
        <span class="g-num">${String(game.num).padStart(2, '0')}</span>
        <span class="g-unit">Unit ${game.unit}</span>
      </div>
      <h3>${game.title}</h3>
      <p>${game.tagline}</p>
      <div class="g-foot">
        <span>${MODE_LABELS[game.mode] || game.mode}</span>
        <span class="g-best">${best === null ? 'Not played' : `Best ${best}%`}${hard !== null ? '<span class="g-hard">Hard</span>' : ''}</span>
      </div>
    </a>`;
}

export function unitCardHTML(unit, progress) {
  const u = unitByNum(unit.num);
  return `
    <a class="unit-card" href="#/unit/${unit.num}" data-accent="${unit.accent}">
      <span class="ghost-num">${unit.num}</span>
      <div class="u-top">
        <span class="u-index">Unit ${String(unit.num).padStart(2, '0')}</span>
      </div>
      <h3>${unit.title}</h3>
      <p class="u-topics">${unit.topics}</p>
      <div class="u-foot">
        <span class="dot"></span>
        <span>${u.games.length} game${u.games.length === 1 ? '' : 's'}</span>
        <span class="meter"><i style="width:${progress}%"></i></span>
        <span>${progress}%</span>
      </div>
    </a>`;
}

