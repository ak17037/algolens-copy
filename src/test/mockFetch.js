import { vi } from 'vitest';

// Replace window.fetch with a fake that answers each URL from a list of [pattern, status, body]
export function mockFetch(routes) {
  const fetchMock = vi.fn(async (url) => {
    const route = routes.find(([pattern]) => url.includes(pattern));
    if (!route) throw new TypeError('Failed to fetch');
    const [, status, body] = route;
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
