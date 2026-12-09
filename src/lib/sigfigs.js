/* Significant-figure analysis, shared by the inspector and Sig Fig Sniper. */

export function analyzeSigFigs(raw) {
  const input = String(raw ?? '').trim();
  if (!input) return null;

  const parts = input.split(/[×x]\s*10/);
  let coefficient = parts[0].replace(/,/g, '').replace(/[^0-9.\-+]/g, '');
  const exponentRaw = parts[1] ? parts[1].replace(/\^/g, '').trim() : '';
  const scientific = Boolean(exponentRaw);

  if (!coefficient) return null;
  if (coefficient.startsWith('+')) coefficient = coefficient.slice(1);

  const chars = [...coefficient];
  const sig = new Array(chars.length).fill(false);
  let seenNonZero = false;

  for (let i = 0; i < chars.length; i += 1) {
    const c = chars[i];
    if (!/\d/.test(c)) continue;
    if (c !== '0') {
      sig[i] = true;
      seenNonZero = true;
    } else if (!seenNonZero) {
      sig[i] = false;
    } else {
      const laterNonZero = chars.slice(i + 1).some((ch) => /[1-9]/.test(ch));
      if (laterNonZero) sig[i] = true;
      else sig[i] = coefficient.includes('.');
    }
  }

  if (scientific) {
    chars.forEach((c, i) => { if (/\d/.test(c)) sig[i] = true; });
  }

  const hasDecimal = coefficient.includes('.');
  const allZero = !chars.some((c) => /[1-9]/.test(c));
  if (allZero && !scientific) {
    if (hasDecimal) {
      const dot = chars.indexOf('.');
      chars.forEach((c, i) => { if (i > dot && /\d/.test(c)) sig[i] = true; });
    }
    if (!sig.some(Boolean)) {
      const lastDigit = chars.reduce((last, c, i) => (/\d/.test(c) ? i : last), -1);
      if (lastDigit >= 0) sig[lastDigit] = true;
    }
  }

  const count = sig.filter(Boolean).length;
  const notes = [];

  if (scientific) {
    notes.push('In scientific notation, every digit in the coefficient is significant.');
  } else if (allZero) {
    notes.push(hasDecimal
      ? 'An all-zero measurement is ambiguous. Zeros after the decimal point are counted here; use scientific notation to make the precision explicit.'
      : 'A bare zero is ambiguous. It counts as one significant figure here; write 0.0 or use scientific notation to show more precision.');
  } else {
    const firstNonZero = chars.findIndex((c) => /[1-9]/.test(c));
    if (firstNonZero > 0) notes.push('Leading zeros are placeholders, so they never count.');
    if (chars.some((c, i) => c === '0' && !sig[i] && seenNonZeroBefore(chars, i))) {
      notes.push('The trailing zeros do not count because there is no decimal point.');
    }
    if (chars.some((c, i) => c === '0' && sig[i] && i > firstNonZero)) {
      notes.push(hasDecimal ? 'A zero between significant digits, or after the decimal point, counts.' : 'A zero trapped between significant digits counts.');
    }
    if (!notes.length) notes.push('Every digit shown is significant.');
  }

  return { chars, sig, count, coefficient, exponent: exponentRaw, scientific, hasDecimal, note: notes.join(' ') };
}

function seenNonZeroBefore(chars, index) {
  for (let i = 0; i < index; i += 1) {
    if (/[1-9]/.test(chars[i])) return true;
  }
  return false;
}

export function markedNumberHTML(result) {
  if (!result) return '';
  return result.chars.map((c, i) => {
    if (!/\d/.test(c)) return `<span class="sf-plain">${c}</span>`;
    return result.sig[i]
      ? `<span class="sf-sig" title="significant">${c}</span>`
      : `<span class="sf-zero" title="not significant">${c}</span>`;
  }).join('') + (result.scientific ? ` <span class="sf-exp">× 10${result.exponent}</span>` : '');
}
