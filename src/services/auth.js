// Profiles are saved in this browser with localStorage. There is no server.
// Passwords are never saved: we save a SHA-256 hash of the password instead.
const USERS_KEY = 'algolens_users_v2';
const SESSION_KEY = 'algolens_session_v2';
const dataKey = (userId) => `algolens_data_v2_${userId}`;

export const DEMO_ACCOUNT = { name: 'Demo Student', email: 'demo@algolens.dev', password: 'demo1234' };

// Small helpers to read and write JSON in localStorage
function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
const saveJson = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const getUsers = () => readJson(USERS_KEY, []);
const saveUsers = (users) => saveJson(USERS_KEY, users);
const findByEmail = (email) => getUsers().find((user) => user.email === email.trim().toLowerCase());
const findById = (userId) => getUsers().find((user) => user.id === userId);

// SHA-256 turns a password into a long fixed string. The same password always gives the same hash.
export async function hashPassword(password) {
  const bytes = new TextEncoder().encode(password);
  const hash = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

const isCorrectPassword = async (user, password) =>
  Boolean(user) && (await hashPassword(password)) === user.passwordHash;

// ─── Session: who is logged in ───
function startSession(user) {
  const session = { userId: user.id, name: user.name, email: user.email };
  saveJson(SESSION_KEY, session);
  return { success: true, user: session };
}

export const getSession = () => readJson(SESSION_KEY, null);
export const logoutUser = () => localStorage.removeItem(SESSION_KEY);

// For the "Choose a profile" list on the login page
export const listProfiles = () => getUsers().map(({ id, name, email }) => ({ id, name, email }));

// ─── Sign up, log in, demo ───
export async function registerUser({ name, email, password }) {
  if (findByEmail(email)) return { success: false, message: 'A profile with this email already exists.' };
  const user = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: email.trim().toLowerCase(),
    passwordHash: await hashPassword(password)
  };
  saveUsers([...getUsers(), user]);
  return startSession(user);
}

export async function loginUser(email, password) {
  const user = findByEmail(email);
  if (!user) return { success: false, message: 'No profile uses this email. Create one first.' };
  if (!(await isCorrectPassword(user, password))) return { success: false, message: 'Incorrect password. Try again.' };
  return startSession(user);
}

export async function loginDemoUser() {
  const { email, password } = DEMO_ACCOUNT;
  return findByEmail(email) ? loginUser(email, password) : registerUser(DEMO_ACCOUNT);
}

// ─── Settings ───
export function updateUserName(userId, name) {
  saveUsers(getUsers().map((user) => (user.id === userId ? { ...user, name: name.trim() } : user)));
  const session = { ...getSession(), name: name.trim() };
  saveJson(SESSION_KEY, session);
  return session;
}

export async function changePassword(userId, current, next) {
  if (!(await isCorrectPassword(findById(userId), current))) {
    return { success: false, message: 'Current password is incorrect.' };
  }
  const passwordHash = await hashPassword(next);
  saveUsers(getUsers().map((user) => (user.id === userId ? { ...user, passwordHash } : user)));
  return { success: true };
}

export async function deleteProfile(userId, password) {
  if (!(await isCorrectPassword(findById(userId), password))) {
    return { success: false, message: 'Incorrect password. The profile was not removed.' };
  }
  saveUsers(getUsers().filter((user) => user.id !== userId));
  localStorage.removeItem(dataKey(userId));
  if (getSession()?.userId === userId) logoutUser();
  return { success: true };
}

// ─── Each profile's platforms, goals and practice log ───
export const loadUserData = (userId) => readJson(dataKey(userId), null);
export const saveUserData = (userId, data) => saveJson(dataKey(userId), data);
