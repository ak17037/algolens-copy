import { createContext } from 'react';

// Context objects live in their own module so provider files export only components
// (keeps React Fast Refresh working) and hooks can import them without cycles.
export const AuthContext = createContext(null);
export const UIContext = createContext(null);
