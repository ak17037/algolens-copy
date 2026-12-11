import React, { Suspense, useCallback, useEffect } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import Sidebar from '../components/Sidebar';
import TopBar from '../components/TopBar';
import Toast from '../components/Toast';
import { Loader } from '../components/StatusMessage';
import { useAuth, useUI } from '../context/contexts';
import { loadUserData, saveUserData } from '../services/auth';
import { userDataCleared, userDataLoaded } from '../store/userDataActions';
import { NAV_ITEMS } from '../config/platforms';

// Layout for every logged-in page: sidebar + top bar + the current page (<Outlet />)
export default function MainLayout() {
  const { user, logout } = useAuth();
  const { menuOpen, setMenuOpen } = useUI();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { ownerId, accounts } = useSelector((state) => state.platforms);
  const goals = useSelector((state) => state.goals);
  const practiceLog = useSelector((state) => state.practiceLog.entries);
  const page = NAV_ITEMS.find((item) => pathname.startsWith(item.path));
  const isDataReady = ownerId === user.userId;

  // 1. After login, put this profile's saved data into Redux
  useEffect(() => {
    dispatch(userDataLoaded({ userId: user.userId, data: loadUserData(user.userId) }));
  }, [user.userId, dispatch]);

  // 2. Whenever the data changes, save it again in localStorage
  useEffect(() => {
    if (isDataReady) saveUserData(user.userId, { accounts, goals, practiceLog });
  }, [isDataReady, user.userId, accounts, goals, practiceLog]);

  // Browser tab title for each page
  useEffect(() => {
    document.title = `${page ? page.label : 'AlgoLens'} · AlgoLens`;
  }, [page]);

  // Close the mobile menu with the Escape key (the cleanup removes the listener)
  useEffect(() => {
    const handleKey = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [setMenuOpen]);

  // useCallback keeps these functions the same between renders, so the memoized Sidebar does not re-render
  const closeMenu = useCallback(() => setMenuOpen(false), [setMenuOpen]);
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

  return (
    <div className="app-shell">
      <Sidebar isOpen={menuOpen} onClose={closeMenu} onLogout={handleLogout} onSwitchProfile={handleSwitchProfile} />
      {menuOpen && <div className="backdrop" onClick={closeMenu} />}
      <div className="app-content">
        <TopBar page={page} user={user} onOpenMenu={() => setMenuOpen(true)} />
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
