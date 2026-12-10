/* Shuffle bags: questions do not repeat until the bank runs out. */

import { shuffle } from './dom.js';

const KEY = 'chemfinal.bags.v1';
const memory = new Map();
let loaded = false;

function load() {
  if (loaded) return;
  loaded = true;
  try {
    const raw = localStorage.getItem(KEY);
    const data = raw ? JSON.parse(raw) : null;
    if (data && typeof data === 'object') {
      for (const [key, list] of Object.entries(data)) {
        if (Array.isArray(list)) memory.set(key, list);
      }
    }
  } catch {
    /* storage can be unavailable; the in-memory bag still works */
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(Object.fromEntries(memory)));
  } catch {
    /* ignore */
  }
}

function bag(key) {
  load();
  return memory.get(key) || [];
}

function set(key, list) {
  load();
  memory.set(key, list);
  save();
}

/**
 * Draw `count` ids from `ids`, in order, without repeats until every id is used.
 * Asking for the whole pool returns all of it and starts a fresh cycle.
 */
export function drawIds(key, ids, count) {
  const want = Math.min(count, ids.length);
  if (want <= 0) return [];
  if (want >= ids.length) {
    set(key, []);
    return shuffle(ids.slice());
  }

  let current = bag(key).filter((id) => ids.includes(id));
  if (current.length < want) {
    const used = new Set(current);
    current = [...current, ...shuffle(ids.filter((id) => !used.has(id)))];
  }

  const picked = current.slice(0, want);
  set(key, current.slice(want));
  return picked;
}

/**
 * Draw `count` made questions for an audit sample: prompts stay unique, but
 * concept tags may repeat so a small bank can supply a large review sample.
 */
export function drawSample(count, make) {
  const out = [];
  const prompts = new Set();
  let guard = count * 200 + 500;
  while (out.length < count && guard > 0) {
    guard -= 1;
    const q = make();
    if (!q || typeof q.prompt !== 'string' || prompts.has(q.prompt)) continue;
    prompts.add(q.prompt);
    out.push(q);
  }
  return out;
}

/**
 * Draw `count` made questions and avoid prompts used in earlier rounds.
 * A concept never repeats inside one round; when the bank cannot supply
 * `count` distinct concepts, the call fails instead of silently repeating.
 */
export function drawUnique(key, count, make) {
  const recent = new Set(bag(key));
  const now = new Set();
  const concepts = new Set();
  const out = [];

  let guard = count * 160 + 240;
  while (out.length < count && guard > 0) {
    guard -= 1;
    const q = make();
    if (!q || typeof q.prompt !== 'string') continue;
    const concept = q.concept || q.prompt;
    if (recent.has(q.prompt) || now.has(q.prompt) || concepts.has(concept)) continue;
    now.add(q.prompt);
    concepts.add(concept);
    out.push(q);
  }

  if (out.length < count) {
    let extra = count * 160;
    while (out.length < count && extra > 0) {
      extra -= 1;
      const q = make();
      if (!q || typeof q.prompt !== 'string') continue;
      const concept = q.concept || q.prompt;
      if (now.has(q.prompt) || concepts.has(concept)) continue;
      now.add(q.prompt);
      concepts.add(concept);
      out.push(q);
    }
  }

  if (out.length < count) {
    throw new Error(`drawUnique(${key}) could only build ${out.length} of ${count} distinct concepts`);
  }

  set(key, [...recent, ...now].slice(-600));
  return out;
}

/** Forget every stored bag. */
export function resetPools() {
  load();
  memory.clear();
  save();
}
