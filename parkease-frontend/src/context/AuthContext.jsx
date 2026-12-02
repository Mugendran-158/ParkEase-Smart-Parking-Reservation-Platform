import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('parkease_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      const storedToken = localStorage.getItem('parkease_token');
      const storedUser = localStorage.getItem('parkease_user');

      if (storedToken && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          // Verify with backend
          const res = await authApi.getMe();
          setUser((prev) => ({
            ...prev,
            ...res.data,
          }));
        } catch (err) {
          console.warn('Session expired or invalid token');
          localStorage.removeItem('parkease_token');
          localStorage.removeItem('parkease_user');
          setUser(null);
          setToken(null);
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    const response = await authApi.login({ email, password });
    const { token: jwtToken, id, fullName, email: userEmail, role } = response.data;

    const userData = { id, fullName, email: userEmail, role };

    localStorage.setItem('parkease_token', jwtToken);
    localStorage.setItem('parkease_user', JSON.stringify(userData));

    setToken(jwtToken);
    setUser(userData);
    return userData;
  };

  const register = async (registerData) => {
    const response = await authApi.register(registerData);
    const { token: jwtToken, id, fullName, email: userEmail, role } = response.data;

    const userData = { id, fullName, email: userEmail, role };

    localStorage.setItem('parkease_token', jwtToken);
    localStorage.setItem('parkease_user', JSON.stringify(userData));

    setToken(jwtToken);
    setUser(userData);
    return userData;
  };

  const logout = () => {
    localStorage.removeItem('parkease_token');
    localStorage.removeItem('parkease_user');
    setToken(null);
    setUser(null);
  };

  const refreshUser = async () => {
    try {
      const res = await authApi.getMe();
      setUser((prev) => ({
        ...prev,
        ...res.data,
      }));
    } catch (err) {
      console.error('Failed to refresh user profile', err);
    }
  };

  const isAuthenticated = !!token && !!user;
  const isAdmin = user?.role === 'ROLE_ADMIN';
  const isOperator = user?.role === 'ROLE_OPERATOR' || user?.role === 'ROLE_ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated,
        isAdmin,
        isOperator,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
