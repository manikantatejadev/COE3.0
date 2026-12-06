import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, clearSession, getStoredUser, getToken, setSession } from '../lib/api.js';

const AuthContext = createContext(null);

// Personal modules every authenticated user can reach, regardless of role.
const ALWAYS_ALLOWED = new Set(['Inbox', 'Team', 'Profile', 'Appearance']);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser());
  const [token, setToken] = useState(getToken());
  const [booting, setBooting] = useState(Boolean(getToken()));

  useEffect(() => {
    let cancelled = false;
    if (!token) {
      setBooting(false);
      return undefined;
    }
    api
      .get('/auth/me')
      .then((data) => {
        if (cancelled) return;
        setUser(data.user);
        setSession(token, data.user);
      })
      .catch(() => {
        if (cancelled) return;
        clearSession();
        setUser(null);
        setToken(null);
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
      setUser(null);
      setToken(null);
    };
    window.addEventListener('coe3:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('coe3:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const loginAs = useCallback(async (employeeId) => {
    const data = await api.post('/auth/login', { employeeId, password: 'demo123' });
    setSession(data.token, data.user);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
    setToken(null);
  }, []);

  const can = useCallback(
    (module, action = 'view') => {
      if (!user) return false;
      if (!module) return true;
      if (ALWAYS_ALLOWED.has(module)) return true;
      if (user.roleKey === 'admin') return true;
      return (user.permissions?.[action] || []).includes(module);
    },
    [user]
  );

  const value = {
    user,
    token,
    booting,
    isAuthenticated: Boolean(token && user),
    login,
    loginAs,
    logout,
    can,
    setUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
