import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createAppStore } from '../store';
import { AuthProvider } from '../context/AuthContext';
import { UIProvider } from '../context/UIContext';
import { registerUser } from '../services/auth';

// Render with the same providers as the real app (Redux, Auth, UI, Router)
export function renderWithProviders(ui, { route = '/', preloadedState } = {}) {
  const store = createAppStore(preloadedState);
  render(
    <Provider store={store}>
      <AuthProvider>
        <UIProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </UIProvider>
      </AuthProvider>
    </Provider>
  );
  return store;
}

// Create a profile and log it in
export const seedUser = async () =>
  (await registerUser({ name: 'Test User', email: 'test@algolens.dev', password: 'secret123' })).user;
