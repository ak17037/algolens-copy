import { useCallback, useEffect, useState } from 'react';

/**
 * Runs an async function when the component mounts (and when `deps` change)
 * and tracks its state: { status: 'loading' | 'success' | 'error', data, error, reload }.
 * Used for page-level data that doesn't need to live in Redux (contests, problem set).
 */
export default function useAsync(asyncFn, deps = []) {
  const [state, setState] = useState({ status: 'loading', data: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false; // ignore the answer if the component unmounted meanwhile
    setState((prev) => ({ ...prev, status: 'loading', error: null }));
    asyncFn()
      .then((data) => !cancelled && setState({ status: 'success', data, error: null }))
      .catch((err) => !cancelled && setState({ status: 'error', data: null, error: err.message }));
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
