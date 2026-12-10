// Each profile's data (platforms, goals, practice log) is saved encrypted under its own key.
// Stored shape: { v: 1, iv, data } — unreadable without the profile's data key.
import { decryptJson, encryptJson } from '../services/crypto';
import { getSession } from '../services/auth';

const keyFor = (userId) => `algolens_data_${userId}`;

export async function loadUserData(userId, dataKey) {
  let stored;
  try {
    stored = JSON.parse(localStorage.getItem(keyFor(userId)));
  } catch {
    return null; // corrupted JSON: start fresh
  }
  if (!stored) return null;

  // Data saved by the older version was plain JSON: use it as-is, it is encrypted on the next save
  if (stored.v !== 1) return stored;

  try {
    return await decryptJson(dataKey, stored);
  } catch {
    return null; // wrong key or tampered data: start fresh rather than crash
  }
}

export async function saveUserData(userId, dataKey, data) {
  try {
    const encrypted = await encryptJson(dataKey, data);
    // Skip if the profile logged out (or was deleted) while encrypting
    if (getSession()?.userId !== userId) return;
    localStorage.setItem(keyFor(userId), JSON.stringify({ v: 1, ...encrypted }));
  } catch {
    // storage full or blocked: data stays in memory for this session
  }
}
