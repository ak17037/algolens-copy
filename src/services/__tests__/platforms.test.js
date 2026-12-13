import { describe, expect, test } from 'vitest';
import { mockFetch } from '../../test/mockFetch';
import { fetchCodeforces, fetchLeetCode } from '../platforms';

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
