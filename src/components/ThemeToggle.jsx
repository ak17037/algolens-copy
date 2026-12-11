import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useUI } from '../context/contexts';

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useUI();
  const isDark = resolvedTheme === 'dark';
  return (
    <button
      type="button"
      className="btn btn-quiet btn-icon"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {isDark ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}
