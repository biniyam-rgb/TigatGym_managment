import { useState, useEffect, useCallback, useMemo } from 'react';
import apiClient from '../services/api';
import { AuthContext } from './AuthContextCore';

const USER_STORAGE_KEY = 'gymcore_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const cached = localStorage.getItem(USER_STORAGE_KEY);
      return cached ? JSON.parse(cached) : null;
    } catch {
      return null;
    }
  });
  const [token, setTokenState] = useState(() => apiClient.getToken());
  // Instantly unblock page load if cached user already exists
  const [isLoading, setIsLoading] = useState(() => {
    const hasToken = Boolean(apiClient.getToken());
    const hasCachedUser = Boolean(localStorage.getItem(USER_STORAGE_KEY));
    return hasToken && !hasCachedUser;
  });

  const clearAuth = useCallback(() => {
    apiClient.clearToken();
    try {
      localStorage.removeItem(USER_STORAGE_KEY);
      sessionStorage.removeItem('gymcore_reception_cache');
    } catch {
      // ignore
    }
    setTokenState(null);
    setUser(null);
  }, []);

  // Restore authenticated session on page load
  const restoreSession = useCallback(async () => {
    const storedToken = apiClient.getToken();
    if (!storedToken) {
      clearAuth();
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiClient.getMe();
      if (response && response.user) {
        setUser(response.user);
        try {
          localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
        } catch {
          // ignore
        }
      } else {
        throw new Error('Invalid user profile response');
      }
    } catch (err) {
      console.warn('Session restoration failed or token expired:', err.message);
      clearAuth();
    } finally {
      setIsLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    let ignore = false;

    const storedToken = apiClient.getToken();
    if (storedToken) {
      apiClient.getMe()
        .then((response) => {
          if (!ignore && response?.user) {
            setUser(response.user);
            try {
              localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
            } catch {
              // ignore
            }
          }
        })
        .catch((err) => {
          if (!ignore) {
            console.warn('Session init failed:', err.message);
            clearAuth();
          }
        })
        .finally(() => {
          if (!ignore) setIsLoading(false);
        });
    }

    // Listen for automatic 401 unauthorized events from apiClient
    const handleUnauthorized = () => {
      clearAuth();
    };

    window.addEventListener('gymcore:unauthorized', handleUnauthorized);
    return () => {
      ignore = true;
      window.removeEventListener('gymcore:unauthorized', handleUnauthorized);
    };
  }, [clearAuth]);

  const login = async (email, password) => {
    const response = await apiClient.login({ email, password });
    if (response?.token && response?.user) {
      apiClient.setToken(response.token);
      setTokenState(response.token);
      setUser(response.user);
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
      } catch {
        // ignore
      }
      return response;
    }
    throw new Error('Unexpected login response format');
  };

  const logout = () => {
    const activeToken = apiClient.getToken();

    // 1. Instantly clear client state and caches for immediate 0ms UI response
    clearAuth();

    // 2. Revoke server session asynchronously in the background
    if (activeToken) {
      apiClient.request('/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${activeToken}` },
      }).catch((err) => {
        console.warn('Background server logout cleanup:', err);
      });
    }
  };

  const changePassword = async (current_password, new_password, new_password_confirmation) => {
    return apiClient.changePassword({
      current_password,
      new_password,
      new_password_confirmation,
    });
  };

  const updateProfile = async (formDataOrObject) => {
    const response = await apiClient.updateProfile(formDataOrObject);
    if (response?.user) {
      setUser(response.user);
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(response.user));
      } catch {
        // ignore
      }
    }
    return response;
  };

  const updateUser = (partialOrUser) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = typeof partialOrUser === 'function'
        ? partialOrUser(prev)
        : { ...prev, ...partialOrUser };
      try {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const hasRole = useCallback((roleName) => {
    if (!user) return false;
    const target = String(roleName).toLowerCase();
    if (user.role_names && Array.isArray(user.role_names)) {
      if (user.role_names.some((r) => String(r).toLowerCase() === target)) return true;
    }
    if (user.roles && Array.isArray(user.roles)) {
      if (user.roles.some((r) => (typeof r === 'string' ? r.toLowerCase() === target : String(r.name).toLowerCase() === target))) {
        return true;
      }
    }
    if (user.primary_role && String(user.primary_role).toLowerCase() === target) return true;
    if (user.role && String(user.role).toLowerCase() === target) return true;
    return false;
  }, [user]);

  const hasAnyRole = useCallback((roles = []) => {
    if (!user) return false;
    return roles.some((r) => hasRole(r));
  }, [user, hasRole]);

  const permissions = useMemo(
    () => (Array.isArray(user?.permissions) ? user.permissions : []),
    [user]
  );

  const hasPermission = useCallback((permKey) => {
    if (!user) return false;
    if (hasRole('owner')) return true;
    if (!permKey) return true;
    // Fallback gracefully while an older cached session without .permissions refreshes via /auth/me
    if (!Array.isArray(user.permissions)) {
      return !['expenses.approve', 'expenses.delete', 'audit.view'].includes(permKey);
    }
    return user.permissions.includes(permKey);
  }, [user, hasRole]);

  const hasAnyPermission = useCallback((keys = []) => {
    if (!user) return false;
    if (hasRole('owner')) return true;
    if (!Array.isArray(keys) || keys.length === 0) return true;
    return keys.some((k) => hasPermission(k));
  }, [user, hasRole, hasPermission]);

  const primaryRole = user?.primary_role || (user?.role_names?.[0] ?? 'guest');

  const value = {
    user,
    token,
    isAuthenticated: !!user && !!token,
    isLoading,
    login,
    logout,
    changePassword,
    updateProfile,
    updateUser,
    hasRole,
    hasAnyRole,
    permissions,
    hasPermission,
    hasAnyPermission,
    primaryRole,
    refreshUser: restoreSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export default AuthProvider;
