import { describe, expect, test } from 'vitest';
import { mockFetch } from '../../test/mockFetch';
import { decryptJson, encryptJson, pbkdf2, randomSalt } from '../crypto';
import {
  changePassword,
  getSession,
  listProfiles,
  loadProfileData,
  loginUser,
  logoutUser,
  registerUser,
  removeProfile,
  saveProfileData
} from '../auth';
import { fetchCodeforces, fetchLeetCode } from '../platforms';

// This user is used in many tests
const asha = { name: 'Asha', email: 'asha@test.com', password: 'secret123' };

describe('crypto', () => {
  test('same password and same salt give the same hash', async () => {
    const salt = randomSalt();
    const hash1 = await pbkdf2('secret123', salt);
    const hash2 = await pbkdf2('secret123', salt);
    expect(hash1).toBe(hash2);
  });

  test('same password with a different salt gives a different hash', async () => {
    const hash1 = await pbkdf2('secret123', randomSalt());
    const hash2 = await pbkdf2('secret123', randomSalt());
    expect(hash1).not.toBe(hash2);
  });

  test('encrypts data and decrypts it again', async () => {
    const key = await pbkdf2('secret123', randomSalt());
    const encrypted = await encryptJson(key, { target: 300 });
    const decrypted = await decryptJson(key, encrypted);
    expect(decrypted).toEqual({ target: 300 });
  });

  test('a wrong key cannot decrypt the data', async () => {
    const key = await pbkdf2('secret123', randomSalt());
    const wrongKey = await pbkdf2('wrong123', randomSalt());
    const encrypted = await encryptJson(key, { target: 300 });
    await expect(decryptJson(wrongKey, encrypted)).rejects.toThrow();
  });
});

describe('sign up and login', () => {
  test('sign up creates a profile and logs in', async () => {
    const result = await registerUser(asha);
    expect(result.success).toBe(true);
    expect(getSession().name).toBe('Asha');
  });

  test('the real password is never saved', async () => {
    await registerUser(asha);
    expect(localStorage.getItem('algolens_users')).not.toContain('secret123');
  });

  test('the same email cannot sign up two times', async () => {
    await registerUser(asha);
    const result = await registerUser(asha);
    expect(result.success).toBe(false);
  });

  test('login works with the correct password', async () => {
    await registerUser(asha);
    logoutUser();
    const result = await loginUser('asha@test.com', 'secret123');
    expect(result.success).toBe(true);
  });

  test('login fails with a wrong password', async () => {
    await registerUser(asha);
    const result = await loginUser('asha@test.com', 'wrong');
    expect(result.success).toBe(false);
    expect(result.message).toBe('Incorrect password. 4 attempts left.');
  });

  test('login fails when the email is not found', async () => {
    const result = await loginUser('nobody@test.com', 'secret123');
    expect(result.message).toBe('No profile uses this email. Create one first.');
  });

  test('login is blocked after 5 wrong passwords', async () => {
    await registerUser(asha);
    for (let i = 0; i < 5; i++) {
      await loginUser('asha@test.com', 'wrong');
    }
    // Now even the correct password does not work
    const result = await loginUser('asha@test.com', 'secret123');
    expect(result.success).toBe(false);
    expect(result.message).toContain('Too many wrong passwords');
  });

  test('login works again when the block time is over', async () => {
    await registerUser(asha);
    const oneSecondAgo = Date.now() - 1000;
    localStorage.setItem('algolens_lockout', JSON.stringify({ 'asha@test.com': { fails: 0, until: oneSecondAgo } }));
    const result = await loginUser('asha@test.com', 'secret123');
    expect(result.success).toBe(true);
  });
});

describe('saved data', () => {
  test('saves the data and loads it again', async () => {
    const { user } = await registerUser(asha);
    await saveProfileData(user.userId, user.dataKey, { target: 321 });
    const data = await loadProfileData(user.userId, user.dataKey);
    expect(data).toEqual({ target: 321 });
  });

  test('the saved data is encrypted', async () => {
    const { user } = await registerUser(asha);
    await saveProfileData(user.userId, user.dataKey, { target: 321 });
    const saved = localStorage.getItem('algolens_data_' + user.userId);
    expect(saved).not.toBe(null);
    expect(saved).not.toContain('target');
  });

  test('the data is still there after changing the password', async () => {
    const { user } = await registerUser(asha);
    await saveProfileData(user.userId, user.dataKey, { target: 321 });
    const result = await changePassword(user, 'secret123', 'newpass123');
    expect(result.success).toBe(true);
    const data = await loadProfileData(user.userId, result.user.dataKey);
    expect(data).toEqual({ target: 321 });
  });

  test('the old password stops working after changing it', async () => {
    const { user } = await registerUser(asha);
    await changePassword(user, 'secret123', 'newpass123');
    const result = await loginUser('asha@test.com', 'secret123');
    expect(result.success).toBe(false);
  });
});

describe('remove profile', () => {
  test('does not remove the profile with a wrong password', async () => {
    const { user } = await registerUser(asha);
    const result = await removeProfile(user.userId, 'wrong');
    expect(result.success).toBe(false);
    expect(listProfiles().length).toBe(1);
  });

  test('removes the profile with the correct password', async () => {
    const { user } = await registerUser(asha);
    const result = await removeProfile(user.userId, 'secret123');
    expect(result.success).toBe(true);
    expect(listProfiles()).toEqual([]);
    expect(getSession()).toBe(null);
  });
});

describe('old profiles', () => {
  // Very old profiles saved the password as normal text
  const oldUser = { id: 'old1', name: 'Ravi', email: 'ravi@test.com', password: 'oldpass1' };

  test('an old profile can log in and its password gets hashed', async () => {
    localStorage.setItem('algolens_users', JSON.stringify([oldUser]));
    const result = await loginUser('ravi@test.com', 'oldpass1');
    expect(result.success).toBe(true);
    expect(localStorage.getItem('algolens_users')).not.toContain('oldpass1');
  });

  test('an old profile keeps its data after login', async () => {
    localStorage.setItem('algolens_users', JSON.stringify([oldUser]));
    localStorage.setItem('algolens_data_old1', JSON.stringify({ target: 150 }));
    const result = await loginUser('ravi@test.com', 'oldpass1');
    const data = await loadProfileData('old1', result.user.dataKey);
    expect(data).toEqual({ target: 150 });
  });

  test('an old profile can be removed only with its password', async () => {
    localStorage.setItem('algolens_users', JSON.stringify([oldUser]));
    const wrong = await removeProfile('old1', 'wrong');
    expect(wrong.success).toBe(false);
    const correct = await removeProfile('old1', 'oldpass1');
    expect(correct.success).toBe(true);
  });

  test('an old session without a data key is not used', () => {
    const tomorrow = Date.now() + 24 * 60 * 60 * 1000;
    localStorage.setItem('algolens_session', JSON.stringify({ userId: 'old1', expiresAt: tomorrow }));
    expect(getSession()).toBe(null);
  });

  test('nothing is deleted when the old key is broken', async () => {
    const { user } = await registerUser(asha);
    await saveProfileData(user.userId, user.dataKey, { target: 200 });
    const dataBefore = localStorage.getItem('algolens_data_' + user.userId);

    // Add a broken old key to the saved profile
    const users = JSON.parse(localStorage.getItem('algolens_users'));
    users[0].lockedDataKey = { iv: randomSalt(), data: randomSalt() };
    localStorage.setItem('algolens_users', JSON.stringify(users));

    const result = await loginUser('asha@test.com', 'secret123');
    expect(result.success).toBe(false);
    expect(result.message).toContain('Nothing was deleted');
    expect(localStorage.getItem('algolens_data_' + user.userId)).toBe(dataBefore);
    expect(localStorage.getItem('algolens_users')).toContain('lockedDataKey');
  });
});

describe('Codeforces and LeetCode', () => {
  test('gets a Codeforces profile', async () => {
    const problem = { contestId: 1, index: 'A', rating: 1300, tags: ['dp'] };
    const info = [{ handle: 'tourist', rating: 3500 }];
    const contests = [{ ratingUpdateTimeSeconds: 1, newRating: 1500, contestName: 'Round 1' }];
    // The same problem is accepted two times, but it must count as one
    const submissions = [
      { verdict: 'OK', problem: problem, creationTimeSeconds: 1 },
      { verdict: 'OK', problem: problem, creationTimeSeconds: 2 }
    ];
    mockFetch([
      { url: 'user.info', status: 200, body: { status: 'OK', result: info } },
      { url: 'user.rating', status: 200, body: { status: 'OK', result: contests } },
      { url: 'user.status', status: 200, body: { status: 'OK', result: submissions } }
    ]);
    const data = await fetchCodeforces('tourist');
    expect(data.rating).toBe(3500);
    expect(data.contests).toBe(1);
    expect(data.solved).toBe(1);
    expect(data.solvedIds).toEqual(['1A']);
    expect(data.tagCounts).toEqual({ dp: 1 });
    expect(data.byDifficulty[1]).toEqual({ label: '1200–1399', value: 1 });
  });

  test('shows an error when the Codeforces user is not found', async () => {
    mockFetch([{ url: 'user.info', status: 400, body: { status: 'FAILED', comment: 'User abc not found' } }]);
    await expect(fetchCodeforces('abc')).rejects.toThrow('No Codeforces user named "abc".');
  });

  test('gets a LeetCode profile', async () => {
    const solved = { solvedProblem: 10, easySolved: 5, mediumSolved: 4, hardSolved: 1 };
    const contest = {
      contestRating: 1800.4,
      contestAttend: 1,
      contestParticipation: [{ attended: true, rating: 1800.4, contest: { startTime: 1, title: 'Weekly 1' } }]
    };
    mockFetch([
      { url: '/solved', status: 200, body: solved },
      { url: '/contest', status: 200, body: contest }
    ]);
    const data = await fetchLeetCode('asha');
    expect(data.solved).toBe(10);
    expect(data.hard).toBe(1);
    expect(data.rating).toBe(1800);
    expect(data.maxRating).toBe(1800);
    expect(data.contests).toBe(1);
  });

  test('shows an error when there is no internet', async () => {
    mockFetch([]);
    await expect(fetchLeetCode('asha')).rejects.toThrow('Could not reach the server');
  });
});
