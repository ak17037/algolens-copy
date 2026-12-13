import { describe, expect, test } from 'vitest';
import {
  changePassword,
  deleteProfile,
  getSession,
  hashPassword,
  listProfiles,
  loadUserData,
  loginDemoUser,
  loginUser,
  logoutUser,
  registerUser,
  saveUserData,
  updateUserName
} from '../auth';

// This user is used in many tests
const asha = { name: 'Asha', email: 'asha@test.com', password: 'secret123' };

describe('password hash', () => {
  test('same password gives the same hash', async () => {
    const hash1 = await hashPassword('secret123');
    const hash2 = await hashPassword('secret123');
    expect(hash1).toBe(hash2);
    expect(hash1.length).toBe(64);
  });

  test('different passwords give different hashes', async () => {
    const hash1 = await hashPassword('secret123');
    const hash2 = await hashPassword('other123');
    expect(hash1).not.toBe(hash2);
  });
});

describe('sign up and login', () => {
  test('sign up creates a profile and logs in', async () => {
    const result = await registerUser(asha);
    expect(result.success).toBe(true);
    expect(getSession().name).toBe('Asha');
    expect(listProfiles().length).toBe(1);
  });

  test('the real password is never saved', async () => {
    await registerUser(asha);
    expect(localStorage.getItem('algolens_users_v2')).not.toContain('secret123');
  });

  test('the same email cannot sign up two times', async () => {
    await registerUser(asha);
    const result = await registerUser({ ...asha, email: 'ASHA@test.com' });
    expect(result.success).toBe(false);
    expect(listProfiles().length).toBe(1);
  });

  test('login works with the correct password', async () => {
    await registerUser(asha);
    logoutUser();
    expect(getSession()).toBe(null);
    const result = await loginUser('asha@test.com', 'secret123');
    expect(result.success).toBe(true);
    expect(getSession().email).toBe('asha@test.com');
  });

  test('login fails with a wrong password', async () => {
    await registerUser(asha);
    const result = await loginUser('asha@test.com', 'wrong');
    expect(result.success).toBe(false);
    expect(result.message).toBe('Incorrect password. Try again.');
  });

  test('login fails when the email is not found', async () => {
    const result = await loginUser('nobody@test.com', 'secret123');
    expect(result.message).toBe('No profile uses this email. Create one first.');
  });

  test('demo login works two times', async () => {
    const first = await loginDemoUser();
    const second = await loginDemoUser();
    expect(first.success).toBe(true);
    expect(second.success).toBe(true);
    expect(listProfiles().length).toBe(1);
  });
});

describe('settings', () => {
  test('changes the name', async () => {
    const { user } = await registerUser(asha);
    updateUserName(user.userId, 'Asha Rao');
    expect(getSession().name).toBe('Asha Rao');
    expect(listProfiles()[0].name).toBe('Asha Rao');
  });

  test('does not change the password if the current one is wrong', async () => {
    const { user } = await registerUser(asha);
    const result = await changePassword(user.userId, 'wrong', 'newpass123');
    expect(result.success).toBe(false);
  });

  test('only the new password works after changing it', async () => {
    const { user } = await registerUser(asha);
    await changePassword(user.userId, 'secret123', 'newpass123');
    const oldLogin = await loginUser('asha@test.com', 'secret123');
    const newLogin = await loginUser('asha@test.com', 'newpass123');
    expect(oldLogin.success).toBe(false);
    expect(newLogin.success).toBe(true);
  });

  test('does not delete the profile with a wrong password', async () => {
    const { user } = await registerUser(asha);
    const result = await deleteProfile(user.userId, 'wrong');
    expect(result.success).toBe(false);
    expect(listProfiles().length).toBe(1);
  });

  test('deletes the profile and its data with the correct password', async () => {
    const { user } = await registerUser(asha);
    saveUserData(user.userId, { target: 300 });
    const result = await deleteProfile(user.userId, 'secret123');
    expect(result.success).toBe(true);
    expect(listProfiles()).toEqual([]);
    expect(loadUserData(user.userId)).toBe(null);
    expect(getSession()).toBe(null);
  });
});

describe('saved data', () => {
  test('saves the data and loads it again', () => {
    saveUserData('user1', { target: 300 });
    expect(loadUserData('user1')).toEqual({ target: 300 });
  });

  test('one user cannot see the data of another user', () => {
    saveUserData('user1', { target: 300 });
    expect(loadUserData('user2')).toBe(null);
  });
});
