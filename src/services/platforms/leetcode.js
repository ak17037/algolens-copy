import { ApiError, fetchJson } from '../http';

// LeetCode's own API blocks browser requests, so we use a public community mirror.
const BASE_URL = 'https://alfa-leetcode-api.onrender.com';

async function callLeetCode(path) {
  const { status, body } = await fetchJson(`${BASE_URL}${path}`, { timeoutMs: 30000 });
  if (status === 429) {
    throw new ApiError('The LeetCode API is rate limiting requests. Wait a minute and try again.', status);
  }
  if (status >= 500 || body === null) {
    throw new ApiError(
      'The LeetCode API is unavailable right now (it may be starting up). Try again in a minute.',
      status
    );
  }
  return body;
}

export async function fetchLeetCode(handle) {
  const solved = await callLeetCode(`/${encodeURIComponent(handle)}/solved`);

  // An unknown user comes back as HTTP 200 with an "errors" list
  if (solved.errors || solved.solvedProblem == null) {
    throw new ApiError(`No LeetCode user named "${handle}".`, 404);
  }

  // Contest data is optional: users who never joined a contest still get a profile
  let contest = null;
  try {
    contest = await callLeetCode(`/${encodeURIComponent(handle)}/contest`);
  } catch {
    contest = null;
  }

  const history = (contest?.contestParticipation ?? [])
    .filter((c) => c.attended)
    .map((c) => ({
      time: c.contest.startTime * 1000,
      rating: Math.round(c.rating),
      label: c.contest.title
    }));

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
