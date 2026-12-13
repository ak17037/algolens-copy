import { vi } from 'vitest';

// Makes a fake fetch, so the tests never use the real internet.
// answers is a list like: [{ url: '/solved', status: 200, body: { solvedProblem: 10 } }]
export function mockFetch(answers) {
  async function fakeFetch(url) {
    const answer = answers.find((item) => url.includes(item.url));
    if (!answer) {
      throw new TypeError('Failed to fetch'); // same error as when there is no internet
    }
    return {
      ok: answer.status === 200,
      status: answer.status,
      json: async () => answer.body
    };
  }
  vi.stubGlobal('fetch', fakeFetch);
}
