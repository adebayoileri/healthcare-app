import { addNote, getNotes, deleteNote } from '../services/medicalService';
import { setItem, removeItem, getAllKeys, multiGet } from '../services/storage';

jest.mock('../services/storage');

const PREFIX = '@medical';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('addNote', () => {
  it('stores note and returns correct shape', async () => {
    const note = await addNote('Blood Test', 'All clear', '01/06/2025');
    expect(note.title).toBe('Blood Test');
    expect(note.content).toBe('All clear');
    expect(note.date).toBe('01/06/2025');
    expect(typeof note.id).toBe('string');
    expect(setItem).toHaveBeenCalledWith(
      `${PREFIX}:${note.id}`,
      note
    );
  });

  it('createdAt is a valid ISO string', async () => {
    const note = await addNote('X-ray', 'Normal', '15/05/2025');
    expect(() => new Date(note.createdAt)).not.toThrow();
    expect(new Date(note.createdAt).toISOString()).toBe(note.createdAt);
  });
});

describe('getNotes', () => {
  it('returns notes sorted newest-first by createdAt', async () => {
    const older = { id: 'a', title: 'Old', content: '', date: '01/01/2025', createdAt: '2025-01-01T00:00:00.000Z' };
    const newer = { id: 'b', title: 'New', content: '', date: '01/06/2025', createdAt: '2025-06-01T00:00:00.000Z' };
    getAllKeys.mockResolvedValue([`${PREFIX}:a`, `${PREFIX}:b`]);
    multiGet.mockResolvedValue({ [`${PREFIX}:a`]: older, [`${PREFIX}:b`]: newer });
    const result = await getNotes();
    expect(result[0].id).toBe('b');
    expect(result[1].id).toBe('a');
  });

  it('returns empty array when no notes exist', async () => {
    getAllKeys.mockResolvedValue([]);
    const result = await getNotes();
    expect(result).toEqual([]);
  });
});

describe('deleteNote', () => {
  it('calls removeItem with the correct key', async () => {
    await deleteNote('abc123');
    expect(removeItem).toHaveBeenCalledWith(`${PREFIX}:abc123`);
  });
});
