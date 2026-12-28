import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthStatusPopup from '../components/features/auth/AuthStatusPopup.jsx';
import LogoutConfirmModal from '../components/features/auth/LogoutConfirmModal.jsx';
import { getApiErrorMessage } from '../services/apiClient.js';
import {
  getCurrentUserRequest,
  loginRequest,
  logoutRequest,
  registerRequest,
} from '../services/authService.js';
import { AuthContext } from './authContextInstance.js';

const LOGIN_POPUP_DURATION_MS = 1000;
const LOGOUT_POPUP_DURATION_MS = 1000;

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Single global status popup slot (prevents duplicate popups).
  const [statusPopup, setStatusPopup] = useState(null);
  const pendingPopupActionRef = useRef(null);

  // Global logout confirmation modal state.
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState('');

  const dismissStatusPopup = useCallback(() => {
    const callback = pendingPopupActionRef.current;
    pendingPopupActionRef.current = null;
    setStatusPopup(null);
    if (typeof callback === 'function') {
      callback();
    }
  }, []);

  const showStatusPopup = useCallback(({ title, message, durationMs, onDismiss }) => {
    pendingPopupActionRef.current = onDismiss || null;
    setStatusPopup({
      title,
      message,
      durationMs,
    });
  }, []);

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

  const login = useCallback(
    async (payload, options = {}) => {
      const result = await loginRequest(payload);
      const loggedInUser = result?.data?.user ?? null;

      if (options.redirectTo && loggedInUser) {
        const userName = loggedInUser.name || 'User';
        showStatusPopup({
          title: `Welcome back, ${userName}!`,
          message: 'You have successfully logged in to JobShield AI.',
          durationMs: LOGIN_POPUP_DURATION_MS,
          onDismiss: () => {
            setUser(loggedInUser);
            navigate(options.redirectTo, { replace: true });
          },
        });
      } else {
        setUser(loggedInUser);
      }

      return result;
    },
    [navigate, showStatusPopup],
  );

  // Direct API logout (throws on failure so caller never fakes success).
  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
  }, []);

  const openLogoutModal = useCallback(() => {
    setLogoutError('');
    setLogoutModalOpen(true);
  }, []);

  const cancelLogoutModal = useCallback(() => {
    if (isLoggingOut) return;
    setLogoutError('');
    setLogoutModalOpen(false);
  }, [isLoggingOut]);

  const confirmLogout = useCallback(async () => {
    if (isLoggingOut) return;
    const capturedUserName = user?.name || 'User';
    setLogoutError('');
    setIsLoggingOut(true);

    try {
      await logoutRequest();
      setLogoutModalOpen(false);
      setUser(null);
      navigate('/login', { replace: true });
      showStatusPopup({
        title: `Goodbye, ${capturedUserName}!`,
        message: 'You have been successfully logged out. See you again!',
        durationMs: LOGOUT_POPUP_DURATION_MS,
      });
    } catch (error) {
      setLogoutError(
        getApiErrorMessage(error, 'Failed to log out. Please check your connection and try again.'),
      );
    } finally {
      setIsLoggingOut(false);
    }
  }, [isLoggingOut, user?.name, navigate, showStatusPopup]);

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
      isLoggingOut,
      register,
      login,
      logout,
      openLogoutModal,
      refreshUser,
      updateUser,
      clearSession,
    }),
    [
      user,
      isLoading,
      isLoggingOut,
      register,
      login,
      logout,
      openLogoutModal,
      refreshUser,
      updateUser,
      clearSession,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
      <LogoutConfirmModal
        open={logoutModalOpen}
        userName={user?.name}
        isSubmitting={isLoggingOut}
        error={logoutError}
        onCancel={cancelLogoutModal}
        onConfirm={confirmLogout}
      />
      <AuthStatusPopup
        open={Boolean(statusPopup)}
        title={statusPopup?.title || ''}
        message={statusPopup?.message || ''}
        durationMs={statusPopup?.durationMs}
        onClose={dismissStatusPopup}
      />
    </AuthContext.Provider>
  );
}
