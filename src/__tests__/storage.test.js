import AsyncStorage from '@react-native-async-storage/async-storage';
import { setItem, getItem, removeItem, getAllKeys, multiGet } from '../services/storage';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('setItem', () => {
  it('serialises the value to JSON and calls AsyncStorage.setItem', async () => {
    await setItem('@test:key', { score: 42 });
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@test:key', '{"score":42}');
  });

  it('handles primitive values', async () => {
    await setItem('@test:num', 7);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@test:num', '7');
  });
});

describe('getItem', () => {
  it('parses and returns the stored JSON value', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce('{"score":42}');
    const result = await getItem('@test:key');
    expect(result).toEqual({ score: 42 });
  });

  it('returns null when the key does not exist', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce(null);
    const result = await getItem('@missing:key');
    expect(result).toBeNull();
  });
});

describe('removeItem', () => {
  it('calls AsyncStorage.removeItem with the given key', async () => {
    await removeItem('@test:key');
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@test:key');
  });
});

describe('getAllKeys', () => {
  it('returns all keys when no prefix is given', async () => {
    AsyncStorage.getAllKeys.mockResolvedValueOnce(['@a:1', '@b:2']);
    const result = await getAllKeys();
    expect(result).toEqual(['@a:1', '@b:2']);
  });

  it('filters keys by the given prefix', async () => {
    AsyncStorage.getAllKeys.mockResolvedValueOnce([
      '@vitals:1',
      '@vitals:2',
      '@meds:1',
    ]);
    const result = await getAllKeys('@vitals');
    expect(result).toEqual(['@vitals:1', '@vitals:2']);
  });

  it('returns an empty array when no keys match the prefix', async () => {
    AsyncStorage.getAllKeys.mockResolvedValueOnce(['@meds:1', '@meds:2']);
    const result = await getAllKeys('@vitals');
    expect(result).toEqual([]);
  });
});

describe('multiGet', () => {
  it('returns an object mapping each key to its parsed value', async () => {
    AsyncStorage.multiGet.mockResolvedValueOnce([
      ['@vitals:1', '{"bpm":72}'],
      ['@vitals:2', '{"bpm":68}'],
    ]);
    const result = await multiGet(['@vitals:1', '@vitals:2']);
    expect(result).toEqual({
      '@vitals:1': { bpm: 72 },
      '@vitals:2': { bpm: 68 },
    });
  });

  it('maps null values for missing keys', async () => {
    AsyncStorage.multiGet.mockResolvedValueOnce([['@missing:key', null]]);
    const result = await multiGet(['@missing:key']);
    expect(result['@missing:key']).toBeNull();
  });
});
