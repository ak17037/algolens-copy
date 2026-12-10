import React, { Suspense, useCallback, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import Toast from '../components/Toast';
import AppFooter from '../components/AppFooter';
import PageLoader from '../components/PageLoader';
import { useAuth } from '../hooks/useAuth';
import { useUI } from '../hooks/useUI';
import usePersistUserData from '../hooks/usePersistUserData';
import { userDataCleared } from '../store/userDataActions';
import { NAV_ITEMS } from '../config/navigation';
import { selectSummary } from '../store/platformsSlice';

// Layout for every logged-in page: sidebar + top bar + the current page (<Outlet />)
export default function MainLayout() {
  const { user, logout } = useAuth();
  const { mobileNavOpen, setMobileNavOpen } = useUI();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isDataReady = usePersistUserData();

  const { connectedCount } = useSelector(selectSummary);
  const currentPage = NAV_ITEMS.find((item) => pathname.startsWith(item.path));
  const currentTitle = currentPage?.label ?? 'AlgoLens';

  const closeMenu = useCallback(() => setMobileNavOpen(false), [setMobileNavOpen]);
  const openMenu = useCallback(() => setMobileNavOpen(true), [setMobileNavOpen]);

  const handleLogout = useCallback(() => {
    dispatch(userDataCleared());
    logout();
    navigate('/');
  }, [dispatch, logout, navigate]);

  // Log out and open the "Choose a profile" screen
  const handleSwitchProfile = useCallback(() => {
    dispatch(userDataCleared());
    logout();
    navigate('/login');
  }, [dispatch, logout, navigate]);

  // Close the mobile menu with the Escape key
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeMenu]);

  // Update the browser tab title for each page
  useEffect(() => {
    document.title = `${currentTitle} · AlgoLens`;
  }, [currentTitle]);

  return (
    <div className="app-shell">
      <Sidebar
        connectedCount={connectedCount}
        isOpen={mobileNavOpen}
        onClose={closeMenu}
        onLogout={handleLogout}
        onSwitchProfile={handleSwitchProfile}
      />
      {mobileNavOpen && <div className="backdrop" onClick={closeMenu} aria-hidden="true" />}

      <div className="app-content">
        <TopBar page={currentPage} user={user} isMenuOpen={mobileNavOpen} onOpenMenu={openMenu} />
        <main className="main" id="main">
          {isDataReady ? (
            <Suspense fallback={<PageLoader />}>
              <Outlet />
            </Suspense>
          ) : (
            <PageLoader label="Loading your data…" />
          )}
        </main>
        <AppFooter />
      </div>

      <Toast />
    </div>
  );
}
