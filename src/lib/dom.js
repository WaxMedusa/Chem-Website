/* Small DOM + formatting helpers shared by every view. */

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
}

export function h(tag, attrs = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === null || value === undefined || value === false) continue;
    if (key === 'class') el.className = value;
    else if (key === 'html') el.innerHTML = value;
    else if (key === 'dataset') Object.assign(el.dataset, value);
    else if (key.startsWith('on') && typeof value === 'function') {
      el.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) el.setAttribute(key, '');
    else el.setAttribute(key, value);
  }
  append(el, children);
  return el;
}

export function append(el, children) {
  for (const child of children.flat(4)) {
    if (child === null || child === undefined || child === false) continue;
    el.append(child instanceof Node ? child : document.createTextNode(String(child)));
  }
  return el;
}

export const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
export const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function sample(arr, n) {
  return shuffle(arr).slice(0, Math.min(n, arr.length));
}

const SUP = {
  '-': '⁻', '+': '⁺', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
  '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
};
const SUP_REVERSE = Object.fromEntries(Object.entries(SUP).map(([k, v]) => [v, k]));

export function supNum(n) {
  return String(n).split('').map((c) => SUP[c] ?? c).join('');
}


/** Format a number into scientific notation with real superscripts. */
export function sci(x, sig = 2) {
  if (x === 0) return '0';
  if (!Number.isFinite(x)) return 'n/a';
  let exp = Math.floor(Math.log10(Math.abs(x)));
  let mant = x / 10 ** exp;
  if (Math.abs(mant) >= 9.995) {
    mant /= 10;
    exp += 1;
  }
  const decimals = Math.max(0, sig - 1);
  return `${mant.toFixed(decimals)} × 10${supNum(exp)}`;
}

export function fmt(x, digits = 2) {
  if (!Number.isFinite(x)) return 'n/a';
  const abs = Math.abs(x);
  if (abs !== 0 && (abs >= 1e5 || abs < 0.001)) return sci(x, 3);
  return Number(x.toFixed(digits)).toString();
}

/**
 * Tolerant number parser for student input.
 * Accepts 3.06e-19, 3.06 × 10^-19, 3.06 x 10⁻¹⁹, 1,200.5, −4.2
 */
export function parseNum(raw) {
  if (typeof raw === 'number') return raw;
  if (raw == null) return NaN;
  let s = String(raw).trim().toLowerCase();
  if (!s) return NaN;
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (c) => SUP_REVERSE[c] ?? c);
  s = s.replace(/[×·∙]/g, 'x').replace(/[−–]/g, '-').replace(/,/g, '').replace(/\s+/g, '');
  s = s.replace(/x10\^?([+-]?\d+)/, 'e$1');
  s = s.replace(/10\^([+-]?\d+)/, '1e$1');
  const match = s.match(/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/);
  if (!match) return NaN;
  return Number(match[0]);
}

/** Convert formula digits to <sub> for display. */
export function formulaHTML(formula) {
  return esc(formula).replace(/(?<=[A-Za-z)\]])(\d+)/g, '<sub>$1</sub>');
}

export function chargeText(charge) {
  if (charge === 0) return '0';
  const sign = charge > 0 ? '+' : '−';
  const mag = Math.abs(charge);
  return `${mag === 1 ? '' : mag}${sign}`;
}

export function toast(message) {
  const node = document.getElementById('toast');
  if (!node) return;
  node.textContent = message;
  node.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => node.classList.remove('show'), 1900);
}

