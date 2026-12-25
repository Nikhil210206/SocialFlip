import { createContext, startTransition, useContext, useEffect, useState } from "react";
import { api, SESSION_EXPIRED } from "../lib/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  useEffect(() => {
    // Remove the token from the retired browser-storage session.
    try {
      localStorage.removeItem("sf_token");
    } catch {
      // Browser storage can be unavailable in private or managed browsers.
    }
    let active = true;
    api.get("/api/auth/me")
      .then(({ user }) => { if (active) setUser(user); })
      .catch(() => {})
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const clearUser = () => {
      setUser(null);
      setSessionExpired(true);
    };
    window.addEventListener(SESSION_EXPIRED, clearUser);
    return () => window.removeEventListener(SESSION_EXPIRED, clearUser);
  }, []);

  const login = async (email, password) => {
    const { user } = await api.post("/api/auth/login", { email, password });
    setUser(user);
    setSessionExpired(false);
    return user;
  };

  const register = async (name, email, password) => {
    const { user } = await api.post("/api/auth/register", { name, email, password });
    setUser(user);
    setSessionExpired(false);
    return user;
  };

  // Ask the server again after a link has confirmed an email or changed a password.
  const refresh = () => api.get("/api/auth/me")
    .then(({ user }) => setUser(user))
    .catch((error) => { if (error.status === 401) setUser(null); });

  // Leave the page in the same update that clears the user. Otherwise a
  // protected page sees no user first and redirects to the login page.
  const logout = async (leavePage) => {
    await api.post("/api/auth/logout");
    startTransition(() => {
      leavePage();
      setUser(null);
    });
  };

  return (
    <AuthContext.Provider value={{ user, loading, sessionExpired, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
