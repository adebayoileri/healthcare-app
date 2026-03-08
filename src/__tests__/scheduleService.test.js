import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addAppointment,
  getAppointments,
  getUpcomingAppointments,
  deleteAppointment,
} from '../services/scheduleService';

const PREFIX = '@schedule';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('addAppointment', () => {
  it('stores appointment and returns correct shape', async () => {
    const appt = await addAppointment(
      'Annual Physical',
      'Dr. Smith',
      'City Clinic',
      '2030-06-15T09:00:00.000Z',
      'General',
      'Bring referral'
    );
    expect(appt.title).toBe('Annual Physical');
    expect(appt.doctor).toBe('Dr. Smith');
    expect(appt.location).toBe('City Clinic');
    expect(appt.dateTime).toBe('2030-06-15T09:00:00.000Z');
    expect(appt.type).toBe('General');
    expect(appt.notes).toBe('Bring referral');
    expect(typeof appt.id).toBe('string');
    expect(typeof appt.createdAt).toBe('string');
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      `${PREFIX}:${appt.id}`,
      JSON.stringify(appt)
    );
  });

  it('uses default type and notes when omitted', async () => {
    const appt = await addAppointment(
      'Checkup',
      'Dr. Jones',
      'Clinic',
      '2030-01-01T10:00:00.000Z'
    );
    expect(appt.type).toBe('General');
    expect(appt.notes).toBe('');
  });
});

describe('getAppointments', () => {
  it('returns appointments sorted ascending by dateTime', async () => {
    const later = {
      id: 'b',
      title: 'Later',
      dateTime: '2030-06-20T10:00:00.000Z',
    };
    const earlier = {
      id: 'a',
      title: 'Earlier',
      dateTime: '2030-06-10T08:00:00.000Z',
    };
    AsyncStorage.getAllKeys.mockResolvedValue([`${PREFIX}:b`, `${PREFIX}:a`]);
    AsyncStorage.multiGet.mockResolvedValue([
      [`${PREFIX}:b`, JSON.stringify(later)],
      [`${PREFIX}:a`, JSON.stringify(earlier)],
    ]);
    const result = await getAppointments();
    expect(result[0].id).toBe('a');
    expect(result[1].id).toBe('b');
  });

  it('returns empty array when no appointments exist', async () => {
    AsyncStorage.getAllKeys.mockResolvedValue([]);
    const result = await getAppointments();
    expect(result).toEqual([]);
  });
});

describe('getUpcomingAppointments', () => {
  it('returns only future appointments', async () => {
    const past = { id: 'p', title: 'Past', dateTime: '2020-01-01T00:00:00.000Z' };
    const future = { id: 'f', title: 'Future', dateTime: '2099-01-01T00:00:00.000Z' };
    AsyncStorage.getAllKeys.mockResolvedValue([`${PREFIX}:p`, `${PREFIX}:f`]);
    AsyncStorage.multiGet.mockResolvedValue([
      [`${PREFIX}:p`, JSON.stringify(past)],
      [`${PREFIX}:f`, JSON.stringify(future)],
    ]);
    const result = await getUpcomingAppointments();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('f');
  });
});

describe('deleteAppointment', () => {
  it('calls removeItem with the correct key', async () => {
    await deleteAppointment('abc123');
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith(`${PREFIX}:abc123`);
  });
});
