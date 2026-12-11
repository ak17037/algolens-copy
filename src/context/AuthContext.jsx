import React, { useState } from 'react';
import { AuthContext } from './contexts';
import * as auth from '../services/auth';

// Holds the logged-in user and the functions that log in, sign up, log out and change the profile
export function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.getSession);

  // If an auth action worked, keep the new user in state
  const keepUser = (result) => {
    if (result.success && result.user) setUser(result.user);
    return result;
  };

  const value = {
    user,
    isAuthenticated: user !== null,
    login: async (email, password) => keepUser(await auth.loginUser(email, password)),
    loginDemo: async () => keepUser(await auth.loginDemoUser()),
    register: async (details) => keepUser(await auth.registerUser(details)),
    logout: () => {
      auth.logoutUser();
      setUser(null);
    },
    updateName: (name) => setUser(auth.updateUserName(user.userId, name)),
    changePassword: (current, next) => auth.changePassword(user.userId, current, next),
    removeProfile: async (userId, password) => {
      const result = await auth.deleteProfile(userId, password);
      if (result.success && userId === user?.userId) setUser(null);
      return result;
    }
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
