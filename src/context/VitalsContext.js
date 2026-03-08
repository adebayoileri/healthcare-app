import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import * as vitalsService from '../services/vitalsService';

const VITAL_TYPES = ['heartRate', 'sleep', 'vo2max', 'weight', 'water'];

const initialState = {
  heartRate: [],
  sleep: [],
  vo2max: [],
  weight: [],
  water: [],
  loading: true,
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_ENTRY':
      return {
        ...state,
        [action.vitalType]: [action.entry, ...state[action.vitalType]],
      };
    case 'DELETE_ENTRY':
      return {
        ...state,
        [action.vitalType]: state[action.vitalType].filter(
          (e) => e.id !== action.id
        ),
      };
    default:
      return state;
  }
}

const VitalsContext = createContext(null);

export function VitalsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadAll = useCallback(async () => {
    const [heartRate, sleep, vo2max, weight, water] = await Promise.all(
      VITAL_TYPES.map((t) => vitalsService.getEntries(t))
    );
    dispatch({ type: 'LOAD', payload: { heartRate, sleep, vo2max, weight, water } });
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function addEntry(vitalType, value, notes) {
    const entry = await vitalsService.addEntry(vitalType, value, notes);
    dispatch({ type: 'ADD_ENTRY', vitalType, entry });
    return entry;
  }

  async function deleteEntry(vitalType, id) {
    await vitalsService.deleteEntry(vitalType, id);
    dispatch({ type: 'DELETE_ENTRY', vitalType, id });
  }

  return (
    <VitalsContext.Provider
      value={{ ...state, addEntry, deleteEntry, refresh: loadAll }}
    >
      {children}
    </VitalsContext.Provider>
  );
}

export function useVitals() {
  const ctx = useContext(VitalsContext);
  if (!ctx) throw new Error('useVitals must be used within VitalsProvider');
  return ctx;
}
