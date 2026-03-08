import { computeHealthScore } from '../utils/healthScore';

const now = new Date().toISOString();
const recentTimestamp = now;
const oldTimestamp = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();

describe('computeHealthScore', () => {
  it('returns 20 as baseline when all inputs are empty', () => {
    expect(computeHealthScore({})).toBe(20);
  });

  it('awards 15 pts for a heart rate entry within last 7 days', () => {
    const score = computeHealthScore({ heartRate: [{ id: '1', value: 72, timestamp: recentTimestamp }] });
    expect(score).toBeGreaterThanOrEqual(35); // baseline 20 + 15 HR pts
  });

  it('awards 5 pts for a VO2Max entry within last 7 days', () => {
    const withVO2 = computeHealthScore({ vo2max: [{ id: '1', value: 45, timestamp: recentTimestamp }] });
    const without = computeHealthScore({});
    expect(withVO2 - without).toBe(5);
  });

  it('awards 0 pts for a VO2Max entry older than 7 days', () => {
    const withOldVO2 = computeHealthScore({ vo2max: [{ id: '1', value: 45, timestamp: oldTimestamp }] });
    expect(withOldVO2).toBe(computeHealthScore({}));
  });

  it('awards 0 vitals pts for a heart rate entry older than 7 days', () => {
    const withOld = computeHealthScore({ heartRate: [{ id: '1', value: 72, timestamp: oldTimestamp }] });
    const withNone = computeHealthScore({});
    expect(withOld).toBe(withNone); // no vitals bonus for old entry
  });

  it('awards 20 pts for sleep between 7–9 hrs, 12 pts for 6 hrs', () => {
    const optimal = computeHealthScore({ sleep: [{ id: '1', value: 8, timestamp: now }] });
    const borderline = computeHealthScore({ sleep: [{ id: '1', value: 6, timestamp: now }] });
    expect(optimal).toBeGreaterThan(borderline);
    // optimal adds 20 sleep pts vs 12 for borderline
    expect(optimal - borderline).toBe(8);
  });

  it('returns 100 for a fully ideal dataset', () => {
    const score = computeHealthScore({
      heartRate: [{ id: '1', value: 72, timestamp: recentTimestamp }],
      vo2max: [{ id: '3', value: 45, timestamp: recentTimestamp }],
      sleep: [{ id: '2', value: 8, timestamp: now }],
      medications: [{ id: 'med1' }],
      todayLogs: [{ id: 'log1' }],
      todayTotals: { calories: 2000 },
      latestMood: { score: 5 },
    });
    expect(score).toBe(100);
  });

  it('never returns a value outside 0–100', () => {
    const score = computeHealthScore({
      heartRate: [{ id: '1', value: 72, timestamp: recentTimestamp }],
      sleep: [{ id: '2', value: 8, timestamp: now }],
      medications: [{ id: 'med1' }],
      todayLogs: [{ id: 'log1' }],
      todayTotals: { calories: 5000 },
      latestMood: { score: 5 },
    });
    expect(score).toBeGreaterThanOrEqual(0);
    expect(score).toBeLessThanOrEqual(100);
  });
});
