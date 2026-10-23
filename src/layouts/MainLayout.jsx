import React, { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { CheckCircle2, AlertCircle } from 'lucide-react';

import Sidebar, { SIDEBAR_ITEMS } from '../components/Sidebar';
import TopHeader from '../components/TopHeader';
import Footer from '../components/Footer';
import PageDots from '../components/PageDots';

import { useAuth } from '../context/AuthContext';
import { useUI } from '../context/UIContext';
import { selectActiveProfile, updateProfile } from '../store/slices/profileSlice';
import { selectConnectedCount } from '../store/slices/platformsSlice';

export default function MainLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { logout } = useAuth();
  const { sidebarCollapsed, toggleSidebar, toast } = useUI();

  const activeProfile = useSelector(selectActiveProfile);
  const connectedCount = useSelector(selectConnectedCount);

  const [pageTransitioning, setPageTransitioning] = useState(false);

  // Determine current active page index & route
  const currentPath = location.pathname;
  const currentIndex = SIDEBAR_ITEMS.findIndex(
    (item) => item.path === currentPath || currentPath.startsWith(item.path)
  );
  const activeItem = SIDEBAR_ITEMS[currentIndex >= 0 ? currentIndex : 0];
  const progressPercent = (((currentIndex >= 0 ? currentIndex : 0) + 1) / SIDEBAR_ITEMS.length) * 100;

  const handleNavigate = (targetPathOrId) => {
    // If passed a path or an ID like 'p1'
    let dest = targetPathOrId;
    if (targetPathOrId.startsWith('p')) {
      const found = SIDEBAR_ITEMS.find((item) => item.id === targetPathOrId);
      if (found) dest = found.path;
    }

    if (dest === currentPath) return;

    setPageTransitioning(true);
    navigate(dest);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      setPageTransitioning(false);
    }, 180);
  };

  const handleScrollTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Keyboard navigation: 1-7 jumps to route, ArrowLeft/ArrowRight to flip routes
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      const keyNum = parseInt(e.key, 10);
      if (keyNum >= 1 && keyNum <= SIDEBAR_ITEMS.length) {
        handleNavigate(SIDEBAR_ITEMS[keyNum - 1].path);
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        if (currentIndex < SIDEBAR_ITEMS.length - 1) {
          handleNavigate(SIDEBAR_ITEMS[currentIndex + 1].path);
        }
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        if (currentIndex > 0) {
          handleNavigate(SIDEBAR_ITEMS[currentIndex - 1].path);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, currentPath]);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'var(--paper)' }}>
      {/* Global Toast Notification from UIContext */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: '28px',
            right: '28px',
            zIndex: 350,
            background: toast.type === 'error' ? 'var(--danger)' : '#0F172A',
            color: '#FFFFFF',
            padding: '12px 20px',
            borderRadius: 'var(--radius-md)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.25)',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '0.88rem',
            fontWeight: 600
          }}
        >
          {toast.type === 'error' ? (
            <AlertCircle size={18} color="#FECDD3" />
          ) : (
            <CheckCircle2 size={18} color="#34D399" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Reading Progress Bar */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          height: '3px',
          background: 'var(--line)',
          zIndex: 200
        }}
      >
        <div
          style={{
            height: '100%',
            background: 'var(--primary)',
            width: `${progressPercent}%`,
            transition: 'width 0.3s ease'
          }}
        />
      </div>

      {/* Left Navigation Sidebar */}
      <Sidebar
        activePageId={activeItem.path}
        onNavigate={handleNavigate}
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebar}
        onLogout={handleLogout}
        connectedPlatformsCount={connectedCount}
      />

      {/* Main Content Stage */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
        <TopHeader
          activePageId={activeItem.path}
          onNavigate={handleNavigate}
          onToggleSidebar={toggleSidebar}
          profile={activeProfile}
        />

        <main
          style={{
            flex: 1,
            opacity: pageTransitioning ? 0.35 : 1,
            transform: pageTransitioning ? 'translateY(4px)' : 'translateY(0)',
            transition: 'opacity 0.18s ease, transform 0.18s ease'
          }}
        >
          <div className="active-page-stage">
            <Outlet
              context={{
                profile: activeProfile,
                onUpdateProfile: (updated) => dispatch(updateProfile(updated)),
                onNavigate: handleNavigate
              }}
            />
          </div>
        </main>

        <Footer onScrollTop={handleScrollTop} />
      </div>

      {/* Right Floating Page Dots */}
      <PageDots
        activePageId={activeItem.id}
        onNavigate={(pageId) => handleNavigate(pageId)}
      />
    </div>
  );
}
