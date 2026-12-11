import { describe, expect, it } from 'vitest';
import {
  changePassword,
  deleteProfile,
  getSession,
  hashPassword,
  listProfiles,
  loginUser,
  registerUser
} from '../auth';

describe('auth service', () => {
  it('hashes passwords with SHA-256', async () => {
    const hash = await hashPassword('secret123');
    expect(hash).toHaveLength(64);
    expect(hash).toBe(await hashPassword('secret123'));
  });

  it('registers a profile without saving the plain password', async () => {
    const result = await registerUser({ name: 'Asha', email: 'Asha@Test.dev', password: 'secret123' });
    expect(result.success).toBe(true);
    expect(getSession().email).toBe('asha@test.dev');
    expect(localStorage.getItem('algolens_users_v2')).not.toContain('secret123');
    expect(listProfiles()).toHaveLength(1);
  });

  it('rejects a wrong password and an unknown email', async () => {
    await registerUser({ name: 'Asha', email: 'asha@test.dev', password: 'secret123' });
    expect((await loginUser('asha@test.dev', 'wrong')).message).toBe('Incorrect password. Try again.');
    expect((await loginUser('nobody@test.dev', 'x')).success).toBe(false);
    expect((await loginUser('asha@test.dev', 'secret123')).success).toBe(true);
  });

  it('changes the password and deletes the profile', async () => {
    const { user } = await registerUser({ name: 'Asha', email: 'asha@test.dev', password: 'secret123' });
    expect((await changePassword(user.userId, 'wrong', 'newpass123')).success).toBe(false);
    expect((await changePassword(user.userId, 'secret123', 'newpass123')).success).toBe(true);
    expect((await deleteProfile(user.userId, 'newpass123')).success).toBe(true);
    expect(listProfiles()).toEqual([]);
    expect(getSession()).toBeNull();
  });
});
