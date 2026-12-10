// Small fetch wrapper shared by every platform service.
export class ApiError extends Error {}

// GET a URL and parse JSON. Returns { status, body } so each platform can read its own error format.
// Throws ApiError only when the network fails or the request takes longer than timeoutMs.
export async function fetchJson(url, timeoutMs = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(url, { signal: controller.signal });
    const body = await response.json().catch(() => null);
    return { status: response.status, body };
  } catch (err) {
    throw new ApiError(
      err.name === 'AbortError'
        ? 'The request took too long. Try again.'
        : 'Could not reach the server. Check your internet connection.'
    );
  } finally {
    clearTimeout(timer);
  }
}

// { dp: 3, greedy: 5 } from ['dp', 'greedy', ...]
export function countBy(items) {
  const counts = {};
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1;
  return counts;
}

// The biggest `limit` counts as chart data: [{ label, value }]
export const topEntries = (counts, limit) =>
  Object.entries(counts)
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
