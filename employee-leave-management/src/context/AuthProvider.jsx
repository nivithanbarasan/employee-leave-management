import { useCallback, useEffect, useMemo, useState } from 'react';
import { registerUnauthorizedHandler, setAuthToken } from '../services/apiClient';
import authService from '../services/authService';
import { ROLES } from '../utils/formatters';
import { AuthContext } from './authContext';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const clearSession = useCallback(() => {
    setAuthToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(clearSession);
    return () => registerUnauthorizedHandler(null);
  }, [clearSession]);

  useEffect(() => {
    let mounted = true;
    async function restoreSession() {
      try {
        const currentUser = await authService.getCurrentUser();
        if (mounted && currentUser?.role) {
          setUser(currentUser);
        }
      } catch {
        // No active server session or backend not yet connected; stay unauthenticated.
      } finally {
        if (mounted) {
          setInitializing(false);
        }
      }
    }
    restoreSession();
    return () => {
      mounted = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials);
    if (!result?.user || !result.user.role) {
      throw {
        isNormalizedApiError: true,
        isBackendUnavailable: false,
        status: 500,
        message:
          'Authentication succeeded, but the server response did not include a valid user role (EMPLOYEE or ADMIN).',
        fieldErrors: {},
      };
    }
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      initializing,
      isAuthenticated: Boolean(user),
      isAdmin: user?.role === ROLES.ADMIN,
      isEmployee: user?.role === ROLES.EMPLOYEE,
      login,
      logout,
    }),
    [user, initializing, login, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
