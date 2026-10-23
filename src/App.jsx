import React from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useOutletContext } from 'react-router-dom';
import { Provider, useDispatch } from 'react-redux';

// Redux Store
import store from './store';
import { switchProfileById } from './store/slices/profileSlice';

// Context API Providers & Hooks
import { AuthProvider, useAuth } from './context/AuthContext';
import { UIProvider } from './context/UIContext';

// Layout & Route Guard
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './layouts/ProtectedRoute';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import OverviewPage from './pages/OverviewPage';
import ProblemPage from './pages/ProblemPage';
import AnalyticsPage from './pages/AnalyticsPage';
import GoalsReadinessPage from './pages/GoalsReadinessPage';
import DashboardPage from './pages/DashboardPage';
import TechStackPage from './pages/TechStackPage';
import SettingsPage from './pages/SettingsPage';
import ComingSoonPage from './pages/ComingSoonPage';

// ─── ROUTE WRAPPERS CONNECTING OUTLET CONTEXT ───

function LandingPageRoute() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (
    <LandingPage
      onEnterDashboard={() => {
        if (isAuthenticated) {
          navigate('/overview');
        } else {
          navigate('/login');
        }
      }}
    />
  );
}

function OverviewRoute() {
  const { profile, onNavigate } = useOutletContext();
  return <OverviewPage profile={profile} onNavigate={onNavigate} />;
}

function ProblemRoute() {
  const { profile, onNavigate } = useOutletContext();
  return <ProblemPage profile={profile} onNavigate={onNavigate} />;
}

function AnalyticsRoute() {
  const { profile, onNavigate } = useOutletContext();
  return <AnalyticsPage profile={profile} onNavigate={onNavigate} />;
}

function GoalsRoute() {
  const { profile, onNavigate } = useOutletContext();
  return <GoalsReadinessPage profile={profile} onNavigate={onNavigate} />;
}

function DashboardRoute() {
  const { profile, onNavigate } = useOutletContext();
  const dispatch = useDispatch();

  return (
    <DashboardPage
      profile={profile}
      onSelectProfile={(p) => dispatch(switchProfileById(p.id))}
      onNavigate={onNavigate}
    />
  );
}

function TechStackRoute() {
  const { onNavigate } = useOutletContext();
  return (
    <TechStackPage
      onScrollTop={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      onNavigate={onNavigate}
    />
  );
}

function SettingsRoute() {
  const { profile, onUpdateProfile, onNavigate } = useOutletContext();
  return (
    <SettingsPage
      profile={profile}
      onUpdateProfile={onUpdateProfile}
      onNavigate={onNavigate}
    />
  );
}

function ComingSoonRoute() {
  const { onNavigate } = useOutletContext();
  return (
    <ComingSoonPage
      pageLabel="Page"
      pageNum="00"
      onNavigate={onNavigate}
    />
  );
}

// ─── MASTER APP ARCHITECTURE ───

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <UIProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPageRoute />} />
              <Route path="/login" element={<LoginPage />} />

              {/* Protected App Routes with Layout Shell */}
              <Route
                element={
                  <ProtectedRoute>
                    <MainLayout />
                  </ProtectedRoute>
                }
              >
                <Route path="/overview" element={<OverviewRoute />} />
                <Route path="/progress" element={<ProblemRoute />} />
                <Route path="/analytics" element={<AnalyticsRoute />} />
                <Route path="/goals" element={<GoalsRoute />} />
                <Route path="/dashboard" element={<DashboardRoute />} />
                <Route path="/tech-stack" element={<TechStackRoute />} />
                <Route path="/settings" element={<SettingsRoute />} />
                <Route path="*" element={<ComingSoonRoute />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </UIProvider>
      </AuthProvider>
    </Provider>
  );
}
