import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UIContext } from './contexts';

// Interface state shared by every page: light/dark theme, mobile menu, toast message
export function UIProvider({ children }) {
  const [theme, setThemeState] = useState(() => localStorage.getItem('algolens_theme') ?? 'light');
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const timer = useRef(null);

  // <html data-theme="dark"> switches the CSS colour variables
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((next) => {
    setThemeState(next);
    localStorage.setItem('algolens_theme', next);
  }, []);

  // Show a short message for 3.5 seconds
  const showToast = useCallback((message) => {
    clearTimeout(timer.current);
    setToast(message);
    timer.current = setTimeout(() => setToast(null), 3500);
  }, []);

  const value = useMemo(
    () => ({ theme, setTheme, menuOpen, setMenuOpen, toast, showToast }),
    [theme, setTheme, menuOpen, toast, showToast]
  );
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
