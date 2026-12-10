// Small wrappers around the browser's built-in Web Crypto API (no libraries).
//
// Passwords → PBKDF2-SHA256 hash (one-way: can check a password, can't be reversed).
// Profile data → AES-GCM encryption (two-way: readable again with the right key).

const encoder = new TextEncoder();
const decoder = new TextDecoder();
export const PBKDF2_ITERATIONS = 100000;

// ─── base64 <-> bytes (so binary values can be stored as text in localStorage) ───
export function toBase64(bytes) {
  let binary = '';
  for (const byte of new Uint8Array(bytes)) binary += String.fromCharCode(byte);
  return btoa(binary);
}

export function fromBase64(text) {
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}

export function randomBase64(byteLength = 16) {
  return toBase64(crypto.getRandomValues(new Uint8Array(byteLength)));
}

// PBKDF2: runs SHA-256 many times on password + salt, so guessing passwords is slow
async function pbkdf2Bits(password, saltBase64, iterations) {
  const baseKey = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  return crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: fromBase64(saltBase64), iterations },
    baseKey,
    256
  );
}

// Hash a password for storage / comparison
export async function hashPassword(password, saltBase64, iterations = PBKDF2_ITERATIONS) {
  return toBase64(await pbkdf2Bits(password, saltBase64, iterations));
}

// A key made from the password (with a different salt than the hash), used to lock the data key
export async function keyFromPassword(password, saltBase64, iterations = PBKDF2_ITERATIONS) {
  return toBase64(await pbkdf2Bits(password, saltBase64, iterations));
}

// A brand-new random 256-bit AES key, as base64
export function generateDataKey() {
  return randomBase64(32);
}

function importAesKey(keyBase64) {
  return crypto.subtle.importKey('raw', fromBase64(keyBase64), 'AES-GCM', false, ['encrypt', 'decrypt']);
}

// Encrypt any text. A fresh random IV (nonce) is used every time.
export async function encryptText(keyBase64, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const cipher = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    await importAesKey(keyBase64),
    encoder.encode(text)
  );
  return { iv: toBase64(iv), data: toBase64(cipher) };
}

// Decrypt. Throws if the key is wrong or the data was changed (AES-GCM checks integrity).
export async function decryptText(keyBase64, { iv, data }) {
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(iv) },
    await importAesKey(keyBase64),
    fromBase64(data)
  );
  return decoder.decode(plain);
}

export async function encryptJson(keyBase64, value) {
  return encryptText(keyBase64, JSON.stringify(value));
}

export async function decryptJson(keyBase64, payload) {
  return JSON.parse(await decryptText(keyBase64, payload));
}

// Compare two strings without stopping at the first difference
export function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
