// Global authentication state for SwiftParcel: holds customer, token and role, plus login() and logout().
// Auth is persisted in localStorage so a page refresh keeps the user signed in.
import { createContext, useContext, useState } from 'react';

// Single storage key so the whole auth object is read and cleared in one place.
const STORAGE_KEY = 'swiftparcelAuth';

const AuthContext = createContext(null);

// Reads the saved auth object on first render; a corrupt value is treated as "logged out".
function readStoredAuth() {
  try {
    const storedValue = localStorage.getItem(STORAGE_KEY);
    return storedValue ? JSON.parse(storedValue) : null;
  } catch {
    return null;
  }
}

// Wraps the app and exposes the auth values and actions to every component.
export function AuthProvider({ children }) {
  const [auth, setAuth] = useState(readStoredAuth);

  // Called after a successful login/register: saves the session and updates state.
  function login(customer, token) {
    const session = { customer, token, role: customer.role };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    setAuth(session);
  }

  // Clears the saved session and the in-memory state.
  function logout() {
    localStorage.removeItem(STORAGE_KEY);
    setAuth(null);
  }

  // Always expose the same shape, even when nobody is logged in.
  const value = {
    customer: auth?.customer ?? null,
    token: auth?.token ?? null,
    role: auth?.role ?? null,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Custom hook so components never import the context object directly.
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }

  return context;
}
