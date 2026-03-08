import {
  addReading,
  getReadings,
  deleteReading,
} from '../services/bloodPressureService';

jest.mock('../services/storage', () => ({
  setItem: jest.fn(),
  removeItem: jest.fn(),
  getAllKeys: jest.fn(),
  multiGet: jest.fn(),
}));

const { setItem, removeItem, getAllKeys, multiGet } = require('../services/storage');

beforeEach(() => {
  jest.clearAllMocks();
});

describe('addReading', () => {
  it('returns entry with correct shape', async () => {
    setItem.mockResolvedValue(undefined);
    const entry = await addReading(120, 80, 'after rest');
    expect(entry).toMatchObject({
      systolic: 120,
      diastolic: 80,
      notes: 'after rest',
    });
    expect(typeof entry.id).toBe('string');
    expect(typeof entry.timestamp).toBe('string');
  });

  it('calls setItem with @bp: prefix', async () => {
    setItem.mockResolvedValue(undefined);
    const entry = await addReading(130, 85);
    expect(setItem).toHaveBeenCalledWith(
      expect.stringMatching(/^@bp:/),
      expect.objectContaining({ systolic: 130, diastolic: 85 })
    );
  });
});

describe('getReadings', () => {
  it('returns empty array when no data stored', async () => {
    getAllKeys.mockResolvedValue([]);
    const result = await getReadings();
    expect(result).toEqual([]);
  });
});

describe('deleteReading', () => {
  it('calls removeItem with @bp:{id}', async () => {
    removeItem.mockResolvedValue(undefined);
    await deleteReading('abc123');
    expect(removeItem).toHaveBeenCalledWith('@bp:abc123');
  });
});
