import { register, login, logout } from '../services/authService';

// Predictable hashing: hash:${input}
jest.mock('expo-crypto', () => ({
  CryptoDigestAlgorithm: { SHA256: 'SHA256' },
  digestStringAsync: jest.fn((_alg, input) => Promise.resolve(`hash:${input}`)),
}));

// Mock the storage module so we control what getItem returns per test
jest.mock('../services/storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
}));

// Pull in the mock so we can control return values and inspect calls
const storage = require('../services/storage');

beforeEach(() => {
  jest.clearAllMocks();
});

// ─── register ────────────────────────────────────────────────────────────────

describe('register', () => {
  it('saves the user with a hashed password and returns a session without passwordHash', async () => {
    storage.getItem.mockResolvedValueOnce(null); // no existing user

    const session = await register('Alice', 'alice@test.com', 'password1');

    expect(session).toMatchObject({ name: 'Alice', email: 'alice@test.com' });
    expect(session.id).toBeDefined();
    expect(session.passwordHash).toBeUndefined();

    // First setItem call saves the full user record
    const [userKey, savedUser] = storage.setItem.mock.calls[0];
    expect(userKey).toBe('@user:alice@test.com');
    expect(savedUser.passwordHash).toBe('hash:password1');
    expect(savedUser.passwordHash).not.toBe('password1');

    // Second setItem call saves the session
    const [sessionKey, savedSession] = storage.setItem.mock.calls[1];
    expect(sessionKey).toBe('@session');
    expect(savedSession.passwordHash).toBeUndefined();
  });

  it('normalises email to lowercase before saving', async () => {
    storage.getItem.mockResolvedValueOnce(null);

    const session = await register('Bob', 'BOB@Test.COM', 'password1');

    expect(session.email).toBe('bob@test.com');
    expect(storage.setItem.mock.calls[0][0]).toBe('@user:bob@test.com');
  });

  it('throws when the email is already registered', async () => {
    storage.getItem.mockResolvedValueOnce({ id: '1', email: 'alice@test.com' });

    await expect(register('Alice', 'alice@test.com', 'password1')).rejects.toThrow(
      'An account with this email already exists.'
    );
    expect(storage.setItem).not.toHaveBeenCalled();
  });
});

// ─── login ────────────────────────────────────────────────────────────────────

describe('login', () => {
  it('returns a session (without passwordHash) when credentials are correct', async () => {
    storage.getItem.mockResolvedValueOnce({
      id: '1',
      name: 'Alice',
      email: 'alice@test.com',
      passwordHash: 'hash:password1',
    });

    const session = await login('alice@test.com', 'password1');

    expect(session).toMatchObject({ name: 'Alice', email: 'alice@test.com' });
    expect(session.passwordHash).toBeUndefined();

    // Session persisted
    const [key, saved] = storage.setItem.mock.calls[0];
    expect(key).toBe('@session');
    expect(saved.email).toBe('alice@test.com');
  });

  it('throws a descriptive error when the email is not registered', async () => {
    storage.getItem.mockResolvedValueOnce(null);

    await expect(login('nobody@test.com', 'password1')).rejects.toThrow(
      'No account found with this email.'
    );
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('throws a descriptive error when the password is wrong', async () => {
    storage.getItem.mockResolvedValueOnce({
      id: '1',
      name: 'Alice',
      email: 'alice@test.com',
      passwordHash: 'hash:password1',
    });

    await expect(login('alice@test.com', 'wrongpassword')).rejects.toThrow(
      'Incorrect password.'
    );
    expect(storage.setItem).not.toHaveBeenCalled();
  });

  it('normalises email to lowercase when looking up the user', async () => {
    storage.getItem.mockResolvedValueOnce({
      id: '1',
      name: 'Alice',
      email: 'alice@test.com',
      passwordHash: 'hash:password1',
    });

    await login('ALICE@TEST.COM', 'password1');

    expect(storage.getItem).toHaveBeenCalledWith('@user:alice@test.com');
  });
});

// ─── logout ───────────────────────────────────────────────────────────────────

describe('logout', () => {
  it('removes the @session key', async () => {
    await logout();
    expect(storage.removeItem).toHaveBeenCalledWith('@session');
    expect(storage.removeItem).toHaveBeenCalledTimes(1);
  });
});
