import { setItem, removeItem, getAllKeys, multiGet } from './storage';

const PREFIX = '@nutrition';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function todayMidnight() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * Saves a food / meal entry.
 * calories is required; protein, carbs, fat are optional (default 0).
 */
export async function addEntry(
  name,
  calories,
  protein = 0,
  carbs = 0,
  fat = 0,
  mealType = 'Snack',
  notes = ''
) {
  const id = uid();
  const entry = {
    id,
    name,
    calories: Number(calories),
    protein: Number(protein),
    carbs: Number(carbs),
    fat: Number(fat),
    mealType,
    timestamp: new Date().toISOString(),
    notes,
  };
  await setItem(`${PREFIX}:${id}`, entry);
  return entry;
}

/**
 * Returns all entries sorted newest-first.
 */
export async function getEntries() {
  const keys = await getAllKeys(`${PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  return Object.values(map)
    .filter(Boolean)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Returns today's entries (midnight → now), newest-first.
 */
export async function getTodayEntries() {
  const all = await getEntries();
  const midnight = todayMidnight();
  return all.filter((e) => new Date(e.timestamp) >= midnight);
}

/**
 * Removes an entry.
 */
export async function deleteEntry(id) {
  await removeItem(`${PREFIX}:${id}`);
}

/**
 * Returns summed macros for today.
 */
export async function getTodayTotals() {
  const entries = await getTodayEntries();
  return entries.reduce(
    (acc, e) => ({
      calories: acc.calories + (e.calories || 0),
      protein: acc.protein + (e.protein || 0),
      carbs: acc.carbs + (e.carbs || 0),
      fat: acc.fat + (e.fat || 0),
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );
}
