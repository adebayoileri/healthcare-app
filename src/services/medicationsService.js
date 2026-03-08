import { setItem, removeItem, getAllKeys, multiGet } from './storage';

const MED_PREFIX = '@meds:med';
const LOG_PREFIX = '@meds:log';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Adds a new medication record.
 */
export async function addMedication(name, dosage, frequency, instructions = '') {
  const id = uid();
  const medication = {
    id,
    name,
    dosage,
    frequency,
    instructions,
    createdAt: new Date().toISOString(),
    active: true,
  };
  await setItem(`${MED_PREFIX}:${id}`, medication);
  return medication;
}

/**
 * Returns all active medications, sorted by creation date (newest first).
 */
export async function getMedications() {
  const keys = await getAllKeys(`${MED_PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  return Object.values(map)
    .filter(Boolean)
    .filter((m) => m.active)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Removes a medication and all its associated dose logs.
 */
export async function deleteMedication(id) {
  await removeItem(`${MED_PREFIX}:${id}`);

  // Remove linked dose logs
  const logKeys = await getAllKeys(`${LOG_PREFIX}:`);
  if (logKeys.length > 0) {
    const logMap = await multiGet(logKeys);
    const keysToDelete = Object.entries(logMap)
      .filter(([, log]) => log && log.medicationId === id)
      .map(([key]) => key);
    await Promise.all(keysToDelete.map((key) => removeItem(key)));
  }
}

/**
 * Records that a dose was taken.
 */
export async function logDose(medicationId, medicationName, notes = '') {
  const id = uid();
  const log = {
    id,
    medicationId,
    medicationName,
    timestamp: new Date().toISOString(),
    notes,
  };
  await setItem(`${LOG_PREFIX}:${id}`, log);
  return log;
}

/**
 * Returns all dose logs from today (midnight → now), newest first.
 */
export async function getTodayLogs() {
  const keys = await getAllKeys(`${LOG_PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  const midnight = new Date();
  midnight.setHours(0, 0, 0, 0);
  return Object.values(map)
    .filter(Boolean)
    .filter((log) => new Date(log.timestamp) >= midnight)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}

/**
 * Returns all dose logs for a specific medication, newest first.
 */
export async function getLogsForMedication(medicationId) {
  const keys = await getAllKeys(`${LOG_PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  return Object.values(map)
    .filter(Boolean)
    .filter((log) => log.medicationId === medicationId)
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
}
