import * as medicationsService from '../services/medicationsService';

jest.mock('../services/storage', () => ({
  setItem: jest.fn(),
  getItem: jest.fn(),
  removeItem: jest.fn(),
  getAllKeys: jest.fn(),
  multiGet: jest.fn(),
}));

const storage = require('../services/storage');

beforeEach(() => jest.clearAllMocks());

// ─── addMedication ────────────────────────────────────────────────────────────

describe('addMedication', () => {
  it('saves a medication and returns it with the correct shape', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const med = await medicationsService.addMedication(
      'Lisinopril',
      '10mg',
      'Once daily',
      'Take with water'
    );

    expect(med).toMatchObject({
      name: 'Lisinopril',
      dosage: '10mg',
      frequency: 'Once daily',
      instructions: 'Take with water',
      active: true,
    });
    expect(typeof med.id).toBe('string');
    expect(typeof med.createdAt).toBe('string');
    expect(storage.setItem).toHaveBeenCalledWith(
      expect.stringMatching(/^@meds:med:/),
      expect.objectContaining({ name: 'Lisinopril' })
    );
  });

  it('defaults instructions to empty string when not provided', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const med = await medicationsService.addMedication(
      'Aspirin',
      '100mg',
      'Once daily'
    );

    expect(med.instructions).toBe('');
  });
});

// ─── getMedications ───────────────────────────────────────────────────────────

describe('getMedications', () => {
  it('returns only active medications', async () => {
    const active = {
      id: 'a',
      name: 'Aspirin',
      dosage: '100mg',
      frequency: 'Once daily',
      instructions: '',
      createdAt: '2024-01-02T10:00:00.000Z',
      active: true,
    };
    const inactive = {
      id: 'b',
      name: 'OldMed',
      dosage: '5mg',
      frequency: 'Once daily',
      instructions: '',
      createdAt: '2024-01-01T10:00:00.000Z',
      active: false,
    };
    storage.getAllKeys.mockResolvedValue(['@meds:med:a', '@meds:med:b']);
    storage.multiGet.mockResolvedValue({
      '@meds:med:a': active,
      '@meds:med:b': inactive,
    });

    const result = await medicationsService.getMedications();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('a');
  });

  it('returns empty array when no medications exist', async () => {
    storage.getAllKeys.mockResolvedValue([]);

    const result = await medicationsService.getMedications();

    expect(result).toEqual([]);
    expect(storage.multiGet).not.toHaveBeenCalled();
  });
});

// ─── deleteMedication ─────────────────────────────────────────────────────────

describe('deleteMedication', () => {
  it('removes the medication record', async () => {
    storage.removeItem.mockResolvedValue(undefined);
    storage.getAllKeys.mockResolvedValue([]);

    await medicationsService.deleteMedication('abc123');

    expect(storage.removeItem).toHaveBeenCalledWith('@meds:med:abc123');
  });

  it('also removes associated dose logs', async () => {
    storage.removeItem.mockResolvedValue(undefined);
    const linkedLog = {
      id: 'log1',
      medicationId: 'med1',
      medicationName: 'Aspirin',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    const otherLog = {
      id: 'log2',
      medicationId: 'other',
      medicationName: 'Other',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    storage.getAllKeys.mockResolvedValue(['@meds:log:log1', '@meds:log:log2']);
    storage.multiGet.mockResolvedValue({
      '@meds:log:log1': linkedLog,
      '@meds:log:log2': otherLog,
    });

    await medicationsService.deleteMedication('med1');

    expect(storage.removeItem).toHaveBeenCalledWith('@meds:log:log1');
    expect(storage.removeItem).not.toHaveBeenCalledWith('@meds:log:log2');
  });
});

// ─── logDose ─────────────────────────────────────────────────────────────────

describe('logDose', () => {
  it('saves a log entry with the correct shape', async () => {
    storage.setItem.mockResolvedValue(undefined);

    const log = await medicationsService.logDose('med1', 'Aspirin', 'with food');

    expect(log).toMatchObject({
      medicationId: 'med1',
      medicationName: 'Aspirin',
      notes: 'with food',
    });
    expect(typeof log.id).toBe('string');
    expect(typeof log.timestamp).toBe('string');
    expect(storage.setItem).toHaveBeenCalledWith(
      expect.stringMatching(/^@meds:log:/),
      expect.objectContaining({ medicationId: 'med1' })
    );
  });
});

// ─── getTodayLogs ─────────────────────────────────────────────────────────────

describe('getTodayLogs', () => {
  it('returns only logs from today', async () => {
    const todayLog = {
      id: 'a',
      medicationId: 'med1',
      medicationName: 'Aspirin',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    const oldLog = {
      id: 'b',
      medicationId: 'med1',
      medicationName: 'Aspirin',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      notes: '',
    };
    storage.getAllKeys.mockResolvedValue(['@meds:log:a', '@meds:log:b']);
    storage.multiGet.mockResolvedValue({
      '@meds:log:a': todayLog,
      '@meds:log:b': oldLog,
    });

    const result = await medicationsService.getTodayLogs();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('a');
  });
});

// ─── getLogsForMedication ─────────────────────────────────────────────────────

describe('getLogsForMedication', () => {
  it('returns only logs for the specified medication', async () => {
    const matchLog = {
      id: 'a',
      medicationId: 'med1',
      medicationName: 'Aspirin',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    const otherLog = {
      id: 'b',
      medicationId: 'med2',
      medicationName: 'Other',
      timestamp: new Date().toISOString(),
      notes: '',
    };
    storage.getAllKeys.mockResolvedValue(['@meds:log:a', '@meds:log:b']);
    storage.multiGet.mockResolvedValue({
      '@meds:log:a': matchLog,
      '@meds:log:b': otherLog,
    });

    const result = await medicationsService.getLogsForMedication('med1');

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('a');
  });
});
