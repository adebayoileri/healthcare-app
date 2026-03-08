import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addMoodEntry,
  getMoodEntries,
  getLatestMood,
  deleteMoodEntry,
} from '../services/mentalHealthService';

const PREFIX = '@mood';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('addMoodEntry', () => {
  it('stores entry and returns correct shape', async () => {
    const entry = await addMoodEntry(4, 'Feeling great');
    expect(entry.score).toBe(4);
    expect(entry.notes).toBe('Feeling great');
    expect(typeof entry.id).toBe('string');
    expect(typeof entry.timestamp).toBe('string');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      `${PREFIX}:${entry.id}`,
      JSON.stringify(entry)
    );
  });

  it('coerces string score to number', async () => {
    const entry = await addMoodEntry('3');
    expect(entry.score).toBe(3);
    expect(typeof entry.score).toBe('number');
  });

  it('defaults notes to empty string when omitted', async () => {
    const entry = await addMoodEntry(5);
    expect(entry.notes).toBe('');
  });
});

describe('getMoodEntries', () => {
  it('returns entries sorted newest-first', async () => {
    const older = { id: 'a', score: 2, timestamp: '2025-01-01T08:00:00.000Z' };
    const newer = { id: 'b', score: 4, timestamp: '2025-06-01T10:00:00.000Z' };
    AsyncStorage.getAllKeys.mockResolvedValue([`${PREFIX}:a`, `${PREFIX}:b`]);
    AsyncStorage.multiGet.mockResolvedValue([
      [`${PREFIX}:a`, JSON.stringify(older)],
      [`${PREFIX}:b`, JSON.stringify(newer)],
    ]);
    const result = await getMoodEntries();
    expect(result[0].id).toBe('b');
    expect(result[1].id).toBe('a');
  });

  it('returns empty array when no entries exist', async () => {
    AsyncStorage.getAllKeys.mockResolvedValue([]);
    const result = await getMoodEntries();
    expect(result).toEqual([]);
  });
});

describe('getLatestMood', () => {
  it('returns the most recent entry', async () => {
    const older = { id: 'a', score: 1, timestamp: '2025-01-01T00:00:00.000Z' };
    const newer = { id: 'b', score: 5, timestamp: '2025-06-01T00:00:00.000Z' };
    AsyncStorage.getAllKeys.mockResolvedValue([`${PREFIX}:a`, `${PREFIX}:b`]);
    AsyncStorage.multiGet.mockResolvedValue([
      [`${PREFIX}:a`, JSON.stringify(older)],
      [`${PREFIX}:b`, JSON.stringify(newer)],
    ]);
    const result = await getLatestMood();
    expect(result.id).toBe('b');
  });

  it('returns null when there are no entries', async () => {
    AsyncStorage.getAllKeys.mockResolvedValue([]);
    const result = await getLatestMood();
    expect(result).toBeNull();
  });
});

describe('deleteMoodEntry', () => {
  it('calls removeItem with the correct key', async () => {
    await deleteMoodEntry('xyz99');
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith(`${PREFIX}:xyz99`);
  });
});
