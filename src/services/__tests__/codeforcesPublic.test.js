import { describe, it, expect, beforeEach } from 'vitest';
import { mockFetch } from '../../test/mockFetch';
import { clearProblemsetCache, fetchProblemset, fetchUpcomingContests } from '../codeforcesPublic';
import { countAcceptedByDay } from '../platforms/codeforces';

describe('Codeforces public data', () => {
  beforeEach(() => {
    clearProblemsetCache();
  });

  it('keeps only upcoming contests, soonest first', async () => {
    mockFetch([
      [
        'contest.list',
        200,
        {
          status: 'OK',
          result: [
            { id: 3, name: 'Later', phase: 'BEFORE', startTimeSeconds: 300, durationSeconds: 7200 },
            { id: 1, name: 'Finished', phase: 'FINISHED', startTimeSeconds: 100, durationSeconds: 7200 },
            { id: 2, name: 'Sooner', phase: 'BEFORE', startTimeSeconds: 200, durationSeconds: 5400 }
          ]
        }
      ]
    ]);
    const contests = await fetchUpcomingContests();
    expect(contests.map((c) => c.name)).toEqual(['Sooner', 'Later']);
    expect(contests[0]).toMatchObject({ durationMinutes: 90, url: 'https://codeforces.com/contests/2' });
  });

  it('joins problems with solve counts and caches the result', async () => {
    const fetchMock = mockFetch([
      [
        'problemset.problems',
        200,
        {
          status: 'OK',
          result: {
            problems: [
              { contestId: 1, index: 'A', name: 'Easy one', rating: 800, tags: ['math'] },
              { contestId: 1, index: 'B', name: 'Unrated', tags: [] }
            ],
            problemStatistics: [{ contestId: 1, index: 'A', solvedCount: 1000 }]
          }
        }
      ]
    ]);
    const problems = await fetchProblemset();
    expect(problems).toEqual([
      expect.objectContaining({ id: '1A', solvedCount: 1000, url: 'https://codeforces.com/problemset/problem/1/A' })
    ]);
    await fetchProblemset();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('counts accepted submissions per day', () => {
    const day = new Date(2026, 11, 10, 12).getTime() / 1000;
    const counts = countAcceptedByDay([
      { verdict: 'OK', creationTimeSeconds: day },
      { verdict: 'OK', creationTimeSeconds: day + 60 },
      { verdict: 'WRONG_ANSWER', creationTimeSeconds: day }
    ]);
    expect(counts).toEqual({ '2026-12-10': 2 });
  });
});
