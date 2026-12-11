import React, { useCallback, useEffect, useRef, useState } from 'react';
import { UIContext } from './contexts';

// 'system' follows the device setting (light or dark)
function resolveTheme(theme) {
  if (theme !== 'system') return theme;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// Interface state shared by every page: theme, mobile menu and the toast message
export function UIProvider({ children }) {
  const [theme, setThemeState] = useState(() => localStorage.getItem('algolens_theme') || 'light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null); // useRef keeps the timer id between renders without causing a re-render

  // <html data-theme="dark"> switches the CSS colour variables
  useEffect(() => {
    document.documentElement.dataset.theme = resolveTheme(theme);
  }, [theme]);

  const setTheme = (next) => {
    setThemeState(next);
    localStorage.setItem('algolens_theme', next);
  };

  // Show a short message for 3.5 seconds. useCallback keeps it the same function between renders.
  const showToast = useCallback((message) => {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const value = { theme, resolvedTheme: resolveTheme(theme), setTheme, menuOpen, setMenuOpen, toast, showToast };
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
