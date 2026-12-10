import { describe, it, expect } from 'vitest';
import { mockFetch } from '../../test/mockFetch';
import { fetchCodeforces, groupByDifficulty } from '../platforms/codeforces';
import { fetchLeetCode } from '../platforms/leetcode';
import { fetchAtCoder } from '../platforms/atcoder';
import { fetchCodeChef } from '../platforms/codechef';
import { fetchGitHub } from '../platforms/github';
import { fetchPlatformData } from '../platforms';

describe('Codeforces', () => {
  it('counts unique solved problems and builds chart data', async () => {
    const ok = (problem, verdict = 'OK') => ({ verdict, problem });
    mockFetch([
      [
        'user.info',
        200,
        { status: 'OK', result: [{ handle: 'alice', rating: 1500, maxRating: 1600, rank: 'specialist' }] }
      ],
      [
        'user.rating',
        200,
        { status: 'OK', result: [{ newRating: 1400, ratingUpdateTimeSeconds: 1, contestName: 'Round 1' }] }
      ],
      [
        'user.status',
        200,
        {
          status: 'OK',
          result: [
            ok({ contestId: 1, index: 'A', rating: 800, tags: ['math'] }),
            ok({ contestId: 1, index: 'A', rating: 800, tags: ['math'] }), // same problem twice
            ok({ contestId: 2, index: 'B', rating: 1500, tags: ['dp', 'math'] }),
            ok({ contestId: 3, index: 'C', rating: 1900 }, 'WRONG_ANSWER')
          ]
        }
      ]
    ]);

    const data = await fetchCodeforces('alice');
    expect(data).toMatchObject({ handle: 'alice', rating: 1500, solved: 2, contests: 1 });
    expect(data.topTags[0]).toEqual({ label: 'math', value: 2 });
  });

  it('reports an unknown handle clearly', async () => {
    mockFetch([['user.info', 400, { status: 'FAILED', comment: 'handles: User with handle zz not found' }]]);
    await expect(fetchCodeforces('zz')).rejects.toThrow('No Codeforces user named "zz".');
  });

  it('groups problems into difficulty ranges', () => {
    const groups = groupByDifficulty([{ rating: 800 }, { rating: 1250 }, { rating: 2500 }]);
    expect(groups.find((g) => g.label === '<1200').value).toBe(1);
    expect(groups.find((g) => g.label === '2400+').value).toBe(1);
  });
});

describe('LeetCode', () => {
  it('treats an "errors" body as an unknown user', async () => {
    mockFetch([['/solved', 200, { errors: [{ message: 'user does not exist' }] }]]);
    await expect(fetchLeetCode('ghost')).rejects.toThrow('No LeetCode user named "ghost".');
  });

  it('explains rate limiting', async () => {
    mockFetch([['/solved', 429, null]]);
    await expect(fetchLeetCode('x')).rejects.toThrow(/rate limiting/);
  });
});

describe('AtCoder', () => {
  it('reports a 404 as an unknown user', async () => {
    mockFetch([['ac_rank', 404, { error: 'not found' }]]);
    await expect(fetchAtCoder('nobody')).rejects.toThrow(/No AtCoder user/);
  });
});

describe('CodeChef', () => {
  it('reports success:false as an unknown user', async () => {
    mockFetch([['codechef-api', 200, { success: false, status: 404 }]]);
    await expect(fetchCodeChef('nobody')).rejects.toThrow(/No CodeChef user/);
  });
});

describe('GitHub', () => {
  it('explains the hourly rate limit', async () => {
    mockFetch([['api.github.com', 403, { message: 'API rate limit exceeded' }]]);
    await expect(fetchGitHub('torvalds')).rejects.toThrow(/60 requests per hour/);
  });
});

it('turns a network failure into a friendly message', async () => {
  mockFetch([]); // every request fails
  await expect(fetchPlatformData('github', 'x')).rejects.toThrow(/internet connection/);
});

it('rejects an unsupported platform', async () => {
  await expect(fetchPlatformData('topcoder', 'x')).rejects.toThrow();
});
