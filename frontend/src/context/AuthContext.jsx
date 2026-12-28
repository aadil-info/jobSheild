import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../services/authService.js';
import { AuthContext } from './authContextInstance.js';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const result = await getCurrentUserRequest();
      setUser(result?.data?.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function hydrateSession() {
      try {
        const result = await getCurrentUserRequest();
        if (active) {
          setUser(result?.data?.user ?? null);
        }
      } catch {
        if (active) {
          setUser(null);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    hydrateSession();

    function handlePageShow(event) {
      if (event.persisted) {
        setIsLoading(true);
        refreshUser();
      }
    }

    window.addEventListener('pageshow', handlePageShow);

    return () => {
      active = false;
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [refreshUser]);

  const register = useCallback(async (payload) => {
    return registerRequest(payload);
  }, []);

  const login = useCallback(async (payload) => {
    const result = await loginRequest(payload);
    setUser(result?.data?.user ?? null);
    return result;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setUser(null);
    }
  }, []);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser ?? null);
  }, []);

  const clearSession = useCallback(() => {
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isLoading,
      register,
      login,
      logout,
      refreshUser,
      updateUser,
      clearSession,
    }),
    [user, isLoading, register, login, logout, refreshUser, updateUser, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
