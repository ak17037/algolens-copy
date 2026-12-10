// Each user's platforms and goals are saved in localStorage under their own key.
const keyFor = (userId) => `algolens_data_${userId}`;

export function loadUserData(userId) {
  try {
    const raw = localStorage.getItem(keyFor(userId));
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null; // corrupted JSON: start fresh
  }
}

export function saveUserData(userId, data) {
  try {
    localStorage.setItem(keyFor(userId), JSON.stringify(data));
  } catch {
    // storage full or blocked: data stays in memory for this session
  }
}

export function deleteUserData(userId) {
  localStorage.removeItem(keyFor(userId));
}
