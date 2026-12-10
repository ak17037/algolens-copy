// Public Codeforces data that is not tied to one user: contests and the problem list.
import { callCodeforces } from './platforms/codeforces';

// Upcoming contests, soonest first
export async function fetchUpcomingContests() {
  const contests = await callCodeforces('contest.list', { gym: false });
  return contests
    .filter((c) => c.phase === 'BEFORE')
    .map((c) => ({
      id: c.id,
      name: c.name,
      startTime: c.startTimeSeconds * 1000,
      durationMinutes: Math.round(c.durationSeconds / 60),
      url: `https://codeforces.com/contests/${c.id}`
    }))
    .sort((a, b) => a.startTime - b.startTime);
}

// The full problem set is about 10,000 problems, so it is downloaded once per visit and reused
let problemsetCache = null;

export async function fetchProblemset() {
  if (problemsetCache) return problemsetCache;
  const { problems, problemStatistics } = await callCodeforces('problemset.problems');
  const solvedCount = {};
  for (const stat of problemStatistics) solvedCount[`${stat.contestId}${stat.index}`] = stat.solvedCount;

  problemsetCache = problems
    .filter((p) => p.rating) // unrated problems can't be matched to a level
    .map((p) => {
      const id = `${p.contestId}${p.index}`;
      return {
        id,
        name: p.name,
        rating: p.rating,
        tags: p.tags,
        solvedCount: solvedCount[id] ?? 0,
        url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`
      };
    });
  return problemsetCache;
}

export function clearProblemsetCache() {
  problemsetCache = null;
}
