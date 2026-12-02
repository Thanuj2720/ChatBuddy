import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../services/authApi';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('chatbuddy_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('chatbuddy_token'));
  const [loading, setLoading] = useState(true);

  // Sync / verify user session on mount
  useEffect(() => {
    const verifyUser = async () => {
      const storedToken = localStorage.getItem('chatbuddy_token');
      if (storedToken) {
        try {
          const profile = await authApi.getMe();
          setUser(profile);
          localStorage.setItem('chatbuddy_user', JSON.stringify(profile));
        } catch (err) {
          console.warn('Session verification failed:', err);
          logout();
        }
      }
      setLoading(false);
    };

    verifyUser();
  }, []);

  const login = async (email, password) => {
    const data = await authApi.login(email, password);
    setToken(data.access_token);
    setUser(data.user);
    localStorage.setItem('chatbuddy_token', data.access_token);
    localStorage.setItem('chatbuddy_user', JSON.stringify(data.user));
    return data.user;
  };

  const register = async (name, email, password, role = 'USER') => {
    const data = await authApi.register(name, email, password, role);
    setToken(data.access_token);
    setUser(data.user);
    localStorage.setItem('chatbuddy_token', data.access_token);
    localStorage.setItem('chatbuddy_user', JSON.stringify(data.user));
    return data.user;
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('chatbuddy_token');
    localStorage.removeItem('chatbuddy_user');
  };

  const isAdmin = user?.role === 'ADMIN';
  const isAgent = user?.role === 'AGENT' || isAdmin;

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: !!user,
        isAdmin,
        isAgent,
        login,
        register,
        logout,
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

