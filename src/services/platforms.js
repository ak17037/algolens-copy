// All network requests to the coding sites (REST APIs, using fetch + async/await).
// Every fetchX(handle) returns the same shape:
// { handle, rating, maxRating, rank, solved, contests, ratingHistory: [{ time, rating, label }], ...extras }
import { dateKey } from '../utils/stats';

// GET a URL and return { status, body }. Throws a friendly error if the network fails or is too slow.
async function getJson(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const response = await fetch(url, { signal: controller.signal });
    const body = await response.json().catch(() => null);
    return { status: response.status, body };
  } catch (error) {
    throw new Error(
      error.name === 'AbortError'
        ? 'The request took too long. Try again.'
        : 'Could not reach the server. Check your internet connection.'
    );
  } finally {
    clearTimeout(timer);
  }
}

// ['dp', 'greedy', 'dp'] → { dp: 2, greedy: 1 }
function countBy(items) {
  const counts = {};
  for (const item of items) counts[item] = (counts[item] || 0) + 1;
  return counts;
}

// The biggest counts as chart rows: [{ label, value }]
const topEntries = (counts, limit) =>
  Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);

// ─── Codeforces (official API) ───
async function callCodeforces(method, params) {
  const { status, body } = await getJson(`https://codeforces.com/api/${method}?${new URLSearchParams(params)}`);
  if (body?.status === 'OK') return body.result;
  const comment = body?.comment || '';
  if (comment.includes('not found')) throw new Error(`No Codeforces user named "${params.handle || params.handles}".`);
  if (comment.includes('limit exceeded')) throw new Error('Codeforces is busy. Wait a few seconds and try again.');
  throw new Error(comment ? `Codeforces: ${comment}` : `Codeforces returned HTTP ${status}.`);
}

export const DIFFICULTY_RANGES = [
  [0, 1199, '<1200'],
  [1200, 1399, '1200–1399'],
  [1400, 1599, '1400–1599'],
  [1600, 1899, '1600–1899'],
  [1900, 2099, '1900–2099'],
  [2100, 2399, '2100–2399'],
  [2400, Infinity, '2400+']
];

export async function fetchCodeforces(handle) {
  // One request after another, because Codeforces allows only a few per second
  const [info] = await callCodeforces('user.info', { handles: handle });
  const contests = await callCodeforces('user.rating', { handle });
  const submissions = await callCodeforces('user.status', { handle });

  const accepted = submissions.filter((s) => s.verdict === 'OK');
  // A problem can be accepted many times: keep one entry per problem id (like "1850A")
  const solved = {};
  for (const s of accepted) solved[`${s.problem.contestId}${s.problem.index}`] = s.problem;
  const solvedProblems = Object.values(solved);
  const tagCounts = countBy(solvedProblems.flatMap((p) => p.tags));

  return {
    handle: info.handle,
    rating: info.rating ?? null,
    maxRating: info.maxRating ?? null,
    rank: info.rank ?? 'unrated',
    solved: solvedProblems.length,
    contests: contests.length,
    ratingHistory: contests.map((c) => ({
      time: c.ratingUpdateTimeSeconds * 1000,
      rating: c.newRating,
      label: c.contestName
    })),
    byDifficulty: DIFFICULTY_RANGES.map(([min, max, label]) => ({
      label,
      value: solvedProblems.filter((p) => p.rating >= min && p.rating <= max).length
    })),
    topTags: topEntries(tagCounts, 8),
    tagCounts, // used by the recommender to find weak topics
    solvedIds: Object.keys(solved), // so the recommender skips solved problems
    acceptedByDay: countBy(accepted.map((s) => dateKey(new Date(s.creationTimeSeconds * 1000)))) // for the heatmap
  };
}

// Upcoming Codeforces rounds, soonest first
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

// About 10,000 rated problems. Downloaded once, then kept in memory (a simple cache).
let problemsetCache = null;
export async function fetchProblemset() {
  if (problemsetCache) return problemsetCache;
  const { problems, problemStatistics } = await callCodeforces('problemset.problems', {});
  const solvedCount = {};
  for (const s of problemStatistics) solvedCount[`${s.contestId}${s.index}`] = s.solvedCount;
  problemsetCache = problems
    .filter((p) => p.rating)
    .map((p) => ({
      id: `${p.contestId}${p.index}`,
      name: p.name,
      rating: p.rating,
      tags: p.tags,
      solvedCount: solvedCount[`${p.contestId}${p.index}`] || 0,
      url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`
    }));
  return problemsetCache;
}

// ─── LeetCode (community API, because LeetCode blocks requests from browsers) ───
async function callLeetCode(path) {
  const { status, body } = await getJson(`https://alfa-leetcode-api.onrender.com${path}`);
  if (status === 429) throw new Error('The LeetCode API is rate limiting requests. Wait a minute and try again.');
  if (status >= 500 || !body) {
    throw new Error('The LeetCode API is unavailable (it may be starting up). Try again in a minute.');
  }
  return body;
}

export async function fetchLeetCode(handle) {
  const user = encodeURIComponent(handle);
  const solved = await callLeetCode(`/${user}/solved`);
  if (solved.errors || solved.solvedProblem == null) throw new Error(`No LeetCode user named "${handle}".`);
  // Contest data is optional: users who never joined a contest still get a profile
  const contest = await callLeetCode(`/${user}/contest`).catch(() => null);
  const history = (contest?.contestParticipation || [])
    .filter((c) => c.attended)
    .map((c) => ({ time: c.contest.startTime * 1000, rating: Math.round(c.rating), label: c.contest.title }));

  return {
    handle,
    rating: contest?.contestRating ? Math.round(contest.contestRating) : null,
    maxRating: history.length ? Math.max(...history.map((h) => h.rating)) : null,
    rank: contest?.contestTopPercentage ? `Top ${contest.contestTopPercentage}%` : null,
    solved: solved.solvedProblem,
    contests: contest?.contestAttend || 0,
    easy: solved.easySolved,
    medium: solved.mediumSolved,
    hard: solved.hardSolved,
    ratingHistory: history
  };
}

// ─── AtCoder (AtCoder Problems community API) ───
async function callAtCoder(path, handle) {
  const { status, body } = await getJson(`https://kenkoooo.com/atcoder/atcoder-api/v3${path}`);
  if (status === 404) throw new Error(`No AtCoder user named "${handle}".`);
  if (status !== 200 || !body) throw new Error(`AtCoder Problems returned HTTP ${status}.`);
  return body;
}

export async function fetchAtCoder(handle) {
  const user = encodeURIComponent(handle);
  const accepted = await callAtCoder(`/user/ac_rank?user=${user}`, handle);
  const points = await callAtCoder(`/user/rated_point_sum_rank?user=${user}`, handle);
  const yearAgo = Math.floor(Date.now() / 1000) - 365 * 24 * 3600;
  const submissions = await callAtCoder(`/user/submissions?user=${user}&from_second=${yearAgo}`, handle);

  // Accepted submissions in each of the last 12 months
  const now = new Date();
  const monthlyAccepted = [];
  for (let i = 11; i >= 0; i--) {
    const month = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const value = submissions.filter((s) => {
      const day = new Date(s.epoch_second * 1000);
      return s.result === 'AC' && day.getFullYear() === month.getFullYear() && day.getMonth() === month.getMonth();
    }).length;
    monthlyAccepted.push({ label: month.toLocaleString('en', { month: 'short' }), value });
  }

  return {
    handle,
    rating: null,
    solved: accepted.count,
    acceptedRank: accepted.rank,
    ratedPoints: points.count,
    contests: null,
    monthlyAccepted
  };
}

// ─── CodeChef (community API that reads the public profile page) ───
export async function fetchCodeChef(handle) {
  const { status, body } = await getJson(`https://codechef-api.vercel.app/handle/${encodeURIComponent(handle)}`);
  if (body?.success === false) throw new Error(`No CodeChef user named "${handle}".`);
  if (status !== 200 || !body) throw new Error(`The CodeChef API returned HTTP ${status}. Try again later.`);
  const history = (body.ratingData || []).map((c) => ({
    time: new Date(c.end_date.replace(' ', 'T')).getTime(),
    rating: Number(c.rating),
    label: c.name
  }));
  return {
    handle,
    rating: body.currentRating ?? null,
    maxRating: body.highestRating ?? null,
    rank: body.stars ?? null,
    solved: null, // this API does not give a solved count
    contests: history.length,
    globalRank: body.globalRank ?? null,
    ratingHistory: history
  };
}

// ─── GitHub (official API, 60 requests an hour without login) ───
async function callGitHub(path, handle) {
  const { status, body } = await getJson(`https://api.github.com${path}`);
  if (status === 404) throw new Error(`No GitHub user named "${handle}".`);
  if (status === 403 || status === 429) {
    throw new Error('GitHub allows 60 requests an hour without login. Try again later.');
  }
  if (status !== 200) throw new Error(`GitHub returned HTTP ${status}.`);
  return body;
}

export async function fetchGitHub(handle) {
  const user = encodeURIComponent(handle);
  const profile = await callGitHub(`/users/${user}`, handle);
  const repos = await callGitHub(`/users/${user}/repos?per_page=100&sort=updated`, handle);
  return {
    handle: profile.login,
    rating: null,
    solved: null,
    followers: profile.followers,
    publicRepos: profile.public_repos,
    repos: repos.map((r) => ({
      name: r.name,
      stars: r.stargazers_count,
      language: r.language || 'Other',
      url: r.html_url
    })),
    languages: topEntries(countBy(repos.map((r) => r.language || 'Other')), 6)
  };
}

const FETCHERS = {
  codeforces: fetchCodeforces,
  leetcode: fetchLeetCode,
  atcoder: fetchAtCoder,
  codechef: fetchCodeChef,
  github: fetchGitHub
};

// Picks the right function for a platform (used by the Redux thunk)
export const fetchPlatformData = (platformId, handle) => FETCHERS[platformId](handle.trim());
