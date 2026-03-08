import { setItem, removeItem, getAllKeys, multiGet } from './storage';

const PREFIX = '@medical';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Saves a new medical note.
 * @param {string} title
 * @param {string} content
 * @param {string} date  — display date string, e.g. "15/06/2025"
 */
export async function addNote(title, content, date) {
  const id = uid();
  const note = {
    id,
    title,
    content,
    date,
    createdAt: new Date().toISOString(),
  };
  await setItem(`${PREFIX}:${id}`, note);
  return note;
}

/**
 * Returns all medical notes sorted newest-first (by createdAt).
 */
export async function getNotes() {
  const keys = await getAllKeys(`${PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  return Object.values(map)
    .filter(Boolean)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

/**
 * Removes a medical note by id.
 */
export async function deleteNote(id) {
  await removeItem(`${PREFIX}:${id}`);
}
