import React, { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut, Users, X } from 'lucide-react';
import Brand from './Brand';
import { NAV_ITEMS } from '../config/navigation';

// Main navigation. On phones it is a drawer (isOpen); from 900px it is always visible.
function Sidebar({ connectedCount, isOpen, onClose, onLogout, onSwitchProfile }) {
  return (
    <aside className={`sidebar${isOpen ? ' is-open' : ''}`} aria-label="Main navigation">
      <div className="sidebar-header">
        <Brand to="/dashboard" />
        <button type="button" className="btn btn-icon sidebar-close" onClick={onClose} aria-label="Close menu">
          <X size={18} />
        </button>
      </div>

      <nav className="nav">
        {NAV_ITEMS.map(({ path, num, label, icon: Icon }) => (
          <NavLink key={path} to={path} onClick={onClose}>
            <Icon size={16} aria-hidden="true" />
            {label}
            <span className="nav-num" aria-hidden="true">
              {num}
            </span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="sync-status">
          <span className="sync-dot" aria-hidden="true" />
          {connectedCount} of 5 platforms connected
        </span>
        <button type="button" className="logout-btn" onClick={onSwitchProfile}>
          <Users size={16} aria-hidden="true" />
          Switch profile
        </button>
        <button type="button" className="logout-btn" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" />
          Log out
        </button>
      </div>
    </aside>
  );
}

export default memo(Sidebar);
