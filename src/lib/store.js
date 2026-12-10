/* Local progress: best score per game and mode, studied units, readiness. */

const KEY = 'chemfinal.v1';

const defaults = () => ({ best: {}, studied: {}, plays: {}, difficulty: {} });

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const data = JSON.parse(raw);
    return {
      best: data && typeof data.best === 'object' ? data.best : {},
      studied: data && typeof data.studied === 'object' ? data.studied : {},
      plays: data && typeof data.plays === 'object' ? data.plays : {},
      difficulty: data && typeof data.difficulty === 'object' ? data.difficulty : {},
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

const bestKey = (gameId, difficulty) => (difficulty === 'hard' ? `hard:${gameId}` : gameId);

export function getDifficulty(gameId) {
  return state.difficulty[gameId] === 'hard' ? 'hard' : 'normal';
}

export function setDifficulty(gameId, value) {
  if (value === 'hard') state.difficulty[gameId] = 'hard';
  else delete state.difficulty[gameId];
  persist();
}

export function getBest(gameId, difficulty = 'normal') {
  const value = state.best[bestKey(gameId, difficulty)];
  return Number.isFinite(value) ? value : null;
}

/** The best score in either mode, used by the hub and by readiness. */
export function bestAny(gameId) {
  const normal = getBest(gameId, 'normal');
  const hard = getBest(gameId, 'hard');
  if (normal === null) return hard;
  if (hard === null) return normal;
  return Math.max(normal, hard);
}

/** Save a score if it beats the previous best for that mode. Returns true when it is a new best. */
export function saveBest(gameId, pct, difficulty = 'normal') {
  const value = Math.max(0, Math.min(100, Math.round(pct)));
  const prev = getBest(gameId, difficulty);
  if (prev === null || value > prev) {
    state.best[bestKey(gameId, difficulty)] = value;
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
  const scores = gameIds.map((id) => bestAny(id)).filter((v) => v !== null);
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
