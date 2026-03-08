/**
 * Computes a 0–100 health score from five domains (20 pts each).
 * All parameters are optional — defaults yield a baseline of 20.
 *
 * Domains:
 *   1a. Vitals/HR    — recent heart-rate entry within last 7 days (15 pts)
 *   1b. Vitals/VO2Max— recent VO2Max entry within last 7 days (5 pts)
 *   2.  Sleep        — most recent sleep duration (hours) (20 pts)
 *   3.  Medications  — ratio of today's dose logs vs registered medications (20 pts)
 *   4.  Nutrition    — today's total calorie intake (20 pts)
 *   5.  Mood         — most recent mood score (1–5) (20 pts)
 */
export function computeHealthScore({
  heartRate = [],
  sleep = [],
  vo2max = [],
  medications = [],
  todayLogs = [],
  todayTotals = { calories: 0 },
  latestMood = null,
} = {}) {
  let score = 0;

  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;

  // Domain 1a — Heart Rate (0-15)
  if (heartRate.find((e) => new Date(e.timestamp).getTime() >= sevenDaysAgo)) score += 15;

  // Domain 1b — VO2Max (0-5)
  if (vo2max.find((e) => new Date(e.timestamp).getTime() >= sevenDaysAgo)) score += 5;

  // Domain 2 — Sleep (0-20): based on most recent value in hours
  if (sleep.length > 0) {
    const hrs = sleep[0].value;
    if (hrs >= 7 && hrs <= 9) score += 20;
    else if ((hrs >= 6 && hrs < 7) || (hrs > 9 && hrs <= 10)) score += 12;
    else score += 5;
  }

  // Domain 3 — Medications (0-20)
  if (medications.length === 0) score += 10;             // neutral: none registered
  else if (todayLogs.length >= medications.length) score += 20; // all logged today
  else if (todayLogs.length > 0) score += 10;            // some logged today

  // Domain 4 — Nutrition (0-20)
  const cal = todayTotals?.calories ?? 0;
  if (cal >= 1200) score += 20;
  else if (cal > 0) score += 10;

  // Domain 5 — Mood (0-20)
  if (!latestMood) score += 10;                          // neutral: none logged
  else score += ({ 5: 20, 4: 16, 3: 12, 2: 8, 1: 4 }[latestMood.score] ?? 10);

  return Math.min(100, Math.max(0, Math.round(score)));
}
