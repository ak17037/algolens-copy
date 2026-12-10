import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './store';
import { AuthProvider } from './context/AuthContext';
import { UIProvider } from './context/UIContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './layouts/ProtectedRoute';
import PageLoader from './components/PageLoader';

// Route-based code splitting: each page is downloaded only when first visited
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
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public pages */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />

        {/* Logged-in pages share MainLayout (nested routes render inside its <Outlet />) */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/platforms" element={<PlatformsPage />} />
          <Route path="/platforms/:platformId" element={<PlatformDetailPage />} />
          <Route path="/contests" element={<ContestsPage />} />
          <Route path="/recommend" element={<RecommendPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/practice-log" element={<PracticeLogPage />} />
          <Route path="/goals" element={<GoalsPage />} />
          <Route path="/settings" element={<Navigate to="/settings/profile" replace />} />
          <Route path="/settings/:tab" element={<SettingsPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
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
