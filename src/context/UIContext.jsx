import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UIContext } from './contexts';
import useMediaQuery from '../hooks/useMediaQuery';

const THEME_KEY = 'algolens_theme';

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) ?? 'light';
  } catch {
    return 'light';
  }
}

// Interface state shared across the app: theme, mobile menu, toast messages
export function UIProvider({ children }) {
  const [theme, setThemeState] = useState(readSavedTheme); // 'light' | 'dark' | 'system'
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState(null); // { message, type }
  const toastTimer = useRef(null);

  const prefersDark = useMediaQuery('(prefers-color-scheme: dark)');
  const resolvedTheme = theme === 'system' ? (prefersDark ? 'dark' : 'light') : theme;

  // Apply the theme to <html data-theme="..."> so the CSS variables switch
  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
  }, [resolvedTheme]);

  const setTheme = useCallback((next) => {
    setThemeState(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // ignore: theme just won't be remembered
    }
  }, []);

  const showToast = useCallback((message, type = 'success') => {
    clearTimeout(toastTimer.current);
    setToast({ message, type });
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const value = useMemo(
    () => ({ theme, resolvedTheme, setTheme, mobileNavOpen, setMobileNavOpen, toast, showToast }),
    [theme, resolvedTheme, setTheme, mobileNavOpen, toast, showToast]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
