/* Small chemistry helpers shared by units and games. */

import { supNum } from './dom.js';

/** Charge suffix for isotope notation: +2 → ²⁺, −1 → ⁻, 0 → ''. */
export function isotopeSuffix(charge) {
  if (!charge) return '';
  const sign = charge > 0 ? '⁺' : '⁻';
  const mag = Math.abs(charge);
  return `${mag === 1 ? '' : supNum(mag)}${sign}`;
}

/** Greatest common divisor, used for charge balancing. */
export function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

export function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}
