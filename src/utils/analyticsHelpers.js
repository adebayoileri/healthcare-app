/**
 * Pure aggregation helpers for the Analytics/Insights screen.
 * No React imports — safe to use in tests without mocking.
 */

/**
 * Groups nutrition entries by calendar day for the last 7 days.
 * @param {Array} entries — from nutritionService.getEntries() (newest-first)
 * @returns {Array<{id: string, value: number, timestamp: string}>}
 *   7 items, oldest first, compatible with VitalChart's data prop.
 */
export function aggregateCaloriesByDay(entries) {
  const days = [];
  const now = new Date();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    d.setHours(0, 0, 0, 0);
    const dateStr = d.toISOString().slice(0, 10);

    const calories = entries
      .filter((e) => e.timestamp.slice(0, 10) === dateStr)
      .reduce((sum, e) => sum + (e.calories || 0), 0);

    // Use noon on each day as the timestamp so VitalChart places it correctly
    const noon = new Date(d);
    noon.setHours(12, 0, 0, 0);

    days.push({ id: dateStr, value: calories, timestamp: noon.toISOString() });
  }

  return days;
}

/**
 * @param {Array} moodEntries — from MentalHealthContext
 * @returns {number|null} — average score 1–5 for entries in last 7 days, or null
 */
export function avgMoodThisWeek(moodEntries) {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = moodEntries.filter(
    (e) => new Date(e.timestamp).getTime() >= cutoff
  );
  if (recent.length === 0) return null;
  const sum = recent.reduce((s, e) => s + e.score, 0);
  return Math.round((sum / recent.length) * 10) / 10;
}

/**
 * @param {Array} sleepEntries — from VitalsContext.sleep (newest-first)
 * @returns {number|null} — average hours for last 7 days, or null
 */
export function avgSleepThisWeek(sleepEntries) {
  const cutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
  const recent = sleepEntries.filter(
    (e) => new Date(e.timestamp).getTime() >= cutoff
  );
  if (recent.length === 0) return null;
  const sum = recent.reduce((s, e) => s + e.value, 0);
  return Math.round((sum / recent.length) * 10) / 10;
}

/**
 * @param {Array} upcoming — from ScheduleContext
 * @returns {number|null} — days until soonest future appointment, or null
 */
export function daysUntilNextAppointment(upcoming) {
  if (!upcoming || upcoming.length === 0) return null;
  const now = Date.now();
  const future = upcoming
    .map((a) => new Date(a.dateTime).getTime())
    .filter((t) => t > now);
  if (future.length === 0) return null;
  const nearest = Math.min(...future);
  return Math.ceil((nearest - now) / (24 * 60 * 60 * 1000));
}

/**
 * @param {Array} medications — registered meds from MedicationsContext
 * @param {Array} todayLogs — today's dose logs from MedicationsContext
 * @returns {number} — percentage 0–100 (100 if no meds registered)
 */
export function medicationAdherenceToday(medications, todayLogs) {
  if (!medications || medications.length === 0) return 100;
  const pct = (todayLogs.length / medications.length) * 100;
  return Math.min(100, Math.round(pct));
}

/**
 * Maps mood entries to VitalChart-compatible objects.
 * @param {Array} moodEntries — from MentalHealthContext
 * @returns {Array<{id: string, value: number, timestamp: string}>}
 */
export function moodEntriesToChartData(moodEntries) {
  return moodEntries.map((e) => ({
    id: e.id,
    value: e.score,
    timestamp: e.timestamp,
  }));
}

/**
 * Returns a boolean[7] showing whether a dose was logged each day.
 * Index 0 = 7 days ago, index 6 = today.
 * @param {Array} logs — dose logs already filtered for one medication
 * @returns {boolean[]}
 */
export function buildSevenDayAdherence(logs) {
  const result = Array(7).fill(false);
  const now = new Date();
  now.setHours(23, 59, 59, 999);

  for (const log of logs) {
    const d = new Date(log.timestamp);
    const daysAgo = Math.floor(
      (now.getTime() - d.getTime()) / (24 * 60 * 60 * 1000)
    );
    if (daysAgo >= 0 && daysAgo < 7) {
      result[6 - daysAgo] = true;
    }
  }

  return result;
}
