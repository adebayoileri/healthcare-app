import { setItem, removeItem, getAllKeys, multiGet } from './storage';

const PREFIX = '@schedule';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Saves a new appointment.
 * @param {string} title       — e.g. "Annual Physical"
 * @param {string} doctor      — e.g. "Dr. Smith"
 * @param {string} location    — e.g. "City Medical Centre"
 * @param {string} dateTime    — ISO 8601 string of appointment date/time
 * @param {string} [type]      — 'General' | 'Dental' | 'Eye' | 'Specialist' | 'Other'
 * @param {string} [notes]
 */
export async function addAppointment(
  title,
  doctor,
  location,
  dateTime,
  type = 'General',
  notes = ''
) {
  const id = uid();
  const appt = {
    id,
    title,
    doctor,
    location,
    dateTime,
    type,
    notes,
    createdAt: new Date().toISOString(),
  };
  await setItem(`${PREFIX}:${id}`, appt);
  return appt;
}

/**
 * Returns all appointments sorted by dateTime ascending (nearest first).
 */
export async function getAppointments() {
  const keys = await getAllKeys(`${PREFIX}:`);
  if (keys.length === 0) return [];
  const map = await multiGet(keys);
  return Object.values(map)
    .filter(Boolean)
    .sort((a, b) => new Date(a.dateTime) - new Date(b.dateTime));
}

/**
 * Returns only future appointments (dateTime > now), nearest first.
 */
export async function getUpcomingAppointments() {
  const all = await getAppointments();
  const now = new Date();
  return all.filter((a) => new Date(a.dateTime) > now);
}

/**
 * Removes an appointment.
 */
export async function deleteAppointment(id) {
  await removeItem(`${PREFIX}:${id}`);
}
