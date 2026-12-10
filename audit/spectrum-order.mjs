import { SPECTRUM_ROUNDS, HARD_SPECTRUM_ROUNDS } from '../src/games/spectrum-sort.js';
import { VISIBLE } from '../src/data/spectrum.js';

const bandRank = { radio: 0, micro: 1, ir: 2, visible: 3, uv: 4, xray: 5, gamma: 6 };
const visRank = Object.fromEntries(VISIBLE.map((v, i) => [v.name, i])); // Red 0 (long) .. Violet 5 (short)
let bad = 0;

const expectedDir = (prompt) => {
  if (/lowest to highest frequency/.test(prompt)) return 'up';
  if (/highest to lowest frequency/.test(prompt)) return 'down';
  if (/decreasing frequency/.test(prompt)) return 'down';
  if (/increasing frequency/.test(prompt)) return 'up';
  if (/longest to shortest wavelength/.test(prompt)) return 'up';
  if (/shortest to longest wavelength/.test(prompt)) return 'down';
  if (/decreasing wavelength/.test(prompt)) return 'up';
  if (/increasing wavelength/.test(prompt)) return 'down';
  if (/lowest to highest energy/.test(prompt)) return 'up';
  if (/highest to lowest energy/.test(prompt)) return 'down';
  if (/decreasing energy/.test(prompt)) return 'down';
  if (/increasing energy/.test(prompt)) return 'up';
  return null;
};

for (const [mode, pool] of [['normal', SPECTRUM_ROUNDS], ['hard', HARD_SPECTRUM_ROUNDS]]) {
  console.log(`${mode}: ${pool.length} orderings`);
  for (const r of pool) {
    const isVisible = r.items.every((i) => i.key in visRank);
    const rank = isVisible ? visRank : bandRank;
    const dir = expectedDir(r.prompt);
    const ranks = r.order.map((k) => rank[k]);
    const keysOk = new Set(r.items.map((i) => i.key)).size === r.items.length
      && r.items.length === r.order.length
      && r.items.every((i) => r.order.includes(i.key));
    const mono = dir === 'up' ? ranks.every((v, i) => i === 0 || v > ranks[i - 1])
      : ranks.every((v, i) => i === 0 || v < ranks[i - 1]);
    const ok = dir !== null && keysOk && mono;
    if (!ok) bad += 1;
    console.log(`  ${ok ? 'ok  ' : 'FAIL'} ${r.prompt} [${r.order.join(' > ')}]`);
  }
}
console.log(bad === 0 ? '\nSPECTRUM ORDERS OK' : `\nSPECTRUM ORDER FAILURES: ${bad}`);
