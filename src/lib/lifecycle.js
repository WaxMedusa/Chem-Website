/* Route-level cleanup so timers and animation frames stop on navigation. */

let cleanups = [];

export function onTeardown(fn) {
  if (typeof fn === 'function') cleanups.push(fn);
  return () => {
    cleanups = cleanups.filter((f) => f !== fn);
    try { fn(); } catch { /* noop */ }
  };
}

export function teardown() {
  const fns = cleanups;
  cleanups = [];
  for (const fn of fns) {
    try { fn(); } catch { /* one bad cleanup must not block the rest */ }
  }
}
