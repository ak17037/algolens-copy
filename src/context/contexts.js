import { createContext, useContext } from 'react';

// Context objects + the hooks that read them. Providers live in AuthContext.jsx and UIContext.jsx.
export const AuthContext = createContext(null);
export const UIContext = createContext(null);

export const useAuth = () => useContext(AuthContext); // { user, login, logout, ... }
export const useUI = () => useContext(UIContext); // { theme, setTheme, showToast, ... }
