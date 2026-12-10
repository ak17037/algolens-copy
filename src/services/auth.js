// Browser-only accounts ("profiles"). Nothing is sent to a server.
//
// For each profile we store:
//   passwordHash + salt   → PBKDF2 hash, used to check the password (the password itself is never stored)
//   lockedDataKey         → the profile's random data key, encrypted with a key made from the password
// The profile's data (platforms, goals, practice log) is encrypted with that data key.
// Changing the password only re-locks the data key; the data itself doesn't need re-encrypting.
import {
  PBKDF2_ITERATIONS,
  decryptText,
  encryptText,
  generateDataKey,
  hashPassword,
  keyFromPassword,
  randomBase64,
  safeEqual
} from './crypto';

const USERS_KEY = 'algolens_users';
const SESSION_KEY = 'algolens_session';
const LOCKOUT_KEY = 'algolens_lockout';
const DATA_PREFIX = 'algolens_data_';
const SESSION_DAYS = 7;
export const MAX_ATTEMPTS = 5;
export const LOCKOUT_MS = 30 * 1000;

export const DEMO_ACCOUNT = { name: 'Demo Student', email: 'demo@algolens.dev', password: 'demo1234' };

// ─── storage helpers ───
function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const readUsers = () => readJson(USERS_KEY, []);
const writeUsers = (users) => localStorage.setItem(USERS_KEY, JSON.stringify(users));
const normalizeEmail = (email) =>
  String(email ?? '')
    .trim()
    .toLowerCase();
const findByEmail = (email) => readUsers().find((u) => u.email === normalizeEmail(email));

function saveUser(user) {
  const others = readUsers().filter((u) => u.id !== user.id);
  writeUsers([...others, user]);
}

// ─── password hash + locked data key ───
async function createCredentials(password, dataKey) {
  const salt = randomBase64();
  const keySalt = randomBase64();
  const passwordKey = await keyFromPassword(password, keySalt);
  return {
    salt,
    keySalt,
    iterations: PBKDF2_ITERATIONS,
    passwordHash: await hashPassword(password, salt),
    lockedDataKey: await encryptText(passwordKey, dataKey)
  };
}

async function checkPassword(user, password) {
  const hash = await hashPassword(password, user.salt, user.iterations);
  return safeEqual(hash, user.passwordHash);
}

async function unlockDataKey(user, password) {
  const passwordKey = await keyFromPassword(password, user.keySalt, user.iterations);
  return decryptText(passwordKey, user.lockedDataKey);
}

// Accounts made by the older version stored the password in plain text: upgrade them on login
async function upgradeLegacyUser(user) {
  const { password, ...rest } = user;
  const upgraded = { ...rest, ...(await createCredentials(password, generateDataKey())) };
  saveUser(upgraded);
  return upgraded;
}

// ─── lockout after too many wrong passwords ───
function readLockouts() {
  return readJson(LOCKOUT_KEY, {});
}

export function getLockout(email, now = Date.now()) {
  const entry = readLockouts()[normalizeEmail(email)];
  if (entry?.lockedUntil > now) return Math.ceil((entry.lockedUntil - now) / 1000); // seconds left
  return 0;
}

function recordFailure(email, now = Date.now()) {
  const lockouts = readLockouts();
  const key = normalizeEmail(email);
  const failures = (lockouts[key]?.lockedUntil > now ? 0 : (lockouts[key]?.failures ?? 0)) + 1;
  lockouts[key] =
    failures >= MAX_ATTEMPTS ? { failures: 0, lockedUntil: now + LOCKOUT_MS } : { failures, lockedUntil: 0 };
  localStorage.setItem(LOCKOUT_KEY, JSON.stringify(lockouts));
  return MAX_ATTEMPTS - failures;
}

function clearFailures(email) {
  const lockouts = readLockouts();
  delete lockouts[normalizeEmail(email)];
  localStorage.setItem(LOCKOUT_KEY, JSON.stringify(lockouts));
}

// ─── sessions ───
// The data key is kept in the session so you stay logged in for 7 days without retyping the password.
function startSession(user, dataKey) {
  const session = {
    userId: user.id,
    name: user.name,
    email: user.email,
    dataKey,
    expiresAt: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getSession() {
  const session = readJson(SESSION_KEY, null);
  if (!session || !session.dataKey || session.expiresAt < Date.now()) {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
  return session;
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

// ─── public API (all async because Web Crypto is async) ───

// Profiles saved on this device, for the "Choose a profile" screen (no secrets included)
export function listProfiles() {
  return readUsers()
    .map(({ id, name, email }) => ({ id, name, email }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function registerUser({ name, email, password }) {
  if (findByEmail(email)) {
    return { success: false, message: 'A profile with this email already exists. Log in instead.' };
  }
  const dataKey = generateDataKey();
  const user = {
    id: `user_${Date.now()}_${randomBase64(4).replace(/[^a-z0-9]/gi, '')}`,
    name: name.trim(),
    email: normalizeEmail(email),
    createdAt: new Date().toISOString(),
    ...(await createCredentials(password, dataKey))
  };
  saveUser(user);
  return { success: true, user: startSession(user, dataKey) };
}

export async function loginUser(email, password) {
  let user = findByEmail(email);
  if (!user) return { success: false, message: 'No profile uses this email. Create one first.' };

  const waitSeconds = getLockout(email);
  if (waitSeconds) {
    return { success: false, message: `Too many wrong passwords. Try again in ${waitSeconds} seconds.` };
  }

  const correct = 'password' in user ? user.password === password : await checkPassword(user, password);
  if (!correct) {
    const left = recordFailure(email);
    return {
      success: false,
      message:
        left > 0
          ? `Incorrect password. ${left} ${left === 1 ? 'attempt' : 'attempts'} left.`
          : `Too many wrong passwords. Try again in ${LOCKOUT_MS / 1000} seconds.`
    };
  }

  clearFailures(email);
  if ('password' in user) user = await upgradeLegacyUser(user);
  return { success: true, user: startSession(user, await unlockDataKey(user, password)) };
}

export async function loginDemoUser() {
  if (!findByEmail(DEMO_ACCOUNT.email)) return registerUser(DEMO_ACCOUNT);
  return loginUser(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
}

export function updateUserName(session, name) {
  const user = readUsers().find((u) => u.id === session.userId);
  if (!user) return null;
  saveUser({ ...user, name: name.trim() });
  const updated = { ...session, name: name.trim() };
  localStorage.setItem(SESSION_KEY, JSON.stringify(updated));
  return updated;
}

export async function changePassword(userId, currentPassword, newPassword) {
  const user = readUsers().find((u) => u.id === userId);
  if (!user) return { success: false, message: 'Profile not found. Log in again.' };
  if (!(await checkPassword(user, currentPassword))) {
    return { success: false, message: 'Current password is incorrect.' };
  }
  // Unlock the data key with the old password, lock it again with the new one
  const dataKey = await unlockDataKey(user, currentPassword);
  saveUser({ ...user, ...(await createCredentials(newPassword, dataKey)) });
  return { success: true };
}

// Delete a profile and its data from this device (needs that profile's password)
export async function removeProfile(userId, password) {
  const user = readUsers().find((u) => u.id === userId);
  if (!user) return { success: false, message: 'Profile not found.' };
  const correct = 'password' in user ? user.password === password : await checkPassword(user, password);
  if (!correct) return { success: false, message: 'Incorrect password. The profile was not removed.' };

  writeUsers(readUsers().filter((u) => u.id !== userId));
  localStorage.removeItem(`${DATA_PREFIX}${userId}`);
  clearFailures(user.email);
  if (getSession()?.userId === userId) logoutUser();
  return { success: true };
}
