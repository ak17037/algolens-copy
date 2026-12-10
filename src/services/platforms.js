// One function per platform. Each turns that site's API answer into the same shape:
// { handle, rating, maxRating, rank, solved, contests, ratingHistory: [{ time, rating, label }], ...extras }
import { ApiError, countBy, fetchJson, topEntries } from './http';
import { dateKey } from '../utils/stats';

// ─── Codeforces (official API) ───
// Every answer looks like { status: 'OK', result } or { status: 'FAILED', comment }
async function callCodeforces(method, params = {}) {
  const { status, body } = await fetchJson(`https://codeforces.com/api/${method}?${new URLSearchParams(params)}`);
  if (body?.status === 'OK') return body.result;
  const comment = body?.comment ?? '';
  if (/not found/i.test(comment)) throw new ApiError(`No Codeforces user named "${params.handle ?? params.handles}".`);
  if (/limit exceeded/i.test(comment)) throw new ApiError('Codeforces is busy. Wait a few seconds and try again.');
  throw new ApiError(comment ? `Codeforces: ${comment}` : `Codeforces returned HTTP ${status}.`);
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
  // One request after another: Codeforces allows only a few per second
  const [info] = await callCodeforces('user.info', { handles: handle });
  const contests = await callCodeforces('user.rating', { handle });
  const submissions = await callCodeforces('user.status', { handle });

  const accepted = submissions.filter((s) => s.verdict === 'OK');
  // A problem can be accepted many times: keep one entry per problem id (e.g. "1850A")
  const solved = [...new Map(accepted.map((s) => [`${s.problem.contestId}${s.problem.index}`, s.problem])).entries()];
  const tags = solved.flatMap(([, p]) => p.tags);

  return {
    handle: info.handle,
    rating: info.rating ?? null,
    maxRating: info.maxRating ?? null,
    rank: info.rank ?? 'unrated',
    solved: solved.length,
    contests: contests.length,
    ratingHistory: contests.map((c) => ({
      time: c.ratingUpdateTimeSeconds * 1000,
      rating: c.newRating,
      label: c.contestName
    })),
    byDifficulty: DIFFICULTY_RANGES.map(([min, max, label]) => ({
      label,
      value: solved.filter(([, p]) => p.rating >= min && p.rating <= max).length
    })),
    topTags: topEntries(countBy(tags), 8),
    tagCounts: countBy(tags), // for the recommender's "weakest topics"
    solvedIds: solved.map(([id]) => id), // so the recommender can skip solved problems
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

// About 10,000 rated problems: downloaded once, then kept in memory
let problemsetCache = null;
export async function fetchProblemset() {
  if (problemsetCache) return problemsetCache;
  const { problems, problemStatistics } = await callCodeforces('problemset.problems');
  const solvedCount = Object.fromEntries(problemStatistics.map((s) => [`${s.contestId}${s.index}`, s.solvedCount]));
  problemsetCache = problems
    .filter((p) => p.rating)
    .map((p) => ({
      id: `${p.contestId}${p.index}`,
      name: p.name,
      rating: p.rating,
      tags: p.tags,
      solvedCount: solvedCount[`${p.contestId}${p.index}`] ?? 0,
      url: `https://codeforces.com/problemset/problem/${p.contestId}/${p.index}`
    }));
  return problemsetCache;
}

// ─── LeetCode (community API: LeetCode itself blocks browser requests) ───
async function callLeetCode(path) {
  const { status, body } = await fetchJson(`https://alfa-leetcode-api.onrender.com${path}`, 30000);
  if (status === 429) throw new ApiError('The LeetCode API is rate limiting requests. Wait a minute and try again.');
  if (status >= 500 || !body)
    throw new ApiError('The LeetCode API is unavailable (it may be starting up). Try again in a minute.');
  return body;
}

export async function fetchLeetCode(handle) {
  const solved = await callLeetCode(`/${encodeURIComponent(handle)}/solved`);
  if (solved.errors || solved.solvedProblem == null) throw new ApiError(`No LeetCode user named "${handle}".`);
  // Contest data is optional: users who never joined a contest still get a profile
  const contest = await callLeetCode(`/${encodeURIComponent(handle)}/contest`).catch(() => null);
  const history = (contest?.contestParticipation ?? [])
    .filter((c) => c.attended)
    .map((c) => ({ time: c.contest.startTime * 1000, rating: Math.round(c.rating), label: c.contest.title }));

  return {
    handle,
    rating: contest?.contestRating ? Math.round(contest.contestRating) : null,
    maxRating: history.length ? Math.max(...history.map((h) => h.rating)) : null,
    rank: contest?.contestTopPercentage ? `Top ${contest.contestTopPercentage}%` : null,
    solved: solved.solvedProblem,
    contests: contest?.contestAttend ?? 0,
    easy: solved.easySolved,
    medium: solved.mediumSolved,
    hard: solved.hardSolved,
    ratingHistory: history
  };
}

// ─── AtCoder (AtCoder Problems community API) ───
async function callAtCoder(path, handle) {
  const { status, body } = await fetchJson(`https://kenkoooo.com/atcoder/atcoder-api/v3${path}`);
  if (status === 404) throw new ApiError(`No AtCoder user named "${handle}".`);
  if (status !== 200 || !body) throw new ApiError(`AtCoder Problems returned HTTP ${status}.`);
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
  const monthlyAccepted = Array.from({ length: 12 }, (_, i) => {
    const month = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const value = submissions.filter((s) => {
      const d = new Date(s.epoch_second * 1000);
      return s.result === 'AC' && d.getFullYear() === month.getFullYear() && d.getMonth() === month.getMonth();
    }).length;
    return { label: month.toLocaleString('en', { month: 'short' }), value };
  });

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
  const { status, body } = await fetchJson(
    `https://codechef-api.vercel.app/handle/${encodeURIComponent(handle)}`,
    30000
  );
  if (body?.success === false) throw new ApiError(`No CodeChef user named "${handle}".`);
  if (status !== 200 || !body) throw new ApiError(`The CodeChef API returned HTTP ${status}. Try again later.`);
  const history = (body.ratingData ?? []).map((c) => ({
    time: new Date(c.end_date.replace(' ', 'T')).getTime(),
    rating: Number(c.rating),
    label: c.name
  }));
  return {
    handle,
    rating: body.currentRating ?? null,
    maxRating: body.highestRating ?? null,
    rank: body.stars ?? null,
    solved: null, // not provided by this API
    contests: history.length,
    globalRank: body.globalRank ?? null,
    ratingHistory: history
  };
}

// ─── GitHub (official API, 60 requests an hour without login) ───
async function callGitHub(path, handle) {
  const { status, body } = await fetchJson(`https://api.github.com${path}`);
  if (status === 404) throw new ApiError(`No GitHub user named "${handle}".`);
  if (status === 403 || status === 429)
    throw new ApiError('GitHub allows 60 requests an hour without login. Try again later.');
  if (status !== 200) throw new ApiError(`GitHub returned HTTP ${status}.`);
  return body;
}

export async function fetchGitHub(handle) {
  const user = await callGitHub(`/users/${encodeURIComponent(handle)}`, handle);
  const repos = await callGitHub(`/users/${encodeURIComponent(handle)}/repos?per_page=100&sort=updated`, handle);
  return {
    handle: user.login,
    rating: null,
    solved: null,
    followers: user.followers,
    publicRepos: user.public_repos,
    repos: repos.map((r) => ({
      name: r.name,
      stars: r.stargazers_count,
      language: r.language ?? 'Other',
      url: r.html_url
    })),
    languages: topEntries(countBy(repos.map((r) => r.language ?? 'Other')), 6)
  };
}

const FETCHERS = {
  codeforces: fetchCodeforces,
  leetcode: fetchLeetCode,
  atcoder: fetchAtCoder,
  codechef: fetchCodeChef,
  github: fetchGitHub
};

// Used by the Redux thunk: picks the right function for the platform
export const fetchPlatformData = (platformId, handle) => FETCHERS[platformId](handle.trim());
