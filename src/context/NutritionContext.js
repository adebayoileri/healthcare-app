import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import * as nutritionService from '../services/nutritionService';

const ZERO_TOTALS = { calories: 0, protein: 0, carbs: 0, fat: 0 };

const initialState = {
  todayEntries: [],
  todayTotals: ZERO_TOTALS,
  loading: true,
};

function computeTotals(entries) {
  return entries.reduce(
    (acc, e) => ({
      calories: acc.calories + (e.calories || 0),
      protein: acc.protein + (e.protein || 0),
      carbs: acc.carbs + (e.carbs || 0),
      fat: acc.fat + (e.fat || 0),
    }),
    { ...ZERO_TOTALS }
  );
}

function todayMidnight() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_ENTRY': {
      const isToday = new Date(action.entry.timestamp) >= todayMidnight();
      const todayEntries = isToday
        ? [action.entry, ...state.todayEntries]
        : state.todayEntries;
      return {
        ...state,
        todayEntries,
        todayTotals: computeTotals(todayEntries),
      };
    }
    case 'DELETE_ENTRY': {
      const todayEntries = state.todayEntries.filter((e) => e.id !== action.id);
      return {
        ...state,
        todayEntries,
        todayTotals: computeTotals(todayEntries),
      };
    }
    default:
      return state;
  }
}

const NutritionContext = createContext(null);

export function NutritionProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadAll = useCallback(async () => {
    const [todayEntries, todayTotals] = await Promise.all([
      nutritionService.getTodayEntries(),
      nutritionService.getTodayTotals(),
    ]);
    dispatch({ type: 'LOAD', payload: { todayEntries, todayTotals } });
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function addEntry(name, calories, protein, carbs, fat, mealType, notes) {
    const entry = await nutritionService.addEntry(
      name,
      calories,
      protein,
      carbs,
      fat,
      mealType,
      notes
    );
    dispatch({ type: 'ADD_ENTRY', entry });
    return entry;
  }

  async function deleteEntry(id) {
    await nutritionService.deleteEntry(id);
    dispatch({ type: 'DELETE_ENTRY', id });
  }

  return (
    <NutritionContext.Provider
      value={{ ...state, addEntry, deleteEntry, refresh: loadAll }}
    >
      {children}
    </NutritionContext.Provider>
  );
}

export function useNutrition() {
  const ctx = useContext(NutritionContext);
  if (!ctx)
    throw new Error('useNutrition must be used within NutritionProvider');
  return ctx;
}
