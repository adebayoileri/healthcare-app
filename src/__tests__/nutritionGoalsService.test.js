import { getGoals, saveGoals } from '../services/nutritionGoalsService';

jest.mock('../services/storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

const { getItem, setItem } = require('../services/storage');

const DEFAULT_GOALS = { calories: 2000, protein: 50, carbs: 250, fat: 65 };

beforeEach(() => {
  jest.clearAllMocks();
});

describe('getGoals', () => {
  it('returns default goals when nothing is stored', async () => {
    getItem.mockResolvedValue(null);
    const goals = await getGoals();
    expect(goals).toEqual(DEFAULT_GOALS);
  });

  it('returns stored goals when they exist', async () => {
    const stored = { calories: 1800, protein: 60, carbs: 200, fat: 70 };
    getItem.mockResolvedValue(stored);
    const goals = await getGoals();
    expect(goals).toEqual(stored);
  });
});

describe('saveGoals', () => {
  it('calls setItem with the @nutrition:goals key', async () => {
    setItem.mockResolvedValue(undefined);
    const newGoals = { calories: 1600, protein: 40, carbs: 180, fat: 55 };
    await saveGoals(newGoals);
    expect(setItem).toHaveBeenCalledWith('@nutrition:goals', newGoals);
  });

  it('round-trips goals correctly via getItem mock', async () => {
    const newGoals = { calories: 2200, protein: 70, carbs: 280, fat: 75 };
    setItem.mockResolvedValue(undefined);
    getItem.mockResolvedValue(newGoals);
    await saveGoals(newGoals);
    const loaded = await getGoals();
    expect(loaded).toEqual(newGoals);
  });
});
