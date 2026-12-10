import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createAppStore } from '../store';
import { AuthProvider } from '../context/AuthContext';
import { UIProvider } from '../context/UIContext';
import { registerUser } from '../services/auth';

// Render with the same providers the real app uses (Redux, Auth, UI, Router)
export function renderWithProviders(ui, { route = '/', preloadedState } = {}) {
  const store = createAppStore(preloadedState);
  const result = render(
    <Provider store={store}>
      <AuthProvider>
        <UIProvider>
          <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
        </UIProvider>
      </AuthProvider>
    </Provider>
  );
  return { store, ...result };
}

// Create a profile and log it in (writes the session to localStorage)
export async function seedUser(password = 'secret123') {
  return (await registerUser({ name: 'Test User', email: 'test@algolens.dev', password })).user;
}

// Build a platforms state with one connected account
export function platformsState(accounts = {}) {
  return { platforms: { ownerId: null, accounts, syncingAll: false } };
}
