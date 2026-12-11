import React, { memo } from 'react';
import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { LogOut, Users, X } from 'lucide-react';
import Brand from './Brand';
import { NAV_ITEMS } from '../config/platforms';
import { countRecentEntries } from '../utils/stats';

// Main navigation. On phones it slides in as a drawer (isOpen); from 900px wide it is always visible.
function Sidebar({ isOpen, onClose, onLogout, onSwitchProfile }) {
  const accounts = useSelector((state) => state.platforms.accounts);
  const weeklyTarget = useSelector((state) => state.goals.weeklyTarget);
  const entries = useSelector((state) => state.practiceLog.entries);
  const connectedCount = Object.values(accounts).filter((account) => account.data).length;
  const doneThisWeek = countRecentEntries(entries, 7);
  const weekPercent = Math.min(Math.round((doneThisWeek / weeklyTarget) * 100), 100);

  return (
    <aside className={isOpen ? 'sidebar is-open' : 'sidebar'} aria-label="Main navigation">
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
            <span className="nav-num">{num}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="week-goal">
          <span className="eyebrow">Weekly goal</span>
          <strong>
            {doneThisWeek} of {weeklyTarget} problems
          </strong>
          <div className="progress" role="progressbar" aria-valuenow={weekPercent} aria-label="Weekly goal">
            <div style={{ width: `${weekPercent}%` }} />
          </div>
        </div>
        <span className="sync-status">
          <span className="dot" aria-hidden="true" />
          {connectedCount} of 5 platforms connected
        </span>
        <button type="button" className="logout-btn" onClick={onSwitchProfile}>
          <Users size={16} aria-hidden="true" /> Switch profile
        </button>
        <button type="button" className="logout-btn" onClick={onLogout}>
          <LogOut size={16} aria-hidden="true" /> Log out
        </button>
      </div>
    </aside>
  );
}

// memo: skip re-rendering the sidebar when its props have not changed
export default memo(Sidebar);
