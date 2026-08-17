import { createContext, useEffect, useState, useCallback } from 'react';
import {
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
} from '../services/auth.service';
import { setAccessToken, setRefreshHandler } from '../api/axiosClient';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessTokenState, setAccessTokenState] = useState(null);
  const [isLoading, setIsLoading] = useState(true); // true while we check for an existing session

  const applyToken = useCallback((token) => {
    setAccessToken(token);
    setAccessTokenState(token);
  }, []);

  const handleRefresh = useCallback(async () => {
    const res = await refreshSession();
    applyToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.accessToken;
  }, [applyToken]);

  // Register the refresh handler once so axiosClient can call it on 401.
  useEffect(() => {
    setRefreshHandler(handleRefresh);
  }, [handleRefresh]);

  // On app load, silently try to restore a session from the refresh cookie.
  useEffect(() => {
    handleRefresh()
      .catch(() => {
        applyToken(null);
        setUser(null);
      })
      .finally(() => setIsLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (payload) => {
    const res = await loginUser(payload);
    applyToken(res.data.accessToken);
    setUser(res.data.user);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await registerUser(payload);
    return res.data.user;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } finally {
      applyToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken: accessTokenState,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}