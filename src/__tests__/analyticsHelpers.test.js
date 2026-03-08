import {
  aggregateCaloriesByDay,
  avgMoodThisWeek,
  avgSleepThisWeek,
  buildSevenDayAdherence,
} from '../utils/analyticsHelpers';

function daysAgoISO(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}

describe('aggregateCaloriesByDay', () => {
  it('returns 7 items (one per day) even with no entries', () => {
    const result = aggregateCaloriesByDay([]);
    expect(result).toHaveLength(7);
    result.forEach((d) => expect(d.value).toBe(0));
  });

  it('sums multiple entries on the same day', () => {
    const today = new Date().toISOString().slice(0, 10);
    const entries = [
      { id: '1', calories: 300, timestamp: `${today}T08:00:00.000Z` },
      { id: '2', calories: 500, timestamp: `${today}T13:00:00.000Z` },
    ];
    const result = aggregateCaloriesByDay(entries);
    const todayResult = result[result.length - 1]; // last entry = today
    expect(todayResult.value).toBe(800);
  });

  it('returns zero for days with no matching entries', () => {
    // Entry from 10 days ago — outside the 7-day window
    const entries = [{ id: '1', calories: 400, timestamp: daysAgoISO(10) }];
    const result = aggregateCaloriesByDay(entries);
    result.forEach((d) => expect(d.value).toBe(0));
  });
});

describe('avgMoodThisWeek', () => {
  it('returns null when no entries', () => {
    expect(avgMoodThisWeek([])).toBeNull();
  });

  it('returns correct average for entries within last 7 days', () => {
    const entries = [
      { id: '1', score: 4, timestamp: daysAgoISO(1) },
      { id: '2', score: 2, timestamp: daysAgoISO(3) },
    ];
    expect(avgMoodThisWeek(entries)).toBe(3);
  });

  it('ignores entries older than 7 days', () => {
    const entries = [
      { id: '1', score: 5, timestamp: daysAgoISO(8) },
    ];
    expect(avgMoodThisWeek(entries)).toBeNull();
  });
});

describe('avgSleepThisWeek', () => {
  it('returns null when no entries', () => {
    expect(avgSleepThisWeek([])).toBeNull();
  });

  it('returns correct average hours', () => {
    const entries = [
      { id: '1', value: 8, timestamp: daysAgoISO(1) },
      { id: '2', value: 6, timestamp: daysAgoISO(2) },
    ];
    expect(avgSleepThisWeek(entries)).toBe(7);
  });
});

describe('buildSevenDayAdherence', () => {
  it('returns 7 booleans', () => {
    expect(buildSevenDayAdherence([])).toHaveLength(7);
  });

  it('marks day as true when a dose log exists for that day', () => {
    const logs = [{ id: 'l1', timestamp: daysAgoISO(0) }]; // today
    const result = buildSevenDayAdherence(logs);
    expect(result[6]).toBe(true); // index 6 = today
  });

  it('marks all false when no logs', () => {
    const result = buildSevenDayAdherence([]);
    result.forEach((v) => expect(v).toBe(false));
  });

  it('ignores logs older than 7 days', () => {
    const logs = [{ id: 'l1', timestamp: daysAgoISO(8) }];
    const result = buildSevenDayAdherence(logs);
    result.forEach((v) => expect(v).toBe(false));
  });
});
