import * as nutritionService from '../services/nutritionService';

jest.mock('../services/storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  getAllKeys: jest.fn(),
  multiGet: jest.fn(),
}));

const storage = require('../services/storage');

beforeEach(() => jest.clearAllMocks());

describe('addEntry', () => {
  it('saves an entry and returns it with the correct shape', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const entry = await nutritionService.addEntry(
      'Chicken breast',
      250,
      30,
      0,
      5,
      'Lunch',
      'Grilled'
    );

    expect(entry).toMatchObject({
      name: 'Chicken breast',
      calories: 250,
      protein: 30,
      carbs: 0,
      fat: 5,
      mealType: 'Lunch',
      notes: 'Grilled',
    });
    expect(typeof entry.id).toBe('string');
    expect(typeof entry.timestamp).toBe('string');
    expect(storage.setItem).toHaveBeenCalledWith(
      expect.stringMatching(/^@nutrition:/),
      expect.objectContaining({ name: 'Chicken breast' })
    );
  });

  it('coerces string values to numbers', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const entry = await nutritionService.addEntry('Oats', '300', '10', '55', '6');

    expect(entry.calories).toBe(300);
    expect(typeof entry.calories).toBe('number');
    expect(entry.protein).toBe(10);
    expect(entry.carbs).toBe(55);
  });

  it('defaults optional fields when not provided', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const entry = await nutritionService.addEntry('Apple', 80);

    expect(entry.protein).toBe(0);
    expect(entry.carbs).toBe(0);
    expect(entry.fat).toBe(0);
    expect(entry.mealType).toBe('Snack');
    expect(entry.notes).toBe('');
  });
});

describe('getTodayEntries', () => {
  it('returns only entries logged today', async () => {
    const todayEntry = {
      id: 'a',
      name: 'Banana',
      calories: 90,
      protein: 1,
      carbs: 23,
      fat: 0,
      mealType: 'Snack',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    const oldEntry = {
      id: 'b',
      name: 'OldFood',
      calories: 200,
      protein: 5,
      carbs: 30,
      fat: 8,
      mealType: 'Lunch',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      notes: '',
    };
    storage.getAllKeys.mockResolvedValue(['@nutrition:a', '@nutrition:b']);
    storage.multiGet.mockResolvedValue({
      '@nutrition:a': todayEntry,
      '@nutrition:b': oldEntry,
    });

    const result = await nutritionService.getTodayEntries();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('a');
  });

  it('returns empty array when no entries exist', async () => {
    storage.getAllKeys.mockResolvedValue([]);

    const result = await nutritionService.getTodayEntries();

    expect(result).toEqual([]);
  });
});

describe('deleteEntry', () => {
  it('removes the entry with the correct key', async () => {
    storage.removeItem.mockResolvedValue(undefined);

    await nutritionService.deleteEntry('xyz789');

    expect(storage.removeItem).toHaveBeenCalledWith('@nutrition:xyz789');
    expect(storage.removeItem).toHaveBeenCalledTimes(1);
  });
});

describe('getTodayTotals', () => {
  it('sums macros correctly for today\'s entries', async () => {
    const entry1 = {
      id: 'a',
      name: 'Oats',
      calories: 300,
      protein: 10,
      carbs: 55,
      fat: 6,
      mealType: 'Breakfast',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    const entry2 = {
      id: 'b',
      name: 'Chicken',
      calories: 250,
      protein: 30,
      carbs: 0,
      fat: 5,
      mealType: 'Lunch',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    storage.getAllKeys.mockResolvedValue(['@nutrition:a', '@nutrition:b']);
    storage.multiGet.mockResolvedValue({
      '@nutrition:a': entry1,
      '@nutrition:b': entry2,
    });

    const totals = await nutritionService.getTodayTotals();

    expect(totals.calories).toBe(550);
    expect(totals.protein).toBe(40);
    expect(totals.carbs).toBe(55);
    expect(totals.fat).toBe(11);
  });

  it('returns zero totals when no entries exist', async () => {
    storage.getAllKeys.mockResolvedValue([]);

    const totals = await nutritionService.getTodayTotals();

    expect(totals).toEqual({ calories: 0, protein: 0, carbs: 0, fat: 0 });
  });
});
