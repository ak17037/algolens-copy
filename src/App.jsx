import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './layouts/ProtectedRoute';
import { Loader, StatusMessage } from './components/StatusMessage';

// Lazy loading (code splitting): each page's code is downloaded only when the page is first opened
const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const PlatformsPage = lazy(() => import('./pages/PlatformsPage'));
const PlatformDetailPage = lazy(() => import('./pages/PlatformDetailPage'));
const ContestsPage = lazy(() => import('./pages/ContestsPage'));
const RecommendPage = lazy(() => import('./pages/RecommendPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const PracticeLogPage = lazy(() => import('./pages/PracticeLogPage'));
const GoalsPage = lazy(() => import('./pages/GoalsPage'));
const SettingsPage = lazy(() => import('./pages/SettingsPage'));

function NotFound() {
  return (
    <div className="auth-page">
      <StatusMessage title="Page not found" message="This address doesn't match any page in AlgoLens.">
        <Link to="/" className="btn btn-sm">
          Home page
        </Link>
      </StatusMessage>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        {/* Nested routes: every logged-in page is drawn inside MainLayout's <Outlet /> */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/platforms" element={<PlatformsPage />} />
          {/* Dynamic route: :platformId is read with useParams() */}
          <Route path="/platforms/:platformId" element={<PlatformDetailPage />} />
          <Route path="/contests" element={<ContestsPage />} />
          <Route path="/recommend" element={<RecommendPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/practice-log" element={<PracticeLogPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <AuthProvider>
        <UIProvider>
          <BrowserRouter>
            <AppRoutes />
          </BrowserRouter>
        </UIProvider>
      </AuthProvider>
    </Provider>
  );
}
