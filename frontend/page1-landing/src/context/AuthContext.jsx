import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../lib/apiClient";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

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

  const login = async (email, password) => {
    const { user } = await api.post("/api/auth/login", { email, password });
    setUser(user);
    return user;
  };

  const register = async (name, email, password) => {
    const { user } = await api.post("/api/auth/register", { name, email, password });
    setUser(user);
    return user;
  };

  const logout = async () => {
    await api.post("/api/auth/logout");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
