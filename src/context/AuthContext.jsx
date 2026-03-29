import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { authAPI } from "../api/services";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try { return JSON.parse(localStorage.getItem("admin")); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  // Verify token on mount
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { setLoading(false); return; }
    authAPI.me()
      .then((res) => setAdmin(res.data.data))
      .catch(() => { localStorage.removeItem("token"); localStorage.removeItem("admin"); })
      .finally(() => setLoading(false));
  }, []);

  // const login = useCallback(async (email, password) => {
  //   const res = await authAPI.login({ email, password });
  //   const { token, data } = res.data;
  //   localStorage.setItem("token", token);
  //   localStorage.setItem("admin", JSON.stringify(data));
  //   setAdmin(data);
  //   return data;
  // }, []);

  const login = useCallback(async (email, password) => {
      const res = await authAPI.login({ email, password });

      const { accessToken, user } = res.data.data;

      localStorage.setItem("token", accessToken);
      localStorage.setItem("admin", JSON.stringify(user));

      setAdmin(user);
      return user;
  }, []);

  const logout = useCallback(async () => {
    try { await authAPI.logout(); } catch {}
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider value={{ admin, login, logout, loading, isAuthenticated: !!admin }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
