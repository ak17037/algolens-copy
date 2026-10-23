import React, { createContext, useContext, useState } from 'react';

const UIContext = createContext(null);

export function UIProvider({ children }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' | 'info' }
  const [theme, setTheme] = useState('light');

  const showToast = (message, type = 'success', duration = 3600) => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((current) => (current?.message === message ? null : current));
    }, duration);
  };

  const hideToast = () => setToast(null);

  const toggleSidebar = () => setSidebarCollapsed((prev) => !prev);

  const value = {
    sidebarCollapsed,
    setSidebarCollapsed,
    toggleSidebar,
    toast,
    showToast,
    hideToast,
    theme,
    setTheme
  };

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  const context = useContext(UIContext);
  if (!context) {
    throw new Error('useUI must be used within a UIProvider');
  }
  return context;
}
