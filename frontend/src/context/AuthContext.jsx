import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { request } from '../api';

const AuthContext = createContext(null);
const key = 'medislot.session';

function expiresAt(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return Number(JSON.parse(atob(payload)).exp) * 1000 || 0;
  } catch { return 0; }
}

function readSession() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(key));
    return saved?.user && expiresAt(saved.token) > Date.now() ? saved : null;
  } catch { return null; }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const token = session?.token;
  const logout = useCallback(() => {
    sessionStorage.removeItem(key);
    setSession(null);
  }, []);
  const login = useCallback(async (email, password) => {
    const { user, token } = await request('/auth/login', { method: 'POST', body: { email, password } });
    sessionStorage.setItem(key, JSON.stringify({ user, token }));
    setSession({ user, token });
    return user;
  }, []);

  useEffect(() => {
    if (!token) return;
    const timer = setTimeout(logout, Math.max(0, expiresAt(token) - Date.now()));
    return () => clearTimeout(timer);
  }, [token, logout]);

  const api = useCallback(async (path, options) => {
    try { return await request(path, { ...options, token }); }
    catch (error) {
      if (error.status === 401) logout();
      throw error;
    }
  }, [token, logout]);

  return <AuthContext.Provider value={{ user: session?.user, role: session?.user.role, token, login, logout, api }}>
    {children}
  </AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
