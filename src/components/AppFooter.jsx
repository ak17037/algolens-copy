import React from 'react';
import { ArrowUp } from 'lucide-react';

export default function AppFooter() {
  return (
    <footer className="app-footer">
      <span className="footer-sources">
        <span className="sync-dot" aria-hidden="true" />
        Codeforces · LeetCode · AtCoder · CodeChef · GitHub
      </span>
      <button type="button" className="btn btn-sm" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
        <ArrowUp size={14} aria-hidden="true" />
        Top
      </button>
    </footer>
  );
}
