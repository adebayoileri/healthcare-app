import { setItem, removeItem, getAllKeys, multiGet } from './storage';

const PREFIX = '@bp';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export async function addReading(systolic, diastolic, notes = '') {
  const id = uid();
  const entry = {
    id,
    systolic: Number(systolic),
    diastolic: Number(diastolic),
    timestamp: new Date().toISOString(),
    notes,
  };
  await setItem(`${PREFIX}:${id}`, entry);
  return entry;
}

export async function getReadings() {
  const keys = await getAllKeys(`${PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  return Object.values(map)
    .filter(Boolean)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

export async function deleteReading(id) {
  await removeItem(`${PREFIX}:${id}`);
}

export async function getLatestReading() {
  const readings = await getReadings();
  return readings.length > 0 ? readings[0] : null;
}
