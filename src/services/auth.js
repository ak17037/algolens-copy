// Profiles stored in this browser only (no server).
// For each profile we keep: name, email, salt + passwordHash (the password itself is never stored).
// The profile's data is encrypted with a key made from the password (PBKDF2 with a second salt, keySalt).
import { decryptJson, decryptText, encryptJson, pbkdf2, randomSalt } from './crypto';

const USERS = 'algolens_users';
const SESSION = 'algolens_session';
const LOCKOUT = 'algolens_lockout';
const dataKeyFor = (userId) => `algolens_data_${userId}`;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
export const MAX_ATTEMPTS = 5;
export const DEMO_ACCOUNT = { name: 'Demo Student', email: 'demo@algolens.dev', password: 'demo1234' };

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const writeJson = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const readUsers = () => {
  const users = readJson(USERS, []);
  return Array.isArray(users) ? users : [];
};
const saveUser = (user) => writeJson(USERS, [...readUsers().filter((u) => u.id !== user.id), user]);
const findUser = (email) => readUsers().find((u) => u.email?.trim().toLowerCase() === email.trim().toLowerCase());

// ─── Session: who is logged in, plus their data key (kept for 7 days) ───
export function getSession() {
  const session = readJson(SESSION, null);
  if (session && session.dataKey && session.expiresAt > Date.now()) return session;
  if (session) localStorage.removeItem(SESSION);
  return null;
}

function startSession(user, dataKey) {
  const session = { userId: user.id, name: user.name, email: user.email, dataKey, expiresAt: Date.now() + WEEK_MS };
  writeJson(SESSION, session);
  return { success: true, user: session };
}

export const logoutUser = () => localStorage.removeItem(SESSION);

export const listProfiles = () =>
  readUsers()
    .filter((u) => u?.id && u?.email)
    .map(({ id, name = '', email }) => ({ id, name, email }))
    .sort((a, b) => a.name.localeCompare(b.name));

// ─── Sign up / log in ───
async function makeCredentials(password) {
  const salt = randomSalt();
  const keySalt = randomSalt();
  const [passwordHash, dataKey] = await Promise.all([pbkdf2(password, salt), pbkdf2(password, keySalt)]);
  return { credentials: { salt, keySalt, passwordHash }, dataKey };
}

export async function registerUser({ name, email, password }) {
  if (findUser(email)) return { success: false, message: 'A profile with this email already exists.' };
  const { credentials, dataKey } = await makeCredentials(password);
  const user = {
    id: crypto.randomUUID?.() ?? randomSalt(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    ...credentials
  };
  saveUser(user);
  return startSession(user, dataKey);
}

async function checkPassword(user, password) {
  if (user?.salt && user?.passwordHash) return (await pbkdf2(password, user.salt)) === user.passwordHash;
  if (user && 'password' in user) return user.password === password;
  return false;
}

// Seconds left before this email may try again (0 = not locked)
export function getLockout(email) {
  const until = readJson(LOCKOUT, {})[email.trim().toLowerCase()]?.until ?? 0;
  return Math.max(0, Math.ceil((until - Date.now()) / 1000));
}

function recordFailedAttempt(key) {
  const lockouts = readJson(LOCKOUT, {});
  const fails = (lockouts[key]?.fails ?? 0) + 1;
  // After 5 wrong passwords, block this email for 30 seconds
  lockouts[key] = fails >= MAX_ATTEMPTS ? { fails: 0, until: Date.now() + 30000 } : { fails };
  writeJson(LOCKOUT, lockouts);
  const left = MAX_ATTEMPTS - fails;
  return {
    success: false,
    message:
      left > 0 ? `Incorrect password. ${left} attempts left.` : 'Too many wrong passwords. Try again in 30 seconds.'
  };
}

export async function loginUser(email, password) {
  const key = email.trim().toLowerCase();
  const wait = getLockout(key);
  if (wait > 0) return { success: false, message: `Too many wrong passwords. Try again in ${wait} seconds.` };

  const user = findUser(key);
  if (!user) return { success: false, message: 'No profile uses this email. Create one first.' };

  let dataKey;
  let valid = false;
  if (user.salt && user.keySalt && user.passwordHash) {
    // Derive hash and data key in parallel so login waits for one PBKDF2 round instead of two
    const [hash, derivedKey] = await Promise.all([pbkdf2(password, user.salt), pbkdf2(password, user.keySalt)]);
    valid = hash === user.passwordHash;
    dataKey = derivedKey;
  } else {
    valid = await checkPassword(user, password);
  }

  if (!valid) return recordFailedAttempt(key);

  const lockouts = readJson(LOCKOUT, {});
  if (key in lockouts) {
    delete lockouts[key];
    writeJson(LOCKOUT, lockouts);
  }

  if (!user.salt || !user.keySalt || !user.passwordHash) {
    const upgraded = await upgradeLegacyPlainProfile(user, password);
    return startSession(upgraded.user, upgraded.dataKey);
  }
  if (user.lockedDataKey) {
    try {
      await upgradeOldProfile(user, dataKey);
    } catch {
      // Stop here: opening the profile empty would save blank data over the old data
      return { success: false, message: 'Could not open your saved data. Nothing was deleted. Please try again.' };
    }
  }
  return startSession(user, dataKey);
}

// Profiles made before hashing existed stored plain-text passwords and unencrypted data: upgrade them once on login
async function upgradeLegacyPlainProfile(user, password) {
  const { password: _plain, lockedDataKey: _locked, ...rest } = user;
  const { credentials, dataKey } = await makeCredentials(password);
  const upgraded = { ...rest, ...credentials };
  saveUser(upgraded);
  const stored = readJson(dataKeyFor(user.id), null);
  if (stored && (!stored.iv || !stored.data)) {
    writeJson(dataKeyFor(user.id), await encryptJson(dataKey, stored));
  }
  return { user: upgraded, dataKey };
}

// Profiles made by the earlier version used a separate random key: re-encrypt their data once with the new key
async function upgradeOldProfile(user, dataKey) {
  const { lockedDataKey, ...rest } = user;
  const stored = readJson(dataKeyFor(user.id), null);
  if (stored) {
    const oldKey = await decryptText(dataKey, lockedDataKey);
    const data = await decryptJson(oldKey, stored);
    writeJson(dataKeyFor(user.id), await encryptJson(dataKey, data));
  }
  // Remove the old key only after the data is safely saved with the new one
  saveUser(rest);
}

export async function loginDemoUser() {
  if (!findUser(DEMO_ACCOUNT.email)) return registerUser(DEMO_ACCOUNT);
  return loginUser(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
}

export function updateUserName(session, name) {
  const user = readUsers().find((u) => u.id === session.userId);
  if (!user) return session;
  saveUser({ ...user, name: name.trim() });
  const updated = { ...session, name: name.trim() };
  writeJson(SESSION, updated);
  return updated;
}

// New password → new salts and key, so the saved data is decrypted and encrypted again
export async function changePassword(session, current, next) {
  const user = readUsers().find((u) => u.id === session.userId);
  if (!user || !(await checkPassword(user, current))) {
    return { success: false, message: 'Current password is incorrect.' };
  }
  const data = await loadProfileData(user.id, session.dataKey);
  const { password: _plain, lockedDataKey: _locked, ...rest } = user;
  const { credentials, dataKey } = await makeCredentials(next);
  const updated = { ...rest, ...credentials };
  saveUser(updated);
  const result = startSession(updated, dataKey);
  if (data) await saveProfileData(user.id, result.user.dataKey, data);
  return result;
}

export async function removeProfile(userId, password) {
  const user = readUsers().find((u) => u.id === userId);
  if (!user || !(await checkPassword(user, password))) {
    return { success: false, message: 'Incorrect password. The profile was not removed.' };
  }
  writeJson(
    USERS,
    readUsers().filter((u) => u.id !== userId)
  );
  const lockouts = readJson(LOCKOUT, {});
  const emailKey = user.email?.trim().toLowerCase();
  if (emailKey && emailKey in lockouts) {
    delete lockouts[emailKey];
    writeJson(LOCKOUT, lockouts);
  }
  localStorage.removeItem(dataKeyFor(userId));
  if (getSession()?.userId === userId) logoutUser();
  return { success: true };
}

// ─── Encrypted profile data (platforms, goals, practice log) ───
export async function loadProfileData(userId, dataKey) {
  const stored = readJson(dataKeyFor(userId), null);
  if (!stored || !dataKey) return null;
  try {
    return await decryptJson(dataKey, stored);
  } catch {
    return null; // wrong key or damaged data: start fresh instead of crashing
  }
}

export async function saveProfileData(userId, dataKey, data) {
  if (!dataKey) return;
  const encrypted = await encryptJson(dataKey, data);
  // Skip if the user logged out or changed password while we were encrypting
  if (getSession()?.dataKey === dataKey) writeJson(dataKeyFor(userId), encrypted);
}
