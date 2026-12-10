import React, { Suspense, useCallback, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import Toast from '../components/Toast';
import { Loader } from '../components/StatusMessage';
import { useAuth, useUI } from '../context/contexts';
import usePersistUserData from '../hooks/usePersistUserData';
import { userDataCleared } from '../store/userDataActions';
import { selectSummary } from '../store/platformsSlice';
import { NAV_ITEMS } from '../config/platforms';

// Layout for every logged-in page: sidebar + top bar + the current page (<Outlet />)
export default function MainLayout() {
  const { user, logout } = useAuth();
  const { menuOpen, setMenuOpen } = useUI();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const isDataReady = usePersistUserData();
  const { connectedCount } = useSelector(selectSummary);
  const page = NAV_ITEMS.find((item) => pathname.startsWith(item.path));

  // useCallback keeps these functions the same between renders, so the memoized Sidebar doesn't re-render
  const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen]);
  const openMenu = useCallback(() => setMenuOpen(true), [setMenuOpen]);
  const leave = useCallback(
    (to) => {
      dispatch(userDataCleared());
      logout();
      navigate(to);
    },
    [dispatch, logout, navigate]
  );
  const handleLogout = useCallback(() => leave('/'), [leave]);
  const handleSwitchProfile = useCallback(() => leave('/login'), [leave]);

  // Browser tab title for each page
  useEffect(() => {
    document.title = `${page?.label ?? 'AlgoLens'} · AlgoLens`;
  }, [page]);

  return (
    <div className="app-shell">
      <Sidebar
        connectedCount={connectedCount}
        isOpen={menuOpen}
        onClose={closeMenu}
        onLogout={handleLogout}
        onSwitchProfile={handleSwitchProfile}
      />
      {menuOpen && <div className="backdrop" onClick={closeMenu} />}
      <div className="app-content">
        <TopBar page={page} user={user} onOpenMenu={openMenu} />
        <main className="main">
          {isDataReady ? (
            <Suspense fallback={<Loader />}>
              <Outlet />
            </Suspense>
          ) : (
            <Loader label="Loading your data…" />
          )}
        </main>
        <footer className="app-footer">Codeforces · LeetCode · AtCoder · CodeChef · GitHub</footer>
      </div>
      <Toast />
    </div>
  );
}
