import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import * as mentalHealthService from '../services/mentalHealthService';

const initialState = {
  moodEntries: [],
  latestMood: null,
  loading: true,
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_ENTRY': {
      const moodEntries = [action.entry, ...state.moodEntries];
      return { ...state, moodEntries, latestMood: moodEntries[0] };
    }
    case 'DELETE_ENTRY': {
      const moodEntries = state.moodEntries.filter((e) => e.id !== action.id);
      return {
        ...state,
        moodEntries,
        latestMood: moodEntries[0] ?? null,
      };
    }
    default:
      return state;
  }
}

const MentalHealthContext = createContext(null);

export function MentalHealthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadAll = useCallback(async () => {
    const [moodEntries, latestMood] = await Promise.all([
      mentalHealthService.getMoodEntries(),
      mentalHealthService.getLatestMood(),
    ]);
    dispatch({ type: 'LOAD', payload: { moodEntries, latestMood } });
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function addMoodEntry(score, notes) {
    const entry = await mentalHealthService.addMoodEntry(score, notes);
    dispatch({ type: 'ADD_ENTRY', entry });
    return entry;
  }

  async function deleteMoodEntry(id) {
    await mentalHealthService.deleteMoodEntry(id);
    dispatch({ type: 'DELETE_ENTRY', id });
  }

  return (
    <MentalHealthContext.Provider
      value={{ ...state, addMoodEntry, deleteMoodEntry, refresh: loadAll }}
    >
      {children}
    </MentalHealthContext.Provider>
  );
}

export function useMentalHealth() {
  const ctx = useContext(MentalHealthContext);
  if (!ctx) throw new Error('useMentalHealth must be used within MentalHealthProvider');
  return ctx;
}
