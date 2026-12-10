import { ApiError, fetchJson, countBy, topEntries } from '../http';

const BASE_URL = 'https://api.github.com';

async function callGitHub(path, handle) {
  const { status, body } = await fetchJson(`${BASE_URL}${path}`);
  if (status === 404) throw new ApiError(`No GitHub user named "${handle}".`, status);
  if (status === 403 || status === 429) {
    throw new ApiError('GitHub allows 60 requests per hour without login. Wait a while and try again.', status);
  }
  if (status !== 200) throw new ApiError(`GitHub returned HTTP ${status}.`, status);
  return body;
}

export async function fetchGitHub(handle) {
  const user = await callGitHub(`/users/${encodeURIComponent(handle)}`, handle);
  const repos = await callGitHub(`/users/${encodeURIComponent(handle)}/repos?per_page=100&sort=updated`, handle);

  return {
    handle: user.login,
    name: user.name ?? user.login,
    rating: null,
    solved: null,
    followers: user.followers,
    publicRepos: user.public_repos,
    repos: repos.map((r) => ({
      name: r.name,
      description: r.description ?? '',
      stars: r.stargazers_count,
      language: r.language ?? 'Other',
      url: r.html_url,
      updatedAt: r.pushed_at
    })),
    languages: topEntries(countBy(repos.map((r) => r.language ?? 'Other')), 6)
  };
}
