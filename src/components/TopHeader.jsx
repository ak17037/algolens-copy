import React from 'react';
import { Menu, Settings } from 'lucide-react';
import { SIDEBAR_ITEMS } from './Sidebar';

export default function TopHeader({
  activePageId,
  onToggleSidebar,
  sidebarCollapsed: _sidebarCollapsed,
  profile,
  onNavigate
}) {
  const currentIndex = SIDEBAR_ITEMS.findIndex(
    (p) => p.id === activePageId || p.path === activePageId
  );
  const currentPage = SIDEBAR_ITEMS[currentIndex >= 0 ? currentIndex : 0];

  return (
    <div
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 90,
        background: 'rgba(255, 255, 255, 0.88)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--line)',
        padding: '12px 36px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '16px'
      }}
    >
      {/* Left: Breadcrumbs & Toggle */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <button
          onClick={onToggleSidebar}
          title="Toggle Navigation Sidebar"
          style={{
            background: 'var(--paper-2)',
            border: '1px solid var(--line)',
            borderRadius: 'var(--radius-sm)',
            padding: '6px 8px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            color: 'var(--ink)',
            transition: 'all 0.15s ease'
          }}
        >
          <Menu size={16} />
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="mono" style={{ fontSize: '0.74rem', color: 'var(--primary)', fontWeight: 600 }}>
            {currentPage.num}
          </span>
          <span style={{ fontSize: '0.94rem', fontWeight: 700, color: 'var(--ink)' }}>
            {currentPage.label}
          </span>
        </div>
      </div>

      {/* Right: Quick Actions & Profile Badge */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Settings Quick Link Button */}
        {onNavigate && (
          <button
            onClick={() => onNavigate('/settings')}
            title="Account & Platform Settings"
            style={{
              background: (activePageId === 'p7' || activePageId === '/settings') ? 'var(--primary-light)' : 'var(--paper-2)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-sm)',
              padding: '6px 10px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: (activePageId === 'p7' || activePageId === '/settings') ? 'var(--primary)' : 'var(--ink-dim)',
              fontSize: '0.78rem',
              fontWeight: 600,
              transition: 'all 0.15s ease'
            }}
          >
            <Settings size={15} color={(activePageId === 'p7' || activePageId === '/settings') ? 'var(--primary)' : 'var(--ink-dim)'} />
            <span style={{ display: 'inline' }}>Settings</span>
          </button>
        )}

        {/* User Pill Button (Clicking jumps to settings) */}
        {profile && (
          <div
            onClick={() => onNavigate && onNavigate('/settings')}
            title="Go to User Profile &amp; Settings"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              padding: '4px 10px 4px 6px',
              borderRadius: 'var(--radius-full)',
              cursor: 'pointer',
              transition: 'all 0.15s ease',
              boxShadow: '0 1px 3px rgba(0,0,0,0.03)'
            }}
          >
            <div
              style={{
                width: '26px',
                height: '26px',
                borderRadius: '50%',
                background: profile.avatarColor || 'var(--primary)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 700,
                fontSize: '0.72rem'
              }}
            >
              {profile.avatar || 'AK'}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', textAlign: 'left' }}>
              <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink)', lineHeight: 1.1 }}>
                {profile.name || 'User'}
              </span>
              <span className="mono" style={{ fontSize: '0.62rem', color: 'var(--ink-faint)' }}>
                @{profile.handle || 'user'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
