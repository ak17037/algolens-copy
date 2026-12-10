import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

// Sticky header: menu button (phones), current page, theme toggle and user pill
function TopBar({ page, user, isMenuOpen, onOpenMenu }) {
  return (
    <header className="topbar">
      <button
        type="button"
        className="btn btn-icon topbar-menu"
        onClick={onOpenMenu}
        aria-label="Open menu"
        aria-expanded={isMenuOpen}
      >
        <Menu size={18} />
      </button>

      <div className="topbar-page">
        {page && <span className="topbar-num">{page.num}</span>}
        <span className="topbar-label">{page?.label ?? 'AlgoLens'}</span>
      </div>

      <div className="topbar-actions">
        <ThemeToggle />
        {user && (
          <Link to="/settings/profile" className="user-pill" title="Your profile">
            <span className="avatar" aria-hidden="true">
              {getInitials(user.name)}
            </span>
            <span className="user-pill-text">
              <strong>{user.name}</strong>
              <span>{user.email}</span>
            </span>
          </Link>
        )}
      </div>
    </header>
  );
}

export default memo(TopBar);
