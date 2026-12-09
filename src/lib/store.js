/* Local progress: best score per game, studied units, readiness. */

const KEY = 'chemfinal.v1';

const defaults = () => ({ best: {}, studied: {}, plays: {} });

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw);
    return {
      best: data && typeof data.best === 'object' ? data.best : {},
      studied: data && typeof data.studied === 'object' ? data.studied : {},
      plays: data && typeof data.plays === 'object' ? data.plays : {},
    };
  } catch {
    return defaults();
  }
}

let state = read();

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    /* storage can be unavailable in private modes; the app still works */
  }
}

export function getBest(gameId) {
  return Number.isFinite(state.best[gameId]) ? state.best[gameId] : null;
}

/** Save a score if it beats the previous best. Returns true when it is a new best. */
export function saveBest(gameId, pct) {
  const value = Math.max(0, Math.min(100, Math.round(pct)));
  const prev = getBest(gameId);
  if (prev === null || value > prev) {
    state.best[gameId] = value;
    persist();
    return value !== prev;
  }
  return false;
}

export function recordPlay(gameId) {
  state.plays[gameId] = (state.plays[gameId] || 0) + 1;
  persist();
}

export function isStudied(unit) {
  return Boolean(state.studied[unit]);
}

export function setStudied(unit, value = true) {
  if (value) state.studied[unit] = true;
  else delete state.studied[unit];
  persist();
}

/** 0–100 readiness for a unit: 45% studied flag, 55% average game score. */
export function unitReadiness(unitNum, gameIds = []) {
  const scores = gameIds.map((id) => getBest(id)).filter((v) => v !== null);
  const avg = scores.length ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  const studied = isStudied(unitNum) ? 100 : 0;
  if (!scores.length && !studied) return 0;
  return Math.round(avg * 0.55 + studied * 0.45);
}

export function overallReadiness(units) {
  if (!units.length) return 0;
  const total = units.reduce((sum, u) => sum + unitReadiness(u.num, u.games), 0);
  return Math.round(total / units.length);
}

