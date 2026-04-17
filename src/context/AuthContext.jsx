import { createContext, useContext, useState } from "react";
import { setAuthToken } from "@/api/client";

const STORAGE_KEY = "ads_auth";

function loadStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { token: "", user: null };
    const parsed = JSON.parse(raw);
    // Check expiry stored alongside token
    if (parsed.expiresAt && Date.now() > parsed.expiresAt) {
      localStorage.removeItem(STORAGE_KEY);
      return { token: "", user: null };
    }
    return { token: parsed.token || "", user: parsed.user || null };
  } catch {
    return { token: "", user: null };
  }
}

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const stored = loadStored();
  const [user, setUser] = useState(stored.user);
  const [token, setToken] = useState(() => {
    // Restore token into api client immediately on first render
    if (stored.token) setAuthToken(stored.token);
    return stored.token;
  });

  function login(tok, userData) {
    setToken(tok);
    setUser(userData);
    setAuthToken(tok);
    // Persist for 15 days
    const expiresAt = Date.now() + 15 * 24 * 60 * 60 * 1000;
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: tok, user: userData, expiresAt }));
  }

  function logout() {
    setToken("");
    setUser(null);
    setAuthToken("");
    localStorage.removeItem(STORAGE_KEY);
  }

  const isBrandAdmin = () => {
    const r = String(user?.role || "").toLowerCase();
    return r === "admin" || r === "pm" || r === "exec";
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, isBrandAdmin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
