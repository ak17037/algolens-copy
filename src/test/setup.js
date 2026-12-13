// This file runs before every test file
import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup, configure } from '@testing-library/react';

// Some pages are slow to open, so give the tests more time
configure({ asyncUtilTimeout: 15000 });
vi.setConfig({ testTimeout: 30000 });

// The test browser does not have these two things, so we add empty ones
window.scrollTo = () => {};
window.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Clean everything after each test
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
});
