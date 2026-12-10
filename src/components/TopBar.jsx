import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import ThemeToggle from './ThemeToggle';
import { getInitials } from '../utils/format';

// Sticky header: menu button (phones), current page, theme toggle and the user pill
function TopBar({ page, user, onOpenMenu }) {
  return (
    <header className="topbar">
      <button type="button" className="btn btn-icon topbar-menu" onClick={onOpenMenu} aria-label="Open menu">
        <Menu size={18} />
      </button>
      <div className="topbar-page">
        <span className="topbar-num">{page?.num}</span>
        <strong>{page?.label ?? 'AlgoLens'}</strong>
      </div>
      <ThemeToggle />
      <Link to="/settings" className="user-pill" title="Your profile">
        <span className="avatar" aria-hidden="true">
          {getInitials(user.name)}
        </span>
        <span className="user-pill-text">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
        </span>
      </Link>
    </header>
  );
}

export default memo(TopBar);
