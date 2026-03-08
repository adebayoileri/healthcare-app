import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import * as medicationsService from '../services/medicationsService';

const initialState = {
  medications: [],
  todayLogs: [],
  loading: true,
};

function todayMidnight() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_MED':
      return { ...state, medications: [action.medication, ...state.medications] };
    case 'DELETE_MED':
      return {
        ...state,
        medications: state.medications.filter((m) => m.id !== action.id),
        todayLogs: state.todayLogs.filter((l) => l.medicationId !== action.id),
      };
    case 'LOG_DOSE': {
      const isToday = new Date(action.log.timestamp) >= todayMidnight();
      return {
        ...state,
        todayLogs: isToday
          ? [action.log, ...state.todayLogs]
          : state.todayLogs,
      };
    }
    default:
      return state;
  }
}

const MedicationsContext = createContext(null);

export function MedicationsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadAll = useCallback(async () => {
    const [medications, todayLogs] = await Promise.all([
      medicationsService.getMedications(),
      medicationsService.getTodayLogs(),
    ]);
    dispatch({ type: 'LOAD', payload: { medications, todayLogs } });
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function addMedication(name, dosage, frequency, instructions) {
    const medication = await medicationsService.addMedication(
      name,
      dosage,
      frequency,
      instructions
    );
    dispatch({ type: 'ADD_MED', medication });
    return medication;
  }

  async function deleteMedication(id) {
    await medicationsService.deleteMedication(id);
    dispatch({ type: 'DELETE_MED', id });
  }

  async function logDose(medicationId, medicationName, notes) {
    const log = await medicationsService.logDose(
      medicationId,
      medicationName,
      notes
    );
    dispatch({ type: 'LOG_DOSE', log });
    return log;
  }

  return (
    <MedicationsContext.Provider
      value={{
        ...state,
        addMedication,
        deleteMedication,
        logDose,
        refresh: loadAll,
      }}
    >
      {children}
    </MedicationsContext.Provider>
  );
}

export function useMedications() {
  const ctx = useContext(MedicationsContext);
  if (!ctx)
    throw new Error('useMedications must be used within MedicationsProvider');
  return ctx;
}
