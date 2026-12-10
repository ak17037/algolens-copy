import { describe, it, expect, vi } from 'vitest';
import {
  MAX_ATTEMPTS,
  changePassword,
  getSession,
  listProfiles,
  loginDemoUser,
  loginUser,
  logoutUser,
  registerUser,
  removeProfile
} from '../auth';

const account = { name: 'Asha', email: 'Asha@Test.dev', password: 'secret123' };
const storedUsers = () => JSON.parse(localStorage.getItem('algolens_users'));

describe('auth service', () => {
  it('registers a profile, starts a session and never stores the password', async () => {
    const result = await registerUser(account);
    expect(result.success).toBe(true);
    expect(getSession()).toMatchObject({ name: 'Asha', email: 'asha@test.dev' });
    expect(getSession().dataKey).toBeTruthy();

    const [user] = storedUsers();
    expect(user).not.toHaveProperty('password');
    expect(user.passwordHash).toBeTruthy();
    expect(localStorage.getItem('algolens_users')).not.toContain('secret123');
  });

  it('uses a different salt (and so a different hash) for the same password', async () => {
    await registerUser(account);
    await registerUser({ ...account, email: 'other@test.dev' });
    const [a, b] = storedUsers();
    expect(a.salt).not.toBe(b.salt);
    expect(a.passwordHash).not.toBe(b.passwordHash);
  });

  it('refuses a duplicate email', async () => {
    await registerUser(account);
    expect((await registerUser(account)).success).toBe(false);
  });

  it('gives specific login errors and gets the same data key back', async () => {
    const { user } = await registerUser(account);
    logoutUser();
    expect((await loginUser('none@test.dev', 'x')).message).toMatch(/No profile/);
    expect((await loginUser('asha@test.dev', 'wrong')).message).toMatch(/Incorrect password\. 4 attempts left/);

    const ok = await loginUser('asha@test.dev', 'secret123');
    expect(ok.success).toBe(true);
    expect(ok.user.dataKey).toBe(user.dataKey);
  });

  it('locks login for 30 seconds after too many wrong passwords', async () => {
    await registerUser(account);
    for (let i = 0; i < MAX_ATTEMPTS; i++) await loginUser('asha@test.dev', 'wrong');

    const locked = await loginUser('asha@test.dev', 'secret123');
    expect(locked.success).toBe(false);
    expect(locked.message).toMatch(/Try again in \d+ seconds/);

    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000);
    expect((await loginUser('asha@test.dev', 'secret123')).success).toBe(true);
  });

  it('logs out and expires old sessions', async () => {
    await registerUser(account);
    logoutUser();
    expect(getSession()).toBeNull();

    localStorage.setItem('algolens_session', JSON.stringify({ userId: 'u', dataKey: 'k', expiresAt: Date.now() - 1 }));
    expect(getSession()).toBeNull();
  });

  it('upgrades an old plain-text account on its next login', async () => {
    localStorage.setItem(
      'algolens_users',
      JSON.stringify([{ id: 'old', name: 'Old', email: 'old@test.dev', password: 'secret123' }])
    );
    expect((await loginUser('old@test.dev', 'secret123')).success).toBe(true);
    const [user] = storedUsers();
    expect(user).not.toHaveProperty('password');
    logoutUser();
    expect((await loginUser('old@test.dev', 'secret123')).success).toBe(true);
  });

  it('creates the demo profile on first use', async () => {
    expect((await loginDemoUser()).success).toBe(true);
    expect((await loginDemoUser()).success).toBe(true);
    expect(listProfiles()).toHaveLength(1);
  });

  it('changes a password and keeps the same data key', async () => {
    const { user } = await registerUser(account);
    expect((await changePassword(user.userId, 'wrong', 'newpass123')).success).toBe(false);
    expect((await changePassword(user.userId, 'secret123', 'newpass123')).success).toBe(true);

    logoutUser();
    expect((await loginUser('asha@test.dev', 'secret123')).success).toBe(false);
    const result = await loginUser('asha@test.dev', 'newpass123');
    expect(result.user.dataKey).toBe(user.dataKey);
  });

  it('removes a profile only with its password', async () => {
    const { user } = await registerUser(account);
    localStorage.setItem(`algolens_data_${user.userId}`, '{}');

    expect((await removeProfile(user.userId, 'wrong')).success).toBe(false);
    expect(listProfiles()).toHaveLength(1);

    expect((await removeProfile(user.userId, 'secret123')).success).toBe(true);
    expect(listProfiles()).toEqual([]);
    expect(localStorage.getItem(`algolens_data_${user.userId}`)).toBeNull();
    expect(getSession()).toBeNull();
  });
});
