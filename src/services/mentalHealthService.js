import { setItem, removeItem, getAllKeys, multiGet } from './storage';

const PREFIX = '@mood';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Saves a new mood entry.
 * @param {number} score  — 1–5 (1 = very low, 5 = excellent)
 * @param {string} [notes]
 */
export async function addMoodEntry(score, notes = '') {
  const id = uid();
  const entry = {
    id,
    score: Number(score),
    notes,
    timestamp: new Date().toISOString(),
  };
  await setItem(`${PREFIX}:${id}`, entry);
  return entry;
}

/**
 * Returns all mood entries sorted newest-first.
 */
export async function getMoodEntries() {
  const keys = await getAllKeys(`${PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  return Object.values(map)
    .filter(Boolean)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Returns the most recent mood entry, or null.
 */
export async function getLatestMood() {
  const entries = await getMoodEntries();
  return entries[0] ?? null;
}

/**
 * Removes a mood entry by id.
 */
export async function deleteMoodEntry(id) {
  await removeItem(`${PREFIX}:${id}`);
}
