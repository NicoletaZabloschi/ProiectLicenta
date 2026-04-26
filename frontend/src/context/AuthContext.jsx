// Authentication context
import { createContext, useState, useEffect, useContext, useMemo } from "react";
import {
  login as loginRequest,
  logout as logoutRequest,
  getCurrentUser,
} from "../api/auth";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);       // Authenticated user
  const [loading, setLoading] = useState(true); // Loading session state

  // Load user on first render
  useEffect(() => {
    const loadUser = async () => {
      try {
        const data = await getCurrentUser(); // backend returns { username, role }
        setUser(data);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  // Login function
  const login = async (username, password) => {
    const data = await loginRequest(username, password);
    setUser(data); // backend returns { username, role }
    return data;
  };

  // Logout function
  const logout = async () => {
    await logoutRequest();
    setUser(null);
  };

  // Stable context value (prevents unnecessary re-renders)
  const value = useMemo(
    () => ({ user, login, logout, loading }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook for consuming auth context
export const useAuth = () => useContext(AuthContext);