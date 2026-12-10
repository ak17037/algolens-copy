import React, { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './contexts';
import * as auth from '../services/auth';

// Holds the logged-in user. Pages read it with the useAuth() hook.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => auth.getSession());

  // Each action calls the auth service and, on success, stores the new session in state
  const withSession = useCallback((result) => {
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
      const session = auth.updateUserName(user.userId, name);
      if (session) setUser(session);
    },
    [user]
  );

  const changePassword = useCallback((current, next) => auth.changePassword(user.userId, current, next), [user]);

  const value = useMemo(
    () => ({ user, isAuthenticated: Boolean(user), login, loginDemo, register, logout, updateName, changePassword }),
    [user, login, loginDemo, register, logout, updateName, changePassword]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
