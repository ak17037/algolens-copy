import { ApiError, fetchJson } from '../http';

// CodeChef has no public API; this community API reads the public profile page.
const BASE_URL = 'https://codechef-api.vercel.app/handle';

export async function fetchCodeChef(handle) {
  const { status, body } = await fetchJson(`${BASE_URL}/${encodeURIComponent(handle)}`, { timeoutMs: 30000 });

  if (body?.success === false) throw new ApiError(`No CodeChef user named "${handle}".`, 404);
  if (status !== 200 || !body) throw new ApiError(`The CodeChef API returned HTTP ${status}. Try again later.`, status);

  const history = (body.ratingData ?? []).map((c) => ({
    time: new Date(c.end_date.replace(' ', 'T')).getTime(),
    rating: Number(c.rating),
    label: c.name
  }));

  return {
    handle,
    name: body.name,
    rating: body.currentRating ?? null,
    maxRating: body.highestRating ?? null,
    rank: body.stars ?? null,
    solved: null, // not provided by this API
    contests: history.length,
    globalRank: body.globalRank ?? null,
    country: body.countryName ?? null,
    ratingHistory: history
  };
}
