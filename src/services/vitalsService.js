import { setItem, removeItem, getAllKeys, multiGet } from './storage';

const PREFIX = '@vitals';

/** Returns a compact unique ID string. */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Persists a new vitals entry.
 * @param {'heartRate'|'sleep'|'vo2max'} type
 * @param {number} value
 * @param {string} [notes]
 * @returns {Promise<{id, type, value, timestamp, notes}>}
 */
export async function addEntry(type, value, notes = '') {
  const id = uid();
  const entry = {
    id,
    type,
    value: Number(value),
    timestamp: new Date().toISOString(),
    notes,
  };
  await setItem(`${PREFIX}:${type}:${id}`, entry);
  return entry;
}

/**
 * Returns all entries for the given type, sorted newest-first.
 */
export async function getEntries(type) {
  const keys = await getAllKeys(`${PREFIX}:${type}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  const entries = Object.values(map).filter(Boolean);
  return entries.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Removes a single entry.
 */
export async function deleteEntry(type, id) {
  await removeItem(`${PREFIX}:${type}:${id}`);
}

/**
 * Returns the most recent entry for the given type, or null.
 */
export async function getLatest(type) {
  const entries = await getEntries(type);
  return entries.length > 0 ? entries[0] : null;
}
