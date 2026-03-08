import * as vitalsService from '../services/vitalsService';

jest.mock('../services/storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  getAllKeys: jest.fn(),
  multiGet: jest.fn(),
}));

const storage = require('../services/storage');

beforeEach(() => jest.clearAllMocks());

// ─── addEntry ────────────────────────────────────────────────────────────────

describe('addEntry', () => {
  it('saves an entry and returns it with the correct shape', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const entry = await vitalsService.addEntry('heartRate', 72, 'resting');

    expect(entry).toMatchObject({ type: 'heartRate', value: 72, notes: 'resting' });
    expect(typeof entry.id).toBe('string');
    expect(typeof entry.timestamp).toBe('string');
    expect(storage.setItem).toHaveBeenCalledWith(
      expect.stringMatching(/^@vitals:heartRate:/),
      expect.objectContaining({ type: 'heartRate', value: 72 })
    );
  });

  it('coerces a string value to a number', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const entry = await vitalsService.addEntry('sleep', '7.5');

    expect(entry.value).toBe(7.5);
    expect(typeof entry.value).toBe('number');
  });

  it('defaults notes to an empty string when not provided', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const entry = await vitalsService.addEntry('vo2max', 45);

    expect(entry.notes).toBe('');
  });
});

// ─── getEntries ───────────────────────────────────────────────────────────────

describe('getEntries', () => {
  it('returns entries sorted newest-first', async () => {
    const older = {
      id: 'a',
      type: 'heartRate',
      value: 68,
      timestamp: '2024-01-01T10:00:00.000Z',
      notes: '',
    };
    const newer = {
      id: 'b',
      type: 'heartRate',
      value: 75,
      timestamp: '2024-01-02T10:00:00.000Z',
      notes: '',
    };
    storage.getAllKeys.mockResolvedValue([
      '@vitals:heartRate:a',
      '@vitals:heartRate:b',
    ]);
    storage.multiGet.mockResolvedValue({
      '@vitals:heartRate:a': older,
      '@vitals:heartRate:b': newer,
    });

    const entries = await vitalsService.getEntries('heartRate');

    expect(entries[0].id).toBe('b');
    expect(entries[1].id).toBe('a');
  });

  it('returns an empty array when no keys exist for the type', async () => {
    storage.getAllKeys.mockResolvedValue([]);

    const entries = await vitalsService.getEntries('sleep');

    expect(entries).toEqual([]);
    expect(storage.multiGet).not.toHaveBeenCalled();
  });
});

// ─── deleteEntry ──────────────────────────────────────────────────────────────

describe('deleteEntry', () => {
  it('removes the entry with the composite key', async () => {
    storage.removeItem.mockResolvedValue(undefined);

    await vitalsService.deleteEntry('vo2max', 'abc123');

    expect(storage.removeItem).toHaveBeenCalledWith('@vitals:vo2max:abc123');
    expect(storage.removeItem).toHaveBeenCalledTimes(1);
  });
});

// ─── getLatest ────────────────────────────────────────────────────────────────

describe('getLatest', () => {
  it('returns the most recent entry', async () => {
    const older = {
      id: 'a',
      type: 'heartRate',
      value: 68,
      timestamp: '2024-01-01T10:00:00.000Z',
      notes: '',
    };
    const newer = {
      id: 'b',
      type: 'heartRate',
      value: 75,
      timestamp: '2024-01-02T10:00:00.000Z',
      notes: '',
    };
    storage.getAllKeys.mockResolvedValue([
      '@vitals:heartRate:a',
      '@vitals:heartRate:b',
    ]);
    storage.multiGet.mockResolvedValue({
      '@vitals:heartRate:a': older,
      '@vitals:heartRate:b': newer,
    });

    const latest = await vitalsService.getLatest('heartRate');

    expect(latest.id).toBe('b');
  });

  it('returns null when there are no entries', async () => {
    storage.getAllKeys.mockResolvedValue([]);

    const latest = await vitalsService.getLatest('heartRate');

    expect(latest).toBeNull();
  });
});
