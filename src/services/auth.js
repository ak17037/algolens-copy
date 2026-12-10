// Browser-only accounts for this project. A real product would keep accounts on a
// server and store hashed passwords; here everything lives in localStorage.
const USERS_KEY = 'algolens_users';
const SESSION_KEY = 'algolens_session';
const SESSION_DAYS = 7;

export const DEMO_ACCOUNT = { name: 'Demo Student', email: 'demo@algolens.dev', password: 'demo1234' };

function readUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) ?? [];
  } catch {
    return [];
  }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function findByEmail(email) {
  return readUsers().find((u) => u.email === email.trim().toLowerCase());
}

function startSession(user) {
  const session = {
    userId: user.id,
    name: user.name,
    email: user.email,
    expiresAt: Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

export function getSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY));
    if (!session || session.expiresAt < Date.now()) {
      localStorage.removeItem(SESSION_KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function registerUser({ name, email, password }) {
  if (findByEmail(email)) {
    return { success: false, message: 'An account with this email already exists. Log in instead.' };
  }
  const user = {
    id: `user_${Date.now()}`,
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
    createdAt: new Date().toISOString()
  };
  writeUsers([...readUsers(), user]);
  return { success: true, user: startSession(user) };
}

export function loginUser(email, password) {
  const user = findByEmail(email);
  if (!user) return { success: false, message: 'No account uses this email. Create one first.' };
  if (user.password !== password) return { success: false, message: 'Incorrect password. Try again.' };
  return { success: true, user: startSession(user) };
}

export function loginDemoUser() {
  if (!findByEmail(DEMO_ACCOUNT.email)) registerUser(DEMO_ACCOUNT);
  return loginUser(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
}

export function logoutUser() {
  localStorage.removeItem(SESSION_KEY);
}

export function updateUserName(userId, name) {
  const users = readUsers().map((u) => (u.id === userId ? { ...u, name: name.trim() } : u));
  writeUsers(users);
  const user = users.find((u) => u.id === userId);
  return user ? startSession(user) : null;
}

export function changePassword(userId, currentPassword, newPassword) {
  const users = readUsers();
  const user = users.find((u) => u.id === userId);
  if (!user) return { success: false, message: 'Account not found. Log in again.' };
  if (user.password !== currentPassword) return { success: false, message: 'Current password is incorrect.' };
  writeUsers(users.map((u) => (u.id === userId ? { ...u, password: newPassword } : u)));
  return { success: true };
}
