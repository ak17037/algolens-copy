import React from 'react';
import { SIDEBAR_ITEMS } from './Sidebar';

export default function PageDots({ activePageId, onNavigate }) {
  const currentIndex = SIDEBAR_ITEMS.findIndex((p) => p.id === activePageId);
  const currentNumStr = String(currentIndex >= 0 ? currentIndex + 1 : 1).padStart(2, '0');

  return (
    <>
      {/* Right Side Dots */}
      <div
        className="page-dots-container"
        style={{
          position: 'fixed',
          right: '24px',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 90,
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
          padding: '12px 8px',
          borderRadius: '20px',
          background: 'rgba(255, 255, 255, 0.75)',
          backdropFilter: 'blur(8px)',
          border: '1px solid var(--line)',
          boxShadow: '0 4px 16px rgba(0, 0, 0, 0.04)'
        }}
      >
        {SIDEBAR_ITEMS.map((page) => {
          const isActive = activePageId === page.id;
          return (
            <button
              key={page.id}
              onClick={() => onNavigate && onNavigate(page.id)}
              title={`${page.num} — ${page.label}`}
              style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                background: isActive ? 'var(--primary)' : 'var(--line-strong)',
                border: 'none',
                cursor: 'pointer',
                transform: isActive ? 'scale(1.5)' : 'scale(1)',
                transition: 'all 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                padding: 0
              }}
            />
          );
        })}
      </div>

      {/* Bottom Left Page Number Readout */}
      <div
        className="page-num-readout"
        style={{
          position: 'fixed',
          left: '32px',
          bottom: '24px',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.75rem',
          color: 'var(--ink-dim)',
          zIndex: 90,
          background: 'rgba(255, 255, 255, 0.85)',
          padding: '6px 12px',
          borderRadius: 'var(--radius-sm)',
          border: '1px solid var(--line)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}
      >
        <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{currentNumStr}</span>
        <span style={{ color: 'var(--line-strong)' }}>/</span>
        <span>{String(SIDEBAR_ITEMS.length).padStart(2, '0')}</span>
        <span style={{ color: 'var(--ink-faint)', fontSize: '0.68rem', marginLeft: '4px' }}>
          {SIDEBAR_ITEMS[currentIndex]?.label}
        </span>
      </div>

      <style>{`
        @media (max-width: 900px) {
          .page-dots-container, .page-num-readout {
            display: none !important;
          }
        }
      `}</style>
    </>
  );
}
