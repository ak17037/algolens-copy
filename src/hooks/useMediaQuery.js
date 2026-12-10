import { useCallback, useSyncExternalStore } from 'react';

/**
 * Returns true while a CSS media query matches, and re-renders when that changes.
 * Example: const isPhone = useMediaQuery('(max-width: 899px)');
 */
export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      if (!window.matchMedia) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query]
  );

  const getSnapshot = () => (window.matchMedia ? window.matchMedia(query).matches : false);

  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
