import { describe, expect, it, vi } from 'vitest';
import { mockFetch } from '../../test/mockFetch';
import { decryptJson, encryptJson, pbkdf2, randomSalt } from '../crypto';
import * as auth from '../auth';
import { fetchCodeforces, fetchLeetCode } from '../platforms';

describe('crypto', () => {
  it('hashes with a salt and encrypts/decrypts data', async () => {
    const salt = randomSalt();
    expect(await pbkdf2('secret123', salt)).toBe(await pbkdf2('secret123', salt));
    expect(await pbkdf2('secret123', randomSalt())).not.toBe(await pbkdf2('secret123', salt));
    const key = await pbkdf2('secret123', salt);
    const encrypted = await encryptJson(key, { target: 300 });
    expect(encrypted.data).not.toContain('target');
    expect(await decryptJson(key, encrypted)).toEqual({ target: 300 });
    await expect(decryptJson(await pbkdf2('other', salt), encrypted)).rejects.toThrow();
  });
});

describe('auth', () => {
  const account = { name: 'Asha', email: 'Asha@Test.dev', password: 'secret123' };

  it('registers a profile without storing the password', async () => {
    expect((await auth.registerUser(account)).success).toBe(true);
    expect(localStorage.getItem('algolens_users')).not.toContain('secret123');
    expect(auth.getSession()).toMatchObject({ name: 'Asha', email: 'asha@test.dev' });
    expect((await auth.registerUser(account)).success).toBe(false);
  });

  it('gives clear login errors and locks after 5 wrong passwords', async () => {
    await auth.registerUser(account);
    expect((await auth.loginUser('none@test.dev', 'x')).message).toMatch(/No profile/);
    expect((await auth.loginUser('asha@test.dev', 'wrong')).message).toMatch(/4 attempts left/);
    for (let i = 0; i < 4; i++) await auth.loginUser('asha@test.dev', 'wrong');
    expect((await auth.loginUser('asha@test.dev', 'secret123')).message).toMatch(/Try again in \d+ seconds/);
    vi.spyOn(Date, 'now').mockReturnValue(Date.now() + 31000);
    expect((await auth.loginUser('asha@test.dev', 'secret123')).success).toBe(true);
  });

  it('saves encrypted data and keeps it after a password change', async () => {
    const { user } = await auth.registerUser(account);
    await auth.saveProfileData(user.userId, user.dataKey, { goals: { targetSolved: 321 } });
    expect(localStorage.getItem(`algolens_data_${user.userId}`)).not.toContain('321');

    const changed = await auth.changePassword(user, 'secret123', 'newpass123');
    expect(changed.success).toBe(true);
    expect(await auth.loadProfileData(user.userId, changed.user.dataKey)).toEqual({ goals: { targetSolved: 321 } });
    expect((await auth.loginUser('asha@test.dev', 'secret123')).success).toBe(false);
  });

  it('removes a profile only with its password', async () => {
    const { user } = await auth.registerUser(account);
    expect((await auth.removeProfile(user.userId, 'wrong')).success).toBe(false);
    expect((await auth.removeProfile(user.userId, 'secret123')).success).toBe(true);
    expect(auth.listProfiles()).toEqual([]);
    expect(auth.getSession()).toBeNull();
  });
});

describe('platform APIs', () => {
  it('turns Codeforces answers into one profile', async () => {
    const problem = { contestId: 1, index: 'A', rating: 1300, tags: ['dp'] };
    mockFetch([
      [
        'user.info',
        200,
        { status: 'OK', result: [{ handle: 'tourist', rating: 3500, maxRating: 3800, rank: 'legendary grandmaster' }] }
      ],
      [
        'user.rating',
        200,
        { status: 'OK', result: [{ ratingUpdateTimeSeconds: 1, newRating: 1500, contestName: 'R1' }] }
      ],
      [
        'user.status',
        200,
        { status: 'OK', result: [1, 2].map((t) => ({ verdict: 'OK', problem, creationTimeSeconds: t })) }
      ]
    ]);
    const data = await fetchCodeforces('tourist');
    expect(data).toMatchObject({ rating: 3500, solved: 1, contests: 1, solvedIds: ['1A'], tagCounts: { dp: 1 } });
    expect(data.byDifficulty[1]).toEqual({ label: '1200–1399', value: 1 });
  });

  it('reports unknown users and network failures', async () => {
    mockFetch([['user.info', 400, { status: 'FAILED', comment: 'handles: User with handle zz not found' }]]);
    await expect(fetchCodeforces('zz')).rejects.toThrow('No Codeforces user named "zz".');
    mockFetch([]);
    await expect(fetchLeetCode('lee215')).rejects.toThrow(/Could not reach the server/);
  });

  it('reads LeetCode solved counts and contest history', async () => {
    mockFetch([
      ['/solved', 200, { solvedProblem: 10, easySolved: 5, mediumSolved: 4, hardSolved: 1 }],
      [
        '/contest',
        200,
        {
          contestRating: 1800.4,
          contestAttend: 1,
          contestParticipation: [{ attended: true, rating: 1800.4, contest: { startTime: 1, title: 'W1' } }]
        }
      ]
    ]);
    expect(await fetchLeetCode('lee215')).toMatchObject({
      solved: 10,
      hard: 1,
      rating: 1800,
      maxRating: 1800,
      contests: 1
    });
  });
});
