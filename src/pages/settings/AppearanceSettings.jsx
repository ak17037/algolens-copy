import React from 'react';
import { useUI } from '../../hooks/useUI';

const OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Match device' }
];

export default function AppearanceSettings() {
  const { theme, setTheme } = useUI();

  return (
    <div className="form-grid">
      <p>Choose how AlgoLens looks. Charts switch colours with the theme.</p>
      <div className="segmented" role="group" aria-label="Theme">
        {OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={theme === option.value}
            onClick={() => setTheme(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
