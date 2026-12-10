import { describe, it, expect } from 'vitest';
import { decryptJson, encryptJson, generateDataKey, hashPassword, randomBase64, safeEqual } from '../crypto';
import { loadUserData, saveUserData } from '../../store/persistence';
import { registerUser } from '../auth';

describe('crypto helpers', () => {
  it('hashes the same password + salt the same way, and differently with another salt', async () => {
    const salt = randomBase64();
    expect(await hashPassword('secret123', salt, 1000)).toBe(await hashPassword('secret123', salt, 1000));
    expect(await hashPassword('secret123', randomBase64(), 1000)).not.toBe(await hashPassword('secret123', salt, 1000));
  });

  it('encrypts and decrypts JSON', async () => {
    const key = generateDataKey();
    const encrypted = await encryptJson(key, { goals: { targetSolved: 300 } });
    expect(encrypted.data).not.toContain('targetSolved');
    expect(await decryptJson(key, encrypted)).toEqual({ goals: { targetSolved: 300 } });
  });

  it('refuses to decrypt with the wrong key', async () => {
    const encrypted = await encryptJson(generateDataKey(), { secret: true });
    await expect(decryptJson(generateDataKey(), encrypted)).rejects.toThrow();
  });

  it('compares strings', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'ab')).toBe(false);
  });
});

describe('encrypted profile storage', () => {
  it('saves unreadable data and loads it back with the right key', async () => {
    const { user } = await registerUser({ name: 'Asha', email: 'a@test.dev', password: 'secret123' });
    await saveUserData(user.userId, user.dataKey, { goals: { targetSolved: 321 } });

    const raw = localStorage.getItem(`algolens_data_${user.userId}`);
    expect(raw).not.toContain('321');
    expect(await loadUserData(user.userId, user.dataKey)).toEqual({ goals: { targetSolved: 321 } });
    expect(await loadUserData(user.userId, generateDataKey())).toBeNull();
  });

  it('reads data saved by the old, unencrypted version', async () => {
    localStorage.setItem('algolens_data_old', JSON.stringify({ goals: { targetSolved: 50 } }));
    expect(await loadUserData('old', generateDataKey())).toEqual({ goals: { targetSolved: 50 } });
  });
});
