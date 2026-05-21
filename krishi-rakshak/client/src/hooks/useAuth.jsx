import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { login as loginApi, register as registerApi, getMe, setAuthToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('krishi_token');
    if (token) {
      setAuthToken(token);
      getMe()
        .then((data) => setUser(data))
        .catch(() => {
          localStorage.removeItem('krishi_token');
          setAuthToken(null);
          setUser(null);
        })
        .finally(() => setInitialized(true));
    } else {
      setInitialized(true);
    }
  }, []);

  const login = async (phone, password) => {
    const data = await loginApi(phone, password);
    localStorage.setItem('krishi_token', data.token);
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (userData) => {
    const data = await registerApi(userData);
    localStorage.setItem('krishi_token', data.token);
    setAuthToken(data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('krishi_token');
    setAuthToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, initialized, login, register, logout, isAuthenticated: Boolean(user) }),
    [user, initialized]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
