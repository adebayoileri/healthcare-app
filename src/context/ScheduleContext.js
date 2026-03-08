import React, {
  createContext,
  useContext,
  useEffect,
  useReducer,
  useCallback,
} from 'react';
import * as scheduleService from '../services/scheduleService';

const initialState = {
  appointments: [],  // all, sorted by dateTime asc
  upcoming: [],      // future only
  loading: true,
};

function isUpcoming(appt) {
  return new Date(appt.dateTime) > new Date();
}

function reducer(state, action) {
  switch (action.type) {
    case 'LOAD':
      return { ...state, ...action.payload, loading: false };
    case 'ADD_APPT': {
      const appointments = [...state.appointments, action.appt].sort(
        (a, b) => new Date(a.dateTime) - new Date(b.dateTime)
      );
      return {
        ...state,
        appointments,
        upcoming: appointments.filter(isUpcoming),
      };
    }
    case 'DELETE_APPT': {
      const appointments = state.appointments.filter((a) => a.id !== action.id);
      return {
        ...state,
        appointments,
        upcoming: appointments.filter(isUpcoming),
      };
    }
    default:
      return state;
  }
}

const ScheduleContext = createContext(null);

export function ScheduleProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const loadAll = useCallback(async () => {
    const [appointments, upcoming] = await Promise.all([
      scheduleService.getAppointments(),
      scheduleService.getUpcomingAppointments(),
    ]);
    dispatch({ type: 'LOAD', payload: { appointments, upcoming } });
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function addAppointment(title, doctor, location, dateTime, type, notes) {
    const appt = await scheduleService.addAppointment(
      title,
      doctor,
      location,
      dateTime,
      type,
      notes
    );
    dispatch({ type: 'ADD_APPT', appt });
    return appt;
  }

  async function deleteAppointment(id) {
    await scheduleService.deleteAppointment(id);
    dispatch({ type: 'DELETE_APPT', id });
  }

  return (
    <ScheduleContext.Provider
      value={{ ...state, addAppointment, deleteAppointment, refresh: loadAll }}
    >
      {children}
    </ScheduleContext.Provider>
  );
}

export function useSchedule() {
  const ctx = useContext(ScheduleContext);
  if (!ctx) throw new Error('useSchedule must be used within ScheduleProvider');
  return ctx;
}
