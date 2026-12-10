// Small fetch wrapper shared by every platform service.

export class ApiError extends Error {
  constructor(message, status = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * GET a URL and parse JSON. Never throws for HTTP error codes — it returns
 * { ok, status, body } so each platform can read its own error format.
 * It only throws (ApiError) when the network fails or the request times out.
 */
export async function fetchJson(url, { timeoutMs = 20000 } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });

    let body = null;
    try {
      body = await response.json();
    } catch {
      body = null; // empty or non-JSON body
    }

    return { ok: response.ok, status: response.status, body };
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ApiError('The request took too long. Check your connection and try again.');
    }
    throw new ApiError('Could not reach the server. Check your internet connection and try again.');
  } finally {
    clearTimeout(timer);
  }
}

// Shared helpers for turning raw lists into chart data
export function countBy(items) {
  const counts = {};
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1;
  return counts;
}

export function topEntries(counts, limit) {
  return Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}
