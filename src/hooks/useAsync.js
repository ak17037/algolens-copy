import { useCallback, useEffect, useMemo, useState } from 'react';

// Runs an async function and tracks { status: 'loading' | 'success' | 'error', data, error, reload }.
// Used for page data that doesn't need Redux (contests, problem set, compare).
export default function useAsync(asyncFn) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState({ request: null });
  // A new "request" whenever the function changes or reload() is called
  const request = useMemo(() => ({ asyncFn, attempt }), [asyncFn, attempt]);

  useEffect(() => {
    let cancelled = false; // ignore the answer if the page closed or a newer request started
    request
      .asyncFn()
      .then((data) => !cancelled && setResult({ request, status: 'success', data }))
      .catch((err) => !cancelled && setResult({ request, status: 'error', error: err.message }));
    return () => {
      cancelled = true;
    };
  }, [request]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  // Until the answer for the current request arrives, we are loading
  if (result.request !== request) return { status: 'loading', data: null, error: null, reload };
  return { ...result, reload };
}
