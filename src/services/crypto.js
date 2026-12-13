// Small helpers around the browser's built-in Web Crypto API (no libraries needed).
// - PBKDF2 turns a password into a hash or a key (one-way, and slow on purpose so guessing is slow)
// - AES-GCM encrypts profile data (two-way: readable again only with the right key)

const toBase64 = (bytes) => {
  const view = new Uint8Array(bytes);
  let binary = '';
  for (let i = 0; i < view.length; i += 0x8000) {
    binary += String.fromCharCode(...view.subarray(i, i + 0x8000));
  }
  return btoa(binary);
};
const fromBase64 = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

function subtle() {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Password encryption requires HTTPS or localhost.');
  }
  return globalThis.crypto.subtle;
}

// Random value stored next to each password, so equal passwords still get different hashes
export const randomSalt = () => toBase64(crypto.getRandomValues(new Uint8Array(16)));

// PBKDF2-SHA256 with 100,000 rounds → 256 bits, returned as base64 text
export async function pbkdf2(password, salt) {
  const api = subtle();
  const baseKey = await api.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const params = { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(salt), iterations: 100000 };
  return toBase64(await api.deriveBits(params, baseKey, 256));
}

const aesKey = (key) => subtle().importKey('raw', fromBase64(key), 'AES-GCM', false, ['encrypt', 'decrypt']);

// Encrypt any JSON value. A new random IV is used every time.
export async function encryptJson(key, value) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const text = new TextEncoder().encode(JSON.stringify(value));
  const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(key), text);
  return { iv: toBase64(iv), data: toBase64(data) };
}

// Throws if the key is wrong or the data was changed (AES-GCM checks this)
export async function decryptText(key, { iv, data }) {
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(iv) },
    await aesKey(key),
    fromBase64(data)
  );
  return new TextDecoder().decode(plain);
}

export const decryptJson = async (key, encrypted) => JSON.parse(await decryptText(key, encrypted));
