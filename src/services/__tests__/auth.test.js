import { describe, it, expect } from 'vitest';
import { changePassword, getSession, loginDemoUser, loginUser, logoutUser, registerUser } from '../auth';

const account = { name: 'Asha', email: 'Asha@Test.dev', password: 'secret123' };

describe('auth service', () => {
  it('registers a user and starts a session', () => {
    const result = registerUser(account);
    expect(result.success).toBe(true);
    expect(getSession()).toMatchObject({ name: 'Asha', email: 'asha@test.dev' });
  });

  it('refuses a duplicate email', () => {
    registerUser(account);
    expect(registerUser(account).success).toBe(false);
  });

  it('gives specific login errors', () => {
    expect(loginUser('none@test.dev', 'x').message).toMatch(/No account/);
    registerUser(account);
    expect(loginUser('asha@test.dev', 'wrong').message).toMatch(/Incorrect password/);
    expect(loginUser('asha@test.dev', 'secret123').success).toBe(true);
  });

  it('logs out and expires old sessions', () => {
    registerUser(account);
    logoutUser();
    expect(getSession()).toBeNull();

    localStorage.setItem('algolens_session', JSON.stringify({ userId: 'u', expiresAt: Date.now() - 1 }));
    expect(getSession()).toBeNull();
  });

  it('creates the demo account on first use', () => {
    expect(loginDemoUser().success).toBe(true);
    expect(loginDemoUser().success).toBe(true);
  });

  it('changes a password only with the right current password', () => {
    const { user } = registerUser(account);
    expect(changePassword(user.userId, 'wrong', 'newpass123').success).toBe(false);
    expect(changePassword(user.userId, 'secret123', 'newpass123').success).toBe(true);
    expect(loginUser('asha@test.dev', 'newpass123').success).toBe(true);
  });
});
