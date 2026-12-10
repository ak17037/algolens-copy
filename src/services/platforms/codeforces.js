import { ApiError, fetchJson, countBy, topEntries } from '../http';

const BASE_URL = 'https://codeforces.com/api';

// Every Codeforces API response looks like { status: 'OK', result } or { status: 'FAILED', comment }
export async function callCodeforces(method, params = {}) {
  const query = new URLSearchParams(params).toString();
  const { status, body } = await fetchJson(`${BASE_URL}/${method}?${query}`);

  if (body?.status === 'OK') return body.result;

  if (/not found/i.test(body?.comment ?? '')) {
    throw new ApiError(`No Codeforces user named "${params.handle ?? params.handles}".`, 404);
  }
  if (/limit exceeded/i.test(body?.comment ?? '')) {
    throw new ApiError('Codeforces is rate limiting requests. Wait a few seconds and try again.', status);
  }
  throw new ApiError(body?.comment ? `Codeforces: ${body.comment}` : `Codeforces returned HTTP ${status}.`, status);
}

// Keep one entry per problem the user has solved (a problem can be accepted many times)
function getSolvedProblems(submissions) {
  const solved = new Map();
  for (const submission of submissions) {
    if (submission.verdict !== 'OK') continue;
    const { contestId, index } = submission.problem;
    solved.set(`${contestId}-${index}`, submission.problem);
  }
  return [...solved.values()];
}

// A problem's id, e.g. "1850A" (contest 1850, problem A)
export const problemId = (problem) => `${problem.contestId}${problem.index}`;

// Local calendar date (YYYY-MM-DD) of a Unix time in seconds
export function toDateKey(seconds) {
  const d = new Date(seconds * 1000);
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Number of accepted submissions on each day: { '2026-12-01': 3, ... }
export function countAcceptedByDay(submissions) {
  const days = {};
  for (const submission of submissions) {
    if (submission.verdict !== 'OK') continue;
    const day = toDateKey(submission.creationTimeSeconds);
    days[day] = (days[day] ?? 0) + 1;
  }
  return days;
}

// Difficulty ranges that match the Codeforces rank colours (Newbie … Grandmaster)
export const DIFFICULTY_RANGES = [
  { label: '<1200', min: 0, max: 1199 },
  { label: '1200–1399', min: 1200, max: 1399 },
  { label: '1400–1599', min: 1400, max: 1599 },
  { label: '1600–1899', min: 1600, max: 1899 },
  { label: '1900–2099', min: 1900, max: 2099 },
  { label: '2100–2399', min: 2100, max: 2399 },
  { label: '2400+', min: 2400, max: Infinity }
];

export function groupByDifficulty(problems) {
  return DIFFICULTY_RANGES.map((range) => ({
    label: range.label,
    value: problems.filter((p) => p.rating >= range.min && p.rating <= range.max).length
  }));
}

export async function fetchCodeforces(handle) {
  // Calls run one after another: Codeforces allows only a few requests per second
  const [info] = await callCodeforces('user.info', { handles: handle });
  const contests = await callCodeforces('user.rating', { handle });
  const submissions = await callCodeforces('user.status', { handle });

  const solvedProblems = getSolvedProblems(submissions);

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
    byDifficulty: groupByDifficulty(solvedProblems),
    topTags: topEntries(countBy(solvedProblems.flatMap((p) => p.tags)), 8),
    // used by the problem recommender (skip solved problems) and the activity heatmap
    solvedIds: solvedProblems.map(problemId),
    tagCounts: countBy(solvedProblems.flatMap((p) => p.tags)),
    acceptedByDay: countAcceptedByDay(submissions)
  };
}
