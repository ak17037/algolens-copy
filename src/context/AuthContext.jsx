import React, { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './contexts';
import * as auth from '../services/auth';

// Holds the logged-in profile. Pages read it with the useAuth() hook.
// Login actions are async because password hashing (Web Crypto) is async.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => auth.getSession());

  // On success, keep the new session in state
  const withSession = useCallback(async (promise) => {
    const result = await promise;
    if (result.success) setUser(result.user);
    return result;
  }, []);

  const login = useCallback((email, password) => withSession(auth.loginUser(email, password)), [withSession]);
  const loginDemo = useCallback(() => withSession(auth.loginDemoUser()), [withSession]);
  const register = useCallback((details) => withSession(auth.registerUser(details)), [withSession]);

  const logout = useCallback(() => {
    auth.logoutUser();
    setUser(null);
  }, []);

  const updateName = useCallback(
    (name) => {
      const session = auth.updateUserName(user, name);
      if (session) setUser(session);
    },
    [user]
  );

  const changePassword = useCallback((current, next) => auth.changePassword(user.userId, current, next), [user]);

  // Removing the profile you're logged in as also logs you out
  const removeProfile = useCallback(
    async (userId, password) => {
      const result = await auth.removeProfile(userId, password);
      if (result.success && userId === user?.userId) setUser(null);
      return result;
    },
    [user]
  );

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login,
      loginDemo,
      register,
      logout,
      updateName,
      changePassword,
      removeProfile
    }),
    [user, login, loginDemo, register, logout, updateName, changePassword, removeProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
