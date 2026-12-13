import React from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { AppRoutes } from '../App';
import { createAppStore } from '../store';
import { AuthProvider } from '../context/AuthContext';
import { UIProvider } from '../context/UIContext';

// Opens one page of the app for testing, for example openPage('/login')
export function openPage(path) {
  render(
    <Provider store={createAppStore()}>
      <AuthProvider>
        <UIProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </UIProvider>
      </AuthProvider>
    </Provider>
  );
}
