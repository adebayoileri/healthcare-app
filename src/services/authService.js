import * as Crypto from 'expo-crypto';
import { setItem, getItem, removeItem } from './storage';

const SESSION_KEY = '@session';
const userKey = (email) => `@user:${email.toLowerCase().trim()}`;

/**
 * Creates a new user account.
 * Returns a session object (id, name, email) — never exposes the password hash.
 * Throws a descriptive Error if the email is already registered.
 */
export async function register(name, email, password) {
  const normalisedEmail = email.toLowerCase().trim();
  const existing = await getItem(userKey(normalisedEmail));
  if (existing) {
    throw new Error('An account with this email already exists.');
  }

  const passwordHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );

  const user = {
    id: Date.now().toString(),
    name: name.trim(),
    email: normalisedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  await setItem(userKey(normalisedEmail), user);

  const session = { id: user.id, name: user.name, email: user.email };
  await setItem(SESSION_KEY, session);
  return session;
}

/**
 * Signs in an existing user.
 * Returns a session object on success.
 * Throws a descriptive Error on unknown email or wrong password.
 */
export async function login(email, password) {
  const normalisedEmail = email.toLowerCase().trim();
  const user = await getItem(userKey(normalisedEmail));

  if (!user) {
    throw new Error('No account found with this email.');
  }

  const passwordHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    password
  );

  if (passwordHash !== user.passwordHash) {
    throw new Error('Incorrect password. Please try again.');
  }

  const session = { id: user.id, name: user.name, email: user.email };
  await setItem(SESSION_KEY, session);
  return session;
}

/**
 * Signs out the current user by clearing the stored session.
 */
export async function logout() {
  await removeItem(SESSION_KEY);
}
