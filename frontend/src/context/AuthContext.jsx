import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('eventra_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('eventra_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('eventra_token')));

  const persistAuth = useCallback((nextUser, nextToken) => {
    setUser(nextUser);
    setToken(nextToken);
    if (nextUser && nextToken) {
      localStorage.setItem('eventra_user', JSON.stringify(nextUser));
      localStorage.setItem('eventra_token', nextToken);
    } else {
      localStorage.removeItem('eventra_user');
      localStorage.removeItem('eventra_token');
    }
  }, []);

  useEffect(() => {
    let active = true;
    const syncUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await authService.getMe();
        if (active && data?.user) {
          persistAuth(data.user, token);
        }
      } catch {
        if (active) {
          persistAuth(null, null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };
    syncUser();

    const handleUnauthorized = () => {
      if (active) {
        persistAuth(null, null);
      }
    };
    window.addEventListener('eventra:unauthorized', handleUnauthorized);

    return () => {
      active = false;
      window.removeEventListener('eventra:unauthorized', handleUnauthorized);
    };
  }, [token, persistAuth]);

  const login = useCallback(
    async (credentials) => {
      const data = await authService.login(credentials);
      persistAuth(data.user, data.token);
      return data.user;
    },
    [persistAuth]
  );

  const register = useCallback(
    async (payload) => {
      const data = await authService.register(payload);
      persistAuth(data.user, data.token);
      return data.user;
    },
    [persistAuth]
  );

  const logout = useCallback(() => {
    persistAuth(null, null);
  }, [persistAuth]);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      isAuthenticated: Boolean(user && token),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
    }),
    [user, token, loading, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
