import React, { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './contexts';
import * as auth from '../services/auth';

// Holds the logged-in profile. Login actions are async because password hashing is async.
export function AuthProvider({ children }) {
  const [user, setUser] = useState(auth.getSession);

  // Run an auth action and, if it worked, keep the new session in state
  const run = useCallback(async (promise) => {
    const result = await promise;
    if (result.success && result.user) setUser(result.user);
    return result;
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      login: (email, password) => run(auth.loginUser(email, password)),
      loginDemo: () => run(auth.loginDemoUser()),
      register: (details) => run(auth.registerUser(details)),
      logout: () => {
        auth.logoutUser();
        setUser(null);
      },
      updateName: (name) => setUser(auth.updateUserName(user, name)),
      changePassword: (current, next) => run(auth.changePassword(user, current, next)),
      removeProfile: async (userId, password) => {
        const result = await auth.removeProfile(userId, password);
        if (result.success && userId === user?.userId) setUser(null);
        return result;
      }
    }),
    [user, run]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
