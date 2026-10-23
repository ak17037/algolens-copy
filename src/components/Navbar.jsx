import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Menu,
  X
} from 'lucide-react';
import { PROFILES } from '../data/mockData';

export const PAGES_NAV = [
  { id: 'p1', num: '01', label: 'Overview', title: '01 — Overview' },
  { id: 'p2', num: '02', label: 'Current Progress', title: '02 — Current Progress' },
  { id: 'p3', num: '03', label: 'Analytics Engine', title: '03 — Analytics Engine' },
  { id: 'p4', num: '04', label: 'Goals & Readiness', title: '04 — Goals & Readiness' },
  { id: 'p5', num: '05', label: 'Live Dashboard', title: '05 — Live Dashboard' },
  { id: 'p6', num: '06', label: 'Tech Stack', title: '06 — Tech Stack' }
];

export default function Navbar({
  activePageId = 'p1',
  onNavigate,
  activeProfile = PROFILES[0],
  onSelectProfile
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const profileRef = useRef(null);

  const currentIndex = PAGES_NAV.findIndex((p) => p.id === activePageId);
  const currentPage = PAGES_NAV[currentIndex] || PAGES_NAV[0];

  // Close profile dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (pageId) => {
    if (onNavigate) onNavigate(pageId);
    setMobileMenuOpen(false);
  };

  const handlePrev = () => {
    if (currentIndex > 0 && onNavigate) {
      onNavigate(PAGES_NAV[currentIndex - 1].id);
    }
  };

  const handleNext = () => {
    if (currentIndex < PAGES_NAV.length - 1 && onNavigate) {
      onNavigate(PAGES_NAV[currentIndex + 1].id);
    }
  };

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(255, 255, 255, 0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--line)',
        padding: '10px 0'
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}
      >
        {/* Brand */}
        <div
          onClick={() => handleNavClick('p1')}
          style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
          <div
            style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, #4F46E5 0%, #0D9488 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              fontWeight: 800,
              fontSize: '0.9rem'
            }}
          >
            AL
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink)', lineHeight: 1.1 }}>
              Algo<span style={{ color: 'var(--primary)' }}>Lens</span>
            </div>
            <div className="mono" style={{ fontSize: '0.62rem', color: 'var(--ink-dim)' }}>
              CP Intelligence
            </div>
          </div>
        </div>

        {/* Center Nav Links */}
        <nav className="desktop-nav-bar" style={{ display: 'flex', gap: '4px' }}>
          {PAGES_NAV.map((page) => {
            const isActive = activePageId === page.id;
            return (
              <button
                key={page.id}
                onClick={() => handleNavClick(page.id)}
                style={{
                  background: isActive ? 'var(--primary-light)' : 'transparent',
                  color: isActive ? 'var(--primary)' : 'var(--ink-dim)',
                  border: 'none',
                  borderRadius: 'var(--radius-full)',
                  padding: '6px 12px',
                  fontSize: '0.8rem',
                  fontWeight: isActive ? 700 : 500,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  transition: 'all 0.15s ease'
                }}
              >
                <span className="mono" style={{ fontSize: '0.68rem', opacity: 0.7 }}>{page.num}</span>
                <span>{page.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Prev/Next & Profile Selector */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {/* Quick Page Prev/Next */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '2px',
              background: 'var(--panel)',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-sm)',
              padding: '2px 4px'
            }}
          >
            <button
              onClick={handlePrev}
              disabled={currentIndex === 0}
              title="Previous Page"
              style={{
                background: 'none',
                border: 'none',
                color: currentIndex === 0 ? 'var(--line-strong)' : 'var(--ink)',
                cursor: currentIndex === 0 ? 'not-allowed' : 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <ChevronLeft size={16} />
            </button>

            <span className="mono" style={{ fontSize: '0.72rem', color: 'var(--ink)', fontWeight: 600, padding: '0 4px' }}>
              {currentPage.num} <span style={{ color: 'var(--ink-faint)', fontWeight: 400 }}>/ 06</span>
            </span>

            <button
              onClick={handleNext}
              disabled={currentIndex === PAGES_NAV.length - 1}
              title="Next Page"
              style={{
                background: 'none',
                border: 'none',
                color: currentIndex === PAGES_NAV.length - 1 ? 'var(--line-strong)' : 'var(--ink)',
                cursor: currentIndex === PAGES_NAV.length - 1 ? 'not-allowed' : 'pointer',
                padding: '4px',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Profile Pill Dropdown */}
          {activeProfile && (
            <div style={{ position: 'relative' }} ref={profileRef}>
              <button
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  background: 'var(--panel)',
                  border: '1px solid var(--line)',
                  borderRadius: 'var(--radius-full)',
                  padding: '4px 10px 4px 6px',
                  cursor: 'pointer'
                }}
              >
                <span
                  style={{
                    width: '22px',
                    height: '22px',
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#fff',
                    fontSize: '0.68rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {activeProfile.avatar}
                </span>
                <span style={{ fontSize: '0.76rem', fontWeight: 600, color: 'var(--ink)' }}>
                  {activeProfile.name.split(' ')[0]}
                </span>
                <ChevronDown size={12} color="var(--ink-dim)" />
              </button>

              {profileDropdownOpen && onSelectProfile && (
                <div
                  style={{
                    position: 'absolute',
                    right: 0,
                    top: '125%',
                    width: '200px',
                    background: 'var(--panel)',
                    border: '1px solid var(--line)',
                    borderRadius: 'var(--radius-md)',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.08)',
                    padding: '6px',
                    zIndex: 250
                  }}
                >
                  <div className="mono" style={{ fontSize: '0.64rem', color: 'var(--ink-faint)', padding: '4px 8px', textTransform: 'uppercase' }}>
                    Switch Profile
                  </div>
                  {PROFILES.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => {
                        onSelectProfile(p);
                        setProfileDropdownOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '6px 8px',
                        borderRadius: 'var(--radius-sm)',
                        cursor: 'pointer',
                        background: activeProfile.id === p.id ? 'var(--paper-2)' : 'transparent'
                      }}
                    >
                      <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink)' }}>
                          {p.name}
                        </div>
                        <div className="mono" style={{ fontSize: '0.65rem', color: 'var(--ink-dim)' }}>
                          @{p.handle}
                        </div>
                      </div>
                      {activeProfile.id === p.id && <Check size={14} color="var(--primary)" />}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Mobile Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-nav-toggle"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              padding: '4px',
              display: 'none',
              color: 'var(--ink)'
            }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          style={{
            background: 'var(--panel)',
            borderBottom: '1px solid var(--line)',
            padding: '12px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '6px'
          }}
        >
          {PAGES_NAV.map((page) => (
            <button
              key={page.id}
              onClick={() => handleNavClick(page.id)}
              style={{
                textAlign: 'left',
                background: activePageId === page.id ? 'var(--primary-light)' : 'transparent',
                border: 'none',
                padding: '8px 12px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.84rem',
                color: activePageId === page.id ? 'var(--primary)' : 'var(--ink)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span>{page.num} — {page.label}</span>
              {activePageId === page.id && <Check size={14} color="var(--primary)" />}
            </button>
          ))}
        </div>
      )}

      <style>{`
        @media (max-width: 900px) {
          .desktop-nav-bar { display: none !important; }
          .mobile-nav-toggle { display: block !important; }
        }
      `}</style>
    </header>
  );
}
