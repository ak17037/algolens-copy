import React, { createContext, useContext, useState } from 'react';
import { isLoggedIn, getSession, loginUser, registerUser, logoutUser } from '../data/authUtils';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(() => getSession());
  const [authenticated, setAuthenticated] = useState(() => isLoggedIn());
  const [authLoading, setAuthLoading] = useState(false);

  // Normal login
  const login = async (email, password) => {
    setAuthLoading(true);
    try {
      const result = loginUser(email, password);
      if (result.success) {
        setCurrentUser(result.user);
        setAuthenticated(true);
      }
      return result;
    } finally {
      setAuthLoading(false);
    }
  };

  // Demo 1-click login
  const loginDemo = async () => {
    setAuthLoading(true);
    try {
      const demoEmail = 'alex.chen@algolens.dev';
      let result = loginUser(demoEmail, 'password123');

      if (!result.success) {
        registerUser({
          name: 'Alex Chen',
          email: demoEmail,
          password: 'password123'
        });
        result = loginUser(demoEmail, 'password123');
      }

      if (result.success) {
        setCurrentUser(result.user);
        setAuthenticated(true);
      }
      return result;
    } finally {
      setAuthLoading(false);
    }
  };

  // Register
  const register = async ({ name, email, password }) => {
    setAuthLoading(true);
    try {
      const regResult = registerUser({ name, email, password });
      if (!regResult.success) {
        return regResult;
      }
      // Auto-login upon registration
      const logResult = loginUser(email, password);
      if (logResult.success) {
        setCurrentUser(logResult.user);
        setAuthenticated(true);
      }
      return logResult;
    } finally {
      setAuthLoading(false);
    }
  };

  // Logout
  const logout = () => {
    logoutUser();
    setCurrentUser(null);
    setAuthenticated(false);
  };

  const value = {
    user: currentUser,
    isAuthenticated: authenticated,
    authLoading,
    login,
    loginDemo,
    register,
    logout
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
