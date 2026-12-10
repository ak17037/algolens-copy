import { ApiError, fetchJson } from '../http';

// AtCoder's own site blocks browser requests; AtCoder Problems (kenkoooo.com) offers a public API.
const BASE_URL = 'https://kenkoooo.com/atcoder/atcoder-api/v3';

async function callAtCoder(path, handle) {
  const { status, body } = await fetchJson(`${BASE_URL}${path}`);
  if (status === 404) throw new ApiError(`No AtCoder user named "${handle}".`, status);
  if (status !== 200 || body === null) throw new ApiError(`AtCoder Problems returned HTTP ${status}.`, status);
  return body;
}

// Accepted submissions per month for the last 12 months
function acceptedPerMonth(submissions, now = new Date()) {
  const months = [];
  for (let i = 11; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleString('en', { month: 'short' }),
      value: 0
    });
  }
  for (const s of submissions) {
    if (s.result !== 'AC') continue;
    const d = new Date(s.epoch_second * 1000);
    const month = months.find((m) => m.key === `${d.getFullYear()}-${d.getMonth()}`);
    if (month) month.value += 1;
  }
  return months.map(({ label, value }) => ({ label, value }));
}

export async function fetchAtCoder(handle) {
  const user = encodeURIComponent(handle);
  const accepted = await callAtCoder(`/user/ac_rank?user=${user}`, handle);
  const points = await callAtCoder(`/user/rated_point_sum_rank?user=${user}`, handle);

  const oneYearAgo = Math.floor(Date.now() / 1000) - 365 * 24 * 60 * 60;
  const submissions = await callAtCoder(`/user/submissions?user=${user}&from_second=${oneYearAgo}`, handle);

  return {
    handle,
    rating: null, // not available from this API
    solved: accepted.count,
    acceptedRank: accepted.rank,
    ratedPoints: points.count,
    contests: null,
    monthlyAccepted: acceptedPerMonth(submissions)
  };
}
