import { useEffect, useState } from 'react';

// Custom hook: runs an async function when the page opens and tracks
// status ('loading' | 'success' | 'error'), data, error and a reload() function.
// Pass a function that keeps the same identity between renders (a top-level function or useCallback).
export default function useFetch(loadData) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState(null);

  useEffect(() => {
    let ignore = false; // ignore the answer if the page closed or a newer request started
    loadData()
      .then((data) => {
        if (!ignore) setResult({ loadData, attempt, status: 'success', data, error: '' });
      })
      .catch((error) => {
        if (!ignore) setResult({ loadData, attempt, status: 'error', data: null, error: error.message });
      });
    return () => {
      ignore = true;
    };
  }, [loadData, attempt]);

  const reload = () => setAttempt((count) => count + 1);

  // Until the answer for THIS request arrives, we are still loading
  if (!result || result.loadData !== loadData || result.attempt !== attempt) {
    return { status: 'loading', data: null, error: '', reload };
  }
  return { status: result.status, data: result.data, error: result.error, reload };
}
