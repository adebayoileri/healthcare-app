import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Persists a value under the given key.
 * Objects and arrays are JSON-serialised automatically.
 */
export async function setItem(key, value) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

/**
 * Retrieves and deserialises the value stored under key.
 * Returns null if the key does not exist.
 */
export async function getItem(key) {
  const raw = await AsyncStorage.getItem(key);
  if (raw === null) return null;
  return JSON.parse(raw);
}

/**
 * Deletes the entry stored under key.
 */
export async function removeItem(key) {
  await AsyncStorage.removeItem(key);
}

/**
 * Returns all keys that start with the given prefix.
 * Pass an empty string to get every key.
 */
export async function getAllKeys(prefix = '') {
  const allKeys = await AsyncStorage.getAllKeys();
  if (!prefix) return allKeys;
  return allKeys.filter((k) => k.startsWith(prefix));
}

/**
 * Batch-retrieves values for the provided array of keys.
 * Returns a plain object mapping key → parsed value.
 */
export async function multiGet(keys) {
  const pairs = await AsyncStorage.multiGet(keys);
  const result = {};
  for (const [key, raw] of pairs) {
    result[key] = raw !== null ? JSON.parse(raw) : null;
  }
  return result;
}
