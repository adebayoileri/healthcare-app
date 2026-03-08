import { getItem, setItem } from './storage';

const KEY = '@nutrition:goals';

const DEFAULT_GOALS = { calories: 2000, protein: 50, carbs: 250, fat: 65 };

export async function getGoals() {
  const saved = await getItem(KEY);
  return saved ?? DEFAULT_GOALS;
}

export async function saveGoals(goals) {
  await setItem(KEY, goals);
}
